# Omlab Web

Página que presenta la app Omlab. Publicada en https://kikeriera.github.io/omlab-web/

Este repositorio es público: todo lo que hay aquí se puede ver en internet. No guardar claves ni notas privadas.

## Cómo está hecha

- `index.html`, `estilo.css`, `web.js`: una sola página. El cielo es una pieza fija; al bajar, el sol sube y los colores cambian (GSAP).
- `img/`: capturas reales de la app, fotografías creadas para la web, logotipo e insignia oficial del App Store.
- `audio/`: muestras de las dos voces.
- Con «Reducir movimiento» no hay desplazamientos: el cielo y las fotos cambian con un fundido.

## Verla en este ordenador

    python3 -m http.server 8417

y abrir http://localhost:8417

## Publicar un cambio

Lo que se sube a la rama `main` se publica solo en uno o dos minutos.

## Pendiente

- Poner los enlaces reales de la app en el App Store y en Google Play (dos sitios cada uno en `index.html`; ahora apuntan a las portadas).
- La app de Android no existe todavía: la insignia de Google Play está puesta por adelantado, a petición de Kike. Google solo permite usarla cuando la app está en Google Play.
- Quitar la línea `noindex` de `index.html` cuando la app esté publicada.
- Marcos oficiales de iPhone de Apple alrededor de las capturas.
- Dirección propia (por ejemplo, un subdominio de omlab.es).

## Normas

- Letra Inter. La insignia del App Store no se modifica ni se anima.
- Las normas de diseño y de marca están en el proyecto de la app (`docs/guias-apple.md`).
