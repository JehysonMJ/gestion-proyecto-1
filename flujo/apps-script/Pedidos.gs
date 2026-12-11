/**
 * Pedidos.gs — PROCESO 1: registrar y asignar cada pedido a la ruta del día siguiente.
 *
 * Disparadores (los crea instalar()):
 *   - alRecibirFormulario: instantáneo, cada vez que alguien llena el formulario.
 *   - cicloEntradas: cada 10 minutos revisa correos nuevos y archivos CSV en /Entrada.
 * Nadie tiene que presionar nada: los dos corren solos en los servidores de Google.
 */

var TITULOS_FORM = {
  cliente: 'Número de cliente',
  direccion: 'Dirección de entrega (alias o ID; opcional si solo tiene una)',
  garrafones: 'Garrafones',
  comentarios: 'Comentarios'
};

/** Disparador del formulario. */
function alRecibirFormulario(e) {
  var resp = e.response;
  var datos = {};
  resp.getItemResponses().forEach(function (ir) { datos[ir.getItem().getTitle()] = String(ir.getResponse()); });
  registrarPedidos_([{
    origen: 'FORMULARIO',
    clave_origen: 'FORM:' + resp.getId(),
    id_cliente: (datos[TITULOS_FORM.cliente] || '').trim().toUpperCase(),
    direccion: datos[TITULOS_FORM.direccion] || '',
    garrafones: datos[TITULOS_FORM.garrafones] || '',
    correo: resp.getRespondentEmail ? resp.getRespondentEmail() : ''
  }]);
}

/**
 * Disparador de tiempo (cada 10 min). Encadena los procesos por llegada de datos:
 * catálogos y pedidos (Proceso 1) → en MODO=PRUEBA, rutas (Proceso 2) → cierres (Proceso 2) →
 * pagos y crédito (Proceso 3) → en MODO=PRUEBA, estados de cuenta y reportes.
 * Así, si llegan todos los archivos juntos, un solo ciclo recorre la cadena completa (decisión D7).
 */
function cicloEntradas() {
  var cfg = config_();
  var prueba = String(cfg.MODO).toUpperCase() === 'PRUEBA';
  var t = ahora_(cfg);
  revisarCarpeta();
  revisarCorreo();
  // SC-01: desde las 19:00 el ciclo envía las rutas (19:00–19:10); el disparador de las 19:00 queda de respaldo.
  if (prueba || tocaEnviarRutas(t.hora, cfg.HORA_RUTAS)) enviarRutas_(true);
  var cierres = procesarCierres_();
  var pagos = procesarPagos_();
  if (cierres || pagos) actualizarCredito_(pagos ? 'pagos' : 'cierre');
  // En modo prueba la cadena termina en cuanto llega un cierre o un lote de pagos: estados de cuenta y reportes
  // sin esperar al lunes ni a las 07:00 (así se ven aunque el cliente no mande archivo de pagos).
  if (prueba && (cierres || pagos)) { estadosDeCuenta_(true); enviarReportes_(); }
  // SC-01: el lunes desde las 08:00 el ciclo envía los estados de cuenta una vez (08:00–08:10).
  else if (!prueba && tocaEstadosDeCuenta(t.hoy, t.hora, PropertiesService.getScriptProperties().getProperty('ULTIMO_ESTADO_CUENTA'))) estadosDeCuenta_(false);
}

/** Lee los correos de pedido que no se han procesado. */
function revisarCorreo() {
  var cfg = config_();
  var palabra = cfg.ASUNTO_PEDIDO || 'pedido';
  var hecho = GmailApp.getUserLabelByName(ETIQUETA_PROCESADO) || GmailApp.createLabel(ETIQUETA_PROCESADO);
  var hilos = GmailApp.search('subject:(' + palabra + ') -label:' + ETIQUETA_PROCESADO.replace('/', '-') + ' newer_than:7d', 0, 50);
  var crudos = [];
  hilos.forEach(function (hilo) {
    hilo.getMessages().forEach(function (m) {
      var p = interpretarCorreoPedido(m.getPlainBody(), m.getFrom());
      p.origen = 'CORREO';
      p.clave_origen = p.folio ? 'FOLIO:' + p.folio : 'CORREO:' + m.getId();
      crudos.push(p);
    });
    hilo.addLabel(hecho);
    hilo.markRead();
  });
  if (crudos.length) registrarPedidos_(crudos);
}

/**
 * Revisa /Entrada. Los catálogos (clientes.csv, direcciones.csv, ...) reemplazan su hoja;
 * los archivos que empiezan con "pedidos" se registran como pedidos.
 * Todo archivo leído se mueve a /Procesados para no leerlo dos veces.
 */
