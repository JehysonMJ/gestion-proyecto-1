/**
 * Prueba del Proceso 1 fuera de Google (Node 18+):  node flujo/pruebas/prueba_pedidos.js
 * Carga Logica.gs y procesa /flujo/datos-prueba/pedidos_prueba.csv con fecha simulada.
 */
const fs = require('fs');
const path = require('path');
require.extensions['.gs'] = require.extensions['.js'];
const L = require(path.join(__dirname, '..', 'apps-script', 'Logica.gs'));

const dir = path.join(__dirname, '..', 'datos-prueba');
const csv = (n) => L.parsearCSV(fs.readFileSync(path.join(dir, n + '.csv'), 'utf8'));

const ctx = {
  clientes: csv('clientes'), direcciones: csv('direcciones'), colonias: csv('colonias_rutas'),
  facturas: csv('facturas'), saldos: csv('saldo_envases'), clavesExistentes: {},
  hoy: '2026-12-02', hora: '10:15', cfg: { HORA_CORTE: '18:30', REPARTO_DOMINGO: 'NO', MAX_GARRAFONES: '100' }
};

// Lo que debe pasar con cada folio (columna observacion_del_caso del CSV)
const esperado = {
  'PX-001': { ruta: 'R1', pago: 'CONTADO' },
  'PX-002': { ruta: 'R1', pago: 'CONTADO', dir: 'D004' },
  'PX-003': { ruta: 'R3', pago: 'CONTADO', dir: 'D003' },
  'PX-004': { error: /varias direcciones/ },
  'PX-005': { ruta: 'R4', pago: 'CONTRA_ENTREGA' },
  'PX-006': { ruta: 'R3', pago: 'CREDITO', dir: 'D009' },
  'PX-007': { ruta: 'R5', pago: 'CONTRA_ENTREGA' },
  'PX-008': { ruta: 'R6', pago: 'CREDITO' },
  'PX-009': { error: /no tiene ruta/ },
  'PX-010': { error: /no encontrado/ },
  'PX-011': { error: /inválida/ },
  'PX-001#dup': { error: /Duplicado/ }
};

let fallas = 0, n = 0;
const vistos = {};
function verifica(nombre, cond, detalle) {
  n++;
  if (!cond) fallas++;
  console.log((cond ? 'PASA   ' : 'NO PASA') + '  ' + nombre + (detalle ? '  → ' + detalle : ''));
}

csv('pedidos_prueba').forEach((r) => {
  const clave = vistos[r.folio] ? r.folio + '#dup' : r.folio;
  vistos[r.folio] = true;
  const res = L.procesarPedido({ origen: 'ARCHIVO', clave_origen: 'FOLIO:' + r.folio, id_cliente: r.id_cliente, direccion: r.direccion, garrafones: r.garrafones }, ctx);
  if (res.ok) ctx.clavesExistentes[res.clave_origen] = true;
  const e = esperado[clave];
  if (e.error) {
    verifica(clave + ' ' + r.observacion_del_caso, !res.ok && e.error.test(res.error), res.error || 'se aceptó');
  } else {
    const p = res.pedido || {};
    verifica(clave + ' ' + r.observacion_del_caso,
      res.ok && p.id_ruta === e.ruta && p.forma_pago === e.pago && (!e.dir || p.id_direccion === e.dir) && p.fecha_entrega === '2026-12-03',
      res.ok ? `${p.id_ruta} ${p.forma_pago} ${p.id_direccion} ${p.fecha_entrega} ${p.observaciones}` : res.error);
  }
});

// Reglas de fecha
verifica('Pedido 18:45 del miércoles se entrega el viernes', L.calcularFechaEntrega('2026-12-02', '18:45', '18:30', false) === '2026-12-04');
verifica('Pedido del sábado 10:00 pasa al lunes (no hay reparto en domingo)', L.calcularFechaEntrega('2026-12-05', '10:00', '18:30', false) === '2026-12-07');
// Correo libre
const c = L.interpretarCorreoPedido('Hola, buen día\nCliente: t002\nDirección: Sucursal Contry\nGarrafones: 12\nGracias', 'Minisúper <compras@laesquina.mx>');
verifica('Correo: extrae cliente, dirección y cantidad', c.id_cliente === 'T002' && c.direccion === 'Sucursal Contry' && c.garrafones === '12');
// Colonia escrita distinto
verifica('Colonia "col. del valle" encuentra la ruta de "Del Valle"', L.normalizarTexto('Col. DEL  Valle') === L.normalizarTexto('Del Valle'));

// CSV como los guarda Excel en español: separado por ";" y con BOM al inicio
const excel = L.parsearCSV('﻿id_cliente;direccion;garrafones\r\nT002;"Sucursal; Contry";12\r\n');
verifica('CSV de Excel con ";" y BOM se lee igual', excel.length === 1 && excel[0].id_cliente === 'T002' && excel[0].direccion === 'Sucursal; Contry' && excel[0].garrafones === '12');
const coma = L.parsearCSV('id_cliente,direccion,garrafones\nH003,"Casa; atrás",3\n');
verifica('CSV con "," que trae ";" dentro de un campo sigue usando ","', coma.length === 1 && coma[0].direccion === 'Casa; atrás');

// Sinónimos de columnas (riesgo R02): encabezados como los podría escribir el cliente
const p1 = L.parsearCSV('No. Pedido;Cliente;Domicilio;Cantidad\nX-1;h001;Casa;3\n')[0];
verifica('Pedidos con "No. Pedido", "Cliente", "Domicilio" y "Cantidad" se leen como folio, id_cliente, direccion y garrafones',
  p1.folio === 'X-1' && p1.id_cliente === 'h001' && p1.direccion === 'Casa' && p1.garrafones === '3', JSON.stringify(p1));
const c1 = L.parsearCSV('Cliente,Garrafones entregados,Vacíos\nT001,10,8\n')[0];
verifica('Cierre con "Garrafones entregados" y "Vacíos" se lee como entregados y devueltos', c1.id_cliente === 'T001' && c1.entregados === '10' && c1.devueltos === '8', JSON.stringify(c1));
const g1 = L.parsearCSV('Folio pago,Cliente,Importe,Concepto,Fecha\nPG-9,T002,"1,200.00",Transferencia F-1002,05/12/2026\n')[0];
verifica('Pagos con "Folio pago", "Importe" y "Concepto" se leen como id_pago, monto y referencia', g1.id_pago === 'PG-9' && g1.monto === '1,200.00' && g1.referencia === 'Transferencia F-1002', JSON.stringify(g1));
const k1 = L.parsearCSV('id_cliente,nombre,cliente\nH001,Ana,otra cosa\n')[0];
verifica('Si ya viene el nombre oficial, el sinónimo no lo reemplaza', k1.id_cliente === 'H001' && k1.cliente === 'otra cosa', JSON.stringify(k1));

console.log(`\n${n - fallas}/${n} pruebas pasan`);
process.exit(fallas ? 1 : 0);
