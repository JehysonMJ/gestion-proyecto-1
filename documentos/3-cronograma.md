# Misión 3. Cronograma y costos

**Proyecto:** gestion-proyecto-1 · Purificadora Agua Clara del Norte\
**Versión:** 1.2 · 11 de diciembre de 2026 · Línea base de tiempo y costo, con la SC-01 y la SC-02\
**Cálculo reproducible:** [`herramientas/pert.py`](../herramientas/pert.py) (Python 3; `python3 herramientas/pert.py`)

## 1. Estimación de tres puntos (PERT)

Cada paquete de trabajo de la EDT ([`2-alcance.md`](2-alcance.md)) se estimó en horas con tres valores: **O** (optimista: todo sale a la primera), **M** (más probable) y **P** (pesimista: hay que rehacer parte). La duración esperada es **E = (O + 4M + P) / 6** y la desviación estándar es **σ = (P − O) / 6**. Ningún paquete pasa de 8 horas en su estimación pesimista.

| Paquete | Nombre | O | M | P | E = (O+4M+P)/6 | σ = (P−O)/6 | Depende de |
|---|---|---:|---:|---:|---:|---:|---|
| 1.1 | Acta e interesados | 2 | 3 | 5 | 3.17 | 0.50 | — |
| 1.2 | Requisitos, EDT y criterios | 3 | 4 | 6 | 4.17 | 0.50 | 1.1 |
| 1.4 | Herramientas y arquitectura | 3 | 5 | 7 | 5.00 | 0.67 | 1.2 |
| 1.3 | PERT, ruta crítica y presupuestos | 3 | 4 | 6 | 4.17 | 0.50 | 1.2, 1.4 |
| 2.1 | Modelo de datos y datos de prueba | 3 | 4 | 6 | 4.17 | 0.50 | 1.2 |
| 2.2 | Instalador y disparadores | 3 | 4 | 7 | 4.33 | 0.67 | 2.1, 1.4 |
| 3.1 | Ingesta por formulario | 2 | 3 | 5 | 3.17 | 0.50 | 2.2 |
| 3.4 | Validación, crédito, ruta y duplicados | 4 | 6 | 8 | 6.00 | 0.67 | 2.1 |
| 3.2 | Ingesta por correo | 3 | 4 | 6 | 4.17 | 0.50 | 3.4, 2.2 |
| 3.3 | Ingesta por CSV | 2 | 3 | 5 | 3.17 | 0.50 | 3.4, 2.2 |
| 4.1 | Rutas de las 19:00 | 3 | 4 | 6 | 4.17 | 0.50 | 3.4 |
| 4.2 | Cierre y saldo de envases | 3 | 4 | 6 | 4.17 | 0.50 | 4.1 |
| 5.1 | Conciliación de pagos y facturas | 4 | 6 | 8 | 6.00 | 0.67 | 2.1 |
| 5.2 | Suspensión y reactivación de crédito | 3 | 4 | 6 | 4.17 | 0.50 | 5.1, 4.2 |
| 5.3 | Estado de cuenta semanal | 3 | 4 | 6 | 4.17 | 0.50 | 5.2 |
| 6.1 | Reportes a los 3 interesados | 3 | 4 | 6 | 4.17 | 0.50 | 4.2, 5.3 |
| 6.2 | Modo prueba | 1 | 2 | 3 | 2.00 | 0.33 | 3.4 |
| 1.5 | Registro de riesgos | 2 | 3 | 5 | 3.17 | 0.50 | 1.3 |
| 1.6 | Valor ganado y solicitud de cambio | 2 | 3 | 5 | 3.17 | 0.50 | 1.5 |
| 7.1 | Pruebas con datos normales y con errores | 4 | 6 | 8 | 6.00 | 0.67 | 3.1, 3.2, 3.3, 6.1, 6.2 |
| 7.2 | Video de 3 minutos | 1 | 2 | 4 | 2.17 | 0.50 | 7.1 |
| 7.3 | Documentación de /flujo y README | 1 | 2 | 3 | 2.00 | 0.33 | 7.1 |
| 1.7 | Cierre: indicadores, ROI, lecciones y acta | 3 | 4 | 6 | 4.17 | 0.50 | 7.2, 7.3, 1.6 |
| **Total** | | 61 | **88** | 133 | **91.00** | σ total = 2.54 | |

