#!/usr/bin/env python3
"""Hace las páginas en inglés, francés, alemán, italiano y portugués a partir de las españolas.

Uso, desde la carpeta del proyecto:
  python3 idiomas/generar.py          escribe en/, fr/, de/, it/ y pt/
  python3 idiomas/generar.py textos   enseña los textos numerados de cada página

Las traducciones están en idiomas/<idioma>.json: cada texto en español y su traducción.
Si cambia un texto en español y falta su traducción, avisa y no escribe nada.
No editar a mano las páginas de en/, fr/, de/, it/ y pt/: se pierde al volver a generarlas.
"""
import json, pathlib, re, sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
TIRAS = json.loads((RAIZ / "idiomas" / "tiras.json").read_text())  # recorrido y alto de Programa y Progreso en cada idioma
PAGINAS = ["index.html", "app.html", "soporte.html", "privacidad.html", "condiciones.html", "contacto.html",
           "manifiesto.html", "novedades.html", "preguntas.html", "compatibilidad.html", "empresas.html", "descargar.html", "marca.html",
           "blog.html", "blog-meditar-en-el-trabajo.html", "blog-mente-en-blanco.html", "blog-como-sentarte.html", "blog-la-voz-se-calla.html",
           "404.html"]  # la de «no encontrada»: se traduce, pero no va en el mapa del sitio
IDIOMAS = {"en": "en_US", "fr": "fr_FR", "de": "de_DE", "it": "it_IT", "pt": "pt_BR"}
BLOQUE = r"<(?:p|h[1-3]|li|ul|div|img|article|button|a class=\"insignia|span class=\"v-)"
TEXTO = re.compile(r"(<(title|h1|h2|h3|h4|p|li|dt|dd|button|blockquote|small|text)\b[^>]*>)((?:(?!" + BLOQUE + r").)*?)(</\2>)", re.S)
ENLACE = re.compile(r"(<nav\b.*?</nav>)", re.S)
ATRIBUTO = re.compile(r'((?:\balt|aria-label|data-escuchar|data-parar)=")([^"]+)(")')
META = re.compile(r'(<meta (?:name|property)="(?:description|og:title|og:description|og:image:alt)" content=")([^"]+)(")')
DATOS = re.compile(r'("(?:description|alternateName)":")([^"]+)(")')
LD = re.compile(r'(<script type="application/ld\+json">)(.*?)(</script>)', re.S)
FAQ = re.compile(r"<!-- datos -->.*?<!-- /datos -->", re.S)
NOMBRE = {"en": "English", "fr": "Français", "de": "Deutsch", "it": "Italiano", "pt": "Português"}
ETIQUETA = {"es": "es", "en": "en", "fr": "fr", "de": "de", "it": "it", "pt": "pt-BR"}
ARTICULO = re.compile(r"<!-- articulo -->.*?<!-- /articulo -->", re.S)
# Artículos del blog y el día en que se publicó cada uno. Uno nuevo se añade aquí, además de en PAGINAS.
PUBLICADO = {"blog-meditar-en-el-trabajo.html": "2026-12-31", "blog-mente-en-blanco.html": "2026-12-30",
             "blog-como-sentarte.html": "2026-12-30", "blog-la-voz-se-calla.html": "2026-12-30"}
MENU = re.compile(r"<!-- menu -->.*?<!-- /menu -->", re.S)


def recorre(html, f):
    """Pasa cada texto traducible por f y devuelve la página resultante."""
    menu = MENU.search(html).group(0)
    html = html.replace(menu, "@@MENU@@")
    html = ATRIBUTO.sub(lambda m: m[1] + f(m[2]) + m[3], html)
    html = META.sub(lambda m: m[1] + f(m[2]) + m[3], html)
    html = DATOS.sub(lambda m: m[1] + f(m[2]) + m[3], html)
    html = ENLACE.sub(lambda n: re.sub(r"(<a\b[^>]*>)([^<]+)(</a>)", lambda m: m[1] + f(m[2]) + m[3], n[0]), html)
    html = TEXTO.sub(lambda m: m[1] + f(m[3]) + m[4] if m[3].strip() else m[0], html)
    return html.replace("@@MENU@@", menu)


