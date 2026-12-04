/**
 * Config.gs — Constantes del flujo de la Purificadora Agua Clara del Norte.
 * Proyecto: gestion-proyecto-1 · Garza Consultores en Automatización.
 *
 * Aquí NO van contraseñas ni claves: los IDs de la hoja, el formulario y la
 * carpeta los guarda instalar() en PropertiesService (los "secretos" del script).
 */

var ZONA = 'America/Mexico_City';

/** Nombre de cada hoja y sus encabezados (el orden es el de las columnas). */
var HOJAS = {
  CONFIG:        { nombre: 'Config',        enc: ['clave', 'valor', 'descripcion'] },
  CLIENTES:      { nombre: 'Clientes',      enc: ['id_cliente', 'nombre', 'tipo', 'correo', 'telefono', 'credito', 'limite_envases', 'estado_credito', 'motivo_suspension'] },
  DIRECCIONES:   { nombre: 'Direcciones',   enc: ['id_direccion', 'id_cliente', 'alias', 'calle', 'colonia', 'cp', 'principal'] },
  COLONIAS:      { nombre: 'ColoniasRutas', enc: ['colonia', 'id_ruta'] },
  RUTAS:         { nombre: 'Rutas',         enc: ['id_ruta', 'nombre', 'id_repartidor'] },
  REPARTIDORES:  { nombre: 'Repartidores',  enc: ['id_repartidor', 'nombre', 'correo'] },
  PEDIDOS:       { nombre: 'Pedidos',       enc: ['id_pedido', 'fecha_registro', 'origen', 'clave_origen', 'id_cliente', 'nombre_cliente', 'tipo_cliente', 'id_direccion', 'colonia', 'id_ruta', 'fecha_entrega', 'garrafones', 'forma_pago', 'estado', 'observaciones'] },
  SALDO_ENVASES: { nombre: 'SaldoEnvases',  enc: ['id_cliente', 'prestados', 'actualizado'] },
  FACTURAS:      { nombre: 'Facturas',      enc: ['folio', 'id_cliente', 'fecha', 'monto', 'saldo', 'fecha_vencimiento', 'estado'] },
  PAGOS:         { nombre: 'Pagos',         enc: ['id_pago', 'fecha', 'id_cliente', 'referencia', 'monto', 'folio_aplicado', 'estado', 'clave_origen'] },
  EXCEPCIONES:   { nombre: 'Excepciones',   enc: ['fecha', 'proceso', 'origen', 'clave_origen', 'detalle', 'atendida'] },
  BITACORA:      { nombre: 'Bitacora',      enc: ['fecha', 'proceso', 'evento', 'detalle'] }
};

/** Valores por omisión de la hoja Config (el cliente los puede cambiar sin tocar código). */
var CONFIG_INICIAL = [
  ['HORA_CORTE', '18:30', 'Pedidos después de esta hora se entregan un día más tarde'],
  ['HORA_RUTAS', '19', 'Hora (0-23) en que sale la ruta a cada repartidor'],
  ['REPARTO_DOMINGO', 'NO', 'SI = también se reparte en domingo'],
  ['DIAS_CREDITO', '15', 'Días naturales de crédito a tiendas'],
  ['MAX_GARRAFONES', '100', 'Máximo de garrafones por pedido (validación)'],
  ['MODO', 'NORMAL', 'NORMAL o PRUEBA. En PRUEBA se usa FECHA_OPERACION como "hoy"'],
  ['FECHA_OPERACION', '', 'Solo en MODO=PRUEBA: fecha simulada aaaa-mm-dd'],
  ['HORA_OPERACION', '09:00', 'Solo en MODO=PRUEBA: hora simulada HH:mm (antes de HORA_CORTE para que los pedidos sean del día siguiente)'],
  ['ASUNTO_PEDIDO', 'pedido', 'Palabra que debe traer el asunto de un correo de pedido'],
  ['CORREO_DUENO', '', 'Correo del dueño (reportes)'],
  ['CORREO_JEFE_REPARTO', '', 'Correo del jefe de reparto (reportes)'],
  ['CORREO_CONTADORA', '', 'Correo de la contadora (excepciones y conciliación)']
];

var ETIQUETA_PROCESADO = 'pedidos/procesado';
var CARPETA_RAIZ = 'Purificadora - Flujo';
var SUBCARPETAS = ['Entrada', 'Procesados', 'Reportes'];
