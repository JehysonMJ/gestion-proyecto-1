/**
 * Logica.gs — Reglas de negocio puras (sin servicios de Google).
 * Por eso se pueden probar fuera de Apps Script con Node: ver /flujo/pruebas.
 */

/** Quita acentos, espacios dobles y pasa a minúsculas: "Col. Del Valle " -> "del valle". */
function normalizarTexto(t) {
  return String(t == null ? '' : t)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^\s*(col\.?|colonia|fracc\.?|fraccionamiento)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Suma n días a una fecha 'aaaa-mm-dd' y regresa 'aaaa-mm-dd'. */
function sumarDias(fechaStr, n) {
  var p = fechaStr.split('-').map(Number);
  var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Día de la semana de 'aaaa-mm-dd' (0 = domingo). */
function diaSemana(fechaStr) {
  var p = fechaStr.split('-').map(Number);
  return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();
}

/** 'HH:mm' -> minutos desde medianoche. */
function aMinutos(hhmm) {
  var p = String(hhmm).split(':').map(Number);
  return p[0] * 60 + (p[1] || 0);
}

/**
 * Fecha de entrega: el día siguiente; si el pedido llegó después del corte,
 * un día más. Si cae en domingo y no hay reparto en domingo, pasa al lunes.
 */
function calcularFechaEntrega(fechaStr, horaStr, horaCorte, repartoDomingo) {
  var dias = aMinutos(horaStr) > aMinutos(horaCorte) ? 2 : 1;
  var f = sumarDias(fechaStr, dias);
  if (!repartoDomingo && diaSemana(f) === 0) f = sumarDias(f, 1);
  return f;
}

/** Lee "Clave: valor" de un texto libre (correo). Tolera acentos y mayúsculas. */
function extraerCampo(texto, nombres) {
  var lineas = String(texto || '').split(/\r?\n/);
  for (var i = 0; i < lineas.length; i++) {
    var m = lineas[i].match(/^\s*([^:]+):\s*(.+?)\s*$/);
    if (!m) continue;
    var clave = normalizarTexto(m[1]);
    for (var j = 0; j < nombres.length; j++) {
      if (clave === nombres[j]) return m[2];
    }
  }
  return '';
}

/** Convierte el cuerpo de un correo de pedido en un pedido "crudo". */
function interpretarCorreoPedido(cuerpo, remitente) {
  var correo = (String(remitente || '').match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/) || [''])[0].toLowerCase();
  return {
    id_cliente: extraerCampo(cuerpo, ['cliente', 'id cliente', 'id_cliente', 'no. cliente', 'numero de cliente']).toUpperCase(),
    direccion: extraerCampo(cuerpo, ['direccion', 'domicilio', 'entregar en', 'sucursal']),
    garrafones: extraerCampo(cuerpo, ['garrafones', 'cantidad', 'piezas']),
    folio: extraerCampo(cuerpo, ['folio', 'referencia']),
    correo: correo
  };
}

/** Parser CSV sencillo con comillas. Regresa arreglo de objetos con los encabezados normalizados. */
function parsearCSV(texto) {
  var filas = [], fila = [], campo = '', comillas = false;
  texto = String(texto).replace(/^﻿/, '');
  // Excel en español guarda los CSV separados con ";". Se detecta con el encabezado.
  var primera = texto.split(/\r?\n/)[0];
  var sep = (primera.split(';').length > primera.split(',').length) ? ';' : ',';
  for (var i = 0; i < texto.length; i++) {
    var c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fila.push(campo); campo = '';
      if (fila.some(function (x) { return x.trim() !== ''; })) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  fila.push(campo);
  if (fila.some(function (x) { return x.trim() !== ''; })) filas.push(fila);
  if (!filas.length) return [];
  var enc = filas[0].map(function (h) { return normalizarTexto(h).replace(/ /g, '_').replace(/[.#°º]/g, '').replace(/_+/g, '_').replace(/^_|_$/g, ''); });
  // Sinónimos de columnas (riesgo R02): solo se usan si el archivo no trae ya el nombre oficial.
  Object.keys(ALIAS_COLUMNAS).forEach(function (oficial) {
    if (enc.indexOf(oficial) >= 0) return;
    for (var a = 0; a < ALIAS_COLUMNAS[oficial].length; a++) {
      var k = enc.indexOf(ALIAS_COLUMNAS[oficial][a]);
      if (k >= 0) { enc[k] = oficial; break; }
    }
  });
  return filas.slice(1).map(function (f) {
    var o = {};
    enc.forEach(function (h, k) { o[h] = (f[k] || '').trim(); });
    return o;
  });
}

/**
 * Elige la dirección de entrega de un cliente que puede tener varias.
 * Acepta el ID de dirección o su alias ("Casa", "Bodega"). Si no se indica:
 * una sola dirección -> esa; varias -> la marcada como principal; si no hay
 * principal, es ambiguo y se manda a excepciones.
 */
function elegirDireccion(direccionesCliente, indicada) {
  if (!direccionesCliente.length) return { error: 'El cliente no tiene direcciones registradas' };
  var ind = normalizarTexto(indicada);
  if (ind) {
    var hit = direccionesCliente.filter(function (d) {
      return normalizarTexto(d.id_direccion) === ind || normalizarTexto(d.alias) === ind;
    });
    if (hit.length === 1) return { direccion: hit[0] };
    return { error: 'La dirección "' + indicada + '" no pertenece al cliente' };
  }
  if (direccionesCliente.length === 1) return { direccion: direccionesCliente[0] };
  var princ = direccionesCliente.filter(function (d) { return normalizarTexto(d.principal) === 'si'; });
  if (princ.length === 1) return { direccion: princ[0], nota: 'Sin dirección indicada: se usó la principal' };
  return { error: 'El cliente tiene varias direcciones y no indicó cuál' };
}

/**
 * Otros nombres con los que el cliente podría llamar a una columna (ya normalizados: minúsculas, sin acentos,
 * espacios como "_"). No se incluyen nombres ambiguos: "cantidad" sí es garrafones en pedidos, pero no se usa
 * para el monto de un pago; "saldo" no se usa para los garrafones prestados.
 */
var ALIAS_COLUMNAS = {
  id_cliente: ['cliente', 'clave_cliente', 'cve_cliente', 'no_cliente', 'num_cliente', 'numero_cliente', 'codigo_cliente', 'id_del_cliente'],
  garrafones: ['cantidad', 'garrafones_pedidos', 'num_garrafones', 'no_garrafones', 'piezas', 'unidades'],
  direccion: ['domicilio', 'sucursal', 'direccion_de_entrega', 'alias_direccion'],
  folio: ['folio_pedido', 'no_pedido', 'num_pedido', 'numero_pedido'],
  entregados: ['garrafones_entregados', 'entregado', 'llenos', 'llenos_entregados'],
  devueltos: ['garrafones_devueltos', 'devuelto', 'vacios', 'envases_devueltos', 'vacios_devueltos'],
  id_pago: ['folio_pago', 'no_pago', 'num_pago', 'numero_pago', 'pago_id'],
  monto: ['importe', 'monto_pagado', 'cantidad_pagada', 'total_pagado'],
  referencia: ['concepto', 'descripcion', 'referencia_bancaria'],
  fecha_vencimiento: ['vencimiento', 'vence', 'fecha_de_vencimiento'],
  prestados: ['garrafones_prestados', 'envases_prestados', 'en_comodato']
};

/**
 * Fecha a 'aaaa-mm-dd'. Acepta 'aaaa-mm-dd' (con o sin hora) y 'dd/mm/aaaa' o 'dd-mm-aaaa',
 * que es como Excel en español guarda las fechas. Otra cosa se regresa tal cual.
 */
function normalizarFecha(v) {
  var s = String(v == null ? '' : v).trim();
  var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
  m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return s;
}

/**
 * Regla R2 (restricción del proyecto): una tienda pierde el crédito si tiene
 * una factura vencida con saldo O si debe envases (prestados > límite).
 */
function evaluarCredito(cliente, facturasCliente, prestados, hoyStr) {
  var motivos = [];
  var vencidas = facturasCliente.filter(function (f) {
    return Number(f.saldo) > 0 && normalizarFecha(f.fecha_vencimiento) < hoyStr;
  });
  if (vencidas.length) motivos.push('pago vencido (' + vencidas.map(function (f) { return f.folio; }).join(', ') + ')');
  var limite = Number(cliente.limite_envases || 0);
  if (Number(prestados || 0) > limite) motivos.push('debe ' + (Number(prestados) - limite) + ' envase(s)');
  if (normalizarTexto(cliente.estado_credito) === 'suspendido' && !motivos.length) {
    motivos.push('crédito suspendido en espera de conciliación');
  }
  return { bloqueado: motivos.length > 0, motivos: motivos };
}

/** Forma de pago del pedido según tipo de cliente y crédito. */
function decidirFormaPago(cliente, evaluacion) {
  var esTiendaConCredito = normalizarTexto(cliente.tipo) === 'tienda' && normalizarTexto(cliente.credito) === 'si';
  if (!esTiendaConCredito) return 'CONTADO';
  return evaluacion.bloqueado ? 'CONTRA_ENTREGA' : 'CREDITO';
}

/**
 * Corazón del Proceso 1: valida un pedido crudo y lo deja listo para guardar,
 * o regresa el error que va a la hoja de Excepciones.
 * ctx = { clientes, direcciones, colonias, facturas, saldos, clavesExistentes, hoy, hora, cfg }
 */
function procesarPedido(crudo, ctx) {
  var r = { ok: false, clave_origen: crudo.clave_origen, origen: crudo.origen };
  if (ctx.clavesExistentes[crudo.clave_origen]) { r.error = 'Duplicado: ya se registró ' + crudo.clave_origen; r.duplicado = true; return r; }

  var cliente = null;
  if (crudo.id_cliente) {
    cliente = ctx.clientes.filter(function (c) { return normalizarTexto(c.id_cliente) === normalizarTexto(crudo.id_cliente); })[0];
  } else if (crudo.correo) {
    var porCorreo = ctx.clientes.filter(function (c) { return normalizarTexto(c.correo) === normalizarTexto(crudo.correo); });
    if (porCorreo.length === 1) cliente = porCorreo[0];
  }
  if (!cliente) { r.error = 'Cliente no encontrado (' + (crudo.id_cliente || crudo.correo || 'sin dato') + ')'; return r; }

  var cant = Number(String(crudo.garrafones).replace(/[^\d.]/g, ''));
  var max = Number(ctx.cfg.MAX_GARRAFONES || 100);
  if (!cant || cant !== Math.floor(cant) || cant < 1 || cant > max) {
    r.error = 'Cantidad de garrafones inválida: "' + crudo.garrafones + '"'; return r;
  }

  var dirs = ctx.direcciones.filter(function (d) { return normalizarTexto(d.id_cliente) === normalizarTexto(cliente.id_cliente); });
  var elec = elegirDireccion(dirs, crudo.direccion);
  if (elec.error) { r.error = elec.error + ' [' + cliente.id_cliente + ']'; return r; }
  var dir = elec.direccion;

  var col = normalizarTexto(dir.colonia);
  var ruta = ctx.colonias.filter(function (c) { return normalizarTexto(c.colonia) === col; })[0];
  if (!ruta) { r.error = 'La colonia "' + dir.colonia + '" no tiene ruta asignada'; return r; }

  var facts = ctx.facturas.filter(function (f) { return normalizarTexto(f.id_cliente) === normalizarTexto(cliente.id_cliente); });
  var saldo = ctx.saldos.filter(function (s) { return normalizarTexto(s.id_cliente) === normalizarTexto(cliente.id_cliente); })[0];
  var ev = evaluarCredito(cliente, facts, saldo ? saldo.prestados : 0, ctx.hoy);
  var forma = decidirFormaPago(cliente, ev);

  var obs = [];
  if (elec.nota) obs.push(elec.nota);
  if (forma === 'CONTRA_ENTREGA') obs.push('Crédito bloqueado: ' + ev.motivos.join('; '));

  r.ok = true;
  r.pedido = {
    origen: crudo.origen,
    clave_origen: crudo.clave_origen,
    id_cliente: cliente.id_cliente,
    nombre_cliente: cliente.nombre,
    tipo_cliente: cliente.tipo,
    id_direccion: dir.id_direccion,
    colonia: dir.colonia,
    id_ruta: ruta.id_ruta,
    fecha_entrega: calcularFechaEntrega(ctx.hoy, ctx.hora, ctx.cfg.HORA_CORTE || '18:30', normalizarTexto(ctx.cfg.REPARTO_DOMINGO) === 'si'),
    garrafones: cant,
    forma_pago: forma,
    estado: 'ASIGNADO',
    observaciones: obs.join(' | ')
  };
  r.bloqueo = ev;
  return r;
}

/** ID consecutivo legible: P-20261130-0007 */
function generarIdPedido(fechaStr, consecutivo) {
  return 'P-' + fechaStr.replace(/-/g, '') + '-' + ('000' + consecutivo).slice(-4);
}

/* Para pruebas con Node (en Apps Script no existe `module`). */
if (typeof module !== 'undefined') {
  module.exports = {
    normalizarTexto: normalizarTexto, sumarDias: sumarDias, diaSemana: diaSemana,
    calcularFechaEntrega: calcularFechaEntrega, extraerCampo: extraerCampo,
    interpretarCorreoPedido: interpretarCorreoPedido, parsearCSV: parsearCSV,
    elegirDireccion: elegirDireccion, evaluarCredito: evaluarCredito,
    decidirFormaPago: decidirFormaPago, procesarPedido: procesarPedido,
    generarIdPedido: generarIdPedido, normalizarFecha: normalizarFecha, ALIAS_COLUMNAS: ALIAS_COLUMNAS
  };
}
