import React from 'react';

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
    } else if (/^#{2,6}\s+/.test(trimmed)) {
      const hMatch = trimmed.match(/^(#{2,6})\s+(.*)$/);
      const level = hMatch[1].length;
      const Tag = `h${level}`;
      blocks.push(<Tag key={key++}>{parseInline(hMatch[2])}</Tag>);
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
        <div key={key++} style={{ overflowX: 'auto', margin: '1rem 0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi} style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: '2px solid #e2e8f0', background: '#f8fafc', fontWeight: 700 }}>
                    {parseInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((cell, ci) => (
                    <td key={ci} style={{ padding: '0.55rem 0.75rem', borderBottom: '1px solid #e2e8f0' }}>
                      {parseInline(cell)}
                    </td>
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
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,6}\s+|>\s+|[-*]\s+|\d+\.\s+)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      blocks.push(<p key={key++}>{parseInline(paraLines.join(' '))}</p>);
    }
  }

  return blocks;
}
