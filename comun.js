// Piezas que comparten la prueba y la página del programador.
(function () {
  'use strict';
  var AREAS = { LC: 'Lectura Crítica', MA: 'Matemáticas', SC: 'Sociales y Ciudadanas', CN: 'Ciencias Naturales', IN: 'Inglés' };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tiempo(s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function duracion(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m ? m + ' min' : ''); }
  function fecha(f, corta) { return new Date(f).toLocaleString('es-CO', corta ? { hour: 'numeric', minute: '2-digit' } : { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); }
  // Solo se admiten etiquetas conocidas: el contenido de las preguntas nunca ejecuta código.
  var SI = 'p b i u sub sup br table tbody tr td img math mrow mi mn mo mtext mspace mfrac msup msub msubsup msqrt mroot mover munder munderover mtable mtr mtd'.split(' ');
  var AT = { img: ['data-id', 'width', 'height'], td: ['colspan'], math: ['display'], mspace: ['width'], mfrac: ['linethickness'], mover: ['accent'] };
  function limpio(h) {
    var d = new DOMParser().parseFromString('<body>' + (h || '') + '</body>', 'text/html');
    (function ver(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (x) {
        if (x.nodeType === 3) return;
        var t = x.nodeType === 1 ? x.localName : '';
        if (SI.indexOf(t) < 0) { x.remove(); return; }
        Array.prototype.slice.call(x.attributes).forEach(function (a) { if ((AT[t] || []).indexOf(a.name) < 0) x.removeAttribute(a.name); });
        if (t === 'img') x.setAttribute('alt', 'Imagen de la pregunta');
        ver(x);
      });
    })(d.body);
    return d.body.innerHTML;
  }
  window.FP = { AREAS: AREAS, esc: esc, tiempo: tiempo, duracion: duracion, fecha: fecha, limpio: limpio };
})();
