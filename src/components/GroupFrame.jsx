import { FlatIcon } from '../icons';

export default function GroupFrame({ group, onMouseDown, onDoubleClick, onDelete, onResizeMouseDown, onLock }) {
  const accentColor = group.accentColor || group.color || '#00e5ff';
  const textColor = group.textColor || '#ffffff';

  return (
    <div
      className="group-frame"
      style={{
        left: `${group.x}px`,
        top: `${group.y}px`,
        width: `${group.w}px`,
        minHeight: `${group.h}px`,
        height: 'auto',
        borderColor: accentColor,
        backgroundColor: `${accentColor}0d`,
      }}
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
    >
      <div className="group-header" style={{ color: textColor }}>
        <FlatIcon name="folder" size={16} /> {group.title}
        {onLock && (
          <button
            type="button"
            className="group-lock"
            title={group.locked ? 'Unlock group' : 'Lock group'}
            onMouseDown={(event) => {
              event.stopPropagation();
            }}
            onClick={(event) => {
              event.stopPropagation();
              onLock();
            }}
          >
            <FlatIcon name={group.locked ? 'unlock' : 'lock'} size={12} />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            className="group-delete"
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
          >
            <FlatIcon name="close" size={12} />
          </button>
        )}
      </div>
      {onResizeMouseDown && <span className="resize-handle" title="Resize group" onMouseDown={onResizeMouseDown} />}
    </div>
  );
}
