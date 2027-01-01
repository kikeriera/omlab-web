# Omlab Web

Página que presenta la app Omlab. Publicada en https://www.omlab.es

Este repositorio es público: todo lo que hay aquí se puede ver en internet. No guardar claves ni notas privadas.

## Cómo está hecha

- La portada conserva el cielo que amanece al bajar; el resto de la web es blanca y clara, sin modo oscuro (Kike, 30-12-2026). Los colores claros van bajo `.pagina`, en `estilo.css`.
- `app.html` y `app.js`: la página «App», con lo que antes llenaba la portada: menú por dispositivo, pantallas, beneficios, reloj, amigos, familia y privacidad. El menú dice qué hay en cada aparato: al cambiar los requisitos de la app, revisar también `compatibilidad.html`.
- `riel.js`: los teléfonos cuyo contenido sube con el scroll (Programa en la portada, Progreso en «App»).
- `index.html`, `estilo.css`, `web-papel.js`: una sola página. El cielo es una pieza fija que amanece al bajar.
- **Portada de papel (1-1-2027, a petición de Kike; en los seis idiomas desde esa misma tarde).** El sol, el velero, la isla, las gaviotas y las olas son recortes con las texturas de la colección de ilustraciones (`img/papel/`, con versión `-m` para móvil), movidos por `papel.js`. El cielo y las luces siguen siendo los del amanecer de siempre, en `luz.js` (copia de `cielo.js` en dos lienzos: uno detrás y otro delante del papel). `papel.css` y `web-papel.js` sustituyen en la portada a lo que cambia de `estilo.css` y `web.js`. Colores: solo los del manual (azul Omlab, Noche, Brasa, Alba, Luz, Cielo y Mar). Sin naranja tipo Headspace y con el sol entero, no a franjas (Kike). De noche el mar, la isla y el velero van casi a oscuras y se descubren con la luz. En pantallas anchas las olas no crecen: tienen un tope según la altura y se repiten a los lados en espejo. Al cambiar uno de estos archivos, subir su `?v=` y no pedir la dirección nueva hasta que GitHub la haya publicado (comprobarlo con otro parámetro, `?x=…`): si no, Cloudflare guarda cuatro horas la copia vieja con el número nuevo.
- `papel.js`, `luz.js`, `papel.css` y `web-papel.js`: el amanecer de papel de la portada (ver «Portada de papel»). El cielo dibujado anterior (`cielo.js`, `web.js` y sus dos imágenes fijas) se retiró el 1-1-2027, cuando Kike pidió reemplazar toda referencia visual al amanecer antiguo.
- Desde la última parte, con el cielo ya de día, los textos pasan poco a poco de blanco a casi negro y el mar se aclara a la vez (`tono()` en `web-papel.js`, `verano` en `cielo.js`: van en el mismo tramo).
- `img/`: capturas reales de la app dentro del marco oficial de Apple (en dos tamaños: las que acaban en `-m` son para pantallas pequeñas), logotipo, iconos, insignia oficial del App Store y `compartir.jpg`, la imagen que sale al compartir el enlace.
- `robots.txt` y `sitemap.xml`: para los buscadores.
- La versión segura la fuerza Cloudflare: «Usar siempre HTTPS» está activado en omlab.es (SSL/TLS → Certificados de perímetro) desde el 31-12-2026. En GitHub Pages no se puede activar mientras Cloudflare esté delante, y no hay que activarlo allí: los dos a la vez pueden dejar la web dando vueltas.
- Al cambiar `estilo.css`, `papel.js`, `luz.js` o `web-papel.js`, subir el número `?v=` en todas las páginas y volver a generar los idiomas: Cloudflare guarda la versión anterior cuatro horas.
- `audio/`: muestras de las dos voces. Las de otro idioma acaban en su código (`muestra-emma-en.mp3`) y las hay para todos los idiomas de la web. Si a un idioma le faltan, usa las españolas; basta con añadir los archivos y volver a generar las páginas.
- Con «Reducir movimiento» no hay desplazamientos: el cielo cambia con un fundido.

