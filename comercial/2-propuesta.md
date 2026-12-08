<p align="center"><img src="../identidad/banner.png" width="720" alt="Garza Consultores para Agua Clara del Norte"></p>  

# Propuesta técnica y económica  

| | |  
|---|---|  
| **Folio** | GCA-2026-001 |  
| **Para** | Purificadora Agua Clara del Norte, S.A. de C.V. · Sr. Mauricio Villarreal Treviño, Director General |  
| **De** | Garza Consultores en Automatización · Jehyson Martinez Jimenez, Líder de proyecto |  
| **Fecha** | 26 de noviembre de 2026 |  
| **Vigencia** | 15 días naturales |  

## 1. Lo que entendimos  

La purificadora reparte garrafones a hogares y a tiendas. Hoy los pedidos se registran a mano, las rutas se arman en papel, nadie lleva el saldo de garrafones prestados y las tiendas a crédito pueden seguir pidiendo aunque tengan pagos vencidos o deban envases.  

Tres personas tienen que quedar conformes, y no quieren lo mismo:  

| Interesado | Lo que necesita |  
|---|---|  
| Dueño | Bajar la cartera vencida y saber cuántos garrafones tiene prestados |  
| Jefe de reparto | Que no le cambien las rutas que sus repartidores ya conocen |  
| Contadora | Que cada cobro coincida con una factura y nada se registre dos veces |  

## 2. La solución  

Tres procesos encadenados que corren solos en la nube. Nadie tiene que presionar un botón para que avancen.  

```mermaid  
flowchart LR  
    A["Pedido por correo,<br/>formulario o archivo"] --> P1["1. Pedidos<br/>registra, valida crédito<br/>y asigna ruta por colonia"]  
    P1 --> P2["2. Rutas y envases<br/>19:00 ruta a cada repartidor<br/>cierre: saldo de garrafones"]  
    P2 --> P3["3. Cobranza<br/>concilia pagos con facturas<br/>estado de cuenta cada lunes"]  
    P3 -- "tienda con pago vencido<br/>o que debe envases" --> P1  
```  

| Proceso | Qué hace solo | Quién recibe qué |  
|---|---|---|  
| **1. Pedidos** | Registra cada pedido, identifica la dirección correcta (un cliente puede tener varias), revisa si la tienda puede pedir a crédito y lo asigna a la ruta del día siguiente según la colonia. No registra un pedido dos veces. | Contadora: lista diaria de excepciones |  
| **2. Rutas y envases** | A las 19:00 envía a cada repartidor su ruta con clientes, direcciones, garrafones y cobros contra entrega. Al cierre actualiza el saldo de garrafones de cada cliente. | Repartidores: su ruta. Jefe de reparto: resumen de rutas |  
| **3. Cobranza** | Concilia cada pago con su factura. Suspende el crédito de una tienda con un pago vencido o que debe envases, y lo reactiva cuando se pone al corriente. Cada lunes envía el estado de cuenta. | Tiendas: estado de cuenta. Dueño: cartera vencida y garrafones prestados |  

**Reglas que acordamos para resolver el conflicto entre los interesados** (detalle en [`1-acta.md`](../documentos/1-acta.md)):  
- Las rutas no se optimizan: el flujo usa la tabla colonia → ruta que define el jefe de reparto.  
- Bloqueo doble de crédito: pago vencido **o** envases adeudados.  
- Un cobro solo baja la cartera si coincide con una factura. Lo que no cuadra va a excepciones.  

**No incluye:** timbrado de CFDI, optimización de rutas, páginas web o apps para clientes, GPS, cobro con tarjeta.  

## 3. Cómo lo vamos a hacer  

Trabajamos en cuatro etapas con una revisión con usted al final de cada una. Todo el avance queda a la vista en un tablero de GitHub.  

| Etapa | Fecha límite | Qué recibe usted |  
|---|---|---|  
| 0. Inicio | Lun 30 nov 2026 | Acta del proyecto firmada y tablero de trabajo |  
| 1. Plan | Mié 2 dic 2026 | Alcance, calendario, presupuesto, herramientas y el primer disparador funcionando |  
| 2. Riesgos y control | Vie 4 dic 2026 | Proceso 1 completo, proceso 2 a la mitad, registro de riesgos y avance medido |  
| 3. Entrega y aceptación | Lun 7 dic 2026, 7:00 a.m. | Los 3 procesos corriendo solos, prueba de aceptación con sus datos, video y documentación |  

**Prueba de aceptación:** usted nos da datos que no hemos visto, se dispara el proceso y nadie lo vuelve a tocar. Si llega solo hasta el final y el resultado es correcto, firma el acta de aceptación.  

**Cambios:** cualquier cambio que pida durante el proyecto lo respondemos por escrito con su impacto en alcance, tiempo y costo antes de tocar nada. Usted decide si se aprueba.  

## 4. Inversión  

### Construcción (pago único)  

