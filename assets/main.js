/* 博客交互：主题切换 / 标签筛选 / 站内搜索 / 吸顶阴影 */
(function () {
  'use strict';

  /* ---------- 主题 ---------- */
  var root = document.documentElement;

  function activeTheme() {
    var set = root.getAttribute('data-theme');
    if (set) return set;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = activeTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      btn.setAttribute('aria-label', next === 'dark' ? '切换到浅色' : '切换到深色');
    });
  });

  /* ---------- 图片加载失败降级 ---------- */
  document.querySelectorAll('.prose img').forEach(function (img) {
    var fail = function () {
      if (img.dataset.failed) return;
      img.dataset.failed = '1';
      img.classList.add('is-broken');
      var alt = img.getAttribute('alt') || '图片';
      var box = document.createElement('span');
      box.className = 'img-missing';
      box.textContent = '图片未能加载：' + alt;
      img.replaceWith(box);
    };
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener('error', fail);
  });

  /* ---------- 顶栏吸顶阴影 ---------- */
  var head = document.querySelector('.site-head');
  if (head) {
    var onScroll = function () {
      head.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 列表筛选 ---------- */
  var list = document.getElementById('postList');
  if (!list) return;

  var items = [].slice.call(list.querySelectorAll('.post-item'));
  var empty = document.getElementById('empty');
  var chips = [].slice.call(document.querySelectorAll('.chip'));
  var search = document.getElementById('search');

  var state = { tag: 'all', q: '' };

  function apply() {
    var shown = 0;
    items.forEach(function (li) {
      var tags = (li.dataset.tags || '').split(/\s+/).filter(Boolean);
      var text = li.dataset.text || '';
      var okTag = state.tag === 'all' || tags.indexOf(state.tag) !== -1;
      var okQ = !state.q || text.indexOf(state.q) !== -1;
      var show = okTag && okQ;
      li.hidden = !show;
      if (show) shown++;
    });
    if (empty) empty.hidden = shown !== 0;
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) {
        c.classList.toggle('is-active', c === chip);
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      state.tag = chip.dataset.tag;
      apply();
    });
  });

  if (search) {
    var t;
    search.addEventListener('input', function () {
      clearTimeout(t);
      var v = search.value.trim().toLowerCase();
      t = setTimeout(function () {
        state.q = v;
        apply();
      }, 120);
    });
    // 快捷键：/ 聚焦搜索
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== search) {
        e.preventDefault();
        search.focus();
      }
    });
  }

  apply();
})();