- `soporte.html` y `privacidad.html`: las dos páginas que Apple pide al publicar la app. Si la app empieza a tratar algún dato (compras, medición…), hay que cambiar antes la de privacidad.
- `privacidad.html` vale para iPhone y para Android (29-12-2026) y explica dónde se guarda Amigos en cada uno. No cambiar lo que dice sin comprobarlo en las apps.
- `app.html`, `manifiesto.html`, `novedades.html`, `preguntas.html`, `compatibilidad.html`, `empresas.html`, `blog.html` y los tres `blog-*.html`: páginas del pie, en los seis idiomas. Las respuestas de `preguntas.html` para buscadores las escribe `generar.py`. Una página nueva se añade a `PAGINAS`, en `idiomas/generar.py`.
- Oferta de lanzamiento (Kike, 30-12-2026): gratis para siempre si se descarga hasta el 31 de marzo de 2027; después, 19,99 € una sola vez. Está en la portada (arriba y al final), en `app.html` (arriba y al final), `descargar.html`, `empresas.html`, `preguntas.html`, `condiciones.html` y `marca.html` (datos clave de Prensa). El 1 de abril de 2027 hay que quitarla.
- `invitacion.html` (iPhone) e `invitacion-android.html` (Android): las páginas que abren las invitaciones de Amigos. Las apps enlazan a ellas: no cambiarles el nombre ni quitar lo que lee el código del enlace.
- `amigos.omlab.es` no es una página: es el servicio de Amigos de la app de Android. No está en este repositorio.

## Idiomas

Español (la raíz), inglés, francés, alemán, italiano y portugués de Brasil (`en/`, `fr/`, `de/`, `it/`, `pt/`): portada, soporte y privacidad. Las invitaciones son una sola página cada una: `invitacion.js` les cambia el texto al idioma del móvil de quien las abre (si no es uno de los seis, español, como la app). Sus textos están en ese archivo y usan los nombres de la app.

- Las páginas de esas carpetas **no se editan a mano**: salen de las españolas con `python3 idiomas/generar.py`. Las traducciones están en `idiomas/<idioma>.json`.
- Al cambiar un texto o una pieza en español: poner la traducción nueva en los cinco `.json` y volver a generar. Si falta alguna, avisa y no escribe nada.
- La app será multiidioma (Kike, 29-12-2026): las páginas traducidas no dicen que esté en español y nombran sus pantallas en cada idioma («Settings», «Réglages»…). Comprobar que coinciden con los nombres de la app cuando esté traducida.
- Los nombres de pantallas y botones de las páginas traducidas coinciden con los de la app (comprobado el 29-12-2026 con `Localizable.xcstrings`). La bienvenida dura unos cuatro minutos en español y unos seis en inglés; soporte lo dice así. Revisarlo cuando se grabe en los demás idiomas.
- Datos para buscadores y para compartir, por idioma: los escribe `generar.py` (título, descripción, idioma de la página, datos marcados de la portada, preguntas de soporte como `FAQPage` en los seis idiomas, incluido `soporte.html`, y `sitemap.xml` con las versiones de cada página). `sitemap.xml` y el bloque `<!-- datos -->` de `soporte.html` no se editan a mano.
- Artículos del blog: `generar.py` les escribe los datos de artículo para buscadores (título, entrada, foto, autor y fecha) en los seis idiomas, en el bloque `<!-- articulo -->`, que no se edita a mano. Un artículo nuevo se añade a `PAGINAS` y a `PUBLICADO`, con su fecha. Al compartirse enseña su propia foto: `img/foto-<nombre>-compartir.jpg`, de 1200 × 630, recortada de la foto de portada. Si no lleva firma, el autor es Omlab.
- Las páginas con migas (`app.html`) las llevan en cada idioma con sus nombres y direcciones: también lo hace `generar.py`.
- Imagen de compartir: `img/compartir.jpg` (español) y `img/compartir-<idioma>.jpg`, de 1200 × 630. Salen de `idiomas/compartir.html#<idioma>`, con una captura de Chrome a ese tamaño (`--headless --screenshot --window-size=1200,630`) pasada a JPG. Rehacerlas si cambia la frase de la portada o el cielo.
- Las insignias de cada idioma son las oficiales de Apple y de Google. Las dos cajas miden lo mismo (Kike, 29-12-2026): la de Apple va tal cual y la de Google se encoge sin deformarse dentro de una caja negra del mismo tamaño.

