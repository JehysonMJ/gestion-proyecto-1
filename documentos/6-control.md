# Misión 6. Control y cambios

**Proyecto:** gestion-proyecto-1 · Purificadora Agua Clara del Norte\
**Versión:** 1.1 · 11 de diciembre de 2026 (SC-02)

## 1. Tablero

El trabajo se organiza en el tablero de GitHub Projects [`gestion-proyecto-1`](https://github.com/users/JehysonMJ/projects/6): **un issue por paquete de la EDT** (23 issues). Cada issue tiene responsable, estimación, hito (Revisión 0, Revisión 1, Revisión 2 o Entrega), estado (Todo, In Progress, Done) y el campo **Horas reales**, que se llena al cerrar el paquete.

## 2. Cómo se mide el valor ganado

| Concepto | Cómo se calcula |
|---|---|
| **Presupuesto de un paquete** | Su duración esperada de PERT (E, en `3-cronograma.md`) × $350 por hora |
| **BAC** (presupuesto total) | 91.00 h × $350 = **$31,850.00** |
| **VP** (valor planeado) | Presupuesto de los paquetes que el cronograma pide terminados en esa revisión |
| **VG** (valor ganado) | Presupuesto de los paquetes en estado **Done** en el tablero. Regla 0/100: un paquete no suma nada hasta que se cierra, así que no se gana valor con trabajo a medias |
| **CR** (costo real) | Horas reales registradas en los issues × $350 |
| **SPI = VG / VP** | > 1: adelantados · < 1: atrasados |
| **CPI = VG / CR** | > 1: gastamos menos de lo planeado · < 1: gastamos más |

| Revisión | Paquetes que deben estar terminados | VP en horas | VP |
|---|---|---:|---:|
| Revisión 0 (30 nov) | 1.1 | 3.17 | $1,108.33 |
| Revisión 1 (2 dic) | + 1.2, 1.3, 1.4, 2.1, 2.2, 3.1 | 28.17 | $9,858.33 |
| Revisión 2 (4 dic) | + 1.5, 1.6, 3.2, 3.3, 3.4, 4.1 y la mitad de 4.2 | 54.08 | $18,929.17 |
| Entrega (7 dic) | Todos | 91.00 | $31,850.00 |

El cálculo es reproducible: `python herramientas/valor_ganado.py "Revisión 2"` lee el estado y las horas reales de cada issue del tablero con `gh` y genera la tabla del detalle por paquete.

## 3. Valor ganado por revisión

| Fecha | VP (valor planeado) | VG (valor ganado) | CR (costo real) | SPI = VG / VP | CPI = VG / CR | Qué hacemos |
|---|---:|---:|---:|---:|---:|---|
| **Revisión 0** · 30 nov 2026 | $1,108.33 | $1,108.33 | $700.00 | 1.00 | 1.58 | El acta se cerró en 2 h contra 3.17 planeadas. Al corriente. Se mantiene el orden del cronograma |
| **Revisión 1** · 2 dic 2026 | $9,858.33 | $9,858.33 | $4,900.00 | 1.00 | 2.01 | Al corriente (SPI 1.00) y gastando la mitad de lo planeado (CPI 2.01). El CPI tan alto indica que las estimaciones de los paquetes de planeación eran holgadas, no que el proyecto vaya a costar la mitad: el EAC de $15,830.77 no se usa todavía porque faltan los paquetes de código, que son los más inciertos. Se aplica la regla de R03: el tiempo ganado se usa en la ruta crítica (Procesos 2 y 3) |
| **Revisión 2** · 4 dic 2026 | $18,929.17 | $23,566.67 | $15,050.00 | 1.24 | 1.57 | **Adelantados 24 %:** además de lo planeado, ya están terminados 5.1, 5.2 y 6.1, que tocaban hasta la entrega (todo el Proceso 3 menos el estado de cuenta). **Bajo presupuesto, pero el margen se cierra:** el CPI bajó de 2.01 a 1.57 porque los paquetes de código consumieron casi lo estimado (3.4: 5 h de 6; 5.1: 5 de 6; 4.1 y 4.2: 4 de 4.17). El EAC de $20,339.85 queda dentro del precio cotizado de $30,800. **Qué hacemos:** el tiempo ganado se usa en (1) la solicitud de cambio SC-01, contra la reserva de 7 h, y (2) un ensayo completo de la prueba de aceptación en modo prueba (6.2 y 7.1), para atacar el riesgo R01 antes del lunes |
| **Entrega** · corte 3 dic 2026 | $31,850.00 | $31,091.67 | $20,825.00 | 0.98 | 1.49 | **Prácticamente terminados:** 22 de 23 paquetes cerrados; el SPI de 0.98 se debe solo a que falta el video (7.2, $758.33), que se graba antes de la entrega. **Bajo presupuesto:** 59.5 h reales contra 88.83 h presupuestadas para lo terminado; el EAC de $21,332.93 queda $9,467 por debajo del precio cotizado ($30,800), y la reserva de 7 h cubrió la SC-01 y las correcciones v0.4 y v0.8. **Qué hacemos:** grabar el video, firmar el acta y no tocar el flujo antes de la prueba de aceptación salvo por una excepción del cliente |
| **Cierre** · 4 dic 2026 | $31,850.00 | $31,850.00 | $21,350.00 | **1.00** | **1.49** | **Terminado:** los 23 paquetes cerrados con 61 h reales contra 91 h esperadas con PERT. Costo real de $21,350, **$9,450 por debajo del precio cotizado** ($30,800); la reserva de contingencia de 7 h nunca se rebasó. El CPI pasó de 2.01 (planeación holgada) a 1.57 (código cerca de lo estimado) y cerró estable en 1.49. Lecciones en `8-cierre.md` |

**Detalle del cierre (4 de diciembre):** 23 paquetes cerrados con 61 horas reales. Se calcula con `python herramientas/valor_ganado.py "Entrega" --csv herramientas/horas.csv`.

| Paquete | Nombre | Presupuesto (E × $350) | ¿Debía estar en esta revisión? | Estado | Horas reales | VG |
|---|---|---:|:---:|---|---:|---:|
| 1.1 | Acta e interesados | $1,108.33 | Sí | Done | 2 | $1,108.33 |
| 1.2 | Requisitos, EDT y criterios | $1,458.33 | Sí | Done | 2 | $1,458.33 |
| 1.4 | Herramientas y arquitectura | $1,750.00 | Sí | Done | 2 | $1,750.00 |
| 1.3 | PERT, ruta crítica y presupuestos | $1,458.33 | Sí | Done | 2 | $1,458.33 |
| 2.1 | Modelo de datos y datos de prueba | $1,458.33 | Sí | Done | 2 | $1,458.33 |
| 2.2 | Instalador y disparadores | $1,516.67 | Sí | Done | 2 | $1,516.67 |
| 3.1 | Ingesta por formulario | $1,108.33 | Sí | Done | 2 | $1,108.33 |
| 3.4 | Validación, crédito, ruta y duplicados | $2,100.00 | Sí | Done | 5 | $2,100.00 |
| 3.2 | Ingesta por correo | $1,458.33 | Sí | Done | 2.5 | $1,458.33 |
| 3.3 | Ingesta por CSV | $1,108.33 | Sí | Done | 1.5 | $1,108.33 |
| 4.1 | Rutas de las 19:00 | $1,458.33 | Sí | Done | 4 | $1,458.33 |
| 4.2 | Cierre y saldo de envases | $1,458.33 | Sí | Done | 4 | $1,458.33 |
| 5.1 | Conciliación de pagos y facturas | $2,100.00 | Sí | Done | 5 | $2,100.00 |
| 5.2 | Suspensión y reactivación de crédito | $1,458.33 | Sí | Done | 3 | $1,458.33 |
| 5.3 | Estado de cuenta semanal | $1,458.33 | Sí | Done | 3 | $1,458.33 |
| 6.1 | Reportes a los 3 interesados | $1,458.33 | Sí | Done | 3 | $1,458.33 |
| 6.2 | Modo prueba | $700.00 | Sí | Done | 2 | $700.00 |
| 1.5 | Registro de riesgos | $1,108.33 | Sí | Done | 1 | $1,108.33 |
| 1.6 | Valor ganado y solicitud de cambio | $1,108.33 | Sí | Done | 2 | $1,108.33 |
| 7.1 | Pruebas con datos normales y con errores | $2,100.00 | Sí | Done | 5 | $2,100.00 |
| 7.2 | Video de 3 minutos | $758.33 | Sí | Done | 1.5 | $758.33 |
| 7.3 | Documentación de /flujo y README | $700.00 | Sí | Done | 1.5 | $700.00 |
| 1.7 | Cierre: indicadores, ROI, lecciones y acta | $1,458.33 | Sí | Done | 3 | $1,458.33 |

**Detalle de la entrega (corte del 3 de diciembre):** 22 paquetes cerrados con 59.5 horas reales. Solo falta el 7.2 (video).

| Paquete | Nombre | Presupuesto (E × $350) | ¿Debía estar en esta revisión? | Estado | Horas reales | VG |
|---|---|---:|:---:|---|---:|---:|
| 1.1 | Acta e interesados | $1,108.33 | Sí | Done | 2 | $1,108.33 |
| 1.2 | Requisitos, EDT y criterios | $1,458.33 | Sí | Done | 2 | $1,458.33 |
| 1.4 | Herramientas y arquitectura | $1,750.00 | Sí | Done | 2 | $1,750.00 |
| 1.3 | PERT, ruta crítica y presupuestos | $1,458.33 | Sí | Done | 2 | $1,458.33 |
| 2.1 | Modelo de datos y datos de prueba | $1,458.33 | Sí | Done | 2 | $1,458.33 |
| 2.2 | Instalador y disparadores | $1,516.67 | Sí | Done | 2 | $1,516.67 |
| 3.1 | Ingesta por formulario | $1,108.33 | Sí | Done | 2 | $1,108.33 |
| 3.4 | Validación, crédito, ruta y duplicados | $2,100.00 | Sí | Done | 5 | $2,100.00 |
| 3.2 | Ingesta por correo | $1,458.33 | Sí | Done | 2.5 | $1,458.33 |
| 3.3 | Ingesta por CSV | $1,108.33 | Sí | Done | 1.5 | $1,108.33 |
| 4.1 | Rutas de las 19:00 | $1,458.33 | Sí | Done | 4 | $1,458.33 |
| 4.2 | Cierre y saldo de envases | $1,458.33 | Sí | Done | 4 | $1,458.33 |
| 5.1 | Conciliación de pagos y facturas | $2,100.00 | Sí | Done | 5 | $2,100.00 |
| 5.2 | Suspensión y reactivación de crédito | $1,458.33 | Sí | Done | 3 | $1,458.33 |
| 5.3 | Estado de cuenta semanal | $1,458.33 | Sí | Done | 3 | $1,458.33 |
| 6.1 | Reportes a los 3 interesados | $1,458.33 | Sí | Done | 3 | $1,458.33 |
| 6.2 | Modo prueba | $700.00 | Sí | Done | 2 | $700.00 |
| 1.5 | Registro de riesgos | $1,108.33 | Sí | Done | 1 | $1,108.33 |
| 1.6 | Valor ganado y solicitud de cambio | $1,108.33 | Sí | Done | 2 | $1,108.33 |
| 7.1 | Pruebas con datos normales y con errores | $2,100.00 | Sí | Done | 5 | $2,100.00 |
| 7.2 | Video de 3 minutos | $758.33 | Sí | Todo | 0 |  |
| 7.3 | Documentación de /flujo y README | $700.00 | Sí | Done | 1.5 | $700.00 |
| 1.7 | Cierre: indicadores, ROI, lecciones y acta | $1,458.33 | Sí | Done | 3 | $1,458.33 |

**Detalle de la Revisión 2:** 16 paquetes cerrados con 43 horas reales (registradas en el tablero el 3 de diciembre). La 4.2 cuenta completa en el VG porque se cerró completa, pero el plan solo pedía la mitad.

| Paquete | Nombre | Presupuesto (E × $350) | ¿Debía estar en esta revisión? | Estado | Horas reales | VG |
|---|---|---:|:---:|---|---:|---:|
| 1.1 | Acta e interesados | $1,108.33 | Sí | Done | 2 | $1,108.33 |
| 1.2 | Requisitos, EDT y criterios | $1,458.33 | Sí | Done | 2 | $1,458.33 |
| 1.4 | Herramientas y arquitectura | $1,750.00 | Sí | Done | 2 | $1,750.00 |
| 1.3 | PERT, ruta crítica y presupuestos | $1,458.33 | Sí | Done | 2 | $1,458.33 |
| 2.1 | Modelo de datos y datos de prueba | $1,458.33 | Sí | Done | 2 | $1,458.33 |
| 2.2 | Instalador y disparadores | $1,516.67 | Sí | Done | 2 | $1,516.67 |
| 3.1 | Ingesta por formulario | $1,108.33 | Sí | Done | 2 | $1,108.33 |
| 3.4 | Validación, crédito, ruta y duplicados | $2,100.00 | Sí | Done | 5 | $2,100.00 |
| 3.2 | Ingesta por correo | $1,458.33 | Sí | Done | 2.5 | $1,458.33 |
| 3.3 | Ingesta por CSV | $1,108.33 | Sí | Done | 1.5 | $1,108.33 |
| 4.1 | Rutas de las 19:00 | $1,458.33 | Sí | Done | 4 | $1,458.33 |
| 4.2 | Cierre y saldo de envases | $1,458.33 | Mitad | Done | 4 | $1,458.33 |
| 5.1 | Conciliación de pagos y facturas | $2,100.00 |  | Done | 5 | $2,100.00 |
| 5.2 | Suspensión y reactivación de crédito | $1,458.33 |  | Done | 3 | $1,458.33 |
| 5.3 | Estado de cuenta semanal | $1,458.33 |  | Todo | 0 |  |
| 6.1 | Reportes a los 3 interesados | $1,458.33 |  | Done | 3 | $1,458.33 |
| 6.2 | Modo prueba | $700.00 |  | Todo | 0 |  |
| 1.5 | Registro de riesgos | $1,108.33 | Sí | Done | 1 | $1,108.33 |
| 1.6 | Valor ganado y solicitud de cambio | $1,108.33 | Sí | Todo | 0 |  |
| 7.1 | Pruebas con datos normales y con errores | $2,100.00 |  | Todo | 0 |  |
| 7.2 | Video de 3 minutos | $758.33 |  | Sin issue | 0 |  |
| 7.3 | Documentación de /flujo y README | $700.00 |  | Sin issue | 0 |  |
| 1.7 | Cierre: indicadores, ROI, lecciones y acta | $1,458.33 |  | Sin issue | 0 |  |

**Detalle de la Revisión 1:** 7 paquetes cerrados (1.1, 1.2, 1.3, 1.4, 2.1, 2.2 y 3.1), con 2 horas reales cada uno: 14 h × $350 = $4,900. VG = 28.17 h × $350. Horas en [`herramientas/horas.csv`](../herramientas/horas.csv); se calcula con `python herramientas/valor_ganado.py "Revisión 1" --csv herramientas/horas.csv`.

**Detalle de la Revisión 0:** solo el issue 1.1 (Acta e interesados) estaba cerrado, con 2 horas reales. VG = 3.17 h × $350; CR = 2 h × $350.

## 4. Solicitudes de cambio

Ningún cambio del cliente se acepta ni se rechaza sin una solicitud de cambio por escrito, con su impacto en alcance, tiempo y costo (cláusula octava del contrato). Hasta que el cliente la aprueba, el flujo no se toca. Si la aprueba, se actualizan la EDT (`2-alcance.md`), el cronograma y el presupuesto (`3-cronograma.md`), el tablero y este documento.

### Registro de cambios

| ID | Fecha | Lo pidió | Qué se pide | Decisión del cliente | Horas | Costo para el cliente |
|---|---|---|---|---|---:|---:|
| SC-01 | 3 dic 2026 | La consultora, a partir del riesgo R07 | Asegurar las horas de envío que firmó el cliente: rutas entre 19:00 y 19:10 (RF08) y estado de cuenta del lunes entre 08:00 y 08:15 (RF12) | **Aprobada** (alternativa C) en la Revisión 2, adelantada por el cliente al jueves 3 dic 2026 | 1.67 (reserva) | $0.00 |
| SC-02 | 8 dic 2026 | El cliente (docente) | Mover la entrega y aceptación del lunes 7 al **lunes 14 de diciembre de 2026** | **Aceptada** por la consultora (no cambia alcance ni precio) | 0.00 | $0.00 |
| SC-03 | 11 dic 2026 | El cliente (docente) | No hará la prueba con datos suyos: la aceptación será **revisando el repositorio tal como se entregue** el lunes 14 | **Aceptada** por la consultora | 0.00 | $0.00 |

En la Revisión 2 el cliente no pidió cambios. La solicitud SC-01 la origina la consultora: al construir el Proceso 2 se encontró que la plataforma no garantiza un criterio de aceptación firmado (riesgo R07), y cambiar cómo se cumple ese criterio requiere la aprobación del cliente (cláusula octava del contrato). El flujo no se tocó hasta tener su decisión: el cliente la aprobó en la Revisión 2 y se implementó en la versión 0.7 del flujo (`flujo/versiones.md`).

### SC-01 · Hora de envío de las rutas (RF08) y del estado de cuenta (RF12)

| Campo | Contenido |
|---|---|
| **Qué se pide** | Garantizar las horas que dicen los criterios de aceptación: rutas a los repartidores **entre las 19:00 y las 19:10** (RF08: "19:00 ± 10 min") y estado de cuenta a las tiendas **entre las 08:00 y las 08:15 del lunes** (RF12: "08:00 ± 15 min") |
| **Por qué** | Apps Script no corre los disparadores por hora en el minuto exacto. Con `nearMinute` corre el minuto pedido "más o menos 15 minutos"; con solo `atHour`, Google elige un minuto dentro de esa hora y lo repite cada día ([referencia de `ClockTriggerBuilder`](https://developers.google.com/apps-script/reference/script/clock-trigger-builder), [guía de disparadores](https://developers.google.com/apps-script/guides/triggers/installable#time-driven_triggers)). La `Bitacora` lo confirma: el disparador de las 07:00 corrió a las **7:38** el 2 y el 3 de diciembre, y el de las 21:00 a las **21:37**. Las rutas (`atHour(19).nearMinute(0)`) salieron a las 19:02, pero pueden salir entre 18:45 y 19:15. El estado de cuenta (`atHour(8)`, sin `nearMinute`) puede salir a cualquier minuto entre 8:00 y 9:00. En la prueba de aceptación, el RF08 o el RF12 pueden no pasar |
| **Impacto en alcance** | Ningún requisito nuevo. Cambia **cómo** se cumplen el RF08 (paquete 4.1) y el RF12 (paquete 5.3). Con la alternativa A cambiaría el texto de sus criterios de aceptación en `2-alcance.md` |
| **Impacto en horas** | Alternativa C (la recomendada): O = 1 h, M = 1.5 h, P = 3 h → **E = 1.67 h** (rutas 1 h, estado de cuenta 0.5 h, pruebas). No toca la ruta crítica: 4.1 ya está terminado y 5.3 no bloquea a otro paquete |
| **Impacto en fecha** | Ninguno. La entrega sigue el lunes 7 de diciembre a las 7:00 a.m. Cabe en la reserva de 7 h (`3-cronograma.md`) |
| **Impacto en costo de construcción** | 1.67 h × $350 = **$583.33**, que salen de la reserva de contingencia (quedaban 5.50 h; quedan 3.83 h). **El cliente paga $0**, porque el precio es fijo y los criterios del RF08 y del RF12 ya eran parte de lo cotizado |
| **Impacto en costo de operación** | **$0.** No agrega disparadores: usa el ciclo de 10 minutos que ya existe. Agrega una lectura de la hoja `Pedidos` en los ciclos entre las 19:00 y las 19:10, y una consulta de la fecha del último estado de cuenta en los ciclos del lunes (≈ 2 s al día de los 90 min de cuota diaria de disparadores). Sigue en $245.96 al mes |
| **Riesgos** | R07 baja de P 4 × I 3 = **12** a P 1 × I 3 = **3**. Riesgo nuevo: que se envíe dos veces (por el ciclo y por el disparador de respaldo). Las rutas ya están cubiertas: solo se envían pedidos en estado `ASIGNADO`, y al enviarse pasan a `EN_RUTA`. Para el estado de cuenta se guarda la fecha del último envío y no se repite en la misma semana |
| **Conflicto entre interesados** | No toca lo acordado en el acta. Favorece al jefe de reparto (ruta a tiempo) y a la contadora (las tiendas reciben su estado de cuenta temprano el lunes). El dueño no se ve afectado |
| **Alternativas** | **A) Relajar los criterios** (rutas entre 18:45 y 19:15, estado de cuenta entre 8:00 y 9:00): 0 h; el cliente acepta criterios más débiles. **B) Adelantar los disparadores** (18:50 y 07:50): 0.25 h; los correos pueden llegar antes de la hora pedida. **C) Enviar desde el ciclo de 10 minutos:** a partir de las 19:00 el primer ciclo que encuentre pedidos `ASIGNADO` para mañana envía las rutas (19:00–19:10), y el lunes a partir de las 08:00 el primer ciclo envía los estados de cuenta si no se han enviado esa semana (08:00–08:10); 1.67 h. **D) No hacer nada:** 0 h; el RF08 o el RF12 pueden fallar cualquier día, incluida la prueba de aceptación |
| **Recomendación** | **C.** Cumple el criterio original sin pedirle al cliente que acepte menos, cuesta $0 al cliente y a la operación, y elimina un riesgo de la prueba de aceptación. Los disparadores de las 19:00 y del lunes a las 08:00 se conservan como respaldo |
| **Decisión del cliente** | **Aprobada, alternativa C**, por el docente en su papel de cliente, en la Revisión 2, que el propio cliente adelantó del viernes 4 al **jueves 3 de diciembre de 2026** |
| **Qué se actualizó** | Flujo v0.7: `cicloEntradas` envía las rutas desde las 19:00 y los estados de cuenta el lunes desde las 08:00, una vez; los disparadores de las 19:00 y del lunes quedan de respaldo y no repiten el envío. 2 pruebas nuevas (82 en total). `5-riesgos.md` (R07 baja a 3) |

