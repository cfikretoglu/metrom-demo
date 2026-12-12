/* MetroM demo yaddaşı: bütün ekranlar eyni məlumatı oxuyur və yazır.
   Brauzerdə (localStorage) saxlanılır, "Demonu sıfırla" ilə ilkin vəziyyətə qayıdır. */
(function () {
  'use strict';
  var KEY = 'metrom-demo-v1';
  var DAY = '11.12.2026';

  function seed() {
    return {
      seq: { M: 411, A: 388, E: 186, T: 4470, K: 44, I: 161, V: 31, N: 89 },
      balance: { quota: 42, used: 24, last: '14.07 – 06.08.2026 · 24 gün' },
      requests: [
        { no: 'A-2026-0388', type: 'cert', owner: 'leyla', kind: 'Arayış · bank üçün', title: 'İş yerindən arayış (bank üçün)', who: 'Leyla Hüseynova', unit: '"Nizami" stansiyası', date: '09.12.2026', stage: 'hr', text: 'Təqdim olunacağı yer: bank. 1 nüsxə, elektron imzalı PDF.', internal: '—', log: [['09.12, 10:15', 'Göndərildi']] },
        { no: 'M-2026-0409', type: 'leave', owner: 'other', kind: 'Məzuniyyət · 5 gün', title: 'Məzuniyyət · 15.12 – 19.12', who: 'Nərmin Əliyeva', unit: '"Nizami" stansiyası', date: '10.12.2026', stage: 'reis', days: 5, period: '15.12.2026 – 19.12.2026', text: 'Əsas məzuniyyət: 15.12.2026 – 19.12.2026 (5 gün). Əvəzləyici: Rauf Məmmədli. Balans: 21 gün.', internal: 'Kritik deyil.', checks: ['✓ Balans kifayətdir (21 gün)', '✓ Əvəzləyici təsdiqləyib: Rauf Məmmədli'], log: [['10.12, 16:40', 'Göndərildi']] },
        { no: 'N-2026-0088', type: 'shift', owner: 'other', kind: 'Növbə dəyişmə', title: 'Növbə dəyişmə · 16.12 gündüz ↔ 18.12 gündüz', who: 'Rauf Məmmədli ↔ Nərmin Əliyeva', unit: '"Nizami" stansiyası', date: '10.12.2026', stage: 'reis', text: 'Rauf Məmmədli 16.12 gündüz növbəsini Nərmin Əliyevanın 18.12 gündüz növbəsi ilə dəyişmək istəyir.', internal: '—', checks: ['✓ Hər iki tərəf razıdır', '✓ İş saatı normasını aşmır'], log: [['10.12, 18:05', 'Göndərildi']] },
        { no: 'İT-2026-0233', type: 'it', owner: 'other', kind: 'İT · Planşet qoşulmur', who: 'Nərmin Əliyeva', unit: '"28 May" stansiyası', date: '09.12.2026', stage: 'work', late: true, sla: '1 gün keçib', text: 'Kassa planşeti Wi-Fi şəbəkəsinə qoşulmur. Service Desk bileti: SD-88412.', internal: 'Eskalasiya: İT rəhbərinə 10.12, 17:00-da bildiriş getdi.', log: [] },
        { no: 'K-2026-0044', type: 'ksetemm', owner: 'other', kind: 'KSƏTƏMM · təcili', who: 'Anonim', unit: 'Koroğlu stansiyası', date: '10.12.2026', stage: 'work', sla: '4 saat', text: 'Mənfi müşahidə: perronun kənar xəttində işıq yanmır. 2 şəkil. Təcili, dispetçerə ötürülüb.', internal: 'Müəllif anonimdir, sistem də göstərmir.', log: [] },
        { no: 'T-2026-0160', type: 'idea', owner: 'other', kind: 'Təklif', who: 'Tural Səfərov', unit: 'Dərnəgül deposu', date: '09.12.2026', stage: 'new', sla: '5 gün', text: 'Depoda ehtiyat hissələri üçün rəqəmsal cədvəl: bütün depolara yaymaq təklifi.', internal: 'Lentdə 212 bəyənmə toplayıb.', log: [] },
        { no: 'İT-2026-0210', type: 'it', owner: 'leyla', kind: 'İT · Planşet şəbəkəyə qoşulmur', title: 'İT · Planşet şəbəkəyə qoşulmur', who: 'Leyla Hüseynova', unit: '"Nizami" stansiyası', date: '28.11.2026', stage: 'done', text: 'Planşet şəbəkəyə qoşulmurdu.', internal: '—', note: 'Qiymətiniz: ★★★★★', log: [] },
        { no: 'T-2026-0151', type: 'idea', owner: 'leyla', kind: 'Təklif', title: 'Təklif · Perronda əlavə oturacaq', who: 'Leyla Hüseynova', unit: '"Nizami" stansiyası', date: '12.11.2026', stage: 'done', text: 'Perronda əlavə oturacaq.', internal: '—', log: [] },
        { no: 'M-2026-0099', type: 'leave', owner: 'leyla', kind: 'Məzuniyyət', title: 'Məzuniyyət · 03.11 – 10.11', who: 'Leyla Hüseynova', unit: '"Nizami" stansiyası', date: '20.10.2026', stage: 'rej', days: 6, text: 'Əsas məzuniyyət 03.11 – 10.11.', internal: '—', note: 'Səbəb: həmin həftə stansiyada iki işçi məzuniyyətdədir', log: [] }
      ],
      notifs: [],
      posts: [],
      chats: {},
      drill: { leyla: null },
      brief: { leyla: false, extraRead: 0 },
      vacancy: { published: false, applied: false },
      onboarding: null,
      imported: false,
      shifts: { taken: [] },
      screens: {}
    };
  }

  var data, subs = [];
  function load() {
    try { var raw = localStorage.getItem(KEY); data = raw ? JSON.parse(raw) : seed(); }
    catch (e) { data = seed(); }
    var base = seed();
    for (var k in base) if (!(k in data)) data[k] = base[k];
  }
  var saveTimer = null;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* yaddaş bağlıdır: yalnız bu səhifədə qalır */ }
  }
  function changed() {
    save();
    if (saveTimer) return;
    saveTimer = setTimeout(function () { saveTimer = null; subs.slice().forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }, 0);
  }
  function hhmm() { var d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function stamp() { return '11.12, ' + hhmm(); }

  /* ---------- müraciətlərin statusu ---------- */
  var FLOW = {
    leave: { reis: ['Rəisdə', 'warn'], hr: ['HR-da', 'info'], done: ['Təsdiqləndi', 'ok'], rej: ['Rədd edildi', 'no'] },
    shift: { reis: ['Rəisdə', 'warn'], done: ['Təsdiqləndi', 'ok'], rej: ['Rədd edildi', 'no'] },
    cert: { hr: ['İcrada', 'info'], done: ['Hazırdır', 'ok'], rej: ['Rədd edildi', 'no'] },
    appeal: { hr: ['Baxılır', 'info'], done: ['Təmin olundu', 'ok'], rej: ['Təmin olunmadı', 'no'] },
    fault: { new: ['Qəbul edildi', 'warn'], work: ['İcrada', 'info'], done: ['Bağlandı', 'ok'] },
    ksetemm: { new: ['Qəbul edildi', 'warn'], work: ['İcrada', 'info'], done: ['Bağlandı', 'ok'] },
    it: { work: ['İcrada', 'info'], done: ['İcra olundu', 'ok'] },
    idea: { new: ['Gözləyir', 'warn'], done: ['Qəbul edildi', 'ok'], rej: ['Rədd edildi', 'no'] },
    vac: { hr: ['HR baxır', 'info'], done: ['Müsahibəyə dəvət', 'ok'], rej: ['Rədd edildi', 'no'] }
  };
  var NEXT = { leave: { reis: 'hr', hr: 'done' }, shift: { reis: 'done' }, cert: { hr: 'done' }, appeal: { hr: 'done' },
    fault: { new: 'work', work: 'done' }, ksetemm: { new: 'work', work: 'done' }, it: { work: 'done' }, idea: { new: 'done' }, vac: { hr: 'done' } };
  var ROUTE = {
    leave: [['Bölmə rəisi · Səbinə Kərimova', 'reis'], ['HR şöbəsi', 'hr'], ['Əmr HR sistemində', 'done']],
    shift: [['Bölmə rəisi · Səbinə Kərimova', 'reis'], ['Növbə qrafiki yenilənir', 'done']],
    cert: [['HR şöbəsi', 'hr'], ['Elektron imza və PDF', 'done']],
    appeal: [['Park №3 təhlükəsizlik məsulu', 'hr'], ['Qərar və maliyyə', 'done']],
    fault: [['Dispetçer qəbul edir', 'new'], ['Texniki xidmət', 'work'], ['Bağlanış', 'done']],
    ksetemm: [['KSƏTƏMM növbətçisi', 'new'], ['Tədbir icrası', 'work'], ['Bağlanış', 'done']],
    it: [['İT dəstək', 'work'], ['Əməkdaş qiymətləndirir', 'done']],
    idea: [['Məsul rəhbər', 'new'], ['"Səsin var" səsverməsi', 'done']],
    vac: [['HR seçim komissiyası', 'hr'], ['Müsahibə', 'done']]
  };
  function status(r) { var f = FLOW[r.type] || {}; return (f[r.stage] || [r.stage, 'info']); }
  function isOpen(r) { return r.stage !== 'done' && r.stage !== 'rej'; }
  function route(r) {
    var R = ROUTE[r.type] || [], order = R.map(function (x) { return x[1]; }), cur = order.indexOf(r.stage);
    if (r.stage === 'done') cur = order.length;
    return R.map(function (x, i) {
      var st = r.stage === 'rej' && i === Math.max(0, (r.rejAt != null ? r.rejAt : 0)) ? 'no' : i < cur ? 'ok' : i === cur ? 'now' : 'next';
      var note = st === 'ok' ? ((r.done && r.done[i]) || 'tamamlandı') : st === 'now' ? 'icrada' : st === 'no' ? 'rədd etdi' : '';
      return { label: x[0], note: note, st: st };
    });
  }

  function notify(owner, title, text, link) {
    data.notifs.unshift({ owner: owner, title: title, text: text, link: link || 'Muraciet_Tarixce.dc.html', time: hhmm(), read: false });
  }

  var API = {
    data: function () { return data; },
    get: function (k) { return data[k]; },
    set: function (k, v) { data[k] = v; changed(); },
    update: function (k, fn) { data[k] = fn(data[k]); changed(); },
    on: function (fn) { subs.push(fn); return function () { subs = subs.filter(function (x) { return x !== fn; }); }; },
    reset: function () { data = seed(); changed(); },
    now: stamp,
    status: status, isOpen: isOpen, route: route,

    screenState: function (name) { return (data.screens || {})[name]; },
    saveScreen: function (name, st) {
      try { data.screens[name] = JSON.parse(JSON.stringify(st)); } catch (e) { return; }
      save();
    },

    requests: function (filter) { return data.requests.filter(filter || function () { return true; }); },
    find: function (no) { for (var i = 0; i < data.requests.length; i++) if (data.requests[i].no === no) return data.requests[i]; return null; },
    add: function (r) {
      var p = { leave: 'M', cert: 'A', appeal: 'E', fault: 'T', ksetemm: 'K', idea: 'I', vac: 'V', shift: 'N' }[r.type] || 'X';
      data.seq[p] = (data.seq[p] || 100) + 1;
      r.no = r.no || ((p === 'T' ? 'T-' : p + '-2026-') + String(data.seq[p]).padStart(4, '0'));
      r.date = DAY; r.log = [[stamp(), 'Göndərildi']]; r.done = {};
      r.stage = r.stage || Object.keys(FLOW[r.type])[0];
      data.requests.unshift(r);
      if (r.owner === 'leyla' || r.owner === 'elvin') notify(r.owner, 'Müraciət qəbul edildi', r.no + ' · ' + (r.title || r.kind), r.owner === 'elvin' ? 'Surucu_Etiraz.dc.html' : 'Muraciet_Tarixce.dc.html');
      changed();
      return r;
    },
    decide: function (no, ok, who) {
      var r = API.find(no); if (!r || !isOpen(r)) return;
      r.done = r.done || {}; r.log = r.log || [];
      var order = (ROUTE[r.type] || []).map(function (x) { return x[1]; }), i = order.indexOf(r.stage);
      if (ok) {
        r.done[i] = (who || 'təsdiqlədi') + ' ' + stamp();
        r.stage = (NEXT[r.type] || {})[r.stage] || 'done';
        if (r.stage === 'done') r.done[order.length - 1] = 'tamamlandı ' + stamp();
      } else { r.rejAt = i; r.stage = 'rej'; }
      r.log.push([stamp(), status(r)[0]]);
      /* nəticənin təsirləri */
      if (r.type === 'leave' && r.owner === 'leyla' && r.stage === 'done') {
        data.balance.used += r.days || 0; data.balance.last = r.period + ' · ' + r.days + ' gün (təsdiqlənib)';
      }
      if (r.owner === 'leyla' || r.owner === 'elvin') {
        var t = { leave: 'Məzuniyyət', cert: 'Arayış', appeal: 'Etiraz', fault: 'Nasazlıq', ksetemm: 'KSƏTƏMM', idea: 'Təklif', vac: 'Vakansiya', shift: 'Növbə dəyişmə' }[r.type] || 'Müraciət';
        var link = r.owner === 'elvin' ? 'Surucu_Etiraz.dc.html' : r.type === 'cert' && r.stage === 'done' ? 'Senedler.dc.html' : 'Muraciet_Tarixce.dc.html';
        notify(r.owner, t + ': ' + status(r)[0], r.no + ' · ' + (r.title || r.kind), link);
      }
      changed();
    },
    notifs: function (owner) { return data.notifs.filter(function (n) { return n.owner === owner; }); },
    unread: function (owner) { return data.notifs.filter(function (n) { return n.owner === owner && !n.read; }).length; },
    readAll: function (owner) { data.notifs.forEach(function (n) { if (n.owner === owner) n.read = true; }); changed(); },
    post: function (p) { p.time = stamp(); p.id = p.id || ('p' + Date.now()); data.posts.unshift(p); changed(); return p; },
    notify: function (owner, title, text, link) { notify(owner, title, text, link); changed(); },
    touch: changed,
    hhmm: hhmm
  };

  load();
  window.MetroDB = API;
})();
