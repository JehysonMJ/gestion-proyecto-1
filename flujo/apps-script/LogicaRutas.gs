/**
 * LogicaRutas.gs — Reglas puras del PROCESO 2 (rutas y envases), sin servicios de Google.
 * Se prueban con Node: node flujo/pruebas/prueba_rutas.js
 *
 * Usa normalizarTexto, calcularFechaEntrega y parsearCSV de Logica.gs.
 */

/** Siguiente día con reparto después de 'hoy' (si no hay reparto en domingo, salta al lunes). */
function proximoDiaReparto(hoyStr, repartoDomingo) {
  return calcularFechaEntrega(hoyStr, '00:00', '23:59', repartoDomingo);
}

/**
 * SC-01: ¿ya toca enviar las rutas desde el ciclo de 10 min? A partir de HORA_RUTAS (19) y hasta medianoche.
 * Como el ciclo corre cada 10 min, la ruta sale entre 19:00 y 19:10 (criterio del RF08).
 */
function tocaEnviarRutas(horaStr, horaRutas) {
  return Number(String(horaStr).split(':')[0]) >= Number(horaRutas || 19);
}

/** Busca un registro por id sin importar mayúsculas ni espacios. */
function buscarPorId_(lista, campo, valor) {
  var v = normalizarTexto(valor);
  return lista.filter(function (x) { return normalizarTexto(x[campo]) === v; })[0] || null;
}

/**
 * Agrupa los pedidos de una fecha por ruta y arma la hoja de ruta de cada repartidor.
 * ctx = { fecha, rutas, repartidores, direcciones, clientes }
 * Solo toma pedidos en estado ASIGNADO (los EN_RUTA ya se enviaron).
 * Regresa { rutas: [...], sinRepartidor: [{id_ruta, pedidos}], total }
 */
function armarRutas(pedidos, ctx) {
  var delDia = pedidos.filter(function (p) {
    return String(p.fecha_entrega) === ctx.fecha && normalizarTexto(p.estado) === 'asignado';
  });
  var porRuta = {};
  delDia.forEach(function (p) { (porRuta[p.id_ruta] = porRuta[p.id_ruta] || []).push(p); });

  var salida = { rutas: [], sinRepartidor: [], total: delDia.length };
  Object.keys(porRuta).sort().forEach(function (idRuta) {
    var lista = porRuta[idRuta];
    var ruta = buscarPorId_(ctx.rutas, 'id_ruta', idRuta);
    var rep = ruta ? buscarPorId_(ctx.repartidores, 'id_repartidor', ruta.id_repartidor) : null;
    if (!rep || !rep.correo) { salida.sinRepartidor.push({ id_ruta: idRuta, pedidos: lista }); return; }

    // Orden de visita: por colonia y luego por calle (el jefe de reparto ya conoce sus colonias).
    var paradas = lista.map(function (p) {
      var dir = buscarPorId_(ctx.direcciones, 'id_direccion', p.id_direccion) || {};
      var cli = buscarPorId_(ctx.clientes, 'id_cliente', p.id_cliente) || {};
      var cobro = '';
      if (p.forma_pago === 'CONTRA_ENTREGA') cobro = 'COBRAR AL ENTREGAR' + (p.observaciones ? ' · ' + String(p.observaciones).replace(/^.*Crédito bloqueado:\s*/, '') : '');
      else if (p.forma_pago === 'CONTADO') cobro = 'Contado';
      else cobro = 'Crédito (no cobrar)';
      return {
        id_pedido: p.id_pedido, id_cliente: p.id_cliente, nombre: p.nombre_cliente || cli.nombre || '',
        telefono: cli.telefono || '', calle: dir.calle || '', colonia: p.colonia || dir.colonia || '',
        garrafones: Number(p.garrafones) || 0, forma_pago: p.forma_pago, cobro: cobro
      };
    }).sort(function (a, b) {
      return normalizarTexto(a.colonia).localeCompare(normalizarTexto(b.colonia)) || a.calle.localeCompare(b.calle);
    });

    salida.rutas.push({
      id_ruta: idRuta, nombre_ruta: ruta.nombre, id_repartidor: rep.id_repartidor,
      repartidor: rep.nombre, correo: rep.correo, paradas: paradas,
      garrafones: paradas.reduce(function (s, x) { return s + x.garrafones; }, 0),
      cobros: paradas.filter(function (x) { return x.forma_pago === 'CONTRA_ENTREGA'; }).length
    });
  });
  return salida;
}