### SC-02 · Nueva fecha de entrega (la pide el cliente)

| Campo | Contenido |
|---|---|
| **Qué se pide** | El cliente no se presentó a la entrega del lunes 7 de diciembre a las 7:00 a.m. y la movió primero al martes 8 y después al **lunes 14 de diciembre de 2026** |
| **Impacto en alcance** | Ninguno. Los 13 requisitos funcionales y 4 no funcionales son los mismos |
| **Impacto en fecha** | La entrega y aceptación pasa al lunes 14. La cláusula tercera del contrato (plazo) y el último pago (30 % a la entrega) se recorren a esa fecha. La línea base del cronograma no se reescribe |
| **Impacto en costo** | $0 para el cliente. La consultora no agrega horas de construcción: el flujo ya estaba terminado. Los ajustes de la semana extra (v1.0: sinónimos de columnas, reinicio que conserva la `Bitacora`, reportes después del cierre en modo prueba; corrida de 120 pedidos) salen de la reserva de 3.08 h |
| **Impacto en operación** | El flujo corre una semana más en la nube en modo normal: $0 (cuotas gratuitas). La `Bitacora` muestra reportes diarios a las 7:38 y rutas y cierres sin pedidos del 7 al 11 de diciembre |
| **Riesgos** | A favor: el lunes 14 a las 08:00 se confirma en la nube la corrección v0.9 del estado de cuenta (P12). En contra: datos de pruebas viejas en las hojas; se limpian antes de la prueba con `reiniciarMovimientos()` (v1.0) |
| **Decisión** | Aceptada. La pide el cliente y no cambia el acuerdo |

