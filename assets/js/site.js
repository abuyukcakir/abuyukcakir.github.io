/* Katartik Çaydanlık — small, dependency-free site behaviour. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Theme toggle ---------- */
  $$('.js-theme-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      var giscus = $('iframe.giscus-frame');
      if (giscus) {
        giscus.contentWindow.postMessage({ giscus: { setConfig: { theme: next } } }, 'https://giscus.app');
      }
    });
  });

  /* ---------- Table of contents: sticky side column + inline box ---------- */
  var tocSource = $('[data-toc-source]');
  var tocBoxes = $$('[data-toc], [data-toc-side]');
  if (tocSource && tocBoxes.length) {
    var heads = $$('h2[id], h3[id]', tocSource);
    if (heads.length >= 2) {
      tocBoxes.forEach(function (box) {
        var list = $('ol', box);
        heads.forEach(function (h) {
          var li = document.createElement('li');
          if (h.tagName === 'H3') li.className = 'toc__sub';
          var a = document.createElement('a');
          a.href = '#' + h.id;
          a.textContent = h.textContent;
          li.appendChild(a);
          list.appendChild(li);
        });
        box.hidden = false;
      });

      // Highlight the section being read in the side column.
      var sideLinks = $$('[data-toc-side] a');
      var current = null;
      var spy = function () {
        var active = heads[0];
        for (var i = 0; i < heads.length; i++) {
          if (heads[i].getBoundingClientRect().top < 140) active = heads[i]; else break;
        }
        if (active === current) return;
        current = active;
        sideLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + active.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      };
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { spy(); ticking = false; });
      }, { passive: true });
      spy();
    }
  }

  /* ---------- Copy link ---------- */
  $$('.js-copy-link').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var label = $('span', btn);
      var done = function () {
        var old = label.textContent;
        label.textContent = 'Kopyalandı';
        setTimeout(function () { label.textContent = old; }, 1800);
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(btn.getAttribute('data-url')).then(done);
      }
    });
  });

  /* ---------- Archive tag filter (also driven by #tag in the URL) ---------- */
  var filterButtons = $$('.tag--filter');
  if (filterButtons.length) {
    var applyFilter = function (tag) {
      filterButtons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === tag));
      });
      $$('.post-item[data-tags]').forEach(function (item) {
        var tags = item.getAttribute('data-tags').split(' ');
        item.hidden = tag !== '' && tags.indexOf(tag) === -1;
      });
      $$('.post-year').forEach(function (year) {
        year.hidden = $$('.post-item:not([hidden])', year).length === 0;
      });
    };
    var fromHash = function () {
      var slug = decodeURIComponent(location.hash.slice(1));
      var match = filterButtons.filter(function (b) { return b.getAttribute('data-slug') === slug; })[0];
      applyFilter(match ? match.getAttribute('data-filter') : '');
    };
    filterButtons.forEach(function (b) {
      b.addEventListener('click', function () {
        var tag = b.getAttribute('data-filter');
        history.replaceState(null, '', tag ? '#' + b.getAttribute('data-slug') : location.pathname);
        applyFilter(tag);
      });
    });
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  /* ---------- Search ---------- */
  var dialog = $('#search');
  var input = $('#search-input');
  var results = $('#search-results');
  var index = null;
  var lastFocus = null;

  var fold = function (s) {
    return s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
  };
  var escapeHtml = function (s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  };

  var loadIndex = function () {
    if (index) return Promise.resolve(index);
    return fetch(input.getAttribute('data-index'))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        index = data.map(function (p) {
          p._title = fold(p.title);
          p._text = fold(p.text);
          p._tags = fold((p.tags || []).join(' '));
          return p;
        });
        return index;
      });
  };

  var snippet = function (text, folded, q) {
    var i = folded.indexOf(q);
    if (i < 0) return escapeHtml(text.slice(0, 140)) + '…';
    var start = Math.max(0, i - 60);
    var before = escapeHtml(text.slice(start, i));
    var hit = escapeHtml(text.slice(i, i + q.length));
    var after = escapeHtml(text.slice(i + q.length, i + q.length + 80));
    return (start > 0 ? '…' : '') + before + '<mark>' + hit + '</mark>' + after + '…';
  };

  var render = function () {
    var q = fold(input.value.trim());
    if (q.length < 2) { results.innerHTML = ''; return; }
    loadIndex().then(function (posts) {
      var terms = q.split(/\s+/);
      var scored = posts.map(function (p) {
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var t = terms[i];
          var inTitle = p._title.indexOf(t) > -1, inTags = p._tags.indexOf(t) > -1, inText = p._text.indexOf(t) > -1;
          if (!inTitle && !inTags && !inText) return null;
          score += (inTitle ? 10 : 0) + (inTags ? 4 : 0) + (inText ? 1 : 0);
        }
        return { p: p, score: score };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 8);

      if (!scored.length) {
        results.innerHTML = '<li class="search-dialog__empty">Sonuç bulunamadı.</li>';
        return;
      }
      results.innerHTML = scored.map(function (s) {
        return '<li><a href="' + s.p.url + '"><span class="search-result__title">' + escapeHtml(s.p.title) +
          '</span><span class="search-result__snippet">' + snippet(s.p.text, s.p._text, terms[0]) + '</span></a></li>';
      }).join('');
    });
  };

  var openSearch = function () {
    lastFocus = document.activeElement;
    dialog.hidden = false;
    document.body.style.overflow = 'hidden';
    input.focus();
    input.select();
    loadIndex();
  };
  var closeSearch = function () {
    dialog.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };

  if (dialog) {
    $$('.js-search-open').forEach(function (b) { b.addEventListener('click', openSearch); });
    $$('.js-search-close').forEach(function (b) { b.addEventListener('click', closeSearch); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) closeSearch(); });
    input.addEventListener('input', render);
    document.addEventListener('keydown', function (e) {
      var typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      if (e.key === 'Escape' && !dialog.hidden) closeSearch();
      else if ((e.key === '/' && !typing) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        openSearch();
      } else if (!dialog.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        var links = $$('a', results);
        if (!links.length) return;
        e.preventDefault();
        var i = links.indexOf(document.activeElement);
        i = e.key === 'ArrowDown' ? Math.min(i + 1, links.length - 1) : i - 1;
        if (i < 0) input.focus(); else links[i].focus();
      }
    });
  }
})();
