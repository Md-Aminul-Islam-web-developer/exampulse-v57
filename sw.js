var C = 'examPulse-v56';
var H = 'ep-heavy-v1'; /* OCR/PDF engine: version-er baire, tai app update-e 17MB abar namena */
var HEAVY_LAZY = ['./tesseract-core.wasm.js'];
var HEAVY = ['./pdf_min.js', './pdf_worker_min.js', './tesseract.min.js', './worker.min.js', './tesseract-core-simd.wasm.js', './ben.traineddata', './eng.traineddata'];
function warm() { return caches.open(H).then(function (c) { return Promise.all(HEAVY.map(function (u) { return c.match(u).then(function (m) { return m || c.add(u).catch(function () {}); }); })); }); }
var CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './book.html', './jobs.html',
  './css/addons-1.css',
  './css/addons-2.css',
  './css/base.css',
  './css/v52.css',
  './js/00-core.js',
  './js/00a-security.js',
  './js/01-ocr.js',
  './js/02-gdrive-backup.js',
  './js/03-input-sheet.js',
  './js/04-addons-01-reminder-notebook.js',
  './js/05-addons-02-revision-mocktest-vault.js',
  './js/06-addons-03-rings-heatmap-flashcards.js',
  './js/07-addons-04.js',
  './js/08-addons-05.js',
  './js/09-addons-06-collapsible.js',
  './js/10-addons-07-pdf-routine.js',
  './js/11-addons-08-voice-audio.js',
  './js/12-addons-09-ics-studyhours.js',
  './js/13-addons-10-pin-plan.js',
  './js/14-addons-11-cheatsheet-friend-timetable.js',
  './js/15-addons-12-todo-checklist.js',
  './js/16-addons-13-focus-journal.js',
  './js/17-addons-14-insights-home.js',
  './js/18-bcs-practice-1.js',
  './js/19-bcs-practice-2.js',
  './js/20-analysis-hub.js',
  './js/21-pdf-books.js',
  './js/22-upgrade-pack.js',
  './js/23-audio-books.js',
  './js/24-helper-T.js',
  './js/25-syllabus-import.js',
  './js/26-link-tasks.js',
  './js/27-topic-notes.js',
  './js/28-profile.js',
  './js/29-pin-fixes.js',
  './js/30-mark-sheet.js',
  './js/31-report-sheets.js',
  './js/32-delete-addons.js',
  './js/33-theme-fix.js',
  './js/34-addons-15-routine-ocr-home.js',
  './js/40-features-v52.js',
  './js/41-polish-v52.js',
  './js/42-hardening-v54.js'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function (c) { return c.addAll(CORE); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('examPulse-') === 0 && k !== C; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  var u0 = new URL(req.url);
  if (req.method !== 'GET' || u0.origin !== location.origin) return;
  var key = u0.search ? new Request(u0.origin + u0.pathname) : req; /* ?go=add and ?source=pwa share one cache entry */
  function fromCache() {
    return caches.match(key).then(function (m) {
      return m || (req.mode === 'navigate' ? caches.match('./index.html') : null);
    });
  }
  var heavyName = HEAVY.concat(HEAVY_LAZY).filter(function (u) { return new URL(req.url).pathname.slice(-u.length + 1) === u.slice(1); })[0];
  if (heavyName) {
    e.respondWith(caches.match(key).then(function (m) {
      return m || fetch(req).then(function (r) { if (r && r.status === 200) { var k = r.clone(); caches.open(H).then(function (c) { c.put(key, k); }).catch(function () {}); } return r; });
    }));
    return;
  }
  var net = fetch(req).then(function (r) {
    if (r && r.status === 200) { var k = r.clone(); caches.open(C).then(function (c) { return c.put(key, k); }).catch(function () {}); }
    return r;
  });
  var slow = new Promise(function (res) {
    setTimeout(function () { fromCache().then(function (m) { if (m) res(m); }); }, 4000);
  });
  e.respondWith(
    Promise.race([net, slow]).catch(function () {
      return fromCache().then(function (m) { return m || Response.error(); });
    })
  );
});

/* ---- background reminder (periodic sync) + notification click ---- */
var META = 'ep-meta';
function readMeta() {
  return caches.open(META).then(function (c) { return c.match('cfg'); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; });
}
function writeMeta(o) {
  return caches.open(META).then(function (c) { return c.put('cfg', new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } })); });
}
function today() { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }

self.addEventListener('message', function (e) {
  var d = e.data;
  if (!d) return;
  if (d.t === 'warm') { e.waitUntil(warm()); return; }
  if (d.t === 'tkn') { e.waitUntil(readMeta().then(function (m) { m = m || {}; m.tk = d.n || 0; return writeMeta(m); })); return; }
  if (d.t === 'goal') { e.waitUntil(readMeta().then(function (m) { m = m || {}; m.gm = d.on ? d.gm : 0; m.dm = d.dm; m.dd = d.dd; return writeMeta(m); })); return; }
  if (d.t !== 'cfg') return;
  e.waitUntil(readMeta().then(function (old) { d.sent = old && old.sent ? old.sent : ''; d.tk = old && old.tk ? old.tk : 0; d.gm = old && old.gm ? old.gm : 0; d.dm = old && old.dm ? old.dm : 0; d.dd = old && old.dd ? old.dd : ''; return writeMeta(d); }));
});

self.addEventListener('periodicsync', function (e) {
  if (e.tag !== 'ep-remind') return;
  e.waitUntil(readMeta().then(function (m) {
    if (!m || !m.on || !m.rt) return;
    var n = new Date(), hm = ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2), t = today();
    if (hm < m.rt || m.sent === t) return;
    var done = m.last === t, left = Math.round((new Date(m.exd + 'T00:00') - new Date(t + 'T00:00')) / 864e5);
    m.sent = t;
    return writeMeta(m).then(function () {
      return self.registration.showNotification('ExamPulse', {
        body: (done ? '✅ আজকের exam done! ' : '📝 আজ এখনো exam দাওনি। ') + (left >= 0 ? (m.exl || 'Exam') + '-এ বাকি ' + left + ' দিন' : '') + (m.tk ? ' · 📋 ' + m.tk + 'টা task বাকি' : '') + (m.bm ? ' · 📚 ' + m.bm + ' page বাকি' : '') + (m.rv ? ' · 🔁 ' + m.rv + 'টা revision' : '') + (m.gm && m.dd === t && m.gm > m.dm ? ' · 🎯 goal-এ আর ' + (m.gm - m.dm) + ' মিনিট' : ''),
        icon: './icon-192.png', badge: './icon-192.png', tag: 'ep-daily'
      });
    });
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cl) {
    for (var i = 0; i < cl.length; i++) { if ('focus' in cl[i]) return cl[i].focus(); }
    return self.clients.openWindow('./');
  }));
});
