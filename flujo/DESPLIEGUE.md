# Cómo poner el flujo en la nube (≈ 15 minutos, una sola vez)

Todo corre en los servidores de Google con una cuenta gratuita de Gmail. Después de instalar, puedes cerrar la computadora.

> Usa una cuenta de Gmail **nueva y exclusiva para el proyecto** (por ejemplo `purificadora.garza@gmail.com`). Todos los avisos de prueba llegan a esa bandeja con alias del tipo `cuenta+rep1@gmail.com`, `cuenta+dueno@gmail.com`, etc.

## Opción A: copiar y pegar (sin instalar nada)

1. Entra a <https://script.google.com> con la cuenta del proyecto y elige **Nuevo proyecto**. Nómbralo `gestion-proyecto-1`.
2. En **Configuración del proyecto** (engrane), activa **Mostrar el archivo de manifiesto "appsscript.json"**.
3. Copia el contenido de cada archivo de `flujo/apps-script/` en un archivo del mismo nombre en el editor (botón **+ → Secuencia de comandos**):
   `appsscript.json`, `Config.gs`, `Logica.gs`, `LogicaRutas.gs`, `LogicaCobranza.gs`, `Datos.gs`, `Muestra.gs`, `Pedidos.gs`, `Procesos2y3.gs`, `Instalar.gs`.\
   Borra el `Código.gs` vacío que viene por omisión.
4. Selecciona la función **`instalar`** en la barra superior y presiona **Ejecutar**.
5. Google pedirá permisos: **Revisar permisos → tu cuenta → Configuración avanzada → Ir a gestion-proyecto-1 (no seguro) → Permitir**. (Sale "no seguro" porque el script es tuyo y no está publicado; es normal.)
6. Abre **Registro de ejecución**: ahí aparecen las ligas de la hoja, del formulario y de la carpeta `/Entrada`.

## Opción B: con clasp (para mantener el repositorio sincronizado)

```bash
npm install -g @google/clasp@3.4.1
clasp login
# Activa la API en https://script.google.com/home/usersettings
cd flujo/apps-script
clasp create --type standalone --title "gestion-proyecto-1" --rootDir .
clasp push
clasp open-script   # y ejecuta instalar() como en los pasos 4-6
```

Cada cambio: editar aquí → `clasp push` → commit. (`.clasp.json` trae el ID del script; no es secreto, pero no lo necesitas en el repo.)

## Qué deja creado `instalar()`

| Pieza | Para qué |
|---|---|
| Carpeta **Purificadora - Flujo** en Drive con `/Entrada`, `/Procesados`, `/Reportes` | Aquí se suben los CSV del docente |
| Hoja **Purificadora - Base de datos** con 12 pestañas | Base de datos del flujo |
| Formulario **Pedido de garrafones** | Canal de pedidos 1 |
| Etiqueta de Gmail `pedidos/procesado` | Marca correos ya leídos |
| 6 disparadores | Formulario (instantáneo), entradas cada 10 min, 19:00, 21:00, 07:00 y lunes 08:00 |

Puedes revisarlos en el editor, en el ícono de reloj (**Activadores**).

## Demostración de la Revisión 1 (disparador del Proceso 1 en la nube)

1. Abre el formulario y envía: Número de cliente `T002`, Dirección `Sucursal Contry`, Garrafones `12`.
2. En unos segundos aparece en la hoja `Pedidos`: ruta **R3**, forma de pago **CREDITO**, entrega **mañana**.
3. Envía otro con cliente `T001` → sale **CONTRA_ENTREGA** (tiene la factura F-1001 vencida).
4. Envía un correo a la cuenta del proyecto con asunto `Pedido` y cuerpo:
   ```
   Cliente: H003
   Dirección: Oficina
   Garrafones: 3
   ```
   A más tardar en 10 minutos aparece con ruta **R1**.
5. Sube `flujo/datos-prueba/pedidos_prueba.csv` a `/Entrada`. En 10 minutos o menos: 7 pedidos asignados, 4 excepciones (dirección ambigua, colonia sin ruta, cliente inexistente, cantidad inválida) y 1 duplicado. El archivo se mueve solo a `/Procesados`.
6. La hoja `Bitacora` muestra cada ejecución con su resumen.

Para repetir la demostración desde cero, ejecuta `reiniciarMovimientos()`: borra pedidos, pagos y excepciones, recarga los catálogos de muestra y conserva la `Bitacora` (desde la v1.0).

## Prueba de aceptación con datos del docente

> En la entrega del 14 de diciembre el cliente decidió no hacer esta prueba y revisar el repositorio (SC-03 en `documentos/6-control.md`). Los pasos se quedan para cuando la purificadora cargue sus propios datos.

Sube a `/Entrada` sus catálogos con los mismos nombres (`clientes.csv`, `direcciones.csv`, `colonias_rutas.csv`, `rutas.csv`, `repartidores.csv`, `facturas.csv`, `saldo_envases.csv`) y sus pedidos (`pedidos_*.csv`). Los catálogos se cargan primero y luego los pedidos. Nadie vuelve a tocar nada.

Para la prueba de aceptación, en la hoja `Config` pon `MODO = PRUEBA`, `FECHA_OPERACION = aaaa-mm-dd` y `HORA_OPERACION = 09:00`, y sube todos los archivos juntos a `/Entrada`: un ciclo de 10 minutos recorre la cadena completa (decisiones D4 y D7 en `4-herramientas.md`; ensayo en `datos-prueba/ensayo-aceptacion/`). Al terminar, regresa a `MODO = NORMAL`.

**Lista para el día de la prueba**

1. **Antes de que llegue el docente:** en el editor de Apps Script ejecuta `reiniciarMovimientos()`. Así un folio o un `id_pago` que ya se usó en un ensayo no sale como "Duplicado" con los datos del docente. La `Bitacora` no se borra: es la evidencia de todas las pruebas.
2. Revisa que `/Entrada` esté vacía.
3. En `Config`: `MODO = PRUEBA`, `FECHA_OPERACION` = la fecha que diga el docente (o la de sus pedidos), `HORA_OPERACION = 09:00`.
4. Sube **todos** sus archivos juntos a `/Entrada` y no toques nada. A más tardar en 10 minutos la `Bitacora` muestra la cadena; si trae cierre o pagos, también salen estados de cuenta y reportes.
5. Si sus columnas tienen otros nombres (`Cliente`, `Cantidad`, `Importe`, `Concepto`…), el flujo los reconoce (lista en `FORMATOS.md`). Si una columna no se reconoce, el lote va a `Excepciones` con el motivo y no se pierde nada.
6. Al terminar: `MODO = NORMAL` y se llena el acta de aceptación de `documentos/8-cierre.md`.
