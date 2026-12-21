/*
 * Clasificación: ordenar por puntos de la jornada o por puntos totales.
 * Cada botón de la cabecera ordena de mayor a menor; pulsarlo otra vez invierte el orden.
 * Sin JavaScript la tabla se queda como sale del generador (clasificación general).
 */
(function () {
  'use strict';

  document.querySelectorAll('table[data-ordenable]').forEach(function (tabla) {
    var cuerpo = tabla.tBodies[0];
    var botones = tabla.querySelectorAll('button[data-ordenar]');
    if (!cuerpo || !botones.length) return;

    function valor(fila, clave) {
      var v = fila.getAttribute('data-' + clave);
      return v === '' || v === null ? -Infinity : Number(v);
    }

    function ordenar(clave, sentido) {
      var filas = Array.prototype.slice.call(cuerpo.rows);
      filas.sort(function (a, b) {
        var d = valor(b, clave) - valor(a, clave);
        if (sentido === 'asc') d = -d;
        // A igualdad de puntos manda la posición en la general
        return d || valor(a, 'pos') - valor(b, 'pos');
      });
      filas.forEach(function (f) { cuerpo.appendChild(f); });
      tabla.setAttribute('data-orden', clave);
      tabla.setAttribute('data-sentido', sentido);
      botones.forEach(function (b) {
        var th = b.closest('th');
        var activo = b.getAttribute('data-ordenar') === clave;
        th.setAttribute('aria-sort', activo ? (sentido === 'asc' ? 'ascending' : 'descending') : 'none');
      });
    }

    botones.forEach(function (b) {
      b.addEventListener('click', function () {
        var clave = b.getAttribute('data-ordenar');
        var mismo = tabla.getAttribute('data-orden') === clave;
        var sentido = mismo && tabla.getAttribute('data-sentido') === 'desc' ? 'asc' : 'desc';
        ordenar(clave, sentido);
      });
    });
  });
})();
