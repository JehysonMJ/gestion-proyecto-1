# Misión 1. Acta de constitución e interesados

**Proyecto:** Automatización de pedidos, rutas/envases y cobranza\
**Cliente:** Purificadora Agua Clara del Norte, S.A. de C.V. (empresa ficticia)\
**Consultora:** Garza Consultores en Automatización\
**Líder y control del proyecto:** Jehyson Martinez Jimenez (proyecto individual: la misma persona lleva los dos roles)\
**Fecha del acta:** 30 de noviembre de 2026\
**Versión:** 1.0

---

## 1. Acta de constitución

### Propósito
La purificadora registra pedidos a mano, arma las rutas en papel, no sabe cuántos garrafones tiene prestados y cobra a las tiendas sin un control que avise cuando un pago se vence. El proyecto automatiza tres procesos encadenados (**pedidos → rutas y envases → cobranza**) para que corran solos en la nube, sin que nadie tenga que intervenir.

### Objetivos medibles

| # | Objetivo | Meta | Cómo se mide |
|---|---|---|---|
| O1 | Registrar y asignar pedidos sin intervención | El 100 % de los pedidos que llegan antes de las 18:30 queda registrado y asignado a la ruta del día siguiente | Pedidos de prueba contra pedidos registrados |
| O2 | No registrar pedidos dos veces | 0 pedidos duplicados | Conteo de IDs repetidos en la hoja de pedidos |
| O3 | Entregar las rutas a tiempo | El 100 % de los repartidores con pedidos recibe su ruta a las 19:00 (± 10 min) | Hora de envío en el registro del flujo |
| O4 | Conocer los garrafones prestados | Saldo de garrafones por cliente actualizado todos los días al cierre | Saldo calculado contra entregados − devueltos |
| O5 | Enviar los estados de cuenta | El 100 % de las tiendas a crédito recibe su estado de cuenta cada lunes | Registro de envíos |
| O6 | Suspender el crédito a tiempo | Una tienda con pago vencido o con envases adeudados queda en pago contra entrega en menos de 24 h | Fecha de vencimiento contra fecha de suspensión |
| O7 | Conciliar los cobros con las facturas | El 100 % de los cobros aplicados tiene una factura asociada, sin pagos aplicados dos veces | Reporte de conciliación |
| O8 | Respetar el presupuesto | Costo de operación ≤ $500 MXN al mes | Facturas o planes de los servicios usados |

### Alcance general (lo que sí entra)
1. **Pedidos:** recibir pedidos por correo y por formulario, identificar al cliente y la dirección de entrega (un cliente puede tener varias), validar el crédito y asignar el pedido a la ruta del día siguiente según la colonia.
2. **Rutas y envases:** enviar a las 19:00 la ruta de cada repartidor. Al cierre del día, registrar los garrafones entregados y devueltos y actualizar el saldo de envases de cada cliente.
3. **Cobranza:** controlar el crédito a 15 días de las tiendas, enviar el estado de cuenta semanal, conciliar los pagos con las facturas y suspender el crédito cuando hay un pago vencido o envases adeudados. El siguiente pedido de esa tienda pasa a pago contra entrega.
4. **Reportes:** un reporte para cada interesado (dueño, jefe de reparto y contadora).

### Lo que queda fuera
- Timbrar CFDI. Las facturas las emite la contadora con su sistema actual; el flujo solo usa el folio.
- Optimizar o rediseñar las rutas. Se respetan las rutas actuales (ver la resolución del conflicto).
- Páginas web, apps o portales para clientes (lo prohíbe el proyecto).
- Rastreo GPS de repartidores.
- Cobro con tarjeta o pasarelas de pago.
- Conectar cuentas reales de clientes, bancos o empleados. Todos los datos son inventados.

### Supuestos
- El docente entrega los datos de prueba: clientes, direcciones, colonias, rutas, pedidos, pagos y facturas.
- Volumen estimado del cliente, a validar con el docente: unos 120 pedidos al día, 6 repartidores, 6 rutas, 40 tiendas a crédito y 500 clientes de hogar.
- Cada colonia pertenece a una sola ruta, y el jefe de reparto define esa relación.
- Los repartidores reportan al cierre del día los garrafones entregados y devueltos. Ese registro es un dato de entrada del proceso, no un paso manual que dispare el flujo.
- La contadora registra el folio y el monto de cada factura emitida, y los pagos llegan como notificación o archivo bancario simulado.
- Una tienda a crédito tiene 15 días naturales para pagar a partir de la fecha de su factura.

### Presupuesto
- **Operación:** hasta **$500 MXN al mes** en servicios en la nube. El cálculo con fuentes está en `3-cronograma.md` y `4-herramientas.md`.
- **Construcción:** horas estimadas × tarifa justificada (ver `3-cronograma.md`).

### Hitos y fecha límite

| Hito | Fecha límite |
|---|---|
| Revisión 0: inicio | Lunes 30 de noviembre de 2026 |
| Revisión 1: plan y primer disparador en la nube | Miércoles 2 de diciembre de 2026 |
| Revisión 2: riesgos, control y solicitud de cambio | Viernes 4 de diciembre de 2026 |
| **Entrega y aceptación** | **Lunes 7 de diciembre de 2026, 7:00 a.m.** |

