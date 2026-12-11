/**
 * Instalar.gs — Se ejecuta UNA vez desde el editor de Apps Script.
 * Crea la hoja (base de datos), el formulario de pedidos, las carpetas de Drive,
 * las etiquetas de Gmail y TODOS los disparadores. Después de esto nadie toca nada.
 */

function instalar() {
  var props = PropertiesService.getScriptProperties();
  var correo = Session.getEffectiveUser().getEmail();
  props.setProperty('CORREO_BASE', correo);

  // 1. Carpetas en Drive
  var raiz = carpeta_(DriveApp.getRootFolder(), CARPETA_RAIZ);
  var sub = {};
  SUBCARPETAS.forEach(function (n) { sub[n] = carpeta_(raiz, n); });
  props.setProperty('ID_ENTRADA', sub['Entrada'].getId());
  props.setProperty('ID_PROCESADOS', sub['Procesados'].getId());
  props.setProperty('ID_REPORTES', sub['Reportes'].getId());

  // 2. Hoja de cálculo (base de datos)
  var libro;
  if (props.getProperty('ID_HOJA')) {
    libro = SpreadsheetApp.openById(props.getProperty('ID_HOJA'));
  } else {
    libro = SpreadsheetApp.create('Purificadora - Base de datos');
    DriveApp.getFileById(libro.getId()).moveTo(raiz);
    props.setProperty('ID_HOJA', libro.getId());
  }
  libro.setSpreadsheetTimeZone(ZONA); // fechas y horas en la zona del centro de México
  Object.keys(HOJAS).forEach(function (k) {
    var def = HOJAS[k];
    var sh = libro.getSheetByName(def.nombre) || libro.insertSheet(def.nombre);
    sh.getRange(1, 1, 1, def.enc.length).setValues([def.enc]).setFontWeight('bold').setBackground('#d9eaf7');
    sh.setFrozenRows(1);
  });
  var hoja1 = libro.getSheetByName('Hoja 1') || libro.getSheetByName('Sheet1');
  if (hoja1 && libro.getSheets().length > 1) libro.deleteSheet(hoja1);

  // 3. Configuración y catálogos de muestra (se reemplazan subiendo CSV a /Entrada)
  var shCfg = libro.getSheetByName(HOJAS.CONFIG.nombre);
  shCfg.getRange('B:B').setNumberFormat('@'); // texto: que "18:30" no se convierta en hora
  if (shCfg.getLastRow() < 2) {
    var base = correo.split('@');
    var filas = CONFIG_INICIAL.map(function (r) {
      var v = r[1];
      if (r[0] === 'CORREO_DUENO') v = base[0] + '+dueno@' + base[1];
      if (r[0] === 'CORREO_JEFE_REPARTO') v = base[0] + '+jefe@' + base[1];
      if (r[0] === 'CORREO_CONTADORA') v = base[0] + '+contadora@' + base[1];
      return [r[0], v, r[2]];
    });
    shCfg.getRange(2, 1, filas.length, 3).setValues(filas);
  }
  cargarMuestra_();

  // 4. Formulario de pedidos
  var form;
  if (props.getProperty('ID_FORM')) {
    form = FormApp.openById(props.getProperty('ID_FORM'));
  } else {
    form = FormApp.create('Pedido de garrafones - Agua Clara del Norte');
    form.setDescription('Pedidos recibidos antes de las 18:30 se entregan al día siguiente.');
    form.addTextItem().setTitle(TITULOS_FORM.cliente).setRequired(true);
    form.addTextItem().setTitle(TITULOS_FORM.direccion);
    var val = FormApp.createTextValidation().requireWholeNumber().setHelpText('Escribe un número entero').build();
    form.addTextItem().setTitle(TITULOS_FORM.garrafones).setRequired(true).setValidation(val);
    form.addParagraphTextItem().setTitle(TITULOS_FORM.comentarios);
    DriveApp.getFileById(form.getId()).moveTo(raiz);
    props.setProperty('ID_FORM', form.getId());
  }

  // 5. Etiquetas de Gmail
  if (!GmailApp.getUserLabelByName(ETIQUETA_PROCESADO)) GmailApp.createLabel(ETIQUETA_PROCESADO);

  // 6. Disparadores (se borran y se vuelven a crear para no duplicarlos)
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('alRecibirFormulario').forForm(form).onFormSubmit().create();
  ScriptApp.newTrigger('cicloEntradas').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('enviarRutas').timeBased().atHour(19).nearMinute(0).everyDays(1).inTimezone(ZONA).create();
  ScriptApp.newTrigger('cierreDelDia').timeBased().atHour(21).everyDays(1).inTimezone(ZONA).create();
  ScriptApp.newTrigger('cobranzaDiaria').timeBased().atHour(7).everyDays(1).inTimezone(ZONA).create();
  ScriptApp.newTrigger('estadosDeCuenta').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(8).inTimezone(ZONA).create();

  bitacora_('Instalación', 'OK', 'Hoja, formulario, carpetas, etiqueta y 6 disparadores creados');
  Logger.log('Listo.\nHoja: ' + libro.getUrl() + '\nFormulario (para responder): ' + form.getPublishedUrl() +
             '\nCarpeta Entrada: ' + sub['Entrada'].getUrl());
}

/** Busca una subcarpeta por nombre o la crea. */
function carpeta_(padre, nombre) {
  var it = padre.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : padre.createFolder(nombre);
}

/** Carga los catálogos de muestra de Muestra.gs (mismos datos que /flujo/datos-prueba). */
function cargarMuestra_() {
  Object.keys(MUESTRA).forEach(function (archivo) {
    var def = esCatalogo_(archivo);
    if (def) reemplazarHoja_(def, parsearCSV(MUESTRA[archivo]));
  });
}

/**
 * Utilidad para antes de la prueba de aceptación: borra pedidos, pagos y excepciones de las pruebas anteriores
 * (para que un folio ya usado no salga como "Duplicado") y vuelve a cargar los catálogos de muestra.
 * La Bitácora NO se borra: es la evidencia de las pruebas. Se deja una línea que marca el reinicio.
 */
function reiniciarMovimientos() {
  [HOJAS.PEDIDOS, HOJAS.EXCEPCIONES, HOJAS.PAGOS].forEach(function (def) {
    var sh = hoja_(def);
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, def.enc.length).clearContent();
  });
  cargarMuestra_();
  PropertiesService.getScriptProperties().deleteProperty('ULTIMO_ESTADO_CUENTA');
  bitacora_('Instalación', 'Reinicio', 'Se borraron Pedidos, Pagos y Excepciones y se recargaron los catálogos de muestra (la Bitácora se conserva)');
}
