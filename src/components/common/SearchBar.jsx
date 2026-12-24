import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Sparkles, ArrowRight, Folder } from 'lucide-react';
import { useCatalogData } from '../../utils/catalogOverrides';

function isSubsequence(needle, haystack) {
  let ni = 0;
  for (let hi = 0; hi < haystack.length && ni < needle.length; hi += 1) {
    if (haystack[hi] === needle[ni]) ni += 1;
  }
  return ni === needle.length;
}

export function scoreToolMatch(tool, rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return 1;
  const name = String(tool?.name || '').toLowerCase();
  const cat = String(tool?.category || '').toLowerCase();
  const tagline = String(tool?.tagline || '').toLowerCase();
  const tasks = Array.isArray(tool?.tasks) ? tool.tasks.join(' ').toLowerCase() : '';
  const features = Array.isArray(tool?.features) ? tool.features.join(' ').toLowerCase() : '';

  if (name === q) return 1000;
  if (name.startsWith(q)) return 850 - Math.min(name.length, 100);
  if (name.split(/[\s.-]+/).some((w) => w.startsWith(q))) return 700;
  if (name.includes(q)) return 550;
  if (cat.startsWith(q)) return 420;
  if (cat.includes(q)) return 360;
  if (tagline.includes(q) || tasks.includes(q) || features.includes(q)) return 260;
  if (q.length >= 2 && isSubsequence(q, name)) return 140;
  return 0;
}

