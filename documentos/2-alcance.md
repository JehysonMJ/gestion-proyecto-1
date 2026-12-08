# Misión 2. Alcance

**Proyecto:** gestion-proyecto-1 · Purificadora Agua Clara del Norte\
**Versión:** 1.1 · 4 de diciembre de 2026 · Línea base del alcance con la SC-01 aprobada (cualquier cambio requiere una solicitud de cambio en `6-control.md`)

## 1. Requisitos funcionales (MoSCoW)

Prioridades: **Debe** (sin esto no se acepta), **Debería** (importante, pero hay forma de salir sin él), **Podría** (si sobra tiempo), **No esta vez** (fuera de esta entrega). Las dos restricciones del proyecto son requisitos **Debe** (RF04 y RF07).

| ID | Requisito | Prioridad | Se cumple si… | Paquete de la EDT |
|---|---|---|---|---|
| RF01 | Registrar automáticamente cada pedido que llega por el formulario | Debe | al enviar el formulario con `T002 / Sucursal Contry / 12`, en menos de 1 minuto aparece una fila en `Pedidos` con estado ASIGNADO, sin que nadie ejecute nada | 3.1 |
| RF02 | Registrar automáticamente cada pedido que llega por correo | Debe | un correo con asunto "Pedido" y las líneas `Cliente`, `Dirección` y `Garrafones` aparece en `Pedidos` en 10 minutos o menos y el hilo queda con la etiqueta `pedidos/procesado` | 3.2 |
| RF03 | Registrar lotes de pedidos y catálogos que llegan como CSV a la carpeta `/Entrada` | Debe | al subir `pedidos_prueba.csv` (12 filas), en 10 minutos o menos hay 7 pedidos asignados, 4 excepciones (dirección ambigua, colonia sin ruta, cliente inexistente y cantidad inválida), 1 duplicado, y el archivo pasa a `/Procesados` | 3.3 |
| RF04 | **Restricción:** identificar la dirección correcta de un cliente que tiene varias | Debe | con `H003`: "Oficina" → D004 (Obispado), sin dirección → D003 (principal); con `H004` sin dirección y sin principal → excepción "varias direcciones" | 3.4 |
| RF05 | Asignar cada pedido a la ruta del día siguiente según la colonia, con la tabla fija colonia → ruta | Debe | el 100 % de los pedidos válidos de la prueba tiene la ruta que marca `ColoniasRutas`, y un pedido a las 18:45 queda para pasado mañana; si el día siguiente es domingo, pasa al lunes | 3.4 |
| RF06 | No registrar un pedido dos veces | Debe | al reenviar el mismo folio, correo o respuesta, la hoja `Pedidos` no cambia y se agrega una excepción "Duplicado" | 3.4 |
| RF07 | **Restricción:** una tienda con un pago vencido **o** que debe envases no puede pedir a crédito: su pedido pasa a pago contra entrega | Debe | `T001` (factura F-1001 vencida) y `T003` (26 prestados contra un límite de 20) quedan en CONTRA_ENTREGA con el motivo escrito; `T002` y `T004` quedan en CREDITO | 3.4 |
| RF08 | Enviar a las 19:00 la ruta del día siguiente a cada repartidor | Debe | a las 19:00 (± 10 min) cada repartidor con pedidos recibe un correo con sus clientes, direcciones, garrafones y los cobros contra entrega con su folio | 4.1 |
| RF09 | Registrar al cierre los garrafones entregados y devueltos y actualizar el saldo de envases por cliente | Debe | después de cargar `cierre_aaaa-mm-dd.csv`, para cada cliente `prestados_nuevo = prestados_anterior + entregados − devueltos` | 4.2 |
| RF10 | Conciliar cada pago con su factura por folio, o por referencia y monto, sin aplicar un pago dos veces | Debe | de un lote de pagos de prueba, los que cuadran bajan el saldo de su factura; los que no cuadran o se repiten van a excepciones y no cambian ningún saldo | 5.1 |
| RF11 | Suspender el crédito de una tienda con un pago vencido o con envases adeudados, y reactivarlo cuando ambos se resuelven | Debe | con fecha de operación posterior al vencimiento, la tienda queda SUSPENDIDO en menos de 24 h; al conciliar su pago y quedar dentro de su límite de envases, vuelve a ACTIVO | 5.2 |
| RF12 | Enviar cada lunes el estado de cuenta a cada tienda a crédito | Debe | el lunes a las 08:00 (± 15 min) cada tienda a crédito recibe un correo con sus facturas, pagos aplicados, saldo, vencimientos y envases prestados | 5.3 |
| RF13 | Enviar un reporte a cada interesado: al dueño, cartera vencida y garrafones prestados; al jefe de reparto, el resumen de rutas; a la contadora, las excepciones y la conciliación | Debería | cada interesado recibe su reporte en su horario, y las cifras del reporte coinciden con las hojas | 6.1 |
| RF14 | Simular una fecha de operación para la prueba de aceptación (modo PRUEBA) | Debería | con `MODO = PRUEBA` y `FECHA_OPERACION = 2026-12-02`, la fecha de entrega y la regla de vencimiento se calculan sobre esa fecha | 6.2 |
| — | Clasificar con IA correos de pedido escritos sin formato | Podría | — (se evaluará si sobra tiempo; sería un paso del proceso, no un chat) | — |
| — | Optimizar rutas, timbrar CFDI, cobrar con tarjeta, GPS | No esta vez | — (fuera de alcance según el acta) | — |