## Capturas por idioma y teléfonos que se recorren

- `img/<pantalla>.webp` es la captura en español y `img/<pantalla>-<idioma>.webp`, la de cada idioma (con `-m` al final, el tamaño pequeño). Las pone `generar.py`. Las de la sesión que amanece siguen en español.
- Programa y Progreso siguen más abajo de lo que cabe: el teléfono se queda fijo y su contenido sube con el scroll (`subidas()` en `riel.js`, `.riel` en `estilo.css`). `tira-` es el contenido entero, unido de varias capturas reales; `barras-` y `titulo-` son la hora, el menú y el título pequeño, que no se mueven.
- Las dos se ven enteras, hasta el final (Kike, 30-12-2026). Cada idioma tiene su largo: está en `idiomas/tiras.json` y en el `--rec` de `index.html` y `app.html`. `--vel`, en `estilo.css`, dice cuánto corre el contenido respecto a la página. Los amigos del final de Progreso son de ejemplo.
- **Repaso final (31-12-2026):** con las pantallas ya en vector se quitaron 169 imágenes que ninguna página pedía (`android-*`, `tira-*`, `barras-*`, `titulo-*`, `sesion-N*`, `tele-hoy/salon/sesion*`, `foto-mar*`, `foto-tren*` y `vision-amanecer`). Lo que se cuente de ellas más abajo es historia; se recuperan del historial de git.

## Verla en este ordenador

    python3 -m http.server 8417

y abrir http://localhost:8417

## Publicar un cambio

Lo que se sube a la rama `main` se publica solo en uno o dos minutos.

## Pendiente

- Poner el enlace real de la app en el App Store (dos sitios en `index.html` y dos en `app.html`; ahora apunta a la portada).
- Abierta a los buscadores desde el 1-1-2027 (Kike: «abrimos ya la web para buscadores»): las páginas ya no llevan `noindex`, salvo `404.html` y las dos de invitación, que se quedan fuera también del mapa del sitio.
- Pantallas de sesión con el amanecer de papel (1-1-2027): el teléfono de la portada y los de la página App ya no dibujan el cielo antiguo en vector (`#pant-cielo-N`), sino ocho fotogramas de la escena de papel (`img/papel/toma-1…8.webp`, 603 × 1311, con el horizonte más alto y el sol centrado, como en la app) y encima los textos y botones en vector (`#pant-sesion-encima`). `img/sesion.webp` es la captura real nueva montada en el marco oficial. Faltan por cambiar, a la espera de capturas: Mac, reloj, tele, Vision Pro y las listas de Programa.
- Hasta que las apps estén en las tiendas, todo punto de descarga dice «Próximamente» (Kike, 1-1-2027): un rótulo `.pronto` sobre las insignias, que no llevan enlace, y «Próximamente» en lugar de cada «Descargar para…» de `descargar.html`. Los datos para buscadores de la portada dicen `PreOrder`. Al publicar las apps: quitar los rótulos, volver a poner los enlaces reales de cada tienda y quitar `availability`.
- La portada lleva ya el botón de Google Play, que apunta a la portada de la tienda, y la web presenta las dos apps como ya publicadas (Kike, 29-12-2026). Cuando salga la de Android: poner el enlace real (dos sitios en `index.html` y dos en `app.html`).

## Normas

- Letra Inter. La insignia del App Store no se modifica ni se anima.
- Marcos de iPhone: solo los oficiales de Apple (Bezel-iPhone-18, de developer.apple.com/design/resources) y tal cual: sin sombras, reflejos, recortes, giros ni animación, y nada encima. El archivo del marco suelto no se guarda en este repositorio, porque su licencia no permite redistribuirlo: aquí solo van las capturas ya montadas. Para cambiar una captura hay que volver a montarla con el marco descargado (hueco de pantalla: 1206 × 2622 en x 72, y 69 de una imagen de 1350 × 2760).
- Marcos de iPad, Apple Watch y Mac: igual que los de iPhone (Bezel-iPad-Pro-(M5), Bezel-Apple-Watch-Series-11-2025 y Bezel-MacBook-Air-M5). Huecos: iPad de 11", 2420 × 1668 en x 110, y 106 de 2640 × 1880 (en vertical, 1668 × 2420 en 106, 110); reloj de 46 mm, 416 × 496 en 72, 192 de 560 × 880; MacBook Air de 13", 2560 × 1664 en 420, 288 de 3400 × 2240 (a pantalla completa, los 64 px de arriba van en negro). De momento, `ipad-*`, `mac-*` y `reloj-*` son capturas en español para todos los idiomas.
- Las normas de diseño y de marca están en el proyecto de la app (`docs/guias-apple.md`).

