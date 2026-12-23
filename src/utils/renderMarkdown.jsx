import React from 'react';

export function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function extractMarkdownHeadings(source) {
  const lines = String(source || '').replace(/\r\n/g, '\n').split('\n');
  const seen = new Map();
  const headings = [];
  for (const line of lines) {
    const m = line.trim().match(/^##\s+(.*)$/);
    if (!m) continue;
    const raw = m[1].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`~]/g, '').trim();
    if (!raw) continue;
    const base = slugifyHeading(raw) || 'section';
    const count = (seen.get(base) || 0) + 1;
    seen.set(base, count);
    const id = count > 1 ? `${base}-${count}` : base;
    headings.push({ id, text: raw });
  }
  return headings;
}

export function splitMarkdownByH2(source) {
  const lines = String(source || '').replace(/\r\n/g, '\n').split('\n');
  const sections = [];
  const seen = new Map();
  let currentHeading = '';
  let currentId = 'overview';
  let buffer = [];

  const flush = () => {
    // Trim leading/trailing blank lines and standalone horizontal rules at card boundaries
    while (buffer.length > 0 && (!buffer[0].trim() || buffer[0].trim() === '---' || buffer[0].trim() === '***')) {
      buffer.shift();
    }
    while (buffer.length > 0 && (!buffer[buffer.length - 1].trim() || buffer[buffer.length - 1].trim() === '---' || buffer[buffer.length - 1].trim() === '***')) {
      buffer.pop();
    }
    const body = buffer.join('\n').trim();
    if (currentHeading && /^faqs?$/i.test(currentHeading) && !body) {
      return;
    }
    if (currentHeading || body) {
      sections.push({ id: currentId, heading: currentHeading, body });
    }
  };

  for (const line of lines) {
    const m = line.trim().match(/^##\s+(.*)$/);
    if (m) {
      flush();
      const raw = m[1].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`~]/g, '').trim();
      const base = slugifyHeading(raw) || 'section';
      const count = (seen.get(base) || 0) + 1;
      seen.set(base, count);
      currentId = count > 1 ? `${base}-${count}` : base;
      currentHeading = raw;
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  flush();
  return sections;
}

