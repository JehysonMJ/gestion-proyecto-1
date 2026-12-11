# Misión 8. Calidad y cierre

**Proyecto:** gestion-proyecto-1 · Purificadora Agua Clara del Norte\
**Versión:** 1.2 · 11 de diciembre de 2026 · Flujo v1.0\
**Responsable:** Jehyson Martinez Jimenez · Garza Consultores en Automatización

## 1. Pruebas por requisito

Cada requisito de `2-alcance.md` se probó con su criterio "se cumple si…". La columna **Obtenido** dice qué pasó **en la nube** (cuenta de Google del proyecto, hoja `Purificadora - Base de datos`), con fecha y hora de la `Bitacora`. Además, las 99 pruebas automáticas de `flujo/pruebas/` pasan (`prueba_pedidos.js` 18, `prueba_rutas.js` 29, `prueba_cobranza.js` 35 y `prueba_ensayo.js` 17).

| Prueba | Requisito | Datos de entrada | Esperado | Obtenido | Pasa |
|---|---|---|---|---|:---:|
| P01 | RF01 · Pedido por formulario | Formulario: `T002 / Sucursal Contry / 12` | Fila en `Pedidos` en menos de 1 min, ASIGNADO, sin que nadie ejecute nada | 1 dic 08:27:51: `P-20261201-0001`, ruta R3, CREDITO, ASIGNADO, a los pocos segundos de enviar | ✔ |
| P02 | RF02 · Pedido por correo | Correo "Pedido de garrafones" con `Cliente: H002`, `Garrafones: 2` | En `Pedidos` en 10 min o menos; hilo con etiqueta `pedidos/procesado` | Enviado 2 dic 07:20; registrado 07:29:14 (`P-20261202-0008`, R2). El hilo `1a236e9f7ae06417` tiene la etiqueta `pedidos/procesado` | ✔ |
| P03 | RF03 · Lote CSV | `pedidos_prueba.csv` (12 filas) en `/Entrada` | 7 asignados, 4 excepciones, 1 duplicado | 2 dic 07:29:11: "12 recibido(s): 7 asignado(s), 4 con error, 1 duplicado(s)" | ✔ |
| P04 | RF04 · Varias direcciones | H003 "Oficina", H003 sin dirección, H004 sin dirección | D004 Obispado; D003 (principal); excepción para H004 | D004 Obispado R1; D003 Del Valle R3 "se usó la principal"; excepción "varias direcciones y no indicó cuál [H004]" | ✔ |
| P05 | RF05 · Ruta por colonia y hora de corte | Pedidos válidos de P03; pedido recibido después de las 18:30 | 100 % con la ruta de `ColoniasRutas`; después del corte, un día más tarde | 7 de 7 con la ruta de su colonia. Ensayo 1 (3 dic 22:00, después del corte): los pedidos se fueron un día más tarde, como dice la regla | ✔ |
| P06 | RF06 · Sin duplicados | Folio PX-001 repetido; folio E-01 repetido (ensayo); pago PG-01 repetido | `Pedidos` y `Pagos` no cambian; excepción "Duplicado" | Cada repetido fue a `Excepciones` como "Duplicado" (también un cliente repetido en el cierre) y hay 0 filas repetidas en `Pedidos` y `Pagos` | ✔ |
| P07 | RF07 · Restricción de crédito | T001 (F-1001 vencida), T003 (26 garrafones con límite 20) | Los dos en CONTRA_ENTREGA; T002 a CREDITO | T001 "Crédito bloqueado: pago vencido (F-1001)"; T003 "debe 6 envase(s)"; T002 CREDITO | ✔ |
| P08 | RF08 · Ruta de las 19:00 | 8 pedidos para el 3 dic | 19:00 ± 10 min, cada repartidor con sus clientes, direcciones, garrafones y cobros | 2 dic 19:02:10: 6 rutas con 8 pedidos; correos a `+rep1`…`+rep6` revisados en la bandeja. Desde la v0.7 (SC-01) las envía el ciclo de 10 min, entre 19:00 y 19:10 | ✔ |
| P09 | RF09 · Cierre y saldo de envases | `cierre_2026-12-03.csv` (12 filas, 5 con error) | `prestados_nuevo = anterior + entregados − devueltos`; errores a excepciones | 2 dic 19:29:08: 7 aplicadas, 5 con error. H001 3, H002 1, H003 4, T003 20; filas con error sin cambio | ✔ |
| P10 | RF10 · Conciliación | `pagos_2026-12-03.csv` (11 pagos, 8 que no cuadran) | Los que cuadran bajan su factura; los demás a excepciones; nada dos veces | 3 dic 08:09:33: 3 aplicados por $5,900 (F-1001 y F-1004 PAGADA, F-1002 PARCIAL) y 8 a excepciones | ✔ |
| P11 | RF11 · Suspensión y reactivación | F-1001 vencida; después, su pago | SUSPENDIDO en menos de 24 h; ACTIVO al conciliar | 3 dic 07:38:22 "T001 ACTIVO → SUSPENDIDO"; 08:09:46 "T001 SUSPENDIDO → ACTIVO". Ensayo: T101 y T102 se reactivan (pago y devolución de envases) | ✔ |
| P12 | RF12 · Estado de cuenta | Ensayo con `FECHA_OPERACION = 2026-12-07` | Cada tienda a crédito recibe facturas, pagos, saldo, vencimientos y envases | En modo prueba **pasa**: 3 dic 22:19:44, T101, T102 y T103 lo reciben y T104 (sin correo) va a excepciones. En el **lunes real 7 dic no salió**: el ensayo había guardado "ya enviado el 2026-12-07" con su fecha simulada. Corregido en el flujo v0.9 (el modo prueba ya no guarda esa marca); el siguiente lunes real es el 14 dic | Corregido |
| P13 | RF13 · Reportes | Disparo de las 07:00 y ensayo | Dueño: cartera y garrafones; jefe: resumen de rutas; contadora: excepciones y conciliación | 3 dic 07:38:24: dueño ($1,500 vencido, 115 garrafones) y contadora; 2 dic 19:02: resumen al jefe; ensayo 22:19:46 otra vez a los tres | ✔ |
| P14 | RF14 · Modo prueba | `MODO = PRUEBA`, `FECHA_OPERACION = 2026-12-07` | Entregas y vencimientos sobre esa fecha | Ensayo 1: **no pasa** (usaba la hora real; ver lecciones). Corregido en v0.8 con `HORA_OPERACION`. Ensayo 2: la cadena completa en 42 s, con todo lo esperado | ✔ |
| P15 | RNF01 · Autónomo en la nube | Computadora del responsable apagada | La cadena llega sola al resultado | 2 dic: con la laptop apagada salieron las rutas (19:02) y se aplicó el cierre (19:29). 6 disparadores creados por `instalar()` (1 dic 08:23) | ✔ |
| P16 | RNF02 · Costo ≤ $500 al mes | Precios del 1 dic y consumo real | ≤ $500 y consumo por debajo de las cuotas | $245.96 al mes calculado (producción). Real durante el proyecto: $0 (Gmail gratuito). Día con más correos (3 dic: reportes de las 07:00 y dos ensayos): ≈ 17 de 100 | ✔ |
| P17 | RNF03 · Seguridad | Búsqueda en el repositorio | Sin `password`, `token`, `apikey` ni correos reales; IDs en `PropertiesService` | 3 dic: 0 coincidencias en código y datos; los correos de prueba se escriben como `{{CORREO+alias}}`; ningún ID de Google en el código | ✔ |
| P18 | RNF04 · Rendimiento y trazabilidad | Ensayo de aceptación y `datos-prueba/rendimiento/` (120 pedidos) | Ninguna corrida pasa de 60 s con 120 pedidos; cada lote en `Bitacora` | Ensayo 2: catálogos + 10 pedidos + rutas + cierre + pagos + crédito + estados de cuenta + reportes en **42 s**, todo en la `Bitacora`. **Corrida de 120 pedidos** (11 dic, modo prueba, fecha 2027-01-04): 11:29:04 carga de rutas → 11:29:08 "120 recibido(s): 120 asignado(s), 0 con error, 0 duplicado(s)" → 11:29:12 "6 ruta(s), 120 pedido(s)": **8 s** del primer al último registro; llegaron los 6 correos de ruta y el resumen al jefe | Pasa |

