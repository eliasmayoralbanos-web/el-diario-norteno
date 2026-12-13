// Hemeroteca de El Diario Norteño: filtros por sección y club, y buscador.
// Busca en data/indice-busqueda.json (noticias de la liga y, si las hay, noticias reales).
// Sin JavaScript se ve el listado completo y el formulario queda oculto.
(function () {
  var form = document.querySelector('[data-filtros]');
  var archivo = document.querySelector('[data-archivo]');
  var resumen = document.querySelector('[data-resumen]');
  var reales = document.querySelector('[data-reales]');
  var realesLista = document.querySelector('[data-reales-lista]');
  if (!form || !archivo) return;

  var campoQ = form.elements.q;
  var campoSeccion = form.elements.seccion;
  var campoClub = form.elements.club;
  var articulos = Array.prototype.slice.call(archivo.querySelectorAll('article[id]'));
  var dias = Array.prototype.slice.call(archivo.querySelectorAll('.hemeroteca__dia'));
  var indice = null;

  var normalizar = function (s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  };
  var textoDe = function (r) {
    return normalizar([r.titulo, r.entradilla, r.texto, r.medio, (r.clubes || []).join(' '), (r.personas || []).join(' ')].join(' '));
  };
  var coincide = function (texto, terminos) {
    return terminos.every(function (t) { return texto.indexOf(t) >= 0; });
  };
  var fechaCorta = function (iso) {
    try {
      return new Date(iso + 'T12:00:00Z').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) { return iso; }
  };

  // Estado inicial desde la URL (?q=&seccion=&club=), que es lo que enlaza «Ver más…»
  var params = new URLSearchParams(location.search);
  campoQ.value = params.get('q') || '';
  campoSeccion.value = params.get('seccion') || '';
  campoClub.value = params.get('club') || '';
  form.hidden = false;

  function aplicar() {
    var q = normalizar(campoQ.value).trim();
    var terminos = q ? q.split(/\s+/) : [];
    var seccion = campoSeccion.value;
    var club = campoClub.value;

    // Noticias de la liga: índice si ya se cargó; si no, el texto de la propia página
    var porId = {};
    if (indice) indice.forEach(function (r) { if (r.id) porId[r.id] = textoDe(r); });

    var visibles = 0;
    articulos.forEach(function (a) {
      var texto = porId[a.id] || normalizar(a.textContent);
      var ok = (!seccion || a.dataset.seccion === seccion) &&
        (!club || (' ' + a.dataset.clubes + ' ').indexOf(' ' + club + ' ') >= 0) &&
        (!terminos.length || coincide(texto, terminos));
      a.hidden = !ok;
      if (ok) visibles++;
    });
    dias.forEach(function (d) { d.hidden = !d.querySelector('article:not([hidden])'); });

    // Noticias reales: solo al buscar, y nunca filtradas por sección o club de la liga
    var deFuera = [];
    if (indice && terminos.length && !seccion && !club) {
      deFuera = indice.filter(function (r) { return r.origen === 'Fútbol real' && coincide(textoDe(r), terminos); });
    }
    realesLista.textContent = '';
    deFuera.forEach(function (r) {
      var li = document.createElement('li');
      li.className = 'hemeroteca__real';
      var meta = document.createElement('p');
      meta.className = 'noticia-lista__meta';
      [r.medio, fechaCorta(r.fecha)].concat(['Fútbol real']).forEach(function (t, i) {
        var s = document.createElement('span');
        if (i === 2) s.className = 'noticia-lista__origen noticia-lista__origen--real';
        s.textContent = t;
        meta.appendChild(s);
      });
      var a = document.createElement('a');
      a.href = r.url;
      a.rel = 'noopener';
      a.target = '_blank';
      a.className = 'hemeroteca__real-enlace';
      a.textContent = r.titulo;
      li.appendChild(a);
      li.appendChild(meta);
      realesLista.appendChild(li);
    });
    reales.hidden = !deFuera.length;

    var filtrado = terminos.length || seccion || club;
    if (!filtrado) {
      resumen.textContent = articulos.length + ' noticias publicadas.';
    } else if (!visibles && !deFuera.length) {
      resumen.textContent = 'Ninguna noticia con esos filtros. Prueba con menos palabras o con todas las secciones.';
    } else {
      resumen.textContent = (visibles + deFuera.length) + (visibles + deFuera.length === 1 ? ' resultado: ' : ' resultados: ') +
        visibles + ' de la Liga Norteña y ' + deFuera.length + ' de fútbol real.';
    }

    // La URL refleja los filtros, para poder compartirla
    var nueva = new URLSearchParams();
    if (campoQ.value.trim()) nueva.set('q', campoQ.value.trim());
    if (seccion) nueva.set('seccion', seccion);
    if (club) nueva.set('club', club);
    var cadena = nueva.toString();
    history.replaceState(null, '', location.pathname + (cadena ? '?' + cadena : '') + location.hash);
  }

  form.addEventListener('submit', function (ev) { ev.preventDefault(); aplicar(); });
  form.addEventListener('input', aplicar);
  form.addEventListener('change', aplicar);
  aplicar();

  fetch(archivo.dataset.indice || '../data/indice-busqueda.json')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (datos) { if (Array.isArray(datos)) { indice = datos; aplicar(); } })
    .catch(function () { /* con file:// no se carga: se busca en el texto de la página */ });
})();
