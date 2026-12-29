// Comunicación con Supabase, sin librerías externas.
(function () {
  'use strict';
  var C = window.FP_CONFIG || {}, sesion = null;
  function ErrorRed() { var e = new Error('red'); e.red = true; return e; }
  async function pedir(ruta, cuerpo, token, ms) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, ms || 20000), r;
    var h = { apikey: C.clave, 'content-type': 'application/json' };
    // Las claves nuevas (sb_publishable_…) no son un token: van solo en «apikey».
    if (token) h.authorization = 'Bearer ' + token; else if (String(C.clave).indexOf('sb_') !== 0) h.authorization = 'Bearer ' + C.clave;
    try { r = await fetch(C.url + ruta, { method: 'POST', headers: h, body: JSON.stringify(cuerpo || {}), signal: ctl.signal }); }
    catch (e) { throw ErrorRed(); } finally { clearTimeout(t); }
    if (r.status >= 500 || r.status === 429) throw ErrorRed();
    var d = null; try { d = await r.json(); } catch (e) { d = null; }
    if (!r.ok) { var x = new Error((d && (d.message || d.error || d.msg || d.error_code)) || 'Error ' + r.status); x.estado = r.status; throw x; }
    return d;
  }
  function guardar(s) { sesion = s; try { if (s) sessionStorage.setItem('fp_prog', JSON.stringify(s)); else sessionStorage.removeItem('fp_prog'); } catch (e) { /* sin almacenamiento */ } }
  async function vigente() {
    if (!sesion) { try { sesion = JSON.parse(sessionStorage.getItem('fp_prog')); } catch (e) { sesion = null; } }
    if (!sesion) throw new Error('sin_sesion');
    if (Date.now() > sesion.vence - 60000) { try { poner(await pedir('/auth/v1/token?grant_type=refresh_token', { refresh_token: sesion.refresco })); } catch (e) { if (!e.red) guardar(null); throw e.red ? e : new Error('sin_sesion'); } }
    return sesion.token;
  }
  function poner(d) { guardar({ token: d.access_token, refresco: d.refresh_token, vence: Date.now() + d.expires_in * 1000 }); }
  window.FP_API = window.FP_API || {
    lista: function () { return /^https?:/.test(C.url) && C.url.indexOf('TU-PROYECTO') < 0; },
    sim: function (f, a) { return pedir('/rest/v1/rpc/sim_' + f, a); },
    adm: async function (f, a) { return pedir('/rest/v1/rpc/adm_' + f, a, await vigente(), 90000); },
    conexion: async function (accion) { return pedir('/functions/v1/conexion-app', { accion: accion }, await vigente(), 90000); },
    entrar: async function (correo, clave) { poner(await pedir('/auth/v1/token?grant_type=password', { email: correo, password: clave })); },
    salir: function () { guardar(null); }
  };
})();