## Cookies y medición

`cookies.js` enseña el aviso de cookies en los seis idiomas y carga las herramientas solo con permiso, por separado: medición (Google Analytics y Ahrefs) y publicidad (Google Ads y el píxel de Meta). Sin permiso no se carga nada. El contenedor de Tag Manager no se carga, porque lleva otras herramientas (Kike, 29-12-2026). La elección se guarda doce meses en el navegador y se cambia en «Cookies», al pie. Las páginas de invitación no lo llevan.

Lo que hace cada herramienta está en `privacidad.html#web`. Si se añaden herramientas, hay que cambiar esa página y sus traducciones en el mismo paso.

## Condiciones

`condiciones.html` es la página de condiciones de uso y aviso legal, en los seis idiomas. El domicilio y el NIF del titular los escribe Kike con `poner-mis-datos.command` (doble clic); van en un bloque que el generador no traduce.

## Letra

Inter va en `letra/inter.woff2` (un archivo variable, grosores 400 a 700, letras latinas; licencia SIL Open Font) y cada página la pide con `preload`. La web ya no carga nada de Google Fonts.

## Formulario de contacto

`contacto.html` (en los seis idiomas) envía el mensaje a `/api/contacto`, un servicio de Cloudflare que está en `formulario/`. Comprueba los datos y los manda a info@omlab.es; no guarda nada.

Activado el 29-12-2026: `omlab.es` está dado de alta en Email Sending e info@omlab.es, verificado como destino. Si se cambia el servicio, publicarlo desde `formulario/` con `npx wrangler deploy` (no se publica solo con la web). El correo de siempre sigue en Hostinger: no activar Email Routing para `omlab.es` ni cambiar sus MX.

## Cómo habla la web de las apps

Como si las dos apps, iPhone y Android, ya estuvieran publicadas y completas: sin «próximamente», sin avisos de idioma y sin «desde la versión 1.1» (Kike, 30-12-2026). No se promociona hasta que lo estén.

## Fotos de la página App

`img/foto-*` e `img/postura-*` están creadas con GPT Image 2.6 en Higgsfield (31-12-2026): fotografía editorial, luz natural y personas de 25 a 54 años. `foto-tren`, `foto-parque`, `foto-cama` y la base de `tele-salon` las hizo Kike en Midjourney (31-12-2026) y marcan el estilo de las demás. No son personas reales: no presentarlas como usuarios de Omlab. Llevan auriculares (son meditadores nuevos, con voz guiada); en el salón, sin auriculares y con Omlab en la tele. `img/tele-salon*` es la misma foto con la captura real de Apple TV montada en la pantalla, una por idioma. `foto-mar` se rehízo con GPT Image 2.6 y `foto-tren` como guía de estilo. `img/foto-movil*` es un móvil sin marca (Apple no permite simular sus aparatos) con la captura real del reproductor montada, una por idioma y sin la isla de la cámara. No hay postura tumbada porque el método la desaconseja.

## Página App: contenido por aparato (31-12-2026)

