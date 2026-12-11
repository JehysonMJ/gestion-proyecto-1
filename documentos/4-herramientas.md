# Misión 4. Herramientas y arquitectura

**Proyecto:** gestion-proyecto-1 · Purificadora Agua Clara del Norte\
**Versión:** 1.0 · 1 de diciembre de 2026\
**Decisión:** **Google Apps Script con Google Sheets, Gmail, Forms y Drive**, en Google Workspace Business Starter (o en una cuenta gratuita de Gmail para la prueba de aceptación).

## 1. Qué tiene que poder hacer la herramienta

Antes de comparar, estas son las condiciones que salen del alcance (`2-alcance.md`) y del volumen del cliente (`3-cronograma.md`):

| Necesidad | Por qué |
|---|---|
| Lógica con varias reglas por pedido | Varias direcciones por cliente, colonia → ruta, bloqueo doble de crédito (pago vencido **o** envases), duplicados y conciliación por folio o por referencia y monto |
| 4 tipos de disparador | Formulario (al instante), correo y archivo nuevo (cada 10 min), horarios fijos (19:00, 21:00, 07:00) y semanal (lunes 08:00) |
| Correr sin computadora | La prueba de aceptación se hace con las computadoras cerradas |
| Volumen | ≈ 3,120 pedidos al mes y ≈ 49 correos el día más cargado |
| Costo | ≤ $500 MXN al mes |
| Todo en GitHub | El código o el export del flujo vive en `/flujo` |

## 2. Opciones comparadas

