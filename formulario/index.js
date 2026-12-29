// Formulario de contacto de omlab.es. No guarda nada: comprueba el mensaje y lo manda por correo a info@omlab.es.
const DESTINO = "info@omlab.es", REMITENTE = "formulario@omlab.es", WEB = "https://www.omlab.es";
const IDIOMAS = ["en", "fr", "de", "it", "pt"];

const linea = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);

export default {
  async fetch(peticion, env) {
    if (peticion.method !== "POST") return new Response("Método no permitido", { status: 405, headers: { Allow: "POST" } });
    if (peticion.headers.get("Origin") !== WEB) return new Response("Origen no permitido", { status: 403 });

    let ruta = "/";
    try { ruta = new URL(peticion.headers.get("Referer")).pathname; } catch {}
    const idioma = IDIOMAS.find((i) => ruta.startsWith(`/${i}/`)) || "es";
    const conJs = (peticion.headers.get("Accept") || "").includes("application/json");
    // Con JavaScript, la página enseña el resultado; sin él, se vuelve a ella con el aviso a la vista.
    const responde = (estado, aviso) => conJs
      ? Response.json({ ok: estado === 200 }, { status: estado })
      : new Response(null, { status: 303, headers: { Location: `${WEB}${idioma === "es" ? "" : "/" + idioma}/contacto.html#${aviso}` } });

    if (Number(peticion.headers.get("Content-Length") || 0) > 60000) return responde(413, "error");
    const quien = peticion.headers.get("CF-Connecting-IP") || "sin-ip";
    if (!(await env.LIMITE.limit({ key: quien })).success) return responde(429, "error");

    let datos;
    try { datos = await peticion.formData(); } catch { return responde(400, "error"); }
    // Casilla oculta: una persona no la ve; si llega rellena, es un robot. Se le dice que sí y no se envía.
    if (datos.get("web")) return responde(200, "enviado");

    const nombre = linea(datos.get("nombre"), 100), correo = linea(datos.get("correo"), 200);
    const mensaje = String(datos.get("mensaje") ?? "").trim().slice(0, 5000);
    if (!mensaje || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(correo)) return responde(400, "error");

    try {
      await env.CORREO.send({
        to: DESTINO,
        from: { email: REMITENTE, name: "Formulario de Omlab" },
        replyTo: correo,
        subject: `Mensaje de ${nombre || correo} desde omlab.es`,
        text: `${mensaje}\n\n--\nNombre: ${nombre || "(no lo ha puesto)"}\nCorreo: ${correo}\nIdioma de la página: ${idioma}\n\nPara contestar, responde a este correo.`,
      });
    } catch (e) { console.error("No se ha enviado:", e.code, e.message); return responde(502, "error"); } // solo el motivo, sin datos de quien escribe
    return responde(200, "enviado");
  },
};
