// What's new / About window (two tabs of one window).
// Opened by any element with data-info-open="whatsnew" or "about" (the Maintenance bar and the footer),
// or by the address ending in #whatsnew or #about. The notes come from /api/whatsnew (doc/whats_new.md).
(function () {
  'use strict';
  var back = document.getElementById('infoBack');
  if (!back) return;
  var body = document.getElementById('infoBody');
  var title = document.getElementById('infoTitle');
  var badge = document.getElementById('versionBadge');
  var SEEN_KEY = 'nxb_seen_version';
  var TITLES = { whatsnew: "What's new", about: 'About NXBlogger' };
  var data = null, tab = 'whatsnew', lastFocus = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // **bold**, *italic* and `code` of the notes; everything else is shown as plain text
  function inlineMd(t) {
    return esc(t)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }

  function getSeen() { try { return localStorage.getItem(SEEN_KEY); } catch (e) { return null; } }
  function setSeen(v) { try { localStorage.setItem(SEEN_KEY, v); } catch (e) { /* private mode */ } }

  if (badge && getSeen() !== badge.dataset.version) badge.classList.add('new');

  function load() {
    if (data) return Promise.resolve(data);
    return fetch('/api/whatsnew', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (d) { data = d; return d; })
      .catch(function () { return null; });
  }

  function whatsNewHtml(d) {
    if (!d || !d.entries || !d.entries.length) return '<p class="info-intro">No notes are available.</p>';
    var html = '<p class="info-intro">Short notes of new features and fixes, newest first. ' +
               'Each version is one day of development.</p>';
    d.entries.forEach(function (e) {
      var nice = new Date(e.date + 'T00:00:00Z').toLocaleDateString('en-GB',
        { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      html += '<div class="wn-version"><span class="wn-vnum">' + esc(e.version) + '</span>' +
              '<span class="wn-vdate">' + esc(nice) + '</span></div>';
      if (e.headline) html += '<div class="wn-headline">' + inlineMd(e.headline) + '</div>';
      html += '<ul class="wn-notes">' + e.items.map(function (i) {
        return '<li>' + (i.lead ? '<b>' + inlineMd(i.lead) + '</b>' + (i.text ? ' — ' : '') : '') +
               inlineMd(i.text) + '</li>';
      }).join('') + '</ul>';
    });
    html += '<p class="wn-foot">The technical history is in CHANGELOG.md in the ' +
            '<a href="https://github.com/oh2gax/nxblogger" target="_blank" rel="noopener">GitHub repository</a>.</p>';
    return html;
  }

  function render() {
    title.textContent = TITLES[tab];
    back.querySelectorAll('.info-tab').forEach(function (b) {
      var on = b.dataset.tab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (tab === 'about') {
      body.innerHTML = '';
      body.appendChild(document.getElementById('aboutTemplate').content.cloneNode(true));
      return;
    }
    body.innerHTML = '<p class="info-intro">Loading…</p>';
    load().then(function (d) {
      if (tab !== 'whatsnew') return;            // switched tab while loading
      body.innerHTML = d ? whatsNewHtml(d) : '<p class="info-intro">The notes could not be loaded.</p>';
      if (d && d.version) {
        setSeen(d.version);
        if (badge) badge.classList.remove('new');
      }
    });
  }

  function open(which) {
    tab = which === 'about' ? 'about' : 'whatsnew';
    lastFocus = document.activeElement;
    back.hidden = false;
    document.body.classList.add('info-open');
    render();
    body.scrollTop = 0;
    document.getElementById('infoClose').focus();
  }

  function close() {
    back.hidden = true;
    document.body.classList.remove('info-open');
    if (/^#(about|whatsnew)$/.test(location.hash)) {
      history.replaceState(null, '', location.pathname + location.search);
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-info-open]');
    if (opener) { e.preventDefault(); open(opener.dataset.infoOpen); return; }
    var t = e.target.closest('.info-tab');
    if (t && back.contains(t)) { tab = t.dataset.tab; render(); body.scrollTop = 0; }
  });
  document.getElementById('infoClose').addEventListener('click', close);
  back.addEventListener('click', function (e) { if (e.target === back) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !back.hidden) close(); });

  var m = /^#(about|whatsnew)$/.exec(location.hash);
  if (m) open(m[1]);
})();
