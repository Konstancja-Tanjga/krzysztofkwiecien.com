// Krzysztof Kwiecień — interakcje strony
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function replay(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }

  /* ---------- dane ---------- */
  var QUESTIONS = [
    "Dokąd chcesz dojść za pięć lat?",
    "Co robisz, bo chcesz, a co, bo wypada?",
    "Którą decyzję odkładasz najdłużej?",
    "Czego nie widzisz, bo patrzysz ze zbyt bliska?",
    "Kto w Twojej firmie zastąpi Cię jutro?"
  ];

  var PATHS = {
    ja: [
      { t: "Chcę zaplanować kolejny krok", h: "Kolejny krok wybrany świadomie",
        d: "Masz za sobą sukcesy, ale nie masz pewności, który kierunek wybrać. Zamiast reagować na oferty, budujemy strategię dopasowaną do Twoich ambicji, osobowości i wartości.",
        b: ["Diagnoza obecnego etapu kariery", "Kryteria dobrej decyzji o następnej roli", "Plan działania oparty na realistycznych etapach"] },
      { t: "Czuję, że stoję w miejscu", h: "Ruszyć z miejsca bez skoku w ciemno",
        d: "Praca przestała rozwijać, a zmiana wydaje się ryzykowna. Sprawdzamy, czy wzmocnić obecną pozycję, czy przygotować przejście.",
        b: ["Inna perspektywa na obecną sytuację", "Mocne strony, których dziś nie wykorzystujesz", "Plan zmiany albo wzmocnienia obecnej roli"] },
      { t: "Przechodzę przez kryzys lub zmianę", h: "Trudny moment jako punkt zwrotny",
        d: "Restrukturyzacja, odejście z firmy, konflikt z przełożonym. Takie momenty bywają szansą, jeśli dobrze wybierzesz kolejny ruch.",
        b: ["Uporządkowanie priorytetów", "Spokojna ocena możliwych opcji", "Wsparcie w kolejnych krokach na drodze zmiany"] },
      { t: "Obejmuję nową rolę liderską", h: "Pierwsze miesiące w nowej roli",
        d: "Nowy zespół, nowy zarząd, nowe oczekiwania. Pierwsze miesiące ustawiają to, jak zostanie odebrane Twoje przywództwo.",
        b: ["Plan wejścia w rolę", "Relacje z zespołem i przełożonymi", "Świadomie budowany styl przywództwa"] }
    ],
    firma: [
      { t: "Rekrutujemy lidera", h: "Rekrutacja lidera, który pozostanie w organizacji",
        d: "Strategia i kryteria wyboru oparte na diagnozie potrzeb biznesu i potencjału kandydatów.",
        b: ["Profil roli i kryteria wyboru", "Doradztwo w zarządzaniu procesem executive search", "Ocena profilu kandydatów narzędziami Hogan"] },
      { t: "Nowy lider wchodzi do firmy", h: "Wdrożenie, które skraca start",
        d: "Wdrożenie i integracja, które skracają czas do osiągnięcia pełnej efektywności i zmniejszają ryzyko odejścia w pierwszym roku.",
        b: ["Plan wejścia w rolę", "Mentoring w pierwszych miesiącach", "Monitorowana integracja z kulturą organizacji"] },
      { t: "Planujemy sukcesję", h: "Sukcesja jako jeden spójny proces",
        d: "Wdrożenie, rozwój i sukcesja liderów zaplanowane tak, aby kluczowe role nigdy nie zostały bez przygotowanego następcy.",
        b: ["Mapa kluczowych ról", "Ocena potencjału następców", "Ścieżki rozwoju dla kandydatów"] },
      { t: "Chcemy poznać potencjał liderów", h: "Decyzje o ludziach oparte na danych",
        d: "Diagnoza profilu i potencjału liderskiego metodą Hogan wspiera decyzje personalne, zanim one zapadną.",
        b: ["Diagnoza profilu i potencjału liderskiego Hogan z omówieniem", "Raport dla zarządu lub HR", "Indywidualne rekomendacje rozwojowe"] }
    ]
  };

  var VOICES = [
    { n: "Barbara Słomkowska", r: "Senior Banker, Director, Citi Handlowy",
      q: "Zadawał trudne pytania, które zmuszały mnie do myślenia inaczej niż dotychczas, i pomógł uporządkować priorytety. Zdecydowanie rekomenduję go jako znakomitego mentora." },
    { n: "Monika Wolska", r: "Head of Group Compliance Central Monitoring, Nordea Group",
      q: "Szczególnie doceniłam jego zdolność wskazania innej perspektywy i odkrycia ślepych punktów. Rekomenduję go profesjonalistom, którzy szukają mentora prowokującego do myślenia." },
    { n: "Jadwiga Ostrzechowska", r: "Managing Director of Credit Risk, Bank BPH",
      q: "Zawsze doskonale przygotowany do sesji. Plan spotkań i celów oparty na analizie moich potrzeb pomógł mi zmienić perspektywę i osiągnąć cele, które sobie postawiłam." },
    { n: "Joanna Kaczyńska", r: "Senior Risk Manager",
      q: "Sesje pomogły mi lepiej zrozumieć moje mocne strony i zmotywowały do pracy nad słabszymi. Zdecydowanie najlepszy coach, z jakim miałam okazję pracować." }
  ];

  var TRI = '<i class="tri" aria-hidden="true"></i>';
  var state = { seg: "ja", path: 0 };

  /* ---------- nagłówek ---------- */
  var header = $(".site-header");
  var onScroll = function () { header.classList.toggle("is-stuck", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var menuBtn = $(".menu-btn");
  menuBtn.addEventListener("click", function () {
    var open = header.classList.toggle("menu-open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
  });
  $$(".nav-links a").forEach(function (a) {
    a.addEventListener("click", function () { header.classList.remove("menu-open"); menuBtn.setAttribute("aria-expanded", "false"); });
  });

  /* ---------- EN: do czasu tłumaczenia Krzysztofa automatyczne tłumaczenie (Google Translate) ---------- */
  // Adres strony przez tłumacza Google: krzysztofkwiecien.com -> krzysztofkwiecien-com.translate.goog
  var host = location.hostname, PROXY = ".translate.goog";
  var translated = host.slice(-PROXY.length) === PROXY;
  var langBtns = $$("[data-lang]");
  if (translated) {
    // jesteśmy w wersji przetłumaczonej: przycisk wraca do oryginału po polsku
    var orig = host.slice(0, -PROXY.length).replace(/--/g, "\u0000").replace(/-/g, ".").replace(/\u0000/g, "-");
    langBtns.forEach(function (b) {
      b.textContent = b.closest(".nav-lang") ? "Polski" : "PL";
      b.setAttribute("aria-label", "Polski"); b.setAttribute("lang", "pl"); b.removeAttribute("aria-controls");
      b.addEventListener("click", function () { location.href = "https://" + orig + location.pathname + location.hash; });
    });
  } else {
    // EN od razu otwiera stronę w tłumaczeniu Google, bez okienka z wyjaśnieniem
    var proxied = host.replace(/-/g, "--").replace(/\./g, "-") + PROXY;
    langBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        location.href = "https://" + proxied + location.pathname + "?_x_tr_sl=pl&_x_tr_tl=en&_x_tr_hl=en" + location.hash;
      });
    });
  }

  // aktywna sekcja w menu
  var navLinks = $$(".nav-links a");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle("is-active", a.hash === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(function (a) { var s = a.hash && document.getElementById(a.hash.slice(1)); if (s) io.observe(s); });
  }

  /* ---------- pytania w hero ---------- */
  var qEl = $("#question"), dots = $("#q-dots"), qi = 0, typing = null, auto = null;
  QUESTIONS.forEach(function (_, i) {
    var b = el("button", { type: "button", "aria-label": "Pytanie " + (i + 1) + " z " + QUESTIONS.length });
    b.addEventListener("click", function () { showQ(i, true); });
    dots.appendChild(b);
  });
  function markDots() { $$("button", dots).forEach(function (b, i) { b.setAttribute("aria-current", String(i === qi)); }); }
  function showQ(i, user) {
    qi = (i + QUESTIONS.length) % QUESTIONS.length; markDots();
    clearInterval(typing);
    var text = "„" + QUESTIONS[qi] + "”";
    if (reduce) { qEl.textContent = text; return; }
    var n = 0;
    qEl.innerHTML = '<span class="caret"></span>';
    typing = setInterval(function () {
      n++;
      qEl.innerHTML = text.slice(0, n).replace(/&/g, "&amp;").replace(/</g, "&lt;") + '<span class="caret"></span>';
      if (n >= text.length) clearInterval(typing);
    }, 38);
    if (user) restartAuto();
  }
  function restartAuto() {
    clearInterval(auto);
    if (!reduce) auto = setInterval(function () { if (!document.hidden) showQ(qi + 1); }, 7000);
  }
  $("#q-next").addEventListener("click", function () { showQ(qi + 1, true); });
  markDots();
  // pierwsze pytanie stoi w HTML (widoczne bez JS); dopisujemy tylko kursor i start rotacji
  if (!reduce) { qEl.insertAdjacentHTML("beforeend", '<span class="caret"></span>'); restartAuto(); }

  /* ---------- karty ARIA (wspólne) ---------- */
  function tablist(list, onSelect) {
    list.addEventListener("keydown", function (e) {
      var tabs = $$('[role="tab"]', list), i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next == null) return;
      e.preventDefault();
      next = (next + tabs.length) % tabs.length;
      tabs[next].focus(); onSelect(next);
    });
  }

  /* ---------- segment + sytuacje ---------- */
  var seg = $("#seg"), pill = $(".seg-pill", seg), segBtns = $$("[data-seg]", seg);
  var pathList = $("#path-list"), pathPanels = $("#path-panels");
  function movePill() {
    var a = segBtns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0];
    pill.style.left = a.offsetLeft + "px"; pill.style.width = a.offsetWidth + "px";
  }
  function renderPaths() {
    pathList.innerHTML = ""; pathPanels.innerHTML = "";
    PATHS[state.seg].forEach(function (p, i) {
      var id = "p-" + state.seg + "-" + i;
      var tab = el("button", { type: "button", role: "tab", id: id + "-t", "aria-controls": id, "aria-selected": String(i === state.path), tabindex: i === state.path ? "0" : "-1" }, TRI + "<span>" + p.t + "</span>");
      tab.addEventListener("click", function () { selectPath(i); });
      pathList.appendChild(tab);
      var panel = el("div", { class: "path-panel", role: "tabpanel", id: id, "aria-labelledby": id + "-t" },
        "<h3>" + p.h + "</h3><p>" + p.d + "</p><h4>Nad czym pracujemy</h4><ul class=\"ticks\">" +
        p.b.map(function (x) { return "<li>" + TRI + "<span>" + x + "</span></li>"; }).join("") + "</ul>");
      var btn = el("button", { class: "btn", type: "button" }, "Porozmawiajmy o tym");
      btn.addEventListener("click", function () { openBooking(state.seg, i); });
      panel.appendChild(btn);
      if (i !== state.path) panel.hidden = true;
      pathPanels.appendChild(panel);
    });
  }
  function selectPath(i) {
    state.path = i;
    $$('[role="tab"]', pathList).forEach(function (t, j) { t.setAttribute("aria-selected", String(j === i)); t.tabIndex = j === i ? 0 : -1; });
    $$(".path-panel", pathPanels).forEach(function (p, j) { p.hidden = j !== i; if (j === i) replay(p, "is-in"); });
  }
  function selectSeg(s) {
    state.seg = s; state.path = 0;
    segBtns.forEach(function (b) { var on = b.dataset.seg === s; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
    movePill(); renderPaths(); replay(pathPanels.firstElementChild, "is-in");
  }
  segBtns.forEach(function (b) { b.addEventListener("click", function () { selectSeg(b.dataset.seg); }); });
  tablist(seg, function (i) { selectSeg(segBtns[i].dataset.seg); });
  tablist(pathList, selectPath);
  renderPaths(); movePill();
  window.addEventListener("resize", movePill);
  if (document.fonts) document.fonts.ready.then(movePill);
  // Tłumaczenie przeglądarki zmienia długość napisów już po ułożeniu pigułki.
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(movePill);
    segBtns.forEach(function (b) { ro.observe(b); });
  }

  /* ---------- rekomendacje ---------- */
  var vList = $("#voice-list"), vPanels = $("#voice-panels"), vi = 0;
  VOICES.forEach(function (v, i) {
    var tab = el("button", { type: "button", role: "tab", id: "v" + i + "-t", "aria-controls": "v" + i, "aria-selected": String(i === 0), tabindex: i === 0 ? "0" : "-1" },
      TRI + "<b>" + v.n + "</b><span>" + v.r + "</span>");
    tab.addEventListener("click", function () { showV(i); });
    vList.appendChild(tab);
    var fig = el("figure", { class: "voice", role: "tabpanel", id: "v" + i, "aria-labelledby": "v" + i + "-t" },
      "<blockquote>„" + v.q + "”</blockquote><figcaption><b>" + v.n + "</b><span>" + v.r + "</span></figcaption>");
    if (i) fig.hidden = true;
    vPanels.appendChild(fig);
  });
  function showV(i) {
    vi = (i + VOICES.length) % VOICES.length;
    $$('[role="tab"]', vList).forEach(function (t, j) { t.setAttribute("aria-selected", String(j === vi)); t.tabIndex = j === vi ? 0 : -1; });
    $$(".voice", vPanels).forEach(function (f, j) { f.hidden = j !== vi; if (j === vi) replay(f, "is-in"); });
  }
  tablist(vList, showV);
  $("#v-prev").addEventListener("click", function () { showV(vi - 1); });
  $("#v-next").addEventListener("click", function () { showV(vi + 1); });

  /* ---------- FAQ: płynne rozwijanie ---------- */
  $$(".faq details").forEach(function (d) {
    var sum = $("summary", d), ans = $(".answer", d);
    sum.addEventListener("click", function (e) {
      if (reduce || !ans.animate) return;
      e.preventDefault();
      if (d.open) {
        var a = ans.animate([{ height: ans.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 300, easing: "ease" });
        a.onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        ans.animate([{ height: "0px", opacity: 0 }, { height: ans.offsetHeight + "px", opacity: 1 }], { duration: 350, easing: "ease" });
      }
    });
  });

  /* ---------- kopiowanie kontaktu ---------- */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var done = function () { b.textContent = "Skopiowano"; setTimeout(function () { b.textContent = "Kopiuj"; }, 1800); };
      var fallback = function () {
        var r = document.createRange(); r.selectNodeContents(b.previousElementSibling);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Zaznaczono";
        setTimeout(function () { b.textContent = "Kopiuj"; }, 1800);
      };
      try { navigator.clipboard.writeText(b.dataset.copy).then(done, fallback); } catch (e) { fallback(); }
    });
  });

  /* ---------- rezerwacja (Calendly) ---------- */
  // Jedyne miejsce z adresem wydarzenia. Po zmianie linku w Calendly podmień tylko tę linijkę.
  var CALENDLY_URL = "https://calendly.com/kkwiecienhr/30min";
  var CAL_PARAMS = "hide_event_type_details=1&hide_gdpr_banner=1&primary_color=23304f&text_color=23304f";

  var dlg = $("#booking"), form = $("#b-form"), step = 1;
  var bTopics = $("#b-topics"), cal = $("#b-cal"), calLink = $("#b-cal-link");
  var next = $("#b-next"), back = $("#b-back"), summary = $("#b-summary"), label = $("#b-step-label");
  var pick = { dla: "ja", topic: 0 };
  var calScript = null, calShownFor = null;

  calLink.href = CALENDLY_URL;

  function renderTopics() {
    bTopics.innerHTML = "";
    PATHS[pick.dla].concat([{ t: "Coś innego" }]).forEach(function (p, i) {
      var l = el("label", { class: "choice" });
      l.innerHTML = '<input type="radio" name="topic" id="b-topic-' + i + '" value="' + i + '"' + (i === pick.topic ? " checked" : "") + "><span>" + TRI + p.t + "</span>";
      $("input", l).addEventListener("change", function () { pick.topic = i; update(); });
      bTopics.appendChild(l);
    });
  }
  function topicName() { var l = PATHS[pick.dla][pick.topic]; return l ? l.t : "Coś innego"; }
  function topicFull() { return (pick.dla === "ja" ? "Moja kariera: " : "Moja firma: ") + topicName(); }

  // Odpowiedź na pytanie w Calendly (a1): temat + notatka gościa, widoczne w zaproszeniu w Outlooku.
  function noteForCalendly() {
    var msg = $("#b-msg").value.trim();
    return topicFull() + (msg ? "\n\n" + msg : "");
  }

  function loadCalendly(cb) {
    if (window.Calendly) return cb();
    if (!calScript) {
      calScript = document.createElement("script");
      calScript.src = "https://assets.calendly.com/assets/external/widget.js";
      calScript.async = true;
      calScript.onerror = function () {
        cal.innerHTML = '<p class="cal-loading">Nie udało się wczytać kalendarza. Użyj linku poniżej albo zadzwoń: +48 601 204 101.</p>';
      };
      document.head.appendChild(calScript);
    }
    calScript.addEventListener("load", cb);
  }
  function showCalendar() {
    var note = noteForCalendly();
    if (calShownFor === note) return; // ten sam temat: nie przeładowuj kalendarza
    calShownFor = note;
    cal.innerHTML = '<p class="cal-loading">Wczytuję kalendarz…</p>';
    calLink.href = CALENDLY_URL + "?a1=" + encodeURIComponent(note);
    loadCalendly(function () {
      if (calShownFor !== note) return;
      cal.innerHTML = "";
      window.Calendly.initInlineWidget({
        url: CALENDLY_URL + "?" + CAL_PARAMS + "&a1=" + encodeURIComponent(note),
        parentElement: cal
      });
    });
  }

  // Calendly zgłasza rezerwację przez postMessage
  window.addEventListener("message", function (e) {
    if (e.origin !== "https://calendly.com" || !e.data || e.data.event !== "calendly.event_scheduled") return;
    $('[data-out="topic"]').textContent = topicFull();
    go(3);
  });

  function update() {
    $$(".progress span", dlg).forEach(function (s, i) { s.classList.toggle("done", i < Math.min(step, 2)); });
    label.textContent = step < 3 ? "Krok " + step + " z 2" : "Gotowe";
    back.hidden = step !== 2;
    next.hidden = step === 2;
    next.textContent = step === 3 ? "Zamknij" : "Wybierz termin";
    summary.textContent = step === 3 ? "" : topicName();
  }
  function go(n) {
    step = n;
    $$(".step", dlg).forEach(function (s) { var on = +s.dataset.step === n; s.hidden = !on; if (on) replay(s, "is-in"); });
    $(".sheet-body", dlg).scrollTop = 0;
    if (n === 2) showCalendar();
    update();
    var target = n === 3 ? $("#b-done") : n === 2 ? back : $('.step[data-step="1"] input:checked', dlg);
    if (target) target.focus({ preventScroll: true });
  }
  // Bez <form>: tłumacz Google blokuje strony z formularzami, a tu niczego nie wysyłamy (termin wybiera się w Calendly).
  next.addEventListener("click", function () {
    if (step === 1) return go(2);
    if (step === 3) closeBooking();
  });
  back.addEventListener("click", function () { go(1); });
  $$('input[name="dla"]', form).forEach(function (r) {
    r.addEventListener("change", function () { pick.dla = r.value; pick.topic = 0; renderTopics(); update(); });
  });

  function openBooking(dla, topic) {
    // W tłumaczeniu Google pola formularza wywołują ostrzeżenie tłumacza ("ten formularz nie jest obsługiwany"),
    // więc od razu otwieramy Calendly (i tak jest po angielsku), z tematem, jeśli go wybrano.
    if (translated) {
      var url = CALENDLY_URL;
      if (dla) { pick = { dla: dla, topic: topic || 0 }; url += "?a1=" + encodeURIComponent(topicFull()); }
      window.open(url, "_blank", "noopener");
      return;
    }
    if (step === 3) { $("#b-msg").value = ""; pick = { dla: "ja", topic: 0 }; calShownFor = null; }
    if (dla) { pick.dla = dla; pick.topic = topic || 0; }
    $("#b-" + pick.dla).checked = true;
    renderTopics();
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    document.documentElement.style.overflow = "hidden";
    go(1);
    loadCalendly(function () {}); // wczytaj skrypt z wyprzedzeniem
  }
  function closeBooking() { if (dlg.open) dlg.close(); }
  dlg.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeBooking(); });
  $("#b-close").addEventListener("click", closeBooking);
  $$("[data-book]").forEach(function (b) { b.addEventListener("click", function () { openBooking(); }); });
})();