Tarifa: **$350 MXN por hora + IVA**. La justificamos con dos referencias:  
- Un freelance en México debe cobrar al menos $276 MXN + IVA por hora para cubrir impuestos, gastos y horas no facturables ([hacecuentas.com](https://hacecuentas.com/mx/decidir/cuanto-cobrar-por-hora-freelance), revisado el 2 jul 2026; consultado el 1 dic 2026).  
- La mediana de un desarrollador de nivel medio en México contratado por proyecto es de unos USD 30 por hora, más de $500 MXN ([Lemon.io, Mexico 2026](https://lemon.io/rate-calculator/mexico/), actualizado en agosto de 2026; consultado el 1 dic 2026).  

Nos colocamos por encima del mínimo para que el negocio sea sostenible y por debajo del mercado medio porque es un cliente pequeño con un alcance acotado.  

| Bloque de trabajo | Horas | Importe |  
|---|---:|---:|  
| Gestión del proyecto (acta, alcance, calendario, riesgos, control y cierre) | 26 | $9,100 |  
| Datos y plataforma (modelo de datos, instalador y disparadores) | 8 | $2,800 |  
| Proceso 1: Pedidos | 16 | $5,600 |  
| Proceso 2: Rutas y envases | 8 | $2,800 |  
| Proceso 3: Cobranza | 14 | $4,900 |  
| Reportes a los interesados y modo de prueba | 6 | $2,100 |  
| Pruebas, video y documentación | 10 | $3,500 |  
| **Subtotal** | **88** | **$30,800** |  
| IVA 16 % | | $4,928 |  
| **Total** | | **$35,728** |  

Las horas salen de la estructura de desglose del trabajo ([`2-alcance.md`](../documentos/2-alcance.md)). La estimación detallada con PERT estará en `3-cronograma.md`. El precio de esta propuesta es **fijo**: si nos tardamos más, es nuestro costo. Solo cambia si usted aprueba una solicitud de cambio.  

### Forma de pago  

| Pago | Cuándo | Subtotal | IVA | Total |  
|---|---|---:|---:|---:|  
| 30 % anticipo | Al firmar el contrato | $9,240 | $1,478.40 | $10,718.40 |  
| 40 % avance | Revisión 2: proceso 1 completo | $12,320 | $1,971.20 | $14,291.20 |  
| 30 % finiquito | Al firmar el acta de aceptación | $9,240 | $1,478.40 | $10,718.40 |  
| **Total** | | **$30,800** | **$4,928** | **$35,728** |  

### Operación mensual (la paga directamente la purificadora a cada proveedor)  

Volumen del cliente: unos 120 pedidos diarios, 6 repartidores y 40 tiendas a crédito. Eso son unos 10 correos diarios y unos 50 los lunes.  

| Servicio | Para qué | Costo | Fuente (consultada el 1 dic 2026) |  
|---|---|---:|---|  
| Google Workspace Business Starter, 1 usuario, plan flexible | Correo con dominio propio, hojas, formulario y Apps Script con cuota de 1,500 destinatarios por día | $168.00 + IVA = $194.88 / mes | [Soporte de Google Workspace](https://support.google.com/a/answer/15400543) |  
| Dominio `.com.mx` | Correo `pedidos@aguaclaradelnorte.com.mx` | $612.99 / año = $51.08 / mes | [Hostinger México](https://www.hostinger.com/mx/tld/dominio-com-mx) (precio de renovación) |  
| Google Apps Script | Motor que corre los 3 procesos | Incluido | [Cuotas de Apps Script](https://developers.google.com/apps-script/guides/services/quotas) |  
| **Total** | | **≈ $246 / mes** | **Tope del cliente: $500 / mes ✔** |  

**Opción sin costo:** el flujo también corre con una cuenta gratuita de Gmail, que es la que usaremos en la prueba de aceptación. Su límite es de 100 destinatarios por día, suficiente para el volumen actual (unos 50 los lunes), pero sin margen para crecer ni dominio propio. Recomendamos pasar a Workspace al entrar en producción.  

## 5. Garantía y soporte  
- **30 días naturales de garantía** después de la aceptación: corregimos sin costo cualquier falla de lo entregado.  
- El código, los diagramas y la documentación quedan en un repositorio de GitHub y son de la purificadora al liquidar el último pago.  
- Soporte posterior opcional: $350 MXN + IVA por hora, bajo pedido.  

## 6. Siguientes pasos  
1. Usted revisa esta propuesta y nos dice si quiere ajustar algo.  
2. Firmamos el [contrato de prestación de servicios](3-contrato.md) y se paga el anticipo.  
3. Arrancamos el lunes 30 de noviembre con la firma del acta del proyecto.  

**Aceptación de la propuesta**  

| Por la purificadora | Por la consultora |  
|---|---|  
| <br>______________________________<br>Sr. Mauricio Villarreal Treviño<br>Director General | <br>______________________________<br>Jehyson Martinez Jimenez<br>Líder de proyecto |  

---  
*Documento elaborado para un ejercicio académico. Las empresas, personas y datos son ficticios.*  
