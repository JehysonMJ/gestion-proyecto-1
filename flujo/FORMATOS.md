# Formatos de entrada del flujo

Todo lo que entra al flujo llega por **tres caminos**: el formulario, un correo o un archivo CSV en la carpeta de Drive `Purificadora - Flujo/Entrada`. El ciclo de 10 minutos revisa la carpeta y el correo, procesa cada archivo **una sola vez** y lo mueve a `/Procesados`. Lo que no cuadra va a la hoja `Excepciones` con el motivo.

**Reglas para todos los CSV**
- Primera fila con los encabezados. No importan mayúsculas, acentos ni el orden de las columnas.
- Separador `,` o `;`. Se aceptan los dos, y también los archivos guardados con "CSV UTF-8" o con "CSV (delimitado por comas)" de Excel en Windows.
- Fechas en formato `aaaa-mm-dd`.
- Las columnas que no están en esta lista se ignoran (por ejemplo, `observacion_del_caso`).
- **Otros nombres de columna que también se aceptan** (v1.0), por si el archivo viene de otro sistema. Solo se usan si el archivo no trae ya el nombre oficial:

| Nombre oficial | También se acepta |
|---|---|
| `id_cliente` | Cliente, Clave cliente, Cve cliente, No. cliente, Núm. cliente, Número cliente, Código cliente |
| `garrafones` | Cantidad, Garrafones pedidos, Núm. garrafones, Piezas, Unidades |
| `direccion` | Domicilio, Sucursal, Dirección de entrega, Alias dirección (y `id_direccion`) |
| `folio` | Folio pedido, No. pedido, Núm. pedido, Número pedido |
| `entregados` | Garrafones entregados, Entregado, Llenos |
| `devueltos` | Garrafones devueltos, Devuelto, Vacíos, Envases devueltos |
| `id_pago` | Folio pago, No. pago, Núm. pago, Número pago |
| `monto` | Importe, Monto pagado, Cantidad pagada, Total pagado |
| `referencia` | Concepto, Descripción, Referencia bancaria |
| `fecha_vencimiento` | Vencimiento, Vence, Fecha de vencimiento |
| `prestados` | Garrafones prestados, Envases prestados, En comodato |
- Ejemplos completos en [`datos-prueba/`](datos-prueba/).

## 1. Catálogos (reemplazan su hoja completa)

| Archivo | Columnas | Notas |
|---|---|---|
| `clientes.csv` | `id_cliente, nombre, tipo, correo, telefono, credito, limite_envases, estado_credito, motivo_suspension` | `tipo` = HOGAR o TIENDA; `credito` = SI o NO; `estado_credito` = ACTIVO o SUSPENDIDO |
| `direcciones.csv` | `id_direccion, id_cliente, alias, calle, colonia, cp, principal` | Un cliente puede tener varias. `principal` = SI en la que se usa cuando el pedido no dice cuál |
| `colonias_rutas.csv` | `colonia, id_ruta` | La tabla del jefe de reparto: cada colonia a qué ruta va |
| `rutas.csv` | `id_ruta, nombre, id_repartidor` | |
| `repartidores.csv` | `id_repartidor, nombre, correo` | A ese correo llega la ruta de las 19:00 |
| `facturas.csv` | `folio, id_cliente, fecha, monto, saldo, fecha_vencimiento, estado` | Una factura con `saldo > 0` y vencida bloquea el crédito |
| `saldo_envases.csv` | `id_cliente, prestados, actualizado` | Garrafones que tiene cada cliente |

En los correos se puede escribir `{{CORREO+alias}}`: el flujo lo cambia por `tucuenta+alias@gmail.com` para que todos los avisos de prueba lleguen a la misma bandeja.

## 2. Pedidos (Proceso 1)

| Camino | Formato | Clave contra duplicados |
|---|---|---|
| **Formulario** "Pedido de garrafones" | Número de cliente, dirección (alias o ID, opcional si solo tiene una), garrafones, comentarios | ID de la respuesta |
| **Correo** con la palabra `pedido` en el asunto | Texto libre con líneas `Cliente: H002`, `Dirección: Casa`, `Garrafones: 2` y, si se quiere, `Folio: ...`. Si no dice el cliente, se busca por el correo del remitente | Folio, o el ID del mensaje |
| **Archivo** `pedidos*.csv` (por ejemplo `pedidos_lunes.csv`) | `folio, id_cliente, direccion, garrafones` | Folio, o archivo + número de fila |

