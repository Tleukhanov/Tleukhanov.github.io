// Theme toggle, section highlighting, current year.

(function () {
  var root = document.documentElement;
  var toggle = document.querySelector("[data-theme-toggle]");
  var icon = toggle ? toggle.querySelector(".theme-icon") : null;
  var label = toggle ? toggle.querySelector(".sr-only") : null;
  var media = window.matchMedia("(prefers-color-scheme: dark)");

  function current() {
    return root.dataset.theme === "dark" ? "dark" : "light";
  }

  function paint() {
    if (!toggle) return;
    var dark = current() === "dark";
    var text = dark ? "Switch to light theme" : "Switch to dark theme";
    if (icon) icon.textContent = dark ? "☀" : "☾";
    if (label) label.textContent = text;
    toggle.setAttribute("title", text);
    toggle.setAttribute("aria-pressed", String(dark));
  }

  if (toggle) {
    paint();
    toggle.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      paint();
    });
  }

  if (media.addEventListener) {
    media.addEventListener("change", function (event) {
      var saved = null;
      try { saved = localStorage.getItem("theme"); } catch (e) {}
      if (saved) return;
      root.dataset.theme = event.matches ? "dark" : "light";
      paint();
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var targets = links
    .map(function (link) {
      var id = link.getAttribute("href").slice(1);
      var node = document.getElementById(id);
      return node ? { link: link, node: node } : null;
    })
    .filter(Boolean);

  if (targets.length && "IntersectionObserver" in window) {
    var visible = new Set();
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      });
      var active = null;
      targets.forEach(function (pair) {
        if (visible.has(pair.node.id)) active = pair;
      });
      links.forEach(function (link) { link.removeAttribute("aria-current"); });
      if (active) active.link.setAttribute("aria-current", "true");
    }, { rootMargin: "-40% 0px -50% 0px" });
    targets.forEach(function (pair) { observer.observe(pair.node); });
  }
})();