**Cómo se estimó:** los paquetes de código (3.x, 4.x, 5.x) se estimaron con lo que tardó el primero que se construyó: el Proceso 1 (3.4) tomó cerca de 6 horas con sus pruebas automáticas. Los procesos 2 y 3 tienen menos reglas por paso, pero la conciliación (5.1) tiene tantos casos de error como la validación de pedidos, así que se le dio la misma estimación. Los paquetes de documentación se estimaron por el número de tablas y diagramas que pide cada misión.

## 2. Dependencias y ruta crítica

Las dependencias salen de qué necesita cada paquete para empezar. Por ejemplo, la cobranza no puede suspender el crédito por envases (5.2) sin el saldo de garrafones (4.2), y las pruebas finales (7.1) necesitan los tres procesos y los reportes.

```mermaid
flowchart LR
    A["1.1 Acta"]:::c --> B["1.2 Alcance"]:::c
    B --> D["1.4 Herramientas"]
    B --> E["2.1 Datos"]:::c
    B --> C["1.3 Cronograma"]
    D --> C
    D --> F["2.2 Instalador"]
    E --> F
    F --> G["3.1 Formulario"]
    E --> H["3.4 Validación"]:::c
    H --> I["3.2 Correo"]
    F --> I
    H --> J["3.3 CSV"]
    F --> J
    H --> K["4.1 Rutas 19:00"]:::c
    K --> L["4.2 Envases"]:::c
    E --> M["5.1 Conciliación"]
    M --> N["5.2 Suspensión"]:::c
    L --> N
    N --> O["5.3 Estado de cuenta"]:::c
    L --> P["6.1 Reportes"]:::c
    O --> P
    H --> Q["6.2 Modo prueba"]
    C --> R["1.5 Riesgos"]
    R --> S["1.6 Valor ganado"]
    G --> T["7.1 Pruebas"]:::c
    I --> T
    J --> T
    P --> T
    Q --> T
    T --> U["7.2 Video"]:::c
    T --> V["7.3 Docs"]
    U --> W["1.7 Cierre"]:::c
    V --> W
    S --> W
    classDef c fill:#13233A,color:#fff,stroke:#12A39A,stroke-width:2px
```

Cálculo hacia adelante (inicio y fin más temprano: ES, EF) y hacia atrás (inicio y fin más tardío: LS, LF), en horas de trabajo con E de PERT. La holgura es LS − ES.

| Paquete | ES | EF | LS | LF | Holgura | Crítico |
|---|---:|---:|---:|---:|---:|:---:|
| 1.1 | 0.00 | 3.17 | 0.00 | 3.17 | 0.00 | **Sí** |
| 1.2 | 3.17 | 7.33 | 3.17 | 7.33 | 0.00 | **Sí** |
| 1.4 | 7.33 | 12.33 | 24.83 | 29.83 | 17.50 |  |
| 1.3 | 12.33 | 16.50 | 36.00 | 40.17 | 23.67 |  |
| 2.1 | 7.33 | 11.50 | 7.33 | 11.50 | 0.00 | **Sí** |
| 2.2 | 12.33 | 16.67 | 29.83 | 34.17 | 17.50 |  |
| 3.1 | 16.67 | 19.83 | 35.17 | 38.33 | 18.50 |  |
| 3.4 | 11.50 | 17.50 | 11.50 | 17.50 | 0.00 | **Sí** |
| 3.2 | 17.50 | 21.67 | 34.17 | 38.33 | 16.67 |  |
| 3.3 | 17.50 | 20.67 | 35.17 | 38.33 | 17.67 |  |
| 4.1 | 17.50 | 21.67 | 17.50 | 21.67 | 0.00 | **Sí** |
| 4.2 | 21.67 | 25.83 | 21.67 | 25.83 | 0.00 | **Sí** |
| 5.1 | 11.50 | 17.50 | 19.83 | 25.83 | 8.33 |  |
| 5.2 | 25.83 | 30.00 | 25.83 | 30.00 | 0.00 | **Sí** |
| 5.3 | 30.00 | 34.17 | 30.00 | 34.17 | 0.00 | **Sí** |
| 6.1 | 34.17 | 38.33 | 34.17 | 38.33 | 0.00 | **Sí** |
| 6.2 | 17.50 | 19.50 | 36.33 | 38.33 | 18.83 |  |
| 1.5 | 16.50 | 19.67 | 40.17 | 43.33 | 23.67 |  |
| 1.6 | 19.67 | 22.83 | 43.33 | 46.50 | 23.67 |  |
| 7.1 | 38.33 | 44.33 | 38.33 | 44.33 | 0.00 | **Sí** |
| 7.2 | 44.33 | 46.50 | 44.33 | 46.50 | 0.00 | **Sí** |
| 7.3 | 44.33 | 46.33 | 44.50 | 46.50 | 0.17 |  |
| 1.7 | 46.50 | 50.67 | 46.50 | 50.67 | 0.00 | **Sí** |