function parseInline(text) {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|~~[^~]+~~|<u>[\s\S]*?<\/u>|<a\s+[^>]+>[\s\S]*?<\/a>|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/gi;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      parts.push(<del key={key++}>{token.slice(2, -2)}</del>);
    } else if (token.toLowerCase().startsWith('<u>') && token.toLowerCase().endsWith('</u>')) {
      parts.push(<u key={key++}>{token.slice(3, -4)}</u>);
    } else if (/^<a\s+/i.test(token)) {
      const aMatch = token.match(/^<a\s+([^>]+)>([\s\S]*?)<\/a>$/i);
      const attrs = aMatch?.[1] || '';
      const label = aMatch?.[2] || '';
      const hrefMatch = attrs.match(/href\s*=\s*["']([^"']+)["']/i);
      const relMatch = attrs.match(/rel\s*=\s*["']([^"']+)["']/i);
      const href = (hrefMatch?.[1] || '').trim();
      const isExternal = /^https?:\/\//i.test(href);
      const safeHref = isExternal || href.startsWith('/') || href.startsWith('#') ? href : '#';
      const isNofollow = /\bnofollow\b/i.test(relMatch?.[1] || '');
      const rel = isExternal
        ? (isNofollow ? 'nofollow noopener noreferrer' : 'noopener noreferrer')
        : (isNofollow ? 'nofollow' : undefined);
      parts.push(
        <a key={key++} href={safeHref} target={isExternal ? '_blank' : undefined} rel={rel}>
          {label}
        </a>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(<code key={key++}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith('[')) {
      const mid = token.indexOf('](');
      const label = token.slice(1, mid);
      const rawTarget = token.slice(mid + 2, -1).trim();
      const targetMatch = rawTarget.match(/^([^\s"]+)\s*(?:"([^"]*)")?$/);
      const href = (targetMatch ? targetMatch[1] : rawTarget).trim();
      const relFlag = (targetMatch?.[2] || '').trim().toLowerCase();
      const isExternal = /^https?:\/\//i.test(href);
      const safeHref = isExternal || href.startsWith('/') || href.startsWith('#') ? href : '#';
      const isNofollow = relFlag === 'nofollow';
      const rel = isExternal
        ? (isNofollow ? 'nofollow noopener noreferrer' : 'noopener noreferrer')
        : (isNofollow ? 'nofollow' : undefined);
      parts.push(
        <a key={key++} href={safeHref} target={isExternal ? '_blank' : undefined} rel={rel}>
          {label}
        </a>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function extractTagText(html, regex) {
  const m = html.match(regex);
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : '';
}

function safeUrl(url, fallback = '#') {
  const val = String(url || '').trim();
  return /^(https?:\/\/|\/|#)/i.test(val) ? val : fallback;
}

function renderHtmlCtaBlock(html, key) {
  const isHorizontal = /horizontal-cta-banner/i.test(html);
  const imgSrcMatch = html.match(/<img[^>]*src\s*=\s*["']([^"']+)["']/i);
  const imgAltMatch = html.match(/<img[^>]*alt\s*=\s*["']([^"']*)["']/i);
  const imgSrc = imgSrcMatch?.[1]?.trim() || '';
  const safeImgSrc = /^(https?:\/\/|\/|data:image\/)/i.test(imgSrc) ? imgSrc : '';
  const badge = extractTagText(html, /class\s*=\s*["'][^"']*(?:cta-badge-tag|cta-badge)[^"']*["'][^>]*>([\s\S]*?)<\/div|span>/i)
    || extractTagText(html, /<span[^>]*class\s*=\s*["'][^"']*cta-badge[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)
    || extractTagText(html, /<div[^>]*class\s*=\s*["'][^"']*cta-badge[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
  const title = extractTagText(html, /<h3[^>]*>([\s\S]*?)<\/h3>/i);
  const desc = extractTagText(html, /<p[^>]*>([\s\S]*?)<\/p>/i);
  const bullets = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim()).filter(Boolean);
  const linkMatch = html.match(/<a[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
  const href = safeUrl(linkMatch?.[1], '/');
  const btnText = linkMatch ? linkMatch[2].replace(/<svg[\s\S]*?<\/svg>/gi, '').replace(/<[^>]+>/g, '').trim() : 'Get Started';
  const guarantee = extractTagText(html, /class\s*=\s*["'][^"']*(?:cta-guarantee-lbl|guarantee)[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);

  if (isHorizontal) {
    return (
      <div key={key} className="blog-md-cta-horizontal">
        <div className="blog-md-cta-content">
          {badge && <span className="blog-md-cta-badge">{badge}</span>}
          {title && <h3>{title}</h3>}
          {desc && <p>{desc}</p>}
        </div>
        <div className="blog-md-cta-action">
          <a href={href} className="blog-md-cta-btn" target={/^https?:\/\//i.test(href) ? '_blank' : undefined} rel={/^https?:\/\//i.test(href) ? 'noopener noreferrer' : undefined}>
            {btnText} →
          </a>
          {guarantee && <span className="blog-md-cta-guarantee">{guarantee}</span>}
        </div>
      </div>
    );
  }

  return (
    <div key={key} className="blog-md-cta-card">
      {safeImgSrc && (
        <div className="blog-md-cta-media">
          <img src={safeImgSrc} alt={imgAltMatch?.[1] || title || 'Featured'} loading="lazy" decoding="async" />
        </div>
      )}
      <div className="blog-md-cta-body">
        {badge && <span className="blog-md-cta-badge">{badge}</span>}
        {title && <h3>{title}</h3>}
        {desc && <p>{desc}</p>}
        {bullets.length > 0 && (
          <ul className="blog-md-cta-bullets">
            {bullets.map((b, idx) => <li key={idx}>{b}</li>)}
          </ul>
        )}
        <div className="blog-md-cta-foot">
          <a href={href} className="blog-md-cta-btn" target={/^https?:\/\//i.test(href) ? '_blank' : undefined} rel={/^https?:\/\//i.test(href) ? 'noopener noreferrer' : undefined}>
            {btnText} →
          </a>
          {guarantee && <span className="blog-md-cta-guarantee">{guarantee}</span>}
        </div>
      </div>
    </div>
  );
}

export function renderMarkdown(source, options = {}) {
  const inlineImages = options?.inlineImages && typeof options.inlineImages === 'object' ? options.inlineImages : {};
  const lines = String(source || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  const headingSeen = new Map();
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed === '---' || trimmed === '***') {
      blocks.push(<hr key={key++} className="blog-md-hr" />);
      i += 1;
    } else if (/^<div\b[^>]*class\s*=\s*["'][^"']*(?:blog-embedded-cta|horizontal-cta-banner)[^"']*["']/i.test(trimmed)) {
      const htmlLines = [];
      let depth = 0;
      while (i < lines.length) {
        const cur = lines[i];
        htmlLines.push(cur);
        const opens = (cur.match(/<div\b/gi) || []).length;
        const closes = (cur.match(/<\/div>/gi) || []).length;
        depth += opens - closes;
        i += 1;
        if (depth <= 0) break;
      }
      blocks.push(renderHtmlCtaBlock(htmlLines.join('\n'), key++));
    } else if (/^#{2,6}\s+/.test(trimmed)) {
      const hMatch = trimmed.match(/^(#{2,6})\s+(.*)$/);
      const level = hMatch[1].length;
      const Tag = `h${level}`;
      let id;
      if (level === 2) {
        const plain = hMatch[2].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`~]/g, '').trim();
        const base = slugifyHeading(plain) || 'section';
        const count = (headingSeen.get(base) || 0) + 1;
        headingSeen.set(base, count);
        id = count > 1 ? `${base}-${count}` : base;
      }
      blocks.push(<Tag key={key++} id={id}>{parseInline(hMatch[2])}</Tag>);
      i += 1;
    } else if (/^!\[([^\]]*)\]\(([^)]+)\)$/.test(trimmed)) {
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      const alt = imgMatch[1] || '';
      const rawSrc = imgMatch[2].trim();
      const src = rawSrc.startsWith('media://') ? (inlineImages[rawSrc.slice(8)] || '') : rawSrc;
      const safeSrc = /^(https?:\/\/|\/|data:image\/)/i.test(src) ? src : '';
      if (safeSrc) {
        blocks.push(
          <figure key={key++} className="blog-md-figure">
            <img src={safeSrc} alt={alt} loading="lazy" decoding="async" />
          </figure>
        );
      }
      i += 1;
    } else if (trimmed.startsWith('## ')) {
      blocks.push(<h3 key={key++}>{parseInline(trimmed.slice(3))}</h3>);
      i += 1;
    } else if (trimmed.startsWith('# ')) {
      blocks.push(<h3 key={key++}>{parseInline(trimmed.slice(2))}</h3>);
      i += 1;
    } else if (trimmed.startsWith('> ')) {
      blocks.push(<blockquote key={key++}>{parseInline(trimmed.slice(2))}</blockquote>);
      i += 1;
    } else if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
      const parseRow = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
      const headers = parseRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={key++} className="blog-md-table-wrap">
          <table className="blog-md-table">
            <thead>
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi}>{parseInline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((cell, ci) => (
                    <td key={ci}>{parseInline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    } else if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(<li key={items.length}>{parseInline(lines[i].trim().replace(/^[-*]\s+/, ''))}</li>);
        i += 1;
      }
      blocks.push(<ul key={key++}>{items}</ul>);
    } else if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(<li key={items.length}>{parseInline(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>);
        i += 1;
      }
      blocks.push(<ol key={key++}>{items}</ol>);
    } else {
      const paraLines = [trimmed];
      i += 1;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,6}\s+|>\s+|[-*]\s+|\d+\.\s+|---\s*$|\*\*\*\s*$|<div\b[^>]*class\s*=\s*["'][^"']*(?:blog-embedded-cta|horizontal-cta-banner))/i.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      blocks.push(<p key={key++}>{parseInline(paraLines.join(' '))}</p>);
    }
  }

  return blocks;
}

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inlineMdToHtml(text = '') {
  const regex = /(\*\*[^*]+\*\*|~~[^~]+~~|<u>[\s\S]*?<\/u>|<a\s+[^>]+>[\s\S]*?<\/a>|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/gi;
  let out = '';
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) out += escHtml(text.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      out += `<strong>${escHtml(token.slice(2, -2))}</strong>`;
    } else if (token.startsWith('~~') && token.endsWith('~~')) {
      out += `<del>${escHtml(token.slice(2, -2))}</del>`;
    } else if (token.toLowerCase().startsWith('<u>') && token.toLowerCase().endsWith('</u>')) {
      out += `<u>${escHtml(token.slice(3, -4))}</u>`;
    } else if (/^<a\s+/i.test(token)) {
      const aMatch = token.match(/^<a\s+([^>]+)>([\s\S]*?)<\/a>$/i);
      const attrs = aMatch?.[1] || '';
      const label = aMatch?.[2] || '';
      const href = (attrs.match(/href\s*=\s*["']([^"']+)["']/i)?.[1] || '#').trim();
      const isNofollow = /\bnofollow\b/i.test(attrs);
      out += `<a href="${escHtml(href)}"${isNofollow ? ' data-rel="nofollow"' : ''}>${escHtml(label)}</a>`;
    } else if (token.startsWith('*') && token.endsWith('*')) {
      out += `<em>${escHtml(token.slice(1, -1))}</em>`;
    } else if (token.startsWith('`') && token.endsWith('`')) {
      out += `<code>${escHtml(token.slice(1, -1))}</code>`;
    } else if (token.startsWith('[')) {
      const mid = token.indexOf('](');
      const label = token.slice(1, mid);
      const rawTarget = token.slice(mid + 2, -1).trim();
      const targetMatch = rawTarget.match(/^([^\s"]+)\s*(?:"([^"]*)")?$/);
      const href = (targetMatch ? targetMatch[1] : rawTarget).trim();
      const isNofollow = (targetMatch?.[2] || '').trim().toLowerCase() === 'nofollow';
      out += `<a href="${escHtml(href)}"${isNofollow ? ' data-rel="nofollow"' : ''}>${escHtml(label)}</a>`;
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) out += escHtml(text.slice(lastIndex));
  return out;
}

export function markdownToEditableHtml(source, options = {}) {
  const inlineImages = options?.inlineImages && typeof options.inlineImages === 'object' ? options.inlineImages : {};
  const lines = String(source || '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i += 1;
      continue;
    }
    if (trimmed === '---' || trimmed === '***') {
      html.push('<hr />');
      i += 1;
    } else if (/^#{1,6}\s+/.test(trimmed)) {
      const m = trimmed.match(/^(#{1,6})\s+(.*)$/);
      const lvl = Math.max(2, Math.min(6, m[1].length));
      html.push(`<h${lvl}>${inlineMdToHtml(m[2])}</h${lvl}>`);
      i += 1;
    } else if (/^!\[([^\]]*)\]\(([^)]+)\)$/.test(trimmed)) {
      const m = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      const alt = m[1] || '';
      const rawSrc = m[2].trim();
      const resolved = rawSrc.startsWith('media://') ? (inlineImages[rawSrc.slice(8)] || '') : rawSrc;
      if (/^(https?:\/\/|\/|data:image\/)/i.test(resolved)) {
        html.push(
          `<figure class="blog-md-figure" data-media-src="${escHtml(rawSrc)}" data-media-alt="${escHtml(alt)}" contenteditable="false"><img src="${escHtml(resolved)}" alt="${escHtml(alt)}" /></figure>`
        );
      }
      i += 1;
    } else if (trimmed.startsWith('> ')) {
      html.push(`<blockquote>${inlineMdToHtml(trimmed.slice(2))}</blockquote>`);
      i += 1;
    } else if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
      const parseRow = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
      const headers = parseRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      const ths = headers.map(h => `<th>${inlineMdToHtml(h)}</th>`).join('');
      const trs = rows.map(r => `<tr>${r.map(c => `<td>${inlineMdToHtml(c)}</td>`).join('')}</tr>`).join('');
      html.push(`<table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`);
    } else if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(`<li>${inlineMdToHtml(lines[i].trim().replace(/^[-*]\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ul>${items.join('')}</ul>`);
    } else if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${inlineMdToHtml(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
        i += 1;
      }
      html.push(`<ol>${items.join('')}</ol>`);
    } else {
      const para = [trimmed];
      i += 1;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,6}\s+|>\s+|[-*]\s+|\d+\.\s+|---\s*$|\*\*\*\s*$)/i.test(lines[i].trim())
      ) {
        para.push(lines[i].trim());
        i += 1;
      }
      html.push(`<p>${inlineMdToHtml(para.join(' '))}</p>`);
    }
  }

  return html.join('');
}

function serializeInlineNode(node) {
  if (!node) return '';
  if (node.nodeType === 3) return node.nodeValue || '';
  if (node.nodeType !== 1) return '';
  const tag = node.tagName.toLowerCase();
  if (tag === 'br') return '\n';
  const inner = Array.from(node.childNodes).map(serializeInlineNode).join('');
  if (tag === 'strong' || tag === 'b') return inner ? `**${inner}**` : '';
  if (tag === 'em' || tag === 'i') return inner ? `*${inner}*` : '';
  if (tag === 'u') return inner ? `<u>${inner}</u>` : '';
  if (tag === 'del' || tag === 's' || tag === 'strike') return inner ? `~~${inner}~~` : '';
  if (tag === 'code') return inner ? `\`${inner}\`` : '';
  if (tag === 'a') {
    const href = node.getAttribute('href') || '#';
    const isNofollow = (node.getAttribute('data-rel') || node.getAttribute('rel') || '').includes('nofollow');
    return isNofollow ? `[${inner}](${href} "nofollow")` : `[${inner}](${href})`;
  }
  if (tag === 'img') {
    const src = node.getAttribute('data-media-src') || node.getAttribute('src') || '';
    const alt = node.getAttribute('alt') || 'image';
    return src ? `![${alt}](${src})` : '';
  }
  return inner;
}

export function htmlToMarkdown(rootEl) {
  if (!rootEl) return '';
  const blocks = [];
  for (const child of Array.from(rootEl.childNodes)) {
    if (child.nodeType === 3) {
      const txt = (child.nodeValue || '').trim();
      if (txt) blocks.push(txt);
      continue;
    }
    if (child.nodeType !== 1) continue;
    const tag = child.tagName.toLowerCase();
    if (tag === 'hr') {
      blocks.push('---');
    } else if (/^h[1-6]$/.test(tag)) {
      const lvl = Math.max(2, Number(tag[1]));
      const text = Array.from(child.childNodes).map(serializeInlineNode).join('').trim();
      if (text) blocks.push(`${'#'.repeat(lvl)} ${text}`);
    } else if (tag === 'blockquote') {
      const text = Array.from(child.childNodes).map(serializeInlineNode).join('').trim();
      if (text) blocks.push(`> ${text}`);
    } else if (tag === 'figure') {
      const img = child.querySelector('img');
      const rawSrc = child.getAttribute('data-media-src') || img?.getAttribute('src') || '';
      const alt = child.getAttribute('data-media-alt') || img?.getAttribute('alt') || 'image';
      if (rawSrc) blocks.push(`![${alt}](${rawSrc})`);
    } else if (tag === 'img') {
      const rawSrc = child.getAttribute('data-media-src') || child.getAttribute('src') || '';
      const alt = child.getAttribute('alt') || 'image';
      if (rawSrc) blocks.push(`![${alt}](${rawSrc})`);
    } else if (tag === 'ul') {
      const items = Array.from(child.querySelectorAll(':scope > li'))
        .map(li => `- ${Array.from(li.childNodes).map(serializeInlineNode).join('').trim()}`)
        .filter(line => line !== '- ');
      if (items.length) blocks.push(items.join('\n'));
    } else if (tag === 'ol') {
      const items = Array.from(child.querySelectorAll(':scope > li'))
        .map((li, idx) => `${idx + 1}. ${Array.from(li.childNodes).map(serializeInlineNode).join('').trim()}`)
        .filter(line => !/^\d+\.\s*$/.test(line));
      if (items.length) blocks.push(items.join('\n'));
    } else if (tag === 'table') {
      const rows = Array.from(child.querySelectorAll('tr')).map(tr =>
        Array.from(tr.querySelectorAll('th, td')).map(cell =>
          Array.from(cell.childNodes).map(serializeInlineNode).join('').trim().replace(/\|/g, '\\|')
        )
      ).filter(r => r.length > 0);
      if (rows.length > 0) {
        const header = `| ${rows[0].join(' | ')} |`;
        const sep = `| ${rows[0].map(() => '---').join(' | ')} |`;
        const body = rows.slice(1).map(r => `| ${r.join(' | ')} |`);
        blocks.push([header, sep, ...body].join('\n'));
      }
    } else {
      const text = Array.from(child.childNodes).map(serializeInlineNode).join('').trim();
      if (text) blocks.push(text);
    }
  }
  return blocks.join('\n\n');
}
