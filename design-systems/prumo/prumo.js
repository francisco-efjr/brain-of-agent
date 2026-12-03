/* Prumo · comportamento. Sem dependências; cada parte só liga se o marcador existir na página. */
(function () {
  "use strict";
  var raiz = document.documentElement;
  var semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  var temVT = typeof document.startViewTransition === "function";
  function guardar(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- Tema: segue o sistema até a pessoa escolher ---------- */
  var ICONE_SOL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-2.93 1.41-1.41M17.66 6.34l1.41-1.41M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41"/></svg>';
  var ICONE_LUA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  var salvo = ler("prumo-tema");
  if (salvo === "claro" || salvo === "escuro") raiz.dataset.tema = salvo;
  function escuroAgora() { return raiz.dataset.tema ? raiz.dataset.tema === "escuro" : matchMedia("(prefers-color-scheme: dark)").matches; }
  function pintarBotao(b) {
    var escuro = escuroAgora();
    b.innerHTML = escuro ? ICONE_SOL : ICONE_LUA;
    b.setAttribute("aria-label", escuro ? "Usar tema claro" : "Usar tema escuro");
    b.title = b.getAttribute("aria-label");
  }
  document.querySelectorAll("[data-p-tema]").forEach(function (b) {
    pintarBotao(b);
    b.addEventListener("click", function () {
      var novo = escuroAgora() ? "claro" : "escuro";
      var aplicar = function () { raiz.dataset.tema = novo; guardar("prumo-tema", novo); pintarBotao(b); };
      if (!temVT || semMovimento.matches) return aplicar();
      var r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      raiz.style.setProperty("--cx", cx + "px"); raiz.style.setProperty("--cy", cy + "px");
      raiz.style.setProperty("--cr", Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + "px");
      raiz.classList.add("p-trocando-tema");
      document.startViewTransition(aplicar).finished.finally(function () { raiz.classList.remove("p-trocando-tema"); });
    });
  });

  /* ---------- Doca: marca a seção que está na tela ---------- */
  document.querySelectorAll(".p-doca").forEach(function (doca) {
    var itens = doca.querySelector(".p-doca__itens"), marca = doca.querySelector(".p-doca__marca");
    if (!itens) return;
    var links = Array.prototype.slice.call(itens.querySelectorAll('a[href^="#"]'));
    var alvos = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var atual = null;
    function marcar(a, instantaneo) {
      if (!a || a === atual) return;
      atual = a;
      links.forEach(function (l) { l.setAttribute("aria-current", l === a ? "true" : "false"); });
      if (marca) {
        if (instantaneo) marca.style.transition = "none";
        marca.style.translate = a.offsetLeft + "px 0";
        marca.style.width = a.offsetWidth + "px";
        marca.style.opacity = "1";
        if (instantaneo) { marca.offsetWidth; marca.style.transition = ""; }
      }
      var esq = a.offsetLeft - 8, dir = a.offsetLeft + a.offsetWidth + 8;
      if (esq < itens.scrollLeft || dir > itens.scrollLeft + itens.clientWidth)
        itens.scrollTo({ left: esq, behavior: semMovimento.matches ? "auto" : "smooth" });
    }
    var visiveis = new Map();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { visiveis.set(e.target, e.isIntersecting); });
      for (var i = alvos.length - 1; i >= 0; i--) if (alvos[i] && visiveis.get(alvos[i])) { marcar(links[i]); return; }
    }, { rootMargin: "-35% 0px -55% 0px" });
    alvos.forEach(function (t) { if (t) io.observe(t); });
    requestAnimationFrame(function () { marcar(links[0], true); });
    addEventListener("resize", function () { var a = atual; atual = null; marcar(a, true); });
  });

  /* ---------- Tarefas: lembradas no navegador; a feita desce para o fim ---------- */
  document.querySelectorAll("[data-p-tarefas]").forEach(function (box) {
    var chave = "prumo-tarefas:" + box.dataset.pTarefas;
    var estado = {};
    try { estado = JSON.parse(ler(chave) || "{}"); } catch (e) {}
    var caixas = Array.prototype.slice.call(box.querySelectorAll('input[type="checkbox"][data-id]'));
    caixas.forEach(function (c) { c.checked = !!estado[c.dataset.id]; });
    function contar() {
      var n = caixas.filter(function (c) { return c.checked; }).length, t = caixas.length;
      box.querySelectorAll("[data-p-conta]").forEach(function (el) { el.innerHTML = "<b>" + n + "</b> de " + t + " resolvidas"; });
      box.querySelectorAll("[data-p-progresso]").forEach(function (el) { el.style.setProperty("--v", (100 * n / t) + "%"); });
      document.querySelectorAll("[data-p-faltam]").forEach(function (el) { el.textContent = t - n; });
    }
    function ordenar() {
      box.querySelectorAll(".p-lista").forEach(function (ul) {
        var lis = Array.prototype.slice.call(ul.children);
        lis.sort(function (a, b) {
          var fa = a.querySelector("input:checked") ? 1 : 0, fb = b.querySelector("input:checked") ? 1 : 0;
          return fa - fb || (+a.dataset.ordem - +b.dataset.ordem);
        }).forEach(function (li) { ul.appendChild(li); });
      });
    }
    box.querySelectorAll(".p-lista > li").forEach(function (li, i) { li.dataset.ordem = i; });
    ordenar(); contar();
    box.addEventListener("change", function (ev) {
      var c = ev.target;
      if (!c.matches('input[type="checkbox"][data-id]')) return;
      estado[c.dataset.id] = c.checked; guardar(chave, JSON.stringify(estado));
      contar();
      if (!temVT || semMovimento.matches) return ordenar();
      var lis = box.querySelectorAll(".p-lista > li");
      lis.forEach(function (li, i) { li.style.viewTransitionName = "p-t" + i; });
      /* espera a marca terminar antes de a linha viajar: a mudança de estado vem antes da mudança de lugar */
      setTimeout(function () {
        document.startViewTransition(ordenar).finished.finally(function () { lis.forEach(function (li) { li.style.viewTransitionName = ""; }); });
      }, 260);
    });
    box.querySelectorAll("[data-p-limpar]").forEach(function (b) {
      b.addEventListener("click", function () { estado = {}; guardar(chave, null); caixas.forEach(function (c) { c.checked = false; }); contar(); ordenar(); });
    });
  });

  /* ---------- Copiar comando ou caminho ---------- */
  document.querySelectorAll("[data-p-copiar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var txt = b.dataset.pCopiar || b.textContent.trim();
      var ok = function () { b.setAttribute("data-feito", ""); clearTimeout(b._t); b._t = setTimeout(function () { b.removeAttribute("data-feito"); }, 1600); };
      if (navigator.clipboard && window.isSecureContext !== false) navigator.clipboard.writeText(txt).then(ok, legado); else legado();
      function legado() { var t = document.createElement("textarea"); t.value = txt; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); ok(); } catch (e) {} t.remove(); }
    });
  });

  /* ---------- Dica flutuante para qualquer [data-dica] (mouse e teclado; no toque, toque na célula) ---------- */
  var dica = null, dono = null;
  function mostrarDica(alvo) {
    if (!dica) { dica = document.createElement("div"); dica.className = "p-dica"; dica.setAttribute("role", "tooltip"); dica.id = "p-dica"; document.body.appendChild(dica); }
    var seguindo = dica.hasAttribute("data-on");
    dica.classList.toggle("p-dica--segue", seguindo);
    dica.textContent = alvo.getAttribute("data-dica");
    var r = alvo.getBoundingClientRect(), w = dica.offsetWidth, h = dica.offsetHeight;
    var x = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12);
    var baixo = r.top - h - 8 < 8, y = baixo ? r.bottom + 8 : r.top - h - 8;
    dica.classList.toggle("p-dica--baixo", baixo);
    dica.style.setProperty("--ox", (r.left + r.width / 2 - x) + "px");
    dica.style.translate = Math.round(x) + "px " + Math.round(y) + "px";
    alvo.setAttribute("aria-describedby", "p-dica");
    dono = alvo;
    requestAnimationFrame(function () { dica.setAttribute("data-on", ""); });
  }
  function esconderDica() { if (dica) dica.removeAttribute("data-on"); if (dono) dono.removeAttribute("aria-describedby"); dono = null; }
  document.addEventListener("pointerover", function (e) { var a = e.target.closest && e.target.closest("[data-dica]"); if (a && e.pointerType !== "touch") mostrarDica(a); else if (!a && dono) esconderDica(); });
  document.addEventListener("focusin", function (e) { var a = e.target.closest && e.target.closest("[data-dica]"); a ? mostrarDica(a) : esconderDica(); });
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-dica]"); if (a) { a === dono && dica.hasAttribute("data-on") ? esconderDica() : mostrarDica(a); } else esconderDica(); });
  addEventListener("scroll", esconderDica, { passive: true, capture: true });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") esconderDica(); });

  /* ---------- Agenda: pequenos múltiplos por dia, a partir de JSON ---------- */
  var SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  document.querySelectorAll("[data-p-agenda]").forEach(function (el) {
    var fonte = el.querySelector('script[type="application/json"]');
    if (!fonte) return;
    var d = JSON.parse(fonte.textContent);
    var p = d.inicio.split("-"), inicio = new Date(+p[0], +p[1] - 1, +p[2]);
    var dias = [];
    for (var i = 0; i < d.dias; i++) dias.push(new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i));
    var h = ['<div class="p-agenda__grade" role="table" aria-label="' + esc(d.titulo || "Agenda") + '"><div class="p-agenda__canto" role="columnheader"></div>'];
    dias.forEach(function (dia) {
      var cls = "p-agenda__cab" + (iso(dia) === d.hoje ? " p-agenda__cab--hoje" : "") + (dia.getDay() % 6 === 0 ? " p-agenda__cab--fds" : "");
      h.push('<div class="' + cls + '" role="columnheader">' + SEMANA[dia.getDay()] + "<b>" + dia.getDate() + "</b></div>");
    });
    d.linhas.forEach(function (ln) {
      h.push('<div class="p-agenda__nome" role="rowheader">' + esc(ln.nome) + (ln.sub ? "<small>" + esc(ln.sub) + "</small>" : "") + "</div>");
      dias.forEach(function (dia, col) {
        var k = iso(dia), its = (ln.itens && ln.itens[k]) || [];
        var rotulo = dia.getDate() + "/" + (dia.getMonth() + 1) + " · " + ln.nome + ": " + (its.length ? its.map(function (x) { return x.txt; }).join("\n") : "nada");
        var cls = "p-dia" + (k === d.hoje ? " p-dia--hoje" : "") + (its.length ? "" : " p-dia--vazio");
        h.push('<div class="' + cls + '" role="cell" tabindex="0" style="--col:' + col + '" data-dica="' + esc(rotulo) + '" aria-label="' + esc(rotulo) + '">');
        its.forEach(function (x) { h.push('<i class="p-pip' + (x.tipo && x.tipo !== "feito" ? " p-pip--" + x.tipo : "") + '"></i>'); });
        h.push("</div>");
      });
    });
    h.push("</div>");
    el.style.setProperty("--dias", d.dias);
    el.insertAdjacentHTML("beforeend", h.join(""));
  });
})();
