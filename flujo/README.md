# /flujo · Producto  

Los 3 procesos corren en **Google Apps Script** (runtime V8) con Google Sheets, Gmail, Forms y Drive. El código de esta carpeta es el mismo que está en la nube; cada cambio se registra en [`versiones.md`](versiones.md) y se sube con un commit.  

| Archivo o carpeta | Qué es |  
|---|---|  
| [`diagrama.md`](diagrama.md) | Flujo de los 3 procesos en Mermaid: disparadores, pasos, decisiones, paso de datos entre procesos y reporte de cada interesado |  
| [`apps-script/`](apps-script/) | Código del flujo (ver abajo) |  
| [`FORMATOS.md`](FORMATOS.md) | Formato de cada entrada: formulario, correo, catálogos, pedidos, cierre y pagos |  
| [`DESPLIEGUE.md`](DESPLIEGUE.md) | Cómo instalarlo en una cuenta de Google en 15 minutos |  
| [`datos-prueba/`](datos-prueba/) | Datos inventados del caso, con casos de error y casos que activan las restricciones |  
| [`datos-prueba/ensayo-aceptacion/`](datos-prueba/ensayo-aceptacion/) | Ensayo de la prueba de aceptación con datos nuevos estilo Excel, y su resultado en la nube |  
| [`pruebas/`](pruebas/) | 103 pruebas automáticas que corren con Node.js, fuera de Google |  
| [`versiones.md`](versiones.md) | Qué cambió en cada versión (v0.1 a v1.0) y por qué |  

## Código (`apps-script/`)  

| Archivo | Qué hace |  
|---|---|  
| `Config.gs` | Constantes: hojas y encabezados, valores por defecto de la hoja `Config`, zona horaria |  
| `Logica.gs` | Reglas puras del Proceso 1: CSV, fechas, dirección, ruta, crédito (regla R2) y validación del pedido |  
| `LogicaRutas.gs` | Reglas puras del Proceso 2: rutas por repartidor, correos y cierre con saldo de envases |  
| `LogicaCobranza.gs` | Reglas puras del Proceso 3: conciliación (regla R3), crédito de la cartera, estado de cuenta y reportes |  
| `Datos.gs` | Lectura y escritura en Sheets, `Bitacora`, `Excepciones` y "ahora" (con modo prueba) |  
| `Pedidos.gs` | Proceso 1 y el ciclo de 10 minutos que encadena los 3 procesos |  
| `Procesos2y3.gs` | Procesos 2 y 3: rutas, cierre, pagos, crédito, estados de cuenta y reportes |  
| `Instalar.gs` | `instalar()`: crea hoja, formulario, carpetas, etiqueta de Gmail y los 6 disparadores |  
| `Muestra.gs` | Datos de muestra que carga `instalar()` |  
| `appsscript.json` | Manifiesto: zona horaria, runtime V8 y permisos |  

Las reglas puras no usan servicios de Google, así que se prueban fuera de la nube:  

```  
node flujo/pruebas/prueba_pedidos.js    # 18 pruebas · Proceso 1  
node flujo/pruebas/prueba_rutas.js      # 29 pruebas · Proceso 2  
node flujo/pruebas/prueba_cobranza.js   # 35 pruebas · Proceso 3  
node flujo/pruebas/prueba_ensayo.js     # 17 pruebas · cadena completa con datos del ensayo  
```  
