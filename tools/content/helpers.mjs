// 文档内容里反复使用的 HTML 小部件。
export const figure = (name, alt, caption, { pins = [], legend = [], className = '' } = {}) => {
  const pinHtml = pins.map(([number, left, top]) =>
    `<span class="pin" style="left:${left}%;top:${top}%" aria-hidden="true">${number}</span>`).join('');
  const legendHtml = legend.length
    ? `<ul class="pin-legend">${legend.map((text, index) => `<li><b>${index + 1}</b><span>${text}</span></li>`).join('')}</ul>`
    : '';
  return `<figure class="figure${className ? ` ${className}` : ''}">
    <div class="shot-wrap">
      <a class="shot-link" href="assets/images/${name}.webp" data-zoom data-caption="${alt}">
        <img src="assets/images/${name}.webp" alt="${alt}" loading="lazy" width="1440" height="900">
      </a>${pinHtml}
    </div>
    <figcaption>${caption}</figcaption>
  </figure>${legendHtml}`;
};

export const callout = (title, html, kind = '') =>
  `<div class="callout${kind ? ` is-${kind}` : ''}"><div class="callout-title">${title}</div>${html}</div>`;

export const steps = items =>
  `<ol class="steps">${items.map(item => `<li>${item}</li>`).join('')}</ol>`;

export const table = (headers, rows) => `<div class="table-wrap"><table>
    <thead><tr>${headers.map(header => `<th>${header}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;

export const cards = items => `<div class="cards">${items.map(([title, text, href]) =>
  `<a class="card" href="${href}"><strong>${title}</strong><p>${text}</p></a>`).join('')}</div>`;

// 小程序员工端示意图：竖版手机截图，按网格排布；单张时居中。
export const phoneRow = (items, single = false) =>
  `<div class="phone-grid${single ? ' is-single' : ''}">${items.map(([name, caption]) =>
    `<figure class="phone-figure">
      <a class="phone-link" href="assets/images/${name}.webp" data-zoom data-caption="${caption}">
        <img src="assets/images/${name}.webp" alt="${caption}" loading="lazy" width="780" height="1688">
      </a>
      <figcaption>${caption}</figcaption>
    </figure>`).join('')}</div>`;