function revisarCarpeta() {
  var entrada = DriveApp.getFolderById(prop_('ID_ENTRADA'));
  var procesados = DriveApp.getFolderById(prop_('ID_PROCESADOS'));
  var archivos = [];
  var it = entrada.getFiles();
  while (it.hasNext()) archivos.push(it.next());
  // Catálogos primero, para que los pedidos del mismo lote ya los encuentren.
  archivos.sort(function (a, b) { return esCatalogo_(a.getName()) === esCatalogo_(b.getName()) ? a.getName().localeCompare(b.getName()) : (esCatalogo_(a.getName()) ? -1 : 1); });

  archivos.forEach(function (f) {
    var nombre = f.getName().toLowerCase();
    if (!/\.csv$/.test(nombre)) return;
    var texto = f.getBlob().getDataAsString('UTF-8');
    if (texto.indexOf('\uFFFD') >= 0) texto = f.getBlob().getDataAsString('Windows-1252'); // CSV de Excel en Windows
    var filas = parsearCSV(texto);
    var cat = esCatalogo_(nombre);
    if (cat) {
      reemplazarHoja_(cat, filas);
      bitacora_('Catálogos', 'Carga ' + nombre, filas.length + ' fila(s)');
    } else if (/^pedidos/.test(nombre)) {
      registrarPedidos_(filas.map(function (r, i) {
        return {
          origen: 'ARCHIVO',
          clave_origen: r.folio ? 'FOLIO:' + r.folio : 'ARCHIVO:' + f.getName() + '#' + (i + 2),
          id_cliente: String(r.id_cliente || '').toUpperCase(),
          direccion: r.direccion || r.id_direccion || '',
          garrafones: r.garrafones || r.cantidad || '',
          folio: r.folio || ''
        };
      }));
    } else {
      return; // Archivos de los procesos 2 y 3 (cierre, pagos): los toman sus propios disparadores.
    }
    f.moveTo(procesados);
  });
}

/** Archivos CSV que reemplazan un catálogo. */
var CATALOGOS_CSV = {
  'clientes': 'CLIENTES', 'direcciones': 'DIRECCIONES', 'colonias_rutas': 'COLONIAS',
  'rutas': 'RUTAS', 'repartidores': 'REPARTIDORES', 'facturas': 'FACTURAS',
  'saldo_envases': 'SALDO_ENVASES'
};

function esCatalogo_(nombre) {
  var base = String(nombre).toLowerCase().replace(/\.csv$/, '');
  return CATALOGOS_CSV[base] ? HOJAS[CATALOGOS_CSV[base]] : null;
}

function reemplazarHoja_(def, filas) {
  var sh = hoja_(def);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, def.enc.length).clearContent();
  agregar_(def, filas.map(function (r) {
    // Fechas siempre como aaaa-mm-dd: "05/11/2026" en una hoja en inglés se leería como 11 de mayo (riesgo R02).
    Object.keys(r).forEach(function (k) { if (/^fecha|^actualizado$/.test(k)) r[k] = normalizarFecha(r[k]); });
    return sustituirCorreos_(r);
  }));
}

/** Cambia {{CORREO+alias}} por tucorreo+alias@gmail.com para que los avisos de prueba lleguen a tu bandeja. */
function sustituirCorreos_(obj) {
  var base = prop_('CORREO_BASE') || Session.getEffectiveUser().getEmail();
  var partes = base.split('@');
  var o = {};
  Object.keys(obj).forEach(function (k) {
    o[k] = String(obj[k]).replace(/\{\{CORREO\+([\w-]+)\}\}/g, function (_, alias) { return partes[0] + '+' + alias + '@' + partes[1]; });
  });
  return o;
}

/**
 * Valida y guarda un lote de pedidos. Usa un candado para que el formulario y el
 * ciclo de 10 minutos no escriban al mismo tiempo (evita IDs o pedidos repetidos).
 */
function registrarPedidos_(crudos) {
  var candado = LockService.getScriptLock();
  candado.waitLock(30000);
  try {
    var cfg = config_();
    var t = ahora_(cfg);
    var pedidos = leer_(HOJAS.PEDIDOS);
    var claves = {};
    pedidos.forEach(function (p) { claves[p.clave_origen] = true; });
    var ctx = {
      clientes: leer_(HOJAS.CLIENTES),
      direcciones: leer_(HOJAS.DIRECCIONES),
      colonias: leer_(HOJAS.COLONIAS),
      facturas: leer_(HOJAS.FACTURAS),
      saldos: leer_(HOJAS.SALDO_ENVASES),
      clavesExistentes: claves,
      hoy: t.hoy, hora: t.hora, cfg: cfg
    };
    var prefijo = 'P-' + t.hoy.replace(/-/g, '') + '-';
    var consecutivo = pedidos.filter(function (p) { return String(p.id_pedido).indexOf(prefijo) === 0; }).length;

    var nuevos = [], errores = 0, duplicados = 0;
    crudos.forEach(function (c) {
      var r = procesarPedido(c, ctx);
      if (r.ok) {
        consecutivo++;
        r.pedido.id_pedido = generarIdPedido(t.hoy, consecutivo);
        r.pedido.fecha_registro = t.marca;
        nuevos.push(r.pedido);
        claves[c.clave_origen] = true;
      } else {
        if (r.duplicado) duplicados++; else errores++;
        excepcion_('Pedidos', c.origen, c.clave_origen, r.error);
      }
    });
    agregar_(HOJAS.PEDIDOS, nuevos);
    bitacora_('Pedidos', 'Lote procesado',
      crudos.length + ' recibido(s): ' + nuevos.length + ' asignado(s), ' + errores + ' con error, ' + duplicados + ' duplicado(s)');
  } finally {
    candado.releaseLock();
  }
}
