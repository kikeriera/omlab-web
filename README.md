# Omlab Web

Página que presenta la app Omlab. Publicada en https://www.omlab.es

Este repositorio es público: todo lo que hay aquí se puede ver en internet. No guardar claves ni notas privadas.

## Cómo está hecha

- `index.html`, `estilo.css`, `web.js`: una sola página. El cielo es una pieza fija que amanece al bajar.
- `cielo.js`: el amanecer de la app, dibujado en la web. Al abrir se ve una imagen fija del mismo cielo (`img/cielo-ancho.webp` y `img/cielo-alto.webp`) y la animación empieza al cargar la página o al bajar. Si cambia el cielo de noche, hay que rehacer esas dos imágenes.
- Desde la última parte, con el cielo ya de día, los textos pasan poco a poco de blanco a casi negro y el mar se aclara a la vez (`tono()` en `web.js`, `verano` en `cielo.js`: van en el mismo tramo).
- `img/`: capturas reales de la app dentro del marco oficial de Apple (en dos tamaños: las que acaban en `-m` son para pantallas pequeñas), logotipo, iconos, insignia oficial del App Store y `compartir.jpg`, la imagen que sale al compartir el enlace.
- `robots.txt` y `sitemap.xml`: para los buscadores.
- Al cambiar `estilo.css`, `cielo.js` o `web.js`, subir el número `?v=` en las cuatro páginas: Cloudflare guarda la versión anterior cuatro horas.
- `audio/`: muestras de las dos voces.
- Con «Reducir movimiento» no hay desplazamientos: el cielo cambia con un fundido.

- `soporte.html` y `privacidad.html`: las dos páginas que Apple pide al publicar la app. Si la app empieza a tratar algún dato (compras, amigos con iCloud, medición), hay que cambiar antes la de privacidad.

## Verla en este ordenador

    python3 -m http.server 8417

y abrir http://localhost:8417

## Publicar un cambio

Lo que se sube a la rama `main` se publica solo en uno o dos minutos.

## Pendiente

- Poner el enlace real de la app en el App Store (dos sitios en `index.html`; ahora apunta a la portada).
- Quitar la línea `noindex` de las páginas cuando la app esté publicada.

## Normas

- Letra Inter. La insignia del App Store no se modifica ni se anima.
- Marcos de iPhone: solo los oficiales de Apple (Bezel-iPhone-18, de developer.apple.com/design/resources) y tal cual: sin sombras, reflejos, recortes, giros ni animación, y nada encima. El archivo del marco suelto no se guarda en este repositorio, porque su licencia no permite redistribuirlo: aquí solo van las capturas ya montadas. Para cambiar una captura hay que volver a montarla con el marco descargado (hueco de pantalla: 1206 × 2622 en x 72, y 69 de una imagen de 1350 × 2760).
- Las normas de diseño y de marca están en el proyecto de la app (`docs/guias-apple.md`).
