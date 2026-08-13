export default function GroupFrame({ group, onMouseDown, onDoubleClick, onDelete, onResizeMouseDown }) {
  return (
    <div
      className="group-frame"
      style={{
        left: `${group.x}px`,
        top: `${group.y}px`,
        width: `${group.w}px`,
        height: `${group.h}px`,
        borderColor: group.color,
        backgroundColor: `${group.color}0d`,
      }}
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
    >
      <div className="group-header" style={{ color: group.color }}>
        <span>📁</span> {group.title}
        {onDelete && (
          <button
            type="button"
            className="group-delete"
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
          >
            ✕
          </button>
        )}
      </div>
      {onResizeMouseDown && <span className="resize-handle" title="Resize group" onMouseDown={onResizeMouseDown} />}
    </div>
  );
}
