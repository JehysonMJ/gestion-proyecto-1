# Misión 5. Riesgos

**Proyecto:** gestion-proyecto-1 · Purificadora Agua Clara del Norte\
**Versión:** 1.1 · 11 de diciembre de 2026 · Responsable de riesgos: Jehyson Martinez Jimenez

## 1. Registro de riesgos

Probabilidad (P) e impacto (I) del 1 al 5, calificados **antes** de aplicar la respuesta. La tabla está ordenada por exposición (P × I).

| ID | Tipo | Riesgo | P (1-5) | I (1-5) | P × I | Señal de alerta | Respuesta | Responsable |
|---|---|---|:---:|:---:|:---:|---|---|---|
| **R01** | Calendario | La prueba de aceptación es el lunes a las **7:00 a.m.** y dura 15 min, pero las rutas salen a las 19:00, el cierre se procesa a las 21:00 y la cobranza a las 07:00: **la cadena no llega al final frente al docente** | 5 | 5 | **25** | En un ensayo, los pedidos se registran pero las rutas o los saldos no cambian en 15 minutos | **Evitar.** Decisión D7: cada proceso también corre en cuanto llegan sus datos. En `MODO=PRUEBA` las rutas salen apenas se registran los pedidos y el cierre se procesa al llegar su archivo | Jehyson |
| **R02** | Datos | El docente trae CSV con **otro formato**: separados con `;`, guardados por Excel en Windows-1252, con columnas de otro nombre o fechas `dd/mm/aaaa` → todo se va a excepciones | 4 | 5 | **20** | La `Bitacora` dice "N con error" con N alto; `Excepciones` llena de "Cliente no encontrado" o "Cantidad inválida" | **Mitigar.** El lector ya acepta `,` o `;`, BOM y Windows-1252 (v0.4). Se publica el formato de cada archivo en `flujo/FORMATOS.md`. Las fechas se normalizan a `aaaa-mm-dd` antes de comparar (Proceso 3) | Jehyson |
| **R03** | Calendario | Proyecto **individual**: 91 h esperadas en 8 días (≈ 11 h diarias) junto con otras materias. La ruta crítica (Procesos 2 y 3) se atrasa | 4 | 4 | **16** | SPI < 0.90 en la Revisión 2 o un paquete de la ruta crítica con más de 2 h sobre su estimación | **Mitigar.** Se trabaja primero la ruta crítica (4.1 → 4.2 → 5.2 → 5.3 → 6.1). Si hace falta, se recorta lo marcado como "Podría" (IA) y los reportes pasan a texto simple | Jehyson |
| **R04** | Proveedor | Se agota la **cuota de 100 destinatarios al día** de Gmail gratuito por ensayos repetidos antes de la prueba (cada ensayo manda ≈ 6 rutas, 1 resumen, avisos y estados de cuenta) | 3 | 5 | **15** | En *Ejecuciones* aparece "Service invoked too many times for one day: email"; `MailApp.getRemainingDailyQuota()` < 30 | **Mitigar.** No se hacen ensayos completos el domingo ni el lunes antes de la prueba. Hay una segunda cuenta de Google con el flujo instalado como respaldo (su cuota es independiente) | Jehyson |
| **R05** | Interesados | El cliente pide en la Revisión 2 un **cambio que choca con lo acordado** en el acta (por ejemplo, optimizar rutas) y obliga a rehacer los Procesos 2 y 3 | 5 | 3 | **15** | La petición del viernes toca reglas del conflicto (rutas, crédito o conciliación) | **Mitigar.** Nada se toca sin solicitud de cambio (`6-control.md`). Se usa la reserva de 7 h del cronograma. Si pide algo fuera del alcance, se propone para una segunda fase | Jehyson |
| **R06** | Técnico | Google Sheets **convierte datos por su cuenta**: `18:30` → fecha de 1899, `01/12/2026` → fecha en otra zona, IDs como `001` → número `1`. Las comparaciones fallan sin dar error | 3 | 4 | **12** | Un pedido entra con fecha de entrega equivocada o un cliente "no se encuentra" aunque está en la hoja | **Mitigar.** La columna de valores de `Config` es texto, la hoja usa la zona del centro de México y las horas sueltas se leen como `HH:mm` (v0.4). Los IDs del caso empiezan con letra (`H001`, `T001`) | Jehyson |
| **R07** | Técnico | Los disparadores por hora de Apps Script no corren en el minuto exacto: la ruta de las 19:00 puede salir ± 15 min y el estado de cuenta del lunes en cualquier minuto entre 8:00 y 9:00, pero el RF08 pide 19:00 ± 10 min y el RF12 08:00 ± 15 min | 4 | 3 | **12** | En la `Bitacora`, "Rutas enviadas" después de las 19:10 o "Estados de cuenta" después de las 08:15. Ya se vio: la cobranza de las 07:00 corre a las 7:38 | **Mitigar con solicitud de cambio.** Es un límite de la plataforma: se presentó la **SC-01** (`6-control.md`); el cliente aprobó la alternativa C (enviar desde el ciclo de 10 min) y se implementó en el flujo v0.7. P baja a 1 → exposición 3 | Jehyson |
| **R08** | Interesados | El jefe de reparto **no sube el cierre del día** o lo sube tarde → el saldo de envases queda viejo y la regla de crédito se aplica mal al día siguiente | 3 | 4 | **12** | A las 21:00 la `Bitacora` registra "Cierre incompleto" y aparece una excepción con los pedidos sin cierre | **Mitigar.** El disparador de las 21:00 avisa. Sin cierre, el saldo se conserva tal cual (nunca se inventa una entrega). Cuando el archivo llega tarde, el ciclo de 10 min lo procesa | Jehyson y jefe de reparto |
| **R09** | Técnico | Dos ejecuciones al mismo tiempo (formulario y ciclo de 10 min) leen la misma hoja → **pedido o cierre registrado dos veces** o IDs repetidos | 2 | 4 | **8** | Dos filas con el mismo `id_pedido` o la misma `clave_origen` | **Evitar.** Candado de script (`LockService`) en cada escritura y clave de origen única por registro (decisión D3) | Jehyson |
| **R10** | Proveedor | Los correos automáticos a los alias `+rep1`, `+t001`, etc. caen en **Spam** o Google marca el script como sospechoso → los interesados "no reciben" su reporte en el video o en la prueba | 2 | 4 | **8** | El correo no aparece en Recibidos pero sí en Spam o en Todos | **Mitigar.** Se crea un filtro de Gmail: "de: mí mismo → nunca enviar a Spam". Todos los correos usan texto simple, sin ligas ni archivos adjuntos | Jehyson |