def lee(pagina):
    return (RAIZ / pagina).read_text(encoding="utf-8")


def textos():
    vistos = {}
    for p in PAGINAS:
        recorre(lee(p), lambda t: vistos.setdefault(t, p) and t)
    return vistos


def limpio(t):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", t)).strip()


def preguntas(h, idioma):
    """Datos marcados de las páginas de soporte y de preguntas: cada título con su respuesta, tal como se leen en la página."""
    cuerpo = re.search(r"<main\b.*?</main>", h, re.S)[0]
    # Preguntas frecuentes va en desplegables; Soporte, en títulos seguidos.
    pares = re.findall(r"<summary>(.*?)</summary>(.*?)</details>", cuerpo, re.S) or re.findall(r"<h2>(.*?)</h2>(.*?)(?=<h2>|</main>)", cuerpo, re.S)
    d = {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": ETIQUETA[idioma],
         "mainEntity": [{"@type": "Question", "name": limpio(q), "acceptedAnswer": {"@type": "Answer", "text": limpio(r)}} for q, r in pares]}
    bloque = '<!-- datos --><script type="application/ld+json">' + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + "</script><!-- /datos -->"
    return FAQ.sub(lambda m: bloque, h)


def articulo(h, idioma, pagina):
    """Datos marcados de un artículo del blog: título, entrada, foto, autor y fecha, tal como se leen en la página."""
    dato = lambda patron: re.search(patron, h, re.S)[1]
    url = "https://www.omlab.es/" + ("" if idioma == "es" else idioma + "/") + pagina
    firma = re.search(r'<p class="firma">(.*?)</p>', h, re.S)  # si el artículo no va firmado, el autor es Omlab
    d = {"@context": "https://schema.org", "@type": "BlogPosting", "@id": url + "#articulo", "url": url, "mainEntityOfPage": url,
         "headline": limpio(dato(r"<h1[^>]*>(.*?)</h1>")), "description": dato(r'<meta name="description" content="([^"]+)"'),
         "image": dato(r'<meta property="og:image" content="([^"]+)"'), "datePublished": PUBLICADO[pagina], "inLanguage": ETIQUETA[idioma],
         "author": {"@type": "Person", "name": limpio(firma[1])} if firma else {"@type": "Organization", "name": "Omlab", "url": "https://www.omlab.es/"},
         "publisher": {"@type": "Organization", "name": "Omlab", "url": "https://www.omlab.es/", "logo": "https://www.omlab.es/img/icono-512.png"}}
    bloque = '<!-- articulo --><script type="application/ld+json">' + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + "</script><!-- /articulo -->"
    if ARTICULO.search(h):
        return ARTICULO.sub(lambda m: bloque, h)
    return h.replace("</head>", bloque + "\n</head>", 1)


def mapa():
    """sitemap.xml, con las versiones de cada página en los demás idiomas."""
    def url(i, p):
        return "https://www.omlab.es/" + ("" if i == "es" else i + "/") + ("" if p == "index.html" else p)
    filas = []
    for i in ETIQUETA:
        for p in PAGINAS:
            if p == "404.html":
                continue
            otras = "".join(f'<xhtml:link rel="alternate" hreflang="{j}" href="{url(j, p)}"/>' for j in ETIQUETA)
            otras += f'<xhtml:link rel="alternate" hreflang="x-default" href="{url("es", p)}"/>'
            filas.append(f"  <url><loc>{url(i, p)}</loc>{otras}</url>")
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
            + "\n".join(filas) + "\n</urlset>\n")


