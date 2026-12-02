"""PERT y ruta crítica (CPM) de la EDT de gestion-proyecto-1.
Uso: python3 herramientas/pert.py   (imprime las tablas de 3-cronograma.md)
valor_ganado.py importa calcular() para usar las mismas estimaciones."""
import math
from statistics import NormalDist

# paquete, nombre, O, M, P, dependencias
EDT = [
    ("1.1", "Acta e interesados", 2, 3, 5, []),
    ("1.2", "Requisitos, EDT y criterios", 3, 4, 6, ["1.1"]),
    ("1.4", "Herramientas y arquitectura", 3, 5, 7, ["1.2"]),
    ("1.3", "PERT, ruta crítica y presupuestos", 3, 4, 6, ["1.2", "1.4"]),
    ("2.1", "Modelo de datos y datos de prueba", 3, 4, 6, ["1.2"]),
    ("2.2", "Instalador y disparadores", 3, 4, 7, ["2.1", "1.4"]),
    ("3.1", "Ingesta por formulario", 2, 3, 5, ["2.2"]),
    ("3.4", "Validación, crédito, ruta y duplicados", 4, 6, 8, ["2.1"]),
    ("3.2", "Ingesta por correo", 3, 4, 6, ["3.4", "2.2"]),
    ("3.3", "Ingesta por CSV", 2, 3, 5, ["3.4", "2.2"]),
    ("4.1", "Rutas de las 19:00", 3, 4, 6, ["3.4"]),
    ("4.2", "Cierre y saldo de envases", 3, 4, 6, ["4.1"]),
    ("5.1", "Conciliación de pagos y facturas", 4, 6, 8, ["2.1"]),
    ("5.2", "Suspensión y reactivación de crédito", 3, 4, 6, ["5.1", "4.2"]),
    ("5.3", "Estado de cuenta semanal", 3, 4, 6, ["5.2"]),
    ("6.1", "Reportes a los 3 interesados", 3, 4, 6, ["4.2", "5.3"]),
    ("6.2", "Modo prueba", 1, 2, 3, ["3.4"]),
    ("1.5", "Registro de riesgos", 2, 3, 5, ["1.3"]),
    ("1.6", "Valor ganado y solicitud de cambio", 2, 3, 5, ["1.5"]),
    ("7.1", "Pruebas con datos normales y con errores", 4, 6, 8, ["3.1", "3.2", "3.3", "6.1", "6.2"]),
    ("7.2", "Video de 3 minutos", 1, 2, 4, ["7.1"]),
    ("7.3", "Documentación de /flujo y README", 1, 2, 3, ["7.1"]),
    ("1.7", "Cierre: indicadores, ROI, lecciones y acta", 3, 4, 6, ["7.2", "7.3", "1.6"]),
]

def calcular():
    """Regresa (T, orden, fin): T[paquete] con O, M, P, E, sd, var, ES, EF, LS, LF, H."""
    T = {p: dict(nom=n, O=o, M=m, P=pp, dep=d) for p, n, o, m, pp, d in EDT}
    for t in T.values():
        t["E"] = (t["O"] + 4 * t["M"] + t["P"]) / 6
        t["sd"] = (t["P"] - t["O"]) / 6
        t["var"] = t["sd"] ** 2
        assert t["P"] <= 8
    orden = [p for p, *_ in EDT]  # ya está en orden topológico
    for p in orden:
        t = T[p]
        t["ES"] = max((T[d]["EF"] for d in t["dep"]), default=0)
        t["EF"] = t["ES"] + t["E"]
    fin = max(t["EF"] for t in T.values())
    suc = {p: [q for q in orden if p in T[q]["dep"]] for p in orden}
    for p in reversed(orden):
        t = T[p]
        t["LF"] = min((T[s]["LS"] for s in suc[p]), default=fin)
        t["LS"] = t["LF"] - t["E"]
        t["H"] = t["LS"] - t["ES"]
    return T, orden, fin


def imprimir():
    T, orden, fin = calcular()
    f = lambda x: f"{(0.0 if abs(x) < 0.005 else x):.2f}"
    print("| Paquete | Nombre | O | M | P | E = (O+4M+P)/6 | σ = (P−O)/6 | Depende de |")
    print("|---|---|---:|---:|---:|---:|---:|---|")
    for p in orden:
        t = T[p]
        print(f"| {p} | {t['nom']} | {t['O']} | {t['M']} | {t['P']} | {f(t['E'])} | {f(t['sd'])} | {', '.join(t['dep']) or '—'} |")
    sumM = sum(t["M"] for t in T.values()); sumE = sum(t["E"] for t in T.values())
    sumvar = sum(t["var"] for t in T.values())
    print(f"| **Total** | | {sum(t['O'] for t in T.values())} | **{sumM}** | {sum(t['P'] for t in T.values())} | **{f(sumE)}** | σ total = {f(math.sqrt(sumvar))} | |")

    print("\nCPM\n| Paquete | ES | EF | LS | LF | Holgura | Crítico |")
    print("|---|---:|---:|---:|---:|---:|:---:|")
    crit = []
    for p in orden:
        t = T[p]
        c = abs(t["H"]) < 1e-9
        if c:
            crit.append(p)
        print(f"| {p} | {f(t['ES'])} | {f(t['EF'])} | {f(t['LS'])} | {f(t['LF'])} | {f(t['H'])} | {'**Sí**' if c else ''} |")
    var_c = sum(T[p]["var"] for p in crit)
    print("\nRuta crítica:", " → ".join(crit), "duración", f(fin), "σ", f(math.sqrt(var_c)))
    z = (88 - sumE) / math.sqrt(sumvar)
    print("Total E", f(sumE), "sumM", sumM, "P(total<=88) z", f(z), "p", f(NormalDist().cdf(z)))
    for h in (90, 92, 95):
        print(h, f(NormalDist().cdf((h - sumE) / math.sqrt(sumvar))))


if __name__ == "__main__":
    imprimir()