```mermaid
quadrantChart
    title Exposición de los riesgos (antes de la respuesta)
    x-axis Impacto bajo --> Impacto alto
    y-axis Probabilidad baja --> Probabilidad alta
    quadrant-1 Atender ya
    quadrant-2 Vigilar
    quadrant-3 Aceptar
    quadrant-4 Plan de contingencia
    R01: [0.95, 0.95]
    R02: [0.93, 0.75]
    R03: [0.72, 0.72]
    R04: [0.90, 0.52]
    R05: [0.50, 0.92]
    R06: [0.70, 0.50]
    R07: [0.50, 0.70]
    R08: [0.68, 0.48]
    R09: [0.72, 0.28]
    R10: [0.74, 0.25]
```

## 2. Respuesta de los 4 riesgos más altos

| | R01 · Hora de la prueba (25) | R02 · Formato de los datos del docente (20) | R03 · Calendario individual (16) | R04 · Cuota de correo (15) |
|---|---|---|---|---|
| **Estrategia** | Evitar | Mitigar | Mitigar | Mitigar |
| **Qué se hace** | Se cambia el diseño: los procesos se encadenan por llegada de datos (D7), no solo por horario. El ciclo de 10 min procesa en orden catálogos → pedidos → rutas (en modo prueba) → cierres | Lector tolerante (`,` o `;`, BOM, Windows-1252); formato publicado; fechas normalizadas; ensayo con un CSV guardado desde Excel en español | Orden fijo por ruta crítica; corte de alcance preparado (IA y reportes con formato quedan fuera si SPI < 0.9); registro diario de horas en el tablero | Sin ensayos completos el domingo y el lunes; segunda cuenta de respaldo con el flujo instalado; la `Bitacora` registra los correos enviados por corrida |
| **Señal de alerta** | Ensayo de 15 min que no llega a "Cierre … aplicado" | "N con error" alto en el primer lote del docente | SPI < 0.90 en la Revisión 2 | Error de cuota en *Ejecuciones* |
| **Disparador del plan B** | Si en el ensayo del domingo no llega al final: se agrega un disparador de 1 min solo durante la prueba | Si el primer lote falla: se revisa el encabezado del CSV y se agrega el alias de columna en `Logica.gs` (≈ 20 min) | Si el SPI de la Revisión 2 es < 0.90: el Proceso 3 se entrega sin el estado de cuenta con formato (solo texto) | Si se agota la cuota: se cambia a la cuenta de respaldo (≈ 15 min con `instalar()`) |
| **Responsable** | Jehyson | Jehyson | Jehyson | Jehyson |
| **Costo de la respuesta** | 3 h (dentro de 4.1–4.2 y 6.2) | 1.5 h (ya invertida en la v0.4) | 0 h (es orden de trabajo) | 0.5 h (cuenta de respaldo) |

