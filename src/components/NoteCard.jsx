import { FlatIcon } from '../icons';

export default function NoteCard({ note, onMouseDown, onDoubleClick, onDelete, onResizeMouseDown, onLock }) {
  const accentColor = note.accentColor || note.color || '#ef4444';
  const textColor = note.textColor || '#fecdd3';

  return (
    <div
      className="note-card"
      style={{
        left: `${note.x}px`,
        top: `${note.y}px`,
        width: `${note.w ?? 420}px`,
        minHeight: `${note.h ?? 180}px`,
        height: 'auto',
        backgroundColor: `${accentColor}cc`,
        borderColor: accentColor,
      }}
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
    >
      <div className="note-card-header">
        <h3 style={{ color: textColor }}>{note.title}</h3>
        {onLock && (
          <button
            type="button"
            className="note-lock"
            title={note.locked ? 'Unlock note' : 'Lock note'}
            onMouseDown={(event) => {
              event.stopPropagation();
            }}
            onClick={(event) => {
              event.stopPropagation();
              onLock();
            }}
          >
            <FlatIcon name={note.locked ? 'unlock' : 'lock'} size={12} />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            className="note-delete"
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
          >
            <FlatIcon name="close" size={12} />
          </button>
        )}
      </div>
      <p style={{ color: textColor }}>{note.text}</p>
      {onResizeMouseDown && <span className="resize-handle" title="Resize note" onMouseDown={onResizeMouseDown} />}
    </div>
  );
}
