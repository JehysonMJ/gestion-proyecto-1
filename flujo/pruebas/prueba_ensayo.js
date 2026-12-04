/**
 * Ensayo de la prueba de aceptación fuera de Google (Node 18+):  node flujo/pruebas/prueba_ensayo.js
 * Datos NUEVOS (datos-prueba/ensayo-aceptacion/), guardados como los guarda Excel en español:
 * separados con ";", con BOM, fechas dd/mm/aaaa y clientes.csv en Windows-1252.
 * MODO=PRUEBA con FECHA_OPERACION = lunes 2026-12-07. Recorre en orden lo que hace un ciclo de 10 min:
 * catálogos → pedidos → rutas → cierre → pagos → crédito → estados de cuenta → reportes.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dirCodigo = path.join(__dirname, '..', 'apps-script');
const L = vm.createContext({ console });
for (const f of ['Logica.gs', 'LogicaRutas.gs', 'LogicaCobranza.gs']) vm.runInContext(fs.readFileSync(path.join(dirCodigo, f), 'utf8'), L, { filename: f });

const dir = path.join(__dirname, '..', 'datos-prueba', 'ensayo-aceptacion');
// Igual que en Apps Script: se lee como UTF-8 y, si salen caracteres inválidos, como Windows-1252.
function leerComoApps(n) {
  const buf = fs.readFileSync(path.join(dir, n + '.csv'));
  let t = buf.toString('utf8');
  if (t.includes('�')) t = buf.toString('latin1');
  return t;
}
const csv = (n) => L.parsearCSV(leerComoApps(n));
const fechasISO = (filas) => filas.map((r) => { Object.keys(r).forEach((k) => { if (/^fecha|^actualizado$/.test(k)) r[k] = L.normalizarFecha(r[k]); }); return r; });

let fallas = 0, n = 0;
function verifica(nombre, cond, detalle) {
  n++; if (!cond) fallas++;
  console.log((cond ? 'PASA   ' : 'NO PASA') + '  ' + nombre + (!cond && detalle !== undefined ? '  → ' + detalle : ''));
}
const HOY = '2026-12-07';

// 1. Catálogos
const cat = {
  clientes: csv('clientes'), direcciones: csv('direcciones'), colonias: csv('colonias_rutas'),
  facturas: fechasISO(csv('facturas')), saldos: fechasISO(csv('saldo_envases')), rutas: csv('rutas'), repartidores: csv('repartidores')
};
verifica('clientes.csv en Windows-1252 con ";" se lee con acentos', cat.clientes.length === 7 && cat.clientes[0].nombre === 'Lucía Garza' && cat.clientes[5].nombre === 'Súper Doña Mari', cat.clientes[0] && cat.clientes[0].nombre);
verifica('Fechas dd/mm/aaaa de facturas quedan como aaaa-mm-dd', cat.facturas[0].fecha_vencimiento === '2026-11-25');

// 2. Pedidos (Proceso 1)
const ctx1 = Object.assign({}, cat, { clavesExistentes: {}, hoy: HOY, hora: '07:05', cfg: { HORA_CORTE: '18:30', REPARTO_DOMINGO: 'NO', MAX_GARRAFONES: '100' } });
const pedidos = [], excep = [];
csv('pedidos_ensayo').forEach((r) => {
  const res = L.procesarPedido({ origen: 'ARCHIVO', clave_origen: 'FOLIO:' + r.folio, id_cliente: r.id_cliente, direccion: r.direccion, garrafones: r.garrafones }, ctx1);
  if (res.ok) { ctx1.clavesExistentes[res.clave_origen] = true; res.pedido.id_pedido = L.generarIdPedido(HOY, pedidos.length + 1); pedidos.push(res.pedido); }
  else excep.push(res.error || res.detalle || JSON.stringify(res));
});
const P = Object.fromEntries(pedidos.map((p) => [p.clave_origen.replace('FOLIO:', ''), p]));
verifica('Proceso 1: 6 pedidos asignados para el martes 8 y 4 a excepciones', pedidos.length === 6 && excep.length === 4 && pedidos.every((p) => p.fecha_entrega === '2026-12-08'), pedidos.length + ' / ' + excep.join(' | '));
verifica('H103 "Trabajo" → Obispado R1; sin dirección → principal Del Valle R3', P['E-02'].id_ruta === 'R1' && P['E-03'].colonia === 'Del Valle' && P['E-03'].id_ruta === 'R3');
verifica('T101 (factura vencida A-2001) y T102 (debe 3 envases) → CONTRA_ENTREGA', P['E-04'].forma_pago === 'CONTRA_ENTREGA' && P['E-05'].forma_pago === 'CONTRA_ENTREGA', P['E-04'].observaciones + ' / ' + P['E-05'].observaciones);
verifica('T103 Sucursal → Moderna R6 a CREDITO', P['E-06'].id_ruta === 'R6' && P['E-06'].forma_pago === 'CREDITO');
verifica('Excepciones: colonia sin ruta, más de 100 garrafones, cliente inexistente y duplicado',
  /Colonia Nueva/.test(excep.join()) && /150/.test(excep.join()) && /H999/.test(excep.join()) && /Duplicado/.test(excep.join()), excep.join(' | '));

// 3. Rutas (Proceso 2, en MODO=PRUEBA salen en cuanto hay pedidos)
const fechaRuta = L.proximoDiaReparto(HOY, false);
const rutas = L.armarRutas(pedidos, Object.assign({ fecha: fechaRuta }, cat));
verifica('Rutas para el martes 8: R1, R3, R4, R5 y R6 con 6 pedidos y 36 garrafones',
  fechaRuta === '2026-12-08' && rutas.rutas.map((r) => r.id_ruta).join() === 'R1,R3,R4,R5,R6' && rutas.rutas.reduce((s, r) => s + r.garrafones, 0) === 36,
  rutas.rutas.map((r) => r.id_ruta + ':' + r.garrafones).join());
pedidos.forEach((p) => { p.estado = 'EN_RUTA'; });

// 4. Cierre (Proceso 2)
const cierre = L.aplicarCierre(csv('cierre_2026-12-08'), { fecha: L.fechaDeCierre('cierre_2026-12-08.csv', HOY), archivo: 'cierre_2026-12-08.csv', clientes: cat.clientes, pedidos, saldos: cat.saldos });
const S = Object.fromEntries(cierre.saldos.map((s) => [s.id_cliente, s.prestados]));
verifica('Cierre: 6 filas aplicadas y 1 excepción (H102 entrega sin pedido)', cierre.aplicadas === 6 && cierre.errores.length === 1 && /H102/.test(cierre.errores[0].detalle), cierre.aplicadas + ' / ' + cierre.errores.map((e) => e.detalle).join());
verifica('Saldos: H101 2, H103 3, T101 12, T102 15 (vuelve a su límite), T103 27', S.H101 === 2 && S.H103 === 3 && S.T101 === 12 && S.T102 === 15 && S.T103 === 27, JSON.stringify(S));

// 5. Pagos (Proceso 3)
const conc = L.conciliarPagos(csv('pagos_2026-12-07'), { clientes: cat.clientes, facturas: cat.facturas, clavesAplicadas: {}, archivo: 'pagos_2026-12-07.csv', hoy: HOY });
const F = Object.fromEntries(conc.facturas.map((f) => [f.folio, f]));
verifica('Pagos: 3 aplicados por $2,900 y 2 a excepciones (no cuadra y duplicado)', conc.aplicados.length === 3 && conc.aplicados.reduce((s, p) => s + p.monto, 0) === 2900 && conc.errores.length === 2, conc.errores.map((e) => e.detalle).join(' | '));
verifica('A-2001 PAGADA (folio en la referencia), A-2004 PAGADA (por monto), A-2003 PARCIAL con $400', F['A-2001'].estado === 'PAGADA' && F['A-2004'].estado === 'PAGADA' && F['A-2003'].saldo === 400);

// 6. Crédito
const clientes = cat.clientes.map((c) => Object.assign({}, c));
const ev = L.evaluarCartera({ clientes, facturas: conc.facturas, saldos: cierre.saldos, hoy: HOY });
const E = Object.fromEntries(ev.map((x) => [x.id_cliente, x]));
verifica('T101 SUSPENDIDO → ACTIVO (pagó A-2001) y T102 SUSPENDIDO → ACTIVO (devolvió envases)', E.T101.cambio && E.T101.ahora === 'ACTIVO' && E.T102.cambio && E.T102.ahora === 'ACTIVO');
verifica('Las 4 tiendas a crédito terminan ACTIVO', ev.length === 4 && ev.every((x) => x.ahora === 'ACTIVO'));
ev.forEach((x) => { const c = clientes.find((k) => k.id_cliente === x.id_cliente); c.estado_credito = x.ahora; c.motivo_suspension = x.motivo; });

// 7. Estados de cuenta (en modo prueba salen al conciliar los pagos)
const conCorreo = clientes.filter((c) => c.tipo === 'TIENDA' && c.credito === 'SI' && c.correo);
const edo102 = L.estadoDeCuenta(clientes.find((c) => c.id_cliente === 'T102'), { facturas: conc.facturas, pagos: conc.aplicados, saldos: cierre.saldos, hoy: HOY, diasCredito: 15 });
verifica('Estados de cuenta a 3 tiendas; T104 sin correo va a excepciones', conCorreo.map((c) => c.id_cliente).join() === 'T101,T102,T103');
verifica('Estado de cuenta de T102: A-2003 con saldo $400, pago P-03 y 15 de 15 garrafones',
  /A-2003 .*saldo \$400\.00/.test(edo102.cuerpo) && /\$500\.00 a A-2003/.test(edo102.cuerpo) && /15 de un límite de 15/.test(edo102.cuerpo) && /Crédito: ACTIVO/.test(edo102.cuerpo));

// 8. Reportes
const rd = L.reporteDueno({ clientes, facturas: conc.facturas, saldos: cierre.saldos, hoy: HOY });
verifica('Reporte del dueño: $2,900 por cobrar, $0 vencido, 0 suspendidos, 64 garrafones prestados',
  rd.cifras.total === 2900 && rd.cifras.vencido === 0 && rd.cifras.suspendidos === 0 && rd.cifras.prestados === 64, JSON.stringify(rd.cifras));

console.log(`\n${n - fallas}/${n} pruebas pasan`);
process.exit(fallas ? 1 : 0);
