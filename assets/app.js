(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const body = document.body;

  /* ---------------- 白昼 / 暗夜主题 ---------------- */
  const THEME_KEY = 'sumsig-doc-theme';
  const root = document.documentElement;
  const themeButton = $('theme-toggle');
  const themeMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function currentTheme() {
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }
  function syncThemeButton() {
    const dark = currentTheme() === 'dark';
    const label = dark ? '切换到浅色主题' : '切换到深色主题';
    if (themeButton) {
      themeButton.setAttribute('aria-label', label);
      themeButton.setAttribute('title', label);
      themeButton.setAttribute('aria-pressed', String(dark));
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0b1220' : '#ffffff');
  }
  function applyTheme(theme, persist) {
    root.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    if (persist) {
      try { localStorage.setItem(THEME_KEY, root.dataset.theme); } catch (_) { /* 存储禁用时仅本次生效 */ }
    }
    syncThemeButton();
  }
  if (!root.dataset.theme) root.dataset.theme = themeMedia && themeMedia.matches ? 'dark' : 'light';
  themeButton?.addEventListener('click', () => applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true));
  themeMedia?.addEventListener?.('change', event => {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (_) { /* 忽略 */ }
    if (!saved) applyTheme(event.matches ? 'dark' : 'light', false);
  });
  syncThemeButton();

  /* ---------------- 移动端目录 ---------------- */
  const sidebar = $('sidebar');
  const menuButton = $('menu-button');
  const backdrop = $('nav-backdrop');
  function setNav(open) {
    if (!sidebar || !menuButton) return;
    sidebar.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    if (backdrop) backdrop.hidden = !open;
    body.style.overflow = open ? 'hidden' : '';
  }
  menuButton?.addEventListener('click', () => setNav(!sidebar.classList.contains('is-open')));
  backdrop?.addEventListener('click', () => setNav(false));
  sidebar?.addEventListener('click', event => {
    if (event.target.closest('a')) setNav(false);
  });

  /* ---------------- 本页目录 ---------------- */
  const toc = $('toc');
  const content = $('content');
  const tocLinks = [];
  if (toc && content) {
    const headings = [...content.querySelectorAll('h2, h3')].filter(heading => heading.textContent.trim());
    if (headings.length >= 2) {
      const title = document.createElement('p');
      title.className = 'toc-title';
      title.textContent = '本页目录';
      const list = document.createElement('ul');
      list.className = 'toc-list';
      headings.forEach((heading, index) => {
        if (!heading.id) heading.id = `section-${index + 1}`;
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.className = `toc-link${heading.tagName === 'H3' ? ' is-sub' : ''}`;
        link.href = `#${heading.id}`;
        link.textContent = heading.textContent.trim();
        li.append(link);
        list.append(li);
        tocLinks.push({ link, heading });
      });
      toc.append(title, list);
      let ticking = false;
      const updateActive = () => {
        ticking = false;
        let active = null;
        for (const item of tocLinks) {
          if (item.heading.getBoundingClientRect().top <= 130) active = item;
          else break;
        }
        tocLinks.forEach(item => item.link.classList.toggle('is-active', item === active));
      };
      document.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateActive);
      }, { passive: true });
      updateActive();
    } else {
      toc.hidden = true;
    }
  }

  /* ---------------- 大图查看 ---------------- */
  const lightbox = $('lightbox');
  const lightboxImage = $('lightbox-img');
  const lightboxCaption = $('lightbox-caption');
  function openLightbox(href, caption, alt) {
    if (!lightbox) return;
    lightboxImage.src = href;
    lightboxImage.alt = alt || '';
    lightboxCaption.textContent = caption || '';
    lightboxCaption.hidden = !caption;
    lightbox.hidden = false;
    body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImage.removeAttribute('src');
    body.style.overflow = '';
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-zoom]');
    if (!link) return;
    event.preventDefault();
    const image = link.querySelector('img');
    openLightbox(link.href, link.dataset.caption || link.closest('figure')?.querySelector('figcaption')?.textContent || '', image?.alt || '');
  });
  lightbox?.addEventListener('click', event => {
    if (event.target === lightbox || event.target.closest('.lightbox-close')) closeLightbox();
  });

  /* ---------------- 文档搜索 ---------------- */
  const searchModal = $('search-modal');
  const searchInput = $('search-input');
  const searchResults = $('search-results');
  let searchIndex = null;
  let searchActive = 0;
  let currentResults = [];
  const quickSuggestions = [
    ['开始使用', 'start.html'],
    ['上架新商品', 'howto-products.html'],
    ['处理订单', 'howto-orders.html'],
    ['工长返利结算', 'howto-payout.html'],
    ['识货之君', 'keeper.html'],
    ['商家站', 'partner.html']
  ];
  const plain = value => String(value || '').replace(/\s+/g, ' ').trim();
  async function loadIndex() {
    if (searchIndex) return searchIndex;
    const response = await fetch('assets/search-index.json');
    if (!response.ok) throw new Error('搜索索引加载失败');
    searchIndex = await response.json();
    return searchIndex;
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function snippetOf(text, terms, length = 78) {
    const source = plain(text);
    const lower = source.toLowerCase();
    let at = -1;
    for (const term of terms) {
      const position = lower.indexOf(term.toLowerCase());
      if (position >= 0 && (at < 0 || position < at)) at = position;
    }
    if (at < 0) at = 0;
    const start = Math.max(0, at - 26);
    const part = source.slice(start, start + length);
    return (start > 0 ? '…' : '') + part + (start + length < source.length ? '…' : '');
  }
  function renderSearch(html) {
    if (!searchResults) return;
    searchResults.innerHTML = html;
  }
  function renderSuggestions() {
    renderSearch(`<div class="search-empty">输入关键词开始搜索，或直接查看：</div>` +
      quickSuggestions.map(([label, file]) => `<a class="search-result" href="${file}"><strong>${label}</strong></a>`).join(''));
  }
  function runSearch() {
    const query = searchInput.value.trim().toLowerCase();
    if (!query) { currentResults = []; renderSuggestions(); return; }
    const terms = query.split(/\s+/).filter(Boolean);
    const results = [];
    for (const page of searchIndex || []) {
      const title = `${page.title} ${page.navTitle || ''}`.toLowerCase();
      const headingText = (page.headings || []).join(' ').toLowerCase();
      const haystack = `${title} ${page.group} ${headingText} ${page.text}`.toLowerCase();
      if (!terms.every(term => haystack.includes(term))) continue;
      let score = 0;
      for (const term of terms) {
        if (title.includes(term)) score += 30;
        if ((page.navTitle || '').toLowerCase().includes(term)) score += 20;
        if (headingText.includes(term)) score += 8;
        score += 1;
      }
      results.push({ page, score });
    }
    results.sort((a, b) => b.score - a.score);
    currentResults = results.slice(0, 12).map(item => item.page);
    searchActive = 0;
    if (!currentResults.length) {
      renderSearch(`<div class="search-empty">没有找到包含「${escapeHtml(searchInput.value.trim())}」的内容，换个说法试试。</div>`);
      return;
    }
    renderSearch(currentResults.map((page, index) => `
      <a class="search-result${index === 0 ? ' is-active' : ''}" href="${page.file}">
        <strong>${escapeHtml(page.title)}</strong>
        <small>${escapeHtml(page.group || '操作手册')}</small>
        <p>${escapeHtml(snippetOf(page.text, terms))}</p>
      </a>`).join(''));
  }
  function openSearch() {
    if (!searchModal) return;
    searchModal.hidden = false;
    body.style.overflow = 'hidden';
    if (!searchIndex) {
      renderSearch('<div class="search-empty">正在加载搜索索引…</div>');
      loadIndex().then(runSearch).catch(() => renderSearch('<div class="search-empty">搜索索引加载失败，请刷新页面后重试。</div>'));
    } else {
      runSearch();
    }
    setTimeout(() => searchInput.focus(), 30);
  }
  function closeSearch() {
    if (!searchModal) return;
    searchModal.hidden = true;
    body.style.overflow = '';
  }
  $('search-open')?.addEventListener('click', openSearch);
  $('search-close')?.addEventListener('click', closeSearch);
  searchModal?.addEventListener('click', event => { if (event.target === searchModal) closeSearch(); });
  searchInput?.addEventListener('input', runSearch);
  searchInput?.addEventListener('keydown', event => {
    if (!currentResults.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      searchActive = (searchActive + (event.key === 'ArrowDown' ? 1 : -1) + currentResults.length) % currentResults.length;
      searchResults.querySelectorAll('.search-result[href]').forEach((item, index) => item.classList.toggle('is-active', index === searchActive));
    }
    if (event.key === 'Enter') {
      const page = currentResults[searchActive];
      if (page) window.location.href = page.file;
    }
  });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (searchModal?.hidden) openSearch(); else closeSearch();
      return;
    }
    if (event.key === 'Escape') {
      if (!searchModal?.hidden) closeSearch();
      if (!lightbox?.hidden) closeLightbox();
      if (sidebar?.classList.contains('is-open')) setNav(false);
    }
  });

  /* ---------------- 回到顶部 ---------------- */
  const toTop = $('to-top');
  if (toTop) {
    const toggleTop = () => toTop.classList.toggle('is-visible', window.scrollY > 420);
    document.addEventListener('scroll', toggleTop, { passive: true });
    toggleTop();
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
})();
