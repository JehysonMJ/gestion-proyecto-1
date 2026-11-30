#!/usr/bin/env bash
# Revisión 0: crea el repositorio, lo sube, invita al docente y arma el tablero
# de GitHub Projects con un issue por paquete de la EDT.
#
# Requisitos: git y GitHub CLI (https://cli.github.com) con sesión iniciada:
#   gh auth login
#   gh auth refresh -s project      # permiso para crear el tablero
#
# Uso (desde la carpeta gestion-proyecto-1):
#   bash herramientas/configurar-github.sh "Tu Nombre Completo" usuario-github-del-profe
set -euo pipefail

NOMBRE="${1:?Falta tu nombre completo (entre comillas)}"
PROFE="${2:-}"
REPO="gestion-proyecto-1"
OWNER="$(gh api user --jq .login)"

cd "$(dirname "$0")/.."

echo "== 1. Nombre del responsable en README y acta"
for f in README.md 1-acta.md; do
  sed -i.bak "s/_\[Tu nombre\]_/${NOMBRE}/g" "$f" && rm -f "$f.bak"
done

echo "== 2. Repositorio local y primer commit"
[ -d .git ] || git init -b main
git add -A
git commit -m "Revisión 0: estructura del repositorio, README y Misión 1 (acta e interesados)" || true

echo "== 3. Repositorio en GitHub ($OWNER/$REPO)"
if ! gh repo view "$OWNER/$REPO" >/dev/null 2>&1; then
  gh repo create "$REPO" --private --source=. --remote=origin --push
else
  git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$OWNER/$REPO.git"
  git push -u origin main
fi

if [ -n "$PROFE" ]; then
  echo "== 4. Docente como colaborador ($PROFE)"
  gh api -X PUT "repos/$OWNER/$REPO/collaborators/$PROFE" -f permission=push >/dev/null
fi

echo "== 5. Hitos"
crear_hito() {
  gh api "repos/$OWNER/$REPO/milestones" -f title="$1" -f due_on="$2" >/dev/null 2>&1 || true
}
crear_hito "Revisión 0" "2026-12-01T05:59:00Z"   # lun 30 nov, 23:59 CDMX
crear_hito "Revisión 1" "2026-12-03T05:59:00Z"   # mié 2 dic
crear_hito "Revisión 2" "2026-12-05T05:59:00Z"   # vie 4 dic
crear_hito "Entrega"    "2026-12-07T13:00:00Z"   # lun 7 dic, 07:00 CDMX

echo "== 6. Etiquetas"
for l in "gestion:5319e7" "datos:0e8a16" "proceso-1:1d76db" "proceso-2:fbca04" "proceso-3:d93f0b" "reportes:c5def5" "pruebas:bfd4f2"; do
  gh label create "${l%%:*}" --color "${l##*:}" --force >/dev/null
done

echo "== 7. Tablero de GitHub Projects"
PNUM="$(gh project create --owner "$OWNER" --title "$REPO" --format json --jq .number)"
PID="$(gh project view "$PNUM" --owner "$OWNER" --format json --jq .id)"
gh project link "$PNUM" --owner "$OWNER" --repo "$OWNER/$REPO" >/dev/null || true
F_EST="$(gh project field-create "$PNUM" --owner "$OWNER" --name "Estimación (h)" --data-type NUMBER --format json --jq .id)"
gh project field-create "$PNUM" --owner "$OWNER" --name "Horas reales" --data-type NUMBER >/dev/null

echo "== 8. Un issue por paquete de la EDT"
# paquete | título | etiqueta | hito | estimación provisional (h; se ajusta con PERT en la Misión 3) | criterio de terminado
while IFS='|' read -r PAQ TIT ETQ HITO EST CRIT; do
  [ -z "$PAQ" ] && continue
  BODY="**Paquete de la EDT:** $PAQ