> **Fechas reales** (los cambios se registran en [`6-control.md`](6-control.md), el acta no se reescribe): el cliente adelantó la Revisión 2 al **jueves 3 de diciembre** y movió la entrega y aceptación al **lunes 14 de diciembre de 2026** (SC-02). Después decidió no entregar datos propios: la aceptación será revisando el repositorio (SC-03).

### Criterio de éxito
En la prueba de aceptación, el cliente (docente) entrega datos que no se han visto, se dispara el proceso y nadie lo vuelve a tocar. Los tres procesos corren en la nube de principio a fin, cumplen las dos restricciones (envases retornables con bloqueo de crédito y varias direcciones por cliente) y producen el resultado correcto. Con eso el cliente firma el acta de aceptación.

---

## 2. Análisis de interesados

### Matriz de poder e interés

```mermaid
quadrantChart
    title Matriz de poder e interés
    x-axis Interés bajo --> Interés alto
    y-axis Poder bajo --> Poder alto
    quadrant-1 Gestionar de cerca
    quadrant-2 Mantener satisfecho
    quadrant-3 Monitorear
    quadrant-4 Mantener informado
    Dueño: [0.9, 0.92]
    Contadora: [0.82, 0.62]
    Jefe de reparto: [0.75, 0.4]
```

| Interesado | Poder (alto/bajo) | Interés (alto/bajo) | Qué quiere | Qué cede | Estrategia |
|---|---|---|---|---|---|
| **Dueño** | Alto: paga el proyecto y firma la aceptación | Alto | Bajar la cartera vencida y saber cuántos garrafones tiene prestados | Renuncia a reacomodar las rutas para ahorrar combustible, y acepta que la cartera solo baje con pagos conciliados por la contadora, no con lo que diga el repartidor | **Gestionar de cerca:** revisión en cada hito y reporte semanal de cartera y envases |
| **Jefe de reparto** | Bajo: no decide el presupuesto, pero sin él las rutas no salen | Alto | Que no le cambien las rutas que sus repartidores ya conocen | Sus repartidores cobran contra entrega a las tiendas suspendidas, y él registra todos los días los envases devueltos | **Mantener informado e involucrado:** él define el catálogo colonia → ruta y valida el formato de la ruta de las 19:00 |
| **Contadora** | Alto: puede frenar el cierre si los números no cuadran | Alto | Que cada cobro coincida con una factura y nada se registre dos veces | Acepta que la conciliación sea automática por folio y monto, y solo revisa a mano las excepciones. No exige timbrado dentro del flujo | **Gestionar de cerca:** ella valida las reglas de conciliación y recibe a diario la lista de excepciones |

---

## 3. Resolución del conflicto

### Los choques

1. **Dueño contra jefe de reparto.** Al dueño le conviene que el sistema reparta los pedidos con libertad para ahorrar. El jefe no quiere que le muevan las rutas. Además, para bajar la cartera hay que cobrar contra entrega a las tiendas morosas, y eso es trabajo extra para los repartidores.
2. **Dueño contra contadora.** El dueño quiere ver bajar la cartera en cuanto se cobra. La contadora no quiere aplicar un cobro sin una factura que lo respalde, porque se arriesga a duplicados.
3. **Contadora contra jefe de reparto.** Los cobros contra entrega los recibe el repartidor en efectivo. Si no se ligan a la factura, la contadora no puede conciliarlos.

### La decisión

| Regla | Cómo resuelve el choque |
|---|---|
| **R1. Las rutas no se optimizan.** El flujo asigna cada pedido según una tabla fija colonia → ruta que solo el jefe de reparto puede editar. Si un cliente tiene varias direcciones, el pedido va a la ruta de la colonia de la dirección elegida. | El jefe conserva sus rutas. El dueño cede el posible ahorro de reacomodarlas. |
| **R2. Bloqueo doble de crédito.** Una tienda pasa a pago contra entrega si tiene al menos un pago vencido **o** si debe envases. El crédito se reactiva solo cuando la contadora concilia el pago y el adeudo de envases queda en cero. "Deber envases" significa tener más garrafones prestados que el límite en comodato de la tienda. | El dueño baja la cartera y recupera garrafones. El jefe cede: sus repartidores cobran en la entrega. |
| **R3. Un cobro solo se aplica si cuadra con una factura**, por folio o por referencia y monto. Lo que no cuadra, o lo que ya se aplicó, se va a una lista de excepciones y no toca la cartera. | La contadora tiene cero duplicados. El dueño cede: la cartera puede verse un poco más alta hasta que se concilien las excepciones. |
| **R4. Los cobros contra entrega llevan el folio del pedido** en la ruta impresa. El repartidor lo reporta al cierre y se concilia igual que cualquier otro pago. | El efectivo del repartidor también queda ligado a una factura. |

### Lo que cede cada uno (sin esconderlo)
- **Dueño:** el ahorro por optimizar rutas, y ver la cartera "en tiempo real".
- **Jefe de reparto:** que sus repartidores cobren efectivo a las tiendas suspendidas y que él registre a diario los envases devueltos.
- **Contadora:** la revisión a mano de cada cobro. Solo revisa excepciones, y acepta que el flujo no timbra facturas.

**Firma de conformidad (simulada):** Dueño ______ · Jefe de reparto ______ · Contadora ______ · Líder del proyecto ______
