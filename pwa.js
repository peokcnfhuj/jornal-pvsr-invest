/* PVSR INVEST — instalar app (PWA), igual ao Arcanum Jornal */
(function () {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
  var deferred = null;
  var buttons = function () { return document.querySelectorAll("[data-install-app]"); };
  var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  function show() { buttons().forEach(function (b) { b.style.display = ""; }); }
  function hide() { buttons().forEach(function (b) { b.style.display = "none"; }); }
  if (standalone) { hide(); return; }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    show();
  });
  window.addEventListener("appinstalled", function () { deferred = null; hide(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-install-app]");
    if (!b) return;
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; });
    } else {
      window.location.href = "instalar.html";
    }
  });
})();
