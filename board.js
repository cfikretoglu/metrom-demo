/* MetroM · İdarə Heyəti: istiqamətlər, göstəricilər, siqnallar, tapşırıqlar, protokollar, təsdiqlər, layihələr.
   Bütün rəqəmlər nümunədir. Dəyişən hissə MetroDB-də (data.board) saxlanır, qalanı sabit nümunə məlumatdır.
   db.js-dən sonra yüklənir və MetroDB-yə board* funksiyalarını əlavə edir. */
(function () {
  var DB = window.MetroDB;
  if (!DB) return;

  /* ---------- istiqamətlər ---------- */
  var DIRS = [
    { id: 'all', label: 'Hamısı' },
    { id: 'metro', label: 'Metro' },
    { id: 'bus', label: 'BakuBus' },
    { id: 'taxi', label: 'Bakı Taksi' },
    { id: 'cable', label: 'Kanat yolu', soon: true },
    { id: 'tram', label: 'Tramvay', soon: true }
  ];

  /* ---------- dünənki göstəricilər (nümunə) ---------- */
  var KPI = {
    metro: { pax: 640200, paxD: 2.4, punct: 99.1, punctD: 0.2, inc: 1, rev: 384100, revPlan: 101 },
    bus: { pax: 598700, paxD: 1.8, punct: 95.1, punctD: -1.6, inc: 3, rev: 412600, revPlan: 97 },
    taxi: { pax: 9840, paxD: 4.1, punct: null, wait: 6.2, inc: 0, rev: 96400, revPlan: 104 }
  };

  var METRO = {
    wagons: { total: 381, line: 296, reserve: 39, repair: 46, planned: 31, unplanned: 15 },
    models: [
      { name: 'Yeni nəsil', total: 180, line: 152, repair: 14 },
      { name: '3-cü nəsil', total: 201, line: 144, repair: 32 }
    ],
    repair: [
      { no: 'V-2417', model: '3-cü nəsil', since: '27.10.2026', days: 45, why: 'Təkər cütü: ehtiyat hissəsi gözlənilir', late: true },
      { no: 'V-2390', model: '3-cü nəsil', since: '02.11.2026', days: 39, why: 'Dartı mühərriki', late: true },
      { no: 'V-1186', model: 'Yeni nəsil', since: '08.11.2026', days: 33, why: 'Qapı mexanizmi: zəmanət təmiri', late: true },
      { no: 'V-2402', model: '3-cü nəsil', since: '29.11.2026', days: 12, why: 'Planlı əsaslı təmir', late: false },
      { no: 'V-1204', model: 'Yeni nəsil', since: '07.12.2026', days: 4, why: 'Kondisioner sistemi', late: false }
    ],
    lines: [
      { name: 'Qırmızı xətt', color: '#D7261E', trains: 22, ivPlan: '1:45', ivFact: '1:48', keep: 99.0, inc: 1 },
      { name: 'Yaşıl xətt', color: '#1E8E3E', trains: 19, ivPlan: '1:45', ivFact: '1:46', keep: 99.4, inc: 0 },
      { name: 'Bənövşəyi xətt', color: '#7B3FA0', trains: 5, ivPlan: '4:30', ivFact: '4:30', keep: 99.8, inc: 0 }
    ],
    schedule: 'Dekabr qrafiki 28.11.2026 təsdiqlənib · iş günü pik 1:45, bazar günü 3:00'
  };

  var BUS = {
    depots: [
      { name: 'Park №1', total: 268, line: 231, repair: 21, reserve: 16 },
      { name: 'Park №2', total: 254, line: 222, repair: 17, reserve: 15 },
      { name: 'Park №3', total: 241, line: 209, repair: 18, reserve: 14 },
      { name: 'Park №4', total: 247, line: 198, repair: 34, reserve: 15, alert: true },
      { name: 'Park №5', total: 262, line: 230, repair: 16, reserve: 16 },
      { name: 'Park №6', total: 222, line: 196, repair: 13, reserve: 13 }
    ],
    routes: [
      { no: '12', depot: 'Park №4', busPlan: 20, busFact: 16, ivPlan: '2:00', ivFact: '3:10', kmPlan: 4860, kmFact: 3910, ok: false, loss: 2400 },
      { no: '65', depot: 'Park №3', busPlan: 24, busFact: 22, ivPlan: '3:00', ivFact: '3:20', kmPlan: 5640, kmFact: 5180, ok: false, loss: 900 },
      { no: '88', depot: 'Park №4', busPlan: 18, busFact: 17, ivPlan: '4:00', ivFact: '4:15', kmPlan: 4120, kmFact: 3960, ok: true, loss: 0 },
      { no: '3', depot: 'Park №1', busPlan: 22, busFact: 22, ivPlan: '3:00', ivFact: '3:00', kmPlan: 5010, kmFact: 5005, ok: true, loss: 0 },
      { no: '125', depot: 'Park №5', busPlan: 16, busFact: 16, ivPlan: '5:00', ivFact: '5:00', kmPlan: 3880, kmFact: 3870, ok: true, loss: 0 }
    ],
    events: { crash: 2, incident: 1, fault: 7 }
  };

  var TAXI = { total: 1000, line: 612, repair: 48, orders: 9840, wait: 6.2, rating: 4.7 };

  var FIN = {
    month: [
      { dir: 'Metro', rev: 10.84, cost: 9.92, plan: 101 },
      { dir: 'BakuBus', rev: 11.62, cost: 11.35, plan: 97, note: 'kilometr əsaslı ödəniş' },
      { dir: 'Bakı Taksi', rev: 2.71, cost: 2.38, plan: 104 },
      { dir: 'Digər', rev: 0.94, cost: 0.61, plan: 99, note: 'reklam, icarə' }
    ],
    compare: [
      { label: 'Dünən', value: '893 100 ₼', vs: 'öncəki gün +1,9%', up: true },
      { label: 'Keçən ilin həmin günü', value: '846 500 ₼', vs: '+5,5%', up: true },
      { label: 'Dekabr (1–10)', value: '26,1 mln ₼', vs: 'noyabrın eyni dövrü +2,3%', up: true },
      { label: 'Xərc / gəlir', value: '92,4%', vs: 'plan 93%', up: true }
    ],
    budget: [
      { name: 'Dövlət büdcəsindən subsidiya (noyabr)', plan: 2.1, got: 0, due: '29.11.2026', late: 12 },
      { name: 'Kilometr əsaslı ödəniş: BakuBus (noyabr)', plan: 11.9, got: 11.4, due: '05.12.2026', late: 0 },
      { name: 'Dövlət investisiya proqramı: tikinti', plan: 46.0, got: 31.5, due: 'rüblük', late: 0 }
    ],
    /* 2026, mln ₼: aylar üzrə gəlir və OPEX (dekabr: proqnoz) */
    months: [['Yan', 74.2, 70.8], ['Fev', 70.1, 68.9], ['Mar', 76.4, 71.5], ['Apr', 77.0, 71.9], ['May', 79.3, 72.6], ['İyn', 75.8, 73.4],
      ['İyl', 73.9, 74.1], ['Avq', 72.6, 73.8], ['Sen', 78.8, 72.2], ['Okt', 80.1, 73.0], ['Noy', 79.5, 72.7], ['Dek*', 81.0, 75.9]],
    opex: [['Əmək haqqı və sosial ayırmalar', 41, '#1C2740'], ['Enerji: elektrik və yanacaq', 22, '#2B4C9B'], ['Təmir və ehtiyat hissələri', 14, '#D7261E'],
      ['Xidmətlər və icarə', 9, '#D98E04'], ['İnzibati xərclər', 6, '#0F7C86'], ['Digər', 8, '#8C95A6']],
    opexByDir: [['Metro', 31.2], ['BakuBus', 34.6], ['Bakı Taksi', 7.1], ['Digər', 1.6]],
    /* CAPEX 2026: kateqoriya, plan, fakt (mənbələr üzrə) */
    capex: [
      { name: 'Hərəkət tərkibi: vaqon və elektrik avtobus', plan: 120.0, src: [36.4, 52.6, 0] },
      { name: 'Tikinti: stansiya və depo', plan: 145.0, src: [71.8, 26.2, 0] },
      { name: 'Enerji və infrastruktur', plan: 30.0, src: [12.1, 0, 4.9] },
      { name: 'Rəqəmsal: GPS, kamera, ödəniş sistemi', plan: 4.0, src: [0, 0, 1.2] }
    ],
    capexSrc: [['Dövlət investisiya proqramı', '#12436D'], ['Kredit (dövlət zəmanəti)', '#28A197'], ['Öz vəsaiti', '#801650']],
    debt: [['Yan', 3.6], ['Fev', 0], ['Mar', 0.4], ['Apr', 4.1], ['May', 0], ['İyn', 0.4], ['İyl', 3.6], ['Avq', 0], ['Sen', 0.4], ['Okt', 4.1], ['Noy', 0], ['Dek', 4.1]],
    loans: [
      { name: '[Beynəlxalq bank] krediti · dövlət zəmanəti', total: 180.0, drawn: 74.2, left: 105.8, next: '15.01.2027', pay: 3.6 },
      { name: '[Beynəlxalq bank 2] krediti · dövlət zəmanəti', total: 120.0, drawn: 120.0, left: 68.4, next: '28.12.2026', pay: 4.1, soon: true }
    ]
  };

  /* ---------- CEO maliyyə görünüşü (14.12.2026): pul, mənfəət, borclar, böyümə. Hamısı nümunədir ---------- */
  /* aylar üzrə gəlir planı, amortizasiya, faiz, vergi; əməliyyat pul axını (xalis); sərnişin (mln) */
  FIN.planRev = [74.0, 71.5, 76.0, 77.5, 78.6, 77.2, 75.6, 74.4, 78.0, 79.6, 81.2, 82.4];
  FIN.dep = 2.8; FIN.interest = 0.55; FIN.tax = 0.1;
  FIN.farebox = 0.578; /* bilet gəlirinin ümumi gəlirdə payı */
  FIN.prevYear = { rev: 803.9, opex: 771.1, ebitdaM: 4.1, farebox: 60, pass: 488.6 };
  FIN.ocf = [4.1, -1.8, 6.3, 5.2, 7.9, 1.4, -3.2, -2.6, 6.8, 7.4, 2.9, -4.5];
  FIN.pass = [[44.1, 42.6], [41.8, 40.9], [46.9, 45.0], [47.2, 45.6], [48.0, 46.1], [45.3, 44.0], [42.1, 41.2], [41.4, 40.3], [47.6, 45.4], [49.0, 46.7], [48.2, 46.4], [49.5, 47.9]];
  FIN.passDir = [['Metro', 2.1], ['BakuBus', 5.4], ['Bakı Taksi', 9.8]];
  FIN.dirShare = [['Metro', 0.415, 0.409, 18], ['BakuBus', 0.445, 0.468, 41], ['Bakı Taksi', 0.104, 0.098, 0], ['Digər (reklam, icarə)', 0.036, 0.025, 0]];
  FIN.cash = {
    at: '11.12.2026 · 08:00',
    accounts: [
      { name: 'Metro: əsas cari hesab', bank: '[bank]', sum: 38.4, free: true },
      { name: 'BakuBus: cari hesab', bank: '[bank]', sum: 9.6, free: true },
      { name: 'Bakı Taksi: cari hesab', bank: '[bank]', sum: 2.1, free: true },
      { name: 'Kassa və yolda olan pul (kart operatoru)', bank: '[ödəniş operatoru]', sum: 3.4, free: true },
      { name: 'Dövlət investisiya proqramı: məqsədli hesab', bank: '[Dövlət Xəzinədarlığı]', sum: 41.7, free: false }
    ],
    prevTotal: 101.4,
    minReserve: 20,
    burn: 27.3, /* dövlət ödənişləri olmadan aylıq xalis pul çıxışı */
    /* növbəti 13 həftə: həftənin başlanğıcı, adi daxilolma, adi ödəniş */
    weeks: [['14.12', 11.2, 6.2], ['21.12', 11.2, 6.4], ['28.12', 11.5, 7.0], ['04.01', 9.9, 6.1], ['11.01', 10.9, 6.2], ['18.01', 11.2, 6.2], ['25.01', 11.1, 6.3],
      ['01.02', 11.2, 6.2], ['08.02', 11.2, 6.2], ['15.02', 11.1, 6.3], ['22.02', 11.2, 6.2], ['01.03', 11.2, 6.2], ['08.03', 11.3, 6.2]],
    /* böyük hadisələr: həftə indeksi, ad, məbləğ (+ daxilolma, − ödəniş), dövlət ödənişidirmi */
    events: [
      [1, 'Əmək haqqı (25.12)', -29.6], [1, 'Güzəştli gediş kompensasiyası', 12.6, true], [2, 'Kredit ödənişi (28.12)', -4.1], [2, 'Noyabr subsidiyası (gecikir)', 2.1, true],
      [3, 'Kilometr əsaslı ödəniş: BakuBus', 11.9, true], [3, 'Enerji (dekabr)', -15.9], [4, 'Kredit ödənişi (15.01)', -3.6],
      [5, 'Güzəştli gediş kompensasiyası', 12.6, true], [6, 'Əmək haqqı (25.01)', -29.6], [7, 'Kilometr əsaslı ödəniş: BakuBus', 11.9, true], [7, 'Enerji (yanvar)', -15.9],
      [9, 'Güzəştli gediş kompensasiyası', 12.6, true], [9, 'Rüblük subsidiya', 5.4, true], [10, 'Əmək haqqı (25.02)', -29.6], [11, 'Kilometr əsaslı ödəniş: BakuBus', 11.9, true], [11, 'Enerji (fevral)', -15.9]
    ]
  };
  /* debitor və kreditor borclar: 0–30, 31–60, 61–90, 90+ gün */
  FIN.ar = { dso: 22, prev90: 1.3, rows: [
    { name: 'Kilometr əsaslı ödəniş (BakuBus)', who: '[dövlət agentliyi]', a: [11.9, 0, 0, 0] },
    { name: 'Güzəştli gediş kompensasiyası', who: '[dövlət agentliyi]', a: [12.6, 0, 0, 0] },
    { name: 'Dövlət subsidiyası (noyabr)', who: '[Maliyyə Nazirliyi]', a: [2.1, 0, 0, 0], late: 'müddət 29.11, 15 gün gecikir' },
    { name: 'Kart operatoru', who: '[ödəniş operatoru]', a: [3.4, 0, 0, 0] },
    { name: 'Reklam və icarə', who: '12 icarəçi', a: [0.9, 0.6, 0.4, 1.3], late: '3 icarəçi 90 gündən çox ödəmir' },
    { name: 'Digər', who: '', a: [0.3, 0.2, 0.1, 0.6] }] };
  FIN.ap = { dpo: 31, rows: [
    { name: 'Enerji təchizatı', who: '[enerji şirkəti]', a: [15.9, 0, 0, 0] },
    { name: 'Tikinti podratçıları', who: '3 podratçı', a: [8.4, 3.1, 0, 0] },
    { name: 'Ehtiyat hissələri', who: '9 təchizatçı', a: [4.2, 1.8, 0.6, 0], late: 'Park №4 üçün hissələr: ödəniş tədarükü ləngidir' },
    { name: 'Xidmətlər', who: '', a: [2.2, 0.4, 0, 0] },
    { name: 'Digər', who: '', a: [0.9, 0.2, 0.1, 0.2] }] };

  /* əsas göstəricilər: kompüter və telefon eyni mənbədən oxuyur */
  function cashForecast(delay) {
    var C = FIN.cash, free = C.accounts.filter(function (a) { return a.free; }).reduce(function (s, a) { return s + a.sum; }, 0), bal = free;
    return C.weeks.map(function (w, i) {
      var ev = C.events.filter(function (e) { return delay && e[3] ? e[0] + 4 === i : e[0] === i; });
      var inn = w[1] + ev.filter(function (e) { return e[2] > 0; }).reduce(function (s, e) { return s + e[2]; }, 0);
      var out = w[2] - ev.filter(function (e) { return e[2] < 0; }).reduce(function (s, e) { return s + e[2]; }, 0);
      var start = bal; bal = bal + inn - out;
      return { w: w[0], start: start, inn: inn, out: out, end: bal, ev: ev.map(function (e) { return { t: e[1], v: e[2], st: !!e[3] }; }) };
    });
  }
  function finHealth() {
    var F = FIN, M = F.months, Y = M.slice(0, 11);
    var rev = Y.reduce(function (s, m) { return s + m[1]; }, 0), opx = Y.reduce(function (s, m) { return s + m[2]; }, 0);
    var plan = F.planRev.slice(0, 11).reduce(function (s, v) { return s + v; }, 0);
    var cash = F.cash.accounts.reduce(function (s, a) { return s + a.sum; }, 0), free = F.cash.accounts.filter(function (a) { return a.free; }).reduce(function (s, a) { return s + a.sum; }, 0);
    var runway = Math.round(free / F.cash.burn * 30);
    var ebM = (rev - opx) * 100 / rev, fb = Math.round(rev * F.farebox * 100 / opx);
    var ar90 = F.ar.rows.reduce(function (s, r) { return s + r.a[3]; }, 0);
    var pass = F.pass.slice(0, 11).reduce(function (s, p) { return s + p[0]; }, 0), pass0 = F.pass.slice(0, 11).reduce(function (s, p) { return s + p[1]; }, 0);
    var f1 = function (x) { return String(x.toFixed(1)).replace('.', ','); };
    var pct = function (a, b) { return (a >= b ? '▲ ' : '▼ ') + f1(Math.abs(a - b) * 100 / b) + '%'; };
    return [
      { id: 'cash', src: '[bank] çıxarışları: bütün hesablar, hər səhər 08:00', tab: 'cash', k: 'Mövcud nağd pul', v: f1(cash) + ' mln ₼', d: pct(cash, F.cash.prevTotal) + ' keçən ay', good: cash >= F.cash.prevTotal, t: 'sərbəst ' + f1(free) + ' · məqsədli ' + f1(cash - free), s: 'ok' },
      { id: 'runway', src: 'hesablama: sərbəst pul ÷ dövlət ödənişləri olmadan aylıq xalis çıxış ([maliyyə sistemi])', tab: 'cash', k: 'Pul ehtiyatı', v: runway + ' gün', d: 'dövlət ödənişləri dayansa', good: null, t: 'hədəf: 90 gündən çox', s: runway >= 90 ? 'ok' : runway >= 45 ? 'warn' : 'bad' },
      { id: 'ocf', src: '[maliyyə sistemi]: pul hərəkəti hesabatı, ay bağlananda', tab: 'cash', k: 'Əməliyyat pul axını · noyabr', v: (F.ocf[10] >= 0 ? '+' : '') + f1(F.ocf[10]) + ' mln ₼', d: '▼ ' + f1(F.ocf[9] - F.ocf[10]) + ' mln keçən ay', good: false, t: 'səbəb: subsidiya gecikir · il: +' + f1(F.ocf.slice(0, 11).reduce(function (s, v) { return s + v; }, 0)), s: 'warn' },
      { id: 'rev', src: '[maliyyə sistemi] və bilet satışı ([ödəniş operatoru]), gündəlik', tab: 'pl', k: 'Gəlir · 11 ay', v: f1(rev) + ' mln ₼', d: pct(rev, F.prevYear.rev) + ' keçən il', good: true, t: 'plan ' + f1(rev * 100 / plan) + '%', s: rev >= plan ? 'ok' : rev >= plan * 0.97 ? 'warn' : 'bad' },
      { id: 'ebitda', src: '[maliyyə sistemi]: mənfəət və zərər hesabatı, ay bağlananda', tab: 'pl', k: 'EBITDA marjası · 11 ay', v: f1(ebM) + '%', d: '▲ ' + f1(ebM - F.prevYear.ebitdaM) + ' bənd keçən il', good: true, t: 'hədəf 6,0% · EBITDA ' + f1(rev - opx) + ' mln', s: ebM >= 6 ? 'ok' : ebM >= 4 ? 'warn' : 'bad' },
      { id: 'farebox', src: 'bilet gəliri ([ödəniş operatoru]) ÷ OPEX ([maliyyə sistemi]), aylıq', tab: 'pl', k: 'Bilet gəliri xərcin neçə %-ni örtür', v: fb + '%', d: '▲ ' + (fb - F.prevYear.farebox) + ' bənd keçən il', good: true, t: 'hədəf 60%', s: fb >= 60 ? 'ok' : 'warn' },
      { id: 'ar', src: '[maliyyə sistemi]: debitor borclar reyestri, həftəlik', tab: 'debt', k: 'Debitor borc · 90 gündən çox', v: f1(ar90) + ' mln ₼', d: '▲ ' + f1(ar90 - F.ar.prev90) + ' mln keçən ay', good: false, t: 'hədəf: 1,0 mln-dan az', s: ar90 <= 1 ? 'ok' : ar90 <= 1.5 ? 'warn' : 'bad' },
      { id: 'pass', src: 'turniket və validatorlar ([kart sistemi]), gündəlik', tab: 'grow', k: 'Sərnişin · 11 ay', v: f1(pass) + ' mln', d: pct(pass, pass0) + ' keçən il', good: pass >= pass0, t: 'gəlir / sərnişin ' + String((rev / pass).toFixed(2)).replace('.', ',') + ' ₼', s: 'ok' }
    ];
  }
  FIN.cashForecast = cashForecast; FIN.health = finHealth;

  /* ---------- siqnallar: yalnız sapmalar ---------- */
  var SIGNALS = [
    { id: 's1', dir: 'bus', level: 'red', title: 'Marşrut 12: plan 20 avtobus, fakt 16',
      text: 'İnterval 2:00 əvəzinə 3:10. KPI pozulub, ödəniş itkisi gündə təxminən 2 400 ₼.',
      cause: 'Park №4-də 34 avtobus təmirdədir (depolar üzrə orta 21), ehtiyat hissəsi tədarükü gecikir.',
      exec: 'park4', curator: 'Yerüstü nəqliyyat', link: 'IH_Gostericiler.dc.html',
      fixed: { title: 'Marşrut 12: 18 avtobus xətdədir', text: '2 avtobus xəttə qaytarılıb. İnterval 2:20-yə düşüb.' } },
    { id: 's2', dir: 'metro', level: 'amber', title: '3 vaqon 30 gündən çox təmirdədir',
      text: 'Ən uzunu V-2417: 45 gün. Səbəb: təkər cütü üçün ehtiyat hissəsi.',
      cause: 'Təchizat müqaviləsi üzrə çatdırılma 3 həftə gecikir.', exec: 'texniki', curator: 'Metro istismarı', link: 'IH_Gostericiler.dc.html' },
    { id: 's3', dir: 'all', level: 'amber', title: 'Büdcə subsidiyası 12 gün gecikir',
      text: 'Noyabr üzrə 2,1 mln ₼ daxil olmayıb.', cause: 'Maliyyə Nazirliyinə sorğu 02.12-də göndərilib.',
      exec: 'maliyye', curator: 'Maliyyə və iqtisadiyyat', link: 'IH_Maliyye.dc.html' },
    { id: 's4', dir: 'metro', level: 'amber', title: 'Depo tikintisi 18 gün geridədir',
      text: 'Plan 58%, fakt 49%. Dam örtüyü mərhələsi gecikir.', cause: 'Podratçının işçi sayı 120 əvəzinə 84.',
      exec: 'strateji', curator: 'İnkişaf və layihələr', link: 'IH_Layihe.dc.html' }
  ];

  var PEOPLE = {
    park4: 'Park №4 direktoru (BakuBus)',
    texniki: 'Texniki xidmət departamenti',
    maliyye: 'Maliyyə departamenti',
    strateji: 'Strateji inkişaf departamenti',
    techizat: 'Təchizat zəncirinin idarə olunması departamenti',
    ir: 'İnsan resursları departamenti',
    icra: 'İcraya nəzarət və sənədlərlə iş departamenti',
    metro_ist: 'Metro istismar xidməti'
  };

  /* ---------- arxiv: köhnə protokol tapşırıqları, bağlanmış bildirişlər, qərar verilmiş təsdiqlər (nümunə; axtarış və səhifələmə üçün) ---------- */
  var ARCH_TASKS = [{"id": "T-001", "src": "Protokol №11 · İdarə Heyəti iclası · 04.11", "text": "Stansiyalarda eskalatorların texniki baxış qrafikini yeniləmək", "exec": "texniki", "curator": "Metro istismarı", "due": "18.11.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-002", "src": "Protokol №12 · İdarə Heyəti iclası · 18.11", "text": "Avtobus dayanacaqlarında elektron lövhələrin işini yoxlamaq", "exec": "park4", "curator": "Yerüstü nəqliyyat", "due": "02.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-003", "src": "Protokol №13 · İdarə Heyəti iclası · 25.11", "text": "Kassir və növbətçilər üçün müştəri xidməti təlimi keçirmək", "exec": "ir", "curator": "İnsan resursları", "due": "09.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-004", "src": "Operativ müşavirə №47 · 11.11", "text": "Ehtiyat hissələri anbarının inventarizasiyasını aparmaq", "exec": "techizat", "curator": "Yerüstü nəqliyyat", "due": "25.11.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-005", "src": "Operativ müşavirə №48 · 18.11", "text": "Yay mövsümü üzrə enerji xərclərinin təhlilini təqdim etmək", "exec": "maliyye", "curator": "Maliyyə və iqtisadiyyat", "due": "02.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-006", "src": "Operativ müşavirə №49 · 25.11", "text": "Depo tikintisi üzrə podratçı ilə həftəlik görüş qrafikini qurmaq", "exec": "strateji", "curator": "İnkişaf və layihələr", "due": "09.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-007", "src": "Operativ müşavirə №50 · 02.12", "text": "Qırmızı xətt üzrə qatar intervalının təhlilini hazırlamaq", "exec": "metro_ist", "curator": "Metro istismarı", "due": "16.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-008", "src": "Protokol №11 · İdarə Heyəti iclası · 04.11", "text": "Sürücülər üçün yeni növbə qrafikini təsdiqə təqdim etmək", "exec": "park4", "curator": "Yerüstü nəqliyyat", "due": "18.11.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-009", "src": "Protokol №12 · İdarə Heyəti iclası · 18.11", "text": "Kart operatoru ilə hesablaşma aktlarını tutuşdurmaq", "exec": "maliyye", "curator": "Maliyyə və iqtisadiyyat", "due": "02.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-010", "src": "Protokol №13 · İdarə Heyəti iclası · 25.11", "text": "Tramvay xətti üzrə məsləhətçi şirkətin hesabatını qiymətləndirmək", "exec": "strateji", "curator": "İnkişaf və layihələr", "due": "09.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-011", "src": "Operativ müşavirə №47 · 11.11", "text": "Vaqonlarda kondisioner sistemlərinin qış rejiminə keçirilməsi", "exec": "texniki", "curator": "Metro istismarı", "due": "25.11.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-012", "src": "Operativ müşavirə №48 · 18.11", "text": "İş yerində təhlükəsizlik üzrə daxili yoxlama aparmaq", "exec": "icra", "curator": "Ümumi", "due": "02.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-013", "src": "Operativ müşavirə №49 · 25.11", "text": "Yeni işçilər üçün onboarding proqramını yeniləmək", "exec": "ir", "curator": "İnsan resursları", "due": "09.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-014", "src": "Operativ müşavirə №50 · 02.12", "text": "BakuBus parkları üzrə yanacaq sərfiyyatı hesabatı hazırlamaq", "exec": "park4", "curator": "Yerüstü nəqliyyat", "due": "16.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-015", "src": "Protokol №11 · İdarə Heyəti iclası · 04.11", "text": "Stansiya giriş-çıxışlarında işıqlandırmanı bərpa etmək", "exec": "texniki", "curator": "Metro istismarı", "due": "18.11.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-016", "src": "Protokol №12 · İdarə Heyəti iclası · 18.11", "text": "Reklam və icarə müqavilələri üzrə borcların siyahısını vermək", "exec": "maliyye", "curator": "Maliyyə və iqtisadiyyat", "due": "18.12.2026", "status": "work"}, {"id": "T-017", "src": "Protokol №13 · İdarə Heyəti iclası · 25.11", "text": "Elektrik avtobusları üçün enerji tarifi üzrə təklif hazırlamaq", "exec": "strateji", "curator": "Yerüstü nəqliyyat", "due": "21.12.2026", "status": "work"}, {"id": "T-018", "src": "Operativ müşavirə №47 · 11.11", "text": "Park №3-də texniki baxış xəttinin növbəliliyini artırmaq", "exec": "park4", "curator": "Yerüstü nəqliyyat", "due": "24.12.2026", "status": "work"}, {"id": "T-019", "src": "Operativ müşavirə №48 · 18.11", "text": "Ehtiyat hissələri üçün çərçivə müqaviləsi layihəsini hazırlamaq", "exec": "techizat", "curator": "Yerüstü nəqliyyat", "due": "27.12.2026", "status": "work"}, {"id": "T-020", "src": "Operativ müşavirə №49 · 25.11", "text": "Stansiyalarda əlil arabası üçün liftlərin vəziyyətini yoxlamaq", "exec": "texniki", "curator": "Metro istismarı", "due": "30.12.2026", "status": "work"}, {"id": "T-021", "src": "Operativ müşavirə №50 · 02.12", "text": "Kadr ehtiyatı üzrə daxili vakansiyaların siyahısını dərc etmək", "exec": "ir", "curator": "İnsan resursları", "due": "20.12.2026", "status": "work"}, {"id": "T-022", "src": "Protokol №11 · İdarə Heyəti iclası · 04.11", "text": "Sərnişin şikayətlərinin aylıq təhlilini təqdim etmək", "exec": "icra", "curator": "Ümumi", "due": "18.11.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-023", "src": "Protokol №12 · İdarə Heyəti iclası · 18.11", "text": "Depo ərazisində yanğın təhlükəsizliyi təlimi keçirmək", "exec": "texniki", "curator": "Metro istismarı", "due": "02.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-024", "src": "Protokol №13 · İdarə Heyəti iclası · 25.11", "text": "Taksi parkında texniki baxış nəticələrini təqdim etmək", "exec": "park4", "curator": "Yerüstü nəqliyyat", "due": "09.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-025", "src": "Operativ müşavirə №47 · 11.11", "text": "Büdcə icrası üzrə rüblük hesabatı hazırlamaq", "exec": "maliyye", "curator": "Maliyyə və iqtisadiyyat", "due": "25.11.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-026", "src": "Operativ müşavirə №48 · 18.11", "text": "Yeni stansiya üzrə ictimai dinləmə üçün materiallar hazırlamaq", "exec": "strateji", "curator": "İnkişaf və layihələr", "due": "02.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-027", "src": "Operativ müşavirə №49 · 25.11", "text": "Metro xəttində sürət məhdudiyyəti zonalarını yeniləmək", "exec": "metro_ist", "curator": "Metro istismarı", "due": "09.12.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-028", "src": "Operativ müşavirə №50 · 02.12", "text": "Xidməti avtomobillərin istifadəsi üzrə qaydanı yeniləmək", "exec": "icra", "curator": "Ümumi", "due": "23.12.2026", "status": "work"}, {"id": "T-029", "src": "Protokol №11 · İdarə Heyəti iclası · 04.11", "text": "Qış mövsümü üçün dayanacaqların təmizlənmə planını təsdiqləmək", "exec": "park4", "curator": "Yerüstü nəqliyyat", "due": "18.11.2026", "status": "done", "report": "İcra olunub, sənədlər [sənəd dövriyyəsi sistemi]-nə yüklənib."}, {"id": "T-030", "src": "Protokol №12 · İdarə Heyəti iclası · 18.11", "text": "Maaş cədvəlində cərimə məlumatının izahını əlavə etmək", "exec": "ir", "curator": "İnsan resursları", "due": "26.12.2026", "status": "work"}];
  var ARCH_ALERTS = [{"id": "TB-899", "dir": "metro", "level": "amber", "place": "Metro · Yaşıl xətt · \"Nərimanov\"", "title": "Eskalator №2 dayanıb", "owner": "Stansiya xidməti", "status": "done", "date": "10.12", "steps": [{"who": "Dispetçer", "at": "07:00", "text": "Eskalator №2 dayanıb."}, {"who": "Stansiya xidməti", "at": "07:25", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Stansiya xidməti", "at": "08:00", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-898", "dir": "bus", "level": "red", "place": "BakuBus · Marşrut 3 · Nizami küçəsi", "title": "Avtobus yol qəzasına düşüb, xəsarət yoxdur", "owner": "Park №1 · hərəkət xidməti", "status": "done", "date": "10.12", "steps": [{"who": "Dispetçer", "at": "12:17", "text": "Avtobus yol qəzasına düşüb, xəsarət yoxdur."}, {"who": "Park №1 · hərəkət xidməti", "at": "12:57", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Park №1 · hərəkət xidməti", "at": "13:52", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-897", "dir": "metro", "level": "amber", "place": "Metro · Qırmızı xətt · \"Gənclik\"", "title": "Platformada işıqlandırma zəifləyib", "owner": "Elektrik təchizatı xidməti", "status": "done", "date": "09.12", "steps": [{"who": "Dispetçer", "at": "17:34", "text": "Platformada işıqlandırma zəifləyib."}, {"who": "Elektrik təchizatı xidməti", "at": "17:59", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Elektrik təchizatı xidməti", "at": "18:34", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-896", "dir": "taxi", "level": "amber", "place": "Bakı Taksi · dispetçer xidməti", "title": "Sifariş sistemi 12 dəqiqə cavab vermədi", "owner": "İT xidməti", "status": "done", "date": "09.12", "steps": [{"who": "Dispetçer", "at": "10:51", "text": "Sifariş sistemi 12 dəqiqə cavab vermədi."}, {"who": "İT xidməti", "at": "11:16", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "İT xidməti", "at": "11:51", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-895", "dir": "metro", "level": "red", "place": "Metro · Qırmızı xətt · tunel", "title": "Tuneldə tüstü siqnalı (yanlış həyəcan)", "owner": "Hərəkət tərkibi xidməti", "status": "done", "date": "08.12", "steps": [{"who": "Dispetçer", "at": "15:08", "text": "Tuneldə tüstü siqnalı (yanlış həyəcan)."}, {"who": "Hərəkət tərkibi xidməti", "at": "15:48", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Hərəkət tərkibi xidməti", "at": "16:43", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-894", "dir": "bus", "level": "amber", "place": "BakuBus · Park №4", "title": "Yanacaqdoldurma məntəqəsində nasos nasazdır", "owner": "Park №4 · texniki xidmət", "status": "done", "date": "08.12", "steps": [{"who": "Dispetçer", "at": "08:25", "text": "Yanacaqdoldurma məntəqəsində nasos nasazdır."}, {"who": "Park №4 · texniki xidmət", "at": "08:50", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Park №4 · texniki xidmət", "at": "09:25", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-893", "dir": "metro", "level": "amber", "place": "Metro · \"Koroğlu\"", "title": "Turniket xətti işləmir", "owner": "Stansiya xidməti", "status": "done", "date": "07.12", "steps": [{"who": "Dispetçer", "at": "13:42", "text": "Turniket xətti işləmir."}, {"who": "Stansiya xidməti", "at": "14:07", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Stansiya xidməti", "at": "14:42", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-892", "dir": "bus", "level": "amber", "place": "BakuBus · Marşrut 88", "title": "Validatorlar kart oxumur", "owner": "İT xidməti", "status": "done", "date": "07.12", "steps": [{"who": "Dispetçer", "at": "18:59", "text": "Validatorlar kart oxumur."}, {"who": "İT xidməti", "at": "19:24", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "İT xidməti", "at": "19:59", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-891", "dir": "metro", "level": "red", "place": "Metro · Bənövşəyi xətt", "title": "Qatar №118: əyləc sistemində xəta", "owner": "Hərəkət tərkibi xidməti", "status": "done", "date": "06.12", "steps": [{"who": "Dispetçer", "at": "11:16", "text": "Qatar №118: əyləc sistemində xəta."}, {"who": "Hərəkət tərkibi xidməti", "at": "11:56", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Hərəkət tərkibi xidməti", "at": "12:51", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-890", "dir": "taxi", "level": "amber", "place": "Bakı Taksi · Xətai rayonu", "title": "Avtomobildə mühərrik qızıb, sərnişin köçürüldü", "owner": "Taksi parkı · texniki xidmət", "status": "done", "date": "06.12", "steps": [{"who": "Dispetçer", "at": "16:33", "text": "Avtomobildə mühərrik qızıb, sərnişin köçürüldü."}, {"who": "Taksi parkı · texniki xidmət", "at": "16:58", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Taksi parkı · texniki xidmət", "at": "17:33", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-889", "dir": "metro", "level": "amber", "place": "Metro · \"28 May\"", "title": "Keçiddə su sızması", "owner": "Stansiya xidməti", "status": "done", "date": "05.12", "steps": [{"who": "Dispetçer", "at": "09:50", "text": "Keçiddə su sızması."}, {"who": "Stansiya xidməti", "at": "10:15", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Stansiya xidməti", "at": "10:50", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-888", "dir": "bus", "level": "red", "place": "BakuBus · Marşrut 1", "title": "Sürücüyə qarşı aqressiv sərnişin, polis çağırılıb", "owner": "Park №2 · hərəkət xidməti", "status": "done", "date": "05.12", "steps": [{"who": "Dispetçer", "at": "14:07", "text": "Sürücüyə qarşı aqressiv sərnişin, polis çağırılıb."}, {"who": "Park №2 · hərəkət xidməti", "at": "14:47", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Park №2 · hərəkət xidməti", "at": "15:42", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-887", "dir": "metro", "level": "amber", "place": "Metro · Bakmil deposu", "title": "Depo qapısının mühərriki sıradan çıxıb", "owner": "Depo xidməti", "status": "done", "date": "04.12", "steps": [{"who": "Dispetçer", "at": "07:24", "text": "Depo qapısının mühərriki sıradan çıxıb."}, {"who": "Depo xidməti", "at": "07:49", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Depo xidməti", "at": "08:24", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-886", "dir": "bus", "level": "amber", "place": "BakuBus · Park №3", "title": "Elektrik avtobusu enerji doldurma stansiyası işləmir", "owner": "Elektrik təchizatı xidməti", "status": "done", "date": "04.12", "steps": [{"who": "Dispetçer", "at": "12:41", "text": "Elektrik avtobusu enerji doldurma stansiyası işləmir."}, {"who": "Elektrik təchizatı xidməti", "at": "13:06", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Elektrik təchizatı xidməti", "at": "13:41", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-885", "dir": "metro", "level": "amber", "place": "Metro · \"İçərişəhər\"", "title": "Səsləndirmə sistemi işləmir", "owner": "İT xidməti", "status": "done", "date": "03.12", "steps": [{"who": "Dispetçer", "at": "17:58", "text": "Səsləndirmə sistemi işləmir."}, {"who": "İT xidməti", "at": "18:23", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "İT xidməti", "at": "18:58", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-884", "dir": "taxi", "level": "amber", "place": "Bakı Taksi · hava limanı", "title": "Növbədə gözləmə 25 dəqiqəyə çatıb", "owner": "Dispetçer xidməti", "status": "done", "date": "03.12", "steps": [{"who": "Dispetçer", "at": "10:15", "text": "Növbədə gözləmə 25 dəqiqəyə çatıb."}, {"who": "Dispetçer xidməti", "at": "10:40", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Dispetçer xidməti", "at": "11:15", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-883", "dir": "metro", "level": "red", "place": "Metro · Yaşıl xətt", "title": "Elektrik verilişində qısa fasilə, 4 dəq dayanma", "owner": "Elektrik təchizatı xidməti", "status": "done", "date": "02.12", "steps": [{"who": "Dispetçer", "at": "15:32", "text": "Elektrik verilişində qısa fasilə, 4 dəq dayanma."}, {"who": "Elektrik təchizatı xidməti", "at": "16:12", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Elektrik təchizatı xidməti", "at": "17:07", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-882", "dir": "bus", "level": "amber", "place": "BakuBus · Marşrut 65", "title": "Yol təmiri səbəbindən marşrut dəyişib", "owner": "Park №3 · hərəkət xidməti", "status": "done", "date": "02.12", "steps": [{"who": "Dispetçer", "at": "08:49", "text": "Yol təmiri səbəbindən marşrut dəyişib."}, {"who": "Park №3 · hərəkət xidməti", "at": "09:14", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Park №3 · hərəkət xidməti", "at": "09:49", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-881", "dir": "metro", "level": "amber", "place": "Metro · \"Nəsimi\"", "title": "Lift №1 dayanıb", "owner": "Stansiya xidməti", "status": "done", "date": "01.12", "steps": [{"who": "Dispetçer", "at": "13:06", "text": "Lift №1 dayanıb."}, {"who": "Stansiya xidməti", "at": "13:31", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "Stansiya xidməti", "at": "14:06", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}, {"id": "TB-880", "dir": "bus", "level": "amber", "place": "BakuBus · Park №1", "title": "Kamera sistemi 3 avtobusda yazmır", "owner": "[kamera sistemi] · İT xidməti", "status": "done", "date": "01.12", "steps": [{"who": "Dispetçer", "at": "18:23", "text": "Kamera sistemi 3 avtobusda yazmır."}, {"who": "[kamera sistemi] · İT xidməti", "at": "18:48", "text": "Briqada yerindədir, səbəb araşdırılır."}, {"who": "[kamera sistemi] · İT xidməti", "at": "19:23", "text": "Aradan qaldırıldı. Normal rejim bərpa olunub."}]}];
  var ARCH_APPR = [{"id": "A-01", "title": "Qış mövsümü üçün qum-duz qarışığının alışı", "sum": "42 000 ₼", "from": "Təchizat zəncirinin idarə olunması departamenti", "curator": "Yerüstü nəqliyyat", "why": "Avtobus dayanacaqları və depo əraziləri üçün.", "state": "ok", "at": "09.12, 10:14"}, {"id": "A-02", "title": "Metro: 6 eskalator üçün ehtiyat zəncir", "sum": "128 000 ₼", "from": "Texniki xidmət departamenti", "curator": "Metro istismarı", "why": "Planlı əvəzetmə, köhnə zəncirlər resursunu bitirib.", "state": "ok", "at": "08.12, 16:40"}, {"id": "A-03", "title": "Ofis mebelinin yenilənməsi", "sum": "64 000 ₼", "from": "İnzibati departament", "curator": "Ümumi", "why": "Mərkəzi ofisdə 40 iş yeri.", "state": "no", "at": "06.12, 11:02", "note": "Gələn ilin büdcəsinə keçirilsin"}, {"id": "A-04", "title": "Sürücülər üçün qış forması", "sum": "210 000 ₼", "from": "İnsan resursları departamenti", "curator": "Yerüstü nəqliyyat", "why": "1 600 sürücü, köhnə formalar 3 il istifadədədir.", "state": "ok", "at": "05.12, 09:30"}, {"id": "A-05", "title": "Yeni stansiya: əlavə geoloji kəşfiyyat", "sum": "310 000 ₼", "from": "Strateji inkişaf departamenti", "curator": "İnkişaf və layihələr", "why": "Qrunt suyu səviyyəsi layihədəkindən yüksəkdir.", "state": "ok", "at": "03.12, 15:20"}, {"id": "A-06", "title": "Korporativ tədbir: il sonu", "sum": "35 000 ₼", "from": "İctimaiyyətlə əlaqələr şöbəsi", "curator": "Ümumi", "why": "Ənənəvi il sonu görüşü.", "state": "no", "at": "02.12, 12:45", "note": "Sadə formatda, büdcəsiz"}, {"id": "A-07", "title": "Park №2: 4 avtobusun mühərrik təmiri", "sum": "96 000 ₼", "from": "BakuBus · Park №2", "curator": "Yerüstü nəqliyyat", "why": "Avtobuslar 3 həftədir xəttə çıxmır.", "state": "ok", "at": "01.12, 17:05"}];

  /* ---------- seed: protokollar, tapşırıqlar, təsdiqlər ---------- */
  function seedBoard() {
    return {
      dir: 'all',
      sig: {},      /* siqnal id → { task: 'T-..', fixed: bool } */
      seq: 37,
      protoSeq: 15,
      tasks: [
        { id: 'T-031', src: 'Protokol №14 · İdarə Heyəti iclası · 02.12', text: 'Park №4 üçün ehtiyat hissəsi tədarükünü sürətləndirmək, həftəlik hesabat təqdim etmək', exec: 'techizat', curator: 'Yerüstü nəqliyyat', due: '09.12.2026', status: 'late' },
        { id: 'T-032', src: 'Protokol №14 · İdarə Heyəti iclası · 02.12', text: 'Vaqonların uzunmüddətli təmiri üzrə səbəb təhlili hazırlamaq', exec: 'texniki', curator: 'Metro istismarı', due: '16.12.2026', status: 'work' },
        { id: 'T-033', src: 'Protokol №14 · İdarə Heyəti iclası · 02.12', text: 'BakuBus və metro üçün vahid hərəkət qrafiki layihəsini təqdim etmək', exec: 'metro_ist', curator: 'Metro istismarı', due: '20.12.2026', status: 'work' },
        { id: 'T-034', src: 'Protokol №14 · İdarə Heyəti iclası · 02.12', text: 'Noyabr subsidiyası üzrə Maliyyə Nazirliyi ilə görüş təşkil etmək', exec: 'maliyye', curator: 'Maliyyə və iqtisadiyyat', due: '10.12.2026', status: 'report', report: 'Görüş 09.12-də keçirildi. Vəsaitin 18.12-dək köçürülməsi razılaşdırıldı. Yazışma əlavə olunub.' },
        { id: 'T-035', src: 'Protokol №14 · İdarə Heyəti iclası · 02.12', text: 'Depo tikintisində podratçının işçi sayını müqavilə səviyyəsinə çatdırmaq', exec: 'strateji', curator: 'İnkişaf və layihələr', due: '05.12.2026', status: 'done', report: 'İşçi sayı 120-yə çatdırıldı.' },
        { id: 'T-036', src: 'Operativ müşavirə №51 · 09.12', text: 'Qış mövsümü üçün stansiyaların isitmə sistemlərini yoxlamaq', exec: 'texniki', curator: 'Metro istismarı', due: '15.12.2026', status: 'extend', extendTo: '22.12.2026', extendWhy: '4 stansiyada avadanlıq təchizatçının gəlişini gözləyir.' },
        { id: 'T-037', src: 'Operativ müşavirə №51 · 09.12', text: 'Sürücülər üçün qış sürüşü təlimini başa çatdırmaq', exec: 'ir', curator: 'Yerüstü nəqliyyat', due: '13.12.2026', status: 'work' }
      ],
      approvals: [
        { id: 'A-1', title: 'Park №4 üçün təcili ehtiyat hissəsi alışı', sum: '86 400 ₼', from: 'Təchizat zəncirinin idarə olunması departamenti', why: 'Marşrut 12-də KPI pozulub. Hissələr gəlsə, 6 avtobus 3 gün ərzində xəttə qayıdır.', curator: 'Yerüstü nəqliyyat', state: null },
        { id: 'A-2', title: 'Depo tikintisi: podratçıya əlavə iş üçün ödəniş', sum: '1,2 mln ₼', from: 'Strateji inkişaf departamenti', why: 'Layihədə nəzərdə tutulmayan qrunt suyu izolyasiyası. Texniki nəzarətin rəyi əlavə olunub.', curator: 'İnkişaf və layihələr', state: null },
        { id: 'A-3', title: 'Yeni stansiya: "Eskalator və liftlər" mərhələsinin başlanması', sum: 'mərhələ büdcəsi 14,6 mln ₼', from: 'Strateji inkişaf departamenti', why: 'Tunel işləri 100% icra olunub, texniki nəzarət təsdiqləyib. Avadanlığın sifarişi 4 ay çəkir.', curator: 'İnkişaf və layihələr', state: null }
      ],
      log: [],
      alerts: [
        { id: 'TB-903', dir: 'bus', level: 'amber', place: 'BakuBus · Marşrut 65 · Koroğlu dairəsi', title: 'Yolda tıxac: avtobuslar 10–12 dəqiqə gecikir', owner: 'Park №3 · hərəkət xidməti', status: 'new',
          steps: [{ who: 'Dispetçer', at: '08:31', text: 'Qəza səbəbindən Koroğlu dairəsində hərəkət məhdudlaşıb. Marşrut 65 gecikir.' }] },
        { id: 'TB-901', dir: 'metro', level: 'red', place: 'Metro · Qırmızı xətt · "28 May"', title: 'Qatar №214: qapı bağlanmır', owner: 'Hərəkət tərkibi xidməti', status: 'work',
          steps: [{ who: 'Dispetçer', at: '07:52', text: 'Qatar №214-də 3-cü vaqonun qapısı bağlanmır. Qatar perrondadır.' }, { who: 'Hərəkət tərkibi xidməti', at: '08:05', text: 'Qatar xətdən çıxarıldı, ehtiyat qatar buraxıldı. Qapı mexanizmi depoda yoxlanılır.' }] },
        { id: 'TB-900', dir: 'metro', level: 'amber', place: 'Metro · Bakmil deposu', title: 'Şəbəkə itdi: switch sıradan çıxıb', owner: 'İT xidməti', status: 'done',
          steps: [{ who: 'Dispetçer', at: '06:40', text: 'Depoda şəbəkə yoxdur, qrafik ekranları işləmir.' }, { who: 'İT xidməti', at: '07:10', text: 'Switch dəyişdirilir.' }, { who: 'İT xidməti', at: '07:25', text: 'Switch dəyişdirildi, şəbəkə bərpa olundu. Aradan qaldırıldı.' }] }
      ],
      alertSeq: 903,
      arch: 1
    };
  }

  /* AI-ın protokol faylından "çıxardığı" bəndlər (nümunə) */
  var PROTO_DRAFT = {
    file: 'Protokol_15_rehberlik_toplantisi_11.12.2026.docx',
    title: 'Protokol №15 · Rəhbərlik toplantısı · 11.12',
    items: [
      { text: 'Marşrut 12 üzrə avtobus çatışmazlığını 3 gün ərzində aradan qaldırmaq', exec: 'park4', curator: 'Yerüstü nəqliyyat', due: '14.12.2026', conf: 96 },
      { text: 'Bütün depolarda təmirdə olan avtobusların səbəb siyahısını hazırlamaq', exec: 'texniki', curator: 'Yerüstü nəqliyyat', due: '18.12.2026', conf: 92 },
      { text: 'Yeni il günlərində metro və avtobusların iş rejimi barədə təklif vermək', exec: 'metro_ist', curator: 'Metro istismarı', due: '20.12.2026', conf: 88 },
      { text: 'Stansiyalarda sərnişin axınını sayan sensorların quraşdırılması üzrə təklif hazırlamaq', exec: 'strateji', curator: 'İnkişaf və layihələr', due: '25.12.2026', conf: 81, unsure: 'İcraçı protokolda aydın göstərilməyib. Yoxlayın.' }
    ]
  };

  /* ---------- layihələr (2020-ci il "Layihələrə Nəzarət Portalı" maketi əsasında) ---------- */
  var PROJECTS = [
    { id: 'p1', name: 'Yeni stansiya · Bənövşəyi xətt', cat: 'Stansiya', type: 'Yeni tikinti', dir: 'metro', budget: 98.4, spent: 61.2, plan: 70, fact: 64, start: '03.2024', end: '12.2027', owner: 'Strateji inkişaf departamenti', contractor: '"Podratçı" MMC',
      funding: [{ src: 'Dövlət investisiya proqramı', sum: 58.4 }, { src: '[Beynəlxalq bank] krediti', sum: 40.0 }],
      stages: [['Layihələndirmə', 6, 100, true], ['Qazıntı və fundament', 18, 100, true], ['Tunel işləri', 24, 100, true], ['Stansiya konstruksiyası', 20, 70, false, 85], ['Elektrik və siqnalizasiya', 14, 20, false, 30], ['Eskalator və liftlər', 8, 0, false, 10], ['Daxili bəzək', 6, 0, false], ['Sınaq və istismara verilmə', 4, 0, false]] },
    { id: 'p2', name: 'Depo tikintisi', cat: 'Depo', type: 'Yeni tikinti', dir: 'metro', budget: 64.0, spent: 33.1, plan: 58, fact: 49, start: '06.2025', end: '09.2027', owner: 'Strateji inkişaf departamenti', contractor: '"Podratçı - 2" MMC',
      funding: [{ src: 'Dövlət investisiya proqramı', sum: 64.0 }],
      stages: [['Sahənin hazırlanması', 5, 100, true], ['Fundament', 15, 100, true], ['Karkas', 25, 78, true, 90], ['Dam örtüyü', 10, 20, false, 50], ['Yollar və dönmə qurğuları', 20, 30, false, 35], ['Mühəndis şəbəkələri', 15, 10, false, 25], ['Avadanlıq', 10, 0, false]] },
    { id: 'p3', name: 'Vaqon parkının yenilənməsi', cat: 'Hərəkət tərkibi', type: 'Satınalma', dir: 'metro', budget: 210.0, spent: 48.0, plan: 25, fact: 23, start: '01.2026', end: '12.2029', owner: 'Təchizat zəncirinin idarə olunması departamenti', contractor: '[İstehsalçı]',
      funding: [{ src: 'Dövlət investisiya proqramı', sum: 90.0 }, { src: '[Beynəlxalq bank 2] krediti', sum: 120.0 }],
      stages: [['Tender', 10, 100, true], ['Müqavilə', 5, 100, true], ['1-ci partiya (36 vaqon)', 30, 30, false], ['2-ci partiya', 30, 0, false], ['3-cü partiya', 25, 0, false]] },
    { id: 'p4', name: 'Elektrik avtobus parkının genişlənməsi', cat: 'Hərəkət tərkibi', type: 'Satınalma', dir: 'bus', budget: 52.0, spent: 41.6, plan: 80, fact: 82, start: '03.2025', end: '03.2027', owner: 'BakuBus', contractor: '[İstehsalçı]',
      funding: [{ src: 'Dövlət investisiya proqramı', sum: 52.0 }],
      stages: [['Avtobusların alınması', 60, 100, true], ['Enerji doldurma stansiyaları', 30, 50, false], ['Sürücülərin təlimi', 10, 70, false]] },
    { id: 'p5', name: 'Tramvay xətti: texniki-iqtisadi əsaslandırma', cat: 'Araşdırma', type: 'Araşdırma', dir: 'tram', budget: 2.4, spent: 0.9, plan: 40, fact: 38, start: '07.2026', end: '06.2027', owner: 'Strateji inkişaf departamenti', contractor: '[Məsləhətçi şirkət]',
      funding: [{ src: 'Öz vəsaiti', sum: 2.4 }],
      stages: [['Sərnişin axını araşdırması', 30, 100, true], ['Marşrut variantları', 30, 27, false, 33], ['Maliyyə modeli', 25, 0, false], ['Yekun hesabat', 15, 0, false]] },
    { id: 'p6', name: 'Kanat yolu: texniki-iqtisadi əsaslandırma', cat: 'Araşdırma', type: 'Araşdırma', dir: 'cable', budget: 1.1, spent: 0.2, plan: 15, fact: 15, start: '10.2026', end: '05.2027', owner: 'Strateji inkişaf departamenti', contractor: '[Məsləhətçi şirkət]',
      funding: [{ src: 'Öz vəsaiti', sum: 1.1 }],
      stages: [['Yer seçimi', 25, 60, false], ['Texniki həll', 35, 0, false], ['Maliyyə modeli', 25, 0, false], ['Yekun hesabat', 15, 0, false]] },
    { id: 'p7', name: 'Avtobuslarda GPS və ağıllı kamera sistemi', cat: 'Rəqəmsal', type: 'Rəqəmsal layihə', dir: 'bus', budget: 3.4, spent: 1.3, plan: 45, fact: 42, start: '04.2026', end: '06.2027', owner: 'BakuBus · İT xidməti', contractor: '[İnteqrator şirkət]',
      funding: [{ src: 'Dövlət investisiya proqramı', sum: 2.0 }, { src: 'Öz vəsaiti', sum: 1.4 }],
      stages: [['Texniki tapşırıq və tender', 10, 100, true], ['Pilot: 50 avtobus', 20, 100, true], ['Park №3 və №4: quraşdırma', 30, 40, false, 50], ['Qalan parklar', 30, 0, false], ['Mərkəzi monitorinq və [kamera sistemi] inteqrasiyası', 10, 0, false]] },
    {"id": "p8", "name": "\"28 May\" stansiyasının əsaslı təmiri", "cat": "Stansiya", "type": "Təmir", "dir": "metro", "budget": 18.6, "spent": 7.9, "plan": 48, "fact": 44, "start": "02.2026", "end": "09.2027", "owner": "Texniki xidmət departamenti", "contractor": "\"Podratçı\" MMC", "funding": [{"src": "Dövlət investisiya proqramı", "sum": 18.6}], "stages": [["Layihələndirmə", 10, 100, true], ["Vestibül və keçidlər", 35, 80, false, 90], ["Platforma və işıqlandırma", 35, 20, false], ["Ventilyasiya", 20, 0, false]]},
    {"id": "p9", "name": "Eskalatorların yenilənməsi: 12 stansiya", "cat": "Avadanlıq", "type": "Satınalma", "dir": "metro", "budget": 24.0, "spent": 9.6, "plan": 40, "fact": 41, "start": "01.2026", "end": "12.2027", "owner": "Texniki xidmət departamenti", "contractor": "[İstehsalçı]", "funding": [{"src": "Dövlət investisiya proqramı", "sum": 24.0}], "stages": [["Tender", 10, 100, true], ["1-ci mərhələ: 4 stansiya", 30, 100, true], ["2-ci mərhələ: 4 stansiya", 30, 3, false], ["3-cü mərhələ: 4 stansiya", 30, 0, false]]},
    {"id": "p10", "name": "Avtobus dayanacaqlarının yenilənməsi", "cat": "İnfrastruktur", "type": "Tikinti", "dir": "bus", "budget": 6.2, "spent": 4.4, "plan": 70, "fact": 72, "start": "03.2026", "end": "04.2027", "owner": "BakuBus", "contractor": "\"Podratçı\" MMC", "funding": [{"src": "Öz vəsaiti", "sum": 6.2}], "stages": [["Dizayn", 10, 100, true], ["Mərkəz: 120 dayanacaq", 50, 100, true], ["Rayonlar: 180 dayanacaq", 40, 30, false]]},
    {"id": "p11", "name": "Elektrik yarımstansiyası: Bənövşəyi xətt", "cat": "Enerji", "type": "Yeni tikinti", "dir": "metro", "budget": 14.8, "spent": 5.1, "plan": 45, "fact": 36, "start": "05.2025", "end": "10.2027", "owner": "Elektrik təchizatı xidməti", "contractor": "[Enerji podratçısı]", "funding": [{"src": "Dövlət investisiya proqramı", "sum": 14.8}], "stages": [["Layihə", 10, 100, true], ["Bina", 30, 70, false, 90], ["Transformatorlar", 40, 20, false, 25], ["Qoşulma", 20, 0, false]]},
    {"id": "p12", "name": "Ödəniş validatorlarının yenilənməsi", "cat": "Rəqəmsal", "type": "Rəqəmsal layihə", "dir": "all", "budget": 5.4, "spent": 2.0, "plan": 35, "fact": 37, "start": "06.2026", "end": "08.2027", "owner": "İT xidməti", "contractor": "[ödəniş operatoru]", "funding": [{"src": "Öz vəsaiti", "sum": 5.4}], "stages": [["Tender", 10, 100, true], ["Metro turniketləri", 45, 60, false], ["Avtobus validatorları", 45, 0, false]]},
    {"id": "p13", "name": "Bakı Taksi: avtomobil parkının yenilənməsi", "cat": "Hərəkət tərkibi", "type": "Satınalma", "dir": "taxi", "budget": 21.0, "spent": 12.6, "plan": 60, "fact": 60, "start": "01.2026", "end": "12.2026", "owner": "Bakı Taksi", "contractor": "[İstehsalçı]", "funding": [{"src": "[Beynəlxalq bank] krediti", "sum": 21.0}], "stages": [["Müqavilə", 10, 100, true], ["1-ci partiya: 300", 45, 100, true], ["2-ci partiya: 300", 45, 11, false]]},
    {"id": "p14", "name": "Park №4: texniki baxış xəttinin genişlənməsi", "cat": "Depo", "type": "Tikinti", "dir": "bus", "budget": 3.9, "spent": 1.1, "plan": 50, "fact": 30, "start": "07.2026", "end": "03.2027", "owner": "BakuBus · Park №4", "contractor": "\"Podratçı\" MMC", "funding": [{"src": "Öz vəsaiti", "sum": 3.9}], "stages": [["Layihə", 15, 100, true], ["İnşaat", 55, 20, false, 50], ["Avadanlıq", 30, 0, false, 10]]},
    {"id": "p15", "name": "Metro: ventilyasiya sistemlərinin modernləşdirilməsi", "cat": "Avadanlıq", "type": "Təmir", "dir": "metro", "budget": 9.7, "spent": 0.8, "plan": 10, "fact": 10, "start": "10.2026", "end": "12.2028", "owner": "Texniki xidmət departamenti", "contractor": "[Məsləhətçi şirkət]", "funding": [{"src": "Dövlət investisiya proqramı", "sum": 9.7}], "stages": [["Audit", 10, 100, true], ["Layihə", 20, 0, false], ["Quraşdırma", 70, 0, false]]}
  ];
  /* ümumi icra faizi həmişə mərhələlərdən hesablanır: Σ(çəki × tamamlanma) */
  PROJECTS.forEach(function (p) {
    p.fact = Math.round(p.stages.reduce(function (a, st) { return a + st[1] * st[2] / 100; }, 0));
  });
  var PHOTOS = {
    p1: [['İcrada', '09.12.2026', 'Stansiya zalı: üzlük', 'img/p1-sonra-k.jpg'], ['Tamamlanmış', '28.11.2026', 'Tunel: 2-ci hissə'], ['İcrada', '05.12.2026', 'Perron'], ['İlkin', '14.03.2024', 'Stansiya zalı: tikinti', 'img/p1-oncesi-k.jpg']],
    p2: [['İcrada', '10.12.2026', 'Dam örtüyü'], ['İcrada', '02.12.2026', 'Karkas'], ['Tamamlanmış', '15.10.2026', 'Fundament'], ['İlkin', '10.06.2025', 'Sahə']]
  };

  /* əvvəl və sonra: eyni nöqtədən iki şəkil (nümunə illüstrasiya, generators/draw_station.py) */
  var COMPARE = {
    p1: { cap: 'stansiya zalı', before: 'img/p1-oncesi.jpg', after: 'img/p1-sonra.jpg', d0: '14.03.2024', d1: '09.12.2026' }
  };

  /* ---------- vəzifə ailələri üzrə ssenarilər (nümunə) ---------- */
  /* Ailə 4 · texnik: iş sifarişləri. Bağlanan sifariş İdarə Heyətinin göstəricilərinə və bildirişi açan əməkdaşa çatır. */
  var WO_SEED = [
    { id: 'İS-3102', obj: 'Eskalator №3', place: '"28 May" stansiyası · 2-ci perron', what: '4-cü pillə yerindən çıxıb, hərəkət zamanı səs gəlir', prio: 'high', src: 'Leyla Hüseynovanın nasazlıq bildirişi · 11.12, 07:51', status: 'new', notify: 'leyla' },
    { id: 'İS-3101', obj: 'Vaqon V-1204', place: 'Bakmil deposu · 3-cü yol', what: 'Kondisioner sistemi: kompressor dəyişdirilməlidir', prio: 'mid', src: 'Depo təmir planı · 07.12', status: 'new', wagon: 'V-1204' },
    { id: 'İS-3099', obj: 'Vaqon V-2402', place: 'Bakmil deposu · təmir sexi', what: 'Planlı əsaslı təmir: əyləc sistemi mərhələsi', prio: 'mid', src: 'Planlı təmir qrafiki · 29.11', status: 'work' },
    { id: 'İS-3090', obj: 'Turniket №4', place: '"Nizami" stansiyası · vestibül 1', what: 'Kart oxuyucu işləmir', prio: 'low', src: 'Stansiya jurnalı · 10.12', status: 'done', result: 'Oxuyucu modulu dəyişdirildi, yoxlanıldı.', doneAt: '10.12, 16:40', photo: true }
  ];
  /* Ailə 6 · mühafizə: patrul nöqtələri */
  var PATROL = ['Vestibül 1 · giriş', 'Kassa zalı', 'Eskalator zalı', 'Perron 1', 'Perron 2', 'Texniki otaqların dəhlizi'];

  /* ---------- daxili köməkçilər ---------- */
  function B() {
    if (!DB.get('board')) DB.set('board', seedBoard());
    var b = DB.get('board');
    if (!b.archDone) {
      /* arxiv bir dəfə əlavə olunur: həm yeni, həm köhnə yaddaşa */
      DB.update('board', function (x) {
        var has = function (arr, id) { return arr.some(function (y) { return y.id === id; }); };
        ARCH_TASKS.forEach(function (t) { if (!has(x.tasks, t.id)) x.tasks.push(JSON.parse(JSON.stringify(t))); });
        x.alerts = x.alerts || [];
        x.alerts.forEach(function (al) { if (!al.date) al.date = '11.12'; });
        ARCH_ALERTS.forEach(function (al) { if (!has(x.alerts, al.id)) x.alerts.push(JSON.parse(JSON.stringify(al))); });
        ARCH_APPR.forEach(function (ap) { if (!has(x.approvals, ap.id)) x.approvals.push(JSON.parse(JSON.stringify(ap))); });
        x.archDone = true; return x;
      });
      b = DB.get('board');
    }
    return b;
  }
  function mutate(fn) { DB.update('board', function (b) { b = b || seedBoard(); fn(b); return b; }); }
  function fam(b) { if (!b.fam) b.fam = { wo: JSON.parse(JSON.stringify(WO_SEED)), proj: {}, photos: {}, patrol: {}, sent: {} }; return b.fam; }
  function F() { var b = B(); if (!b.fam) { mutate(fam); b = B(); } return b.fam; }
  /* layihə: mühəndisin yenilədiyi mərhələ faktı üstə yazılır, ümumi faiz yenidən hesablanır */
  function withUpd(p) {
    var u = (B().fam || {}).proj || {}, o = u[p.id];
    if (!o) return p;
    var q = {}; for (var k in p) q[k] = p[k];
    q.stages = p.stages.map(function (st, i) { var c = st.slice(); if (o[i] != null) c[2] = o[i]; return c; });
    q.fact = Math.round(q.stages.reduce(function (a, st) { return a + st[1] * st[2] / 100; }, 0));
    return q;
  }
  function today() { return '11.12'; }
  var ST = {
    new: ['Yeni', '#E8EEFB', '#2B4C9B'], work: ['İcradadır', '#FFF4E0', '#6B4600'], report: ['Hesabat göndərilib', '#E8EEFB', '#2B4C9B'],
    extend: ['Müddət uzadılması istənir', '#FFF4E0', '#6B4600'], late: ['Gecikir', '#FDECEB', '#9E1712'], done: ['İcra qəbul edildi', '#E3F4EA', '#0F5A2A'],
    back: ['Geri qaytarılıb', '#FDECEB', '#9E1712']
  };
  function chip(st) { var c = ST[st] || ST.new; return { label: c[0], style: 'flex:none;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:' + c[1] + ';color:' + c[2] }; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function mln(n) { return String(n.toFixed(1)).replace('.', ',') + ' mln ₼'; }

  var X = {
    DIRS: DIRS, KPI: KPI, METRO: METRO, BUS: BUS, TAXI: TAXI, FIN: FIN, PROJECTS: PROJECTS, PHOTOS: PHOTOS, COMPARE: COMPARE, PEOPLE: PEOPLE, PROTO_DRAFT: PROTO_DRAFT,
    fmt: fmt, mln: mln, chip: chip, taskStatus: ST,
    board: B,
    boardDir: function () { return B().dir || 'all'; },
    setBoardDir: function (d) { mutate(function (b) { b.dir = d; }); },
    /* siqnallar: tapşırıq və həll vəziyyəti ilə */
    signals: function (dir) {
      var b = B();
      return SIGNALS.filter(function (s) { return !dir || dir === 'all' || s.dir === dir || s.dir === 'all'; }).map(function (s) {
        var st = b.sig[s.id] || {}, t = st.task ? X.task(st.task) : null;
        var o = {}; for (var k in s) o[k] = s[k];
        o.task = t; o.fixed = !!st.fixed;
        if (o.fixed && s.fixed) { o.title = s.fixed.title; o.text = s.fixed.text; o.level = 'green'; }
        return o;
      });
    },
    signal: function (id) { return SIGNALS.filter(function (s) { return s.id === id; })[0]; },
    tasks: function (filter) { return B().tasks.filter(function (t) { return !filter || filter(t); }); },
    task: function (id) { return B().tasks.filter(function (t) { return t.id === id; })[0] || null; },
    /* paneldən tapşırıq vermək */
    giveTask: function (signalId, opts) {
      var s = X.signal(signalId), id;
      mutate(function (b) {
        b.seq += 1; id = 'T-0' + b.seq;
        b.tasks.unshift({ id: id, src: 'Paneldən · ' + (opts.by || 'İdarə Heyətinin sədri') + ' · ' + today(), text: opts.text || s.title, exec: opts.exec || s.exec,
          curator: s.curator, due: opts.due || '14.12.2026', status: 'new', signal: signalId });
        b.sig[signalId] = { task: id };
        b.log.unshift({ time: today() + ', ' + DB.hhmm(), text: id + ' verildi: ' + PEOPLE[opts.exec || s.exec] });
      });
      return id;
    },
    taskStart: function (id) { mutate(function (b) { b.tasks.forEach(function (t) { if (t.id === id && (t.status === 'new' || t.status === 'back')) t.status = 'work'; }); }); },
    taskReport: function (id, text, photo) {
      mutate(function (b) { b.tasks.forEach(function (t) { if (t.id === id) { t.status = 'report'; t.report = text; t.photo = !!photo; t.reportAt = today() + ', ' + DB.hhmm(); } }); });
    },
    taskExtend: function (id, to, why) { mutate(function (b) { b.tasks.forEach(function (t) { if (t.id === id) { t.status = 'extend'; t.extendTo = to; t.extendWhy = why; } }); }); },
    taskAccept: function (id) {
      mutate(function (b) {
        b.tasks.forEach(function (t) {
          if (t.id !== id) return;
          if (t.status === 'extend') { t.due = t.extendTo; t.status = 'work'; return; }
          t.status = 'done'; t.closedAt = today() + ', ' + DB.hhmm();
          if (t.signal) { b.sig[t.signal] = b.sig[t.signal] || {}; b.sig[t.signal].fixed = true; }
        });
      });
    },
    taskReturn: function (id, note) { mutate(function (b) { b.tasks.forEach(function (t) { if (t.id === id) { t.status = t.status === 'extend' ? 'work' : 'back'; t.returnNote = note || 'Hesabat yetərli deyil'; } }); }); },
    taskStats: function (src) {
      var all = X.tasks(function (t) { return !src || t.src.indexOf(src) === 0; });
      var done = all.filter(function (t) { return t.status === 'done'; }).length;
      var late = all.filter(function (t) { return t.status === 'late'; }).length;
      return { all: all.length, done: done, late: late, open: all.length - done, pct: all.length ? Math.round(done * 100 / all.length) : 0 };
    },
    /* protokol: AI çıxarışı → tapşırıqlar */
    protoDraft: function () { return PROTO_DRAFT; },
    protoCommit: function (items) {
      mutate(function (b) {
        b.protoSeq = 16;
        items.forEach(function (it) {
          b.seq += 1;
          b.tasks.unshift({ id: 'T-0' + b.seq, src: PROTO_DRAFT.title, text: it.text, exec: it.exec, curator: it.curator, due: it.due, status: 'new' });
        });
        b.protoDone = true;
        b.log.unshift({ time: today() + ', ' + DB.hhmm(), text: PROTO_DRAFT.title + ': ' + items.length + ' tapşırıq göndərildi' });
      });
    },
    protoDone: function () { return !!B().protoDone; },
    /* təsdiqlər */
    approvals: function () { return B().approvals; },
    approve: function (id, ok, note) {
      mutate(function (b) { b.approvals.forEach(function (a) { if (a.id === id) { a.state = ok ? 'ok' : 'no'; a.note = note || ''; a.at = today() + ', ' + DB.hhmm(); } }); });
    },
    project: function (id) { var p = PROJECTS.filter(function (p) { return p.id === id; })[0]; return p ? withUpd(p) : p; },
    projects: function (dir) { return PROJECTS.filter(function (p) { return !dir || dir === 'all' || p.dir === dir || p.dir === 'all'; }).map(withUpd); },
    photos: function (id) { return ((F().photos || {})[id] || []).concat(PHOTOS[id] || []); },
    /* ailə 5 · mühəndis */
    stageSet: function (pid, idx, val) { mutate(function (b) { var f = fam(b); f.proj[pid] = f.proj[pid] || {}; f.proj[pid][idx] = Math.max(0, Math.min(100, val)); }); },
    photoAdd: function (pid, stage, cap) { mutate(function (b) { var f = fam(b); f.photos[pid] = f.photos[pid] || []; f.photos[pid].unshift(['İcrada', today() + '.2026', cap + ' · ' + stage + ' · Nicat Abışov', 'img/p1-sonra-k.jpg', true]); }); },
    stageSend: function (pid, idx) { mutate(function (b) { var f = fam(b); f.sent[pid + ':' + idx] = DB.hhmm(); }); },
    stageSent: function (pid, idx) { return (F().sent || {})[pid + ':' + idx] || null; },
    /* ailə 4 · texnik */
    workOrders: function () { return F().wo; },
    woStart: function (id) { mutate(function (b) { fam(b).wo.forEach(function (w) { if (w.id === id && w.status === 'new') { w.status = 'work'; w.startAt = DB.hhmm(); } }); }); },
    woClose: function (id, result, photo) {
      var n = null;
      mutate(function (b) { fam(b).wo.forEach(function (w) { if (w.id === id) { w.status = 'done'; w.result = result; w.photo = !!photo; w.doneAt = today().slice(0, 5) + ', ' + DB.hhmm(); n = w; } }); });
      if (n && n.notify) DB.notify(n.notify, n.obj + ' təmir olundu', 'Elşən Rüstəmov (texnik): ' + result, 'Stansiya_Nasazliq.dc.html');
    },
    /* İdarə Heyətinin göstəriciləri texnikin bağladığı sifarişi görür */
    metroRepair: function () { var done = F().wo.filter(function (w) { return w.status === 'done' && w.wagon; }).map(function (w) { return w.wagon; });
      return METRO.repair.filter(function (r) { return done.indexOf(r.no) < 0; }); },
    metroWagons: function () { var d = METRO.repair.length - X.metroRepair().length, W = {}; for (var k in METRO.wagons) W[k] = METRO.wagons[k];
      W.repair -= d; W.line += d; W.unplanned -= Math.min(d, W.unplanned); return W; },
    /* ailə 6 · mühafizə */
    PATROL: PATROL,
    patrol: function () { return F().patrol; },
    patrolCheck: function (i) { mutate(function (b) { fam(b).patrol[i] = DB.hhmm(); }); },
    /* sürücü, maşinist və növbəli işlər: təhvil-təslim, dispetçer mesajları, qrafik sorğuları (açar-dəyər) */
    famGet: function (k) { var e = (B().fam || {}).ext || {}; return e[k] == null ? null : e[k]; },
    famSet: function (k, v) { mutate(function (b) { var f = fam(b); if (!f.ext) f.ext = {}; f.ext[k] = v; }); },
    boardLog: function () { return B().log; },
    alerts: function () { var b = B(); if (!b.alerts) { mutate(function (x) { var d = seedBoard(); x.alerts = d.alerts; x.alertSeq = d.alertSeq; }); b = B(); } return b.alerts; },
    alertAdd: function (a) {
      var id;
      mutate(function (b) { b.alertSeq = (b.alertSeq || 903) + 1; id = 'TB-' + b.alertSeq;
        b.alerts.unshift({ id: id, date: '11.12', dir: a.dir, level: a.level || 'amber', place: a.place, title: a.title, owner: a.owner, status: 'new', steps: [{ who: a.who || 'Dispetçer', at: DB.hhmm(), text: a.text }] }); });
      return id;
    },
    /* keep: İdarə Heyətinin göstərişi statusu dəyişmir, tədbiri məsul xidmət yazır */
    alertStep: function (id, who, text, close, keep) {
      mutate(function (b) { b.alerts.forEach(function (a) { if (a.id === id) { a.steps.push({ who: who, at: DB.hhmm(), text: text }); a.status = close ? 'done' : keep ? a.status : 'work'; } }); });
    },
    currentProject: function () { return B().proj || 'p1'; },
    setProject: function (id) { mutate(function (b) { b.proj = id; }); }
  };
  for (var k in X) DB[k] = X[k];
  /* kurator daxil olanda panel öz sahəsi ilə açılır */
  var login0 = DB.login;
  DB.login = function (t, p) { var r = login0(t, p); if (r) X.setBoardDir(r.dir || 'all'); return r; };
  B();
})();
