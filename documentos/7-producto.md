# Misión 7. Producto

**Proyecto:** gestion-proyecto-1 · Purificadora Agua Clara del Norte\
**Versión:** 1.1 · 11 de diciembre de 2026 · Flujo v1.0\
**Evidencia:** carpeta [`/flujo`](../flujo/) y [video de 3 minutos](https://drive.google.com/file/d/1g_sYkfxUSaaIWnk1rQK-V19WnbRA8SkR/view?usp=sharing)

## 1. El flujo antes de construir

Antes de programar se dibujó el flujo completo en Mermaid: [`flujo/diagrama.md`](../flujo/diagrama.md). Muestra los disparadores, los pasos, las decisiones, dónde pasan los datos de un proceso al siguiente y qué recibe cada interesado. En resumen:

```mermaid
flowchart LR
    E1([Formulario]) --> P1
    E2([Correo con 'pedido']) --> P1
    E3([CSV en /Entrada]) --> P1
    P1["1 · Pedidos<br/>registra, valida crédito,<br/>asigna ruta por colonia"] -->|pedidos del día siguiente| P2
    P2["2 · Rutas y envases<br/>ruta a cada repartidor,<br/>cierre y saldo de garrafones"] -->|saldo de envases| P3
    P3["3 · Cobranza<br/>concilia pagos, suspende<br/>o reactiva crédito"] -->|crédito y envases adeudados| P1
    P2 --> R1[/Repartidores: su ruta<br/>Jefe de reparto: resumen/]
    P3 --> R2[/Tiendas: estado de cuenta<br/>Dueño: cartera y garrafones<br/>Contadora: conciliación y excepciones/]
```

La salida de cada proceso es la entrada del siguiente: los pedidos asignados son las paradas de la ruta; el cierre de la ruta actualiza los garrafones prestados; y la cobranza, con esos garrafones y las facturas vencidas, decide si el siguiente pedido de una tienda es a crédito o contra entrega.

## 2. Construido con lo elegido en la Misión 4

Se construyó en **Google Apps Script** (runtime V8) con Google Sheets, Gmail, Forms y Drive, como se decidió en [`4-herramientas.md`](4-herramientas.md). Corre en los servidores de Google con **6 disparadores**, sin que nadie presione nada:

| Disparador | Cuándo | Qué hace |
|---|---|---|
| `alRecibirFormulario` | Al enviar el formulario | Registra el pedido al instante (Proceso 1) |
| `cicloEntradas` | Cada 10 minutos | Lee correos y archivos nuevos y encadena los 3 procesos: pedidos → rutas → cierre → pagos → crédito |
| `enviarRutas` | 19:00 (respaldo) | Ruta a cada repartidor si el ciclo no la envió (Proceso 2) |
| `cierreDelDia` | 21:00 | Avisa si un pedido del día quedó sin cierre (Proceso 2) |
| `cobranzaDiaria` | 07:00 | Vencimientos del día y reportes al dueño y a la contadora (Proceso 3) |
| `estadosDeCuenta` | Lunes 08:00 (respaldo) | Estado de cuenta a cada tienda a crédito si el ciclo no lo envió (Proceso 3) |

**El código está en [`flujo/apps-script/`](../flujo/apps-script/)** y es el mismo que corre en la nube. Cada cambio se copió a Apps Script y se subió con un commit; el historial está en [`flujo/versiones.md`](../flujo/versiones.md):

| Versión | Fecha | Qué se agregó o corrigió |
|---|---|---|
| 0.1–0.3 | 30 nov – 1 dic | Proceso 1 completo (formulario, correo y CSV), instalador y modo prueba |
| 0.4 | 1 dic | Correcciones antes de subir a la nube: permisos, zona horaria, horas que Sheets convertía en fechas, CSV de Excel |
| 0.5 | 2 dic | Proceso 2: rutas de las 19:00 y cierre con saldo de garrafones |
| 0.6 | 2 dic | Proceso 3: conciliación, crédito, estados de cuenta y reportes |
| 0.7 | 3 dic | SC-01 aprobada: rutas y estados de cuenta enviados desde el ciclo de 10 min |
| 0.8 | 3 dic | El modo prueba también simula la hora (lo encontró el ensayo de aceptación) |
| 0.9 | 8 dic | El modo prueba ya no marca los estados de cuenta del lunes como enviados |
| 1.0 | 11 dic | Acepta otros nombres de columna, el reinicio conserva la `Bitacora` y el modo prueba envía reportes tras el cierre |

Cómo instalarlo en otra cuenta: [`flujo/DESPLIEGUE.md`](../flujo/DESPLIEGUE.md). Formato de cada entrada: [`flujo/FORMATOS.md`](../flujo/FORMATOS.md).

## 3. Pruebas con los datos del caso

Se probó **en la nube** con los datos del caso, incluidos los que traen errores y los que activan las restricciones. El detalle por requisito está en [`8-cierre.md`](8-cierre.md).

| Datos | Qué se probó | Resultado en la nube |
|---|---|---|
| Formulario `T002 / Sucursal Contry / 12` | Disparo instantáneo, cliente con varias direcciones | 1 dic 08:27: ruta R3, a crédito, en segundos |
| `pedidos_prueba.csv` (12 pedidos) | 7 válidos y 5 con error: varias direcciones sin indicar cuál, colonia sin ruta, cliente inexistente, cantidad inválida y folio repetido | 2 dic 07:29: 7 asignados; los 5 a `Excepciones` con su motivo |
| Correo "Pedido de garrafones" | Pedido escrito en texto libre | 2 dic 07:29: registrado en ruta R2 y etiquetado `pedidos/procesado` |
| **Restricción: envases retornables** | T003 debía 6 garrafones sobre su límite; en el ensayo, T102 debía 3 | 2 dic: el pedido de T003 pasó a contra entrega. 3 dic (ensayo): T102 devolvió sus envases en el cierre y su crédito pasó solo de SUSPENDIDO a ACTIVO |
| **Restricción: varias direcciones** | H003 con casa y oficina; H004 con dos y sin principal | "Oficina" → Obispado; sin indicar → la principal; H004 → excepción |
| Rutas de las 19:00 | 8 pedidos para el día siguiente | 2 dic 19:02: 6 rutas, con la laptop apagada |
| `cierre_2026-12-03.csv` (12 filas) | 7 válidas y 5 con error | 2 dic 19:29: saldos correctos; 5 excepciones |
| `pagos_2026-12-03.csv` (11 pagos) | 3 que cuadran y 8 que no | 3 dic 08:09: 3 aplicados por $5,900; 8 excepciones; T001 reactivada |
| Ensayo de aceptación (datos nuevos estilo Excel) | Cadena completa en modo prueba | 3 dic 22:19: **42 segundos** de catálogos a reportes, sin tocar nada |

Además, 103 pruebas automáticas corren fuera de Google ([`flujo/pruebas/`](../flujo/pruebas/)) y pasan todas.

## 4. Video

[**Ver el video (3 min)**](https://drive.google.com/file/d/1g_sYkfxUSaaIWnk1rQK-V19WnbRA8SkR/view?usp=sharing). Muestra:
- Los 6 disparadores.
- Un pedido enviado por formulario que aparece solo en la hoja.
- La cadena completa en la `Bitacora`.
- Lo que recibe cada interesado: la ruta del repartidor, el estado de cuenta de la tienda y los reportes del dueño y de la contadora.
