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
 * Proceso 3: los disparadores existen y dejan constancia en la Bitácora; la lógica es de la Entrega.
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
      if (!silencioso) bitacora_('Rutas', 'Sin pedidos', 'No hay pedidos ASIGNADO para el ' + fecha);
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
  if (!archivos.length) return;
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
}

/** 07:00 — Concilia pagos, marca vencimientos y suspende/reactiva crédito. (Paquetes 5.1 y 5.2) */
function cobranzaDiaria() {
  bitacora_('Cobranza', 'Disparo 07:00', 'Pendiente de implementar (Entrega)');
}

/** Lunes 08:00 — Estado de cuenta semanal a cada tienda a crédito. (Paquete 5.3) */
function estadosDeCuenta() {
  bitacora_('Cobranza', 'Disparo lunes 08:00', 'Pendiente de implementar (Entrega)');
}