var DIAS_ES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
function fechaLarga(fechaStr) {
  var p = fechaStr.split('-');
  return DIAS_ES[diaSemana(fechaStr)] + ' ' + Number(p[2]) + '/' + Number(p[1]) + '/' + p[0];
}

/** Correo de texto para un repartidor. (El asunto no lleva la palabra "pedido" para no confundir al Proceso 1.) */
function correoRuta(ruta, fecha) {
  var l = [];
  l.push('Hola ' + ruta.repartidor + ',');
  l.push('');
  l.push('Esta es tu ruta ' + ruta.id_ruta + ' (' + ruta.nombre_ruta + ') para el ' + fechaLarga(fecha) + '.');
  l.push('Paradas: ' + ruta.paradas.length + ' · Garrafones a cargar: ' + ruta.garrafones + ' · Cobros contra entrega: ' + ruta.cobros);
  l.push('');
  ruta.paradas.forEach(function (x, i) {
    l.push((i + 1) + '. ' + x.nombre + ' (' + x.id_cliente + ') · ' + x.garrafones + ' garrafón(es)');
    l.push('   ' + x.calle + ', ' + x.colonia + (x.telefono ? ' · Tel. ' + x.telefono : ''));
    l.push('   ' + x.cobro + ' · ' + x.id_pedido);
  });
  l.push('');
  l.push('Al terminar, el jefe de reparto sube el cierre del día (garrafones entregados y devueltos por cliente).');
  l.push('');
  l.push('Agua Clara del Norte · mensaje automático');
  return { asunto: 'Ruta ' + ruta.id_ruta + ' · ' + fechaLarga(fecha), cuerpo: l.join('\n') };
}

/** Resumen para el jefe de reparto. */
function correoResumenRutas(res, fecha) {
  var l = ['Resumen de rutas para el ' + fechaLarga(fecha), ''];
  res.rutas.forEach(function (r) {
    l.push(r.id_ruta + ' ' + r.nombre_ruta + ' · ' + r.repartidor + ': ' + r.paradas.length + ' parada(s), ' +
           r.garrafones + ' garrafón(es), ' + r.cobros + ' cobro(s) contra entrega');
  });
  if (res.sinRepartidor.length) {
    l.push('');
    l.push('ATENCIÓN: rutas sin repartidor o sin correo (no se envió su ruta):');
    res.sinRepartidor.forEach(function (s) { l.push('  ' + s.id_ruta + ': ' + s.pedidos.length + ' pedido(s)'); });
  }
  var tot = res.rutas.reduce(function (s, r) { return s + r.garrafones; }, 0);
  l.push('');
  l.push('Total: ' + res.total + ' pedido(s), ' + tot + ' garrafón(es) en ' + res.rutas.length + ' ruta(s).');
  l.push('');
  l.push('Agua Clara del Norte · mensaje automático');
  return { asunto: 'Resumen de rutas · ' + fechaLarga(fecha), cuerpo: l.join('\n') };
}

