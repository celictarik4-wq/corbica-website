(function () {
  "use strict";

  var CAS_CONA = "Europe/Ljubljana";
  var ODPRTO_OD = 9, ODPRTO_DO = 17; // pon.–pet.

  // Trenutni dan in ura v Ljubljani, ne glede na nastavitve obiskovalca
  function zdajVLjubljani() {
    var deli = {};
    new Intl.DateTimeFormat("en-GB", {
      timeZone: CAS_CONA, hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short"
    }).formatToParts(new Date()).forEach(function (p) { deli[p.type] = p.value; });
    var dnevi = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { dan: dnevi[deli.weekday], ura: Number(deli.hour) + Number(deli.minute) / 60 };
  }

  // ---- Odprto / zaprto ----
  var zdaj = zdajVLjubljani();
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
