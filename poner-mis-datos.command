#!/bin/bash
# Escribe el domicilio y el NIF del titular en condiciones.html, sin pasar por ningún chat.
# Se abre con doble clic desde el Finder. No guarda los datos en ningún otro sitio.
cd "$(dirname "$0")" || exit 1
echo
echo "Datos del titular para la página de condiciones de Omlab"
echo "---------------------------------------------------------"
echo "Lo que escribas se guarda solo en el archivo condiciones.html de este ordenador."
echo
read -r -p "Domicilio completo (calle, número, código postal, ciudad): " DOMICILIO
read -r -p "NIF: " NIF
echo
echo "Domicilio: $DOMICILIO"
echo "NIF:       $NIF"
read -r -p "¿Es correcto? Escribe s y pulsa Intro para guardar: " OK
if [ "$OK" != "s" ] && [ "$OK" != "S" ]; then
  echo "No se ha guardado nada. Puedes cerrar esta ventana y volver a empezar."
  exit 0
fi
DOMICILIO="$DOMICILIO" NIF="$NIF" python3 - <<'E'
import os, html, pathlib, re, sys
p = pathlib.Path("condiciones.html")
t = p.read_text(encoding="utf-8")
dom = html.escape(os.environ["DOMICILIO"].strip())
nif = html.escape(os.environ["NIF"].strip())
if not dom or not nif:
    sys.exit("Falta el domicilio o el NIF. No se ha guardado nada.")
n = 0
t, a = re.subn(r'(<span data-dato="domicilio">)[^<]*(</span>)', lambda m: m[1] + dom + m[2], t, count=1); n += a
t, a = re.subn(r'(<span data-dato="nif">)[^<]*(</span>)', lambda m: m[1] + nif + m[2], t, count=1); n += a
if n != 2:
    sys.exit("No he encontrado los dos huecos en condiciones.html. No se ha guardado nada; avisa a Claude.")
p.write_text(t, encoding="utf-8")
print("Guardado en condiciones.html. Ya puedes cerrar esta ventana.")
E
