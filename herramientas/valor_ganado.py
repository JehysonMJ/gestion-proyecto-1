"""Valor ganado de gestion-proyecto-1 con las horas reales del tablero de GitHub Projects.

Uso (en Git Bash, desde la carpeta del repositorio, con `gh` con sesión iniciada):
    python herramientas/valor_ganado.py "Revisión 2"
    python herramientas/valor_ganado.py "Revisión 2" --csv herramientas/horas.csv   # sin gh

Reglas (las mismas de 6-control.md):
- Presupuesto de cada paquete = su E de PERT (3-cronograma.md) × $350.
- VP = presupuesto de los paquetes que el cronograma pide terminados en esa revisión.
- VG = presupuesto de los paquetes con estado Done en el tablero (regla 0/100: un paquete
  vale 0 hasta que se cierra; así nadie "gana" valor con trabajo a medias).
- CR = horas reales registradas en el campo "Horas reales" de cada issue × $350.
"""
import csv
import json
import subprocess
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from pert import calcular  # noqa: E402

TARIFA = 350
DUENO, PROYECTO = "JehysonMJ", "gestion-proyecto-1"

T, ORDEN, _ = calcular()
# Paquetes que deben estar terminados en cada revisión (3-cronograma.md, sección 3).
# 4.2 cuenta a la mitad en la Revisión 2 ("el segundo proceso a medias").
CORTE = {
    "Revisión 0": {"1.1": 1},
    "Revisión 1": {p: 1 for p in ["1.1", "1.2", "1.3", "1.4", "2.1", "2.2", "3.1"]},
    "Revisión 2": {p: 1 for p in ["1.1", "1.2", "1.3", "1.4", "2.1", "2.2", "3.1",
                                   "1.5", "1.6", "3.2", "3.3", "3.4", "4.1"]} | {"4.2": 0.5},
    "Entrega": {p: 1 for p in ORDEN},
}


def norm(s):
    s = unicodedata.normalize("NFD", str(s)).encode("ascii", "ignore").decode().lower()
    return "".join(c for c in s if c.isalnum())


def desde_github():
    """Lee los issues del tablero con gh. Regresa {paquete: (estado, horas_reales)}."""
    num = json.loads(subprocess.check_output(
        ["gh", "project", "list", "--owner", DUENO, "--format", "json"], text=True))
    num = next(p["number"] for p in num["projects"] if p["title"] == PROYECTO)
    data = json.loads(subprocess.check_output(
        ["gh", "project", "item-list", str(num), "--owner", DUENO, "--format", "json", "--limit", "200"], text=True))
    out = {}
    for it in data["items"]:
        claves = {norm(k): v for k, v in it.items()}
        titulo = it.get("title") or (it.get("content") or {}).get("title", "")
        paquete = titulo.split(" ")[0]
        if paquete not in T:
            continue
        estado = str(claves.get("status", ""))
        horas = next((v for k, v in claves.items() if "horasreales" in k), 0) or 0
        out[paquete] = (estado, float(horas))
    return out


def desde_csv(ruta):
    """CSV con columnas paquete,estado,horas_reales (estado Done = terminado)."""
    with open(ruta, encoding="utf-8-sig") as f:
        return {r["paquete"]: (r["estado"], float(r["horas_reales"] or 0)) for r in csv.DictReader(f)}


def main():
    if len(sys.argv) < 2 or sys.argv[1] not in CORTE:
        sys.exit('Indica la revisión: "Revisión 0", "Revisión 1", "Revisión 2" o "Entrega"')
    rev = sys.argv[1]
    datos = desde_csv(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[2] == "--csv" else desde_github()

    bac = sum(T[p]["E"] for p in ORDEN) * TARIFA
    vp = sum(T[p]["E"] * peso for p, peso in CORTE[rev].items()) * TARIFA
    hechos = [p for p in ORDEN if norm(datos.get(p, ("", 0))[0]) == "done"]
    vg = sum(T[p]["E"] for p in hechos) * TARIFA
    horas = sum(h for _, h in datos.values())
    cr = horas * TARIFA
    spi = vg / vp if vp else 0
    cpi = vg / cr if cr else 0
    eac = bac / cpi if cpi else float("nan")

    print(f"### {rev} · {len(hechos)} paquete(s) terminados · {horas:g} h reales registradas\n")
    print("| Paquete | Nombre | Presupuesto (E × $350) | ¿Debía estar en esta revisión? | Estado | Horas reales | VG |")
    print("|---|---|---:|:---:|---|---:|---:|")
    for p in ORDEN:
        e, h = datos.get(p, ("Sin issue", 0))
        debe = CORTE[rev].get(p, 0)
        print(f"| {p} | {T[p]['nom']} | ${T[p]['E'] * TARIFA:,.2f} | {'Sí' if debe == 1 else ('Mitad' if debe else '')} | "
              f"{e} | {h:g} | {'$' + format(T[p]['E'] * TARIFA, ',.2f') if p in hechos else ''} |")

    if spi >= 1 and cpi >= 1:
        accion = "Adelantados y bajo presupuesto: seguir el orden de la ruta crítica y usar el tiempo ganado en pruebas."
    elif spi < 0.9 and cpi >= 1:
        accion = "Atrasados pero eficientes: falta tiempo, no dinero. Poner más horas en la ruta crítica y aplicar el recorte de alcance de R03."
    elif spi >= 1 and cpi < 0.9:
        accion = "Adelantados pero gastando de más: revisar qué paquete se pasó de horas y usar la reserva de 7 h solo en la ruta crítica."
    elif spi < 0.9 and cpi < 0.9:
        accion = "Atrasados y sobre presupuesto: aplicar el plan de R03 (recortar lo opcional) y renegociar con el cliente solo si la reserva no alcanza."
    else:
        accion = "Dentro de ±10 % del plan: seguir igual y volver a medir en la siguiente revisión."

    print(f"\n| Fecha | VP (valor planeado) | VG (valor ganado) | CR (costo real) | SPI = VG / VP | CPI = VG / CR | Qué hacemos |")
    print("|---|---:|---:|---:|---:|---:|---|")
    print(f"| {rev} | ${vp:,.2f} | ${vg:,.2f} | ${cr:,.2f} | {spi:.2f} | {cpi:.2f} | {accion} |")
    print(f"\nPresupuesto total (BAC): ${bac:,.2f} · Estimado al terminar (EAC = BAC / CPI): ${eac:,.2f}")


if __name__ == "__main__":
    main()