Pedido recibido antes de la hora de corte (`HORA_CORTE`, 18:30) → se entrega el siguiente día de reparto; después → un día más. No hay reparto en domingo, salvo que `REPARTO_DOMINGO = SI`.

## 3. Cierre del día (Proceso 2)

**Archivo:** `cierre_aaaa-mm-dd.csv`. La fecha del nombre es el día de reparto que se cierra; si el nombre no trae fecha, se usa la de hoy.

| Columna | Obligatoria | Qué es |
|---|:---:|---|
| `id_cliente` | Sí | |
| `entregados` | Sí (vacío = 0) | Garrafones llenos que se dejaron |
| `devueltos` | Sí (vacío = 0) | Envases vacíos que se recogieron |
| `id_pedido` | No | Solo si el cliente tuvo dos pedidos el mismo día y se quiere indicar cuál |

Regla: `prestados_nuevo = prestados_anterior + entregados − devueltos`. El pedido del día de ese cliente queda `ENTREGADO` (o `NO_ENTREGADO` si `entregados = 0`).\
Van a excepciones sin cambiar ningún saldo: cliente inexistente, cantidades que no son enteros, fila sin movimiento, más entregados que los del pedido, entrega sin pedido, cliente repetido en el mismo cierre y devoluciones que dejarían el saldo en negativo.

## 4. Pagos (Proceso 3)

**Archivo:** `pagos*.csv` (por ejemplo `pagos_2026-12-04.csv`). Incluye transferencias, depósitos y el efectivo que cobran los repartidores contra entrega.

| Columna | Obligatoria | Qué es |
|---|:---:|---|
| `id_pago` | Recomendada | Identificador único del pago. Si se repite (en el mismo archivo o en otro día), es **Duplicado**. Sin él, la clave es archivo + fila |
| `fecha` | Sí | `aaaa-mm-dd` o `dd/mm/aaaa` |
| `id_cliente` | Sí | |
| `referencia` | No | Texto del banco. Si trae un folio de factura (por ejemplo "Transferencia F-1001"), se usa como folio |
| `monto` | Sí | Se aceptan `1500`, `1,500.00` y `$1500` |
| `folio` | No | Folio de la factura que se paga |

**Cómo se concilia (regla R3 del acta):**
1. **Por folio** (columna `folio` o folio en la referencia): la factura debe ser del mismo cliente, tener saldo y el pago no puede ser mayor que ese saldo. Se aceptan pagos parciales.
2. **Sin folio:** por monto exacto contra el saldo de **una sola** factura del cliente. Si cuadra con varias, va a excepciones por ambigüedad.
3. Lo que no cuadra va a `Excepciones` y no cambia ningún saldo.

Después de cada lote de pagos (y de cada cierre, y a las 07:00) se revisa el crédito de las tiendas (regla R2): **SUSPENDIDO** si tienen una factura vencida con saldo o deben envases; **ACTIVO** si ya no tienen ninguno de los dos.

## 5. Modo prueba

En la hoja `Config`: `MODO = PRUEBA`, `FECHA_OPERACION = aaaa-mm-dd` y, si se quiere, `HORA_OPERACION = HH:mm` (09:00 si se deja vacía). El flujo usa esa fecha y esa hora como "ahora", sin importar a qué hora real se haga la prueba, las rutas salen en cuanto se registran los pedidos y la `Bitacora` marca cada ejecución con `[PRUEBA fecha]`. Al terminar, se regresa a `MODO = NORMAL`.

**Para recorrer la cadena completa en una sola pasada**, se suben juntos a `/Entrada` los catálogos, `pedidos*.csv`, `cierre_<fecha de entrega>.csv` y `pagos*.csv`. El ciclo los procesa en ese orden: catálogos → pedidos → rutas → cierre → pagos → crédito → estados de cuenta y reportes. Desde la v1.0, en modo prueba los estados de cuenta y los reportes salen en cuanto llega un cierre **o** un lote de pagos.
