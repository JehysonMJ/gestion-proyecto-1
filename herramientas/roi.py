"""Indicadores y retorno de inversión de gestion-proyecto-1 (8-cierre.md).
Uso: python herramientas/roi.py

Medido (3 dic 2026, cronómetro, datos de datos-prueba/):
  a mano: 12 pedidos en 13 min con 3 errores; 11 pagos en 13 min con 4 errores.
Volumen (supuesto de la propuesta GCA-2026-001): 120 pedidos/día × 26 días; 40 tiendas que pagan cada 15 días.
"""
PEDIDOS_MIN, PEDIDOS_N, PEDIDOS_ERR = 13, 12, 3
PAGOS_MIN, PAGOS_N, PAGOS_ERR = 13, 11, 4
PEDIDOS_MES = 120 * 26
PAGOS_MES = 40 * 2
CONSTRUIR = 30_800.00            # precio sin IVA (el IVA lo acredita la empresa)
OPERAR_MES = 245.96              # 3-cronograma.md, sección 5
HORAS_MES_JORNADA = 48 * 52 / 12  # jornada legal de 48 h semanales = 208 h al mes

ESCENARIOS = {
    # nombre: (sueldo mensual, fuente, fracción que sigue a mano por excepciones)
    "Base": (10_472, "Indeed México, auxiliar administrativo, act. 29 oct 2026", 0.0),
    "Conservador": (7_440, "DataMéxico (SE), trabajadores auxiliares administrativos, 2026-T1", 6 / 15),
}


def main():
    s_ped = PEDIDOS_MIN * 60 / PEDIDOS_N
    s_pag = PAGOS_MIN * 60 / PAGOS_N
    horas_brutas = (PEDIDOS_MES * s_ped + PAGOS_MES * s_pag) / 3600
    print(f"Segundos por pedido a mano: {s_ped:.1f} · por pago: {s_pag:.1f}")
    print(f"Errores a mano: {PEDIDOS_ERR + PAGOS_ERR} de {PEDIDOS_N + PAGOS_N} = {(PEDIDOS_ERR + PAGOS_ERR) / (PEDIDOS_N + PAGOS_N):.1%}")
    print(f"Horas de captura que se dejan de hacer al mes (sin descontar excepciones): {horas_brutas:.2f}\n")
    costo_anio1 = CONSTRUIR + OPERAR_MES * 12
    print(f"Costo de construir + operar un año: ${CONSTRUIR:,.2f} + ${OPERAR_MES * 12:,.2f} = ${costo_anio1:,.2f}\n")
    for nombre, (sueldo, fuente, excep) in ESCENARIOS.items():
        hora = sueldo / HORAS_MES_JORNADA
        horas = horas_brutas * (1 - excep)
        ahorro_mes = horas * hora
        neto_mes = ahorro_mes - OPERAR_MES
        ahorro_anio = ahorro_mes * 12
        roi = (ahorro_anio - costo_anio1) / costo_anio1
        meses = CONSTRUIR / neto_mes
        print(f"[{nombre}] sueldo ${sueldo:,} ({fuente}) → ${hora:.2f}/h; excepciones a mano {excep:.0%}")
        print(f"  horas ahorradas/mes {horas:.2f} · ahorro/mes ${ahorro_mes:,.2f} · neto de operación ${neto_mes:,.2f}")
        print(f"  ahorro de un año ${ahorro_anio:,.2f} · ROI año 1 {roi:.1%} · recuperación {meses:.1f} meses")
        r2 = (ahorro_anio * 2 - (CONSTRUIR + OPERAR_MES * 24)) / (CONSTRUIR + OPERAR_MES * 24)
        print(f"  ROI a 2 años {r2:.1%}\n")


if __name__ == "__main__":
    main()
