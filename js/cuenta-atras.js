/* Contadores de jornada: cierre de alineaciones (inicio) y de clausulazos (inicio - 24 h).
   Sin JavaScript se ven la fecha y la hora que escribe scripts/generar.mjs.
   Con movimiento reducido no hay segundos que cambien: se muestran días, horas y minutos. */
(function () {
  'use strict';
  var franja = document.querySelector('[data-cuenta-atras]');
  if (!franja) return;

  var HORA = 3600000;
  var DIA = 24 * HORA;
  var enJuegoMs = (Number(franja.dataset.enJuegoH) || 72) * HORA;
  var jornadas;
  try {
    jornadas = JSON.parse(franja.dataset.jornadas || '[]')
      .map(function (j) { return { numero: j.numero, inicio: j.inicio, ms: Date.parse(j.inicio) }; })
      .filter(function (j) { return !isNaN(j.ms); })
      .sort(function (a, b) { return a.ms - b.ms; });
  } catch (e) {
    return;
  }

  var movimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var formato = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Madrid' });
  var hitos = {
    inicio: franja.querySelector('[data-hito="inicio"]'),
    clausulazos: franja.querySelector('[data-hito="clausulazos"]')
  };
  var numeros = franja.querySelectorAll('[data-numero]');
  var enlace = franja.querySelector('[data-enlace-jornada]');
  var actual = null;
  var temporizador = null;

  var dos = function (n) { return (n < 10 ? '0' : '') + n; };
  // «domingo, 20 de diciembre, 14:00», igual que el texto que escribe el generador
  var fechaTexto = function (ms) { return formato.format(new Date(ms)).replace(/ a las /, ', '); };

  function restante(ms) {
    // Hacia arriba: el último segundo se ve como 00:00:01 y a cero ya aparece el aviso de cierre
    var s = Math.max(0, Math.ceil(ms / 1000));
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    var seg = s % 60;
    var dias = d ? d + (d === 1 ? ' día ' : ' días ') : '';
    if (movimiento.matches) return dias + dos(h) + ' h ' + dos(m) + ' min';
    return dias + dos(h) + ':' + dos(m) + ':' + dos(seg);
  }

  function pintarFecha(hito, ms) {
    var t = hito.querySelector('[data-fecha]');
    var iso = new Date(ms).toISOString();
    if (t.getAttribute('data-ms') === String(ms)) return;
    t.setAttribute('data-ms', String(ms));
    t.setAttribute('datetime', iso);
    t.textContent = fechaTexto(ms);
  }

  function pintarReloj(hito, falta, cerrado) {
    var reloj = hito.querySelector('[data-reloj]');
    var texto = falta > 0 ? restante(falta) : cerrado;
    reloj.hidden = false;
    reloj.classList.toggle('es-cerrado', falta <= 0);
    // Plazo: aviso (amarillo) con menos de 48 h, urgente (rojo y latido) con menos de 24 h
    hito.classList.toggle('es-aviso', falta > DIA && falta <= 2 * DIA);
    hito.classList.toggle('es-urgente', falta > 0 && falta <= DIA);
    if (reloj.textContent !== texto) reloj.textContent = texto;
  }

  function tic() {
    var ahora = Date.now();
    var j = null;
    for (var i = 0; i < jornadas.length; i++) {
      if (jornadas[i].ms + enJuegoMs > ahora) { j = jornadas[i]; break; }
    }
    if (!j) { franja.hidden = true; return false; }
    if (j !== actual) {
      actual = j;
      for (var k = 0; k < numeros.length; k++) numeros[k].textContent = j.numero;
      if (enlace) enlace.setAttribute('href', (enlace.dataset.base || '') + 'jornadas/jornada-' + j.numero + '.html');
      pintarFecha(hitos.inicio, j.ms);
      pintarFecha(hitos.clausulazos, j.ms - DIA);
    }
    pintarReloj(hitos.inicio, j.ms - ahora, 'Jornada en juego');
    pintarReloj(hitos.clausulazos, j.ms - DIA - ahora, 'Clausulazos cerrados');
    return true;
  }

  function programar() {
    clearTimeout(temporizador);
    if (document.hidden || !tic()) return;
    // Alineado al cambio de segundo (o de minuto con movimiento reducido)
    var paso = movimiento.matches ? 60000 : 1000;
    temporizador = setTimeout(programar, paso - (Date.now() % paso) + 20);
  }

  document.addEventListener('visibilitychange', programar);
  if (movimiento.addEventListener) movimiento.addEventListener('change', programar);
  programar();
})();