def genera(idioma, pagina, trad):
    h = recorre(lee(pagina), lambda t: trad[t])
    # Solo las páginas españolas miran el idioma del navegador: a las demás se llega ya elegido.
    h = re.sub(r"<!-- auto -->.*?<!-- /auto -->\n", "", h, flags=re.S)
    h = h.replace('<html lang="es">', f'<html lang="{"pt-BR" if idioma == "pt" else idioma}">').replace('content="es_ES"', f'content="{IDIOMAS[idioma]}"')
    h = h.replace('<base href="/">', f'<base href="/{idioma}/">')
    nombre = "" if pagina == "index.html" else pagina
    for a in ('rel="canonical" href="', 'property="og:url" content="'):
        h = h.replace(a + "https://www.omlab.es/" + nombre, a + f"https://www.omlab.es/{idioma}/" + nombre)
    # Los archivos comunes están una carpeta más arriba.
    h = re.sub(r'((?:src|href|poster|data-audio)=")(img/|audio/|letra/|lib/|descargas/|marca\.js|movimiento\.js|estilo\.css|papel\.css|papel\.js|luz\.js|web-papel\.js|cielo\.js|web\.js|riel\.js|app\.js|idioma\.js|cookies\.js|contacto\.js|favicon\.ico)', r"\1../\2", h)
    h = re.sub(r"(srcset=\")([^\"]+)", lambda m: m[1] + m[2].replace("img/", "../img/"), h)
    h = h.replace("app-store-es.svg", f"app-store-{idioma}.svg").replace("google-play-es.png", f"google-play-{idioma}.png")
    h = h.replace("https://apps.apple.com/es/", "https://apps.apple.com/")
    h = h.replace("omlab-pantallas-es.zip", f"omlab-pantallas-{idioma}.zip")
    # Muestras de voz: las del idioma si están grabadas; si no, las españolas.
    for voz in ("emma", "martin"):
        if (RAIZ / "audio" / f"muestra-{voz}-{idioma}.mp3").exists():
            h = h.replace(f"audio/muestra-{voz}.mp3", f"audio/muestra-{voz}-{idioma}.mp3")
    # Capturas de la app en su idioma. Las tiras largas (Programa y Progreso), solo si existen; si no, la captura queda quieta.
    for cap in ("hoy", "programa", "diario", "progreso"):
        h = re.sub(rf"img/{cap}(-m)?\.webp", rf"img/{cap}-{idioma}\1.webp", h)
        if (RAIZ / "img" / f"tira-{cap}-{idioma}.webp").exists():
            h = re.sub(rf"img/tira-{cap}(-m)?\.webp", rf"img/tira-{cap}-{idioma}\1.webp", h)
            # Cada idioma tiene su largo: se cambian el recorrido y el alto de la imagen.
            es, suyo = TIRAS["es"][cap], TIRAS[idioma][cap]
            h = h.replace(f"--rec:{es[0]}", f"--rec:{suyo[0]}").replace(f'height="{es[1]}"', f'height="{suyo[1]}"')
            h = h.replace(f"img/titulo-{cap}.webp", f"img/titulo-{cap}-{idioma}.webp").replace(f"img/barras-{cap}.webp", f"img/barras-{cap}-{idioma}.webp")
        else:
            h = re.sub(rf'class="riel con-tira" (data-riel="{cap}">.*?)<!-- tira -->.*?<!-- /tira -->', r'class="riel" \1', h, flags=re.S)
    # Pantallas de la página App: la del idioma si existe; si no, la española.
    h = re.sub(r"img/pant/([a-z0-9-]+)\.webp", lambda m: f"img/pant/{m[1]}-{idioma}.webp" if (RAIZ / "img/pant" / f"{m[1]}-{idioma}.webp").exists() else m[0], h)
    h = h.replace("<span>LPM</span>", "<span>BPM</span>")
    h = re.sub(r"img/android-(hoy|programa|camino|voces)(-m)?\.webp", rf"img/android-\1-{idioma}\2.webp", h)
    h = re.sub(r"img/foto-movil(-m)?\.webp", rf"img/foto-movil-{idioma}\1.webp", h)
    h = re.sub(r"img/tele-(hoy|sesion|salon)(-m)?\.webp", rf"img/tele-\1-{idioma}\2.webp", h)
    # Imagen de compartir con el texto en su idioma, y los demás idiomas como alternativos.
    h = h.replace("https://www.omlab.es/img/compartir.jpg", f"https://www.omlab.es/img/compartir-{idioma}.jpg")
    h = h.replace(f'<meta property="og:locale:alternate" content="{IDIOMAS[idioma]}">', '<meta property="og:locale:alternate" content="es_ES">')
    # Datos marcados: la página, en su idioma y con su dirección.
    def datos(m):
        d = json.loads(m[2])
        for nodo in d.get("@graph", []):
            if nodo.get("@type") == "WebPage":
                nodo.update({"@id": f"https://www.omlab.es/{idioma}/{nombre}#pagina", "url": f"https://www.omlab.es/{idioma}/{nombre}", "inLanguage": ETIQUETA[idioma],
                             "name": re.search(r"<title>(.*?)</title>", h)[1]})
            if nodo.get("@type") == "BreadcrumbList":  # las migas, con los nombres y las direcciones de su idioma
                for paso in nodo["itemListElement"]:
                    paso["name"] = trad.get(paso["name"], paso["name"])
                    paso["item"] = paso["item"].replace("https://www.omlab.es/", f"https://www.omlab.es/{idioma}/", 1)
        return m[1] + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + m[3]
    h = LD.sub(datos, h, count=1) if "<!-- datos -->" not in h else preguntas(h, idioma)
    if pagina in PUBLICADO:
        h = articulo(h, idioma, pagina)
    if idioma == "fr":
        h = h.replace('width="180" height="60"', 'width="190" height="60"')

    def menu(m):
        s = m[0].replace(' aria-current="true"', "").replace("Idioma: español", trad["Idioma: español"]).replace("<span>Español</span>", f"<span>{NOMBRE[idioma]}</span>")
        s = re.sub(r'href="(?:\./)?([^"]*)"( lang="(\w+)")', lambda k: f'href="../{k[1]}"{k[2]}' if k[3] != idioma else f'href="{nombre or "./"}"{k[2]} aria-current="true"', s)
        return s
    h = MENU.sub(menu, h)
    return h.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n<!-- Página generada con idiomas/generar.py. No editar a mano. -->\n", 1)


