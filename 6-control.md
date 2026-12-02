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
| **Revisión 2** · 4 dic 2026 | $18,929.17 | *(con horas reales)* | | | | |
| **Entrega** · 7 dic 2026 | $31,850.00 | | | | | |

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
