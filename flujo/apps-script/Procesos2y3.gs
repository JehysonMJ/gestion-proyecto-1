/**
 * Procesos2y3.gs — PROCESO 2 (rutas y envases) y PROCESO 3 (cobranza).
 *
 * Proceso 2 (Revisión 2): completo.
 *   - enviarRutas      19:00 diario: cada repartidor recibe su ruta del siguiente día de reparto.
 *   - procesarCierres_ cuando llega cierre_aaaa-mm-dd.csv a /Entrada (lo revisa cicloEntradas cada 10 min)
 *                      actualiza SaldoEnvases y marca cada pedido como ENTREGADO o NO_ENTREGADO.
 *   - cierreDelDia     21:00 diario: procesa el cierre si llegó y avisa de los pedidos que nadie cerró.
 * En MODO=PRUEBA las rutas salen en cuanto se registran pedidos (decisión D7 de 4-herramientas.md),
 * para que la prueba de aceptación recorra la cadena completa sin esperar a las 19:00.
 *
 * Proceso 3 (cobranza): completo.
 *   - procesarPagos_     cuando llega pagos*.csv a /Entrada: concilia contra Facturas (RF10).
 *   - actualizarCredito_ después de cada cierre o lote de pagos y a las 07:00: suspende o reactiva (RF11).
 *   - estadosDeCuenta    lunes 08:00: estado de cuenta a cada tienda a crédito (RF12).
 *   - cobranzaDiaria     07:00: vencimientos del día y reportes al dueño y a la contadora (RF13).
 */

/** 19:00 — Envía a cada repartidor su ruta del siguiente día de reparto. (Paquete 4.1, RF08) */
function enviarRutas() {
  enviarRutas_(false);
}

/**
 * @param {boolean} silencioso true cuando lo llama cicloEntradas en MODO=PRUEBA:
 *   si no hay pedidos nuevos no escribe nada en la Bitácora.
 */
function enviarRutas_(silencioso) {
  var candado = LockService.getScriptLock();
  candado.waitLock(30000);
  try {
    var cfg = config_();
    var t = ahora_(cfg);
    var fecha = proximoDiaReparto(t.hoy, normalizarTexto(cfg.REPARTO_DOMINGO) === 'si');
    var pedidos = leer_(HOJAS.PEDIDOS);
    var res = armarRutas(pedidos, {
      fecha: fecha, rutas: leer_(HOJAS.RUTAS), repartidores: leer_(HOJAS.REPARTIDORES),
      direcciones: leer_(HOJAS.DIRECCIONES), clientes: leer_(HOJAS.CLIENTES)
    });
    if (!res.total) {
      if (!silencioso) {
        var yaEnviados = pedidos.filter(function (p) { return String(p.fecha_entrega) === fecha && String(p.estado) === 'EN_RUTA'; }).length;
        bitacora_('Rutas', yaEnviados ? 'Respaldo 19:00' : 'Sin pedidos',
                  yaEnviados ? 'Las rutas del ' + fecha + ' ya se habían enviado desde el ciclo (' + yaEnviados + ' pedido(s) EN_RUTA)'
                             : 'No hay pedidos ASIGNADO para el ' + fecha);
      }
      return;
    }

    var enviados = {};
    res.rutas.forEach(function (r) {
      var c = correoRuta(r, fecha);
      MailApp.sendEmail(r.correo, c.asunto, c.cuerpo, { name: 'Agua Clara del Norte' });
      r.paradas.forEach(function (p) { enviados[p.id_pedido] = { estado: 'EN_RUTA' }; });
    });
    res.sinRepartidor.forEach(function (s) {
      excepcion_('Rutas', 'RUTA', s.id_ruta, 'La ruta ' + s.id_ruta + ' no tiene repartidor con correo: ' + s.pedidos.length + ' pedido(s) sin enviar');
    });
    actualizarPorId_(HOJAS.PEDIDOS, 'id_pedido', enviados);

    if (cfg.CORREO_JEFE_REPARTO) {
      var resumen = correoResumenRutas(res, fecha);
      MailApp.sendEmail(cfg.CORREO_JEFE_REPARTO, resumen.asunto, resumen.cuerpo, { name: 'Agua Clara del Norte' });
    }
    bitacora_('Rutas', 'Rutas enviadas', res.rutas.length + ' ruta(s), ' + Object.keys(enviados).length +
              ' pedido(s) para el ' + fecha + (res.sinRepartidor.length ? '; ' + res.sinRepartidor.length + ' ruta(s) sin repartidor' : '') +
              '. Cuota de correo restante hoy: ' + MailApp.getRemainingDailyQuota());
  } finally {
    candado.releaseLock();
  }
}

