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
        { no: 'M-2026-0409', type: 'leave', owner: 'other', kind: 'Məzuniyyət · 5 gün', title: 'Məzuniyyət · 15.12 – 19.12', who: 'Nərmin Əsgərova', unit: '"Nizami" stansiyası', date: '10.12.2026', stage: 'reis', days: 5, period: '15.12.2026 – 19.12.2026', text: 'Əsas məzuniyyət: 15.12.2026 – 19.12.2026 (5 gün). Əvəzləyici: Rauf Mirzəyev. Balans: 21 gün.', internal: 'Kritik deyil.', checks: ['✓ Balans kifayətdir (21 gün)', '✓ Əvəzləyici təsdiqləyib: Rauf Mirzəyev'], log: [['10.12, 16:40', 'Göndərildi']] },
        { no: 'N-2026-0088', type: 'shift', owner: 'other', kind: 'Növbə dəyişmə', title: 'Növbə dəyişmə · 16.12 gündüz ↔ 18.12 gündüz', who: 'Rauf Mirzəyev ↔ Nərmin Əsgərova', unit: '"Nizami" stansiyası', date: '10.12.2026', stage: 'reis', text: 'Rauf Mirzəyev 16.12 gündüz növbəsini Nərmin Əsgərovanın 18.12 gündüz növbəsi ilə dəyişmək istəyir.', internal: '—', checks: ['✓ Hər iki tərəf razıdır', '✓ İş saatı normasını aşmır'], log: [['10.12, 18:05', 'Göndərildi']] },
        { no: 'İT-2026-0233', type: 'it', owner: 'other', kind: 'İT · Planşet qoşulmur', who: 'Nərmin Əsgərova', unit: '"28 May" stansiyası', date: '09.12.2026', stage: 'work', late: true, sla: '1 gün keçib', text: 'Kassa planşeti Wi-Fi şəbəkəsinə qoşulmur. Service Desk bileti: SD-88412.', internal: 'Eskalasiya: İT rəhbərinə 10.12, 17:00-da bildiriş getdi.', log: [] },
        { no: 'K-2026-0044', type: 'ksetemm', owner: 'other', kind: 'KSƏTƏMM · təcili', who: 'Anonim', unit: 'Koroğlu stansiyası', date: '10.12.2026', stage: 'work', sla: '4 saat', text: 'Mənfi müşahidə: perronun kənar xəttində işıq yanmır. 2 şəkil. Təcili, dispetçerə ötürülüb.', internal: 'Müəllif anonimdir, sistem də göstərmir.', log: [] },
        { no: 'T-2026-0160', type: 'idea', owner: 'other', kind: 'Təklif', who: 'Teymur Səfərov', unit: 'Dərnəgül deposu', date: '09.12.2026', stage: 'new', sla: '5 gün', text: 'Depoda ehtiyat hissələri üçün rəqəmsal cədvəl: bütün depolara yaymaq təklifi.', internal: 'Lentdə 212 bəyənmə toplayıb.', log: [] },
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
      screens: {},
      board: null,    /* İdarə Heyəti: istiqamət seçimi, tapşırıqlar, təsdiqlər, protokollar */
      session: null,  /* rol ilə giriş: rolun id-si; null = təqdimat rejimi (hamısı açıq) */
      access: null,   /* HR-ın dəyişdiyi icazələr; null = standart */
      audit: []       /* giriş, çıxış və bloklanan cəhdlər */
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
    leave: [['Bölmə rəisi · Səbinə Kazımova', 'reis'], ['HR şöbəsi', 'hr'], ['Əmr HR sistemində', 'done']],
    shift: [['Bölmə rəisi · Səbinə Kazımova', 'reis'], ['Növbə qrafiki yenilənir', 'done']],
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

  /* ---------- rollar və bölmələr (nümunə) ---------- */
  var SECTIONS = [
    { id: 'ih', entry: 'Main', entryPhone: 'IH_Telefon', label: 'İdarə Heyəti paneli', screens: ['Main', 'Emeliyyat_Merkezi', 'IH_Telefon', 'IH_TelMaliyye', 'IH_TelLayiheler', 'IH_TelLayihe', 'IH_TelDaha', 'IH_TelTehlukesizlik', 'IH_TelGostericiler', 'IH_Tehlukesizlik', 'IH_Hadiseler', 'IH_AI', 'IH_Ayarlar',
      'IH_Gostericiler', 'IH_Maliyye', 'IH_Layiheler', 'IH_Layihe', 'IH_Tesdiqler', 'IH_Tesdiq'] },
    { id: 'protokol', entry: 'IH_Tapsiriqlar', label: 'Protokollar və icraya nəzarət', screens: ['IH_Tapsiriqlar'] },
    { id: 'tapsiriq', entry: 'Tapsiriqlarim', label: 'Tapşırıqlarım', screens: ['Tapsiriqlarim'] },
    { id: 'tehl', entry: 'Tehlukesizlik', label: 'Təhlükəsizlik bildirişləri', screens: ['Tehlukesizlik'] },
    { id: 'hr', entry: 'Admin_Muracietler', label: 'HR və admin paneli', screens: ['Admin_Muracietler', 'Admin_Forma', 'HR_Vakansiya', 'Admin_Elan', 'Admin_Qaydalar', 'Admin_Moderasiya', 'Admin_Idxal', 'Admin_Emekdaslar'] },
    { id: 'reis', entry: 'Reis_Tesdiq', label: 'Rəis təsdiqləri', screens: ['Reis_Tesdiq'] },
    { id: 'disp', entry: 'Dispetcer', label: 'Dispetçer (bildirişlər və növbə)', screens: ['Dispetcer'] },
    { id: 'parkdisp', entry: 'Park_Dispetcer', label: 'Park dispetçeri (ehtiyat və növbə)', screens: ['Park_Dispetcer'] },
    { id: 'surucu', entry: 'Surucu', label: 'Operator kabineti (sürücü, maşinist)', screens: ['Surucu', 'Tibbi_Yoxlama', 'Surucu_Pozuntu', 'Surucu_Maas', 'Surucu_Etiraz', 'Kiosk', 'Surucu_Tehvil', 'Surucu_KPI', 'Surucu_Qrafik', 'Surucu_Dispetcer'] },
    { id: 'isci', entry: 'Ana_Isci', label: 'Əməkdaş kabineti', screens: ['Sexsi', 'Novbe_Tehvil', 'Novbe', 'Giris', 'Ana_Isci', 'Menyu', 'Bildirisler', 'AI_Komekci', 'Isci_Xeberdarliq', 'Profil', 'Ayarlar_Mexfilik',
      'Mez_Qaliq', 'Mez_Sorgu', 'Muraciet_Tarixce', 'Muracietler', 'Arayis', 'KSETEMM',
      'Isci_Maas', 'Senedler', 'Vezife_Tarixce', 'Gedis_Karti', 'Tibbi_Sigorta', 'Yemekxana', 'Qiymetlendirme', 'Telimler'] },
    { id: 'stansiya', entry: 'Stansiya_Jurnal', label: 'Növbə və stansiya', screens: ['Bos_Novbeler', 'Stansiya_Brifinq', 'Stansiya_Jurnal', 'Stansiya_Nasazliq', 'Sernisin_Yardim', 'Yol_Icaze'] },
    { id: 'komm', entry: 'Xeberler', label: 'Xəbərlər, chat və komanda', screens: ['Xeberler', 'Sosial_Post', 'Sosial_Yeni', 'Chat_Siyahi', 'Chat_Yazisma', 'Elaqe', 'Profil_Rehber',
      'Sesin_Var', 'Tesekkur', 'Dogum_Gunu', 'Dogum_Gunu_Men', 'Yeni_Uzv'] },
    { id: 'karyera', entry: 'Isci_Karyera', label: 'Karyera və vakansiyalar', screens: ['Isci_Vakansiya', 'Isci_Karyera'] },
    { id: 'yeni', entry: 'Onboarding', label: 'Yeni işçi bələdçisi', screens: ['Onboarding'] },
    { id: 'texnik', entry: 'Texnik', label: 'İş sifarişləri (texniki xidmət)', screens: ['Texnik'] },
    { id: 'muhendis', entry: 'Muhendis', label: 'Layihə sahəsi (mühəndis)', screens: ['Muhendis'] },
    { id: 'muhafize', entry: 'Muhafize', label: 'Patrul və hadisə qeydi (mühafizə)', screens: ['Muhafize'] }
  ];
  /* Universal model: istiqamət + vəzifə ailəsi + səviyyə + funksional rol (docs/PLAN.md). Modullar peşəyə yox, ailəyə bağlanır. */
  var FAMILIES = [
    { id: 1, name: 'Nəqliyyat operatorları', ex: 'maşinist, avtobus sürücüsü, taksi sürücüsü', mods: ['surucu'], screen: 'Surucu' },
    { id: 2, name: 'Sərnişin xidməti', ex: 'stansiya növbətçisi, kassir-operator, bölmə rəisi', mods: ['stansiya'], screen: 'Novbe' },
    { id: 3, name: 'Hərəkətin idarəsi', ex: 'növbə dispetçeri, hərəkət nəzarətçisi', mods: ['tehl'], screen: 'Tehlukesizlik' },
    { id: 4, name: 'Texniki xidmət və təmir', ex: 'elektromexanik, çilingər, depo direktoru', mods: ['texnik', 'tapsiriq'], screen: 'Texnik' },
    { id: 5, name: 'Mühəndislik və layihələr', ex: 'layihə mühəndisi, texniki nəzarət', mods: ['muhendis'], screen: 'Muhendis' },
    { id: 6, name: 'Mühafizə və təhlükəsizlik', ex: 'mühafizə əməkdaşı, KSƏTƏMM mütəxəssisi', mods: ['muhafize'], screen: 'Muhafize' },
    { id: 7, name: 'Korporativ funksiyalar', ex: 'HR, maliyyə, icraya nəzarət, İT', mods: ['hr', 'protokol'], screen: 'Admin_Muracietler' }
  ];
  var LEVELS = { icraci: 'İcraçı', mutexessis: 'Mütəxəssis', rehber: 'Rəhbər', departament: 'Departament', ih: 'İdarə Heyəti' };
  /* Vahid rol kataloqu: rol seçimi, "Baxırsınız" siyahısı və demo naviqasiyası eyni sıranı işlədir.
     Əvvəl İdarə Heyəti, sonra 7 vəzifə ailəsi. Hər sətirdə peşə böyük, ad kiçik yazılır. */
  var CATALOG = [
    { g: 'İdarə Heyəti', items: [
      { r: 'ih', d: 'Bu gün, göstəricilər, maliyyə, layihələr, tapşırıqlar' },
      { r: 'muavin', d: 'Kurator: yerüstü nəqliyyat. Öz istiqamətinin tapşırıq və təsdiqləri' },
      { k: 'tv', t: 'Əməliyyat mərkəzi', name: 'TV ekranı', n: 'Emeliyyat_Merkezi', desk: true, d: 'Metro, BakuBus, Bakı Taksi canlı lövhədə' } ] },
    { g: '1 · Nəqliyyat operatorları', items: [
      { r: 'surucu', t: 'Avtobus sürücüsü', d: 'Bugünkü növbə, avtobusun təhvili, KPI, izahlı maaş və cərimə' },
      { r: 'masinist', d: 'Qatarın təhvili, KPI, operator kabineti' } ] },
    { g: '2 · Sərnişin xidməti', items: [
      { r: 'isci', t: 'Stansiya növbətçisi', d: 'Növbə jurnalı, brifinq, nasazlıq; məzuniyyət, maaş, chat' },
      { r: 'reis', d: 'İşçilərin sorğularını təsdiqləyir' },
      { r: 'yeni', d: 'İlk həftə: tanışlıq, təlimlər, bələdçi' } ] },
    { g: '3 · Hərəkətin idarəsi', items: [
      { r: 'dispetcer', d: 'Təhlükəsizlik bildirişləri, xatırlatma, növbənin təhvili' },
      { r: 'parkdisp', d: 'Sürücü işə çıxmayanda ehtiyat təyini, növbə dəyişmə təsdiqi' } ] },
    { g: '4 · Texniki xidmət və təmir', items: [
      { r: 'texnik', d: 'İş sifarişləri: qəbul, foto, bağlama' },
      { r: 'depo', d: 'İdarə Heyətinin tapşırığını alır, hesabat verir' } ] },
    { g: '5 · Mühəndislik və layihələr', items: [
      { r: 'muhendis', d: 'Mərhələ faktı və sahədən foto' } ] },
    { g: '6 · Mühafizə və təhlükəsizlik', items: [
      { r: 'muhafize', d: 'Patrul, hadisə qeydi, postun təhvili' } ] },
    { g: '7 · Korporativ funksiyalar', items: [
      { r: 'hr', d: 'Müraciətlər, elanlar, vakansiyalar' },
      { r: 'aparat', d: 'Protokol tapşırıqları və icraya nəzarət' },
      { k: 'emek', t: 'Əməkdaşlar reyestri', name: 'HR paneli', n: 'Admin_Emekdaslar', desk: true, d: '7 ailə, istiqamətlər, səviyyələr' } ] }
  ];
  function ini(name) { return name.charAt(0) === '[' ? 'İH' : name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase(); }
  function catalog(phone) {
    var out = [];
    CATALOG.forEach(function (grp) { grp.items.forEach(function (x) {
      var ro = x.r ? roleById(x.r) : null;
      var n = x.n || (ro ? ((phone && ro.homePhone) || ro.home) : '');
      out.push({ g: grp.g, r: x.r || '', key: (x.r || x.k), t: x.t || (ro ? ro.short : ''), name: x.name || (ro ? ro.name : ''),
        title: ro ? ro.title : '', d: x.d, n: n, ini: ro ? ini(ro.name === '[Ad Soyad]' ? 'İ H' : ro.name) : 'M', desk: !!x.desk });
    }); });
    return out;
  }
  /* Parol hamı üçün eynidir, çünki nümunədir. Real sistemdə hər işçiyə ayrıca birdəfəlik parol verilir. */
  var ROLES = [
    { fam: 0, lvl: 'ih', ist: 'all', id: 'ih', tabel: '100001', name: '[Ad Soyad]', title: 'İdarə Heyətinin sədri', short: 'Sədr', home: 'Main', homePhone: 'IH_Telefon', grants: ['ih', 'protokol', 'tapsiriq', 'tehl'] },
    { fam: 0, lvl: 'ih', ist: 'bus', id: 'muavin', tabel: '100002', name: '[Ad Soyad]', title: 'Sədr müavini · yerüstü nəqliyyat', short: 'Sədr müavini', home: 'Main', homePhone: 'IH_Telefon', grants: ['ih', 'protokol', 'tapsiriq', 'tehl'], curator: 'Yerüstü nəqliyyat (BakuBus, Bakı Taksi)', dir: 'bus' },
    { fam: 7, lvl: 'mutexessis', ist: 'all', id: 'aparat', tabel: '20188', name: 'Günel Həsənova', title: 'İcraya nəzarət və sənədlərlə iş departamenti', short: 'İcraya nəzarət', home: 'IH_Tapsiriqlar', grants: ['protokol', 'tehl'] },
    { fam: 1, lvl: 'icraci', ist: 'metro', id: 'masinist', tabel: '40733', name: 'Oktay Əsədov', title: 'Maşinist · Qırmızı xətt', short: 'Maşinist', home: 'Surucu', grants: ['surucu', 'tehl'], op: 'metro' },
    { fam: 3, lvl: 'icraci', ist: 'metro', id: 'dispetcer', tabel: '50120', name: 'Rəşad Qafarov', title: 'Növbə dispetçeri · Mərkəzi dispetçer məntəqəsi', short: 'Dispetçer', home: 'Dispetcer', grants: ['disp', 'tehl'] },
    { fam: 3, lvl: 'icraci', ist: 'bus', id: 'parkdisp', tabel: '50318', name: 'Pərviz Hacıyev', title: 'Növbə dispetçeri · Park №3 · BakuBus', short: 'Park dispetçeri', home: 'Park_Dispetcer', grants: ['parkdisp', 'tehl'] },
    { fam: 4, lvl: 'rehber', ist: 'bus', id: 'depo', tabel: '60412', name: 'Tofiq Mədətli', title: 'Park №4 direktoru · BakuBus', short: 'Depo direktoru', home: 'Tapsiriqlarim', grants: ['tapsiriq', 'tehl'], exec: 'park4' },
    { fam: 7, lvl: 'mutexessis', ist: 'all', id: 'hr', tabel: '20515', name: 'Aytən Qasımlı', title: 'HR mütəxəssisi', short: 'HR', home: 'Admin_Muracietler', grants: ['hr', 'tehl'] },
    { fam: 2, lvl: 'rehber', ist: 'metro', id: 'reis', tabel: '30120', name: 'Səbinə Kazımova', title: 'Bölmə rəisi · "Nizami" stansiyası', short: 'Bölmə rəisi', home: 'Reis_Tesdiq', grants: ['reis', 'tehl'] },
    { fam: 2, lvl: 'icraci', ist: 'metro', id: 'isci', tabel: '30418', name: 'Leyla Hüseynova', title: 'Stansiya növbətçisi · "Nizami"', short: 'Əməkdaş', home: 'Ana_Isci', grants: ['isci', 'stansiya', 'komm', 'karyera', 'tehl'] },
    { fam: 1, lvl: 'icraci', ist: 'bus', id: 'surucu', tabel: '50273', name: 'Elvin Qasımov', title: 'Avtobus sürücüsü · Park №3', short: 'Sürücü', home: 'Surucu', grants: ['surucu', 'tehl'] },
    { fam: 2, lvl: 'icraci', ist: 'metro', id: 'yeni', tabel: '30577', name: 'Kazım Vahidov', title: 'Yeni işçi · ilk həftə', short: 'Yeni işçi', home: 'Onboarding', grants: ['yeni', 'komm', 'tehl'] },
    { fam: 4, lvl: 'icraci', ist: 'metro', id: 'texnik', tabel: '60188', name: 'Elşən Rüstəmov', title: 'Elektromexanik · Bakmil deposu', short: 'Texnik', home: 'Texnik', grants: ['texnik', 'komm', 'tehl'] },
    { fam: 5, lvl: 'mutexessis', ist: 'metro', id: 'muhendis', tabel: '70214', name: 'Nicat Abışov', title: 'Layihə mühəndisi · Strateji inkişaf departamenti', short: 'Layihə mühəndisi', home: 'Muhendis', grants: ['muhendis', 'komm', 'tehl'] },
    { fam: 6, lvl: 'icraci', ist: 'metro', id: 'muhafize', tabel: '80331', name: 'Nihad Kərimli', title: 'Mühafizə əməkdaşı · "28 May" stansiyası', short: 'Mühafizə', home: 'Muhafize', grants: ['muhafize', 'komm', 'tehl'] }
  ];
  /* Alt menyu rola görə (15.12.2026): 5 yer, skelet eyni, məzmun peşəyə görə.
     Əsas (peşənin ana ekranı) · peşənin ikinci işi · "+" ən çox edilən əməl · Mesajlar · Mən (şəxsi kabinet).
     plus[2]: hədəf ekranda düymə id-si (basılır) və ya blok id-si (ora sürüşür). Cədvəldə olmayan rol: Xəbərlər və "+ Müraciət". */
  var NAV_IC = { home: 'M3 11l9-7 9 7v9h-6v-6H9v6H3z', book: 'M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-4a3 3 0 0 0-3 3', cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
    swap: 'M4 9h13l-3-3M20 15H7l3 3', bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0', news: 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5',
    chat: 'M4 5h16v11H8l-4 4z', me: 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c1-4 4-6 8-6s7 2 8 6' };
  var NAV = {
    isci: { home: 'Ana_Isci', shift: 'Gündüz növbəsi 08:00–20:00 · "Nizami"', t2: ['Stansiya_Jurnal', 'Jurnal', 'book'], plus: ['Stansiya_Nasazliq', 'Nasazlıq'] },
    surucu: { home: 'Surucu', shift: 'Səhər növbəsi 06:30–15:00 · Marşrut 65', t2: ['Surucu_Qrafik', 'Qrafik', 'cal'], plus: ['Surucu_Dispetcer', 'Bildir'] },
    masinist: { home: 'Surucu', shift: 'Səhər növbəsi 06:10–14:30 · Qırmızı xətt', t2: ['Surucu_Qrafik', 'Qrafik', 'cal'], plus: ['Surucu_Dispetcer', 'Bildir'] },
    dispetcer: { home: 'Dispetcer', shift: 'Gündüz növbəsi 08:00–20:00 · Mərkəzi məntəqə', t2: ['Novbe_Tehvil', 'Növbə', 'swap'], plus: ['Tehlukesizlik', 'Bildiriş', 'tl-new'] },
    parkdisp: { home: 'Park_Dispetcer', shift: 'Səhər növbəsi 06:30–15:00 · Park №3', t2: ['Tehlukesizlik', 'Bildirişlər', 'bell'], plus: ['Tehlukesizlik', 'Bildiriş', 'tl-new'] },
    reis: { home: 'Reis_Tesdiq', shift: 'İş günü 09:00–18:00 · "Nizami" stansiyası', t2: ['Novbe', 'Qrafik', 'cal'], plus: ['Sosial_Yeni', 'Elan'] },
    texnik: { home: 'Texnik', shift: 'Gündüz növbəsi 08:00–20:00 · Bakmil deposu', t2: ['Novbe_Tehvil', 'Növbə', 'swap'], plus: ['Stansiya_Nasazliq', 'Nasazlıq'] },
    muhendis: { home: 'Muhendis', shift: 'İş günü 09:00–18:00 · Depo tikintisi', t2: ['Tehlukesizlik', 'Bildirişlər', 'bell'], plus: ['Muhendis', 'Foto', 'mh-shoot'] },
    muhafize: { home: 'Muhafize', shift: 'Patrul 08:00–20:00 · "28 May" stansiyası', t2: ['Novbe_Tehvil', 'Növbə', 'swap'], plus: ['Muhafize', 'Hadisə', 'mf-form'] }
  };
  var NAV_DEF = { t2: ['Xeberler', 'Xəbərlər', 'news'], plus: ['Muracietler', 'Müraciət'] };
  var PASS = '1234';
  var LOCKED = { hr: { hr: 1 } }; /* HR öz panelini özündən bağlaya bilməz */
  /* Ümumi funksiyalar hamı üçündür (14.12.2026): məzuniyyət, maaş, müraciət, xəbərlər, chat, karyera, təhlükəsizlik.
     Peşəyə aid bölmələr rolun öz grants siyahısındadır. */
  ROLES.forEach(function (r) { ['isci', 'komm', 'karyera', 'tehl'].forEach(function (g) { if (r.grants.indexOf(g) < 0) r.grants.push(g); }); });
  function roleById(id) { for (var i = 0; i < ROLES.length; i++) if (ROLES[i].id === id) return ROLES[i]; return null; }
  function sectionOf(screen) { for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].screens.indexOf(screen) >= 0) return SECTIONS[i]; return null; }
  function matrix() {
    var m = {};
    ROLES.forEach(function (r) { m[r.id] = {}; SECTIONS.forEach(function (s) { m[r.id][s.id] = r.grants.indexOf(s.id) >= 0; }); });
    var a = data.access || {};
    for (var r in a) for (var x in a[r]) if (m[r] && x in m[r]) m[r][x] = !!a[r][x];
    for (var lr in LOCKED) for (var ls in LOCKED[lr]) m[lr][ls] = true;
    return m;
  }
  function allowed(roleId, screen) {
    var sec = sectionOf(screen);
    if (!sec) return true; /* bölməyə aid olmayan ekranları marşrutlaşdırıcı özü idarə edir */
    return !!matrix()[roleId][sec.id];
  }
  function audit(e) { e.time = stamp(); data.audit.unshift(e); if (data.audit.length > 60) data.audit.length = 60; }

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
    hhmm: hhmm,

    /* rollar */
    ROLES: ROLES, SECTIONS: SECTIONS, PASS: PASS, FAMILIES: FAMILIES, LEVELS: LEVELS, CATALOG: CATALOG, catalog: catalog, NAV: NAV, NAV_DEF: NAV_DEF, NAV_IC: NAV_IC,
    role: roleById, sectionOf: sectionOf, matrix: matrix,
    isLocked: function (roleId, secId) { return !!(LOCKED[roleId] && LOCKED[roleId][secId]); },
    session: function () { return data.session ? roleById(data.session) : null; },
    /* təqdimat rejimində "kimin gözü ilə" baxıldığı (rol seçimi düyməsi yazır); giriş edilibsə session üstündür */
    setDemoAs: function (id) { try { if (id) sessionStorage.setItem('demoAs', id); else sessionStorage.removeItem('demoAs'); } catch (e) {} },
    demoAs: function () { var id = null; try { id = sessionStorage.getItem('demoAs'); } catch (e) {} return id ? roleById(id) : null; },
    login: function (tabel, pass) {
      tabel = String(tabel || '').replace(/\D/g, '');
      var r = null;
      ROLES.forEach(function (x) { if (x.tabel === tabel) r = x; });
      if (!r || String(pass || '') !== PASS) { audit({ kind: 'fail', who: tabel || '—', text: 'Uğursuz giriş cəhdi' }); changed(); return null; }
      data.session = r.id; audit({ kind: 'in', who: r.name, role: r.id, text: 'Daxil oldu' }); changed();
      return r;
    },
    logout: function () {
      var r = API.session(); data.session = null;
      if (r) audit({ kind: 'out', who: r.name, role: r.id, text: 'Çıxış etdi' });
      changed();
    },
    can: function (screen) { var r = API.session(); return !r || allowed(r.id, screen); },
    allowed: allowed,
    deny: function (screen) {
      var r = API.session(), sec = sectionOf(screen); if (!r) return;
      var last = data.audit[0];
      if (last && last.kind === 'deny' && last.screen === screen && last.role === r.id && last.time === stamp()) return;
      audit({ kind: 'deny', who: r.name, role: r.id, screen: screen, section: sec ? sec.label : screen, text: 'Bağlı bölməyə giriş cəhdi bloklandı' });
      changed();
    },
    setAccess: function (roleId, secId, val) {
      if (LOCKED[roleId] && LOCKED[roleId][secId]) return;
      data.access = data.access || {}; data.access[roleId] = data.access[roleId] || {};
      data.access[roleId][secId] = !!val;
      var r = roleById(roleId), sc = SECTIONS.filter(function (x) { return x.id === secId; })[0];
      audit({ kind: 'acl', who: 'HR', role: roleId, section: sc ? sc.label : secId, text: (r ? r.short : roleId) + ': ' + (sc ? sc.label : secId) + (val ? ' açıldı' : ' bağlandı') });
      changed();
    },
    resetAccess: function () { data.access = null; audit({ kind: 'acl', who: 'HR', text: 'İcazələr standarta qaytarıldı' }); changed(); },
    auditLog: function (kind) { return data.audit.filter(function (e) { return !kind || e.kind === kind; }); }
  };

  load();
  window.MetroDB = API;
})();
