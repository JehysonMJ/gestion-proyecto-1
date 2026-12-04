# Diagrama del flujo de los 3 procesos  

Disparadores, pasos, decisiones, dónde pasan los datos de un proceso al siguiente y qué recibe cada interesado.  

```mermaid  
flowchart TD  
    %% ---------- PROCESO 1 ----------  
    subgraph P1["Proceso 1 · Pedidos"]  
        F1([Formulario enviado<br/>disparo instantáneo]) --> ING  
        C1([Cada 10 min<br/>correo con asunto 'pedido']) --> ING  
        A1([Cada 10 min<br/>CSV en /Entrada]) --> ING  
        ING[Leer pedido crudo] --> DUP{¿Clave de origen<br/>ya registrada?}  
        DUP -- Sí --> EXC[(Excepciones)]  
        DUP -- No --> CLI{¿Cliente existe?}  
        CLI -- No --> EXC  
        CLI -- Sí --> CANT{¿Cantidad válida?}  
        CANT -- No --> EXC  
        CANT -- Sí --> DIR{¿Dirección clara?<br/>ID, alias, única o principal}  
        DIR -- No --> EXC  
        DIR -- Sí --> COL{¿La colonia tiene ruta?}  
        COL -- No --> EXC  
        COL -- Sí --> CRED{¿Tienda a crédito con pago<br/>vencido o envases adeudados?}  
        CRED -- Sí --> CE[Forma de pago:<br/>CONTRA ENTREGA]  
        CRED -- No --> OK[Forma de pago:<br/>CRÉDITO o CONTADO]  
        CE --> PED[(Pedidos<br/>ruta + fecha de entrega)]  
        OK --> PED  
    end  

    %% ---------- PROCESO 2 ----------  
    subgraph P2["Proceso 2 · Rutas y envases"]  
        T19([Ciclo de 10 min desde las 19:00<br/>respaldo 19:00 · en MODO=PRUEBA: al registrar pedidos]) --> RUT[Agrupar pedidos de mañana<br/>por ruta]  
        PED --> RUT  
        RUT --> MAILR[/Correo a cada repartidor<br/>con su ruta y cobros contra entrega/]  
        T21([Al llegar cierre_fecha.csv a /Entrada<br/>ciclo de 10 min · revisión 21:00]) --> CIE[Registrar entregados<br/>y devueltos por cliente]  
        CIE --> SAL[(SaldoEnvases<br/>prestados por cliente)]  
    end  

    %% ---------- PROCESO 3 ----------  
    subgraph P3["Proceso 3 · Cobranza"]  
        T07([Al llegar pagos*.csv a /Entrada<br/>ciclo de 10 min · 07:00 diario]) --> CON{¿El pago cuadra con una<br/>factura por folio o por monto?}  
        CON -- No o ya aplicado --> EXC  
        CON -- Sí --> APL[(Facturas: saldo<br/>Pagos: aplicado)]  
        APL --> VEN{¿Factura vencida con saldo<br/>o envases adeudados?}  
        SAL --> VEN  
        VEN -- Sí --> SUS[Suspender crédito]  
        VEN -- No --> REA[Reactivar crédito]  
        T07B([07:00 diario: vencimientos<br/>y después de cada cierre]) --> VEN  
        TLUN([Lunes: ciclo de 10 min desde las 08:00<br/>respaldo 08:00 · en MODO=PRUEBA: al conciliar pagos]) --> EDO[/Estado de cuenta<br/>a cada tienda a crédito/]  
        APL --> EDO  
    end  

    SUS -. el siguiente pedido sale en contra entrega .-> CRED  
    SAL -. alimenta la regla de crédito .-> CRED  

    %% ---------- Reportes ----------  
    EXC --> RCONT[/Contadora: excepciones<br/>y conciliación diaria/]  
    RUT --> RJEFE[/Jefe de reparto: resumen<br/>de rutas del día/]  
    SAL --> RDUE[/Dueño: cartera vencida<br/>y garrafones prestados/]  
    APL --> RDUE  
```  

**Datos que pasan entre procesos**  

| De | A | Dato | Dónde vive |  
|---|---|---|---|  
| Proceso 1 | Proceso 2 | Pedidos con ruta, fecha de entrega y forma de pago | Hoja `Pedidos` |  
| Proceso 2 | Proceso 3 | Garrafones prestados por cliente | Hoja `SaldoEnvases` |  
| Proceso 3 | Proceso 1 | Estado de crédito y facturas vencidas | Hojas `Clientes` y `Facturas` |  