### Ruta crítica

> **1.1 → 1.2 → 2.1 → 3.4 → 4.1 → 4.2 → 5.2 → 5.3 → 6.1 → 7.1 → 7.2 → 1.7**
> Duración: **50.67 h** · σ de la ruta = 1.84 h

Es la cadena de los tres procesos encadenados: pedidos validados → rutas → saldo de envases → bloqueo de crédito → estado de cuenta → reportes → pruebas. Cualquier retraso en esos paquetes retrasa la entrega. El paquete 5.1 (conciliación) tiene 8.33 h de holgura y se puede adelantar cuando haya tiempo libre.

### Lo que cambia por ser un proyecto individual

La ruta crítica supone que los paquetes sin dependencia entre sí se pueden hacer al mismo tiempo. Aquí una sola persona hace todo, así que **la duración real es la suma de todo el trabajo: 91 horas esperadas**, no 50.67. La ruta crítica sigue sirviendo para decidir **el orden**: primero se hace lo que está en la ruta, y los paquetes con holgura (documentos de gestión, 3.1–3.3, 5.1, 6.2) se acomodan en los huecos.

## 3. Calendario (Gantt)

Ocho días, del lunes 30 de noviembre al lunes 7 de diciembre a las 7:00 a.m., con unas 11 horas de trabajo por día. Las fechas de las revisiones son hitos fijos del cliente.

```mermaid
gantt
    title gestion-proyecto-1 · Purificadora Agua Clara del Norte
    dateFormat YYYY-MM-DD
    axisFormat %a %d

    section Hitos
    Revisión 0 · Inicio              :milestone, h0, 2026-11-30, 0d
    Revisión 1 · Plan                :milestone, h1, 2026-12-02, 0d
    Revisión 2 · Riesgos y control   :milestone, h2, 2026-12-04, 0d
    Entrega y aceptación 7 a.m.      :milestone, h3, 2026-12-07, 0d

    section Gestión
    1.1 Acta e interesados           :done,   g11, 2026-11-30, 1d
    1.2 Alcance                      :done,   g12, 2026-11-30, 2d
    1.4 Herramientas y arquitectura  :active, g14, 2026-12-01, 1d
    1.3 Cronograma y costos          :active, g13, 2026-12-01, 1d
    1.5 Riesgos                      :        g15, 2026-12-03, 1d
    1.6 Valor ganado y cambio        :        g16, 2026-12-03, 2d
    1.7 Cierre                       :        g17, 2026-12-06, 1d

    section Datos y plataforma
    2.1 Modelo de datos              :done,   d21, 2026-11-30, 2d
    2.2 Instalador y disparadores    :active, d22, 2026-12-01, 1d

    section Proceso 1 · Pedidos
    3.4 Validación y crédito         :done,   p34, 2026-12-01, 1d
    3.1 Formulario                   :active, p31, 2026-12-02, 1d
    3.2 Correo                       :        p32, 2026-12-02, 2d
    3.3 CSV                          :        p33, 2026-12-02, 2d

    section Proceso 2 · Rutas y envases
    4.1 Rutas de las 19:00           :        r41, 2026-12-03, 1d
    4.2 Cierre y envases             :        r42, 2026-12-04, 1d

    section Proceso 3 · Cobranza
    5.1 Conciliación                 :        c51, 2026-12-04, 1d
    5.2 Suspensión de crédito        :        c52, 2026-12-05, 1d
    5.3 Estado de cuenta             :        c53, 2026-12-05, 1d

    section Reportes y entrega
    6.2 Modo prueba                  :        e62, 2026-12-03, 1d
    6.1 Reportes                     :        e61, 2026-12-05, 2d
    7.1 Pruebas                      :        e71, 2026-12-06, 1d
    7.2 Video                        :        e72, 2026-12-06, 1d
    7.3 Documentación                :        e73, 2026-12-06, 1d
```

