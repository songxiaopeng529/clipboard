import type { ClipItem } from '../../shared/types';

interface Props {
  item: ClipItem;
  index: number;
  active: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onTogglePin: () => void;
  onRemove: () => void;
}

function formatTime(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return '刚刚';
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  const d = Math.floor(h / 24);
  return `${d} 天前`;
}

function previewText(text: string, maxLen = 100): string {
  const oneLine = text.replace(/\s+/g, ' ').trim();
  return oneLine.length > maxLen ? oneLine.slice(0, maxLen) + '...' : oneLine;
}

export function ItemRow({
  item,
  index,
  active,
  onClick,
  onMouseEnter,
  onTogglePin,
  onRemove,
}: Props) {
  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <div
      className={`row${active ? ' active' : ''}`}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
    >
      <div className="index">{index < 9 ? index + 1 : ''}</div>

      {item.type === 'image' && item.preview ? (
        <img className="thumb" src={item.preview} alt="image" />
      ) : null}

      <div className="content">
        {item.type === 'text' ? (
          <div className="text">{previewText(item.text || '')}</div>
        ) : (
          <div className="text">[图片]</div>
        )}
        <div className="meta">
          {formatTime(item.lastUsedAt)}
          {item.useCount > 0 ? ` · 使用 ${item.useCount} 次` : ''}
          {item.pinned ? ' · 📌' : ''}
        </div>
      </div>

      <div className="actions" onClick={stop}>
        <button title="置顶" onClick={onTogglePin}>
          {item.pinned ? '取消置顶' : '置顶'}
        </button>
        <button title="删除" onClick={onRemove}>
          删除
        </button>
      </div>
    </div>
  );
}