- Cada sección de `app.html` lleva `data-de` con los aparatos que la enseñan (`iphone ipad mac watch tv android`); `app.js` oculta las demás al elegir en el menú. Sin `data-de`, sale en todos.
- El iPhone enseña la página completa. Los demás, su portada, dos fichas propias y la descarga; «Un solo pago», solo los de Apple.
- **Traducción pendiente a propósito (Kike, 31-12-2026):** la página App se traduce una sola vez, cuando esté cerrada en español. Hasta entonces, `en/ fr/ de/ it/ pt/` se quedan con la versión anterior: no ejecutar `generar.py` o devolver después esas carpetas a como estaban. Una primera traducción de estos textos ya está guardada en `idiomas/*.json`.
- Las capturas de Android (`img/android-*`) son reales, en los seis idiomas, con un borde sencillo: los marcos de Apple no se pueden usar para Android.
- «Cada función, de cerca» (`#funciones`, 31-12-2026): la app pantalla a pantalla, para iPhone y Android; dentro, `data-de` cambia la captura y las funciones que solo tiene uno de los dos. `img/camino` y `img/voces` se montan sobre el marco ya publicado de `hoy.webp`. Lo que dice sale del código de las apps: comprobarlo allí antes de cambiarlo.
- Amigos: se ve también el último día de práctica. Corregido en español en `app.html` y en las dos páginas de invitación; en los otros idiomas, al traducir.
- Movimiento con GSAP (31-12-2026, Kike aceptó su licencia gratuita, gsap.com/standard-license): `lib/gsap.min.js` y `lib/ScrollTrigger.min.js` (3.15.1, servidos desde aquí, sin CDN y sin quitarles su aviso de copyright) y `movimiento.js`, solo en `app.html`. Tres cosas: las tarjetas de «Cada función» se quedan fijas y la siguiente las cubre; titulares y fichas entran al asomar; y la sección `.sol`, antes de la descarga, donde el sol crece hasta ser el fondo gris de lo que viene. Con «Reducir movimiento» o sin JavaScript no se mueve nada y la página se ve entera.
- Más movimiento con GSAP (31-12-2026, a petición de Kike). **Home:** GSAP se sirve ya desde `lib/` en los seis idiomas (antes venía de jsDelivr; se quitó esa frase de la privacidad, también en `idiomas/*.json`); las cifras 8/56/10 cuentan al asomar y el texto de cada escena se deshace en el cielo al seguir bajando (`web.js`). **App:** «Encaja en tu vida» avanza solo, un apartado cada 7 s con su línea de avance y una imagen para cada uno (`.panel.gira`, `.visor`), con botón de pausa, parado fuera de la vista y a mano con «Reducir movimiento»; «Un solo pago» empieza dentro del sol de la tele a pantalla completa y, al bajar, se aleja hasta dejarla en su sitio (`#compra-universal.lejos`; `SOL` en `movimiento.js` es la posición del sol en `tele-hoy.webp`: si cambia esa imagen, hay que medirlo otra vez). Solo se mueve la tele, que es un dibujo propio: los marcos de Apple no se escalan, ni se apagan ni entran con movimiento (se quitó de las tarjetas de «Cada función» y de las entradas).
- «Cada función» en móvil (31-12-2026, Kike: «como cuando vas abriendo ventanas en iOS»): si una tarjeta no cabe en la pantalla, todas pasan a ser ventanas del alto de la pantalla (`.apila.ventana`), se quedan fijas arriba dejando ver el borde de las anteriores, su contenido corre por dentro al bajar y al final suben todas juntas. El recorrido de cada una va en un hueco vacío detrás de ella, no en un margen: con margen se sueltan a destiempo. En la home, si el bloque final no cabe sobre el pie (móviles bajos), se centra en la sección a pantalla completa (`.final.pantalla`).
- App (31-12-2026, Kike): la tele de «Un solo pago» es ahora un dibujo en vector dentro de `app.html` (`svg.tv`, copia de la captura `tele-hoy`, con iconos propios y sin `will-change`, para que se vea nítida al acercarse); sus textos van en español y habrá que traducirlos con el resto de la página. La sección del sol pasa a ser una transición entre dos fotografías, del metro (`img/sol-antes`, la de Midjourney de Kike) al mar (`img/sol-despues`): la segunda aparece por un círculo que nace en el centro, invisible hasta que crece (`clip-path` en `movimiento.js`).
- Repaso de velocidad y SEO (31-12-2026): la página App nacía con todos los aparatos a la vista y saltaba al esconderlos (Google medía un salto de 0,9). Ahora un script mínimo en la cabecera pone `con-js` y la hoja de estilos deja solo el iPhone hasta que `app.js` añade `listo`. Título, descripción y datos marcados (`WebPage` y `BreadcrumbList`) nuevos en `app.html`, solo en español hasta que se traduzca la página. En la home, los datos marcados nombran todos los sistemas y la oferta lleva su fecha final. `cookies.js` apunta en Analytics, con permiso, los toques en las tiendas y en «Descargar» (evento `descarga`).
- Empresas y blog rediseñados (31-12-2026, Kike), solo en español: los demás idiomas siguen con la versión anterior hasta que se traduzcan (hay que pasar el generador, que ahora no se ejecuta por la página App). Empresas (`.emp-*`) cita estudios y casos con su fuente: OMS (12.000 millones de jornadas, 1 billón de dólares), Vonderlin 2020 (56 ensayos), Bostock 2019 (238 empleados, app), Wolever 2012 (239 empleados de Aetna), SAP según Reuters 2018 y Fleming 2024 (Oxford) como contrapunto. No añadir cifras sin comprobarlas en la fuente: las de Aetna que circulan (62 minutos, 3.000 dólares) no se pudieron verificar y no están. El blog (`.blog-*`) pasa a tarjetas con foto, y cada artículo lleva foto de cabecera y tiempo de lectura.
- Artículo nuevo `blog-meditar-en-el-trabajo.html` (31-12-2026), solo en español y sin firma: no lleva el salto automático de idioma, ni enlaces a otros idiomas, ni selector de idioma, porque aún no tiene traducciones. Al traducirlo, añadirlo a la lista de `idiomas/generar.py`, devolverle esas piezas y regenerar el mapa (ahora tiene una línea puesta a mano en `sitemap.xml`).
- Preguntas frecuentes, Compatibilidad y Manifiesto rediseñados (31-12-2026, Kike), solo en español. Preguntas va en desplegables por temas (`.faq-grupo`); `idiomas/generar.py` saca ahora los datos marcados de los desplegables y, si no hay, de los títulos (Soporte). Compatibilidad usa tarjetas con los mismos textos; conserva `id="compra-universal"`. El Manifiesto es una carta larga firmada «El equipo de Omlab» (antes, Kike Riera), con citas grandes y la foto del mar (`.carta*`).
- App, «Un solo pago» (31-12-2026, Kike): antes de alejarse de la tele, una frase (`.lejos-texto`) se enciende palabra a palabra sobre el sol a pantalla completa y aguanta hasta que el sol, al encogerse, mide el 85 % del ancho; luego se funde. Sin movimiento no se enseña. Solo en español.
- Pantallas en vector (31-12-2026, Kike: «vector siempre que se pueda»). En la fila de «Un solo pago», la pantalla del Mac y la del reloj son un dibujo en vector (`svg.vec`) colocado solo en el hueco de la pantalla; el marco de Apple sigue siendo la imagen de siempre, sin tocar (`.marco` en `estilo.css`, con los huecos en porcentaje). Faltan el iPad y el iPhone de esa fila y el resto de capturas. Sus textos van en español.