**Resultado:** 17 de 18 requisitos pasan completos. El RF12 pasa en modo prueba, pero falló en el primer lunes real (7 dic) por un error que ya se corrigió (v0.9) y que se confirma el lunes 14 a las 08:00. El RNF04 pasa desde el 11 de diciembre con la corrida de 120 pedidos.

## 2. Indicadores antes y después

**Cómo se midió el "antes":** el caso no da tiempos de la operación actual, así que se midieron con cronómetro el 3 de diciembre de 2026: el responsable hizo **a mano** el mismo trabajo que el flujo, con los mismos datos de prueba (buscar cliente, dirección, ruta de la colonia y crédito de cada pedido; buscar la factura de cada pago). Los errores se contaron contra el resultado correcto. El "después" sale de la `Bitacora` en la nube.

| # | Indicador | Antes (a mano) | Después (flujo) | Cambio |
|---|---|---|---|---|
| 1 | **Tiempo por operación** | Pedido: **65 s** (12 en 13 min). Pago: **70.9 s** (11 en 13 min) | **0 s de trabajo de una persona.** La máquina tardó ≈ 0.7 s por pedido (10 en 7 s) y ≈ 1.2 s por pago (5 en 6 s). La cadena completa del ensayo, 42 s | −100 % de captura |
| 2 | **Errores** | **7 de 23 (30.4 %)**: 3 en 12 pedidos y 4 en 11 pagos | **0 de 23** con los mismos datos (P03, P04, P07 y P10) | −100 % |
| 3a | **Dueño:** saber la cartera vencida y los garrafones prestados | No existe el dato: "no sabe cuántos garrafones tiene prestados" (`1-acta.md`) | Todos los días a las 07:00 recibe la cifra exacta (3 dic: $1,500 vencido, 115 garrafones) | De nunca a diario |
| 3b | **Jefe de reparto:** rutas a tiempo sin cambiarle sus rutas | Rutas armadas en papel (no se midió el tiempo) | 100 % de los repartidores con pedidos recibió su ruta a tiempo (2 dic, 19:02) y el 100 % de los pedidos va en la ruta de su colonia | 0 rutas cambiadas |
| 3c | **Contadora:** cobros que no cuadran con una factura o aplicados dos veces | **4 de 11** pagos conciliados mal a mano | **0 de 11**: los 3 que cuadran se aplicaron bien y los 8 que no, se fueron a excepciones con el motivo escrito | −100 % |
| 4 | **Costo mensual real de operar** | $0 en servicios (todo a mano; el costo es el tiempo del personal) | **$0.00** real durante el proyecto (Gmail gratuito); **$245.96** en producción con Workspace y dominio | Dentro del tope de $500 |