if __name__ == "__main__":
    es = textos()
    if sys.argv[1:] == ["textos"]:
        for i, (t, p) in enumerate(es.items()):
            print(i, p[:3], repr(t))
        sys.exit()
    paginas, faltan = {}, []
    for idioma in IDIOMAS:
        trad = json.loads((RAIZ / "idiomas" / f"{idioma}.json").read_text(encoding="utf-8"))
        falta = [t for t in [*es, "Idioma: español"] if not trad.get(t)]
        faltan += [f"{idioma}: {t}" for t in falta]
        if not falta:
            for p in PAGINAS:
                paginas[RAIZ / idioma / p] = genera(idioma, p, trad)
    if faltan:
        sys.exit("Faltan traducciones, no se ha escrito nada:\n" + "\n".join(faltan))
    for p in ("soporte.html", "preguntas.html"):
        paginas[RAIZ / p] = preguntas(lee(p), "es")
    for p in PUBLICADO:
        paginas[RAIZ / p] = articulo(lee(p), "es", p)
    paginas[RAIZ / "sitemap.xml"] = mapa()
    for ruta, h in paginas.items():
        ruta.parent.mkdir(exist_ok=True)
        ruta.write_text(h, encoding="utf-8")
    print(len(paginas) - 3 - len(PUBLICADO), "páginas escritas, más los datos de soporte.html, preguntas.html y los artículos del blog, y sitemap.xml")
