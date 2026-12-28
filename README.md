# Omlab Web

Página que presenta la app Omlab. Publicada en https://kikeriera.github.io/omlab-web/

Este repositorio es público: todo lo que hay aquí se puede ver en internet. No guardar claves ni notas privadas.

## Cómo está hecha

- `index.html`, `estilo.css`, `web.js`: una sola página. El cielo es una pieza fija; al bajar, el sol sube y los colores cambian (GSAP).
- `img/`: capturas reales de la app dentro del marco oficial de Apple (iPhone 18 Pro, negro), fotografías creadas para la web, logotipo e insignia oficial del App Store.
- La pantalla de «La sesión» es la captura real con marco; encima, solo el sol y la barra de avance se mueven al bajar.
- `audio/`: muestras de las dos voces.
- Con «Reducir movimiento» no hay desplazamientos: el cielo y las fotos cambian con un fundido.

- `soporte.html` y `privacidad.html`: las dos páginas que Apple pide al publicar la app. Si la app empieza a tratar algún dato (compras, amigos con iCloud, medición), hay que cambiar antes la de privacidad.

## Verla en este ordenador

    python3 -m http.server 8417

y abrir http://localhost:8417

## Publicar un cambio

Lo que se sube a la rama `main` se publica solo en uno o dos minutos.

## Pendiente

- Poner los enlaces reales de la app en el App Store y en Google Play (dos sitios cada uno en `index.html`; ahora apuntan a las portadas).
- La app de Android no existe todavía: la insignia de Google Play está puesta por adelantado, a petición de Kike. Google solo permite usarla cuando la app está en Google Play.
- Quitar la línea `noindex` de `index.html` cuando la app esté publicada.
- Dirección propia (por ejemplo, un subdominio de omlab.es).

## Normas

- Letra Inter. La insignia del App Store no se modifica ni se anima.
- Marcos de iPhone: solo los oficiales de Apple (Bezel-iPhone-18, de developer.apple.com/design/resources) y tal cual: sin sombras, reflejos, recortes, giros ni animación, y nada encima. El archivo del marco suelto no se guarda en este repositorio, porque su licencia no permite redistribuirlo: aquí solo van las capturas ya montadas. Para cambiar una captura hay que volver a montarla con el marco descargado (hueco de pantalla: 1206 × 2622 en x 72, y 69 de una imagen de 1350 × 2760).
- Las normas de diseño y de marca están en el proyecto de la app (`docs/guias-apple.md`).
