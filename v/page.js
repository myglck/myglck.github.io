// The claim QR page: https://myglck.github.io/v/#CLAIM-ID.CHECK. Reads the check result from the app without any Google
// sign-in (so a phone signed in to several Google accounts still opens it). The part after # never reaches a server log.
// Everything is shown as text (esc); nothing from the data becomes HTML or script.
'use strict';
// Keep the same address as pwa/index.html.
const APP_URL = 'https://script.google.com/macros/s/AKfycbzfFLI2q79URWbBB2annmTCSr50Jc3dA8zTMss1hODTpRg4u5ukDri7m-wZx3_i6Mj6Ng/exec';
const qs = new URLSearchParams(location.search);
const API = location.hostname === 'localhost' && /^http:\/\/localhost:\d+\/$/.test(qs.get('api') || '') ? qs.get('api') : APP_URL;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = iso => { const m = String(iso || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? `${+m[3]} ${MON[m[2] - 1]} ${m[1]}` : ''; };
const msg = t => { $('#main').innerHTML = `<p class="msg">${esc(t)}</p>`; };

function render(v) {
  const days = !v.days.length ? '' : v.days.length > 6 ? `${day(v.days[0])} – ${day(v.days[v.days.length - 1])} (${v.days.length} days)` : v.days.map(day).join(', ');
  const row = (k, x) => (x ? `<tr><th>${esc(k)}</th><td>${esc(x)}</td></tr>` : '');
  $('#main').innerHTML = `<div class="card ${v.valid ? 'ok' : 'bad'}">
    <p class="verdict">${v.valid ? '✓ Genuine: matches the college record' : '✗ Does not match the college record'}</p>
    <table>${row(v.kind === 'Event' ? 'Event claim' : 'Claim No.', v.id)}${row('Event', v.event)}${row('Status', v.status)}${row('Class', v.className)}
      ${row('Roll No.', v.roll)}${row('Student', v.who)}${row('Students', v.students ? String(v.students) : '')}${row('Dates', days)}
      ${row('Periods', `${v.periods} in ${v.subjects} subject${v.subjects === 1 ? '' : 's'}`)}${row('Approved', v.approvedAt ? day(v.approvedAt) + (v.approvedBy ? ' · ' + v.approvedBy : '') : '')}</table>
    <p class="note">Only these details are shown. The full form is with the Class Teacher and the Principal.</p></div>`;
}

async function load() {
  const key = decodeURIComponent(location.hash.slice(1)).trim();
  if (!/^[A-Z0-9-]{6,40}\.[0-9A-F]{8}$/i.test(key)) return msg('This link is not complete. Scan the QR code on the claim form again.');
  try {
    const r = await fetch(API + '?vfy=' + encodeURIComponent(key), { credentials: 'omit', cache: 'no-store', redirect: 'follow' });
    const d = await r.json();
    if (!d || d.error) return msg((d && d.error) || 'The claim could not be checked just now. Please try again in a minute.');
    render(d);
  } catch (e) {
    msg(navigator.onLine === false ? 'You are offline. Connect to the internet and scan again.' : 'The claim could not be checked just now. Please try again in a minute.');
  }
}
window.addEventListener('hashchange', load);
load();
