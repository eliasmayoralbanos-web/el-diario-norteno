// Cabecera común de El Diario Norteño (la inyecta scripts/generar.mjs en todas las páginas).
// 1. Cuando la mancheta sale de la pantalla, el menú fijo muestra el logo compacto.
// 2. El desplegable de CLUBES se cierra al pulsar fuera o con Escape.
// Sin JavaScript la página se ve igual, con el menú fijo y sin el logo compacto.
(function () {
  var menu = document.querySelector('[data-menu]');
  var mancheta = document.querySelector('.cabecera');
  if (!menu) return;

  if (mancheta && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
      var e = entradas[0];
      menu.classList.toggle('es-compacta', !e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(mancheta);
  }

  var desplegable = menu.querySelector('.menu__desplegable');
  if (!desplegable) return;
  var resumen = desplegable.querySelector('summary');
  document.addEventListener('pointerdown', function (ev) {
    if (desplegable.open && !desplegable.contains(ev.target)) desplegable.open = false;
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && desplegable.open) {
      desplegable.open = false;
      resumen.focus();
    }
  });
  // Al saltar a un club o a otra sección, el desplegable no queda abierto
  desplegable.addEventListener('click', function (ev) {
    if (ev.target.closest('a')) desplegable.open = false;
  });
})();