## Traducción completa (31-12-2026)

Toda la web está en los seis idiomas, también App, Empresas, Manifiesto, Preguntas, Compatibilidad y el artículo «Meditar en el trabajo». `idiomas/generar.py` recoge además `h4`, `dt`, `blockquote`, `small` y los textos de los dibujos (`text`), y corrige las rutas de `lib/` y `movimiento.js`. Los nombres de pantallas y botones son los de la app en cada idioma. La tele dibujada ajusta sola sus pestañas y botones al largo del texto (`app.js`, `data-pest` y `data-boton`). Las capturas de iPad, Mac y reloj siguen en español en todos los idiomas.
- Pantallas en vector, segunda tanda (31-12-2026): el iPad (Progreso) y el iPhone (Hoy) de la fila «Un solo pago». La pantalla Hoy está dibujada una sola vez, como molde (`svg.moldes`, `#pant-hoy`), para poder reutilizarla en las demás apariciones. Sus textos salen de la app en cada idioma; las pestañas del iPad y el botón de compartir se centran solos (`app.js`, `data-ip`). Falta el resto de capturas.

## Pantallas en vector, tercera tanda: moldes (31-12-2026)

Cada pantalla dibujada es un «molde» (`<symbol id="pant-…">`) que va una sola vez al principio de `app.html`, dentro de `<svg class="moldes">`. Donde antes había una captura hay ahora `<span class="marco h-iphone|h-ipad|h-mac|h-watch">` con la imagen del marco de siempre y un `<svg class="vec"><use href="#pant-…"/></svg>` encima del hueco de la pantalla. Así una misma pantalla se reutiliza en varios sitios y sus textos se traducen una vez. Hechas: Hoy, Programa, Progreso, El camino, Sesión, Voz y Diario del iPhone; Progreso del iPad; sesión del Mac; cuenta atrás del reloj. Los textos salen de la app (`Localizable.xcstrings` y `contenido-*.json`). Los retratos de las voces son `img/voz-emma.webp` y `img/voz-martin.webp`. Los teléfonos cuyo cielo se funde o cuya pantalla se desliza siguen con captura.

