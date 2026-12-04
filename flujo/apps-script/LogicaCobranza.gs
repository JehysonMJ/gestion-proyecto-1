/**
 * LogicaCobranza.gs — Reglas puras del PROCESO 3 (cobranza), sin servicios de Google.
 * Se prueban con Node: node flujo/pruebas/prueba_cobranza.js
 *
 * Usa normalizarTexto, normalizarFecha, sumarDias, evaluarCredito (Logica.gs) y fechaLarga (LogicaRutas.gs).
 * Restricciones del acta: R2 (bloqueo doble de crédito) y R3 (un cobro solo se aplica si cuadra con una factura).
 */

/** Monto en pesos. Acepta "1500", "1,500.00", "$1 500". Regresa NaN si no es un número > 0. */
function leerMonto(v) {
  var s = String(v == null ? '' : v).replace(/[$\s]/g, '').replace(/,(?=\d{3}(\D|$))/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN;
  var n = Number(s);
  return n > 0 ? n : NaN;
}

/**
 * SC-01: ¿ya toca enviar los estados de cuenta desde el ciclo de 10 min?
 * Lunes a partir de las 08:00, una sola vez por día (ultimoEnvio = fecha del último envío).
 * Como el ciclo corre cada 10 min, salen entre 08:00 y 08:10 (criterio del RF12: 08:00 ± 15 min).
 */
function tocaEstadosDeCuenta(hoy, horaStr, ultimoEnvio) {
  return diaSemana(hoy) === 1 && String(horaStr) >= '08:00' && String(ultimoEnvio || '') !== hoy;
}

function redondear2(n) { return Math.round(n * 100) / 100; }
function pesos(n) {
  var p = redondear2(Number(n) || 0).toFixed(2).split('.');
  return '$' + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + p[1];
}
function mismoId_(a, b) { return normalizarTexto(a) === normalizarTexto(b); }

/**
 * Concilia un lote de pagos contra las facturas (RF10, regla R3 del acta).
 * filas: [{id_pago, fecha, id_cliente, referencia, monto, folio}]
 * ctx = { clientes, facturas, clavesAplicadas: {clave: true}, archivo, hoy }
 * Regresa { facturas (copia actualizada), aplicados: [filas para la hoja Pagos], errores: [{clave, detalle}] }.
 * Un pago que no cuadra no cambia ningún saldo. Un pago ya aplicado (misma clave) es Duplicado.
 */
function conciliarPagos(filas, ctx) {
  var facturas = ctx.facturas.map(function (f) {
    return { folio: f.folio, id_cliente: f.id_cliente, fecha: normalizarFecha(f.fecha), monto: Number(f.monto) || 0,
             saldo: Number(f.saldo) || 0, fecha_vencimiento: normalizarFecha(f.fecha_vencimiento), estado: f.estado };
  });
  var vistas = {}, aplicados = [], errores = [];

  filas.forEach(function (r, i) {
    var clave = r.id_pago ? 'PAGO:' + String(r.id_pago).trim() : 'PAGO:' + ctx.archivo + '#' + (i + 2);
    var err = function (d) { errores.push({ clave: clave, detalle: d }); };
    if (ctx.clavesAplicadas[clave] || vistas[clave]) return err('Duplicado: el pago ' + clave.replace('PAGO:', '') + ' ya se aplicó');
    vistas[clave] = true;

    var cli = ctx.clientes.filter(function (c) { return mismoId_(c.id_cliente, r.id_cliente); })[0];
    if (!cli) return err('Cliente no encontrado (' + (r.id_cliente || 'vacío') + ')');
    var monto = leerMonto(r.monto);
    if (isNaN(monto)) return err('Monto inválido: "' + r.monto + '"');

    // 1) Por folio: columna folio o un folio de factura escrito en la referencia
    var folio = String(r.folio || '').trim();
    if (!folio) {
      var enRef = facturas.filter(function (f) {
        return normalizarTexto(r.referencia).indexOf(normalizarTexto(f.folio)) >= 0;
      })[0];
      if (enRef) folio = enRef.folio;
    }
    var fac;
    if (folio) {
      fac = facturas.filter(function (f) { return mismoId_(f.folio, folio); })[0];
      if (!fac) return err('La factura ' + folio + ' no existe');
      if (!mismoId_(fac.id_cliente, cli.id_cliente)) return err('La factura ' + fac.folio + ' es de ' + fac.id_cliente + ', no de ' + cli.id_cliente);
      if (fac.saldo <= 0.005) return err('La factura ' + fac.folio + ' ya está pagada');
      if (monto > fac.saldo + 0.005) return err('El pago de ' + pesos(monto) + ' es mayor que el saldo de ' + fac.folio + ' (' + pesos(fac.saldo) + ')');
    } else {
      // 2) Sin folio: por monto exacto contra el saldo de una sola factura del cliente
      var cand = facturas.filter(function (f) {
        return mismoId_(f.id_cliente, cli.id_cliente) && f.saldo > 0.005 && Math.abs(f.saldo - monto) < 0.005;
      });
      if (cand.length > 1) return err('El pago de ' + pesos(monto) + ' de ' + cli.id_cliente + ' cuadra con varias facturas (' + cand.map(function (f) { return f.folio; }).join(', ') + '): falta el folio');
      if (!cand.length) return err('El pago de ' + pesos(monto) + ' de ' + cli.id_cliente + ' no cuadra con ninguna factura por folio ni por monto');
      fac = cand[0];
    }

    fac.saldo = redondear2(fac.saldo - monto);
    fac.estado = fac.saldo <= 0.005 ? 'PAGADA' : 'PARCIAL';
    if (fac.saldo < 0.005) fac.saldo = 0;
    aplicados.push({
      id_pago: r.id_pago || clave.replace('PAGO:', ''), fecha: normalizarFecha(r.fecha) || ctx.hoy, id_cliente: cli.id_cliente,
      referencia: r.referencia || '', monto: monto, folio_aplicado: fac.folio, estado: 'APLICADO', clave_origen: clave
    });
  });
  return { facturas: facturas, aplicados: aplicados, errores: errores };
}

/**
 * Evalúa el crédito de cada tienda con crédito (RF11, regla R2 del acta):
 * SUSPENDIDO si tiene una factura vencida con saldo o debe envases; ACTIVO si no tiene ninguno de los dos.
 * ctx = { clientes, facturas, saldos, hoy }
 * Regresa [{ id_cliente, nombre, antes, ahora, motivo, cambio }].
 */
function evaluarCartera(ctx) {
  return ctx.clientes.filter(function (c) {
    return normalizarTexto(c.tipo) === 'tienda' && normalizarTexto(c.credito) === 'si';
  }).map(function (c) {
    var facts = ctx.facturas.filter(function (f) { return mismoId_(f.id_cliente, c.id_cliente); });
    var s = ctx.saldos.filter(function (x) { return mismoId_(x.id_cliente, c.id_cliente); })[0];
    // Se evalúa como si estuviera ACTIVO: aquí sí se puede reactivar (la espera de conciliación es para el Proceso 1).
    var ev = evaluarCredito({ limite_envases: c.limite_envases, estado_credito: 'ACTIVO' }, facts, s ? s.prestados : 0, ctx.hoy);
    var antes = normalizarTexto(c.estado_credito) === 'suspendido' ? 'SUSPENDIDO' : 'ACTIVO';
    var ahora = ev.bloqueado ? 'SUSPENDIDO' : 'ACTIVO';
    return { id_cliente: c.id_cliente, nombre: c.nombre, antes: antes, ahora: ahora,
             motivo: ev.bloqueado ? ev.motivos.join(' y ') : '', cambio: antes !== ahora };
  });
}

/** Resumen de cartera de una tienda para el estado de cuenta y el reporte del dueño. */
function carteraDe_(idCliente, facturas, hoy) {
  var abiertas = facturas.filter(function (f) { return mismoId_(f.id_cliente, idCliente) && Number(f.saldo) > 0.005; })
    .map(function (f) {
      var v = normalizarFecha(f.fecha_vencimiento);
      return { folio: f.folio, fecha: normalizarFecha(f.fecha), monto: Number(f.monto), saldo: Number(f.saldo), vence: v, vencida: v < hoy };
    }).sort(function (a, b) { return a.vence.localeCompare(b.vence); });
  return {
    abiertas: abiertas,
    saldo: redondear2(abiertas.reduce(function (s, f) { return s + f.saldo; }, 0)),
    vencido: redondear2(abiertas.filter(function (f) { return f.vencida; }).reduce(function (s, f) { return s + f.saldo; }, 0))
  };
}

/**
 * Estado de cuenta semanal de una tienda (RF12): facturas abiertas, pagos aplicados en los últimos 7 días,
 * saldo, vencimientos y envases prestados.
 */
function estadoDeCuenta(cliente, ctx) {
  var car = carteraDe_(cliente.id_cliente, ctx.facturas, ctx.hoy);
  var desde = sumarDias(ctx.hoy, -7);
  var pagos = ctx.pagos.filter(function (p) {
    var f = normalizarFecha(p.fecha);
    return mismoId_(p.id_cliente, cliente.id_cliente) && f >= desde && f <= ctx.hoy;
  });
  var s = ctx.saldos.filter(function (x) { return mismoId_(x.id_cliente, cliente.id_cliente); })[0];
  var prestados = s ? Number(s.prestados) : 0, limite = Number(cliente.limite_envases || 0);

  var l = ['Estimado cliente ' + cliente.nombre + ' (' + cliente.id_cliente + '):', '',
           'Este es su estado de cuenta al ' + fechaLarga(ctx.hoy) + '.', '', 'FACTURAS PENDIENTES'];
  if (!car.abiertas.length) l.push('  No tiene facturas pendientes. ¡Gracias!');
  car.abiertas.forEach(function (f) {
    l.push('  ' + f.folio + ' · emitida ' + f.fecha + ' · total ' + pesos(f.monto) + ' · saldo ' + pesos(f.saldo) +
           ' · vence ' + f.vence + (f.vencida ? '  ** VENCIDA **' : ''));
  });
  l.push('', 'PAGOS APLICADOS (últimos 7 días)');
  if (!pagos.length) l.push('  Ninguno.');
  pagos.forEach(function (p) { l.push('  ' + normalizarFecha(p.fecha) + ' · ' + pesos(p.monto) + ' a ' + p.folio_aplicado + (p.referencia ? ' · ' + p.referencia : '')); });
  l.push('', 'Saldo total: ' + pesos(car.saldo) + (car.vencido ? ' · Vencido: ' + pesos(car.vencido) : ''));
  l.push('Garrafones en comodato: ' + prestados + ' de un límite de ' + limite + (prestados > limite ? ' (debe ' + (prestados - limite) + ')' : ''));
  l.push('Crédito: ' + (normalizarTexto(cliente.estado_credito) === 'suspendido'
    ? 'SUSPENDIDO (' + (cliente.motivo_suspension || 'en revisión') + '). Sus pedidos se entregan con pago contra entrega hasta regularizarse.'
    : 'ACTIVO, a ' + (ctx.diasCredito || 15) + ' días.'));
  l.push('', 'Si tiene alguna aclaración, responda este correo.', '', 'Agua Clara del Norte · mensaje automático');
  return { asunto: 'Estado de cuenta · ' + cliente.nombre + ' · ' + fechaLarga(ctx.hoy), cuerpo: l.join('\n') };
}

/** Reporte diario del dueño (RF13): cartera vencida, créditos suspendidos y garrafones prestados. */
function reporteDueno(ctx) {
  var tiendas = ctx.clientes.filter(function (c) { return normalizarTexto(c.tipo) === 'tienda' && normalizarTexto(c.credito) === 'si'; });
  var filas = tiendas.map(function (c) { var k = carteraDe_(c.id_cliente, ctx.facturas, ctx.hoy); k.c = c; return k; });
  var total = redondear2(filas.reduce(function (s, k) { return s + k.saldo; }, 0));
  var vencido = redondear2(filas.reduce(function (s, k) { return s + k.vencido; }, 0));
  var prestados = ctx.saldos.reduce(function (s, x) { return s + (Number(x.prestados) || 0); }, 0);
  var excedidos = ctx.clientes.map(function (c) {
    var s = ctx.saldos.filter(function (x) { return mismoId_(x.id_cliente, c.id_cliente); })[0];
    var p = s ? Number(s.prestados) : 0;
    return { c: c, p: p, d: p - Number(c.limite_envases || 0) };
  }).filter(function (x) { return x.d > 0; });

  var l = ['Reporte del ' + fechaLarga(ctx.hoy), '', 'CARTERA DE TIENDAS A CRÉDITO',
           '  Por cobrar: ' + pesos(total) + ' · Vencida: ' + pesos(vencido) + (total ? ' (' + Math.round(vencido / total * 100) + ' %)' : '')];
  filas.filter(function (k) { return k.saldo > 0; }).forEach(function (k) {
    l.push('  ' + k.c.id_cliente + ' ' + k.c.nombre + ': ' + pesos(k.saldo) + (k.vencido ? ' (vencido ' + pesos(k.vencido) + ')' : ''));
  });
  var susp = tiendas.filter(function (c) { return normalizarTexto(c.estado_credito) === 'suspendido'; });
  l.push('', 'CRÉDITOS SUSPENDIDOS: ' + susp.length);
  susp.forEach(function (c) { l.push('  ' + c.id_cliente + ' ' + c.nombre + ': ' + (c.motivo_suspension || '')); });
  l.push('', 'GARRAFONES PRESTADOS: ' + prestados + ' en total');
  if (!excedidos.length) l.push('  Ningún cliente pasa de su límite.');
  excedidos.forEach(function (x) { l.push('  ' + x.c.id_cliente + ' ' + x.c.nombre + ': ' + x.p + ' (límite ' + x.c.limite_envases + ', debe ' + x.d + ')'); });
  l.push('', 'Agua Clara del Norte · mensaje automático');
  return { asunto: 'Reporte de cartera y garrafones · ' + fechaLarga(ctx.hoy), cuerpo: l.join('\n'),
           cifras: { total: total, vencido: vencido, prestados: prestados, suspendidos: susp.length } };
}

/** Reporte diario de la contadora (RF13): pagos aplicados del día anterior y excepciones sin atender. */
function reporteContadora(ctx) {
  var ayer = sumarDias(ctx.hoy, -1);
  var pagos = ctx.pagos.filter(function (p) { var f = normalizarFecha(p.fecha); return f >= ayer && f <= ctx.hoy; });
  var pend = ctx.excepciones.filter(function (e) { return normalizarTexto(e.atendida) !== 'si'; });
  var porProceso = {};
  pend.forEach(function (e) { porProceso[e.proceso] = (porProceso[e.proceso] || 0) + 1; });

  var l = ['Conciliación al ' + fechaLarga(ctx.hoy), '', 'PAGOS APLICADOS (' + ayer + ' y hoy): ' + pagos.length + ' por ' +
           pesos(pagos.reduce(function (s, p) { return s + Number(p.monto); }, 0))];
  pagos.forEach(function (p) { l.push('  ' + p.id_pago + ' · ' + p.id_cliente + ' · ' + pesos(p.monto) + ' → ' + p.folio_aplicado); });
  l.push('', 'EXCEPCIONES SIN ATENDER: ' + pend.length +
         (pend.length ? ' (' + Object.keys(porProceso).map(function (k) { return k + ' ' + porProceso[k]; }).join(', ') + ')' : ''));
  pend.slice(-20).forEach(function (e) { l.push('  [' + e.proceso + '] ' + e.clave_origen + ': ' + e.detalle); });
  if (pend.length > 20) l.push('  … y ' + (pend.length - 20) + ' más en la hoja Excepciones.');
  l.push('', 'Al revisar una excepción, marque "SI" en la columna "atendida".', '', 'Agua Clara del Norte · mensaje automático');
  return { asunto: 'Conciliación y excepciones · ' + fechaLarga(ctx.hoy), cuerpo: l.join('\n') };
}

/* Para pruebas con Node (en Apps Script no existe `module`). */
if (typeof module !== 'undefined') {
  module.exports = {
    leerMonto: leerMonto, tocaEstadosDeCuenta: tocaEstadosDeCuenta, conciliarPagos: conciliarPagos, evaluarCartera: evaluarCartera,
    estadoDeCuenta: estadoDeCuenta, reporteDueno: reporteDueno, reporteContadora: reporteContadora, pesos: pesos
  };
}
