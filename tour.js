/* MetroM bələdçisi (15.12.2026): CEO linki tək açır, bələdçi 5 qısa hekayə ilə aparır.
   Link: .../metrom-demo/?beledci  (adi link dəyişmir)
   Hər addım: kimin gözü ilə (as), ekran (s; telefonda m), işıqlanan element (el), mətn (x),
   act: 'click' olduqda CEO özü klikləyir, nəticə görünəndən sonra bələdçi özü irəliləyir.
   Hər fəsil təmiz demo vəziyyətindən başlayır (MetroDB.reset). İzləmə yoxdur: heç nə serverə getmir.
   Testi: /tmp/tourtest.py (hər addımın elementi telefonda və kompüterdə tapılır). */
(function () {
  'use strict';
  var KEY = 'metrom-tour';
  var CH = [
    { t: 'Sədrin səhəri', d: 'Siqnal → tapşırıq → icra → siqnal yaşıl' },
    { t: 'Elan stansiyaya çatır', d: 'HR yazır, növbətçi oxuyur, HR kimin oxuduğunu görür' },
    { t: 'Sürücünün iş günü', d: 'Növbə, avtobusun qəbulu, dispetçer, ehtiyat sürücü, KPI' },
    { t: 'Təhlükəsizlik dövrəsi', d: 'Dispetçer bildirir, İdarə Heyəti eyni anda görür' },
    { t: 'İçəridən kadr', d: 'Vakansiya əvvəl öz işçilərinə təklif olunur' }
  ];
  var S = [
    /* 1 · Sədrin səhəri */
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'button', txt: 'Tapşırıq ver', in: 'Marşrut 12', card: 1 },
      x: 'Bu, İdarə Heyəti sədrinin səhər ekranıdır. Burada yalnız plandan kənara çıxanlar görünür: hər siqnalda səbəb və kurator yazılıb.' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'button', txt: 'Tapşırıq ver', in: 'Marşrut 12' }, act: 'click',
      x: 'Siqnaldan birbaşa tapşırıq verin. İcraçı və mətn siqnaldan özü doldurulur.', h: '"Tapşırıq ver" düyməsini basın' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'button', txt: '3 gün' }, act: 'click',
      x: 'Son tarixi seçin.', h: '"3 gün" düyməsini basın' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: 'button', txt: 'Göndər' }, act: 'click',
      x: 'Tapşırıq icraçıya gedir.', h: '"Göndər" düyməsini basın' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'T-038', card: 1 },
      x: 'Tapşırıq nömrə aldı və siqnalın üstündə görünür. İndi icraçının, Park №4 direktorunun telefonuna keçirik.' },
    { c: 0, as: 'depo', s: 'Tapsiriqlarim', pre: { tab: 'Mənə verilən' }, el: { q: 'button', txt: 'Qəbul et, icraya başla', in: 'T-038' }, act: 'click',
      x: 'Direktorun telefonu. Tapşırıq ona dərhal düşüb: kimdən, nə vaxta qədər.', h: '\"Qəbul et, icraya başla\" düyməsini basın' },
    { c: 0, as: 'depo', s: 'Tapsiriqlarim', pre: { tab: 'Mənə verilən' }, el: { q: 'button', txt: 'Hesabat göndər', in: 'T-038' }, act: 'click',
      x: 'İş görüləndən sonra direktor hesabat yazır.', h: '\"Hesabat göndər\" düyməsini basın' },
    { c: 0, as: 'depo', s: 'Tapsiriqlarim', el: { q: 'button', txt: 'Foto əlavə et' }, act: 'click',
      x: 'Hesabata sahədən foto əlavə olunur, yer və vaxtla birlikdə.', h: '\"Foto əlavə et\" düyməsini basın' },
    { c: 0, as: 'depo', s: 'Tapsiriqlarim', el: { q: 'button', txt: 'Göndər', in: 'Foto' }, act: 'click',
      x: 'Hesabat sədrə gedir.', h: '\"Göndər\" düyməsini basın' },
    { c: 0, as: 'ih', s: 'Tapsiriqlarim', pre: { tab: 'Nəzarətimdə' }, el: { q: 'button', txt: 'İcranı qəbul et', in: 'T-038' }, act: 'click',
      x: 'Sədr hesabatı və fotonu görür. Qane edirsə, icranı qəbul edir, etmirsə geri qaytarır.', h: '\"İcranı qəbul et\" düyməsini basın' },
    { c: 0, as: 'ih', s: 'Main', m: 'IH_Telefon', el: { q: '*', txt: 'Yaxşılaşıb', card: 1 },
      x: 'Dövrə bağlandı: siqnal yaşıla döndü. Siqnaldan icraya qədər hər addım bir sistemdə qalır, heç nə telefon zəngində itmir.' },
    /* 2 · Elan stansiyaya çatır */
    { c: 1, as: 'hr', s: 'Admin_Elan', el: { q: 'textarea', card: 1 },
      x: 'HR elanı bir dəfə yazır və kimə gedəcəyini seçir: xətlər, depolar, parklar. Bu gün belə elanlar messencer qruplarında itir.' },
    { c: 1, as: 'hr', s: 'Admin_Elan', el: { q: 'button', txt: 'Göndər' }, act: 'click',
      x: 'Elan seçilən bütün işçilərin telefonuna eyni anda düşür.', h: '"Göndər" düyməsini basın' },
    { c: 1, as: 'isci', s: 'Ana_Isci', el: { q: 'a', txt: 'Tanış olmalı' }, act: 'click',
      x: 'Stansiya növbətçisi Leylanın telefonu. Məcburi elan ana ekranda durur, son tarixi ilə.', h: 'Elanı açın' },
    { c: 1, as: 'isci', s: 'Stansiya_Brifinq', el: { q: 'button', txt: '23:30' }, act: 'click',
      x: 'Oxuduqdan sonra 2 qısa sual: elanın başa düşüldüyünü yoxlayır.', h: 'Düzgün cavab: "23:30"' },
    { c: 1, as: 'isci', s: 'Stansiya_Brifinq', el: { q: 'button', txt: 'Sərnişinə elan etmək' }, act: 'click',
      x: 'İkinci sual.', h: 'Düzgün cavab: "Sərnişinə elan etmək..."' },
    { c: 1, as: 'isci', s: 'Stansiya_Brifinq', el: { q: 'button', txt: 'Tanış oldum' }, act: 'click',
      x: 'Leyla tanış olduğunu təsdiqləyir.', h: '\"Tanış oldum\" düyməsini basın' },
    { c: 1, as: 'hr', s: 'Admin_Elan', el: { q: '*', txt: 'Canlı statistika', card: 1 },
      x: 'HR canlı görür: kim oxudu, kim testdən keçdi, kim hələ açmayıb. Oxumayana xatırlatma özü gedir.' },
    { c: 1, as: 'isci', s: 'Ana_Isci', el: { q: '[data-block="Mənim işim"]' },
      x: 'Leylanın gündəlik işi də burada: növbə jurnalı, brifinq, nasazlıq bildirişi, sərnişinə yardım. Hər peşə öz işini görür.' },
    /* 3 · Sürücünün iş günü */
    { c: 2, as: 'surucu', s: 'Surucu', el: { q: '*', txt: 'Bu günkü növbə', card: 1 },
      x: 'Avtobus sürücüsünün telefonu. Günü bir kartdadır: növbə, marşrut, avtobus və addımlar: tibbi yoxlama, qəbul, xətt, təhvil.' },
    { c: 2, as: 'surucu', s: 'Surucu', el: { q: 'a', txt: 'Avtobusu qəbul et' }, act: 'click',
      x: 'Növbə avtobusun qəbulu ilə başlayır.', h: '\"Avtobusu qəbul et\" düyməsini basın' },
    { c: 2, as: 'surucu', s: 'Surucu_Tehvil', el: { q: 'button', txt: 'Yoxladım, avtobusu qəbul edirəm' }, act: 'click',
      x: 'Qəbul aktı: əvvəlki sürücünün qeydi, vəziyyət, yanacaq. "Nasaz" seçilsə, təmir sexinə bildiriş özü gedir.', h: 'Aktı təsdiqləyin' },
    { c: 2, as: 'surucu', s: 'Surucu_Dispetcer', el: { q: 'button', txt: 'Oxudum' }, act: 'click',
      x: 'Dispetçerin mesajı. Sürücü "Oxudum" seçir, dispetçer bunu görür. Avtobus hərəkətdə olanda yazmaq bağlıdır.', h: '\"Oxudum\" düyməsini basın' },
    { c: 2, as: 'surucu', s: 'Surucu_Qrafik', el: { q: 'button', txt: 'Xəstəyəm' }, act: 'click',
      x: 'Ay qrafiki. Sürücü işə çıxa bilmirsə, zəng etmir, buradan bildirir.', h: '"Xəstəyəm" seçin' },
    { c: 2, as: 'parkdisp', s: 'Park_Dispetcer', ss: { pdTab: 'bus' }, el: { q: '[aria-label="Kamil Nəsirov: təyin et"]' }, act: 'click',
      x: 'Park dispetçeri bildirişi dərhal görür. Sistem qaydanı yoxlayır: 12 saat istirahəti olmayan sürücü seçilə bilməz.', h: 'Kamil Nəsirovu təyin edin' },
    { c: 2, as: 'surucu', s: 'Surucu_Qrafik', el: { q: 'span', txt: 'Ehtiyat sürücü təyin olundu' },
      x: 'Sürücü nəticəni öz telefonunda görür. Avtobus xəttə çıxır.' },
    { c: 2, as: 'surucu', s: 'Surucu_KPI', el: { q: '*', txt: 'Aylıq mükafat', card: 1 },
      x: 'KPI: 6 göstərici, hədəf və mükafata təsiri. Zəif göstəricidə qısa təlim təklif olunur.' },
    { c: 2, as: 'surucu', s: 'Sexsi', el: { q: '[data-block="Ümumi"]' },
      x: 'Ümumi xidmətlər hər əməkdaş üçün eynidir: əmək haqqı, məzuniyyət, növbə qrafiki, arayış, müraciətlər.' },
    { c: 2, as: 'surucu', s: 'Surucu_Maas', el: { q: '*', txt: 'Kartınıza köçürülən', card: 1 },
      x: 'Əmək haqqının açıqlaması: hər əlavə və çıxılan məbləğ ayrıca sətirdə, səbəbi ilə. Sual yaranmır, HR-a növbə yaranmır.' },
    /* 4 · Təhlükəsizlik dövrəsi */
    { c: 3, as: 'dispetcer', s: 'Dispetcer', el: { q: '*', txt: 'Aktiv bildirişlər', card: 1 },
      x: 'Mərkəzi dispetçerin ana ekranı: aktiv hadisələr və cavab gözləyənlər bir yerdə.' },
    { c: 3, as: 'dispetcer', s: 'Dispetcer', el: { q: 'nav[data-rnav] button' }, act: 'click',
      x: 'Yeni hadisə aşağıdakı "+" düyməsi ilə açılır.', h: '"+" düyməsinə basın' },
    { c: 3, as: 'dispetcer', s: 'Tehlukesizlik', el: { q: '[data-sheet] button', txt: 'Göndər' }, act: 'click',
      fill: [['[data-sheet] input[placeholder^="Yer"]', 'Qırmızı xətt · "Nizami" stansiyası'], ['[data-sheet] input[placeholder^="Qısa"]', 'Eskalator №2 dayandı'], ['[data-sheet] textarea', 'Sərnişinlər pilləkənə yönləndirilir, sahə bağlanıb.']],
      x: 'Səviyyə, yer, qısa məzmun və məsul xidmət. Nümunə doldurulub.', h: '\"Göndər\" düyməsini basın' },
    { c: 3, as: 'ih', s: 'IH_Tehlukesizlik', m: 'IH_TelTehlukesizlik', el: { q: '*', txt: 'Eskalator №2 dayandı', card: 1 },
      x: 'Eyni anda İdarə Heyətinin ekranında. Məsul cavab yazmayıbsa, bu da görünür; sədr göstəriş yaza bilər.' },
    /* 5 · İçəridən kadr */
    { c: 4, as: 'hr', s: 'HR_Vakansiya', el: { q: 'input[aria-label="Leyla Hüseynovanı seç"]', card: 1 },
      x: 'Yeni vakansiya açılanda sistem əvvəl öz işçilərinə baxır: bacarıq, təlim, sertifikat üzrə uyğunluq faizi.' },
    { c: 4, as: 'hr', s: 'HR_Vakansiya', el: { q: 'button', txt: 'dəvət göndər' }, act: 'click',
      x: 'HR uyğun işçilərə dəvət göndərir.', h: 'Dəvət göndərin' },
    { c: 4, as: 'isci', s: 'Isci_Vakansiya', el: { q: 'button', txt: 'Müraciət et' }, act: 'click',
      x: 'Leyla təklifi telefonda görür, niyə ona uyğun olduğu yazılıb. CV profildən özü gedir.', h: '\"Müraciət et\" düyməsini basın' },
    { c: 4, as: 'hr', s: 'HR_Vakansiya', el: { q: '*', txt: 'Müraciət etdi', card: 1 },
      x: 'HR müraciəti dərhal görür. Yaxşı kadr aşağı strukturda itmir, kənardan axtarmaq lazım olmur.' },
    { c: 4, as: 'isci', s: 'Isci_Karyera', el: { q: '*', txt: 'Növbə rəisi', card: 1 },
      x: 'Hər işçinin karyera yolu: növbəti vəzifə üçün hansı təlim qalıb. İşçi yolunu özü görür.' }
  ];
  var FIRST = CH.map(function (c, k) { for (var i = 0; i < S.length; i++) if (S[i].c === k) return i; return 0; });

  /* ---------- yaddaş ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var urlOn = /[?&](beledci|bələdçi|b%C9%99l%C9%99d%C3%A7i|tur)\b/i.test(location.search);
  var st = load() || { on: false, i: 0, done: [], seen: false };
  if (!urlOn && !st.seen) return;            /* adi linkdə bələdçi heç görünmür */
  var A = function () { return window.MetroApp; };
  var D = function () { return window.MetroDB; };
  var phone = function () { return A() && A().isPhone(); };

  /* ---------- görünüş ---------- */
  var css = document.createElement('style');
  css.textContent = [
    'html.tour-on #demonav{display:none!important}',
    'html.tour-on .wbar{display:none!important}',
    '.tr-dim{position:fixed;z-index:9000;background:rgba(15,24,48,.55);transition:all .2s}',
    '.tr-dim.pass{pointer-events:none}',
    '.tr-ring{position:fixed;z-index:9001;border:2px solid #FFFFFF;border-radius:12px;box-shadow:0 0 0 4px rgba(43,76,155,.85);pointer-events:none;transition:all .2s}',
    '.tr-card{position:fixed;z-index:9002;background:#FFFFFF;color:#1C2740;border-radius:20px;padding:16px 18px;font:500 14px/1.5 VisbyCF,Inter,system-ui,sans-serif;box-shadow:0 12px 40px rgba(15,24,48,.28);display:flex;flex-direction:column;gap:10px;box-sizing:border-box}',
    '.tr-card .k{font-size:12px;color:#5B6475;display:flex;justify-content:space-between;gap:8px}',
    '.tr-card strong{font-size:16px;font-weight:600}',
    '.tr-card .h{font-size:13px;font-weight:600;color:#2B4C9B}',
    '.tr-bar{height:4px;border-radius:2px;background:#E6E8EC;overflow:hidden}.tr-bar i{display:block;height:100%;background:#1C2740;border-radius:2px}',
    '.tr-row{display:flex;gap:8px;align-items:center}',
    '.tr-b{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #C9CFDA;background:#FFFFFF;color:#1C2740;font:600 14px VisbyCF,Inter,sans-serif;cursor:pointer}',
    '.tr-b.p{background:#1C2740;border-color:#1C2740;color:#FFFFFF;flex:1}',
    '.tr-b:disabled{opacity:.4;cursor:default}',
    '.tr-l{border:none;background:none;padding:6px 0;font:600 13px VisbyCF,Inter,sans-serif;color:#5B6475;cursor:pointer}',
    '.tr-full{position:fixed;inset:0;z-index:9100;background:#1C2740;color:#FFFFFF;overflow-y:auto;font:500 15px/1.55 VisbyCF,Inter,system-ui,sans-serif}',
    '.tr-in{max-width:520px;margin:0 auto;padding:40px 22px 32px;display:flex;flex-direction:column;gap:16px;box-sizing:border-box;min-height:100%}',
    '.tr-full h1{font-size:28px;font-weight:600;margin:0;line-height:1.2}',
    '.tr-full .sub{color:#C9CFDA;font-size:14px}',
    '.tr-logo{width:44px;height:44px;border-radius:12px;background:#D7261E;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:600}',
    '.tr-list{display:flex;flex-direction:column;border-top:1px solid #3A4B78}',
    '.tr-it{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #3A4B78;align-items:flex-start;background:none;border-left:0;border-right:0;border-top:0;color:inherit;text-align:left;font:inherit;cursor:default;width:100%}',
    'button.tr-it{cursor:pointer}',
    '.tr-it .n{flex:none;width:26px;height:26px;border-radius:50%;border:1px solid #6B7AA0;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600}',
    '.tr-it .n.ok{background:#FFFFFF;color:#1C2740;border-color:#FFFFFF}',
    '.tr-it b{font-weight:600;display:block}.tr-it span{color:#C9CFDA;font-size:13px}',
    '.tr-go{min-height:52px;border-radius:14px;border:none;background:#FFFFFF;color:#1C2740;font:600 16px VisbyCF,Inter,sans-serif;cursor:pointer}',
    '.tr-go2{min-height:48px;border-radius:14px;border:1px solid #6B7AA0;background:transparent;color:#FFFFFF;font:600 15px VisbyCF,Inter,sans-serif;cursor:pointer}',
    '.tr-foot{color:#9AA6C4;font-size:12px;margin-top:auto}',
    '.tr-pill{position:fixed;z-index:8999;left:12px;bottom:12px;min-height:40px;padding:0 14px;border-radius:20px;border:none;background:#1C2740;color:#FFFFFF;font:600 13px VisbyCF,Inter,sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(15,24,48,.3)}',
    'body.is-phone .tr-pill{bottom:84px}'
  ].join('\n');
  document.head.appendChild(css);
  function E(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  /* telefonda "toxunun", kompüterdə "klikləyin" */
  function verb(t) { var ph = phone(); return String(t).replace(/düyməsin[iə] basın/g, ph ? 'düyməsinə toxunun' : 'düyməsini klikləyin').replace(/düyməni basın/g, ph ? 'düyməyə toxunun' : 'düyməni klikləyin'); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var layer = E('div'); layer.id = 'tour'; document.body.appendChild(layer);

  /* ---------- element axtarışı ---------- */
  function root() { return document.getElementById('box') || document.body; }
  function txtOf(e) { return (e.innerText || e.textContent || '').replace(/\s+/g, ' '); }
  function find(sp) {
    if (!sp) return null;
    var c = Array.prototype.slice.call(root().querySelectorAll(sp.q || 'button, a'));
    if (sp.txt) c = c.filter(function (e) { return txtOf(e).indexOf(sp.txt) >= 0; });
    if (sp.q === '*') c = c.filter(function (e) { return !Array.prototype.some.call(e.children, function (k) { return txtOf(k).indexOf(sp.txt) >= 0; }); });
    if (sp.in) c = c.filter(function (e) {
      /* ən yaxın kart: içində sp.in mətni və bu düymədən yalnız biri olan valideyn */
      for (var p = e.parentElement, k = 0; p && k < 9; p = p.parentElement, k++) {
        var same = Array.prototype.filter.call(p.querySelectorAll(sp.q || 'button, a'), function (x) { return !sp.txt || txtOf(x).indexOf(sp.txt) >= 0; }).length;
        if (same > 1) return false;
        if (txtOf(p).indexOf(sp.in) >= 0) return true;
      }
      return false;
    });
    c = c.filter(function (e) { return e.getClientRects().length > 0; });
    var el = c[0] || null;
    if (el && sp.card) el = cardOf(el);
    return el;
  }
  function cardOf(el) {
    for (var p = el.parentElement, k = 0; p && p !== root() && k < 8; p = p.parentElement, k++) {
      var cs = getComputedStyle(p), r = parseFloat(cs.borderTopLeftRadius) || 0, bg = cs.backgroundColor;
      if (r >= 12 && bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && p.offsetWidth < root().offsetWidth * 0.98 + 40) return p;
    }
    return el;
  }

  /* ---------- bələdçi ---------- */
  var cur = -1, timer = null, target = null, advancing = false, pill = null;
  function personaOf(key) { var C = D() && D().catalog ? D().catalog(phone()) : []; var x = C.filter(function (y) { return y.key === key; })[0]; return x ? (x.r || null) : key; }
  function setPersona(key) {
    if (!A() || !D()) return;
    A().demoSet(key);
    var r = personaOf(key);
    if (D().setDemoAs) D().setDemoAs(r);
    var ro = D().ROLES.filter(function (y) { return y.id === r; })[0];
    if (D().setBoardDir && ro && ro.fam === 0) D().setBoardDir('all');
  }
  function screenOf(s) { return (phone() && s.m) ? s.m : s.s; }
  function clearUI() { layer.innerHTML = ''; target = null; }
  function stop(keepPill) {
    if (timer) { clearInterval(timer); timer = null; }
    clearUI(); document.documentElement.classList.remove('tour-on');
    st.on = false; save(st);
    if (keepPill !== false) showPill();
  }
  function showPill() {
    if (pill) pill.remove();
    pill = E('button', 'tr-pill', 'Bələdçi');
    pill.type = 'button'; pill.setAttribute('aria-label', 'Bələdçini aç');
    pill.onclick = function () { pill.remove(); pill = null; welcome(true); };
    document.body.appendChild(pill);
  }
  function startChapter(k) { if (D() && D().reset) D().reset(); enter(FIRST[k]); }
  function enter(i) {
    if (pill) { pill.remove(); pill = null; }
    if (i >= S.length) { finale(); return; }
    var s = S[i], prev = S[cur];
    if (i === FIRST[s.c] && (!prev || prev.c !== s.c) && cur !== -2 && i > cur && cur >= 0 && D() && D().reset) D().reset();
    cur = i; st.on = true; st.i = i; st.seen = true; save(st);
    advancing = false;
    document.documentElement.classList.add('tour-on');
    var who = (prev && prev.as) || null, chg = !!(s.as && s.as !== who);
    if (s.as) setPersona(s.as);
    if (s.ss) try { Object.keys(s.ss).forEach(function (k) { sessionStorage.setItem(k, s.ss[k]); }); } catch (e) {}
    var scr = screenOf(s);
    if (A().current() !== scr) A().go(scr); else if (chg) A().show();  /* eyni ekranda vəziyyəti (açıq forma) saxla */
    clearUI();
    var tries = 0;
    var t0 = setInterval(function () {
      tries++;
      if (s.pre && s.pre.tab && tries === 2) { var tb = find({ q: 'button', txt: s.pre.tab }); if (tb && tb.getAttribute('aria-pressed') !== 'true') tb.click(); }
      if (s.fill && tries === 3) s.fill.forEach(function (f) { var e = root().querySelector(f[0]); if (e && !e.value) { var pr = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(pr, 'value').set.call(e, f[1]); e.dispatchEvent(new Event('input', { bubbles: true })); } });
      var el = s.el ? find(s.el) : null;
      if ((el && tries >= 3) || tries > 16) {
        clearInterval(t0);
        if (cur !== i) return;
        target = el;
        if (el) try { el.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch (e) { el.scrollIntoView(); }
        draw();
      }
    }, 200);
  }
  function next() { if (cur < S.length - 1) enter(cur + 1); else finale(); }
  function prevStep() { if (cur > 0) enter(cur - 1); }
  function draw() {
    var s = S[cur]; if (!s) return;
    layer.innerHTML = '';
    var dims = [0, 1, 2, 3].map(function () { var d = E('div', 'tr-dim' + (s.act ? '' : ' pass')); layer.appendChild(d); return d; });
    var ring = E('div', 'tr-ring'); layer.appendChild(ring);
    var inCh = S.filter(function (x) { return x.c === s.c; }), pos = inCh.indexOf(s) + 1;
    var wideP = document.body.classList.contains('is-wide-phone');  /* telefonda kompüter ekranı: kiçik düymə yerinə bütün ekran */
    var done = s.act && !target;
    var card = E('div', 'tr-card');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Bələdçi');
    card.innerHTML = '<div class="k"><span>' + (s.c + 1) + ' / ' + CH.length + ' · ' + esc(CH[s.c].t) + '</span><span>addım ' + pos + ' / ' + inCh.length + '</span></div>' +
      '<div class="tr-bar"><i style="width:' + Math.round(pos / inCh.length * 100) + '%"></i></div>' +
      '<div>' + esc(s.x) + '</div>' +
      (s.act ? '<div class="h">' + (done ? 'Bu addım artıq edilib, davam edin.' : wideP ? 'Bu ekran kompüter üçündür. "Davam et" seçin, addım özü icra olunacaq.' : esc(verb(s.h || 'İşıqlanan düyməni basın')) + ' və ya "Davam et" seçin') + '</div>' : '') +
      '<div class="tr-row"><button type="button" class="tr-b" data-a="back"' + (cur === 0 ? ' disabled' : '') + '>‹</button>' +
      '<button type="button" class="tr-b p" data-a="next">' + (s.act && !done ? 'Davam et ›' : (pos === inCh.length ? (s.c === CH.length - 1 ? 'Sona keç ›' : 'Növbəti hekayə ›') : 'Növbəti ›')) + '</button></div>' +
      '<div class="tr-row" style="justify-content:space-between"><button type="button" class="tr-l" data-a="menu">Hekayələr</button><button type="button" class="tr-l" data-a="close">Bələdçini bağla</button></div>';
    card.onclick = function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'back') prevStep();
      else if (a === 'next') { if (s.act && target && document.contains(target)) { var t = find(s.el) || target; t.click(); } else next(); }
      else if (a === 'menu') welcome(true);
      else if (a === 'close') stop();
    };
    layer.appendChild(card);
    function place() {
      var vw = window.innerWidth, vh = window.innerHeight, r = null;
      if (wideP && document.getElementById('box')) r = document.getElementById('box').getBoundingClientRect();
      else if (target && document.contains(target)) r = target.getBoundingClientRect();
      else if (s.el) { var t2 = find(s.el); if (t2) { target = t2; r = t2.getBoundingClientRect(); } }
      var pad = 6;
      if (r && r.width) {
        var L = Math.max(0, r.left - pad), T = Math.max(0, r.top - pad), R = Math.min(vw, r.right + pad), B = Math.min(vh, r.bottom + pad);
        dims[0].style.cssText = 'left:0;top:0;width:100%;height:' + T + 'px';
        dims[1].style.cssText = 'left:0;top:' + B + 'px;width:100%;height:' + Math.max(0, vh - B) + 'px';
        dims[2].style.cssText = 'left:0;top:' + T + 'px;width:' + L + 'px;height:' + (B - T) + 'px';
        dims[3].style.cssText = 'left:' + R + 'px;top:' + T + 'px;width:' + Math.max(0, vw - R) + 'px;height:' + (B - T) + 'px';
        ring.style.cssText = 'display:block;left:' + L + 'px;top:' + T + 'px;width:' + (R - L) + 'px;height:' + (B - T) + 'px';
      } else {
        dims[0].style.cssText = 'left:0;top:0;width:100%;height:100%';
        [1, 2, 3].forEach(function (k) { dims[k].style.cssText = 'display:none'; });
        ring.style.cssText = 'display:none';
      }
      var ph = vw < 600, ch = card.offsetHeight || 200;
      if (ph) {
        var low = !r || r.bottom < vh - ch - 20;
        card.style.cssText = 'left:8px;right:8px;' + (low ? 'bottom:8px' : 'top:8px');
      } else {
        var w = 380, spots = [[vw - w - 24, vh - ch - 24], [24, vh - ch - 24], [vw - w - 24, 24], [24, 24]], pick = spots[0];
        if (r) for (var k = 0; k < spots.length; k++) { var x = spots[k][0], y = spots[k][1]; if (x > r.right || x + w < r.left || y > r.bottom || y + ch < r.top) { pick = spots[k]; break; } }
        card.style.cssText = 'width:' + w + 'px;left:' + pick[0] + 'px;top:' + pick[1] + 'px';
      }
    }
    place();
    if (timer) clearInterval(timer);
    timer = setInterval(place, 250);
  }
  /* CEO işıqlanan elementi özü basanda: nəticə görünsün, sonra irəli */
  document.addEventListener('click', function (e) {
    var s = S[cur]; if (!st.on || !s || !s.act || advancing) return;
    var el = find(s.el) || target;
    if (el && (el === e.target || el.contains(e.target))) { advancing = true; setTimeout(next, 900); }
  }, true);
  window.addEventListener('keydown', function (e) {
    if (!st.on) return;
    if (e.key === 'Escape') stop();
  });

  /* ---------- giriş və son ekran ---------- */
  function welcome(fromTour) {
    if (timer) { clearInterval(timer); timer = null; }
    clearUI(); document.documentElement.classList.add('tour-on');
    var full = E('div', 'tr-full'), inn = E('div', 'tr-in');
    var items = CH.map(function (c, k) {
      var ok = (st.done || []).indexOf(k) >= 0;
      return '<button type="button" class="tr-it" data-ch="' + k + '"><span class="n' + (ok ? ' ok' : '') + '">' + (ok ? '✓' : (k + 1)) + '</span><span><b>' + esc(c.t) + '</b><span>' + esc(c.d) + '</span></span></button>';
    }).join('');
    inn.innerHTML = '<div class="tr-logo" aria-hidden="true">M</div>' +
      '<div><h1>MetroM</h1><div class="sub">Bakı Metropoliteni üçün daxili rəqəmsal platforma · vizyon demosu</div></div>' +
      (fromTour ? '<div>Hekayəni seçin və ya qaldığınız yerdən davam edin.</div>'
        : '<div>Bu bələdçi sizi 5 qısa hekayədən keçirəcək. Hər hekayədə real iş prosesini bir neçə toxunuşla özünüz görəcəksiniz: sədrin ekranından sürücünün telefonuna qədər.</div>') +
      '<div class="sub">Təxminən 12 dəqiqə · istənilən an dayandırıb sərbəst baxa bilərsiniz</div>' +
      '<div class="tr-list">' + items + '</div>' +
      '<button type="button" class="tr-go" data-a="go">' + (fromTour && st.i > 0 ? 'Davam et ›' : 'Bələdçi ilə başla ›') + '</button>' +
      '<button type="button" class="tr-go2" data-a="free">Özüm baxacam</button>' +
      '<div class="tr-foot">Bütün ad və rəqəmlər nümunədir. Məlumat yalnız bu brauzerdə qalır, heç yerə göndərilmir. Hazırlayan: Ceyhun Məmmədov.</div>';
    inn.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-ch')) { full.remove(); startChapter(+b.getAttribute('data-ch')); return; }
      var a = b.getAttribute('data-a');
      if (a === 'go') { full.remove(); if (fromTour && st.i > 0) enter(st.i); else startChapter(0); }
      if (a === 'free') { full.remove(); stop(); }
    };
    full.appendChild(inn); layer.appendChild(full);
  }
  function finale() {
    if (timer) { clearInterval(timer); timer = null; }
    clearUI(); document.documentElement.classList.add('tour-on');
    st.done = [0, 1, 2, 3, 4]; st.on = false; st.i = 0; save(st);
    var full = E('div', 'tr-full'), inn = E('div', 'tr-in');
    inn.innerHTML = '<div class="tr-logo" aria-hidden="true">M</div>' +
      '<h1>Bu bir platformadır</h1>' +
      '<div class="tr-list">' +
      '<div class="tr-it"><span class="n ok">1</span><span><b>15 rol, bir sistem</b><span>Hər peşə öz işini görür, ümumi xidmətlər hamıda eynidir. Yeni peşə əlavə etmək bir sətirdir.</span></span></div>' +
      '<div class="tr-it"><span class="n ok">2</span><span><b>Fakt bir dəfə yazılır</b><span>İşçinin telefonundan İdarə Heyətinə qədər hamı eyni məlumatı görür, eyni anda.</span></span></div>' +
      '<div class="tr-it"><span class="n ok">3</span><span><b>Mərhələli başlanğıc</b><span>Əvvəl Excel şablonları ilə işləyir, sonra mövcud sistemlər qoşulur. Məlumat Metropolitenin öz serverlərində qalır.</span></span></div>' +
      '<div class="tr-it"><span class="n ok">4</span><span><b>Növbəti addım</b><span>Bir stansiya və bir avtobus parkında pilot.</span></span></div>' +
      '</div>' +
      '<div class="sub">Suallar üçün: Ceyhun Məmmədov</div>' +
      '<button type="button" class="tr-go" data-a="free">Sərbəst baxın ›</button>' +
      '<button type="button" class="tr-go2" data-a="again">Hekayələri yenidən seçin</button>' +
      '<div class="tr-foot">Vizyon demosu. Bütün ad və rəqəmlər nümunədir.</div>';
    inn.onclick = function (e) {
      var b = e.target.closest && e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-a');
      full.remove();
      if (a === 'again') welcome(true);
      else { stop(); if (D() && D().reset) D().reset(); A().go(phone() ? 'Telefon' : ''); }
    };
    full.appendChild(inn); layer.appendChild(full);
  }
  /* fəsil bitəndə yadda saxla */
  var _enter = enter;
  enter = function (i) {
    var p = S[cur];
    if (p && (i >= S.length || S[i].c !== p.c) && i > cur) { st.done = st.done || []; if (st.done.indexOf(p.c) < 0) st.done.push(p.c); }
    _enter(i);
  };

  function boot() {
    if (!A()) { setTimeout(boot, 100); return; }
    if (st.on && st.seen) enter(st.i || 0);
    else if (urlOn) welcome(st.seen);
    else showPill();
  }
  boot();
})();