Tipo de cambio usado para pasar a pesos: **USD 1 = $19.00 MXN** y **EUR 1 = $21.00 MXN**. Son conservadores, por encima de los últimos valores consultados: FIX de Banxico de 18.4930 el 16 de octubre de 2026 ([Banxico](https://www.banxico.org.mx/apps/dao-web/4/52/Fix48.html)) y EUR a ≈ 20.07 MXN ([Wise](https://wise.com/mx/currency-converter/eur-to-mxn-rate?amount=100)). A los servicios extranjeros se les suma IVA de 16 %. Todas las páginas se consultaron el **1 de diciembre de 2026**.

| # | Opción | Cómo cobra | Consumo con el volumen del cliente | Plan necesario | Costo al mes | Fuente |
|---|---|---|---|---|---:|---|
| A | **Google Apps Script** + Sheets, Gmail, Forms y Drive | Incluido en la cuenta de Google. Workspace cobra por usuario | 144 ejecuciones de revisión al día + 4 horarios; ≈ 12 min de disparadores al día | Business Starter, 1 usuario, flexible ($168 + IVA) + dominio .com.mx ($612.99 al año) | **$245.96** (o $0 con Gmail gratuito) | [Precios de Workspace](https://support.google.com/a/answer/15400543), [cuotas de Apps Script](https://developers.google.com/apps-script/guides/services/quotas), [dominio](https://www.hostinger.com/mx/tld/dominio-com-mx) |
| B | **Microsoft Power Automate** + Microsoft 365 | Por usuario, con pago anual | Flujos en la nube con Outlook, Excel en línea y Forms | Power Automate Premium (USD 15) + Microsoft 365 Empresa Básico (USD 5.83) para correo y Excel | USD 20.83 × 19 + IVA = **$459.09** | [Precios de Power Automate](https://www.microsoft.com/es-mx/power-platform/products/power-automate/pricing), [precios de Microsoft 365](https://www.microsoft.com/es-mx/microsoft-365/business/microsoft-365-plans-and-pricing) |
| C | **Make** | Créditos: cada módulo que se ejecuta gasta uno | 3,120 pedidos × 6 módulos = 18,720 + 2 escenarios que revisan cada 15 min = 5,760 + rutas y cobranza ≈ 500 → **≈ 25,000 créditos** | Core: USD 12 al año o USD 16 al mes por 10,000 créditos, a USD 1.20 por cada 1,000. Para 25,000 se estima ≈ USD 30 | ≈ USD 30 × 19 + IVA = **≈ $661** (estimado: la página no publica el escalón de 25,000) | [Make: precios](https://www.make.com/en/pricing), [Orb: tarifa por crédito de Make](https://www.withorb.com/pricing-atlas/make) |
| D | **n8n Cloud** | Por ejecución completa del flujo, sin importar los pasos | 3,120 pedidos + 94 corridas programadas ≈ **3,300 ejecuciones** | Starter tiene 2,500 (no alcanza) → Pro: EUR 60 al mes (EUR 50 al año), 10,000 ejecuciones | EUR 60 × 21 + IVA = **$1,461.60** | [n8n: precios](https://n8n.io/pricing), [CloudZero: n8n](https://www.cloudzero.com/blog/n8n-pricing/) |
| E | **Zapier** | Tareas: cada paso que se ejecuta con éxito (filtros y formateo no cuentan) | 3,120 pedidos × 4 pasos (buscar cliente, dirección, ruta y crear fila) = 12,480 + ≈ 700 de rutas y cobranza → **≈ 13,200 tareas** | Professional, escalón de 20,000 tareas: USD 189 al mes con pago anual | USD 189 × 19 + IVA = **$4,165.56** | [Zapier: precios](https://zapier.com/pricing.md) |

### Matriz ponderada

Calificación del 1 (malo) al 5 (excelente). El puntaje es Σ(peso × calificación) / 100.

| Criterio | Peso | A. Apps Script | B. Power Automate | C. Make | D. n8n Cloud | E. Zapier |
|---|---:|:---:|:---:|:---:|:---:|:---:|
| Cumple las restricciones (lógica de direcciones, crédito y conciliación) | 20 | 5 | 4 | 4 | 5 | 3 |
| Tiene los disparadores necesarios | 15 | 5 | 4 | 4 | 4 | 5 |
| Corre en la nube sin computadora | 10 | 5 | 5 | 5 | 5 | 5 |
| Costo mensual con el volumen del cliente (≤ $500) | 20 | 5 | 3 | 2 | 1 | 1 |
| Límites del plan gratuito | 10 | 4 | 1 | 2 | 2 | 1 |
| Dependencia del proveedor (si sube su precio o cierra) | 10 | 3 | 2 | 2 | 4 | 2 |
| Se puede exportar a GitHub | 15 | 5 | 3 | 4 | 5 | 2 |
| **Puntaje** | **100** | **4.70** | **3.25** | **3.30** | **3.65** | **2.65** |

**Por qué cada calificación:**
- **Cumple las restricciones.** Apps Script y n8n permiten escribir la regla completa en código y probarla. En Power Automate y Make la regla se arma con expresiones dentro de cada módulo y es más difícil probar los casos de error. En Zapier, buscar entre varias direcciones de un cliente y decidir por alias necesita varias tareas y rutas (Paths).
- **Disparadores.** Todas tienen formulario, correo, archivo y horario. Zapier revisa datos nuevos cada 2 minutos en Professional. En el plan gratuito de Make el intervalo mínimo es de 15 minutos.
- **Costo.** Solo A y B caben en $500. B queda a $41 del tope y exige pago anual. C, D y E lo rebasan.
- **Plan gratuito.** Gmail gratuito con Apps Script aguanta el volumen actual: 100 destinatarios al día contra ≈ 49 los lunes, y 90 minutos de disparadores contra ≈ 12. Make da 1,000 créditos al mes y Zapier 100 tareas, lo que alcanza para unas horas de operación. Power Automate solo tiene una prueba de 30 días. n8n Cloud solo tiene prueba de 14 días, aunque n8n se puede instalar gratis en un servidor propio.
- **Dependencia del proveedor.** Si Google sube precios o cierra Apps Script, el código es JavaScript y la lógica (`Logica.gs`) ya corre fuera de Google, en Node.js. Lo que habría que reescribir son las llamadas a Sheets y Gmail. n8n es de código abierto y se puede instalar en otro servidor. En B, C y E el flujo solo existe dentro de su plataforma.
- **Exportar a GitHub.** Apps Script se sincroniza con `clasp` como archivos de texto. n8n exporta JSON. Make exporta cada escenario como blueprint JSON. Power Automate exporta una "solución" en ZIP. Zapier no tiene una exportación completa que se pueda versionar.

### Decisión

**Opción A: Google Apps Script**, con 4.70 puntos. Es la única que cumple todo a la vez: lógica probable en código, cuesta $245.96 al mes (51 % del tope) o $0 en la cuenta gratuita, y todo el código vive en `/flujo`. La segunda opción (n8n) se descarta por costo: su plan en la nube rebasa casi 3 veces el presupuesto.

## 3. Ficha del stack

| Pieza | Tipo | Versión exacta | Qué hace en el proyecto | Alternativa descartada y por qué |
|---|---|---|---|---|
| JavaScript | Lenguaje de programación | ECMAScript en el runtime V8 de Apps Script (`"runtimeVersion": "V8"` en `appsscript.json`) | Toda la lógica: validación, rutas, crédito, conciliación | Python: no corre dentro de Apps Script, necesitaría un servidor |
| Google Apps Script | Servicio (plataforma en la nube) | Runtime V8 | Ejecuta el código en los servidores de Google y maneja los disparadores | n8n, Make, Zapier y Power Automate (ver la matriz) |
| Google Sheets (`SpreadsheetApp`) | Servicio | Servicio integrado de Apps Script | Base de datos con 12 hojas: Clientes, Direcciones, ColoniasRutas, Pedidos, SaldoEnvases, Facturas, Pagos, Excepciones, Bitacora, etc. | Firestore o Airtable: el cliente no podría ver ni corregir datos sin otra herramienta (ver D2) |
| Gmail (`GmailApp`, `MailApp`) | Servicio | Servicio integrado de Apps Script | Lee los correos de pedido, les pone la etiqueta `pedidos/procesado` y envía rutas, estados de cuenta y reportes | SendGrid: es otro proveedor y otra clave que guardar, para solo ≈ 49 correos al día |
| Google Forms (`FormApp`) | Herramienta sin código | Servicio integrado de Apps Script | Formulario "Pedido de garrafones" con disparador al instante | Typeform: es de pago y no dispara código de Apps Script directamente |
| Google Drive (`DriveApp`) | Servicio | Servicio integrado de Apps Script | Carpetas `/Entrada`, `/Procesados` y `/Reportes` donde llegan los CSV de catálogos, lotes de pedidos, cierre del día, facturas y pagos | Servidor FTP: necesita una máquina encendida |
| `PropertiesService` | Servicio | Servicio integrado de Apps Script | Guarda los IDs de la hoja, el formulario y la carpeta: son los "secretos" del script, fuera del código | Constantes en el código: lo prohíbe el proyecto (ver D5) |
| `ScriptApp` (activadores) | Servicio | Servicio integrado de Apps Script | Crea los 6 disparadores: formulario, cada 10 min, 19:00, 21:00, 07:00 y lunes 08:00 | `cron` en un servidor: necesita una máquina encendida |
| CSV | Formato de datos | RFC 4180, UTF-8, separado por comas, con encabezado | Entrada de catálogos y lotes de datos del docente | Excel (.xlsx): es binario y no se puede comparar en GitHub |
| clasp | Herramienta (línea de comandos) | 3.4.1 | Sube el código de `flujo/apps-script` al proyecto en la nube y lo baja para hacer commit | Copiar y pegar en el editor: funciona, pero es fácil que el repositorio y la nube se desincronicen |
| Node.js | Lenguaje (entorno de ejecución) | 22.23.5 | Corre las pruebas automáticas fuera de Google: `prueba_pedidos.js` (22), `prueba_rutas.js` (29), `prueba_cobranza.js` (35) y `prueba_ensayo.js` (17) | Jest: es una dependencia más que no hace falta para 103 pruebas |
| Markdown y Mermaid | Formato de datos | GitHub Flavored Markdown y el Mermaid que muestra GitHub | Documentos y diagramas que se ven directamente en el repositorio | Draw.io: guarda imágenes que no se pueden comparar como texto |
| Google Workspace Business Starter | Servicio | Plan flexible, 1 usuario | Cuenta de producción con dominio propio y cuota de 1,500 correos al día | Cuenta gratuita de Gmail: se usa para la prueba, pero con solo 100 correos al día |

**Lo que no se usa:** no hay páginas web, HTML, bots ni chats. No se usa IA dentro del flujo en esta entrega (está como "Podría" en el alcance). No hay contraseñas ni claves en el código.

## 4. Arquitectura

```mermaid
flowchart LR
    subgraph ENT["Entradas"]
        FO["Google Forms<br/>Pedido de garrafones"]
        GM["Gmail<br/>asunto 'pedido'"]
        DR["Drive /Entrada<br/>CSV: catálogos, pedidos,<br/>cierre del día, facturas, pagos"]
    end

    subgraph GAS["Google Apps Script (nube, runtime V8)"]
        TR["6 disparadores<br/>formulario · cada 10 min (encadena todo) ·<br/>19:00 y lunes 08:00 de respaldo · 21:00 · 07:00"]
        P1["Pedidos.gs<br/>Proceso 1"]
        P23["Procesos2y3.gs<br/>Procesos 2 y 3"]
        LO["Logica · LogicaRutas · LogicaCobranza<br/>reglas puras, probadas en Node"]
        CF["Config.gs + PropertiesService<br/>constantes e IDs"]
    end

    subgraph DB["Google Sheets · Purificadora - Base de datos"]
        H1[("Clientes · Direcciones ·<br/>ColoniasRutas · Rutas · Repartidores")]
        H2[("Pedidos")]
        H3[("SaldoEnvases")]
        H4[("Facturas · Pagos")]
        H5[("Excepciones · Bitacora · Config")]
    end

    subgraph SAL["Avisos (Gmail)"]
        RE["Repartidores<br/>ruta de las 19:00"]
        TI["Tiendas<br/>estado de cuenta"]
        DU["Dueño<br/>cartera y garrafones"]
        JR["Jefe de reparto<br/>resumen de rutas"]
        CO["Contadora<br/>excepciones y conciliación"]
    end

    FO --> TR
    GM --> TR
    DR --> TR
    TR --> P1
    TR --> P23
    P1 --> LO
    P23 --> LO
    CF --> P1
    CF --> P23
    P1 <--> H1
    P1 --> H2
    P1 --> H5
    H2 -->|Proceso 1 → 2| P23
    P23 --> H3
    H3 -->|Proceso 2 → 3| P23
    P23 <--> H4
    H4 -->|Proceso 3 → 1: crédito| P1
    H3 -->|envases adeudados| P1
    P23 --> RE
    P23 --> TI
    P23 --> DU
    P23 --> JR
    P1 --> CO
    P23 --> CO

    GH[("GitHub<br/>gestion-proyecto-1/flujo")] -.->|clasp push y pull| GAS
```

El detalle paso a paso de cada proceso (decisiones, excepciones y qué recibe cada interesado) está en [`flujo/diagrama.md`](../flujo/diagrama.md).

## 5. Decisiones de diseño

| # | Qué había que decidir | Opciones | Qué elegimos | Consecuencia |
|---|---|---|---|---|
| **D1** | Con qué plataforma construir | Apps Script, Power Automate, Make, n8n Cloud, Zapier | **Apps Script** (matriz del punto 2) | Cabe en el presupuesto con margen y el código vive en GitHub. A cambio, hay que programar: no hay editor visual de arrastrar y soltar, y el cliente depende de alguien que sepa JavaScript para cambios grandes |
| **D2** | Dónde guardar los datos | Google Sheets, Firestore, Airtable | **Google Sheets**, una pestaña por tabla | La contadora y el jefe de reparto pueden ver y corregir datos sin otra herramienta (por ejemplo, la tabla colonia → ruta). A cambio, Sheets se vuelve lento con cientos de miles de filas: con 3,120 pedidos al mes alcanza para varios años, pero hay que archivar `Pedidos` y `Bitacora` cada año |
| **D3** | Cómo evitar registrar algo dos veces | Revisar por contenido, revisar por clave de origen, no revisar | **Clave de origen** en cada registro: folio del CSV, ID del mensaje de Gmail o ID de la respuesta del formulario (`clave_origen`). Si ya existe, va a `Excepciones` como "Duplicado" | Se cumple lo que pide la contadora ("nada se registra dos veces") y se puede volver a correr un proceso sin miedo. A cambio, si un cliente manda dos correos distintos con el mismo pedido, sí se registran los dos: esos casos los revisa la contadora en las excepciones |
| **D4** | Cómo hacer la prueba de aceptación si se hace fuera del horario real (las rutas salen a las 19:00 y la prueba es a las 7:00 a.m.) | Esperar al horario real, cambiar las horas en el código, simular la fecha | **Modo PRUEBA** en la hoja `Config`: con `MODO = PRUEBA` y `FECHA_OPERACION = aaaa-mm-dd`, el flujo usa esa fecha como "hoy" para calcular entregas y vencimientos. Los disparadores siguen activos y nadie toca el código | La prueba se puede hacer a cualquier hora sin que alguien intervenga. Riesgo: si alguien olvida regresar a `MODO = NORMAL`, las fechas salen mal. Por eso, en modo prueba la `Bitacora` marca cada ejecución con `[PRUEBA aaaa-mm-dd]` |
| **D5** | Dónde guardar los IDs de la hoja, el formulario y la carpeta | En el código, en la hoja `Config`, en `PropertiesService` | **`PropertiesService`**, escritos por `instalar()` | El código que está en GitHub no tiene IDs ni claves, y se puede instalar en otra cuenta sin editarlo. Las reglas que el cliente sí debe poder cambiar (hora de corte, días de crédito, correos de los interesados) están en la hoja `Config` |
| **D6** | Cómo registran los repartidores los garrafones devueltos | Bot de Telegram o WhatsApp, formulario, archivo CSV de cierre | **CSV de cierre** (`cierre_aaaa-mm-dd.csv`) que el jefe de reparto sube a `/Entrada`. El ciclo de 10 min lo procesa en cuanto llega, y a las 21:00 se revisa que no falte ninguno | Se cumple la regla del proyecto de que no sea un bot ni un chat, y el dato es una entrada más del proceso, como los pedidos. A cambio, si el archivo no llega, el saldo de envases de ese día no se actualiza: la `Bitacora` lo registra y el reporte del jefe de reparto lo avisa |
| **D7** | Cómo recorrer la cadena completa en la prueba de aceptación (lunes 7:00 a.m., 15 min) si las rutas salen a las 19:00 y el cierre se procesa a las 21:00 | Solo por horario, disparador de 1 minuto todo el día, encadenar por llegada de datos | **Encadenar por llegada de datos**: el ciclo de 10 min procesa en orden catálogos → pedidos → rutas (en `MODO=PRUEBA`) → cierres → pagos → crédito → estados de cuenta y reportes (en `MODO=PRUEBA`). Los horarios de las 19:00 y las 21:00 siguen para la operación normal: envían las rutas y avisan si faltó el cierre | Si el docente sube todos sus archivos juntos, un solo ciclo llega hasta el saldo de envases. A cambio, en modo prueba las rutas salen cada vez que llegan pedidos nuevos (cada repartidor puede recibir más de un correo el mismo día). Nace del riesgo R01 de `5-riesgos.md` |
