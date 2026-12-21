/* Página de jornada: marca LIVE los partidos que se están jugando ahora (de su hora de inicio a 115 minutos después).
   Los resultados salen de data/partidos.json al generar; esto solo cambia la etiqueta de estado, nunca inventa un marcador.
   Sin JavaScript se ve la hora de inicio. */
(function () {
  'use strict';
  var DURACION = 115 * 60000;
  var partidos = document.querySelectorAll('.partido[data-inicio]');
  if (!partidos.length) return;
  var originales = [];
  for (var i = 0; i < partidos.length; i++) originales.push(partidos[i].querySelector('[data-estado]').innerHTML);

  function pintar() {
    var ahora = Date.now();
    for (var i = 0; i < partidos.length; i++) {
      var p = partidos[i];
      var inicio = Date.parse(p.dataset.inicio);
      var estado = p.querySelector('[data-estado]');
      var vivo = ahora >= inicio && ahora < inicio + DURACION;
      var sinDato = ahora >= inicio + DURACION;
      p.classList.toggle('partido--vivo', vivo);
      var html = vivo
        ? '<span class="live"><span class="live__punto" aria-hidden="true"></span>LIVE</span>'
        : sinDato
          ? '<span class="partido__chip">Pendiente</span>'
          : originales[i];
      if (estado.innerHTML !== html) estado.innerHTML = html;
    }
  }

  pintar();
  setInterval(function () { if (!document.hidden) pintar(); }, 30000);
})();
