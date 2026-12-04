/**
 * Prueba del Proceso 2 fuera de Google (Node 18+):  node flujo/pruebas/prueba_rutas.js
 * Encadena los procesos como en la nube: los pedidos de pedidos_prueba.csv (Proceso 1, hoy 2026-12-02)
 * se agrupan en rutas para el 2026-12-03 y luego se aplica cierre_2026-12-03.csv.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// Carga Logica.gs y LogicaRutas.gs en un mismo contexto, igual que Apps Script (todos los .gs comparten globales).
const dirCodigo = path.join(__dirname, '..', 'apps-script');
const ctxVm = vm.createContext({ console });
for (const f of ['Logica.gs', 'LogicaRutas.gs']) vm.runInContext(fs.readFileSync(path.join(dirCodigo, f), 'utf8'), ctxVm, { filename: f });
const L = ctxVm;

const dir = path.join(__dirname, '..', 'datos-prueba');
const csv = (n) => L.parsearCSV(fs.readFileSync(path.join(dir, n + '.csv'), 'utf8'));
const cat = {
  clientes: csv('clientes'), direcciones: csv('direcciones'), colonias: csv('colonias_rutas'),
  facturas: csv('facturas'), saldos: csv('saldo_envases'), rutas: csv('rutas'), repartidores: csv('repartidores')
};

let fallas = 0, n = 0;
function verifica(nombre, cond, detalle) {
  n++; if (!cond) fallas++;
  console.log((cond ? 'PASA   ' : 'NO PASA') + '  ' + nombre + (!cond && detalle ? '  → ' + detalle : ''));
}

// ---------- Proceso 1: registrar los pedidos de prueba ----------
const ctx1 = Object.assign({}, cat, { clavesExistentes: {}, hoy: '2026-12-02', hora: '10:15',
  cfg: { HORA_CORTE: '18:30', REPARTO_DOMINGO: 'NO', MAX_GARRAFONES: '100' } });
const pedidos = [];
csv('pedidos_prueba').forEach((r) => {
  const res = L.procesarPedido({ origen: 'ARCHIVO', clave_origen: 'FOLIO:' + r.folio, id_cliente: r.id_cliente, direccion: r.direccion, garrafones: r.garrafones }, ctx1);
  if (res.ok) {
    ctx1.clavesExistentes[res.clave_origen] = true;
    res.pedido.id_pedido = L.generarIdPedido('2026-12-02', pedidos.length + 1);
    pedidos.push(res.pedido);
  }
});
verifica('Proceso 1 deja 7 pedidos válidos para el 2026-12-03', pedidos.length === 7 && pedidos.every((p) => p.fecha_entrega === '2026-12-03'), pedidos.length);

// ---------- Proceso 2a: rutas de las 19:00 ----------
verifica('Próximo día de reparto después del miércoles 2 es el jueves 3', L.proximoDiaReparto('2026-12-02', false) === '2026-12-03');
verifica('Después del sábado 5 sigue el lunes 7 (no hay reparto en domingo)', L.proximoDiaReparto('2026-12-05', false) === '2026-12-07');

const res = L.armarRutas(pedidos, Object.assign({ fecha: '2026-12-03' }, cat));
const porRuta = Object.fromEntries(res.rutas.map((r) => [r.id_ruta, r]));
verifica('Se arman 5 rutas (R1, R3, R4, R5, R6) con los 7 pedidos', res.rutas.map((r) => r.id_ruta).join() === 'R1,R3,R4,R5,R6' && res.total === 7, res.rutas.map((r) => r.id_ruta).join());
verifica('R1 lleva 2 paradas y 5 garrafones (H001 y H003 Oficina)', porRuta.R1.paradas.length === 2 && porRuta.R1.garrafones === 5);
verifica('R3 lleva a H003 (Del Valle) y a T002 (Sucursal Contry)', porRuta.R3.paradas.map((p) => p.id_cliente).sort().join() === 'H003,T002');
verifica('R4 avisa cobrar a T001 al entregar, con el folio vencido', porRuta.R4.cobros === 1 && /COBRAR AL ENTREGAR.*F-1001/.test(porRuta.R4.paradas[0].cobro), porRuta.R4.paradas[0].cobro);
verifica('T002 a crédito aparece como "no cobrar"', /no cobrar/.test(porRuta.R3.paradas.find((p) => p.id_cliente === 'T002').cobro));
const correo = L.correoRuta(porRuta.R4, '2026-12-03');
verifica('El correo de ruta va al repartidor con fecha legible y sin la palabra "pedido" en el asunto',
  porRuta.R4.correo === '{{CORREO+rep4}}' && correo.asunto === 'Ruta R4 · jueves 3/12/2026' && !/pedido/i.test(correo.asunto), correo.asunto);
verifica('El correo lista dirección, teléfono y número de pedido', /Juárez 1500, Linda Vista · Tel\. 8120000001/.test(correo.cuerpo) && /P-20261202-0004/.test(correo.cuerpo));
const resumen = L.correoResumenRutas(res, '2026-12-03');
verifica('Resumen al jefe: 7 pedidos y 51 garrafones en 5 rutas', /Total: 7 pedido\(s\), 51 garrafón\(es\) en 5 ruta\(s\)/.test(resumen.cuerpo));

const sinRep = L.armarRutas(pedidos, Object.assign({}, cat, { fecha: '2026-12-03', repartidores: cat.repartidores.filter((r) => r.id_repartidor !== 'REP6') }));
verifica('Ruta sin repartidor no se envía y se reporta', sinRep.sinRepartidor.length === 1 && sinRep.sinRepartidor[0].id_ruta === 'R6' && /ATENCIÓN/.test(L.correoResumenRutas(sinRep, '2026-12-03').cuerpo));
const yaEnviados = pedidos.map((p) => Object.assign({}, p, { estado: 'EN_RUTA' }));
verifica('Pedidos ya enviados (EN_RUTA) no se vuelven a mandar', L.armarRutas(yaEnviados, Object.assign({ fecha: '2026-12-03' }, cat)).total === 0);

// SC-01: el ciclo de 10 min envía las rutas desde las 19:00
verifica('SC-01: a las 18:59 todavía no toca enviar rutas; a las 19:00 y a las 23:50 sí',
  !L.tocaEnviarRutas('18:59', '19') && L.tocaEnviarRutas('19:00', '19') && L.tocaEnviarRutas('23:50', '19') && !L.tocaEnviarRutas('07:00', '19'));

// ---------- Proceso 2b: cierre del día ----------
const enRuta = pedidos.map((p) => Object.assign({}, p, { estado: 'EN_RUTA' }));
verifica('Fecha del cierre sale del nombre del archivo', L.fechaDeCierre('cierre_2026-12-03.csv', 'x') === '2026-12-03' && L.fechaDeCierre('cierre.csv', '2026-12-04') === '2026-12-04');
const cierre = L.aplicarCierre(csv('cierre_2026-12-03'), { fecha: '2026-12-03', archivo: 'cierre_2026-12-03.csv', clientes: cat.clientes, pedidos: enRuta, saldos: cat.saldos });
const saldo = Object.fromEntries(cierre.saldos.map((s) => [s.id_cliente, s.prestados]));
const err = cierre.errores.map((e) => e.detalle).join(' | ');
verifica('Se aplican 7 filas y 5 van a excepciones', cierre.aplicadas === 7 && cierre.errores.length === 5, cierre.aplicadas + ' / ' + err);
verifica('H001: 2 + 2 − 1 = 3', saldo.H001 === 3, saldo.H001);
verifica('H003 con dos pedidos el mismo día: 3 + 3 − 2 + 1 − 1 = 4', saldo.H003 === 4, saldo.H003);
verifica('T003 no recibió y devolvió 6: 26 − 6 = 20 (dentro de su límite)', saldo.T003 === 20, saldo.T003);
verifica('H002 devolución sin pedido: 2 − 1 = 1', saldo.H002 === 1, saldo.H002);
verifica('Saldos de filas con error no cambian (T004 35, H004 1, T005 8)', saldo.T004 === 35 && saldo.H004 === 1 && saldo.T005 === 8);
verifica('Excepción: entregados mayor que el pedido', /20 entregados.*era de 15/.test(err));
verifica('Excepción: devuelve más de lo que tiene', /H004 devuelve 5.*solo tenía 1/.test(err));
verifica('Excepción: cliente inexistente', /Cliente no encontrado \(X999\)/.test(err));
verifica('Excepción: cliente repetido en el mismo cierre es Duplicado', /Duplicado: el pedido de H001/.test(err));
verifica('Excepción: fila sin movimiento', /sin movimiento para T005/.test(err));
const estados = Object.values(cierre.cambiosPedidos).map((c) => c.estado);
verifica('5 pedidos quedan ENTREGADO y 1 NO_ENTREGADO (T003)', estados.filter((e) => e === 'ENTREGADO').length === 5 && estados.filter((e) => e === 'NO_ENTREGADO').length === 1);
verifica('El pedido de T004 queda sin cierre para que el jefe lo revise', cierre.sinCierre.length === 1 && cierre.sinCierre[0].id_cliente === 'T004');
verifica('Los datos de entrada no se modifican', cat.saldos.find((s) => s.id_cliente === 'H001').prestados === '2');

console.log(`\n${n - fallas}/${n} pruebas pasan`);
process.exit(fallas ? 1 : 0);