Cuarta tanda (31-12-2026): Hoy, Programa y Progreso del iPad (horizontal y vertical), Hoy del Mac, la sesión del día y el resumen del reloj, y la sesión de la tele. La tele no lleva marco: es `<svg class="vsolo"><use href="#pant-tele-sesion"/></svg>`, y la pantalla Hoy de la tele reutiliza el dibujo grande de «Un solo pago» (`<g id="tv-hoy">`). `app.js` mide los textos de la tele con un lienzo, así que también se ajustan cuando está escondida. Los huecos nuevos son `h-ipad-ancho` y `vsolo`.

Quinta tanda (31-12-2026): las cinco pantallas de Android (Hoy, Programa, El camino, Voz y reproductor) son `<svg class="vmovil">` con el borde sencillo de siempre, sin marco. Dentro de una tarjeta `.propia`, los marcos y los dibujos se centran igual que antes las imágenes.

Sexta tanda (31-12-2026): lo que se mueve también es vector. El amanecer del teléfono son 15 cielos `#pant-cielo-N` (colores sacados de las capturas) con los textos una sola vez encima (`.v-encima`); las listas de Programa y Progreso son `#pant-tira-…`, con `--rec` igual en todos los idiomas. Las imágenes `sesion-N`, `tira-…`, `titulo-…` y `barras-…` ya no se usan.

## Página no encontrada

GitHub Pages enseña `404.html` en cualquier dirección que no existe, también dentro de `/en/`, `/fr/`… Lleva `<base href="/">` para que todo cargue desde cualquier profundidad y, si toca otro idioma, pasa a `/en/404.html`, `/fr/404.html`… Se traduce con `generar.py` como las demás, pero no va en el mapa del sitio y su `noindex` se queda también al lanzar.

## Licencias para empresas

`empresas.html` (31-12-2026, Kike) dice que la app es gratis para el equipo hasta el 31-3-2027 y da los precios desde el 1-4-2027, por persona y con IVA: 1 a 9, 19,99 €; 10 a 49, 15,99 €; 50 a 199, 12,99 €; 200 o más, 9,99 €. El 1-4-2027 hay que quitar la sección de la oferta gratis. No explica cómo se activa la app en cada empleado hasta que Apple y Google confirmen la vía.

## Página Descargar

`descargar.html` (31-12-2026, idea de Kike): un enlace por aparato, agrupados en Apple, Android y Windows. El código QR que la abre no va en la página (Kike, 31-12-2026): está en Drive, «Código QR», para imprimir. A ella llevan todos los botones «Descargar» del menú y el pie. Los enlaces van a la portada de cada tienda: al publicar cada app hay que poner su ficha (`apps.apple.com/es/`, `play.google.com/store/apps`, `apps.microsoft.com`), aquí, en las demás páginas y en las claves de `idiomas/*.json` que los llevan. No cambiar la dirección de la página: el QR dejaría de funcionar. `cookies.js` apunta los toques, también los de Windows (`microsoft_store`).

Al añadir un aparato o cambiar un requisito, revisar a la vez `app.html`, `descargar.html`, `compatibilidad.html` (tarjetas, «Un solo pago», descripción y marcas del pie), `preguntas.html`, `soporte.html`, `novedades.html`, `privacidad.html`, `condiciones.html` y `operatingSystem` en `index.html`. El 31-12-2026 faltaban Windows y Vision Pro en Compatibilidad.