/** Fecha del archivo cierre_aaaa-mm-dd.csv; si no trae fecha, la de respaldo. */
function fechaDeCierre(nombreArchivo, respaldo) {
  var m = String(nombreArchivo).match(/(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : respaldo;
}

/** Entero >= 0. Vacío cuenta como 0. Regresa NaN si no es válido. */
function enteroNoNegativo(v) {
  var s = String(v == null ? '' : v).trim();
  if (s === '') return 0;
  if (!/^\d+$/.test(s)) return NaN;
  return Number(s);
}

/**
 * Aplica el cierre del día: por cada fila (id_cliente, entregados, devueltos)
 *   prestados_nuevo = prestados_anterior + entregados − devueltos
 * y marca el pedido del día como ENTREGADO o NO_ENTREGADO.
 * ctx = { fecha, archivo, clientes, pedidos, saldos }
 * Regresa { saldos, cambiosPedidos: {id_pedido: {estado, observaciones}}, errores: [{clave, detalle}],
 *           aplicadas, sinCierre: [pedidos del día que nadie cerró] }
 * No modifica los arreglos de entrada.
 */
function aplicarCierre(filas, ctx) {
  var saldos = ctx.saldos.map(function (s) { return { id_cliente: s.id_cliente, prestados: Number(s.prestados) || 0, actualizado: s.actualizado }; });
  var abiertos = ctx.pedidos.filter(function (p) {
    var e = normalizarTexto(p.estado);
    return String(p.fecha_entrega) === ctx.fecha && (e === 'asignado' || e === 'en_ruta');
  });
  var usados = {}, cambios = {}, errores = [], aplicadas = 0;

  filas.forEach(function (f, i) {
    var clave = 'CIERRE:' + ctx.archivo + '#' + (i + 2);
    var cli = buscarPorId_(ctx.clientes, 'id_cliente', f.id_cliente);
    if (!cli) { errores.push({ clave: clave, detalle: 'Cliente no encontrado (' + (f.id_cliente || 'vacío') + ')' }); return; }
    var ent = enteroNoNegativo(f.entregados), dev = enteroNoNegativo(f.devueltos);
    if (isNaN(ent) || isNaN(dev)) { errores.push({ clave: clave, detalle: 'Cantidades inválidas para ' + cli.id_cliente + ': entregados "' + f.entregados + '", devueltos "' + f.devueltos + '"' }); return; }
    if (ent === 0 && dev === 0) { errores.push({ clave: clave, detalle: 'Fila sin movimiento para ' + cli.id_cliente }); return; }

    // El pedido del día de ese cliente (o el que indique id_pedido)
    var pedido = abiertos.filter(function (p) {
      return !usados[p.id_pedido] && normalizarTexto(p.id_cliente) === normalizarTexto(cli.id_cliente) &&
             (!f.id_pedido || normalizarTexto(p.id_pedido) === normalizarTexto(f.id_pedido));
    })[0] || null;
    if (ent > 0 && !pedido) {
      var yaCerrado = ctx.pedidos.some(function (p) {
        return String(p.fecha_entrega) === ctx.fecha && normalizarTexto(p.id_cliente) === normalizarTexto(cli.id_cliente) &&
               (/^(entregado|no_entregado)$/.test(normalizarTexto(p.estado)) || usados[p.id_pedido]);
      });
      errores.push({ clave: clave, detalle: (yaCerrado ? 'Duplicado: el pedido de ' + cli.id_cliente + ' del ' + ctx.fecha + ' ya tiene cierre'
                                                        : 'Entrega sin pedido: ' + cli.id_cliente + ' no tiene pedido abierto para el ' + ctx.fecha) });
      return;
    }
    if (pedido && ent > Number(pedido.garrafones)) {
      errores.push({ clave: clave, detalle: 'Se reportan ' + ent + ' entregados y el pedido ' + pedido.id_pedido + ' era de ' + pedido.garrafones });
      return;
    }

    var s = saldos.filter(function (x) { return normalizarTexto(x.id_cliente) === normalizarTexto(cli.id_cliente); })[0];
    if (!s) { s = { id_cliente: cli.id_cliente, prestados: 0, actualizado: '' }; saldos.push(s); }
    var nuevo = s.prestados + ent - dev;
    if (nuevo < 0) {
      errores.push({ clave: clave, detalle: cli.id_cliente + ' devuelve ' + dev + ' envase(s) pero solo tenía ' + (s.prestados + ent) + ' prestado(s)' });
      return;
    }
    s.prestados = nuevo;
    s.actualizado = ctx.fecha;
    aplicadas++;

    if (pedido) {
      usados[pedido.id_pedido] = true;
      var obs = ent === 0 ? 'No se entregó' : (ent < Number(pedido.garrafones) ? 'Entrega parcial: ' + ent + ' de ' + pedido.garrafones : 'Entregados ' + ent);
      obs += ' · devueltos ' + dev;
      cambios[pedido.id_pedido] = { estado: ent > 0 ? 'ENTREGADO' : 'NO_ENTREGADO', observaciones: obs };
    }
  });

  return {
    saldos: saldos, cambiosPedidos: cambios, errores: errores, aplicadas: aplicadas,
    sinCierre: abiertos.filter(function (p) { return !usados[p.id_pedido]; })
  };
}

/* Para pruebas con Node (en Apps Script no existe `module`). */
if (typeof module !== 'undefined') {
  module.exports = {
    proximoDiaReparto: proximoDiaReparto, tocaEnviarRutas: tocaEnviarRutas, armarRutas: armarRutas, correoRuta: correoRuta,
    correoResumenRutas: correoResumenRutas, fechaDeCierre: fechaDeCierre, aplicarCierre: aplicarCierre,
    enteroNoNegativo: enteroNoNegativo, fechaLarga: fechaLarga
  };
}
