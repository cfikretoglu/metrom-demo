/* MetroM demo runtime: ekranları (screens.js) brauzerdə işlədir. Xarici xidmətdən asılı deyil. */
(function () {
  'use strict';
  var h = preact.h, render = preact.render, PComponent = preact.Component;
  var SCREENS = window.METROM_SCREENS;
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;

  /* ---------- DCLogic: ekran məntiqinin baza sinfi ---------- */
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  var KEEP = { Admin_Elan: 1, Stansiya_Brifinq: 1, Isci_Xeberdarliq: 1, Dogum_Gunu: 1, Dogum_Gunu_Men: 1, Tesekkur: 1, Sesin_Var: 1,
    Sosial_Post: 1, Chat_Yazisma: 1, Onboarding: 1, Telimler: 1, Qiymetlendirme: 1, Bos_Novbeler: 1, Yeni_Uzv: 1, HR_Vakansiya: 1,
    Isci_Vakansiya: 1, Admin_Idxal: 1, Admin_Forma: 1, Admin_Qaydalar: 1, Admin_Moderasiya: 1, Profil: 1, Ayarlar_Mexfilik: 1,
    IH_Ayarlar: 1, Yemekxana: 1, Sernisin_Yardim: 1, Isci_Karyera: 1, Stansiya_Jurnal: 1, Yol_Icaze: 1, Tibbi_Yoxlama: 1, Xeberler: 1 };
  DCLogic.prototype.setState = function (u, cb) {
    var p = typeof u === 'function' ? u(this.state, this.props) : u;
    this.state = Object.assign({}, this.state, p);
    if (this.__name && KEEP[this.__name] && window.MetroDB) window.MetroDB.saveScreen(this.__name, this.state);
    if (this.__rerender) this.__rerender();
    if (cb) cb();
  };
  DCLogic.prototype.forceUpdate = function () { if (this.__rerender) this.__rerender(); };
  DCLogic.prototype.renderVals = function () { return {}; };

  /* ---------- dəyər axtarışı ---------- */
  function lookup(expr, scope) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    if (/^(['"]).*\1$/.test(expr)) return expr.slice(1, -1);
    var parts = expr.split('.');
    var cur;
    for (var i = scope.length - 1; i >= 0; i--) {
      if (scope[i] && Object.prototype.hasOwnProperty.call(scope[i], parts[0])) { cur = scope[i][parts[0]]; break; }
      if (i === 0) return undefined;
    }
    for (var j = 1; j < parts.length; j++) { if (cur == null) return undefined; cur = cur[parts[j]]; }
    return cur;
  }
  function interp(str, scope) {
    return str.replace(HOLE, function (_, e) { var v = lookup(e, scope); return v == null ? '' : String(v); });
  }

  /* ---------- şablonu vnode-a çevirmək ---------- */
  var FORM = { input: 1, textarea: 1 };
  var BOOL = { checked: 1, disabled: 1, selected: 1, readonly: 1, multiple: 1, required: 1, autofocus: 1 };
  function attrsOf(el, scope, isRoot, screen) {
    var props = {};
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i], name = a.name, raw = a.value;
      if (name.indexOf('hint-') === 0) continue;
      var m = raw.match(WHOLE), val = m ? lookup(m[1], scope) : (raw.indexOf('{{') >= 0 ? interp(raw, scope) : raw);
      if (/^on[a-z]+$/.test(name)) { // HTML parser kiçik hərfə salır: onclick -> onClick
        var ev = name.slice(2);
        if (ev === 'change' && FORM[el.localName]) ev = 'input';
        name = 'on' + ev.charAt(0).toUpperCase() + ev.slice(1);
        if (typeof val !== 'function') continue;
      }
      if (isRoot && name === 'style' && typeof val === 'string' && screen.phone) {
        val = val.replace(new RegExp('height:\\s*' + screen.h + 'px'), 'height: var(--ph, ' + screen.h + 'px)');
      }
      if (BOOL[name] && val === '') val = true; // <input checked> kimi boş məntiqi atributlar
      props[name] = val;
    }
    return props;
  }
  function kids(node, scope, screen) {
    var out = [];
    for (var c = node.firstChild; c; c = c.nextSibling) {
      var v = toV(c, scope, false, screen);
      if (v == null) continue;
      if (Array.isArray(v)) out.push.apply(out, v); else out.push(v);
    }
    return out;
  }
  function toV(node, scope, isRoot, screen) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      return t.indexOf('{{') >= 0 ? interp(t, scope) : t;
    }
    if (node.nodeType !== 1) return null;
    var tag = node.localName;
    if (tag === 'sc-if') {
      var cond = node.getAttribute('value') || '';
      var m = cond.match(WHOLE);
      var ok = m ? lookup(m[1], scope) : cond;
      return ok ? kids(node, scope, screen) : null;
    }
    if (tag === 'sc-for') {
      var lm = (node.getAttribute('list') || '').match(WHOLE);
      var list = lm ? lookup(lm[1], scope) : null;
      var as = node.getAttribute('as') || 'item';
      if (!Array.isArray(list)) return null;
      var res = [];
      list.forEach(function (item, idx) {
        var s = {}; s[as] = item; s.$index = idx;
        res.push.apply(res, kids(node, scope.concat([s]), screen));
      });
      return res;
    }
    if (tag === 'script' || tag === 'helmet') return null;
    var name = node.namespaceURI === 'http://www.w3.org/2000/svg' ? node.tagName : tag;
    return h(name, attrsOf(node, scope, isRoot, screen), kids(node, scope, screen));
  }

  /* ---------- ekran komponenti ---------- */
  var cache = {};
  function prep(name) {
    if (cache[name]) return cache[name];
    var s = SCREENS[name];
    var tpl = document.createElement('template');
    tpl.innerHTML = s.body;
    var root = tpl.content.firstElementChild;
    var Logic;
    try { Logic = new Function('DCLogic', s.script + '\nreturn Component;')(DCLogic); }
    catch (e) { console.error(name, e); Logic = function () { DCLogic.call(this, {}); }; Logic.prototype = Object.create(DCLogic.prototype); }
    cache[name] = { root: root, Logic: Logic, data: s };
    return cache[name];
  }
  function Screen(props) { PComponent.call(this, props); }
  Screen.prototype = Object.create(PComponent.prototype);
  Screen.prototype.constructor = Screen;
  Screen.prototype.componentWillMount = function () {
    var p = prep(this.props.name), self = this;
    this.logic = new p.Logic(Object.assign({}, p.data.props));
    if (!this.logic.state) this.logic.state = {};
    var nm = this.props.name;
    if (KEEP[nm] && window.MetroDB && window.MetroDB.screenState(nm)) this.logic.state = Object.assign({}, this.logic.state, window.MetroDB.screenState(nm));
    this.logic.__name = nm;
    this.logic.__rerender = function () { self.forceUpdate(); };
    this.unsub = window.MetroDB ? window.MetroDB.on(function () { self.forceUpdate(); }) : null;
  };
  Screen.prototype.componentDidMount = function () { markLinks(this.base); if (this.logic.componentDidMount) this.logic.componentDidMount(); runNavAct(this.base); };
  Screen.prototype.componentDidUpdate = function () { markLinks(this.base); runNavAct(this.base); };
  Screen.prototype.componentWillUnmount = function () {
    if (this.unsub) this.unsub();
    this.logic.__rerender = null;
    if (this.logic.componentWillUnmount) this.logic.componentWillUnmount();
  };
  Screen.prototype.render = function () {
    var p = prep(this.props.name), vals;
    try { vals = this.logic.renderVals() || {}; }
    catch (e) { console.error(this.props.name, e); vals = {}; }
    if (p.data.body.indexOf('rnavL') >= 0 || p.data.body.indexOf('uHello') >= 0) {
      var bellOwn = vals.bell;
      vals = Object.assign({}, vals, navVals(this.props.name));
      if (bellOwn != null && vals.uHello) { vals.uBell = String(bellOwn); vals.uBellAria = 'Bildirişlər, ' + bellOwn + ' oxunmamış'; }
    }
    return toV(p.root, [vals], true, p.data);
  };

  /* ---------- başlanğıc səhifəsi (kompüter) ---------- */
  function Landing() {
    function card(href, title, sub) {
      return h('a', { href: '#' + href, class: 'lc' }, h('strong', null, title), h('span', null, sub));
    }
    return h('div', { class: 'landing' },
      h('div', { class: 'lhead' }, h('div', { class: 'logo' }, 'M'), h('div', null, h('h1', null, 'MetroM'), h('p', null, 'Daxili işçi platforması · demo versiya'))),
      h('div', { class: 'lgrid' },
        card('Main', 'İdarə Heyəti paneli', 'Göstəricilər, AI səhər xülasəsi, üç əsas problem'),
        card('Telefon', 'Mobil tətbiq', 'Sədr, əməkdaş, sürücü, rəis, texnik, mühəndis və mühafizə gözü ilə'),
        card('Emeliyyat_Merkezi', 'Əməliyyat mərkəzi', 'Böyük ekran üçün canlı hadisə lövhəsi'),
        card('Admin_Muracietler', 'HR və admin paneli', 'Müraciətlər, elanlar, vakansiyalar, məlumat idxalı'),
        h('a', { href: '#Daxil', class: 'lc lc-dark' }, h('strong', null, 'Rol ilə giriş'), h('span', null, 'Tabel nömrəsi və parol: hər rol yalnız öz bölmələrini görür')),
        h('a', { href: 'teqdimat.html', class: 'lc' }, h('strong', null, 'Təqdimat'), h('span', null, '15 slayd: problem, həll, İdarə Heyəti, AI köməkçi, yol xəritəsi'))),
      h('p', { class: 'lnote' }, 'Bütün ad və rəqəmlər nümunədir. Giriş etmədən açılan demo təqdimat rejimidir: bütün ekranlar açıqdır. Telefonda tətbiq birbaşa mobil görünüşdə başlayır.'),
      h('div', { class: 'lreset' }, h('button', { onClick: function (ev) { if (window.MetroDB) { window.MetroDB.reset(); ev.currentTarget.textContent = 'Demo sıfırlandı'; } } }, 'Demonu sıfırla'),
        h('span', null, 'Demoda edilən bütün əməliyyatlar (müraciətlər, təsdiqlər, mesajlar) bu brauzerdə yadda qalır. Yeni təqdimatdan əvvəl sıfırlayın.')));
  }


  /* ---------- rol ilə giriş ---------- */
  var DBX = function () { return window.MetroDB; };
  function sess() { return DBX() && DBX().session ? DBX().session() : null; }
  function homeOf(r) { return (isPhoneDevice() && r.homePhone) ? r.homePhone : r.home; }
  /* ---------- alt menyu: rola görə (db.js → NAV) ---------- */
  function navRole(name) {
    var D = DBX(); if (!D || !D.ROLES) return null;
    var byId = function (id) { return D.ROLES.filter(function (x) { return x.id === id; })[0] || null; };
    var me = sess() || (D.demoAs && D.demoAs()), owner = null;
    for (var k in D.NAV) if (D.NAV[k].home === name && !owner) owner = k;
    if (owner === 'surucu' && me && me.id === 'masinist') owner = 'masinist';
    if (me && owner && owner !== me.id && name !== 'Tehlukesizlik' && !(D.NAV[me.id] && D.NAV[me.id].home === name)) return byId(owner);
    if (me) return me;
    return byId(owner || 'isci');
  }
  function runNavAct(base) {
    var a = ''; try { a = sessionStorage.getItem('navAct') || ''; } catch (e) {}
    if (!a || !base) return;
    var el = base.querySelector('#' + a); if (!el) return;
    try { sessionStorage.removeItem('navAct'); } catch (e) {}
    setTimeout(function () {
      el = document.getElementById(a) || el; /* keçiddən sonra ekran yenidən qurula bilər: düymə təzədən tapılır */
      if (el.tagName === 'BUTTON') { el.click(); return; }
      el.scrollIntoView({ block: 'start', behavior: 'smooth' });
      var f = el.querySelector('textarea, input'); if (f && f.focus) f.focus({ preventScroll: true });
    }, 150);
  }
  function navVals(name) {
    var D = DBX(); if (!D || !D.NAV) return {};
    var r = navRole(name); if (!r) return {};
    var cfg = D.NAV[r.id] || D.NAV_DEF, home = cfg.home || homeOf(r), IC = D.NAV_IC;
    function it(n, label, ic, also) {
      var on = n === name || (also || []).indexOf(name) >= 0, c = on ? '#1C2740' : '#5B6475';
      return { href: n + '.dc.html', label: label, d: IC[ic], c: c, cur: on ? 'page' : 'false',
        style: 'display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;font-weight:' + (on ? '600' : '500') + ';color:' + c + ';min-width:56px;text-decoration:none' };
    }
    var p = cfg.plus, hr = new Date().getHours();
    var hello = hr < 12 ? 'Sabahınız xeyir' : hr < 18 ? 'Günortanız xeyir' : 'Axşamınız xeyir';
    var act = D.alerts ? D.alerts().filter(function (a) { return a.status !== 'done' && (r.ist === 'all' || !a.dir || a.dir === r.ist); }).length : 0;
    var bell = act + (D.unread ? (D.unread(r.id === 'isci' ? 'leyla' : r.id) || 0) : 0);
    return {
      rnavL: [it(home, 'Əsas', 'home'), it(cfg.t2[0], cfg.t2[1], cfg.t2[2])],
      rnavR: [it('Chat_Siyahi', 'Mesajlar', 'chat', cfg === D.NAV_DEF ? ['Chat_Yazisma'] : ['Xeberler', 'Chat_Yazisma']), it('Sexsi', 'Profil', 'me', ['Profil', 'Ayarlar_Mexfilik'])],
      rnavNotHome: name !== home,
      uIni: r.name.charAt(0) === '[' ? 'İH' : r.name.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2),
      uHello: hello + (r.name.charAt(0) === '[' ? '' : ', ' + r.name.split(' ')[0]),
      uSub: r.fam === 0 ? r.title + ' · Cümə, 11 dekabr' : r.title + ' · tabel ' + r.tabel,
      uShift: cfg.shift || '', uBell: bell ? String(bell) : '', uBellAria: 'Bildirişlər' + (bell ? ', ' + bell + ' oxunmamış' : ''),
      uBellHref: (r.fam === 0 ? 'IH_TelTehlukesizlik' : 'Bildirisler') + '.dc.html',
      rnavPlusLbl: p[1], rnavPlusAria: 'Yeni: ' + p[1].toLowerCase(),
      rnavPlus: function () {
        try { if (p[2]) sessionStorage.setItem('navAct', p[2]); } catch (e) {}
        if (current() === p[0]) { runNavAct(document.body); }
        else location.hash = p[0];
      }
    };
  }
  function entryOf(sec) { return (isPhoneDevice() && sec.entryPhone) ? sec.entryPhone : sec.entry; }
  function targetOf(href) {
    var m = href && (href.match(/^(?:\.\/|\/)?([A-Za-z0-9_\-]+)\.dc\.html$/) || href.match(/^#([A-Za-z0-9_\-]+)$/));
    return m ? m[1] : null;
  }
  function screenTitle(n) { return ((SCREENS[n] && SCREENS[n].title) || n).replace(/^[0-9.]+\s*·\s*/, ''); }
  /* "Geri", "Bağla" və "Əsas": bağlı ekrana yox, rolun ana səhifəsinə aparır */
  function isHomeLink(a) { var l = a.getAttribute('aria-label'), t = (a.textContent || '').trim(); return l === 'Geri' || l === 'Bağla' || t === 'Əsas'; }
  /* Rol rejimində bağlı bölməyə aparan keçidlər görünmür (real tətbiqdə olduğu kimi),
     "Demo:" qısayolları və rol seçimi də gizlənir */
  function markLinks(root) {
    if (!root || !root.querySelectorAll) return;
    var r = sess(), d = depth(), here = current();
    [].forEach.call(root.querySelectorAll('a[href]'), function (a) {
      var hide = false;
      if (r) {
        var t = (a.textContent || '').trim(), tg = targetOf(a.getAttribute('href'));
        if (/^‹?\s*Demo\b/.test(t) || /^‹\s*Rol seçimi/.test(t)) hide = true;
        else if (tg && SCREENS[tg] && !DBX().can(tg)) hide = isHomeLink(a) ? (d === 0 && here === homeOf(r)) : true;
      }
      if (hide) a.setAttribute('data-hide', '1'); else a.removeAttribute('data-hide');
    });
  }
  var LOCK = function (size, color) {
    return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
      h('rect', { x: 5, y: 11, width: 14, height: 10, rx: 2 }), h('path', { d: 'M8 11V7a4 4 0 0 1 8 0v4' }));
  };

  /* Yuxarıdakı zolaq: kim daxil olub, hansı bölmələr açıqdır, çıxış */
  function SessBar() { PComponent.call(this); this.state = { open: false }; }
  SessBar.prototype = Object.create(PComponent.prototype);
  SessBar.prototype.render = function () {
    var self = this, r = sess(), D = DBX(), m = D.matrix();
    var list = D.SECTIONS.map(function (sec) {
      var ok = m[r.id][sec.id];
      return h('a', { href: '#' + entryOf(sec), class: ok ? 'ok' : 'no' },
        h('span', null, sec.label), h('em', null, ok ? 'açıq' : LOCK(14, '#9E1712'), ok ? null : ' bağlı'));
    });
    return h('div', { id: 'sess' },
      h('span', { class: 'sm' }, 'M'),
      h('span', { class: 'sn' }, h('strong', null, r.name), h('span', null, r.short)),
      h('button', { type: 'button', 'aria-expanded': this.state.open ? 'true' : 'false', onClick: function () { self.setState({ open: !self.state.open }); } }, 'İcazələrim'),
      h('button', { type: 'button', onClick: function () { D.logout(); history.replaceState({ mdepth: 0 }, '', '#Daxil'); show(); } }, 'Çıxış'),
      this.state.open ? h('div', { class: 'sdrop' },
        h('p', null, 'Demo: ' + r.short + ' hansı bölmələri görür. Bağlı bölməyə klikləyin: giriş bloklanacaq və jurnala yazılacaq.'), list) : null);
  };

  /* Giriş ekranı: tabel nömrəsi və parol */
  function Auth() { PComponent.call(this); this.state = { t: '', p: '', err: '' }; }
  Auth.prototype = Object.create(PComponent.prototype);
  Auth.prototype.render = function () {
    var self = this, D = DBX(), r = sess(), st = this.state;
    function enter(ev) {
      if (ev) ev.preventDefault();
      var x = D.login(st.t, st.p);
      if (!x) { self.setState({ err: 'Tabel nömrəsi və ya parol yanlışdır.' }); return; }
      history.replaceState({ mdepth: 0 }, '', '#' + homeOf(x)); show();
    }
    var head = h('div', { class: 'ahead' }, h('span', { class: 'alogo' }, 'M'),
      h('div', null, h('strong', null, 'MetroM'), h('span', null, 'Bakı Metropoliteni əməkdaşları üçün')));
    if (r) {
      return h('div', { class: 'auth' }, h('div', { class: 'acard' }, head,
        h('p', { class: 'atext' }, 'Siz ', h('strong', null, r.name), ' (' + r.title + ') kimi daxil olmusunuz.'),
        h('a', { class: 'abtn', href: '#' + homeOf(r) }, 'Ana səhifəmə keç'),
        h('button', { type: 'button', class: 'abtn2', onClick: function () { D.logout(); self.setState({ t: '', p: '', err: '' }); show(); } }, 'Çıxış et və başqa rolla gir')));
    }
    var rows = D.ROLES.map(function (x) {
      return h('button', { type: 'button', class: 'arow', onClick: function () { self.setState({ t: x.tabel, p: D.PASS, err: '' }); } },
        h('span', { class: 'ar1' }, h('strong', null, x.short), h('span', null, x.name + ' · ' + x.title)),
        h('span', { class: 'ar2' }, x.tabel));
    });
    return h('div', { class: 'auth' }, h('form', { class: 'acard', onSubmit: enter }, head,
      h('h1', null, 'Daxil olun'),
      h('label', null, 'Tabel nömrəsi', h('input', { inputmode: 'numeric', autocomplete: 'username', value: st.t, onInput: function (e) { self.setState({ t: e.currentTarget.value, err: '' }); } })),
      h('label', null, 'Parol', h('input', { type: 'password', autocomplete: 'current-password', value: st.p, onInput: function (e) { self.setState({ p: e.currentTarget.value, err: '' }); } })),
      st.err ? h('p', { class: 'aerr', role: 'alert' }, st.err) : null,
      h('button', { type: 'submit', class: 'abtn' }, 'Daxil ol'),
      h('div', { class: 'asamp' }, h('p', null, 'Nümunə hesablar · sətrə klikləyin, xanalar dolsun'), rows,
        h('p', { class: 'anote' }, 'Parol hamı üçün ' + D.PASS + ' (nümunə). Real sistemdə hər işçiyə HR ayrıca birdəfəlik parol verir, ilk girişdə işçi öz parolunu qoyur.')),
      h('a', { class: 'aback', href: '#' }, '‹ Təqdimat rejimi: bütün ekranlar açıq')));
  };

  /* Bağlı bölmə */
  function Denied(props) {
    var D = DBX(), r = sess(), sec = D.sectionOf(props.name), m = D.matrix();
    var who = D.ROLES.filter(function (x) { return m[x.id][sec.id]; }).map(function (x) { return x.short; });
    var last = D.auditLog('deny')[0];
    return h('div', { class: 'auth' }, h('div', { class: 'acard' },
      h('span', { class: 'dlock' }, LOCK(30, '#D7261E')),
      h('h1', null, 'Bu bölmə sizin üçün bağlıdır'),
      h('p', { class: 'atext' }, h('strong', null, sec.label), who.length ? ' yalnız bu rollar üçün açıqdır: ' + who.join(', ') + '.' : ' heç bir rol üçün açıq deyil.'),
      h('dl', { class: 'dmeta' },
        h('dt', null, 'Siz'), h('dd', null, r.name + ' · ' + r.title),
        h('dt', null, 'Açmaq istədiyiniz'), h('dd', null, screenTitle(props.name)),
        h('dt', null, 'Qeyd'), h('dd', null, 'Cəhd giriş jurnalına yazıldı' + (last ? ' · ' + last.time.split(', ')[1] : ''))),
      h('p', { class: 'anote' }, 'İcazəni HR və admin panelində "Rollar və icazələr" bölməsi verir.'),
      h('a', { class: 'abtn', href: '#' + homeOf(r) }, 'Ana səhifəmə qayıt'),
      depth() > 0 ? h('a', { class: 'abtn2', href: '#', 'data-back': '1' }, '‹ Geri') : null));
  }

  /* ---------- marşrut və ölçü ---------- */
  var stage = document.getElementById('stage');
  stage.innerHTML = '';
  var isPhoneDevice = function () { return Math.min(screen.width, screen.height) < 600 || Math.min(window.innerWidth, window.innerHeight) < 480; };
  var styleTag = document.createElement('style');
  document.head.appendChild(styleTag);
  var ALIAS = { Basla: '' };

  function current() {
    var n = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (n in ALIAS) n = ALIAS[n];
    if (n === 'Daxil') return n;
    var r = sess();
    if (r && (!n || n === 'Telefon' || !SCREENS[n])) return homeOf(r);
    if (!n) return isPhoneDevice() ? 'Telefon' : '';
    return SCREENS[n] ? n : '';
  }
  function setBody(c) { document.body.className = c + (sess() ? ' has-sess' : ''); }
  function layout(name) {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight - (sess() ? 44 : 0) - (document.documentElement.classList.contains('tour-lens') ? 44 : 0);  /* bələdçinin yuxarı zolağı */
    var box = document.getElementById('box');
    if (!box) return;
    if (!name) { box.style.cssText = ''; setBody('is-landing'); return; }
    var s = SCREENS[name], sc, ph = s.h;
    if (s.phone && isPhoneDevice() && vw <= vh) {
      sc = vw / s.w; ph = Math.max(vh / sc, 520);
      setBody('is-phone');
    } else if (s.phone) {
      sc = Math.min(1, (vh - 32) / s.h);
      setBody('is-phone-desk');
    } else {
      sc = Math.min(1, vw / s.w);
      setBody(isPhoneDevice() ? 'is-wide is-wide-phone' : 'is-wide');
      /* kompüter ekranı məzmuna görə uzanır (tab və siyahılar hündürlüyü dəyişir) */
      var inn = box.firstElementChild, root = inn && inn.firstElementChild;
      if (root && root.offsetHeight) ph = Math.max(s.h, root.offsetHeight);
    }
    stage.style.setProperty('--ph', ph + 'px');
    box.style.width = (s.w * sc) + 'px';
    box.style.height = (ph * sc) + 'px';
    var inner = box.firstElementChild;
    if (inner) { inner.style.width = s.w + 'px'; inner.style.transform = 'scale(' + sc + ')'; }
  }
  function show() {
    var name = current(), r = sess();
    if (typeof syncDemo === 'function' && STEPS) syncDemo(name);
    var bar = r ? h(SessBar, { key: 'sb-' + name + '-' + Date.now() }) : null;
    if (name === 'Daxil' || (name && r && !DBX().can(name))) {
      styleTag.textContent = '';
      render(null, stage);
      if (name === 'Daxil') { document.title = 'Giriş · MetroM'; render(h('div', { id: 'wrap' }, bar, h(Auth)), stage); setBody('is-auth'); }
      else { DBX().deny(name); document.title = 'Bağlıdır · MetroM'; render(h('div', { id: 'wrap' }, bar, h(Denied, { name: name })), stage); setBody('is-auth is-denied'); }
      window.scrollTo(0, 0);
      if (typeof renderDemo === 'function' && dnBox) renderDemo();
      return;
    }
    styleTag.textContent = name ? SCREENS[name].css : '';
    document.title = name ? SCREENS[name].title + ' · MetroM' : 'MetroM · demo';
    render(null, stage);
    if (!name) { render(h('div', { id: 'box' }, h(Landing)), stage); }
    else {
      var back = depth() > 0, sd = SCREENS[name], home = null;
      if (!isPhoneDevice()) home = (r && !back) ? null : h('a', { href: '#', class: 'home', 'data-back': '1' }, back ? '‹ Geri' : '‹ Başlanğıc');
      else if (!sd.phone) home = h('div', { class: 'wbar' }, (r && !back) ? null : h('a', { href: '#', 'data-back': '1' }, back ? '‹ Geri' : '‹ Rol seçimi'),
        h('span', null, 'Bu ekran kompüter üçündür. Telefonu üfüqi çevirin və ya barmaqla böyüdün.'));
      render(h('div', { id: 'wrap' }, bar, h('div', { id: 'box' }, h('div', { class: 'inner' }, h(Screen, { name: name, key: name }))), home), stage);
    }
    layout(name);
    watchSize(name);
    window.scrollTo(0, 0);
    if (typeof renderDemo === 'function' && dnBox) renderDemo();
  }
  /* Naviqasiya: hər keçid tarixçəyə yazılır, "Geri" və "Bağla" əvvəlki ekrana qaytarır */
  function depth() { return (history.state && history.state.mdepth) || 0; }
  function go(hash) {
    history.pushState({ mdepth: depth() + 1 }, '', hash ? '#' + hash : location.pathname + location.search);
    show();
  }
  history.replaceState({ mdepth: 0 }, '', location.href);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var label = a.getAttribute('aria-label');
    var m = href && href.match(/^(?:\.\/|\/)?([A-Za-z0-9_\-]+)\.dc\.html$/);
    if (a.hasAttribute('data-back')) { e.preventDefault(); if (depth() > 0) history.back(); else go(''); return; }
    if ((label === 'Geri' || label === 'Bağla') && depth() > 0) { e.preventDefault(); history.back(); return; }
    var rs = sess(), tg0 = targetOf(href);
    if (!rs && tg0 === 'Ana_Isci' && isHomeLink(a) && DBX() && DBX().demoAs) {
      var pa = DBX().demoAs();
      if (pa && homeOf(pa) !== 'Ana_Isci' && SCREENS[homeOf(pa)]) { e.preventDefault(); go(homeOf(pa)); return; }
    }
    if (rs && tg0 && SCREENS[tg0] && !DBX().can(tg0) && isHomeLink(a)) { e.preventDefault(); go(homeOf(rs)); return; }
    var m2 = href && href.match(/^#([A-Za-z0-9_\-]+)$/);
    if (!m && m2) m = m2;
    if (m) { e.preventDefault(); go(ALIAS[m[1]] === '' ? '' : m[1]); }
    else if (href === '#') { e.preventDefault(); go(''); }
  });
  window.addEventListener('popstate', show);
  window.addEventListener('hashchange', function () { if (!history.state) history.replaceState({ mdepth: 0 }, '', location.href); show(); });
  window.addEventListener('resize', function () { layout(current()); });
  var ro = null;
  function watchSize(name) {
    if (ro) { ro.disconnect(); ro = null; }
    var s = SCREENS[name], box = document.getElementById('box');
    if (!s || s.phone || !box || !window.ResizeObserver) return;
    var root = box.firstElementChild && box.firstElementChild.firstElementChild;
    if (!root) return;
    ro = new ResizeObserver(function () { layout(current()); });
    ro.observe(root);
  }

  /* ---------- Ümumi axtarış (Ctrl+K): siqnal, tapşırıq, layihə, təsdiq, bildiriş, şəxs, bölmə ---------- */
  function gsJump(screen, data) {
    try { sessionStorage.setItem('gsJump', JSON.stringify({ s: screen, d: data || {} })); } catch (e) { /* yaddaş bağlıdırsa keçid yenə işləyir */ }
    go(screen);
  }
  function gsIndex() {
    var D = window.MetroDB, out = [];
    if (!D || !D.board) return out;
    var add = function (g, t, s, run) { out.push({ g: g, t: t, s: s, run: run }); };
    var cur = current(), ph = !!(cur && SCREENS[cur] && SCREENS[cur].phone); /* telefonda nəticə telefon ekranına aparır */
    var T = ph ? { task: 'Tapsiriqlarim', proj: 'IH_TelLayihe', appr: 'IH_Tesdiq', alert: 'IH_TelTehlukesizlik', sig: 'IH_Telefon' } : { task: 'IH_Tapsiriqlar', proj: 'IH_Layihe', appr: 'IH_Tesdiqler', alert: 'IH_Tehlukesizlik', sig: 'Main' };
    var taskJump = function (q) { gsJump(T.task, ph ? { q: q, tab: 'ctrl', tf: 'all' } : { tq: q }); };
    (ph ? [['Bu gün', 'IH_Telefon'], ['Göstəricilər', 'IH_TelGostericiler'], ['Maliyyə', 'IH_TelMaliyye'], ['Layihələr', 'IH_TelLayiheler'], ['Tapşırıqlar', 'Tapsiriqlarim'], ['Təsdiqlər', 'IH_Tesdiq'], ['Təhlükəsizlik', 'IH_TelTehlukesizlik']]
      : [['Bu gün', 'Main'], ['Göstəricilər', 'IH_Gostericiler'], ['Maliyyə', 'IH_Maliyye'], ['Layihələr', 'IH_Layiheler'], ['Tapşırıqlar', 'IH_Tapsiriqlar'],
      ['Təsdiqlər', 'IH_Tesdiqler'], ['Təhlükəsizlik', 'IH_Tehlukesizlik'], ['TV rejimi', 'Emeliyyat_Merkezi']]).forEach(function (x) {
      add('Bölmələr', x[0], 'İdarə Heyəti paneli', function () { go(x[1]); }); });
    (D.signals('all') || []).forEach(function (s) { add('Siqnallar', s.title, s.text, function () { go(T.sig); }); });
    (D.tasks() || []).forEach(function (t) { add('Tapşırıqlar', t.id + ' · ' + t.text, (D.PEOPLE[t.exec] || '') + ' · ' + D.chip(t.status).label + ' · son tarix ' + t.due,
      function () { taskJump(t.id); }); });
    (D.PROJECTS || []).forEach(function (p) { add('Layihələr', p.name, p.type + ' · ' + p.owner, function () { D.setProject(p.id); go(T.proj); }); });
    (D.approvals() || []).forEach(function (a) { add('Təsdiqlər', a.title, a.sum + ' · ' + (a.state ? (a.state === 'ok' ? 'təsdiqlənib' : 'rədd edilib') : 'qərar gözləyir'),
      function () { gsJump(T.appr, { pq: a.title, af: a.state ? 'done' : 'wait' }); }); });
    (D.alerts() || []).forEach(function (a) { add('Bildirişlər', a.id + ' · ' + a.title, a.place + (a.date ? ' · ' + a.date : ''),
      function () { gsJump(T.alert, { aq: a.id, tab: a.status === 'done' ? 'done' : 'open' }); }); });
    Object.keys(D.PEOPLE || {}).forEach(function (k) { var n = D.PEOPLE[k];
      var c = (D.tasks() || []).filter(function (t) { return t.exec === k && t.status !== 'done'; }).length;
      add('İcraçılar', n, c + ' açıq tapşırıq', function () { taskJump(n); }); });
    return out;
  }
  function GSearch() { PComponent.call(this); this.state = { open: false, q: '', i: 0 }; }
  GSearch.prototype = Object.create(PComponent.prototype);
  GSearch.prototype.componentDidMount = function () {
    var self = this;
    this.onKey = function (e) {
      var k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); if (self.allowed()) self.setState({ open: !self.state.open, q: '', i: 0 }); return; }
      if (!self.state.open) return;
      if (k === 'escape') { self.setState({ open: false }); }
      else if (k === 'arrowdown') { e.preventDefault(); self.setState({ i: Math.min(self.state.i + 1, Math.max(0, self.res.length - 1)) }); }
      else if (k === 'arrowup') { e.preventDefault(); self.setState({ i: Math.max(0, self.state.i - 1) }); }
      else if (k === 'enter' && self.res[self.state.i]) { e.preventDefault(); self.pick(self.res[self.state.i]); }
    };
    this.onOpen = function () { if (self.allowed()) self.setState({ open: true, q: '', i: 0 }); };
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('metrom-search', this.onOpen);
  };
  GSearch.prototype.allowed = function () { var n = current(); return !!n && !!SCREENS[n] && (!SCREENS[n].phone || /^IH_/.test(n) || n === 'Tapsiriqlarim'); };
  GSearch.prototype.componentDidUpdate = function () { if (this.state.open && this.inp && document.activeElement !== this.inp) this.inp.focus(); };
  GSearch.prototype.pick = function (r) { this.setState({ open: false }); r.run(); };
  GSearch.prototype.render = function () {
    var self = this, st = this.state;
    if (!st.open) { this.res = []; return null; }
    var q = st.q.trim().toLocaleLowerCase('az'), all = gsIndex();
    var hit = function (r) { return !q || (r.t + ' ' + r.s).toLocaleLowerCase('az').indexOf(q) >= 0; };
    // Uyğunluq: ad tam üst-üstə düşür (0), adla başlayır (1), adda var (2), yalnız alt sətirdə (3); qrup ən yaxşı nəticəsinə görə sıralanır
    var sc1 = function (t) { return t === q ? 0 : t.indexOf(q) === 0 ? 1 : t.indexOf(q) >= 0 ? 2 : 3; };
    var score = function (r) { if (!q) return 2; var t = r.t.toLocaleLowerCase('az'), id = t.split(' · ')[0];
      return Math.min(sc1(t), sc1(t.replace(/^[a-z]{1,3}-\d+ · /, '')), id === q ? 0 : 3); };
    var groups = {}, order = [], best = {};
    all.filter(hit).map(function (r, n) { return { r: r, sc: score(r), n: n }; }).sort(function (a, b) { return (a.sc - b.sc) || (a.n - b.n); }).forEach(function (x) {
      var r = x.r; if (!groups[r.g]) { groups[r.g] = []; order.push(r.g); best[r.g] = x.sc; } if (groups[r.g].length < (q ? 5 : 3)) groups[r.g].push(r); });
    var flat = []; order.forEach(function (g) { groups[g].forEach(function (r) { flat.push(r); }); });
    this.res = flat;
    var idx = 0, kids = [];
    order.forEach(function (g) {
      kids.push(h('div', { class: 'gs-g' }, g));
      groups[g].forEach(function (r) {
        var me = idx++;
        kids.push(h('button', { type: 'button', class: 'gs-r' + (me === st.i ? ' on' : ''), onMouseEnter: function () { if (self.state.i !== me) self.setState({ i: me }); }, onClick: function () { self.pick(r); } },
          h('span', { class: 'gs-t' }, r.t), h('span', { class: 'gs-s' }, r.s)));
      });
    });
    if (!flat.length) kids.push(h('div', { class: 'gs-empty' }, 'Heç nə tapılmadı. Başqa söz yoxlayın: tapşırıq nömrəsi, layihə, departament.'));
    return h('div', { class: 'gs-wrap', onClick: function (e) { if (e.target === e.currentTarget) self.setState({ open: false }); } },
      h('div', { class: 'gs-panel', role: 'dialog', 'aria-label': 'Axtarış' },
        h('input', { ref: function (el) { self.inp = el; }, class: 'gs-in', placeholder: 'Axtar: tapşırıq, layihə, təsdiq, bildiriş, şəxs', value: st.q,
          onInput: function (e) { self.setState({ q: e.currentTarget.value, i: 0 }); } }),
        h('div', { class: 'gs-list' }, kids),
        h('div', { class: 'gs-foot' }, h('span', { class: 'gs-keys' }, '↑ ↓ seçmək · Enter açmaq · Esc bağlamaq'), h('button', { type: 'button', class: 'gs-x', onClick: function () { self.setState({ open: false }); } }, 'Bağla'))));
  };

  /* Demo naviqasiyası (təqdimat rejimi): istənilən ekrandan istənilən rola və ssenariyə keçid.
     Rolla giriş edəndə görünmür: real tətbiqdə işçi başqa rola keçə bilməz. */
  var STEPS = true;
  function stepList() {
    var ph = isPhoneDevice(), D = DBX();
    if (!D || !D.catalog) return [];
    return D.catalog(ph).filter(function (x) { return !(ph && x.desk) && SCREENS[x.n]; });
  }
  function rolePersona(x) { var D = DBX(); return x && x.r && D ? D.ROLES.filter(function (y) { return y.id === x.r; })[0] : null; }
  function demoGet() { try { return sessionStorage.getItem('demoStep') || ''; } catch (e) { return ''; } }
  function demoSet(k) { try { sessionStorage.setItem('demoStep', k); } catch (e) {} }
  function curStep(L) {
    var n = current(), k = demoGet(), byKey = L.filter(function (x) { return x.key === k; })[0];
    var exact = L.filter(function (x) { return x.n === n; });
    if (exact.length) return (byKey && (byKey.n === n || isCommonScreen(n))) ? byKey : exact[0];
    if (byKey) return byKey;
    return null;
  }
  /* başqa yolla (rol seçimi, link) açılan ekran üçün "kimin gözü ilə" yaddaşını yeniləyir */
  function isCommonScreen(n) {
    var D = DBX(), sec = D && D.SECTIONS ? D.SECTIONS.filter(function (x) { return x.screens.indexOf(n) >= 0; })[0] : null;
    return !!(sec && ['isci', 'komm', 'karyera', 'tehl'].indexOf(sec.id) >= 0);
  }
  var lastShown = null;
  function syncDemo(n) {
    if (!n || sess()) { lastShown = n || ''; return; }
    var L = stepList(), k = demoGet(), byKey = L.filter(function (x) { return x.key === k; })[0];
    var from = lastShown; lastShown = n;
    if (byKey && byKey.n === n) return;
    /* ümumi bölmələrin ekranı (məs. Təhlükəsizlik) rolu dəyişmir; peşə ekranı (məs. HR paneli) dəyişir */
    var D = DBX(), sec = D && D.SECTIONS ? D.SECTIONS.filter(function (x) { return x.screens.indexOf(n) >= 0; })[0] : null;
    if (byKey && from !== 'Telefon' && sec && ['isci', 'komm', 'karyera', 'tehl'].indexOf(sec.id) >= 0) return;
    var ex = L.filter(function (x) { return x.n === n; })[0];
    if (ex) { demoSet(ex.key); if (DBX() && DBX().setDemoAs) DBX().setDemoAs(ex.r || null); }
  }
  function DemoNav() { PComponent.call(this); this.state = { open: false }; }
  DemoNav.prototype = Object.create(PComponent.prototype);
  DemoNav.prototype.componentDidMount = function () {
    var self = this;
    this.onKey = function (e) { if (self.state.open && (e.key || '') === 'Escape') self.setState({ open: false }); };
    window.addEventListener('keydown', this.onKey);
  };
  DemoNav.prototype.render = function () {
    var self = this, n = current();
    if (sess() || !n || n === 'Daxil') return null;
    var L = stepList(), cur = curStep(L), i = cur ? L.indexOf(cur) : -1, ph = isPhoneDevice();
    var open = function (x) {
      demoSet(x.key);
      var D = DBX(), ro = rolePersona(x);
      if (D && D.setDemoAs) D.setDemoAs(x.r || null);
      if (D && D.setBoardDir && ro && ro.fam === 0) D.setBoardDir(ro.dir || 'all');
      self.setState({ open: false });
      if (x.n === current()) show(); else go(x.n);
    };
    var prev = L[(i <= 0 ? L.length : i) - 1], next = L[(i + 1) % L.length];
    var who = cur ? cur.t + (cur.r ? ' · ' + cur.name : '') : 'Rollar və ssenarilər';
    var ICO = h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
      h('circle', { cx: 9, cy: 8, r: 3.2 }), h('path', { d: 'M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5' }), h('circle', { cx: 17, cy: 9, r: 2.4 }), h('path', { d: 'M16.5 14c2.4.2 4 1.7 4.5 4.5' }));
    var pill = ph
      ? h('button', { type: 'button', class: 'dn-fab', 'aria-label': 'Rollar və ssenarilər', 'aria-expanded': this.state.open ? 'true' : 'false', onClick: function () { self.setState({ open: !self.state.open, q: '' }); } }, ICO)
      : h('div', { class: 'dn-pill' },
          h('button', { type: 'button', class: 'dn-arr', 'aria-label': 'Əvvəlki ssenari: ' + prev.t, onClick: function () { open(prev); } }, '‹'),
          h('button', { type: 'button', class: 'dn-main', 'aria-expanded': this.state.open ? 'true' : 'false', onClick: function () { self.setState({ open: !self.state.open, q: '' }); } }, ICO,
            h('span', { class: 'dn-lbl' }, h('span', { class: 'dn-k' }, 'Baxırsınız'), h('span', { class: 'dn-who' }, who))),
          h('button', { type: 'button', class: 'dn-arr', 'aria-label': 'Növbəti ssenari: ' + next.t, onClick: function () { open(next); } }, '›'));
    if (!this.state.open) return pill;
    var groups = [], by = {}, q = (this.state.q || '').trim().toLocaleLowerCase('az');
    var shown = q ? L.filter(function (x) { return (x.t + ' ' + x.name + ' ' + x.title + ' ' + x.d + ' ' + x.g).toLocaleLowerCase('az').indexOf(q) >= 0; }) : L;
    shown.forEach(function (x) { if (!by[x.g]) { by[x.g] = []; groups.push(x.g); } by[x.g].push(x); });
    var rows = [];
    groups.forEach(function (g) {
      rows.push(h('div', { class: 'dn-g' }, g));
      by[g].forEach(function (x) {
        var on = cur && x.key === cur.key;
        rows.push(h('button', { type: 'button', class: 'dn-r' + (on ? ' on' : ''), 'aria-current': on ? 'true' : null, onClick: function () { open(x); } },
          h('span', { class: 'dn-av' }, x.ini), h('span', { class: 'dn-tx' }, h('span', { class: 'dn-t' }, x.t), h('span', { class: 'dn-nm' }, x.name), h('span', { class: 'dn-s' }, x.d))));
      });
    });
    var ih = L[0];
    return h('div', null, pill,
      h('div', { class: 'dn-wrap', onClick: function (e) { if (e.target === e.currentTarget) self.setState({ open: false }); } },
        h('div', { class: 'dn-panel', role: 'dialog', 'aria-label': 'Rollar və ssenarilər' },
          h('div', { class: 'dn-head' }, h('strong', null, 'Rollar və ssenarilər'), h('button', { type: 'button', class: 'dn-x', onClick: function () { self.setState({ open: false }); } }, 'Bağla')),
          h('button', { type: 'button', class: 'dn-ih', onClick: function () { open(ih); } }, '‹ İdarə Heyəti panelinə qayıt'),
          h('div', { class: 'dn-nav' },
            h('button', { type: 'button', onClick: function () { open(prev); } }, '‹ Əvvəlki'),
            h('span', null, i >= 0 ? (i + 1) + ' / ' + L.length : L.length + ' ssenari'),
            h('button', { type: 'button', onClick: function () { open(next); } }, 'Növbəti ›')),
          h('input', { class: 'dn-q', type: 'search', placeholder: 'Axtar: sürücü, texnik, Leyla...', 'aria-label': 'Rol axtar', value: this.state.q || '',
            ref: function (el) { self.qEl = el; }, onInput: function (e) { self.setState({ q: e.currentTarget.value }); } }),
          h('div', { class: 'dn-list' }, rows.length ? rows : h('div', { class: 'dn-empty' }, 'Belə rol tapılmadı.')),
          h('div', { class: 'dn-foot' }, 'Təqdimat rejimi: bütün rollar açıqdır. Rolla giriş edəndə hər kəs yalnız öz bölmələrini görür. Ad və rəqəmlər nümunədir.'))));
  };
  var dnBox = document.createElement('div'); dnBox.id = 'demonav'; document.body.appendChild(dnBox);
  function renderDemo() { render(null, dnBox); render(h(DemoNav), dnBox); }
  var gsBox = document.createElement('div'); gsBox.id = 'gsearch'; document.body.appendChild(gsBox);
  render(h(GSearch), gsBox);
  /* bələdçi (tour.js) üçün: ekrana keçid və "kimin gözü ilə" */
  window.MetroApp = { go: go, show: show, current: current, isPhone: isPhoneDevice, demoSet: demoSet, sess: sess };
  show();
})();