## 3. Retorno de la inversión

Cálculo reproducible: `python herramientas/roi.py`.

**Costo de construir y operar un año:** $30,800.00 de construcción (precio sin IVA, porque la empresa lo acredita) + $245.96 × 12 = $2,951.52 de operación = **$33,751.52**.

**Ahorro de un año:** solo se cuenta el tiempo de captura medido (pedidos y pagos). No se cuentan las rutas, el saldo de envases, los estados de cuenta, los reportes ni el costo de los errores, porque no se midieron.
- Volumen (supuesto de la propuesta): 120 pedidos al día × 26 días = 3,120 pedidos al mes; 40 tiendas que pagan cada 15 días = 80 pagos al mes.
- Horas de captura que se dejan de hacer: (3,120 × 65 s + 80 × 70.9 s) / 3,600 = **57.91 h al mes**.
- Costo de la hora: sueldo mensual ÷ 208 h (jornada legal de 48 h semanales).

| Escenario | Sueldo de referencia | Costo de la hora | Lo que sigue a mano | Horas ahorradas al mes | Ahorro de un año | ROI del año 1 | Se recupera en |
|---|---|---:|---|---:|---:|---:|---:|
| **Base** | $10,472 al mes, auxiliar administrativo en México ([Indeed](https://mx.indeed.com/salaries/Auxiliar-Administrativo-Salaries), act. 29 oct 2026; consultado el 3 dic 2026) | $50.35 | Nada | 57.91 | $34,986.00 | **+3.7 %** | **11.5 meses** |
| **Conservador** | $7,440 al mes, trabajadores auxiliares administrativos ([DataMéxico, Secretaría de Economía](https://www.economia.gob.mx/datamexico/es/profile/occupation/trabajadores-auxiliares-en-actividades-administrativas), 2026-T1; consultado el 3 dic 2026) | $35.77 | 40 % de las operaciones (proporción de excepciones del ensayo: 6 de 15) | 34.75 | $14,913.82 | **−55.8 %** | **30.9 meses** |

ROI = (ahorro de un año − costo del año 1) / costo del año 1. Recuperación = construcción / (ahorro mensual − operación mensual).

**Lectura honesta:** en el escenario base, la inversión se recupera en menos de un año y, a dos años, el ROI es de +90.6 %. En el conservador tarda dos años y medio. La diferencia está en dos supuestos que conviene confirmar con el cliente: el sueldo real de quien captura y qué tan seguido llegan datos con error (el ensayo usó datos con muchos errores a propósito, así que su 40 % es un techo). El beneficio más grande probablemente es el que no se contó: pasar de 30 % de errores a 0 %, cobrar a tiempo la cartera vencida y saber cuántos garrafones hay prestados.

## 4. Lecciones aprendidas

### Qué estimamos mal y por qué
- **Sobreestimamos la planeación.** Los paquetes de gestión y diseño (1.1 a 1.5, 2.1 y 2.2) tomaron 2 h o menos contra 3.17 a 5 h esperadas, por eso el CPI de la Revisión 1 fue de 2.01. Se estimaron como si cada documento empezara de cero, y en realidad todos salían del mismo análisis del caso.
- **Los paquetes de código salieron cerca de lo estimado** (3.4: 5 h de 6; 5.1: 5 de 6; 4.1 y 4.2: 4 de 4.17), así que el CPI bajó a 1.57 en la Revisión 2. Estimar por analogía con el primer proceso construido funcionó.
- **No estimamos el trabajo de integración con la plataforma.** Ningún paquete tenía horas para "lo que Google hace distinto de lo que uno espera": la conversión automática de datos de Sheets, la ventana de los disparadores y la hora en modo prueba. Se pagaron con la reserva: 1.5 h (v0.4), 1.67 h (SC-01) y 0.5 h (v0.8).

### Qué riesgo no vimos venir
- **El modo prueba usaba la hora real.** Teníamos identificado el riesgo R01 (que la prueba de las 7:00 a.m. no recorriera la cadena) y lo respondimos con la decisión D7, pero no previmos que un ensayo hecho **de noche** caería después de la hora de corte. El primer ensayo (3 dic, 22:00) mandó los pedidos dos días adelante, no salieron rutas y el cierre rechazó todo. Lo encontramos porque ensayamos antes de la entrega: se corrigió en 30 minutos (v0.8, `HORA_OPERACION`) y el segundo ensayo pasó completo en 42 s.
- **El modo prueba ensuciaba un dato del modo normal.** Al terminar el ensayo, el flujo guardaba "estados de cuenta enviados el 2026-12-07" usando la fecha **simulada**. El lunes 7 real, el ciclo leyó esa marca, creyó que ya los había enviado y no mandó ninguno; el disparador de respaldo de las 8:40 dijo lo mismo. Lo vimos el 8 de diciembre revisando la `Bitacora` y Gmail. Se corrigió en una línea (v0.9). Lección: lo que se guarda durante una prueba no debe usarse en la operación real.
- **La ventana de los disparadores también afectaba el estado de cuenta.** R07 solo consideraba las rutas de las 19:00. Al escribir la SC-01 vimos que el disparador del lunes podía salir a cualquier minuto entre las 8:00 y las 9:00, fuera del criterio del RF12. Entró en la misma solicitud de cambio.

### Qué haríamos distinto
1. **Ensayar la prueba de aceptación desde la Revisión 1**, con datos "como los traería el cliente" (Excel en español, otra codificación, otras fechas), y no al final.
2. **Medir el "antes" en la primera semana**, no en el cierre. Medirlo al final, con datos que ya conocíamos, probablemente subestima el tiempo y los errores de la operación real.
3. **Escribir los criterios de aceptación conociendo los límites de la plataforma.** "19:00 ± 10 min" se firmó antes de elegir la herramienta; con Apps Script hubo que cambiar cómo se cumple (SC-01).
4. **Reservar horas de integración por plataforma** en la EDT, en lugar de cubrirlas con la reserva general.
5. **Probar el volumen real (120 pedidos) junto con el primer proceso**, para no dejar el RNF04 a medias.

## 5. Acta de aceptación

**Proyecto:** Automatización de pedidos, rutas y envases, y cobranza\
**Cliente:** Purificadora Agua Clara del Norte, S.A. de C.V. · **Consultora:** Garza Consultores en Automatización\
**Contrato:** GCA-2026-001 · **Fecha de entrega:** lunes 14 de diciembre de 2026 (la fecha original era el lunes 7; el cliente la movió, SC-02) · **Forma de aceptación:** revisión del repositorio por el cliente (SC-03)

### Lo entregado
- Tres procesos encadenados que corren solos en Google Apps Script: **pedidos** (formulario, correo y CSV) → **rutas y envases** (rutas a las 19:00 y cierre con saldo de garrafones) → **cobranza** (conciliación, suspensión y reactivación de crédito, estado de cuenta semanal), con reportes al dueño, al jefe de reparto y a la contadora.
- Repositorio [`gestion-proyecto-1`](https://github.com/JehysonMJ/gestion-proyecto-1): acta, alcance, cronograma y costos, herramientas y arquitectura, riesgos, control y cambios, este cierre, documentos comerciales e identidad visual.
- Carpeta `/flujo`: diagrama, código (v1.0), formatos de entrada, datos de prueba, ensayo de aceptación, 103 pruebas automáticas y registro de versiones.
- Solicitudes de cambio: SC-01 aprobada e implementada; SC-02 (nueva fecha) y SC-03 (aceptación por revisión del repositorio), ambas pedidas por el cliente sin costo.
- Video de 3 minutos de los tres procesos corriendo solos (liga en el `README.md`).

### Criterios cumplidos
- 17 de 18 requisitos pasan completos en la nube (sección 1); el RF12 está corregido (v0.9) y se confirma el lunes 14.
- Restricciones del caso: varias direcciones por cliente (RF04) y bloqueo de crédito por pago vencido **o** envases adeudados (RF07 y RF11).
- Costo de operación de $245.96 al mes, dentro del tope de $500.
- Funcionamiento con datos nuevos: el cliente decidió no entregar datos propios y revisar el repositorio (SC-03). La evidencia equivalente es el ensayo de aceptación con datos que el flujo no había visto (3 dic, cadena completa en 42 s) y la corrida de 120 pedidos (11 dic, 8 s).

### Lo pendiente
- Confirmar el envío real del estado de cuenta el lunes 14 de diciembre a las 08:00 (el del 7 de diciembre no salió; corregido en v0.9).
- Al pasar a producción: contratar Google Workspace y el dominio, que paga directamente la purificadora (cláusula sexta del contrato).
- Garantía de 30 días naturales a partir de la firma (cláusula décima).

### Resultado de la revisión del cliente

El cliente decidió aceptar revisando el repositorio, sin prueba con datos propios (SC-03). Cada proceso lleva la evidencia de que corrió solo en la nube con datos que no había visto; las dos últimas columnas las llena el cliente.

| Proceso | Evidencia en el repositorio | Llegó solo hasta el final | Resultado correcto | Observaciones |
|---|---|:---:|:---:|---|
| 1. Pedidos | Ensayo de aceptación (3 dic): 10 pedidos nuevos, 6 asignados, 3 con error y 1 duplicado, como se esperaba. Corrida de 120 pedidos (11 dic): 120 asignados en 8 s. Pruebas P01–P07 | | | |
| 2. Rutas y envases | Rutas reales del 2 dic a las 19:02 y cierre a las 19:29; ensayo: rutas, cierre y saldo de garrafones. Pruebas P08–P09 | | | |
| 3. Cobranza | Suspensión de T001 (3 dic 07:38), conciliación y reactivación (08:09); ensayo: pagos, crédito, estados de cuenta y reportes. Pruebas P10–P13 | | | |

**Decisión del cliente:** ☐ Aceptado ☐ Aceptado con observaciones ☐ No aceptado

| Por el cliente | Por la consultora |
|---|---|
| <br><br>______________________________<br>Docente, en representación de Purificadora Agua Clara del Norte<br>Fecha: | <br><br>______________________________<br>Jehyson Martinez Jimenez<br>Líder de proyecto, Garza Consultores en Automatización<br>Fecha: |