## Página Marca y prensa

`marca.html` (31-12-2026, Kike) lleva a la web el manual de marca de Figma. Desde el 31-12-2026 incluye el eslogan, «Meditar es de valientes», y «Usar la marca» (el nombre, junto a otras marcas y las pantallas). Prensa es un apartado suyo (`#prensa`), no una página aparte; los dos enlaces están en el pie. Estilos `.mk-*` en `estilo.css`; `marca.js` lleva la portada animada (el azul se cierra y descubre tres fotografías a pantalla completa, con paralaje; Kike, 31-12-2026), copiar colores y textos y las muestras de voz. Sin GSAP o con «Reducir movimiento», la portada queda quieta, con las fotos una debajo de otra. Cada foto va en dos cortes: `foto-<nombre>-xl.webp` (apaisado) y `foto-<nombre>-v.webp` (vertical, para el móvil).

- Si cambia el manual o un color, una medida o un estilo de la app, cambiarlo también aquí.
- `descargas/`: `omlab-logotipos.zip`, `omlab-icono.zip` y `omlab-pantallas-<idioma>.zip` (`generar.py` pone el del idioma). Las pantallas son las de la web, dibujadas en vector a partir de la app: no llamarlas «capturas reales». Si cambian las pantallas, rehacer los seis. Las fotografías no se incluyen.
- `img/medalla-N-oro.svg` y `medalla-N-plata.svg` son las etapas de El camino, con el mismo dibujo que `IconoEtapa` en la app (`Camino.swift`). La novena es siempre de oro. Si cambia allí, cambiarlo aquí.
- La calle, la ropa, la bolsa y la acreditación están solo en el manual, no en la web (Kike, 31-12-2026).
- Portada (Kike, 31-12-2026): `foto-tren-sol`, `foto-pausa` y `foto-playa` son fotos reales de Pexels (9197443, 6648578 y 5844377), de uso libre. En `foto-playa-v` se ha alargado la arena por abajo para dejar sitio a la frase.
- Frases de apoyo (Kike, 31-12-2026), una por página y siempre por debajo del eslogan: «Si buscas silencio, has llegado al lugar correcto» en Inicio, «Construye tu hábito en 8 semanas y llévalo contigo para siempre» en App y «Meditar a tu ritmo, sin suscripciones ni ataduras» en Descargar.
- Las traducciones del eslogan que hay en `idiomas/` son las oficiales (Kike, 31-12-2026): no cambiarlas.
- «Los tres miedos» (`#miedos`) son textos de Kike y van sin enlace hasta nueva orden (31-12-2026). La cita del Dr. José Luis Marín la ha validado Kike.
- `img/icono-tele.svg` es el icono real del Apple TV, con el logotipo entero (1280×768). También va en `omlab-icono.zip`.
- Los símbolos de Apple (SF Symbols) no se dibujan aquí: su licencia no lo permite.
- Ilustraciones del blog y de Marca (Kike, 1-1-2027: «actualizar el manual brand y las ilustraciones de la web, todas»): colección suya hecha en Midjourney. Van como imagen y no en vector, porque al vectorizarlas «pierden magia». Blog: `img/dibujo-{pausa,mente,postura,silencio}.webp`; Marca: `img/ilustracion-*.webp`; cada una con su versión `-m` para el móvil. Para compartir, `dibujo-*-compartir-2.jpg` (1200 × 630; la de «mente», `-3`). La del cerebro (068) la descartó Kike: no usarla. Originales en `~/Code/Omlab-generador/coleccion-midjourney-1-1-2027`. Los dibujos en vector de antes están en el historial y en el repositorio de la app.

Color de Omlab (Kike, 1-1-2027): #234084, en lugar del cian #00DDFF. De relleno, con letra blanca; sobre negro, el tono claro #7298E2 (`--marca-clara`). Las pantallas de la app y las piezas del apartado «Sistema de diseño» de `marca.html` siguen en cian hasta que Kike lo cambie en la app.
