/**
 * Prueba del Proceso 3 fuera de Google (Node 18+):  node flujo/pruebas/prueba_cobranza.js
 * Encadena los tres procesos como en la nube: pedidos (2 dic) → rutas y cierre (3 dic) → pagos y crédito (4 dic)
 * → estado de cuenta y reportes.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dirCodigo = path.join(__dirname, '..', 'apps-script');
const L = vm.createContext({ console });
for (const f of ['Logica.gs', 'LogicaRutas.gs', 'LogicaCobranza.gs']) vm.runInContext(fs.readFileSync(path.join(dirCodigo, f), 'utf8'), L, { filename: f });

const dir = path.join(__dirname, '..', 'datos-prueba');
const csv = (n) => L.parsearCSV(fs.readFileSync(path.join(dir, n + '.csv'), 'utf8'));
const cat = {
  clientes: csv('clientes'), direcciones: csv('direcciones'), colonias: csv('colonias_rutas'),
  facturas: csv('facturas'), saldos: csv('saldo_envases'), rutas: csv('rutas'), repartidores: csv('repartidores')
};

let fallas = 0, n = 0;
function verifica(nombre, cond, detalle) {
  n++; if (!cond) fallas++;
  console.log((cond ? 'PASA   ' : 'NO PASA') + '  ' + nombre + (!cond && detalle !== undefined ? '  → ' + detalle : ''));
}

// ---------- Procesos 1 y 2 (lo mismo que prueba_rutas.js) ----------
const ctx1 = Object.assign({}, cat, { clavesExistentes: {}, hoy: '2026-12-02', hora: '10:15', cfg: { HORA_CORTE: '18:30', REPARTO_DOMINGO: 'NO', MAX_GARRAFONES: '100' } });
const pedidos = [];
csv('pedidos_prueba').forEach((r) => {
  const res = L.procesarPedido({ origen: 'ARCHIVO', clave_origen: 'FOLIO:' + r.folio, id_cliente: r.id_cliente, direccion: r.direccion, garrafones: r.garrafones }, ctx1);
  if (res.ok) { ctx1.clavesExistentes[res.clave_origen] = true; res.pedido.id_pedido = L.generarIdPedido('2026-12-02', pedidos.length + 1); res.pedido.estado = 'EN_RUTA'; pedidos.push(res.pedido); }
});
const cierre = L.aplicarCierre(csv('cierre_2026-12-03'), { fecha: '2026-12-03', archivo: 'cierre_2026-12-03.csv', clientes: cat.clientes, pedidos, saldos: cat.saldos });
const saldos = cierre.saldos;

// ---------- Utilidades ----------
verifica('Monto con coma de miles y signo de pesos', L.leerMonto('$1,500.00') === 1500 && L.leerMonto('1200') === 1200 && isNaN(L.leerMonto('abc')) && isNaN(L.leerMonto('0')) && isNaN(L.leerMonto('-5')));
verifica('Fecha de Excel 04/12/2026 se lee como 2026-12-04', L.normalizarFecha('04/12/2026') === '2026-12-04');

// SC-01: el ciclo de 10 min envía los estados de cuenta el lunes desde las 08:00, una vez
verifica('SC-01: lunes 7 a las 07:59 no; a las 08:00 sí; si ya salieron ese día, no se repiten; martes 8 no',
  !L.tocaEstadosDeCuenta('2026-12-07', '07:59', '') && L.tocaEstadosDeCuenta('2026-12-07', '08:00', '2026-11-30') &&
  !L.tocaEstadosDeCuenta('2026-12-07', '08:10', '2026-12-07') && !L.tocaEstadosDeCuenta('2026-12-08', '08:00', ''));

// ---------- Crédito ANTES de los pagos (4 dic) ----------
const clientes0 = cat.clientes.map((c) => Object.assign({}, c));
const antes = L.evaluarCartera({ clientes: clientes0, facturas: cat.facturas, saldos: cat.saldos, hoy: '2026-12-04' });
const ant = Object.fromEntries(antes.map((x) => [x.id_cliente, x]));
verifica('Solo se evalúan las 4 tiendas con crédito (T005 no tiene crédito)', antes.length === 4 && !ant.T005);
verifica('Antes del cierre, T001 queda SUSPENDIDO por pago vencido (F-1001)', ant.T001.ahora === 'SUSPENDIDO' && /pago vencido \(F-1001\)/.test(ant.T001.motivo), ant.T001.motivo);
verifica('Antes del cierre, T003 queda SUSPENDIDO por deber 6 envases', ant.T003.ahora === 'SUSPENDIDO' && /debe 6 envase/.test(ant.T003.motivo), ant.T003.motivo);
verifica('T002 y T004 siguen ACTIVO', ant.T002.ahora === 'ACTIVO' && ant.T004.ahora === 'ACTIVO');
// Se aplica la suspensión como lo haría actualizarCredito_
antes.forEach((x) => { const c = clientes0.find((k) => k.id_cliente === x.id_cliente); c.estado_credito = x.ahora; c.motivo_suspension = x.motivo; });

// ---------- Conciliación (RF10) ----------
const conc = L.conciliarPagos(csv('pagos_2026-12-04'), { clientes: cat.clientes, facturas: cat.facturas, clavesAplicadas: {}, archivo: 'pagos_2026-12-04.csv', hoy: '2026-12-04' });
const fac = Object.fromEntries(conc.facturas.map((f) => [f.folio, f]));
const err = conc.errores.map((e) => e.detalle).join(' | ');
verifica('3 pagos se aplican y 8 van a excepciones', conc.aplicados.length === 3 && conc.errores.length === 8, conc.aplicados.length + ' / ' + err);
verifica('PG-01 (folio en la referencia, "1,500.00", fecha 04/12/2026) liquida F-1001', fac['F-1001'].saldo === 0 && fac['F-1001'].estado === 'PAGADA' && conc.aplicados[0].fecha === '2026-12-04');
verifica('PG-02 parcial con folio: F-1002 queda en 1200 PARCIAL', fac['F-1002'].saldo === 1200 && fac['F-1002'].estado === 'PARCIAL');
verifica('PG-03 sin folio cuadra por monto con F-1004', fac['F-1004'].saldo === 0 && conc.aplicados[2].folio_aplicado === 'F-1004');
verifica('Excepción: no cuadra con ninguna factura', /999\.00 de T002 no cuadra/.test(err));
verifica('Excepción: factura ya pagada', /F-1001 ya está pagada/.test(err));
verifica('Excepción: mismo id de pago es Duplicado', /Duplicado: el pago PG-01/.test(err));
verifica('Excepción: tienda sin facturas', /500\.00 de T003 no cuadra/.test(err));
verifica('Excepción: cliente inexistente', /Cliente no encontrado \(X999\)/.test(err));
verifica('Excepción: folio de otro cliente', /F-1004 es de T004, no de T001/.test(err));
verifica('Excepción: monto inválido', /Monto inválido: "abc"/.test(err));
verifica('Excepción: pago mayor que el saldo', /5,000\.00 es mayor que el saldo de F-1002 \(\$1,200\.00\)/.test(err));
verifica('Las facturas de entrada no se modifican', cat.facturas.find((f) => f.folio === 'F-1001').saldo === '1500');
const conc2 = L.conciliarPagos([{ id_pago: 'PG-02', id_cliente: 'T002', monto: '1200', folio: 'F-1002' }], { clientes: cat.clientes, facturas: conc.facturas, clavesAplicadas: Object.fromEntries(conc.aplicados.map((p) => [p.clave_origen, true])), archivo: 'x.csv', hoy: '2026-12-05' });
verifica('Volver a subir un pago ya aplicado (otro día) es Duplicado y no cambia el saldo', conc2.aplicados.length === 0 && /Duplicado/.test(conc2.errores[0].detalle) && conc2.facturas.find((f) => f.folio === 'F-1002').saldo === 1200);
const amb = L.conciliarPagos([{ id_pago: 'X1', id_cliente: 'T009', monto: '100' }], { clientes: [{ id_cliente: 'T009' }], facturas: [{ folio: 'A', id_cliente: 'T009', saldo: 100, fecha_vencimiento: '2026-12-20' }, { folio: 'B', id_cliente: 'T009', saldo: 100, fecha_vencimiento: '2026-12-21' }], clavesAplicadas: {}, archivo: 'x', hoy: '2026-12-04' });
verifica('Sin folio y con dos facturas del mismo monto: excepción por ambigüedad', amb.aplicados.length === 0 && /varias facturas \(A, B\)/.test(amb.errores[0].detalle));

// ---------- Crédito DESPUÉS del cierre y de los pagos (RF11) ----------
const desp = L.evaluarCartera({ clientes: clientes0, facturas: conc.facturas, saldos, hoy: '2026-12-04' });
const des = Object.fromEntries(desp.map((x) => [x.id_cliente, x]));
verifica('T001 vuelve a ACTIVO al conciliar su pago (cambio registrado)', des.T001.antes === 'SUSPENDIDO' && des.T001.ahora === 'ACTIVO' && des.T001.cambio);
verifica('T003 vuelve a ACTIVO al quedar en su límite de envases (20 de 20)', des.T003.ahora === 'ACTIVO' && des.T003.cambio);
verifica('Una tienda SUSPENDIDO sin motivos se reactiva (no se queda "en espera")', desp.every((x) => x.ahora === 'ACTIVO'));
const despues11 = L.evaluarCartera({ clientes: clientes0.map((c) => Object.assign({}, c, { estado_credito: 'ACTIVO' })), facturas: conc.facturas, saldos, hoy: '2026-12-11' });
const t002 = despues11.find((x) => x.id_cliente === 'T002');
verifica('Con fecha posterior al vencimiento (11 dic), T002 queda SUSPENDIDO por F-1002', t002.ahora === 'SUSPENDIDO' && t002.cambio && /F-1002/.test(t002.motivo), t002.motivo);
const conFechaExcel = L.evaluarCartera({ clientes: clientes0, facturas: [{ folio: 'F-9', id_cliente: 'T004', saldo: '10', fecha_vencimiento: '01/12/2026' }], saldos, hoy: '2026-12-04' });
verifica('Vencimiento escrito 01/12/2026 se compara bien (riesgo R02)', conFechaExcel.find((x) => x.id_cliente === 'T004').ahora === 'SUSPENDIDO');

// El Proceso 1 respeta la nueva situación: T001 ya puede pedir a crédito
const clientes1 = clientes0.map((c) => { const d = des[c.id_cliente]; return d ? Object.assign({}, c, { estado_credito: d.ahora, motivo_suspension: d.motivo }) : c; });
const nuevo = L.procesarPedido({ origen: 'FORMULARIO', clave_origen: 'FORM:x', id_cliente: 'T001', direccion: '', garrafones: '5' },
  Object.assign({}, cat, { clientes: clientes1, facturas: conc.facturas, saldos, clavesExistentes: {}, hoy: '2026-12-04', hora: '09:00', cfg: ctx1.cfg }));
verifica('Encadenamiento 3 → 1: el siguiente pedido de T001 ya es a CREDITO', nuevo.ok && nuevo.pedido.forma_pago === 'CREDITO', JSON.stringify(nuevo.pedido || nuevo));

// ---------- Estado de cuenta (RF12) y reportes (RF13) ----------
const pagos = conc.aplicados;
const t002c = clientes1.find((c) => c.id_cliente === 'T002');
const edo = L.estadoDeCuenta(t002c, { facturas: conc.facturas, pagos, saldos, hoy: '2026-12-07', diasCredito: 15 });
verifica('Estado de cuenta de T002 (lunes 7): F-1002 con saldo, pago de la semana, envases y crédito',
  /F-1002 .* saldo \$1,200\.00 · vence 2026-12-10/.test(edo.cuerpo) && /2026-12-04 · \$1,200\.00 a F-1002/.test(edo.cuerpo) &&
  /Garrafones en comodato: 25 de un límite de 30/.test(edo.cuerpo) && /Crédito: ACTIVO, a 15 días/.test(edo.cuerpo) && edo.asunto === 'Estado de cuenta · Minisúper La Esquina · lunes 7/12/2026', edo.asunto);
verifica('El asunto del estado de cuenta no contiene "pedido" (no lo confunde el Proceso 1)', !/pedido/i.test(edo.asunto));
const t001c = Object.assign({}, clientes1.find((c) => c.id_cliente === 'T001'));
verifica('Tienda sin facturas pendientes: lo dice en su estado de cuenta', /No tiene facturas pendientes/.test(L.estadoDeCuenta(t001c, { facturas: conc.facturas, pagos, saldos, hoy: '2026-12-07' }).cuerpo));

const rd = L.reporteDueno({ clientes: clientes1, facturas: conc.facturas, saldos, hoy: '2026-12-04' });
verifica('Reporte del dueño: cartera $1,200 por cobrar (solo F-1002), $0 vencida, 0 suspendidos', rd.cifras.total === 1200 && rd.cifras.vencido === 0 && rd.cifras.suspendidos === 0, JSON.stringify(rd.cifras));
verifica('Reporte del dueño: 115 garrafones prestados (suma de SaldoEnvases)', rd.cifras.prestados === saldos.reduce((s, x) => s + Number(x.prestados), 0) && rd.cifras.prestados === 115, rd.cifras.prestados);
const rdAntes = L.reporteDueno({ clientes: clientes0, facturas: cat.facturas, saldos: cat.saldos, hoy: '2026-12-04' });
verifica('Antes de los pagos el dueño ve $1,500 vencido y 2 suspendidos', rdAntes.cifras.vencido === 1500 && rdAntes.cifras.suspendidos === 2 && /T003 Tienda Lupita: 26 \(límite 20, debe 6\)/.test(rdAntes.cuerpo));
const excep = conc.errores.map((e) => ({ proceso: 'Cobranza', clave_origen: e.clave, detalle: e.detalle, atendida: 'NO' })).concat([{ proceso: 'Pedidos', clave_origen: 'X', detalle: 'ya vista', atendida: 'SI' }]);
const rc = L.reporteContadora({ pagos, excepciones: excep, hoy: '2026-12-04' });
verifica('Reporte de la contadora: 3 pagos por $5,900 y 8 excepciones sin atender (no cuenta las atendidas)', /3 por \$5,900\.00/.test(rc.cuerpo) && /SIN ATENDER: 8 \(Cobranza 8\)/.test(rc.cuerpo));

console.log(`\n${n - fallas}/${n} pruebas pasan`);
process.exit(fallas ? 1 : 0);
