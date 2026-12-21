/* Contadores de jornada: cierre de alineaciones (inicio) y de clausulazos (inicio - 24 h).
   Sin JavaScript se ven la fecha y la hora que escribe scripts/generar.mjs.
   La cuenta atrás es un reloj de tarjetas: cada cifra cae al cambiar (solo transform, 560 ms).
   Con movimiento reducido no hay segundos ni caída: se muestran días, horas y minutos. */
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

  // Partes de la cuenta atrás: tres grupos de dos cifras. Con días: días, horas y minutos; sin días: horas, minutos y segundos.
  // Con movimiento reducido no hay segundos (se actualiza cada minuto).
  function partes(ms) {
    // Hacia arriba: el último segundo se ve como 00:00:01 y a cero ya aparece el aviso de cierre
    var s = Math.max(0, Math.ceil(ms / 1000));
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600);
    var m = Math.floor((s % 3600) / 60);
    var seg = s % 60;
    if (d) return [[Math.min(d, 99), d === 1 ? 'día' : 'días'], [h, 'horas'], [m, 'min']];
    if (movimiento.matches) return [[h, 'horas'], [m, 'min']];
    return [[h, 'horas'], [m, 'min'], [seg, 'seg']];
  }
  function textoAccesible(lista) {
    return lista.map(function (p) { return p[0] + ' ' + p[1]; }).join(', ');
  }

  // ---- Reloj de tarjetas: cada cifra es una tarjeta partida que cae al cambiar (solo transform) ----
  function mitad(clase, valor) {
    var m = document.createElement('span');
    m.className = 'flip__mitad flip__mitad--' + clase;
    var v = document.createElement('span');
    v.textContent = valor;
    m.appendChild(v);
    return m;
  }
  function crearCifra(valor) {
    var c = document.createElement('span');
    c.className = 'flip';
    c.dataset.v = valor;
    c.appendChild(mitad('arriba', valor));
    c.appendChild(mitad('abajo', valor));
    return c;
  }
  function cambiarCifra(c, valor) {
    if (c.dataset.v === valor) return;
    var anterior = c.dataset.v;
    c.dataset.v = valor;
    var arriba = c.querySelector('.flip__mitad--arriba > span');
    var abajo = c.querySelector('.flip__mitad--abajo > span');
    // Si quedaba una caída a medias, se termina ya: nunca se acumulan hojas
    var restos = c.querySelectorAll('.flip__hoja');
    for (var i = 0; i < restos.length; i++) restos[i].remove();
    if (movimiento.matches || !c.animate) {
      arriba.textContent = valor;
      abajo.textContent = valor;
      return;
    }
    arriba.textContent = valor;
    abajo.textContent = anterior;
    var cae = mitad('arriba', anterior);
    cae.classList.add('flip__hoja');
    var llega = mitad('abajo', valor);
    llega.classList.add('flip__hoja');
    llega.style.transform = 'rotateX(90deg)';
    c.appendChild(cae);
    c.appendChild(llega);
    cae.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }], { duration: 260, easing: 'cubic-bezier(0.7, 0, 0.84, 0)', fill: 'forwards' });
    var fin = llega.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }], { duration: 300, delay: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' });
    fin.onfinish = function () {
      abajo.textContent = valor;
      cae.remove();
      llega.remove();
    };
  }
  function pintarTarjetas(reloj, lista) {
    var firma = lista.map(function (p) { return p[1]; }).join('|');
    var cuerpo = reloj.querySelector('.reloj-tarjetas');
    if (!cuerpo || cuerpo.dataset.firma !== firma) {
      reloj.textContent = '';
      delete reloj.dataset.html;
      cuerpo = document.createElement('span');
      cuerpo.className = 'reloj-tarjetas';
      cuerpo.dataset.firma = firma;
      cuerpo.setAttribute('aria-hidden', 'true');
      lista.forEach(function (p) {
        var g = document.createElement('span');
        g.className = 'reloj-tarjetas__grupo';
        var cifras = document.createElement('span');
        cifras.className = 'reloj-tarjetas__cifras';
        var txt = dos(p[0]);
        cifras.appendChild(crearCifra(txt.charAt(0)));
        cifras.appendChild(crearCifra(txt.charAt(1)));
        var u = document.createElement('span');
        u.className = 'reloj-tarjetas__unidad';
        u.textContent = p[1];
        g.appendChild(cifras);
        g.appendChild(u);
        cuerpo.appendChild(g);
      });
      var leido = document.createElement('span');
      leido.className = 'visually-hidden';
      leido.dataset.leido = '';
      reloj.appendChild(cuerpo);
      reloj.appendChild(leido);
    }
    var grupos = cuerpo.querySelectorAll('.reloj-tarjetas__grupo');
    lista.forEach(function (p, i) {
      var txt = dos(p[0]);
      var cs = grupos[i].querySelectorAll('.flip');
      cambiarCifra(cs[0], txt.charAt(0));
      cambiarCifra(cs[1], txt.charAt(1));
    });
    var leido2 = reloj.querySelector('[data-leido]');
    var t = textoAccesible(lista);
    if (leido2.textContent !== t) leido2.textContent = t;
  }

  function pintarFecha(hito, ms) {
    var t = hito.querySelector('[data-fecha]');
    var iso = new Date(ms).toISOString();
    if (t.getAttribute('data-ms') === String(ms)) return;
    t.setAttribute('data-ms', String(ms));
    t.setAttribute('datetime', iso);
    t.textContent = fechaTexto(ms);
  }

  function pintarReloj(hito, falta, cerrado, conLive) {
    var reloj = hito.querySelector('[data-reloj]');
    reloj.hidden = false;
    reloj.classList.toggle('es-cerrado', falta <= 0);
    // Plazo: aviso (amarillo) con menos de 48 h, urgente (rojo y latido) con menos de 24 h
    hito.classList.toggle('es-aviso', falta > DIA && falta <= 2 * DIA);
    hito.classList.toggle('es-urgente', falta > 0 && falta <= DIA);
    if (falta > 0) {
      pintarTarjetas(reloj, partes(falta));
      return;
    }
    var html = (conLive ? '<span class="live"><span class="live__punto" aria-hidden="true"></span>LIVE</span> ' : '') + '<span data-reloj-texto>' + cerrado + '</span>';
    if (reloj.dataset.html !== html) {
      reloj.dataset.html = html;
      reloj.innerHTML = html;
    }
  }

  // Distintivos LIVE de toda la página (cinta, jornadas, clasificación): visibles solo con su jornada en juego
  var lives = document.querySelectorAll('[data-live]');
  function pintarLives(numeroEnJuego) {
    for (var i = 0; i < lives.length; i++) {
      var ver = numeroEnJuego !== null && String(numeroEnJuego) === lives[i].dataset.jornada;
      if (lives[i].hidden === ver) lives[i].hidden = !ver;
    }
  }

  function tic() {
    var ahora = Date.now();
    var j = null;
    for (var i = 0; i < jornadas.length; i++) {
      if (jornadas[i].ms + enJuegoMs > ahora) { j = jornadas[i]; break; }
    }
    if (!j) { franja.hidden = true; pintarLives(null); return false; }
    if (j !== actual) {
      actual = j;
      for (var k = 0; k < numeros.length; k++) numeros[k].textContent = j.numero;
      if (enlace) enlace.setAttribute('href', (enlace.dataset.base || '') + 'jornadas/jornada-' + j.numero + '.html');
      pintarFecha(hitos.inicio, j.ms);
      pintarFecha(hitos.clausulazos, j.ms - DIA);
    }
    pintarReloj(hitos.inicio, j.ms - ahora, 'Jornada en juego', true);
    pintarReloj(hitos.clausulazos, j.ms - DIA - ahora, 'Clausulazos cerrados', false);
    pintarLives(j.ms <= ahora ? j.numero : null);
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
