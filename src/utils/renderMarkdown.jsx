import React from 'react';

function parseInline(text) {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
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
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(<code key={key++}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith('[')) {
      const mid = token.indexOf('](');
      const label = token.slice(1, mid);
      const href = token.slice(mid + 2, -1).trim();
      const safeHref = /^https?:\/\//i.test(href) || href.startsWith('/') ? href : '#';
      parts.push(
        <a key={key++} href={safeHref} target="_blank" rel="noopener noreferrer">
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

export function renderMarkdown(source) {
  const lines = String(source || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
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
      blocks.push(<hr key={key++} style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '1.5rem 0' }} />);
      i += 1;
    } else if (trimmed.startsWith('### ')) {
      blocks.push(<h4 key={key++}>{parseInline(trimmed.slice(4))}</h4>);
      i += 1;
    } else if (/^!\[([^\]]*)\]\(([^)]+)\)$/.test(trimmed)) {
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      const alt = imgMatch[1] || '';
      const src = imgMatch[2].trim();
      const safeSrc = /^(https?:\/\/|\/|data:image\/)/i.test(src) ? src : '';
      if (safeSrc) {
        blocks.push(
          <figure key={key++} style={{ margin: '1.15rem 0', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            <img src={safeSrc} alt={alt} loading="lazy" decoding="async" style={{ width: '100%', height: 'auto', display: 'block' }} />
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
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,3}\s+|>\s+|[-*]\s+|\d+\.\s+)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      blocks.push(<p key={key++}>{parseInline(paraLines.join(' '))}</p>);
    }
  }

  return blocks;
}
