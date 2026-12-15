// 生成双兴供应链 · 管理后台操作手册（纯静态站点，可直接发布到 GitHub Pages）。
// 用法：node tools/build.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { site, nav, pages } from './content.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const bySlug = new Map(pages.map(page => [page.slug, page]));
const assetVersion = async name => createHash('sha256')
  .update(await fs.readFile(path.join(ROOT, 'assets', name)))
  .digest('hex')
  .slice(0, 8);
const styleVersion = await assetVersion('style.css');
const appVersion = await assetVersion('app.js');

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

const flatNav = nav.flatMap(group => group.items.map(slug => ({ slug, group: group.title })));
const orderIndex = new Map(flatNav.map((item, index) => [item.slug, index]));

function sidebar(currentSlug) {
  const groups = nav.map(group => {
    const links = group.items.map(slug => {
      const page = bySlug.get(slug);
      if (!page) throw new Error('导航引用了不存在的页面：' + slug);
      const active = slug === currentSlug;
      return `<a class="nav-link${active ? ' is-active' : ''}" href="${page.file}"${active ? ' aria-current="page"' : ''}>${escapeHtml(page.navTitle || page.title)}</a>`;
    }).join('\n');
    return `<section class="nav-group">
        <div class="nav-group-title">${escapeHtml(group.title)}</div>
        <nav class="nav-links" aria-label="${escapeHtml(group.title)}">${links}</nav>
      </section>`;
  }).join('\n');
  return `<a class="brand" href="index.html" aria-label="返回手册首页">
        <img class="brand-logo" src="assets/logo.png" alt="" width="42" height="42">
        <span class="brand-text"><strong>SUMSIG</strong><small>管理后台操作手册</small></span>
      </a>
      <nav class="sidebar-nav" aria-label="手册目录">${groups}</nav>
      <div class="sidebar-foot">
        <span class="doc-version">更新于 ${escapeHtml(site.updatedAt)}</span>
        <a class="sidebar-repo" href="${site.repoUrl}" target="_blank" rel="noopener">GitHub 仓库 ↗</a>
      </div>`;
}

function topbar(page, group) {
  const crumbs = page.layout === 'home'
    ? `<span class="crumb-current">操作手册</span>`
    : `<a href="index.html">首页</a><span class="crumb-sep">/</span><span>${escapeHtml(group || '')}</span><span class="crumb-sep">/</span><span class="crumb-current">${escapeHtml(page.title)}</span>`;
  return `<button class="menu-button" id="menu-button" type="button" aria-label="打开目录" aria-controls="sidebar" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
      <nav class="breadcrumb" aria-label="当前位置">${crumbs}</nav>
      <div class="topbar-actions">
        <span class="demo-badge" title="${escapeHtml(page.badgeTitle || '页面中所有姓名、电话、金额等均为虚构演示数据')}">${escapeHtml(page.badge || '演示数据')}</span>
        <button class="search-button" id="search-open" type="button" aria-label="搜索文档">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg>
          <span>搜索文档</span><kbd>Ctrl K</kbd>
        </button>
        <button class="theme-toggle" id="theme-toggle" type="button" aria-label="切换到深色主题" title="切换到深色主题">
          <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 7 7 0 1 0 20 15.5z"></path></svg>
          <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg>
        </button>
      </div>`;
}

function pageNav(currentSlug) {
  const index = orderIndex.get(currentSlug);
  const prev = flatNav[index - 1];
  const next = flatNav[index + 1];
  if (!prev && !next) return '';
  const link = (item, dir) => {
    if (!item) return '<span class="pager-card is-empty"></span>';
    const page = bySlug.get(item.slug);
    return `<a class="pager-card pager-${dir}" href="${page.file}">
        <small>${dir === 'prev' ? '← 上一页' : '下一页 →'}</small>
        <strong>${escapeHtml(page.navTitle || page.title)}</strong>
      </a>`;
  };
  return `<nav class="pager" aria-label="上下页">${link(prev, 'prev')}${link(next, 'next')}</nav>`;
}