/** 21:00 — Procesa el cierre si llegó y avisa de los pedidos del día que quedaron sin cerrar. (Paquete 4.2, RF09) */
function cierreDelDia() {
  procesarCierres_();
  var cfg = config_();
  var hoy = ahora_(cfg).hoy;
  var abiertos = leer_(HOJAS.PEDIDOS).filter(function (p) {
    return String(p.fecha_entrega) === hoy && /^(ASIGNADO|EN_RUTA)$/.test(String(p.estado));
  });
  if (abiertos.length) {
    excepcion_('Envases', 'CIERRE', 'cierre_' + hoy + '.csv',
      abiertos.length + ' pedido(s) del ' + hoy + ' sin cierre: ' + abiertos.map(function (p) { return p.id_pedido + ' ' + p.id_cliente; }).join(', '));
    bitacora_('Envases', 'Cierre incompleto', abiertos.length + ' pedido(s) del ' + hoy + ' sin cierre');
  } else {
    bitacora_('Envases', 'Cierre 21:00', 'Todos los pedidos del ' + hoy + ' tienen cierre');
  }
}

/**
 * Lee cada cierre_*.csv de /Entrada, actualiza SaldoEnvases y el estado de los pedidos,
 * manda a Excepciones lo que no cuadra y mueve el archivo a /Procesados.
 */
function procesarCierres_() {
  var entrada = DriveApp.getFolderById(prop_('ID_ENTRADA'));
  var procesados = DriveApp.getFolderById(prop_('ID_PROCESADOS'));
  var it = entrada.getFiles(), archivos = [];
  while (it.hasNext()) {
    var f = it.next();
    if (/^cierre.*\.csv$/i.test(f.getName())) archivos.push(f);
  }
  if (!archivos.length) return 0;
  archivos.sort(function (a, b) { return a.getName().localeCompare(b.getName()); });

  var candado = LockService.getScriptLock();
  candado.waitLock(30000);
  try {
    var cfg = config_();
    var hoy = ahora_(cfg).hoy;
    archivos.forEach(function (f) {
      var texto = f.getBlob().getDataAsString('UTF-8');
      if (texto.indexOf('�') >= 0) texto = f.getBlob().getDataAsString('Windows-1252');
      var fecha = fechaDeCierre(f.getName(), hoy);
      var r = aplicarCierre(parsearCSV(texto), {
        fecha: fecha, archivo: f.getName(), clientes: leer_(HOJAS.CLIENTES),
        pedidos: leer_(HOJAS.PEDIDOS), saldos: leer_(HOJAS.SALDO_ENVASES)
      });
      escribirTodo_(HOJAS.SALDO_ENVASES, r.saldos);
      actualizarPorId_(HOJAS.PEDIDOS, 'id_pedido', r.cambiosPedidos);
      r.errores.forEach(function (e) { excepcion_('Envases', 'CIERRE', e.clave, e.detalle); });
      f.moveTo(procesados);
      bitacora_('Envases', 'Cierre ' + f.getName(), r.aplicadas + ' fila(s) aplicada(s), ' + r.errores.length +
                ' con error, ' + r.sinCierre.length + ' pedido(s) del ' + fecha + ' sin cierre');
    });
  } finally {
    candado.releaseLock();
  }
  return archivos.length;
}

