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
  Screen.prototype.componentDidMount = function () { if (this.logic.componentDidMount) this.logic.componentDidMount(); };
  Screen.prototype.componentWillUnmount = function () {
    if (this.unsub) this.unsub();
    this.logic.__rerender = null;
    if (this.logic.componentWillUnmount) this.logic.componentWillUnmount();
  };
  Screen.prototype.render = function () {
    var p = prep(this.props.name), vals;
    try { vals = this.logic.renderVals() || {}; }
    catch (e) { console.error(this.props.name, e); vals = {}; }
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
        card('Telefon', 'Mobil tətbiq', 'Sədr, əməkdaş, sürücü, rəis və yeni işçi gözü ilə'),
        card('Emeliyyat_Merkezi', 'Əməliyyat mərkəzi', 'Böyük ekran üçün canlı hadisə lövhəsi'),
        card('Admin_Muracietler', 'HR və admin paneli', 'Müraciətlər, elanlar, vakansiyalar, məlumat idxalı'),
        h('a', { href: 'teqdimat.html', class: 'lc' }, h('strong', null, 'Təqdimat'), h('span', null, '14 slayd: problem, həll, AI köməkçi, yol xəritəsi'))),
      h('p', { class: 'lnote' }, 'Bütün ad və rəqəmlər nümunədir. Telefonda açanda tətbiq birbaşa mobil görünüşdə başlayır.'),
      h('div', { class: 'lreset' }, h('button', { onClick: function (ev) { if (window.MetroDB) { window.MetroDB.reset(); ev.currentTarget.textContent = 'Demo sıfırlandı'; } } }, 'Demonu sıfırla'),
        h('span', null, 'Demoda edilən bütün əməliyyatlar (müraciətlər, təsdiqlər, mesajlar) bu brauzerdə yadda qalır. Yeni təqdimatdan əvvəl sıfırlayın.')));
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
    if (!n) return isPhoneDevice() ? 'Telefon' : '';
    return SCREENS[n] ? n : '';
  }
  function layout(name) {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var box = document.getElementById('box');
    if (!box) return;
    if (!name) { box.style.cssText = ''; document.body.className = 'is-landing'; return; }
    var s = SCREENS[name], sc, ph = s.h;
    if (s.phone && isPhoneDevice() && vw <= vh) {
      sc = vw / s.w; ph = Math.max(vh / sc, 520);
      document.body.className = 'is-phone';
    } else if (s.phone) {
      sc = Math.min(1, (vh - 32) / s.h);
      document.body.className = 'is-phone-desk';
    } else {
      sc = Math.min(1, vw / s.w);
      document.body.className = isPhoneDevice() ? 'is-wide is-wide-phone' : 'is-wide';
    }
    stage.style.setProperty('--ph', ph + 'px');
    box.style.width = (s.w * sc) + 'px';
    box.style.height = (ph * sc) + 'px';
    var inner = box.firstElementChild;
    if (inner) { inner.style.width = s.w + 'px'; inner.style.transform = 'scale(' + sc + ')'; }
  }
  function show() {
    var name = current();
    styleTag.textContent = name ? SCREENS[name].css : '';
    document.title = name ? SCREENS[name].title + ' · MetroM' : 'MetroM · demo';
    render(null, stage);
    if (!name) { render(h('div', { id: 'box' }, h(Landing)), stage); }
    else {
      var back = depth() > 0, sd = SCREENS[name], home = null;
      if (!isPhoneDevice()) home = h('a', { href: '#', class: 'home', 'data-back': '1' }, back ? '‹ Geri' : '‹ Başlanğıc');
      else if (!sd.phone) home = h('div', { class: 'wbar' }, h('a', { href: '#', 'data-back': '1' }, back ? '‹ Geri' : '‹ Rol seçimi'),
        h('span', null, 'Bu ekran kompüter üçündür. Telefonu üfüqi çevirin və ya barmaqla böyüdün.'));
      render(h('div', { id: 'wrap' }, h('div', { id: 'box' }, h('div', { class: 'inner' }, h(Screen, { name: name, key: name }))), home), stage);
    }
    layout(name);
    window.scrollTo(0, 0);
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
    var m2 = href && href.match(/^#([A-Za-z0-9_\-]+)$/);
    if (!m && m2) m = m2;
    if (m) { e.preventDefault(); go(ALIAS[m[1]] === '' ? '' : m[1]); }
    else if (href === '#') { e.preventDefault(); go(''); }
  });
  window.addEventListener('popstate', show);
  window.addEventListener('hashchange', function () { if (!history.state) history.replaceState({ mdepth: 0 }, '', location.href); show(); });
  window.addEventListener('resize', function () { layout(current()); });
  show();
})();