## 3. Riesgos que ya ocurrieron

| Fecha | Riesgo | Qué pasó | Respuesta aplicada | Costo en horas |
|---|---|---|---|---:|
| 1 dic 2026 | R06 | En la revisión del código antes de subirlo a la nube se encontró que `18:30` en la hoja `Config` se leería como `1899-12-30`, y que el manifiesto no tenía el permiso para conocer el correo de la cuenta | Corrección v0.4 antes de la primera instalación (columna como texto, zona horaria de la hoja, permiso `userinfo.email`) y 2 pruebas automáticas nuevas | 1.5 |
| 2 dic 2026 | R01 | Al planear el Proceso 2 se vio que, con solo horarios fijos, la prueba de las 7:00 a.m. no podía recorrer la cadena | Decisión D7 (encadenar por llegada de datos) incorporada al Proceso 2 | Incluido en 4.1–4.2 |
| 3 dic 2026 | R01 (variante no prevista) | En el **ensayo de la prueba de aceptación** (22:00, `FECHA_OPERACION = 2026-12-07`), el modo prueba simulaba la fecha pero usaba la **hora real**. Como las 22:00 son después del corte de las 18:30, los 6 pedidos quedaron para el día 9 en vez del 8: no salieron rutas y el cierre del día 8 rechazó sus 7 filas. Catálogos, pedidos, pagos, crédito, estados de cuenta y reportes sí funcionaron | Flujo v0.8: en modo prueba también se simula la hora (`HORA_OPERACION`, 09:00 por defecto). Se quitaron los 6 pedidos y 3 pagos del ensayo fallido (la evidencia queda en `Bitacora` y `Excepciones`) y se repitió el ensayo | 0.5 |
| 7 dic 2026 | R01 (efecto no previsto del ensayo) | El ensayo guardó "estados de cuenta enviados el 2026-12-07" con su fecha **simulada**; el lunes 7 real el ciclo creyó que ya habían salido y no envió ninguno (`Bitacora`, 7 dic 08:40) | Flujo v0.9: el modo prueba ya no guarda esa marca. Se confirma el lunes 14 a las 08:00 | 0.25 |

## 4. Riesgo activado por el docente

Al 11 de diciembre de 2026, el docente **no ha activado** ningún riesgo de este registro. Lo que sí hizo fue mover la entrega del lunes 7 al lunes 14 de diciembre; no es un riesgo del registro (no daña el proyecto, da una semana más) y se trató como solicitud de cambio SC-02 en [`6-control.md`](6-control.md). Si el docente activa un riesgo en la prueba de aceptación, se registra en esta tabla ese mismo día.

| Fecha y hora | Riesgo activado | Qué pasó | Respuesta aplicada | Resultado | Costo en horas |
|---|---|---|---|---|---:|
| — | Ninguno al 11 dic 2026 | — | — | — | 0 |

Mientras tanto, **tres riesgos del registro sí ocurrieron por sí solos** (R01 dos veces) y se respondieron con el plan que ya tenían (sección 3):

| Riesgo | Qué pasó | Respuesta | Resultado | Horas |
|---|---|---|---|---:|
| R06 · Sheets convierte datos | `18:30` se habría leído como 1899-12-30, y faltaba un permiso del manifiesto | Flujo v0.4 antes de la primera instalación | La hora de corte se lee bien en la nube (P05) | 1.50 |
| R07 · Ventana de los disparadores | Los disparadores corren dentro de una ventana de ± 15 min (cobranza a las 7:38) | Solicitud de cambio SC-01, aprobada | Rutas entre 19:00 y 19:10, estados de cuenta entre 08:00 y 08:10 | 1.67 |
| R01 · Hora de la prueba | El primer ensayo, de noche, mandó los pedidos dos días adelante | Flujo v0.8 (`HORA_OPERACION`) y segundo ensayo | La cadena completa pasa en 42 s | 0.50 |
| R01 · Efecto del ensayo en la operación (no previsto) | El ensayo guardó "estados de cuenta enviados el 7 dic" con su fecha simulada y el lunes 7 real no salió ninguno | Flujo v0.9: el modo prueba ya no guarda esa marca | Se confirma el lunes 14 a las 08:00 | 0.25 |
