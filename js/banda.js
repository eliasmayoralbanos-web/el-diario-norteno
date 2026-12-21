/* Banda ÚLTIMA HORA (scripts/generar.mjs › bandaUltimaHora).
 * Ajusta la duración del desplazamiento para que el resumen avance a unos 40 px/s
 * y muestra el botón de pausa. Sin este script la banda se lee igual y el botón no aparece.
 * Con «reducir movimiento» el CSS deja el resumen quieto y este script no hace nada. */
(function () {
  'use strict';
  var VELOCIDAD = 40; // px por segundo
  var banda = document.querySelector('[data-banda]');
  if (!banda) return;
  var pista = banda.querySelector('[data-banda-pista]');
  var boton = banda.querySelector('[data-banda-pausa]');
  var etiqueta = banda.querySelector('[data-banda-etiqueta]');
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!pista || !boton) return;

  function ajustar() {
    if (quieto.matches) return;
    var copia = pista.firstElementChild;
    if (!copia) return;
    // La pista lleva dos copias seguidas: recorrer el ancho de una de ellas cierra el bucle sin salto
    var ancho = copia.getBoundingClientRect().width;
    if (ancho > 0) banda.style.setProperty('--banda-duracion', (ancho / VELOCIDAD).toFixed(2) + 's');
  }

  function pausar(pausada) {
    banda.classList.toggle('banda--pausada', pausada);
    boton.setAttribute('aria-pressed', pausada ? 'true' : 'false');
    etiqueta.textContent = pausada ? 'Reanudar' : 'Pausar';
  }

  boton.hidden = false;
  boton.addEventListener('click', function () {
    pausar(!banda.classList.contains('banda--pausada'));
  });

  ajustar();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustar);
  var espera;
  window.addEventListener('resize', function () {
    clearTimeout(espera);
    espera = setTimeout(ajustar, 200);
  });
})();
