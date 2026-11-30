/**
 * Procesos2y3.gs — PROCESO 2 (rutas y envases) y PROCESO 3 (cobranza).
 *
 * Estado: Revisión 1. Los disparadores ya existen y corren a su hora en la nube;
 * por ahora solo dejan constancia en la Bitácora. La lógica completa se entrega
 * en la Revisión 2 (proceso 2 completo, proceso 3 a medias) según el cronograma
 * (paquetes 4.1, 4.2, 5.1, 5.2 y 5.3 de la EDT).
 */

/** 19:00 — Envía a cada repartidor su ruta del día siguiente. (Paquete 4.1) */
function enviarRutas() {
  bitacora_('Rutas', 'Disparo 19:00', 'Pendiente de implementar (Revisión 2)');
}

/** 21:00 — Lee el cierre de los repartidores y actualiza el saldo de envases. (Paquete 4.2) */
function cierreDelDia() {
  bitacora_('Envases', 'Disparo 21:00', 'Pendiente de implementar (Revisión 2)');
}

/** 07:00 — Concilia pagos, marca vencimientos y suspende/reactiva crédito. (Paquetes 5.1 y 5.2) */
function cobranzaDiaria() {
  bitacora_('Cobranza', 'Disparo 07:00', 'Pendiente de implementar (Revisión 2)');
}

/** Lunes 08:00 — Estado de cuenta semanal a cada tienda a crédito. (Paquete 5.3) */
function estadosDeCuenta() {
  bitacora_('Cobranza', 'Disparo lunes 08:00', 'Pendiente de implementar (Entrega)');
}