export default function SearchBar({
  placeholder = "Search AI tools, tasks, categories, or 'What do you want to build?'...",
  size = "lg",
  showChips = true,
  autoFocus = false,
  initialQuery = "",
  className = ""
}) {
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { tools, categories } = useCatalogData();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim();
    if (!q) return { tools: [], categories: [] };
    const matchedTools = tools
      .map((tool) => ({ tool, score: scoreToolMatch(tool, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((entry) => entry.tool);

    const lower = q.toLowerCase();
    const matchedCats = categories
      .filter((c) => String(c?.name || '').toLowerCase().includes(lower))
      .slice(0, 2);

    return { tools: matchedTools, categories: matchedCats };
  }, [query, tools, categories]);

  const flatItems = useMemo(() => {
    const items = [];
    suggestions.tools.forEach((t) => items.push({ type: 'tool', to: `/tool/${t.slug}`, label: t.name, item: t }));
    suggestions.categories.forEach((c) => items.push({ type: 'category', to: `/categories/${c.slug}`, label: c.name, item: c }));
    if (query.trim()) {
      items.push({ type: 'search', to: `/search?q=${encodeURIComponent(query.trim())}`, label: query.trim() });
    }
    return items;
  }, [suggestions, query]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (activeIndex >= 0 && flatItems[activeIndex]) {
      setOpen(false);
      navigate(flatItems[activeIndex].to);
      return;
    }
    if (query.trim()) {
      setOpen(false);
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleKeyDown = (e) => {
    if (!open || flatItems.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? flatItems.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const handleChipClick = (term) => {
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  const quickTags = [
    "Code Assistant",
    "SEO Writer",
    "Image Gen",
    "Voice Clone",
    "Free Tools",
    "Video Editor"
  ];

  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className={`search-container ${className}`} style={{ width: '100%', maxWidth: '780px', margin: '0 auto', position: 'relative' }}>
      <form onSubmit={handleSearch} style={{ position: 'relative', width: '100%' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '16px',
            padding: size === 'lg' ? '0.5rem 0.75rem 0.5rem 1.25rem' : '0.35rem 0.5rem 0.35rem 0.875rem',
            boxShadow: '0 6px 20px rgba(15, 23, 42, 0.08)',
            transition: 'all 0.25s ease'
          }}
          className="search-input-wrapper"
        >
          <Search
            size={size === 'lg' ? 22 : 18}
            style={{ color: '#818cf8', flexShrink: 0, marginRight: '0.875rem' }}
          />

          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              if (query.trim()) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoFocus={autoFocus}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={showDropdown ? 'search-suggestions-listbox' : undefined}
            style={{
              flex: 1,
              minWidth: 0,
              width: '100%',
              textOverflow: 'ellipsis',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#0f172a',
              fontSize: size === 'lg' ? '1.0625rem' : '0.9375rem',
              fontWeight: '500'
            }}
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setOpen(false);
              }}
              aria-label="Clear search"
              style={{
                background: 'rgba(15, 23, 42, 0.06)',
                border: 'none',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748b',
                cursor: 'pointer',
                marginRight: '0.5rem'
              }}
            >
              <X size={14} />
            </button>
          )}

          <button
            type="submit"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              background: '#4f46e5',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: size === 'lg' ? '0.625rem 1.25rem' : '0.45rem 0.875rem',
              fontSize: size === 'lg' ? '0.9375rem' : '0.8125rem',
              fontWeight: '600',
              cursor: 'pointer',
              boxShadow: 'none',
              transition: 'all 0.2s ease',
              flexShrink: 0
            }}
          >
            <span>Search</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {showDropdown && (
          <div id="search-suggestions-listbox" className="search-suggestions-dropdown" role="listbox">
            {suggestions.tools.length === 0 && suggestions.categories.length === 0 ? (
              <div className="search-suggestion-empty">
                No instant matches for "{query.trim()}". Press Enter to search directory
              </div>
            ) : (
              <>
                {suggestions.tools.map((tool, idx) => (
                  <button
                    key={tool.id || tool.slug}
                    type="button"
                    role="option"
                    aria-selected={activeIndex === idx}
                    className={`search-suggestion-item${activeIndex === idx ? ' is-active' : ''}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setOpen(false);
                      navigate(`/tool/${tool.slug}`);
                    }}
                  >
                    <span className="search-suggestion-thumb">
                      {tool.logo ? (
                        <img src={tool.logo} alt={`${tool.name} logo`} width="28" height="28" />
                      ) : (
                        <span>{(tool.name || 'A')[0]}</span>
                      )}
                    </span>
                    <span className="search-suggestion-meta">
                      <strong>{tool.name}</strong>
                      <span>{tool.category || 'AI Tool'}{tool.pricingType ? ` · ${tool.pricingType}` : ''}</span>
                    </span>
                    <ArrowRight size={14} className="search-suggestion-arrow" />
                  </button>
                ))}

                {suggestions.categories.map((cat, cIdx) => {
                  const itemIdx = suggestions.tools.length + cIdx;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      role="option"
                      aria-selected={activeIndex === itemIdx}
                      className={`search-suggestion-item${activeIndex === itemIdx ? ' is-active' : ''}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setOpen(false);
                        navigate(`/categories/${cat.slug}`);
                      }}
                    >
                      <span className="search-suggestion-thumb is-cat">
                        <Folder size={15} />
                      </span>
                      <span className="search-suggestion-meta">
                        <strong>{cat.name}</strong>
                        <span>Category</span>
                      </span>
                      <ArrowRight size={14} className="search-suggestion-arrow" />
                    </button>
                  );
                })}
              </>
            )}

            <button
              type="button"
              className={`search-suggestion-footer${activeIndex === flatItems.length - 1 ? ' is-active' : ''}`}
              onMouseDown={(e) => {
                e.preventDefault();
                setOpen(false);
                navigate(`/search?q=${encodeURIComponent(query.trim())}`);
              }}
            >
              <Search size={14} />
              <span>Search all results for "{query.trim()}"</span>
            </button>
          </div>
        )}
      </form>

      {showChips && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginTop: '0.875rem',
            flexWrap: 'wrap',
            justifyContent: 'center'
          }}
        >
          <span style={{ fontSize: '0.8125rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Sparkles size={13} style={{ color: '#818cf8' }} />
            Popular:
          </span>
          {quickTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleChipClick(tag)}
              style={{
                background: '#ffffff',
                border: '1px solid #dbe3ee',
                borderRadius: '9999px',
                padding: '0.2rem 0.65rem',
                fontSize: '0.75rem',
                color: '#475569',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(99, 102, 241, 0.12)';
                e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.3)';
                e.currentTarget.style.color = '#4338ca';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#ffffff';
                e.currentTarget.style.borderColor = '#dbe3ee';
                e.currentTarget.style.color = '#475569';
              }}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