/* ======================= PROCESO 3 · COBRANZA ======================= */

/**
 * Lee cada pagos*.csv de /Entrada, concilia contra Facturas (RF10), guarda los aplicados en Pagos,
 * manda a Excepciones lo que no cuadra y mueve el archivo a /Procesados. Regresa cuántos archivos procesó.
 */
function procesarPagos_() {
  var entrada = DriveApp.getFolderById(prop_('ID_ENTRADA'));
  var procesados = DriveApp.getFolderById(prop_('ID_PROCESADOS'));
  var it = entrada.getFiles(), archivos = [];
  while (it.hasNext()) {
    var f = it.next();
    if (/^pagos.*\.csv$/i.test(f.getName())) archivos.push(f);
  }
  if (!archivos.length) return 0;
  archivos.sort(function (a, b) { return a.getName().localeCompare(b.getName()); });

  var candado = LockService.getScriptLock();
  candado.waitLock(30000);
  try {
    var hoy = ahora_(config_()).hoy;
    archivos.forEach(function (f) {
      var texto = f.getBlob().getDataAsString('UTF-8');
      if (texto.indexOf('\uFFFD') >= 0) texto = f.getBlob().getDataAsString('Windows-1252');
      var claves = {};
      leer_(HOJAS.PAGOS).forEach(function (p) { claves[p.clave_origen] = true; });
      var r = conciliarPagos(parsearCSV(texto), {
        clientes: leer_(HOJAS.CLIENTES), facturas: leer_(HOJAS.FACTURAS), clavesAplicadas: claves, archivo: f.getName(), hoy: hoy
      });
      escribirTodo_(HOJAS.FACTURAS, r.facturas);
      agregar_(HOJAS.PAGOS, r.aplicados);
      r.errores.forEach(function (e) { excepcion_('Cobranza', 'PAGO', e.clave, e.detalle); });
      f.moveTo(procesados);
      var total = r.aplicados.reduce(function (s, p) { return s + p.monto; }, 0);
      bitacora_('Cobranza', 'Pagos ' + f.getName(), r.aplicados.length + ' aplicado(s) por ' + pesos(total) + ', ' + r.errores.length + ' a excepciones');
    });
  } finally {
    candado.releaseLock();
  }
  return archivos.length;
}

/**
 * Suspende o reactiva el crédito de cada tienda según la regla R2 (RF11) y escribe el cambio en Clientes.
 * Se llama a las 07:00 (vencimientos por fecha) y cada vez que llega un cierre o un lote de pagos.
 */
function actualizarCredito_(origen) {
  var candado = LockService.getScriptLock();
  candado.waitLock(30000);
  try {
    var hoy = ahora_(config_()).hoy;
    var ev = evaluarCartera({ clientes: leer_(HOJAS.CLIENTES), facturas: leer_(HOJAS.FACTURAS), saldos: leer_(HOJAS.SALDO_ENVASES), hoy: hoy });
    var cambios = {}, texto = [];
    ev.forEach(function (x) {
      cambios[x.id_cliente] = { estado_credito: x.ahora, motivo_suspension: x.motivo };
      if (x.cambio) texto.push(x.id_cliente + ' ' + x.antes + ' → ' + x.ahora + (x.motivo ? ': ' + x.motivo : ''));
    });
    actualizarPorId_(HOJAS.CLIENTES, 'id_cliente', cambios);
    if (texto.length) bitacora_('Cobranza', 'Crédito actualizado (' + origen + ')', texto.join('; '));
    return texto.length;
  } finally {
    candado.releaseLock();
  }
}

/** 07:00 — Vencimientos del día (suspende o reactiva crédito) y reportes al dueño y a la contadora. (5.2, 6.1) */
function cobranzaDiaria() {
  procesarPagos_();
  actualizarCredito_('07:00');
  enviarReportes_();
}