### SC-03 · Aceptación por revisión del repositorio (la pide el cliente)

| Campo | Contenido |
|---|---|
| **Qué se pide** | El acta (`1-acta.md`, criterio de éxito) decía que en la prueba de aceptación el cliente entregaría datos que no se habían visto. El 11 de diciembre el cliente avisó que no mandará datos: el lunes 14 recibe la liga del repositorio y lo revisa tal como esté |
| **Impacto en alcance, fecha y costo** | Ninguno. Los requisitos, la fecha (SC-02) y el precio no cambian. 0 h |
| **Cómo se cubre lo que iba a probar** | La evidencia de que el flujo funciona con datos nuevos ya está en el repositorio: el **ensayo de aceptación** con datos estilo Excel que el flujo nunca había visto (3 dic, cadena completa en 42 s, `datos-prueba/ensayo-aceptacion/`), la **corrida de 120 pedidos** (11 dic, 8 s, `datos-prueba/rendimiento/`), la `Bitacora` en la nube desde el 1 de diciembre y el video. Si el cliente decide probar después, los pasos siguen en `flujo/DESPLIEGUE.md` |
| **Riesgos** | El riesgo R02 (encabezados distintos en los archivos del cliente) ya no puede ocurrir en la entrega; la v1.0 acepta otros nombres de columna para cuando la purificadora use sus propios archivos |
| **Decisión** | Aceptada. La pide el cliente y no cambia el acuerdo |

Cualquier otra solicitud de cambio usa el mismo formato.
