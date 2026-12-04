/**
 * Datos.gs — Acceso a la hoja de cálculo que funciona como base de datos.
 */

function prop_(clave) {
  return PropertiesService.getScriptProperties().getProperty(clave);
}

function libro_() {
  var id = prop_('ID_HOJA');
  if (!id) throw new Error('Falta ejecutar instalar(): no hay ID_HOJA en las propiedades del script.');
  return SpreadsheetApp.openById(id);
}

function hoja_(def) {
  var sh = libro_().getSheetByName(def.nombre);
  if (!sh) throw new Error('No existe la hoja ' + def.nombre);
  return sh;
}

/** Lee una hoja como arreglo de objetos {encabezado: valor}. Las fechas salen como 'aaaa-mm-dd'. */
function leer_(def) {
  var sh = hoja_(def);
  var n = sh.getLastRow();
  if (n < 2) return [];
  var valores = sh.getRange(2, 1, n - 1, def.enc.length).getValues();
  var zonaHoja = sh.getParent().getSpreadsheetTimeZone();
  return valores.map(function (fila) {
    var o = {};
    def.enc.forEach(function (h, i) {
      var v = fila[i];
      if (v instanceof Date) {
        // Una hora sola ("18:30") la guarda Sheets como 30/12/1899 18:30.
        v = v.getFullYear() < 1900 ? Utilities.formatDate(v, zonaHoja, 'HH:mm')
                                   : Utilities.formatDate(v, ZONA, 'yyyy-MM-dd');
      }
      o[h] = v;
    });
    return o;
  });
}

/** Agrega filas (objetos) al final de la hoja respetando el orden de encabezados. */
function agregar_(def, objetos) {
  if (!objetos.length) return;
  var sh = hoja_(def);
  var filas = objetos.map(function (o) {
    return def.enc.map(function (h) { return o[h] === undefined ? '' : o[h]; });
  });
  sh.getRange(sh.getLastRow() + 1, 1, filas.length, def.enc.length).setValues(filas);
}

/** Lee la hoja Config como objeto {CLAVE: valor}. */
function config_() {
  var cfg = {};
  leer_(HOJAS.CONFIG).forEach(function (r) { cfg[String(r.clave).trim()] = String(r.valor).trim(); });
  return cfg;
}

/**
 * "Ahora" del flujo. En MODO=PRUEBA la fecha sale de FECHA_OPERACION y la hora de HORA_OPERACION
 * (09:00 si no hay), para que la prueba de aceptación simule cualquier día a cualquier hora del reloj real.
 */
function ahora_(cfg) {
  var real = new Date();
  var hoy = Utilities.formatDate(real, ZONA, 'yyyy-MM-dd');
  var hora = Utilities.formatDate(real, ZONA, 'HH:mm');
  if (String(cfg.MODO).toUpperCase() === 'PRUEBA' && /^\d{4}-\d{2}-\d{2}$/.test(cfg.FECHA_OPERACION)) {
    hoy = cfg.FECHA_OPERACION;
    // También se simula la hora: si no, un ensayo corrido después de HORA_CORTE (18:30) manda los pedidos
    // dos días adelante y el cierre no los encuentra (pasó en el ensayo del 3 dic a las 22:00).
    var h = String(cfg.HORA_OPERACION || '').match(/^(\d{1,2}):(\d{2})$/);
    hora = h ? ('0' + h[1]).slice(-2) + ':' + h[2] : '09:00';
  }
  return { hoy: hoy, hora: hora, marca: Utilities.formatDate(real, ZONA, 'yyyy-MM-dd HH:mm:ss') };
}

/**
 * Registra una ejecución. En MODO=PRUEBA antepone "[PRUEBA aaaa-mm-dd]" al detalle,
 * para que nadie deje el flujo en modo prueba sin darse cuenta (decisión D4).
 */
function bitacora_(proceso, evento, detalle) {
  var marca = '';
  try {
    var cfg = config_();
    if (String(cfg.MODO).toUpperCase() === 'PRUEBA') marca = '[PRUEBA ' + (cfg.FECHA_OPERACION || 'sin fecha') + '] ';
  } catch (e) { /* la hoja Config aún no existe (durante la instalación) */ }
  agregar_(HOJAS.BITACORA, [{
    fecha: Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH:mm:ss'),
    proceso: proceso, evento: evento, detalle: marca + (detalle || '')
  }]);
}

function excepcion_(proceso, origen, clave, detalle) {
  agregar_(HOJAS.EXCEPCIONES, [{
    fecha: Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH:mm:ss'),
    proceso: proceso, origen: origen, clave_origen: clave, detalle: detalle, atendida: 'NO'
  }]);
}

/**
 * Actualiza campos de filas existentes buscando por un campo clave.
 * cambios = { valorClave: { campo: nuevoValor, ... } }. Escribe la hoja completa una sola vez.
 */
function actualizarPorId_(def, campoClave, cambios) {
  var ids = Object.keys(cambios || {});
  if (!ids.length) return 0;
  var sh = hoja_(def);
  var n = sh.getLastRow();
  if (n < 2) return 0;
  var rango = sh.getRange(2, 1, n - 1, def.enc.length);
  var valores = rango.getValues();
  var col = def.enc.indexOf(campoClave), hechos = 0;
  valores.forEach(function (fila) {
    var c = cambios[String(fila[col])];
    if (!c) return;
    Object.keys(c).forEach(function (campo) {
      var i = def.enc.indexOf(campo);
      if (i >= 0) fila[i] = c[campo];
    });
    hechos++;
  });
  rango.setValues(valores);
  return hechos;
}

/** Reemplaza todas las filas de datos de una hoja (se usa para SaldoEnvases). */
function escribirTodo_(def, objetos) {
  var sh = hoja_(def);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, def.enc.length).clearContent();
  agregar_(def, objetos);
}
