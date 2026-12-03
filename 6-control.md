# Misión 6. Control y cambios

**Proyecto:** gestion-proyecto-1 · Purificadora Agua Clara del Norte
**Versión:** 1.0 · 2 de diciembre de 2026

## 1. Tablero

El trabajo se organiza en el tablero de GitHub Projects [`gestion-proyecto-1`](https://github.com/users/JehysonMJ/projects): **un issue por paquete de la EDT** (23 issues). Cada issue tiene responsable, estimación, hito (Revisión 0, Revisión 1, Revisión 2 o Entrega), estado (Todo, In Progress, Done) y el campo **Horas reales**, que se llena al cerrar el paquete.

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
| **Entrega** · 7 dic 2026 | $31,850.00 | | | | | |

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

**Detalle de la Revisión 1:** 7 paquetes cerrados (1.1, 1.2, 1.3, 1.4, 2.1, 2.2 y 3.1), con 2 horas reales cada uno: 14 h × $350 = $4,900. VG = 28.17 h × $350. Horas en [`herramientas/horas.csv`](herramientas/horas.csv); se calcula con `python herramientas/valor_ganado.py "Revisión 1" --csv herramientas/horas.csv`.

**Detalle de la Revisión 0:** solo el issue 1.1 (Acta e interesados) estaba cerrado, con 2 horas reales. VG = 3.17 h × $350; CR = 2 h × $350.

## 4. Solicitudes de cambio

Ningún cambio del cliente se acepta ni se rechaza sin una solicitud de cambio por escrito, con su impacto en alcance, tiempo y costo (cláusula octava del contrato). Hasta que el cliente la aprueba, el flujo no se toca. Si la aprueba, se actualizan la EDT (`2-alcance.md`), el cronograma y el presupuesto (`3-cronograma.md`), el tablero y este documento.

### Registro de cambios

| ID | Fecha | Lo pidió | Qué pidió | Decisión del cliente | Horas | Costo |
|---|---|---|---|---|---:|---:|
| SC-01 | 4 dic 2026 | | *(se recibe en la Revisión 2)* | | | |

### Formato de la solicitud (SC-01)

| Campo | Contenido |
|---|---|
| **Qué se pide** | *Con las palabras del cliente* |
| **Por qué** | *Problema u oportunidad que lo origina* |
| **Impacto en alcance** | *Requisitos (RF/RNF) nuevos o modificados, paquetes de la EDT que se agregan o cambian, y qué deja de hacerse si algo sale* |
| **Impacto en horas** | *O, M y P de cada paquete afectado, E nuevo, y si toca la ruta crítica* |
| **Impacto en fecha** | *¿Mueve la entrega del 7 de diciembre? ¿Cabe en la reserva de 7 h?* |
| **Impacto en costo de construcción** | *Horas × $350 + IVA. Qué parte cubre la reserva y qué parte paga el cliente* |
| **Impacto en costo de operación** | *Correos, minutos de disparadores u otros servicios. ¿Sigue por debajo de $500 al mes?* |
| **Riesgos** | *Riesgos nuevos o que cambian de calificación en `5-riesgos.md`* |
| **Conflicto entre interesados** | *¿Toca lo que se acordó en el acta (rutas, crédito o conciliación)? ¿Quién gana y quién cede?* |
| **Alternativas** | *A) Hacerlo completo · B) Versión reducida · C) Dejarlo para una segunda fase · D) No hacerlo* |
| **Recomendación** | *Cuál y por qué* |
| **Decisión del cliente** | Aprobada / Rechazada / Aprobada con cambios · firma y fecha |