/** Reporte de cartera y garrafones al dueño, y de conciliación y excepciones a la contadora (RF13). */
function enviarReportes_() {
  var cfg = config_();
  var hoy = ahora_(cfg).hoy;
  var datos = { clientes: leer_(HOJAS.CLIENTES), facturas: leer_(HOJAS.FACTURAS), saldos: leer_(HOJAS.SALDO_ENVASES),
                pagos: leer_(HOJAS.PAGOS), excepciones: leer_(HOJAS.EXCEPCIONES), hoy: hoy };
  var enviados = [];
  if (cfg.CORREO_DUENO) {
    var rd = reporteDueno(datos);
    MailApp.sendEmail(cfg.CORREO_DUENO, rd.asunto, rd.cuerpo, { name: 'Agua Clara del Norte' });
    enviados.push('dueño (vencido ' + pesos(rd.cifras.vencido) + ', ' + rd.cifras.prestados + ' garrafones)');
  }
  if (cfg.CORREO_CONTADORA) {
    var rc = reporteContadora(datos);
    MailApp.sendEmail(cfg.CORREO_CONTADORA, rc.asunto, rc.cuerpo, { name: 'Agua Clara del Norte' });
    enviados.push('contadora');
  }
  bitacora_('Reportes', 'Reportes diarios', 'Enviados a: ' + (enviados.join(', ') || 'nadie (faltan correos en Config)'));
}

/**
 * Lunes 08:00 (respaldo) — Estado de cuenta a cada tienda a crédito. (Paquete 5.3, RF12)
 * Desde la SC-01 lo envía primero el ciclo de 10 min (08:00–08:10). Si ya salió hoy, el respaldo no lo repite.
 */
function estadosDeCuenta() {
  estadosDeCuenta_(false);
}

/** @param {boolean} forzar true en MODO=PRUEBA: se envía aunque ya haya salido ese día (ensayos repetidos). */
function estadosDeCuenta_(forzar) {
  var cfg = config_();
  var hoy = ahora_(cfg).hoy;
  var props = PropertiesService.getScriptProperties();
  if (!forzar && props.getProperty('ULTIMO_ESTADO_CUENTA') === hoy) {
    bitacora_('Cobranza', 'Respaldo lunes 08:00', 'Los estados de cuenta del ' + hoy + ' ya se habían enviado desde el ciclo');
    return;
  }
  var datos = { facturas: leer_(HOJAS.FACTURAS), pagos: leer_(HOJAS.PAGOS), saldos: leer_(HOJAS.SALDO_ENVASES),
                hoy: hoy, diasCredito: Number(cfg.DIAS_CREDITO) || 15 };
  var enviados = [], sinCorreo = [];
  leer_(HOJAS.CLIENTES).forEach(function (c) {
    if (normalizarTexto(c.tipo) !== 'tienda' || normalizarTexto(c.credito) !== 'si') return;
    if (!c.correo) { sinCorreo.push(c.id_cliente); return; }
    var e = estadoDeCuenta(c, datos);
    MailApp.sendEmail(c.correo, e.asunto, e.cuerpo, { name: 'Agua Clara del Norte' });
    enviados.push(c.id_cliente);
  });
  sinCorreo.forEach(function (id) { excepcion_('Cobranza', 'ESTADO_CUENTA', id, 'La tienda ' + id + ' no tiene correo: no recibió su estado de cuenta'); });
  // Solo el envío real cuenta para "ya salió esta semana". En MODO=PRUEBA 'hoy' es una fecha simulada:
  // si se guardara, el lunes real con esa fecha creería que ya se envió (pasó el lunes 7 dic, ver versión 0.9).
  if (!forzar) props.setProperty('ULTIMO_ESTADO_CUENTA', hoy);
  bitacora_('Cobranza', 'Estados de cuenta', enviados.length + ' enviado(s): ' + enviados.join(', ') +
            (sinCorreo.length ? '; sin correo: ' + sinCorreo.join(', ') : '') + '. Cuota de correo restante hoy: ' + MailApp.getRemainingDailyQuota());
}
