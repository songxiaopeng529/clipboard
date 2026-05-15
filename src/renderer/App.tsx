import { useEffect, useMemo, useRef, useState } from 'react';
import type { ClipItem } from '../shared/types';
import { ItemRow } from './components/ItemRow';

export function App() {
  const [items, setItems] = useState<ClipItem[]>([]);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const refresh = async () => {
    const list = await window.cliboard.list();
    setItems(list);
  };

  // Initial load + subscribe to background changes
  useEffect(() => {
    refresh();
    const off = window.cliboard.onItemsChanged(refresh);
    return off;
  }, []);

  // When window gains focus (re-shown), reload + reset state.
  useEffect(() => {
    const onFocus = () => {
      refresh();
      setQuery('');
      setActive(0);
      inputRef.current?.focus();
    };
    window.addEventListener('focus', onFocus);
    onFocus();
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter((it) => {
      if (it.type === 'text') return it.text?.toLowerCase().includes(q);
      return false;
    });
  }, [items, query]);

  // Clamp active when filtered list shrinks
  useEffect(() => {
    if (active >= filtered.length) setActive(Math.max(0, filtered.length - 1));
  }, [filtered.length, active]);

  // Scroll active row into view
  useEffect(() => {
    const node = listRef.current?.querySelector('.row.active') as HTMLElement | null;
    node?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const pick = (id: string) => {
    window.cliboard.pick(id);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const it = filtered[active];
      if (it) pick(it.id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      window.cliboard.hide();
    } else if (/^[1-9]$/.test(e.key) && (e.metaKey || e.ctrlKey || query === '')) {
      // Use number key only when not typing into search (or with modifier)
      if (query === '' || e.metaKey || e.ctrlKey) {
        const idx = parseInt(e.key, 10) - 1;
        const it = filtered[idx];
        if (it) {
          e.preventDefault();
          pick(it.id);
        }
      }
    }
  };

  return (
    <div className="app" onKeyDown={onKeyDown}>
      <div className="search">
        <span className="icon">⌕</span>
        <input
          ref={inputRef}
          autoFocus
          placeholder="搜索剪贴板历史..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
        />
      </div>

      <div className="list" ref={listRef}>
        {filtered.length === 0 ? (
          <div className="empty">
            <div>暂无内容</div>
            <div style={{ fontSize: 11 }}>复制一些东西就会出现在这里</div>
          </div>
        ) : (
          filtered.map((it, i) => (
            <ItemRow
              key={it.id}
              item={it}
              index={i}
              active={i === active}
              onClick={() => pick(it.id)}
              onMouseEnter={() => setActive(i)}
              onTogglePin={() => window.cliboard.togglePin(it.id)}
              onRemove={() => window.cliboard.remove(it.id)}
            />
          ))
        )}
      </div>

      <div className="footer">
        <span>
          <span className="kbd">↑↓</span> 选择 <span className="kbd">↵</span> 粘贴{' '}
          <span className="kbd">esc</span> 关闭
        </span>
        <span>{filtered.length} 项</span>
      </div>
    </div>
  );
}
