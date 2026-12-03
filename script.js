(function () {
  "use strict";

  var CAS_CONA = "Europe/Ljubljana";
  var ODPRTO_OD = 9, ODPRTO_DO = 17; // pon.–pet.

  // Trenutni datum, dan in ura v Ljubljani, ne glede na nastavitve obiskovalca
  function zdajVLjubljani() {
    var deli = {};
    new Intl.DateTimeFormat("en-GB", {
      timeZone: CAS_CONA, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short"
    }).formatToParts(new Date()).forEach(function (p) { deli[p.type] = p.value; });
    var dnevi = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      datum: deli.year + "-" + deli.month + "-" + deli.day,
      dan: dnevi[deli.weekday],
      ura: Number(deli.hour) + Number(deli.minute) / 60
    };
  }

  function lepDatum(iso) {
    return new Intl.DateTimeFormat("sl-SI", { weekday: "long", day: "numeric", month: "long" })
      .format(new Date(iso + "T12:00:00"));
  }

  function cena(v) {
    return v.toLocaleString("sl-SI", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
  }

  function postavka(jed) {
    var li = document.createElement("li");
    var ime = document.createElement("span");
    ime.textContent = jed.ime;
    if (jed.dodatek) {
      var d = document.createElement("span");
      d.className = "tabla__dodatek";
      d.textContent = "+ " + jed.dodatek;
      ime.appendChild(d);
    }
    var c = document.createElement("span");
    c.className = "tabla__cena";
    c.textContent = cena(jed.cena);
    li.append(ime, c);
    return li;
  }

  var zdaj = zdajVLjubljani();

  // ---- Dnevni meni: tabla, če je današnji meni vpisan, sicer Instagram ----
  // menu.json vsak delavnik posodobi opravilo v oblaku iz zadnje objave na Instagramu.
  fetch("menu.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (meni) {
      if (!meni || meni.datum !== zdaj.datum || !meni.jedi || !meni.jedi.length) return;
      meni.jedi.forEach(function (j) { document.getElementById("meni-jedi").appendChild(postavka(j)); });
      if (meni.sladko && meni.sladko.length) {
        meni.sladko.forEach(function (j) { document.getElementById("meni-sladko").appendChild(postavka(j)); });
      } else {
        document.getElementById("meni-sladko-naslov").hidden = true;
      }
      document.getElementById("meni-podnaslov").textContent = "Današnji meni, " + lepDatum(meni.datum) + ". Ponudba velja do razprodaje.";
      document.getElementById("tabla").hidden = false;
      document.getElementById("meni-instagram").hidden = true;
      document.getElementById("meni-opomba").innerHTML =
        'Meni objavljamo tudi na <a href="https://www.instagram.com/corbica_ljubljana/" rel="noopener">Instagramu @corbica_ljubljana</a>.';
    })
    .catch(function () { /* ostane Instagram */ });

  // ---- Odprto / zaprto ----
  var stanje = document.getElementById("stanje");
  if (stanje) {
    var delavnik = zdaj.dan >= 1 && zdaj.dan <= 5;
    if (delavnik && zdaj.ura >= ODPRTO_OD && zdaj.ura < ODPRTO_DO) {
      stanje.textContent = "Zdaj odprto, do 17.00";
      stanje.classList.add("odprto");
    } else {
      var kdaj;
      if (delavnik && zdaj.ura < ODPRTO_OD) kdaj = "danes";
      else if (zdaj.dan >= 1 && zdaj.dan <= 4) kdaj = "jutri";
      else kdaj = "v ponedeljek";
      stanje.textContent = "Zdaj zaprto. Odpremo " + kdaj + " ob 9.00";
    }
  }

  // ---- Mobilni meni ----
  var gumb = document.querySelector(".glava__meni");
  var nav = document.getElementById("navigacija");
  if (gumb && nav) {
    gumb.addEventListener("click", function () {
      var odprt = nav.classList.toggle("odprto");
      gumb.setAttribute("aria-expanded", String(odprt));
      gumb.textContent = odprt ? "Zapri" : "Meni";
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("odprto");
        gumb.setAttribute("aria-expanded", "false");
        gumb.textContent = "Meni";
      }
    });
  }

  document.getElementById("leto").textContent = String(new Date().getFullYear());
})();