function renderPage(page) {
  const isHome = page.layout === 'home';
  const group = flatNav.find(item => item.slug === page.slug)?.group || '';
  const toc = isHome ? '' : '<aside class="toc" id="toc" aria-label="本页目录"></aside>';
  const description = page.description || `${page.title}｜双兴供应链管理后台操作手册`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(page.title)} · ${escapeHtml(site.name)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#ffffff">
  <script>
    (function () {
      try {
        var key = 'sumsig-doc-theme';
        var saved = localStorage.getItem(key);
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.dataset.theme = saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light');
      } catch (error) { /* 浏览器禁用本地存储时按浅色显示 */ }
    })();
  </script>
  <link rel="icon" href="assets/logo.png">
  <link rel="stylesheet" href="assets/style.css?v=${styleVersion}">
</head>
<body class="page-${page.slug}">
  <a class="skip-link" href="#content">跳到正文</a>
  <div class="app">
    <aside class="sidebar" id="sidebar" aria-label="手册目录">
      ${sidebar(page.slug)}
    </aside>
    <div class="view">
      <header class="topbar">
        ${topbar(page, group)}
      </header>
      <div class="page-wrap${isHome ? ' is-home' : ''}">
        <main id="content" class="content${isHome ? ' home' : ''}">
          ${isHome ? '' : `<header class="doc-head">
            <p class="eyebrow">${escapeHtml(page.eyebrow || group || '操作手册')}</p>
            <h1>${escapeHtml(page.title)}</h1>
            ${page.lead ? `<p class="lead">${escapeHtml(page.lead)}</p>` : ''}
          </header>`}
          ${page.body}
          ${isHome ? '' : pageNav(page.slug)}
        </main>
        ${toc}
      </div>
      <footer class="site-footer">
        <span>${escapeHtml(site.name)} · ${escapeHtml(site.company)}</span>
        <span>除特别注明外，截图使用虚构演示数据 · 更新于 ${escapeHtml(site.updatedAt)}</span>
        <a href="${site.repoUrl}" target="_blank" rel="noopener">GitHub</a>
      </footer>
    </div>
  </div>
  <div class="nav-backdrop" id="nav-backdrop" hidden></div>
  <div class="lightbox" id="lightbox" hidden role="dialog" aria-modal="true" aria-label="查看大图">
    <button class="lightbox-close" type="button" aria-label="关闭大图">×</button>
    <figure class="lightbox-figure">
      <img id="lightbox-img" alt="">
      <figcaption id="lightbox-caption"></figcaption>
    </figure>
  </div>
  <div class="search-modal" id="search-modal" hidden role="dialog" aria-modal="true" aria-label="搜索文档">
    <div class="search-panel">
      <div class="search-head">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="m16 16 4.5 4.5"></path></svg>
        <input id="search-input" type="search" placeholder="搜索功能、操作或页面名称…" autocomplete="off" aria-label="搜索关键词">
        <button class="search-close" id="search-close" type="button" aria-label="关闭搜索">Esc</button>
      </div>
      <div class="search-results" id="search-results" aria-live="polite"></div>
      <p class="search-hint">例如：上架商品、工长返利、结算、合作商、识货之君</p>
    </div>
  </div>
  <button class="to-top" id="to-top" type="button" aria-label="回到顶部">↑</button>
  <script src="assets/app.js?v=${appVersion}" defer></script>
</body>
</html>
`;
}

function stripHtml(html) {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function searchIndex() {
  return pages.map(page => {
    const headings = [...String(page.body).matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)].map(match => stripHtml(match[1]));
    const text = stripHtml(page.body).slice(0, 2600);
    return {
      title: page.title,
      navTitle: page.navTitle || page.title,
      file: page.file,
      group: flatNav.find(item => item.slug === page.slug)?.group || '',
      headings,
      text
    };
  });
}

await fs.mkdir(path.join(ROOT, 'assets'), { recursive: true });
for (const page of pages) {
  await fs.writeFile(path.join(ROOT, page.file), renderPage(page), 'utf8');
}
await fs.writeFile(path.join(ROOT, 'assets', 'search-index.json'), JSON.stringify(searchIndex()), 'utf8');
console.log(`已生成 ${pages.length} 个页面`);
