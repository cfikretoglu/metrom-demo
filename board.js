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
      alertSeq: 903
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
      stages: [['Texniki tapşırıq və tender', 10, 100, true], ['Pilot: 50 avtobus', 20, 100, true], ['Park №3 və №4: quraşdırma', 30, 40, false, 50], ['Qalan parklar', 30, 0, false], ['Mərkəzi monitorinq və [kamera sistemi] inteqrasiyası', 10, 0, false]] }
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

  /* ---------- daxili köməkçilər ---------- */
  function B() {
    if (!DB.get('board')) DB.set('board', seedBoard());
    return DB.get('board');
  }
  function mutate(fn) { DB.update('board', function (b) { b = b || seedBoard(); fn(b); return b; }); }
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
    project: function (id) { return PROJECTS.filter(function (p) { return p.id === id; })[0]; },
    projects: function (dir) { return PROJECTS.filter(function (p) { return !dir || dir === 'all' || p.dir === dir || p.dir === 'all'; }); },
    boardLog: function () { return B().log; },
    alerts: function () { var b = B(); if (!b.alerts) { mutate(function (x) { var d = seedBoard(); x.alerts = d.alerts; x.alertSeq = d.alertSeq; }); b = B(); } return b.alerts; },
    alertAdd: function (a) {
      var id;
      mutate(function (b) { b.alertSeq = (b.alertSeq || 903) + 1; id = 'TB-' + b.alertSeq;
        b.alerts.unshift({ id: id, dir: a.dir, level: a.level || 'amber', place: a.place, title: a.title, owner: a.owner, status: 'new', steps: [{ who: 'Dispetçer', at: DB.hhmm(), text: a.text }] }); });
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
