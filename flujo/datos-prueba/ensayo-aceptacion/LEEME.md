# Ensayo de la prueba de aceptación  

Datos **nuevos** (otros clientes, folios y direcciones que los de `datos-prueba/`), guardados como los guarda Excel en español: separados con `;`, con BOM, fin de línea de Windows, fechas `dd/mm/aaaa` y `clientes.csv` en codificación Windows-1252. Sirven para comprobar que nada está fijo en el código y que el flujo aguanta archivos como los que podría traer el docente (riesgos R01 y R02).  

## Cómo se corre  

1. En la hoja `Config`: `MODO = PRUEBA`, `FECHA_OPERACION = 2026-12-07` (el lunes de la prueba) y `HORA_OPERACION = 09:00` (antes del corte de las 18:30, para que los pedidos sean para el martes 8 aunque el ensayo se haga de noche).  
2. Subir **los 10 archivos juntos** a `Purificadora - Flujo/Entrada`.  
3. No tocar nada. En el siguiente ciclo de 10 minutos se recorre la cadena completa.  
4. Al terminar: `MODO = NORMAL` y `FECHA_OPERACION` vacía.  

La misma simulación corre fuera de Google con `node flujo/pruebas/prueba_ensayo.js` (17 pruebas).  

## Qué debe salir  

| Paso | Resultado esperado |  
|---|---|  
| Catálogos | 7 clientes con acentos correctos (por ejemplo "Súper Doña Mari"); fechas de facturas como `aaaa-mm-dd` |  
| Pedidos (Proceso 1) | 6 asignados para el martes 8 y 4 excepciones: colonia sin ruta (T104), 150 garrafones (H102), cliente inexistente (H999) y folio duplicado (E-01). H103 "Trabajo" → Obispado R1; sin dirección → Del Valle R3. T101 y T102 → `CONTRA_ENTREGA` (factura vencida A-2001 y 3 envases de más). T103 Sucursal → Moderna R6 a `CREDITO` |  
| Rutas (Proceso 2) | 5 rutas (R1, R3, R4, R5 y R6) con 6 pedidos y 36 garrafones; resumen al jefe de reparto |  
| Cierre (Proceso 2) | 6 filas aplicadas y 1 excepción (H102: entrega sin pedido). Saldos: H101 2, H103 3, T101 12, T102 15, T103 27 |  
| Pagos (Proceso 3) | 3 aplicados por $2,900 (A-2001 y A-2004 pagadas; A-2003 parcial con $400) y 2 excepciones (no cuadra y duplicado) |  
| Crédito (Proceso 3) | T101 `SUSPENDIDO → ACTIVO` (pagó) y T102 `SUSPENDIDO → ACTIVO` (devolvió envases) |  
| Estados de cuenta | T101, T102 y T103 reciben el suyo; T104 no tiene correo y va a excepciones |  
| Reportes | Dueño: $2,900 por cobrar, $0 vencido, 0 suspendidos, 64 garrafones prestados. Contadora: 3 pagos y las excepciones sin atender |  

## Resultado en la nube  

| Corrida | Hora real | Resultado |  
|---|---|---|  
| 1 | 3 dic 2026, 21:59–22:02 | **No pasa.** El modo prueba simulaba la fecha, pero usaba la hora real (22:00, después del corte): los pedidos quedaron para el día 9, no salieron rutas y el cierre rechazó sus 7 filas. Corregido en el flujo v0.8 (`HORA_OPERACION`) |  
| 2 | 3 dic 2026, 22:19:04–22:19:46 | **Pasa.** Un solo ciclo de 10 minutos recorrió la cadena completa en **42 segundos**, sin que nadie tocara nada. 7 catálogos; 10 pedidos (6 asignados, 3 con error y 1 duplicado); 5 rutas con 6 pedidos para el 8; cierre con 6 filas aplicadas y 1 con error; 3 pagos por $2,900 y 2 a excepciones; T101 y T102 `SUSPENDIDO → ACTIVO`; estados de cuenta a T101, T102 y T103 (T104 sin correo); reportes al dueño ($0 vencido, 64 garrafones) y a la contadora. Saldos y facturas iguales a lo esperado. Se usaron 11 correos (5 rutas, 1 resumen, 3 estados de cuenta y 2 reportes) |  
