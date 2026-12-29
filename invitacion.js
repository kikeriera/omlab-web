// Invitaciones de Amigos en el idioma del móvil de quien las abre.
// La página está escrita en español; si el móvil usa otro de los idiomas de la web, se cambian los textos.
// Los nombres coinciden con los de la app («etapas del camino», «días seguidos»): no cambiarlos sin mirar allí.
(function () {
  var T = {
    en: {
      titulo: "Invitation · Omlab",
      h1: "You’re invited to meditate",
      entrada: "Someone wants to meditate with you in Omlab. If you accept, you’ll see each other’s name, week of the program, stages of the path, and days in a row. Nothing else.",
      abrir: "Open the invitation in Omlab",
      roto: "This link is incomplete. Ask the person who sent it to send it again.",
      ayuda: "If it doesn’t open",
      iphone: "The invitation opens with the Omlab app on an iPhone. If you don’t have it yet, install it first and tap the link you were sent again.",
      android: "The invitation opens with the Omlab app on an Android phone. If you don’t have it yet, install it first and tap the link you were sent again.",
      soporte: "Support", privacidad: "Privacy", logo: "Omlab, go to the home page", nav: "Help"
    },
    fr: {
      titulo: "Invitation · Omlab",
      h1: "Vous êtes invité à méditer",
      entrada: "Quelqu’un souhaite méditer avec vous dans Omlab. Si vous acceptez, chacun verra le nom, la semaine du programme, les étapes du chemin et les jours d’affilée de l’autre. Rien d’autre.",
      abrir: "Ouvrir l’invitation dans Omlab",
      roto: "Ce lien est incomplet. Demandez à la personne qui vous l’a envoyé de vous le renvoyer.",
      ayuda: "Si elle ne s’ouvre pas",
      iphone: "L’invitation s’ouvre avec l’app Omlab sur un iPhone. Si vous ne l’avez pas encore, installez-la d’abord, puis touchez de nouveau le lien que vous avez reçu.",
      android: "L’invitation s’ouvre avec l’app Omlab sur un téléphone Android. Si vous ne l’avez pas encore, installez-la d’abord, puis touchez de nouveau le lien que vous avez reçu.",
      soporte: "Assistance", privacidad: "Confidentialité", logo: "Omlab, aller à l’accueil", nav: "Aide"
    },
    de: {
      titulo: "Einladung · Omlab",
      h1: "Du wurdest zum Meditieren eingeladen",
      entrada: "Jemand möchte mit dir in Omlab meditieren. Wenn du annimmst, seht ihr voneinander den Namen, die Woche des Programms, die Etappen des Weges und die Tage in Folge. Sonst nichts.",
      abrir: "Einladung in Omlab öffnen",
      roto: "Dieser Link ist unvollständig. Bitte die Person, die ihn dir geschickt hat, ihn noch einmal zu senden.",
      ayuda: "Wenn sie sich nicht öffnet",
      iphone: "Die Einladung öffnet sich mit der Omlab-App auf einem iPhone. Wenn du sie noch nicht hast, installiere sie zuerst und tippe dann noch einmal auf den Link, den du bekommen hast.",
      android: "Die Einladung öffnet sich mit der Omlab-App auf einem Android-Telefon. Wenn du sie noch nicht hast, installiere sie zuerst und tippe dann noch einmal auf den Link, den du bekommen hast.",
      soporte: "Support", privacidad: "Datenschutz", logo: "Omlab, zur Startseite", nav: "Hilfe"
    },
    it: {
      titulo: "Invito · Omlab",
      h1: "Hai ricevuto un invito a meditare",
      entrada: "Qualcuno vuole meditare con te in Omlab. Se accetti, vedrete l’uno dell’altro il nome, la settimana del programma, le tappe del cammino e i giorni di fila. Nient’altro.",
      abrir: "Apri l’invito in Omlab",
      roto: "Questo link è incompleto. Chiedi a chi te l’ha inviato di mandartelo di nuovo.",
      ayuda: "Se non si apre",
      iphone: "L’invito si apre con l’app Omlab su un iPhone. Se non ce l’hai ancora, installala prima e tocca di nuovo il link che hai ricevuto.",
      android: "L’invito si apre con l’app Omlab su un telefono Android. Se non ce l’hai ancora, installala prima e tocca di nuovo il link che hai ricevuto.",
      soporte: "Assistenza", privacidad: "Privacy", logo: "Omlab, vai all’inizio", nav: "Aiuto"
    },
    pt: {
      titulo: "Convite · Omlab",
      h1: "Você recebeu um convite para meditar",
      entrada: "Alguém quer meditar com você na Omlab. Se você aceitar, um verá do outro o nome, a semana do programa, as etapas do caminho e os dias seguidos. Nada mais.",
      abrir: "Abrir o convite na Omlab",
      roto: "Este link está incompleto. Peça a quem enviou que mande de novo.",
      ayuda: "Se não abrir",
      iphone: "O convite abre com o app Omlab em um iPhone. Se você ainda não tem o app, instale primeiro e toque de novo no link que recebeu.",
      android: "O convite abre com o app Omlab em um celular Android. Se você ainda não tem o app, instale primeiro e toque de novo no link que recebeu.",
      soporte: "Suporte", privacidad: "Privacidade", logo: "Omlab, ir para o início", nav: "Ajuda"
    }
  };
  // El primer idioma del móvil que tenga la web; si es español o no hay ninguno, se queda en español, como la app.
  var lista = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "es"];
  var id = "es";
  for (var i = 0; i < lista.length; i++) {
    var c = String(lista[i]).slice(0, 2).toLowerCase();
    if (c === "es" || T[c]) { id = c; break; }
  }
  if (id === "es") return;
  var t = T[id];
  document.documentElement.lang = id === "pt" ? "pt-BR" : id;
  document.title = t.titulo;
  var nodos = document.querySelectorAll("[data-t]");
  for (var n = 0; n < nodos.length; n++) {
    var k = nodos[n].getAttribute("data-t");
    if (k === "abre") k = document.body.getAttribute("data-aparato") === "android" ? "android" : "iphone";
    if (t[k]) nodos[n].textContent = t[k];
  }
  var marcas = document.querySelectorAll("[data-t-aria]");
  for (var m = 0; m < marcas.length; m++) marcas[m].setAttribute("aria-label", t[marcas[m].getAttribute("data-t-aria")]);
  // Inicio, soporte y privacidad, en el mismo idioma.
  var enlaces = document.querySelectorAll("a[data-pagina]");
  for (var e = 0; e < enlaces.length; e++) enlaces[e].setAttribute("href", id + "/" + enlaces[e].getAttribute("data-pagina"));
})();
