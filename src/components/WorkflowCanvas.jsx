import GroupFrame from './GroupFrame';
import NoteCard from './NoteCard';
import { NODE_WIDTH } from '../hooks/useWorkflowCanvas';

export default function WorkflowCanvas({
  state,
  selectedConnectionId,
  setSelectedConnectionId,
  activeConnection,
  viewportRef,
  canvasRef,
  connectionPaths,
  handleViewportPointerDown,
  handleNodeDragStart,
  handleGroupDragStart,
  handleNoteDragStart,
  handleNodeResizeStart,
  handleGroupResizeStart,
  handleNoteResizeStart,
  handlePortMouseDown,
  handleWheel,
  onNodeDoubleClick,
  onGroupDoubleClick,
  onNoteDoubleClick,
  onDeleteNode,
  onDeleteGroup,
  onDeleteNote,
}) {
  return (
    <div
      id="viewport"
      ref={viewportRef}
      className="viewport"
      onMouseDown={handleViewportPointerDown}
      onWheel={handleWheel}
    >
      <div id="canvas" ref={canvasRef}>
        <svg id="svg-layer">
          {connectionPaths.map((conn) => (
            <path
              key={conn.id}
              d={conn.path}
              className={`connection ${selectedConnectionId === conn.id ? 'selected' : ''}`}
              onClick={(event) => {
                event.stopPropagation();
                setSelectedConnectionId(conn.id);
              }}
            />
          ))}

          {activeConnection && (
            <path
              d={(() => {
                const { startX, startY, currentX, currentY } = activeConnection;
                const dx = Math.max(Math.abs(currentX - startX) * 0.5, 60);
                return `M ${startX} ${startY} C ${startX + dx} ${startY}, ${currentX - dx} ${currentY}, ${currentX} ${currentY}`;
              })()}
              className="connection"
              style={{ stroke: 'var(--accent-cyan)', strokeDasharray: '4' }}
            />
          )}
        </svg>

        <div id="groups-container">
          {state.groups.map((group) => (
            <GroupFrame
              key={group.id}
              group={group}
              onMouseDown={(event) => handleGroupDragStart(event, group.id)}
              onDoubleClick={() => onGroupDoubleClick(group)}
              onDelete={() => onDeleteGroup(group.id)}
              onResizeMouseDown={(event) => handleGroupResizeStart(event, group.id)}
            />
          ))}
        </div>

        <div id="notes-container">
          {state.notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onMouseDown={(event) => handleNoteDragStart(event, note.id)}
              onDoubleClick={() => onNoteDoubleClick(note)}
              onDelete={() => onDeleteNote(note.id)}
              onResizeMouseDown={(event) => handleNoteResizeStart(event, note.id)}
            />
          ))}
        </div>

        <div id="nodes-container">
          {state.nodes.map((node) => (
            <div
              key={node.id}
              id={node.id}
              className="node"
              style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${node.w ?? 240}px`,
                height: `${node.h ?? 180}px`,
              }}
              onDoubleClick={() => onNodeDoubleClick(node)}
            >
              <div className="port port-input" data-node-id={node.id} />
              <div className="node-header" onMouseDown={(event) => handleNodeDragStart(event, node.id)}>
                <div className="node-title-group">
                  <span className="node-icon">{node.icon}</span>
                  <span className="node-title">{node.title}</span>
                </div>
                <span className="node-delete" onClick={() => onDeleteNode(node.id)}>✕</span>
              </div>
              <div className="node-body">
                <div className="node-sub">{node.sub}</div>
                <div className="node-details">{node.details}</div>
              </div>
              <div
                className="port port-output"
                data-node-id={node.id}
                onMouseDown={(event) => handlePortMouseDown(event, node.id)}
              />
              <span
                className="resize-handle"
                title="Resize node"
                onMouseDown={(event) => handleNodeResizeStart(event, node.id)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
