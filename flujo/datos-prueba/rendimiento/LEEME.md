# Corrida de rendimiento (RNF04)

Comprueba el criterio del RNF04: con **120 pedidos**, ninguna corrida pasa de 60 s y cada lote queda en la `Bitacora`.

- `pedidos_120.csv`: 120 pedidos (folios R-001 a R-120) de los clientes del ensayo de aceptación (H101–H103, T101–T103), con direcciones múltiples y de 1 a 12 garrafones.
- `rutas.csv`: el mismo catálogo de rutas del ensayo. Se sube junto con los pedidos para que la `Bitacora` marque la hora de inicio de la corrida.

**Cómo se corre**

1. `Config`: `MODO = PRUEBA`, `FECHA_OPERACION = 2027-01-04` (una fecha lejos de las pruebas anteriores), `HORA_OPERACION = 09:00`.
2. Sube los dos archivos juntos a `/Entrada` y espera el siguiente ciclo de 10 minutos.
3. En la `Bitacora`, el tiempo de la corrida va de "Carga rutas.csv" a "Rutas enviadas". En Apps Script → *Ejecuciones*, la ejecución de `cicloEntradas` muestra su duración.
4. Regresa a `MODO = NORMAL` y ejecuta `reiniciarMovimientos()` para quitar los 120 pedidos de prueba.

Resultado esperado (calculado fuera de Google con la misma lógica): 120 asignados en 6 rutas (R1 30, R2 15, R3 30, R4 15, R5 15, R6 15).

**Resultado en la nube (11 dic 2026):** `Bitacora` 11:29:04 "Carga rutas.csv" → 11:29:08 "120 recibido(s): 120 asignado(s), 0 con error, 0 duplicado(s)" → 11:29:12 "6 ruta(s), 120 pedido(s) para el 2027-01-05". **8 segundos** del primer al último registro, muy por debajo de los 60 s. Llegaron los 6 correos de ruta y el resumen al jefe de reparto. Después se regresó a `MODO = NORMAL`.
