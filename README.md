![Garza Consultores para Agua Clara del Norte](identidad/banner.png)

# gestion-proyecto-1 · Purificadora de agua

**Consultora:** Garza Consultores en Automatización\
**Cliente:** Purificadora Agua Clara del Norte (ficticia), con reparto a domicilio y a tiendas\
**Responsable:** Jehyson Martinez Jimenez (proyecto individual)\
**Video (3 min):** [ver los 3 procesos corriendo solos](https://drive.google.com/file/d/1g_sYkfxUSaaIWnk1rQK-V19WnbRA8SkR/view?usp=sharing) · **Tablero:** [GitHub Projects](https://github.com/users/JehysonMJ/projects/6)

## ¿Qué es?

Es la automatización de tres procesos de una purificadora que reparte garrafones a hogares y a tiendas. Antes todo se hacía a mano: los pedidos se anotaban, las rutas se armaban en papel, nadie llevaba la cuenta de los garrafones prestados y las tiendas con pagos vencidos seguían pidiendo a crédito.

Ahora los tres procesos **corren solos en la nube** (Google Apps Script con Google Sheets, Gmail, Forms y Drive). Nadie tiene que presionar nada para que avancen: con la computadora apagada, los pedidos se registran, las rutas salen, los saldos se actualizan y la cobranza se concilia. Cuesta $245.96 al mes en producción ($0 con una cuenta gratuita de Gmail), dentro del tope de $500.

## ¿Cómo funciona?

Los tres procesos están **encadenados**: lo que sale de uno es lo que usa el siguiente.

```mermaid
flowchart LR
    E([Formulario · correo · CSV]) --> P1["1 · Pedidos"]
    P1 -->|pedidos del día siguiente| P2["2 · Rutas y envases"]
    P2 -->|garrafones prestados| P3["3 · Cobranza"]
    P3 -->|crédito suspendido o activo| P1
```

1. **Pedidos.** Cada pedido que llega por formulario, por correo o en un archivo CSV se registra solo. El flujo identifica al cliente y su dirección (un cliente puede tener varias), asigna la ruta según la colonia y revisa el crédito. Si una tienda tiene un pago vencido **o** debe garrafones, su pedido pasa a pago contra entrega. Lo que no cuadra (cliente inexistente, colonia sin ruta, pedido repetido) va a una hoja de excepciones con el motivo.
2. **Rutas y envases.** A las 19:00 cada repartidor recibe por correo su ruta del día siguiente, con clientes, direcciones, teléfonos, garrafones y a quién cobrar. El jefe de reparto recibe un resumen. Al cerrar el día llega el archivo de cierre y se actualiza cuántos garrafones tiene prestados cada cliente.
3. **Cobranza.** Cada pago se concilia contra su factura, por folio o por monto. El crédito de una tienda se suspende solo si tiene un pago vencido o debe envases, y se reactiva solo cuando se pone al corriente. Cada lunes las tiendas reciben su estado de cuenta; cada mañana el dueño recibe su cartera vencida y los garrafones prestados, y la contadora, la conciliación y las excepciones.

**Qué lo pone en marcha:** 6 disparadores de Google. El del formulario actúa al instante; un ciclo cada 10 minutos lee correos y archivos nuevos y recorre la cadena; y hay horarios fijos para las rutas (19:00), el cierre (21:00), la cobranza (07:00) y el estado de cuenta (lunes 08:00). Todo queda registrado en la hoja `Bitacora`.

## ¿Cómo se usa?

- **Instalar:** se copia el código de [`flujo/apps-script/`](flujo/apps-script/) a un proyecto de Apps Script y se ejecuta `instalar()` una vez. Crea la hoja, el formulario, las carpetas y los disparadores ([`flujo/DESPLIEGUE.md`](flujo/DESPLIEGUE.md)).
- **Mandar datos:** por el formulario, por un correo con la palabra "pedido" en el asunto o subiendo archivos CSV a la carpeta `Entrada` de Drive ([`flujo/FORMATOS.md`](flujo/FORMATOS.md)).
- **Probarlo con otra fecha:** en la hoja `Config` se pone `MODO = PRUEBA` y la fecha que se quiere simular, y se suben todos los archivos juntos. Un solo ciclo recorre la cadena completa.

## Estructura del repositorio

| Carpeta | Qué contiene |
|---|---|
| [`documentos/`](documentos/) | Las 8 misiones del proyecto (lista abajo) |
| [`flujo/`](flujo/) | El producto: diagrama, código de Apps Script, formatos de entrada, datos de prueba, 103 pruebas automáticas e historial de versiones |
| [`comercial/`](comercial/) | Carta de presentación, propuesta y contrato con el cliente |
| [`herramientas/`](herramientas/) | Scripts que calculan el PERT, el valor ganado y el retorno de inversión |
| [`identidad/`](identidad/) | Logotipos de la consultora y del cliente |

| Misión | Documento |
|---|---|
| 1. Acta e interesados | [documentos/1-acta.md](documentos/1-acta.md) |
| 2. Alcance | [documentos/2-alcance.md](documentos/2-alcance.md) |
| 3. Cronograma y costos | [documentos/3-cronograma.md](documentos/3-cronograma.md) |
| 4. Herramientas y arquitectura | [documentos/4-herramientas.md](documentos/4-herramientas.md) |
| 5. Riesgos | [documentos/5-riesgos.md](documentos/5-riesgos.md) |
| 6. Control y cambios | [documentos/6-control.md](documentos/6-control.md) |
| 7. Producto | [documentos/7-producto.md](documentos/7-producto.md) |
| 8. Calidad y cierre | [documentos/8-cierre.md](documentos/8-cierre.md) |

**Estado:** flujo v1.0 corriendo en la nube; entrega el **lunes 14 de diciembre de 2026** (el cliente la movió del lunes 7 y la aceptará revisando este repositorio); 17 de 18 requisitos pasan completos (ver [`8-cierre.md`](documentos/8-cierre.md)).
