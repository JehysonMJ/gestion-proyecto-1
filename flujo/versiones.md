# Archivo de versiones del flujo

| Versión | Fecha | Cambio | Paquetes EDT |
|---|---|---|---|
| 0.1 | 2026-11-30 | Estructura inicial del repositorio | 1.1 |
| 0.2 | 2026-12-01 | Proceso 1 completo: formulario (instantáneo), correo y CSV cada 10 min; validación de cliente, dirección múltiple, colonia → ruta, crédito (pago vencido o envases adeudados) y duplicados. Instalador con hoja, formulario, carpetas, etiqueta y 6 disparadores. Procesos 2 y 3 con disparadores activos (solo bitácora). 16 pruebas automáticas en `pruebas/` | 2.1, 2.2, 3.1–3.4 |
| 0.3 | 2026-12-01 | La `Bitacora` marca con `[PRUEBA aaaa-mm-dd]` cada ejecución hecha en modo prueba (decisión D4 de `4-herramientas.md`) | 6.2 |
| 0.4 | 2026-12-01 | Correcciones antes de subir a la nube: permiso `userinfo.email` en el manifiesto (sin él no se conoce el correo de la cuenta); la hoja usa la zona horaria del centro de México y la columna de valores de `Config` queda como texto (para que `18:30` no se vuelva fecha de 1899); los CSV de Excel en español (separados con `;` o en codificación Windows-1252) se leen bien. 18 pruebas automáticas | 2.2, 3.3 |
| 0.5 | 2026-12-02 | **Proceso 2 completo.** Rutas de las 19:00 a cada repartidor con paradas, teléfonos y cobros contra entrega, y resumen al jefe de reparto (`LogicaRutas.gs`, `Procesos2y3.gs`). Cierre del día con `cierre_aaaa-mm-dd.csv`: saldo de envases y estado de cada pedido, con 7 tipos de excepción. El ciclo de 10 min encadena pedidos → rutas (en modo prueba) → cierres (decisión D7). La `Bitacora` registra la cuota de correo restante. Formatos de entrada en `FORMATOS.md`. 28 pruebas nuevas en `pruebas/prueba_rutas.js` (46 en total) | 4.1, 4.2, 6.2 |
