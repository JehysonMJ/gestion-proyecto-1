# Formatos de entrada del flujo

Todo lo que entra al flujo llega por **tres caminos**: el formulario, un correo o un archivo CSV en la carpeta de Drive `Purificadora - Flujo/Entrada`. El ciclo de 10 minutos revisa la carpeta y el correo, procesa cada archivo **una sola vez** y lo mueve a `/Procesados`. Lo que no cuadra va a la hoja `Excepciones` con el motivo.

**Reglas para todos los CSV**
- Primera fila con los encabezados. No importan mayúsculas, acentos ni el orden de las columnas.
- Separador `,` o `;`. Se aceptan los dos, y también los archivos guardados con "CSV UTF-8" o con "CSV (delimitado por comas)" de Excel en Windows.
- Fechas en formato `aaaa-mm-dd`.
- Las columnas que no están en esta lista se ignoran (por ejemplo, `observacion_del_caso`).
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

Regla: `prestados_nuevo = prestados_anterior + entregados − devueltos`. El pedido del día de ese cliente queda `ENTREGADO` (o `NO_ENTREGADO` si `entregados = 0`).
Van a excepciones sin cambiar ningún saldo: cliente inexistente, cantidades que no son enteros, fila sin movimiento, más entregados que los del pedido, entrega sin pedido, cliente repetido en el mismo cierre y devoluciones que dejarían el saldo en negativo.

## 4. Pagos (Proceso 3, se publica con la Entrega)

**Archivo:** `pagos*.csv` con `id_pago, fecha, id_cliente, referencia, monto` y, si se conoce, `folio`.

## 5. Modo prueba

En la hoja `Config`: `MODO = PRUEBA` y `FECHA_OPERACION = aaaa-mm-dd`. El flujo usa esa fecha como "hoy", las rutas salen en cuanto se registran los pedidos y la `Bitacora` marca cada ejecución con `[PRUEBA fecha]`. Al terminar, se regresa a `MODO = NORMAL`.

**Para recorrer la cadena completa en una sola pasada**, se suben juntos a `/Entrada` los catálogos, `pedidos*.csv` y `cierre_<fecha de entrega>.csv`. El ciclo los procesa en ese orden: catálogos → pedidos → rutas → cierre.
