export default function NoteCard({ note, onMouseDown, onDoubleClick, onDelete, onResizeMouseDown }) {
  return (
    <div
      className="note-card"
      style={{ left: `${note.x}px`, top: `${note.y}px`, width: `${note.w ?? 420}px`, height: `${note.h ?? 180}px` }}
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
    >
      <div className="note-card-header">
        <h3>{note.title}</h3>
        {onDelete && (
          <button
            type="button"
            className="note-delete"
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
          >
            ✕
          </button>
        )}
      </div>
      <p>{note.text}</p>
      {onResizeMouseDown && <span className="resize-handle" title="Resize note" onMouseDown={onResizeMouseDown} />}
    </div>
  );
}