## 2. Requisitos no funcionales

| ID | Requisito | Prioridad | Se cumple si… | Paquete de la EDT |
|---|---|---|---|---|
| RNF01 | **Operación autónoma en la nube:** ningún proceso necesita que alguien escriba o presione algo | Debe | con la computadora apagada, la prueba de aceptación llega sola hasta el resultado; el panel de Activadores muestra los 6 disparadores y la `Bitacora` registra cada ejecución | 2.2 |
| RNF02 | **Costo:** operar cuesta ≤ $500 MXN al mes con el volumen del cliente | Debe | el cálculo de `3-cronograma.md` con precios consultados da ≤ $500, y el consumo real (correos y minutos de disparadores) queda por debajo de los límites del plan | 1.3 |
| RNF03 | **Seguridad:** sin contraseñas ni claves en el código; datos 100 % inventados | Debe | una búsqueda en el repo de `password`, `token`, `apikey` y `@gmail.com` reales no encuentra nada; los IDs viven en PropertiesService | 2.2 |
| RNF04 | **Rendimiento y trazabilidad:** cada ejecución termina en menos de 1 minuto (el límite de Google es 6) y deja huella | Debe | en "Ejecuciones" de Apps Script ninguna corrida pasa de 60 s con 120 pedidos, y cada lote deja en `Bitacora` cuántos registró, rechazó y duplicó | 7.1 |

## 3. EDT (estructura de desglose del trabajo)

Ningún paquete pasa de 8 horas en su estimación pesimista (ver `3-cronograma.md`).