Lo que pide cada revisión y qué paquetes lo cubren:

| Revisión | Fecha límite | Paquetes que deben estar terminados | Horas E acumuladas |
|---|---|---|---:|
| 0. Inicio | Lun 30 nov | 1.1 | 3.17 |
| 1. Plan | Mié 2 dic | 1.2, 1.3, 1.4, 2.1, 2.2, 3.1 | 28.17 |
| 2. Riesgos y control | Vie 4 dic | 1.5, 1.6, 3.2, 3.3, 3.4, 4.1 (y 4.2 a la mitad) | 54.08 |
| Entrega | Lun 7 dic, 7:00 | Todos | 91.00 |

Estas horas acumuladas son el **valor planeado (VP)** que se usará en `6-control.md` para calcular el valor ganado en cada revisión.

## 4. Presupuesto de construcción

### Tarifa por hora: $350 MXN + IVA

| Referencia | Dato | Fuente (consultada el 1 dic 2026) |
|---|---|---|
| Mínimo para un freelance en México | $276 MXN + IVA por hora, para quedarse con $25,000 netos al mes después de impuestos, gastos y horas no facturables | [hacecuentas.com: ¿cuánto cobrar por hora como freelance?](https://hacecuentas.com/mx/decidir/cuanto-cobrar-por-hora-freelance) (revisado el 2 jul 2026) |
| Mercado de desarrolladores en México por contrato | Desarrolladores verificados cobran de USD 20 a 65 por hora; la mediana de nivel medio es cerca de USD 30 (≈ $570 MXN) | [Lemon.io, Mexico 2026](https://lemon.io/rate-calculator/mexico/) (actualizado en agosto de 2026) |
| Salario de empleado (referencia baja) | Un desarrollador de software empleado gana en promedio $138.79 por hora, sin prestaciones, impuestos ni gastos | [Jooble México](https://mx.jooble.org/salary/desarrollador-de-software) |

**Por qué $350:** está por encima del mínimo para que la consultora no pierda dinero (un empleado cuesta menos por hora, pero no paga sus impuestos, equipo ni horas sin facturar) y por debajo del mercado medio porque el cliente es pequeño, el alcance es acotado y la consultora es nueva.

### Costo

| Concepto | Horas | Tarifa | Importe |
|---|---:|---:|---:|
| Precio al cliente (suma de M, igual que la propuesta) | 88 | $350 | **$30,800.00** |
| IVA 16 % | | | $4,928.00 |
| **Total al cliente** | | | **$35,728.00** |
| Horas esperadas con PERT (suma de E) | 91.00 | $350 | $31,850.00 |
| **Reserva de contingencia** (absorbe la consultora por precio fijo) | 7 | $350 | $2,450.00 |

**Por qué el precio va con 88 h y no con 91:** la propuesta comercial ([`comercial/2-propuesta.md`](../comercial/2-propuesta.md)) se cotizó con el valor más probable de cada paquete, porque es un precio fijo y el cliente no paga los sobrecostos. Con PERT, la probabilidad de terminar en 88 h o menos es solo del **12 %** (z = −1.18, σ total = 2.54 h). Por eso la consultora guarda una reserva interna de **7 horas**: con 95 h la probabilidad de terminar es del **94 %**. Si se usa la reserva, la ganancia baja, pero el precio al cliente no cambia. Las horas reales se comparan contra este plan en `6-control.md`.

## 5. Presupuesto de operación mensual

### Volumen del cliente

| Concepto | Por día | Por mes (26 días de reparto) |
|---|---:|---:|
| Pedidos | 120 | 3,120 |
| Correos de ruta a repartidores (19:00) | 6 | 156 |
| Reportes a dueño, jefe de reparto y contadora | 3 | 78 |
| Estados de cuenta a tiendas (lunes 08:00) | 40 solo los lunes | ≈ 173 |
| **Destinatarios de correo en el día más cargado (lunes)** | **≈ 49** | |

### Costo con la opción elegida (ver [`4-herramientas.md`](4-herramientas.md))

| Servicio | Para qué | Costo mensual | Fuente (consultada el 1 dic 2026) |
|---|---|---:|---|
| Google Workspace Business Starter, 1 usuario, plan flexible | Correo con dominio propio, Sheets, Forms, Drive y Apps Script | $168.00 + IVA 16 % = **$194.88** | [Soporte de Google Workspace: planes flexible y anual](https://support.google.com/a/answer/15400543) (precio en MXN del plan flexible) |
| Dominio `.com.mx` | `pedidos@aguaclaradelnorte.com.mx` | $612.99 al año ÷ 12 = **$51.08** | [Hostinger México: dominio .com.mx](https://www.hostinger.com/mx/tld/dominio-com-mx) (precio de renovación, no el de promoción) |
| Google Apps Script | Corre los 3 procesos y sus 6 disparadores | **$0.00** (incluido) | [Cuotas de Apps Script](https://developers.google.com/apps-script/guides/services/quotas) |
| **Total** | | **$245.96 / mes** | **Tope del cliente: $500.00 → margen de $254.04 (51 %)** |

### ¿Cabe en las cuotas?

| Cuota de Apps Script | Cuenta gratuita | Workspace | Uso del cliente | ¿Cabe? |
|---|---:|---:|---:|:---:|
| Destinatarios de correo por día | 100 | 1,500 | ≈ 49 (lunes) | ✔ en las dos |
| Tiempo total de disparadores por día | 90 min | 6 h | ≈ 12 min (144 revisiones de unos 5 s, una cada 10 min, más 4 procesos diarios) | ✔ en las dos |
| Tiempo máximo por ejecución | 6 min | 6 min | < 60 s con 120 pedidos (RNF04) | ✔ |
| Disparadores por script | 20 | 20 | 6 | ✔ |

**Opción sin costo ($0 al mes):** el flujo corre igual en una cuenta gratuita de Gmail, que es la que se usa en la prueba de aceptación. El día más cargado usa la mitad de su cuota de correos, así que no hay margen para crecer. Se recomienda pasar a Workspace al entrar en producción.

**Costo de operar un año** (para el retorno de inversión en `8-cierre.md`): $245.96 × 12 = **$2,951.52**.

## 6. Cambios aprobados y uso de la reserva

La SC-01 ([`6-control.md`](6-control.md)) no mueve ninguna fecha ni toca la ruta crítica: 4.1 ya estaba terminado y 5.3 no bloquea a otro paquete. Su costo sale de la reserva de contingencia de 7 h, así que el precio al cliente y el costo de operación no cambian.

| Concepto | Horas | Costo para la consultora | Costo para el cliente | Reserva que queda |
|---|---:|---:|---:|---:|
| Reserva inicial | | | | 7.00 h |
| Corrección v0.4 antes de subir a la nube (riesgo R06) | 1.50 | $525.00 | $0.00 | 5.50 h |
| **SC-01** · envío desde el ciclo de 10 min (RF08 y RF12) | 1.67 | $583.33 | $0.00 | 3.83 h |
| Corrección v0.8 del modo prueba (ensayo de aceptación, riesgo R01) | 0.50 | $175.00 | $0.00 | 3.33 h |
| Corrección v0.9: el ensayo dejaba marcado el estado de cuenta del lunes 7 (riesgo R01) | 0.25 | $87.50 | $0.00 | 3.08 h |
| **SC-02** · el cliente mueve la entrega al lunes 14 dic | 0.00 | $0.00 | $0.00 | 3.08 h |

| Presupuesto | Antes de la SC-01 | Después de la SC-01 |
|---|---:|---:|
| Precio al cliente (construcción) | $30,800.00 + IVA | $30,800.00 + IVA (sin cambio) |
| Operación mensual | $245.96 | $245.96 (sin cambio: usa el mismo ciclo de 10 min) |
| Fecha de entrega | Lunes 7 dic, 7:00 a.m. | Lunes 7 dic, 7:00 a.m. (sin cambio) |

**SC-02 (movida por el cliente).** El docente no se presentó a la entrega del lunes 7 de diciembre y la movió al **lunes 14 de diciembre de 2026**. La línea base de este cronograma (sección 4) se conserva tal como se planeó; el trabajo ya estaba terminado el 7, así que la semana extra no agrega horas: el flujo sigue corriendo solo en la nube y se revisa la `Bitacora` cada día. Los ajustes de esa semana (flujo v1.0, corrida de 120 pedidos) salen de la reserva que queda.