**Estimación (h):** $EST (provisional, se ajusta con PERT en \`3-cronograma.md\`)
**Horas reales:** _registrar en el campo del tablero y aquí al cerrar_

**Criterio de terminado:** $CRIT"
  URL="$(gh issue create --title "$PAQ $TIT" --body "$BODY" --label "$ETQ" --milestone "$HITO" --assignee @me)"
  ITEM="$(gh project item-add "$PNUM" --owner "$OWNER" --url "$URL" --format json --jq .id)"
  gh project item-edit --id "$ITEM" --project-id "$PID" --field-id "$F_EST" --number "$EST" >/dev/null
  echo "   $PAQ  $URL"
done <<'EOF'
1.1|Acta e interesados|gestion|Revisión 0|3|1-acta.md con acta, matriz de poder e interés y conflicto con lo que cede cada uno
1.2|Requisitos, EDT y criterios de aceptación|gestion|Revisión 1|4|2-alcance.md con 14 RF + 4 RNF comprobables y EDT en Mermaid
1.3|PERT, ruta crítica y presupuestos|gestion|Revisión 1|4|3-cronograma.md con PERT, ruta crítica, Gantt y 2 presupuestos con liga y fecha
1.4|Herramientas y arquitectura|gestion|Revisión 1|5|4-herramientas.md con 4 opciones, ficha del stack, arquitectura y 4 decisiones
2.1|Modelo de datos y datos de prueba|datos|Revisión 1|4|Hojas con encabezados y CSV de prueba con casos de error
2.2|Instalador y disparadores|datos|Revisión 1|4|instalar() deja todo creado y 6 disparadores activos en la nube
3.1|Ingesta por formulario|proceso-1|Revisión 1|3|RF01 pasa: el formulario registra el pedido en menos de 1 minuto
1.5|Registro de riesgos|gestion|Revisión 2|3|5-riesgos.md con 8 riesgos o más y respuesta para los 4 más altos
1.6|Valor ganado y solicitud de cambio|gestion|Revisión 2|3|6-control.md con VP, VG, CR, SPI, CPI y la solicitud de cambio
3.2|Ingesta por correo|proceso-1|Revisión 2|4|RF02 pasa
3.3|Ingesta por CSV|proceso-1|Revisión 2|3|RF03 pasa con pedidos_prueba.csv
3.4|Validación, crédito, ruta y duplicados|proceso-1|Revisión 2|6|RF04 a RF07 pasan
4.1|Rutas de las 19:00|proceso-2|Revisión 2|4|RF08 pasa
4.2|Cierre y saldo de envases|proceso-2|Entrega|4|RF09 pasa
5.1|Conciliación de pagos y facturas|proceso-3|Entrega|6|RF10 pasa
5.2|Suspensión y reactivación de crédito|proceso-3|Entrega|4|RF11 pasa
5.3|Estado de cuenta semanal|proceso-3|Entrega|4|RF12 pasa
6.1|Reportes a los 3 interesados|reportes|Entrega|4|RF13 pasa
6.2|Modo prueba|reportes|Entrega|2|RF14 pasa
7.1|Pruebas con datos normales y con errores|pruebas|Entrega|6|Tabla de pruebas en 8-cierre.md
7.2|Video de 3 minutos|pruebas|Entrega|2|Video con los 3 procesos corriendo solos y liga en el README
7.3|Documentación de /flujo y README|pruebas|Entrega|2|README de una pantalla y /flujo con diagrama, código y versiones
1.7|Cierre: indicadores, ROI, lecciones y acta|gestion|Entrega|4|8-cierre.md completo y acta de aceptación lista para firma
EOF

echo
echo "Listo."
echo "Repositorio: https://github.com/$OWNER/$REPO"
echo "Tablero:     https://github.com/users/$OWNER/projects/$PNUM"
echo "Siguiente: en el tablero registra las horas reales del issue 1.1 y ciérralo (Misión 1 terminada)."