```mermaid
flowchart TD
    P["gestion-proyecto-1<br/>Automatización Purificadora"]
    P --> G["1. Gestión"]
    P --> D["2. Datos y plataforma"]
    P --> P1["3. Proceso 1: Pedidos"]
    P --> P2["4. Proceso 2: Rutas y envases"]
    P --> P3["5. Proceso 3: Cobranza"]
    P --> R["6. Reportes y modo prueba"]
    P --> Q["7. Pruebas y entrega"]

    G --> G1["1.1 Acta e interesados"]
    G --> G2["1.2 Requisitos, EDT y criterios"]
    G --> G3["1.3 PERT, ruta crítica y presupuestos"]
    G --> G4["1.4 Herramientas y arquitectura"]
    G --> G5["1.5 Registro de riesgos"]
    G --> G6["1.6 Valor ganado y solicitud de cambio"]
    G --> G7["1.7 Cierre: indicadores, ROI, lecciones y acta"]

    D --> D1["2.1 Modelo de datos y datos de prueba"]
    D --> D2["2.2 Instalador y disparadores"]

    P1 --> P11["3.1 Ingesta por formulario"]
    P1 --> P12["3.2 Ingesta por correo"]
    P1 --> P13["3.3 Ingesta por CSV"]
    P1 --> P14["3.4 Validación, crédito, ruta y duplicados"]

    P2 --> P21["4.1 Rutas de las 19:00"]
    P2 --> P22["4.2 Cierre y saldo de envases"]

    P3 --> P31["5.1 Conciliación de pagos y facturas"]
    P3 --> P32["5.2 Suspensión y reactivación de crédito"]
    P3 --> P33["5.3 Estado de cuenta semanal"]

    R --> R1["6.1 Reportes a los 3 interesados"]
    R --> R2["6.2 Modo prueba"]

    Q --> Q1["7.1 Pruebas con datos normales y con errores"]
    Q --> Q2["7.2 Video de 3 minutos"]
    Q --> Q3["7.3 Documentación de /flujo y README"]
```

### Diccionario de la EDT (resumen)

| Paquete | Entregable | Criterio de terminado |
|---|---|---|
| 1.1 | `1-acta.md` | Acta, matriz y conflicto con lo que cede cada uno |
| 1.2 | `2-alcance.md` | 14 RF + 4 RNF con criterio comprobable y EDT |
| 1.3 | `3-cronograma.md` | PERT, ruta crítica, Gantt y 2 presupuestos con liga y fecha |
| 1.4 | `4-herramientas.md` | 4 opciones comparadas, ficha del stack, arquitectura y 4 decisiones o más |
| 1.5 | `5-riesgos.md` | 8 riesgos o más con exposición y respuesta para los 4 más altos |
| 1.6 | `6-control.md` | Valor ganado por revisión y solicitud de cambio |
| 1.7 | `8-cierre.md` | Pruebas, indicadores, ROI, lecciones y acta de aceptación |
| 2.1 | Hojas y `/flujo/datos-prueba` | 12 hojas con encabezados y CSV de prueba con casos de error |
| 2.2 | `Instalar.gs` | Un solo `instalar()` deja todo creado y 6 disparadores activos |
| 3.1–3.4 | `Pedidos.gs`, `Logica.gs` | RF01–RF07 pasan con `pedidos_prueba.csv` |
| 4.1–4.2 | Proceso 2 | RF08–RF09 pasan |
| 5.1–5.3 | Proceso 3 | RF10–RF12 pasan |
| 6.1–6.2 | Reportes y modo prueba | RF13–RF14 pasan |
| 7.1–7.3 | Pruebas, video y docs | Tabla de pruebas en `8-cierre.md`, video de 3 min y README |

## 4. Cambios aprobados

| Solicitud | Fecha | Qué cambia en el alcance | Requisitos | Paquetes de la EDT |
|---|---|---|---|---|
| [SC-01](6-control.md) · aprobada, alternativa C | 3 dic 2026 | **Cómo** se cumplen las horas de envío: el ciclo de 10 minutos envía las rutas desde las 19:00 y los estados de cuenta el lunes desde las 08:00; los disparadores de las 19:00 y del lunes quedan de respaldo. No se agrega ni se quita ningún requisito, y los criterios "se cumple si…" del RF08 (19:00 ± 10 min) y del RF12 (08:00 ± 15 min) **no cambian** | RF08, RF12 | No se agregan paquetes. El trabajo (E = 1.67 h) se suma a 4.1 y 5.3 y se paga con la reserva de contingencia (`3-cronograma.md`, sección 6) |

