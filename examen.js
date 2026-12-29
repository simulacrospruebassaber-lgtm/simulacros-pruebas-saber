// Presentación del simulacro: ingreso, sala de espera, prueba, revisión y envío.
(function () {
  'use strict';
  var A = window.FP_API, F = window.FP, app = document.getElementById('app'), esc = F.esc, LET = 'ABCD';
  var E = { vista: 'ingreso', info: null, ses: 0, q: [], bl: {}, i: 0, z: 1, auto: true, resta: 0, marca: 0, salidas: 0, avisos: 0, pend: {}, exits: [], sinRed: false };
  var token = null, sondeo = null, reloj = null, saltar = null, enviando = false, latiendo = false, fuera = null, conf = null, IMG = {};
  var $ = function (s) { return app.querySelector(s); };
  function mem(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function loc(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  var LOGO = '<img class="marca" src="' + (window.FP_LOGO || 'marca-192.png') + '" alt="Fabio Pardo">';
  var VISTO = '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#14160F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  function marco(h, dentro) { return '<div class="ent"><div class="cab"><div class="ancho">' + LOGO + '<div style="flex-grow:1"><div class="bal" style="font-size:20px">Simulacros Saber</div><div style="font-size:14px">Fabio Pardo</div></div>' + (dentro ? '<button class="sec" data-a="salir" style="background:transparent;min-height:44px">Salir</button>' : '') + '</div></div><div class="cpo">' + h + '</div></div>'; }
  function primer() { return E.info ? E.info.nombre.split(' ')[0] : ''; }

  // ---------- Ingreso ----------
  function verIngreso(error) {
    parar(); E.vista = 'ingreso'; var cod = $('#cod') ? $('#cod').value : '', doc = $('#doc') ? $('#doc').value : '';
    app.innerHTML = marco('<div class="dos"><form class="tarj" id="f"><h1 style="font-size:34px">Presenta tu simulacro</h1><p class="m" style="margin-top:8px">Escribe el código que te entregó tu colegio o tu sede y tu número de documento.</p>' +
      '<label class="campo" for="cod">Código del simulacro</label><input id="cod" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + esc(cod) + '">' +
      '<label class="campo" for="doc">Número de documento</label><input id="doc" inputmode="numeric" autocomplete="off" value="' + esc(doc) + '">' +
      (error ? '<div class="aviso" role="alert" style="margin-top:14px">' + esc(error) + '</div>' : '') + '<button class="pri" style="width:100%;margin-top:22px">Entrar</button></form>' +
      '<div style="display:flex;flex-direction:column;gap:20px"><div class="tarj mod-i" style="flex:1"><svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><rect width="76" height="76" rx="20" fill="#14160F"/><g fill="none" stroke="#ABFF04" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="12" y="20" width="22" height="16" rx="3"/><rect x="42" y="20" width="22" height="16" rx="3"/><rect x="27" y="44" width="22" height="16" rx="3"/><path d="M23 36v4M53 36v4M38 60v4M32 64h12"/></g></svg><div><h2 style="font-size:23px">En línea</h2><p class="m" style="margin-top:6px">En los equipos de tu colegio o de la sede. Todo el grupo comienza al mismo tiempo.</p></div></div>' +
      '<div class="tarj mod-i" style="flex:1"><svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><rect width="76" height="76" rx="20" fill="#ABFF04"/><g fill="none" stroke="#14160F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M13 37L38 16L63 37"/><path d="M20 33v27h36v-27"/><rect x="28" y="38" width="20" height="13" rx="2"/><path d="M25 56h26"/></g></svg><div><h2 style="font-size:23px">Virtual</h2><p class="m" style="margin-top:6px">Desde tu casa, dentro de los días habilitados. Tú decides a qué hora comenzar.</p></div></div>' +
      '<p class="m" style="padding:0 6px">No tienes que elegir la modalidad: el código ya sabe cuál te corresponde.</p></div></div>');
    $('#f').addEventListener('submit', entrar); if (!error) $('#cod').focus();
  }
  async function entrar(ev) {
    ev.preventDefault(); var cod = $('#cod').value.trim(), doc = $('#doc').value.trim(), b = $('#f button');
    if (cod.length !== 6) return verIngreso('El código tiene 6 letras y números.');
    if (doc.length < 5) return verIngreso('Escribe tu número de documento.');
    if (!A.lista()) return verIngreso('Esta página todavía no está conectada. Falta completar config.js.');
    b.disabled = true; b.textContent = 'Entrando…';
    try {
      var r = await A.sim('ingresar', { p_codigo: cod, p_documento: doc, p_equipo: equipo() });
      if (r.error) return verIngreso(r.error === 'espera' ? 'Hubo muchos intentos seguidos. Espera diez minutos y vuelve a probar.' : 'El código y el documento no coinciden. Revísalos o pregunta en tu colegio.');
      token = r.token; mem('fp_token', token); await actualizar();
    } catch (e) { verIngreso(e.red ? 'No hay conexión. Revisa el internet y vuelve a intentar.' : 'No pudimos entrar. Vuelve a intentar.'); }
  }
  function equipo() { var u = navigator.userAgent, t = /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? 'Tablet Android' : /Windows/.test(u) ? 'Windows' : /CrOS/.test(u) ? 'Chromebook' : /Mac/.test(u) ? 'Mac' : 'Computador'; return t + ' · ' + (/Edg\//.test(u) ? 'Edge' : /Firefox/.test(u) ? 'Firefox' : /Chrome/.test(u) ? 'Chrome' : 'Safari'); }
  function salirTodo(msj) { mem('fp_token', null); token = null; E.info = null; E.html = ''; verIngreso(msj); }
  function vencido(e) { if (/ingreso_vencido/.test(e.message)) { parar(); salirPantalla(); salirTodo('Tu ingreso se abrió en otro equipo o venció. Vuelve a entrar para continuar donde ibas.'); return true; } return false; }

  // ---------- Sala de espera y simulacro virtual ----------
  async function actualizar() {
    clearTimeout(sondeo);
    try { E.info = await A.sim('estado', { p_token: token }); E.sinRed = false; }
    catch (e) { if (vencido(e)) return; E.sinRed = true; }
    if (E.info && (E.vista === 'ingreso' || E.vista === 'sala')) { E.vista = 'sala'; verSala(); }
    if (E.vista === 'sala' || !E.info) sondeo = setTimeout(actualizar, 4000 + Math.random() * 1500);
  }
  function chips(s) { return '<div style="display:flex;gap:8px;flex-wrap:wrap">' + s.areas.map(function (a) { return '<span class="' + a.area + '" style="display:inline-flex;align-items:center;gap:7px;background:#F5F8E9;border-radius:999px;padding:6px 12px;font-size:14.5px;font-weight:700"><span class="punto"></span>' + F.AREAS[a.area] + ' · ' + a.total + '</span>'; }).join('') + '</div>'; }
  function total(s) { return s.areas.reduce(function (t, a) { return t + a.total; }, 0); }
  function verSala() {
    var n = E.info, S = n.sesiones, h;
    if (n.modalidad === 'linea') {
      var s = S.find(function (x) { return x.estado !== 'enviada' && x.estado !== 'cerrada'; }), fin = !s, ab = s && (s.estado === 'abierta' || s.estado === 'curso');
      if (ab && s.estado === 'abierta' && !(E.contada === s.numero)) { E.contada = s.numero; return contar(3); }
      if (E.contando) return;
      h = '<div class="dos"><div class="tarj" style="flex:1.5 1 480px;text-align:center"><span class="pild">Simulacro en línea · en tu sede</span>' +
        (fin ? '<div class="redondo" style="background:var(--lima);margin-top:36px">' + VISTO + '</div><h1 style="font-size:32px">' + esc(primer()) + ', terminaste el simulacro</h1><p class="m" style="margin-top:10px">Tus resultados aparecerán en la aplicación cuando se publiquen.</p>' :
        ab ? '<div class="redondo" style="background:var(--lima);margin-top:36px">' + VISTO + '</div><h1 style="font-size:32px">' + (s.estado === 'curso' ? 'Tienes la sesión ' + s.numero + ' en curso' : 'El simulacro está abierto') + '</h1><p class="m" style="margin:10px 0 22px">' + total(s) + ' preguntas en ' + F.duracion(s.minutos) + '. La prueba se abre en pantalla completa.</p><button class="pri" data-a="comenzar" data-n="' + s.numero + '">' + (s.estado === 'curso' ? 'Continuar la sesión ' : 'Ir a la sesión ') + s.numero + '</button>' :
        '<div class="reloj"><span><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ABFF04" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg></span></div><h1 style="font-size:32px">' + esc(primer()) + ', ya estás en la sala</h1><p class="m" style="margin:10px auto 0;max-width:440px">La sesión ' + s.numero + ' se abrirá en esta pantalla cuando la persona encargada dé inicio. No cierres la ventana.</p>' +
        '<div style="margin:24px auto 0;max-width:440px;text-align:left"><div style="display:flex;justify-content:space-between;font-weight:800"><span>Compañeros listos</span><span>' + n.sala.listos + ' de ' + n.sala.total + '</span></div><span class="bar" style="margin-top:8px"><i style="background:#6E8A00;width:' + Math.min(100, 100 * n.sala.listos / Math.max(1, n.sala.total)) + '%"></i></span></div>') +
        '</div><div style="display:flex;flex-direction:column;gap:20px"><div class="tarj"><h2 style="font-size:21px;margin-bottom:8px">' + esc(n.simulacro) + '</h2>' +
        [['Colegio', n.colegio + ' · ' + n.grupo]].concat(n.lugar ? [['Lugar', n.lugar]] : []).concat(S.map(function (x) { return ['Sesión ' + x.numero, total(x) + ' preguntas · ' + F.duracion(x.minutos) + (x.estado === 'enviada' ? ' · enviada' : '')]; })).map(function (f) { return '<div class="fila"><span class="m">' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></div>'; }).join('') + '</div>' + verEquipo() + '</div></div>';
    } else {
      var act = S.find(function (x) { return x.estado === 'abierta' || x.estado === 'curso'; }), antes = S.some(function (x) { return x.estado === 'antes'; }), todo = S.every(function (x) { return x.estado === 'enviada'; });
      var a = new Date(n.abre), c = new Date(n.cierra), ya = Math.min(100, Math.max(0, 100 * (new Date(n.ahora) - a) / (c - a)));
      h = '<div style="display:flex;flex-direction:column;gap:20px"><div class="tarj"><span class="pild" style="background:var(--lima)">Simulacro virtual · desde casa</span><h1 style="font-size:34px;margin-top:14px">' + (todo ? esc(primer()) + ', terminaste el simulacro' : act ? esc(primer()) + ', tu simulacro está habilitado' : antes ? 'Todavía no se habilita' : 'Ya pasó la hora límite para comenzar') + '</h1><p class="m" style="margin-top:8px;max-width:680px">' +
        (todo ? 'Tus resultados aparecerán en la aplicación cuando se publiquen.' : act ? 'Puedes presentar las sesiones el mismo día o en días distintos. El reloj de cada sesión empieza cuando la abras y no se detiene.' : antes ? 'Vuelve a entrar con el mismo código cuando se habilite.' : 'La sesión no alcanzaría a terminar antes del cierre. Habla con tu colegio si necesitas una nueva fecha.') + '</p>' +
        '<div style="margin-top:28px;position:relative;height:16px;border-radius:999px;background:var(--linea)"><div style="position:absolute;top:0;bottom:0;left:0;width:' + ya + '%;border-radius:999px;background:var(--tinta)"></div><div style="position:absolute;top:-7px;left:calc(' + ya + '% - 15px);width:30px;height:30px;border-radius:50%;background:var(--lima);border:5px solid var(--tinta)"></div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-top:18px">' + [['Se habilita', n.abre], ['Última hora para comenzar', S[0].ultima], ['Se cierra', n.cierra]].map(function (f) { return '<div><div class="m">' + f[0] + '</div><b>' + esc(F.fecha(f[1])) + '</b></div>'; }).join('') + '</div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:20px">' + S.map(function (s) {
          var ok = s.estado === 'abierta' || s.estado === 'curso', t = { enviada: 'Enviada', antes: 'Aún no se habilita', falta_anterior: 'Primero la sesión ' + (s.numero - 1), cerrada: 'No disponible' }[s.estado];
          return '<div class="tarj" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center;gap:12px"><h2 style="font-size:25px;flex-grow:1">Sesión ' + s.numero + '</h2><b>' + F.duracion(s.minutos) + '</b></div>' + chips(s) + '<p class="m" style="flex-grow:1">' + total(s) + ' preguntas. Una vez la abras, termínala en un solo intento.</p><button class="pri" data-a="' + (s.estado === 'abierta' ? 'confirma' : 'comenzar') + '" data-n="' + s.numero + '"' + (ok ? '' : ' disabled') + '>' + (s.estado === 'curso' ? 'Continuar' : ok ? 'Comenzar ahora' : t) + '</button></div>';
        }).join('') + '</div><div class="dos"><div class="tarj"><h2 style="font-size:21px">Antes de comenzar en casa</h2>' + [['Reserva el tiempo completo', 'Busca un lugar tranquilo. El reloj no se detiene al salir.'], ['Si se va el internet', 'Sigue respondiendo. Las respuestas se guardan en el equipo y se envían cuando vuelva la conexión.'], ['Conecta el cargador', 'Usa computador, tablet o iPad. En celular no se puede presentar.']].map(function (c) { return '<div style="margin-top:12px"><b>' + c[0] + '</b><div class="m">' + c[1] + '</div></div>'; }).join('') + '</div>' + verEquipo() + '</div></div>';
    }
    var nuevo = (E.sinRed ? '<div class="aviso" role="status" style="margin-bottom:16px">Sin conexión. Intentando de nuevo…</div>' : '') + h; if (nuevo !== E.html || !$('.cpo')) { E.html = nuevo; app.innerHTML = marco(nuevo, true); }
  }
  function verEquipo() { return '<div class="tarj"><h2 style="font-size:21px;margin-bottom:8px">Este equipo</h2>' + [['Es computador, tablet o iPad', true], [navigator.onLine ? 'Tiene conexión a internet' : 'No tiene conexión a internet', navigator.onLine], [puedeCompleta() ? 'Permite pantalla completa' : 'No permite pantalla completa: avisa a la persona encargada', puedeCompleta()]].map(function (c) { return '<div class="chk' + (c[1] ? '' : ' no') + '"><i aria-hidden="true">' + (c[1] ? '✓' : '!') + '</i>' + c[0] + '</div>'; }).join('') + '</div>'; }
  function contar(k) {
    E.contando = true;
    app.innerHTML = marco('<div class="tarj" style="text-align:center"><div class="cuenta bal" aria-live="assertive">' + k + '</div><h1 style="font-size:32px">Comenzamos todos</h1></div>', true);
    setTimeout(function () { if (E.vista !== 'sala') { E.contando = false; return; } if (k > 1) return contar(k - 1); E.contando = false; E.html = ''; verSala(); }, 1000);
  }

  // ---------- Pantalla completa ----------
  var raiz = document.documentElement;
  function puedeCompleta() { return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); }
  function completa() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  async function pedirPantalla() { try { await (raiz.requestFullscreen ? raiz.requestFullscreen({ navigationUI: 'hide' }) : raiz.webkitRequestFullscreen && raiz.webkitRequestFullscreen()); } catch (e) { /* el navegador no lo permitió */ } }
  function salirPantalla() { try { if (completa()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* nada */ } }

  // ---------- Comenzar o retomar ----------
  async function comenzar(n) {
    clearTimeout(sondeo); await pedirPantalla(); app.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    try {
      var r = await A.sim('comenzar', { p_token: token, p_sesion: n });
      if (r.error) { salirPantalla(); E.vista = 'sala'; return actualizar(); }
      E.ses = n; E.id = r.intento; E.bl = r.bloques; E.i = r.actual; E.pend = {}; E.exits = [];
      var pos = {}; E.areas = [];
      E.q = r.preguntas.map(function (q, i) { if (!pos[q.area]) { pos[q.area] = 0; E.areas.push({ a: q.area, ini: i, n: 0 }); } q.n = ++pos[q.area]; E.areas[E.areas.length - 1].n++; q.s = q.segundos; q.c = q.cambios; q.h = q.historial || []; q.m = q.marcada; q.d = q.duda; return q; });
      E.q.forEach(function (q, i) { if (q.bloque != null) { var b = E.bl[q.bloque]; if (b.de == null) b.de = q.n; b.a = q.n; } });
      recuperar(); if (E.i >= E.q.length) E.i = 0;
      E.vista = 'prueba'; tomar(r.reloj); verPrueba(true); clearInterval(reloj); reloj = setInterval(segundo, 1000); latir(3000); cargarImagenes();
      if (puedeCompleta() && !completa()) avisoPantalla(true);
    } catch (e) { salirPantalla(); if (vencido(e)) return; E.vista = 'sala'; E.sinRed = true; verSala(); sondeo = setTimeout(actualizar, 3000); }
  }
  function tomar(r) {
    if (!r || r.error) return; E.resta = r.restante; E.marca = performance.now(); E.salidas = Math.max(E.salidas, r.salidas);
    if (r.estado === 'enviada') return terminada();
    if (r.estado === 'pausa' && E.vista !== 'pausa') { E.antes = E.vista; E.vista = 'pausa'; clearTimeout(saltar); cerrarVelo(); fuera = null; verPausa(); }
    else if (r.estado === 'curso' && E.vista === 'pausa') { E.vista = E.antes || 'prueba'; if (E.vista === 'revision') verRevision(); else verPrueba(true); if (puedeCompleta() && !completa()) avisoPantalla(true); }
  }
  function queda() { return E.vista === 'pausa' ? E.resta : Math.max(0, E.resta - (performance.now() - E.marca) / 1000); }

  // ---------- Guardado: primero en el equipo, luego en el servidor ----------
  function llave() { return 'fp_sim_' + E.id; }
  function anotar(i) { E.pend[i] = 1; loc(llave(), JSON.stringify({ r: Object.keys(E.pend).map(function (k) { return fila(+k); }), x: E.exits, i: E.i })); }
  function fila(i) { var q = E.q[i]; return { i: i, o: q.m == null ? null : q.m, d: !!q.d, s: Math.round(q.s), c: q.c, h: q.h.slice(-60) }; }
  function recuperar() {
    var g = null; try { g = JSON.parse(loc(llave())); } catch (e) { g = null; }
    if (!g) return; (g.r || []).forEach(function (f) { var q = E.q[f.i]; if (q && f.s >= q.s) { q.m = f.o; q.d = f.d; q.s = f.s; q.c = f.c; q.h = f.h; E.pend[f.i] = 1; } }); E.exits = g.x || []; if (g.i != null) E.i = g.i;
  }
  function latir(ms) { clearTimeout(sondeo); sondeo = setTimeout(latido, ms); }
  async function latido() {
    if (latiendo || !E.id) return; latiendo = true; clearTimeout(sondeo);
    var ks = Object.keys(E.pend).slice(0, 150), v = {}, xs = E.exits.slice(0, 100), ok = false; ks.forEach(function (k) { v[k] = JSON.stringify(fila(+k)); });
    try {
      var r = await A.sim('latido', { p_token: token, p_sesion: E.ses, p_respuestas: ks.map(function (k) { return JSON.parse(v[k]); }), p_salidas: xs, p_actual: E.i }); ok = true;
      ks.forEach(function (k) { if (JSON.stringify(fila(+k)) === v[k]) delete E.pend[k]; }); E.exits = E.exits.slice(xs.length);
      if (Object.keys(E.pend).length || E.exits.length) loc(llave(), JSON.stringify({ r: Object.keys(E.pend).map(function (k) { return fila(+k); }), x: E.exits, i: E.i })); else loc(llave(), null);
      red(true); tomar(r);
    } catch (e) { if (vencido(e)) { latiendo = false; return; } red(false); }
    latiendo = false; if (E.vista === 'prueba' || E.vista === 'revision' || E.vista === 'pausa') latir(!ok ? 5000 : E.vista === 'pausa' ? 4000 : 7000 + Math.random() * 2000);
  }
  function red(ok) { if (E.sinRed === !ok) return; E.sinRed = !ok; var f = $('#red'); if (f) f.innerHTML = franja(); }
  function franja() { return E.sinRed ? '<div class="sin" role="status">Sin conexión. Sigue respondiendo: tus respuestas se guardan en este equipo.</div>' : ''; }

  function segundo() {
    if (E.vista !== 'prueba' && E.vista !== 'revision') return;
    var r = queda(), t = $('#resta'); if (t) { t.textContent = F.tiempo(r); t.parentNode.classList.toggle('poco', r < 600); }
    if (E.vista === 'prueba' && !document.hidden) { var q = E.q[E.i]; q.s += 1; var x = $('#tq'); if (x) x.textContent = F.tiempo(q.s); if (Math.round(q.s) % 10 === 0) anotar(E.i); }
    if (r <= 0 && !enviando) enviar(true);
  }

  // ---------- Prueba ----------
  function cabeza() {
    return '<div class="cab">' + LOGO + '<div class="areas">' + E.areas.map(function (a) { var h = hechas(a), on = E.vista === 'prueba' && E.q[E.i].area === a.a; return '<button class="ar ' + a.a + '" data-a="ir" data-n="' + a.ini + '" aria-current="' + on + '"><span><i class="punto"></i><span class="nl">' + F.AREAS[a.a] + '</span><span class="nc">' + F.AREAS[a.a].split(' ')[0] + '</span> <small>' + h + ' de ' + a.n + '</small></span><span class="bar"><i style="width:' + 100 * h / a.n + '%"></i></span></button>'; }).join('') + '</div>' +
      (E.vista === 'prueba' ? '<div class="tq">Esta pregunta<b class="bal" id="tq">' + F.tiempo(E.q[E.i].s) + '</b></div>' : '') + '<div class="tr' + (queda() < 600 ? ' poco' : '') + '">Te queda<b class="bal" id="resta">' + F.tiempo(queda()) + '</b></div></div><div id="red">' + franja() + '</div>';
  }
  function hechas(a) { var n = 0; for (var i = a.ini; i < a.ini + a.n; i++) if (E.q[i].m != null) n++; return n; }
  function areaDe(i) { return E.areas.find(function (a) { return i >= a.ini && i < a.ini + a.n; }); }
  function partes(q) { // a la izquierda lo que se lee; a la derecha lo que se responde
    var h = F.limpio(q.enunciado);
    if (q.bloque != null) { var b = E.bl[q.bloque], num = b.de === b.a ? 'la pregunta ' + b.de : 'las preguntas ' + b.de + ' a ' + b.a; return ['<p><b>Responde ' + num + ' con esta información.</b></p>' + F.limpio(b.contenido) || h, h || '<p>Elige la palabra para el espacio <b>(' + q.n + ')</b>.</p>', 'Texto para varias preguntas']; }
    var d = document.createElement('div'); d.innerHTML = h; var u = d.lastElementChild;
    if (d.children.length > 1 && u.localName === 'p' && !u.querySelector('img')) { u.remove(); return [d.innerHTML, u.outerHTML, 'Enunciado']; }
    return [h, '', 'Enunciado'];
  }
  function verPrueba(arriba) {
    var q = E.q[E.i], a = areaDe(E.i), p = partes(q), izq = $('.h1'), cl = q.bloque != null ? 'b' + q.bloque : 'q' + E.i, misma = izq && izq.dataset.k === cl, top = misma ? izq.scrollTop : 0, nums = '';
    for (var i = a.ini; i < a.ini + a.n; i++) { var x = E.q[i]; nums += '<button class="n' + (x.m != null ? ' r' : '') + (i === E.i ? ' c' : '') + (x.d ? ' d' : '') + '" data-a="ir" data-n="' + i + '" aria-label="Pregunta ' + x.n + (x.m != null ? ', respondida' : ', sin responder') + (x.d ? ', en duda' : '') + '"' + (i === E.i ? ' aria-current="true"' : '') + '>' + x.n + '</button>'; }
    var der = $('.h2') && !arriba ? $('.h2').scrollTop : 0;
    app.innerHTML = '<div class="ex z' + E.z + '">' + cabeza() + '<div class="hojas"><section class="hoja h1" data-k="' + cl + '" tabindex="0" aria-label="' + p[2] + '"><div class="sup"><h2 style="font-size:19px">' + p[2] + '</h2><div style="display:flex;gap:6px"><button class="mini" data-a="menos" aria-label="Reducir la letra">A−</button><button class="mini" data-a="mas" aria-label="Agrandar la letra" style="font-size:18px">A+</button></div></div><div class="txt">' + p[0] + '</div></section>' +
      '<section class="hoja h2" aria-label="Pregunta"><div class="sup"><h1 style="font-size:28px">Pregunta ' + q.n + ' <span style="font-size:17px;color:var(--suave)">de ' + a.n + '</span></h1><button class="duda" data-a="duda" aria-pressed="' + !!q.d + '"><svg width="17" height="17" viewBox="0 0 24 24" fill="' + (q.d ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4l-6 4Z"/></svg>' + (q.d ? 'En duda' : 'Marcar para revisar') + '</button></div><div class="txt">' + p[1] + '</div>' +
      '<div class="ops">' + q.opciones.map(function (o, k) { return '<button class="op txt" data-a="op" data-n="' + k + '" aria-pressed="' + (q.m === k) + '"><span class="letra bal">' + LET[k] + '</span><span>' + F.limpio(o) + '</span></button>'; }).join('') + '</div><button class="auto" data-a="auto" aria-pressed="' + E.auto + '"><i aria-hidden="true"></i>Pasar a la siguiente al marcar</button></section></div>' +
      '<div class="pie"><button class="sec" data-a="ant"' + (E.i ? '' : ' disabled') + '>Anterior</button><div class="tira">' + nums + '</div><button class="sec" data-a="revisar">Terminar</button><button class="pri" data-a="sig">Siguiente</button></div></div>';
    if (misma) $('.h1').scrollTop = top; $('.h2').scrollTop = der; var c = $('.tira .c'); if (c) c.parentNode.scrollLeft = c.offsetLeft - c.parentNode.clientWidth / 2 + 22; pintarImagenes();
  }
  function ir(i) { clearTimeout(saltar); anotar(E.i); if (i >= E.q.length) return revisar(); if (i < 0) return; E.i = i; E.vista = 'prueba'; verPrueba(true); }
  function marcar(k) {
    var q = E.q[E.i], o = $('.ops'); if (q.m !== k) { if (q.m != null) q.c++; q.h.push([k, Math.round(q.s)]); q.m = k; anotar(E.i); latir(1200); }
    o.querySelectorAll('.op').forEach(function (b, j) { b.setAttribute('aria-pressed', j === k); });
    clearTimeout(saltar); var i = E.i; if (E.auto && !q.d) saltar = setTimeout(function () { if (E.vista === 'prueba' && E.i === i) ir(i + 1); }, 700); else { var n = $('.tira .c'); if (n) n.classList.add('r'); }
  }

  // ---------- Imágenes: se piden una vez y quedan en memoria ----------
  function pintarImagenes() { app.querySelectorAll('img[data-id]').forEach(function (m) { var x = IMG[m.dataset.id]; if (typeof x === 'string') m.src = x; else pedirImagen(m.dataset.id); }); }
  async function pedirImagen(id) {
    if (IMG[id]) return; IMG[id] = 1;
    try { var r = await A.sim('imagen', { p_token: token, p_id: id }); if (r) { IMG[id] = r.url || 'data:' + r.tipo + ';base64,' + r.datos; app.querySelectorAll('img[data-id="' + id + '"]').forEach(function (m) { m.src = IMG[id]; }); } }
    catch (e) { IMG[id] = 0; setTimeout(function () { if (E.vista === 'prueba') pintarImagenes(); }, 4000); }
  }
  async function cargarImagenes() { // por si se va el internet más adelante
    var ids = (JSON.stringify(E.q.map(function (q) { return [q.enunciado, q.opciones]; })) + JSON.stringify(E.bl)).match(/data-id=\\"\w+/g) || [];
    for (var i = 0; i < ids.length; i++) await pedirImagen(ids[i].replace(/.*"/, ''));
  }

  // ---------- Revisión y envío ----------
  function revisar() { clearTimeout(saltar); anotar(E.i); E.vista = 'revision'; verRevision(); }
  function verRevision() {
    var d = 0, b = 0, B = function (i, c) { var q = E.q[i]; return '<button class="n ' + c + '" data-a="ir" data-n="' + i + '" aria-label="' + F.AREAS[q.area] + ', pregunta ' + q.n + '">' + q.n + '</button>'; };
    var R = E.areas.map(function (a) { var D = [], S = []; for (var i = a.ini; i < a.ini + a.n; i++) { if (E.q[i].d) D.push(i); if (E.q[i].m == null) S.push(i); } d += D.length; b += S.length; return { a: a, D: D, S: S }; });
    app.innerHTML = '<div class="ex z1">' + cabeza() + '<div class="hojas"><section class="hoja h1"><h1 style="font-size:32px">' + (b || d ? 'Revisa antes de enviar' : 'Respondiste todo y no dejaste dudas') + '</h1><p class="m" style="margin:8px 0 24px;font-size:17px">' + (b || d ? 'Toca un número para volver a esa pregunta.' : 'Puedes enviar la sesión o volver a la prueba mientras te quede tiempo.') + '</p>' +
      R.map(function (r) { var h = hechas(r.a); return '<div class="' + r.a.a + '" style="margin-bottom:22px;font-size:17px"><div style="display:flex;gap:10px;align-items:center"><span class="punto"></span><b style="flex-grow:1">' + F.AREAS[r.a.a] + '</b><span>' + h + ' de ' + r.a.n + ' respondidas</span></div><span class="bar" style="margin-top:9px"><i style="width:' + 100 * h / r.a.n + '%"></i></span></div>'; }).join('') +
      '<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:30px"><div class="dato" style="background:#FFF3DC;color:#6B3F00"><b class="bal">' + d + '</b>en duda</div><div class="dato"><b class="bal">' + b + '</b>sin responder</div></div></section><section class="hoja h2">' +
      R.map(function (r) { return '<div class="' + r.a.a + '" style="padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid var(--linea)"><h2 style="font-size:21px;display:flex;gap:10px;align-items:center"><span class="punto"></span>' + F.AREAS[r.a.a] + '</h2>' + (r.D.length ? '<div style="font-weight:800;margin-top:12px;color:#6B3F00">En duda</div><div class="num">' + r.D.map(function (i) { return B(i, 'nd'); }).join('') + '</div>' : '') + (r.S.length ? '<div style="font-weight:800;margin-top:12px">Sin responder</div><div class="num">' + r.S.map(function (i) { return B(i, 'nb'); }).join('') + '</div>' : '') + (r.D.length || r.S.length ? '' : '<div style="margin-top:10px;color:#17552F;font-weight:800">Completa y sin dudas</div>') + '</div>'; }).join('') +
      '</section></div><div class="pie" style="justify-content:space-between"><button class="sec" data-a="volver">Volver a la prueba</button><button class="pri" data-a="preguntar">Enviar sesión ' + E.ses + '</button></div></div>';
  }
  function preguntar() { var b = E.q.filter(function (q) { return q.m == null; }).length; velo('<h2>' + (b ? (b === 1 ? 'Te falta 1 pregunta por responder' : 'Te faltan ' + b + ' preguntas por responder') : '¿Enviar la sesión ' + E.ses + '?') + '</h2><p>Cuando la envíes no podrás volver a sus preguntas. Todavía te quedan ' + F.tiempo(queda()) + '.</p><div class="bots"><button class="sec" data-a="cerrar">Seguir revisando</button><button class="pri" data-a="enviar">Enviar sesión ' + E.ses + '</button></div>'); }
  async function enviar(porTiempo) {
    if (enviando) return; enviando = true; clearTimeout(saltar); anotar(E.i);
    velo('<h2>' + (porTiempo ? 'Se terminó el tiempo' : 'Enviando tus respuestas') + '</h2><p id="est">No cierres esta ventana.</p>');
    for (var v = 0; ; v++) {
      try {
        while (latiendo || Object.keys(E.pend).length || E.exits.length) { if (latiendo) { await new Promise(function (s) { setTimeout(s, 150); }); continue; } var antes = Object.keys(E.pend).length + E.exits.length; await latido(); if (E.vista === 'enviada' || E.vista === 'ingreso' || E.vista === 'pausa') { enviando = false; return; } if (Object.keys(E.pend).length + E.exits.length >= antes && E.sinRed) throw { red: true, message: '' }; }
        var r = await A.sim('enviar', { p_token: token, p_sesion: E.ses }); if (r.error === 'pausa') { cerrarVelo(); enviando = false; latir(100); return; }
        enviando = false; return terminada();
      } catch (e) { if (vencido(e)) { enviando = false; return; } if (!e.red) { enviando = false; velo('<h2>No se pudo enviar</h2><p>Tus respuestas están guardadas. Llama a la persona encargada o vuelve a intentar.</p><button class="pri" style="width:100%" data-a="enviar">Volver a intentar</button>'); return; } var t = document.getElementById('est'); if (t) t.textContent = 'Sin conexión. Tus respuestas están guardadas en este equipo y se enviarán apenas vuelva el internet. No cierres esta ventana.'; await new Promise(function (s) { setTimeout(s, 4000); }); }
    }
  }
  function terminada() {
    if (E.vista === 'enviada') return; parar(); cerrarVelo(); E.vista = 'enviada'; loc(llave(), null); fuera = null; salirPantalla();
    var n = E.q.filter(function (q) { return q.m != null; }).length, s = E.info && E.info.sesiones.find(function (x) { return x.numero === E.ses + 1; }); E.id = null;
    app.innerHTML = '<div class="ex"><div class="lleno"><div class="caja" style="max-width:600px;text-align:center"><div class="redondo" style="background:var(--lima)">' + VISTO + '</div><h1 style="font-size:34px">Sesión ' + E.ses + ' enviada</h1><p style="margin-bottom:0">Respondiste ' + n + ' de ' + E.q.length + ' preguntas.</p>' + (s ? '<div class="dato" style="text-align:left;margin-top:22px;font-weight:600"><b style="font-size:19px;margin-bottom:4px">Te falta la sesión ' + s.numero + '</b>' + s.areas.map(function (a) { return F.AREAS[a.area]; }).join(', ') + '. ' + total(s) + ' preguntas, ' + F.duracion(s.minutos) + '.</div>' : '') + '<p style="margin-top:18px">Tus resultados aparecerán en la aplicación cuando se publiquen.</p><button class="pri" data-a="' + (s ? 'sala' : 'salir') + '">' + (s ? 'Volver a la sala' : 'Salir') + '</button></div></div></div>';
  }
  function verPausa() { var n = E.q.filter(function (q) { return q.m != null; }).length; app.innerHTML = '<div class="ex"><div class="lleno"><div class="caja" style="max-width:600px;text-align:center"><div class="redondo" style="background:#FDE7E7"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#B3262B" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M8.5 5v14M15.5 5v14"/></svg></div><h1 style="font-size:34px">La prueba está en pausa</h1><p>La pausó la persona encargada del simulacro. Quédate en tu puesto: esta pantalla continuará sola.</p><div style="display:flex;gap:12px;flex-wrap:wrap;text-align:left"><div class="dato">Tiempo detenido en<b class="bal">' + F.tiempo(E.resta) + '</b></div><div class="dato" style="background:#E3F6EA;color:#17552F">Respuestas marcadas<b class="bal">' + n + ' de ' + E.q.length + '</b></div></div></div></div></div>'; }

  // ---------- Salidas de la ventana ----------
  function enPrueba() { return (E.vista === 'prueba' || E.vista === 'revision') && !enviando; }
  function sale(m) { if (enPrueba() && !fuera && E.id) { fuera = { m: m, t: Date.now() }; clearTimeout(saltar); } }
  function vuelve() {
    if (!fuera || document.hidden || !document.hasFocus()) return;
    if (fuera.m === 'pantalla' && puedeCompleta() && !completa()) return;
    var s = (Date.now() - fuera.t) / 1000; E.exits.push({ id: uuid(), m: fuera.m, s: Math.round(s * 10) / 10 }); fuera = null; anotar(E.i); latir(300);
    var pant = E.exits[E.exits.length - 1].m === 'pantalla';
    if (s < 3 || pant) { if (s >= 3) E.salidas++; if (puedeCompleta() && !completa()) avisoPantalla(); return; }
    E.salidas++; var t = Math.round(s), d = t < 90 ? t + ' segundos' : Math.round(t / 60) + ' minutos';
    velo('<h2>Saliste de la ventana</h2><p>Estuviste fuera ' + d + '.</p><div class="bal" style="font-size:21px">' + (E.salidas === 1 ? 'Es tu primera salida' : 'Van ' + E.salidas + ' salidas') + '</div><p>La prueba no se detiene: el tiempo siguió corriendo. Cada salida aparece en el informe que recibe tu colegio.</p><button class="pri" style="width:100%" data-a="regresar">Volver a la prueba</button>');
  }
  function avisoPantalla(inicio) { if (!inicio) sale('pantalla'); velo('<h2>Pon la prueba en pantalla completa</h2><p>' + (inicio ? 'El simulacro se presenta en pantalla completa. El tiempo ya está corriendo.' : 'La prueba no se detiene y esta salida queda registrada en el informe de tu colegio.') + '</p><button class="pri" style="width:100%" data-a="regresar">Volver a la pantalla completa</button>'); }
  function uuid() { return crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16); }); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) sale('oculta'); else setTimeout(vuelve, 50); });
  window.addEventListener('blur', function () { sale('foco'); }); window.addEventListener('focus', function () { setTimeout(vuelve, 50); });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { document.addEventListener(e, function () { if (completa()) return setTimeout(vuelve, 50); if (enPrueba() && E.id && !document.hidden) avisoPantalla(); }); });
  window.addEventListener('beforeunload', function (e) { if (enPrueba() && E.id) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('online', function () { if (E.id) latir(100); });
  ['contextmenu', 'copy', 'cut', 'dragstart'].forEach(function (e) { document.addEventListener(e, function (x) { if (enPrueba() && E.id) x.preventDefault(); }); });

  // ---------- Ventanas y botones ----------
  function velo(h) { cerrarVelo(); conf = document.createElement('div'); conf.className = 'velo'; conf.innerHTML = '<div class="caja" role="alertdialog" aria-modal="true">' + h + '</div>'; conf.addEventListener('click', boton); app.after(conf); if (completa()) (document.fullscreenElement || document.webkitFullscreenElement) === raiz || app.appendChild(conf); var b = conf.querySelector('button'); if (b) b.focus(); }
  function cerrarVelo() { if (conf) { conf.remove(); conf = null; } }
  function parar() { clearTimeout(sondeo); clearTimeout(saltar); clearInterval(reloj); }
  async function boton(ev) {
    var b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; var n = +b.dataset.n;
    switch (b.dataset.a) {
      case 'salir': salirTodo(); break;
      case 'sala': E.vista = 'sala'; E.html = ''; verSala(); actualizar(); break;
      case 'confirma': velo('<h2>¿Comenzar la sesión ' + n + '?</h2><p>El reloj empieza ahora y no se detiene, aunque cierres la ventana.</p><div class="bots"><button class="sec" data-a="cerrar">Todavía no</button><button class="pri" data-a="comenzar" data-n="' + n + '">Comenzar</button></div>'); break;
      case 'comenzar': cerrarVelo(); comenzar(n); break;
      case 'ir': ir(n); break; case 'ant': ir(E.i - 1); break; case 'sig': ir(E.i + 1); break;
      case 'op': marcar(n); break;
      case 'duda': E.q[E.i].d = !E.q[E.i].d; clearTimeout(saltar); anotar(E.i); verPrueba(); break;
      case 'auto': E.auto = !E.auto; b.setAttribute('aria-pressed', E.auto); break;
      case 'menos': E.z = Math.max(0, E.z - 1); $('.ex').className = 'ex z' + E.z; break; case 'mas': E.z = Math.min(3, E.z + 1); $('.ex').className = 'ex z' + E.z; break;
      case 'revisar': revisar(); break; case 'volver': E.vista = 'prueba'; verPrueba(true); break;
      case 'preguntar': preguntar(); break; case 'cerrar': cerrarVelo(); break; case 'enviar': cerrarVelo(); enviar(false); break;
      case 'regresar': if (puedeCompleta() && !completa()) await pedirPantalla(); if (!puedeCompleta() || completa() || !document.fullscreenEnabled) cerrarVelo(); setTimeout(vuelve, 60); break;
    }
  }
  app.addEventListener('click', boton);
  document.addEventListener('keydown', function (e) { if (E.vista !== 'prueba' || conf || e.ctrlKey || e.metaKey || e.altKey) return; var k = LET.indexOf(e.key.toUpperCase()); if (e.key.length === 1 && k >= 0 && k < E.q[E.i].opciones.length) marcar(k); else if (e.key === 'ArrowRight') ir(E.i + 1); else if (e.key === 'ArrowLeft') ir(E.i - 1); });

  token = mem('fp_token'); if (token) { E.vista = 'sala'; app.innerHTML = marco('<div class="tarj">Entrando…</div>'); actualizar(); } else verIngreso();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.FP_DEMO) navigator.serviceWorker.register('sw.js').catch(function () { /* sin caché */ });
  window.FP_EXAMEN = { estado: E, latido: latido };
})();
