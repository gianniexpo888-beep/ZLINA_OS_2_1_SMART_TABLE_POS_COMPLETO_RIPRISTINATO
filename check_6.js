
(function () {
  function fitKiosk() {
    document.documentElement.style.width = "100%";
    document.documentElement.style.height = "100%";
    document.body.style.width = "100%";
    document.body.style.height = "100%";
  }

  function enterFullscreen() {
    const el = document.documentElement;
    if (document.fullscreenElement) return;
    const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (fn) {
      try { fn.call(el); } catch (e) {}
    }
  }

  fitKiosk();
  window.addEventListener("resize", fitKiosk);
  window.addEventListener("orientationchange", fitKiosk);

  document.addEventListener("dblclick", enterFullscreen);
  document.addEventListener("keydown", function (e) {
    if (e.key === "F11") {
      e.preventDefault();
      enterFullscreen();
    }
  });
})();
