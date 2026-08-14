import GroupFrame from './GroupFrame';
import NoteCard from './NoteCard';
import { NODE_WIDTH } from '../hooks/useWorkflowCanvas';
import { FlatIcon } from '../icons';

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
  // update callbacks (for toggling locks)
  updateNode,
  updateGroup,
  updateNote,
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
          {/* canvas limit border */}
          <rect x={0} y={0} width={state.canvasW} height={state.canvasH} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={2} strokeDasharray="6" />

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
              onLock={() => updateGroup?.(group.id, { locked: !group.locked })}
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
              onLock={() => updateNote?.(note.id, { locked: !note.locked })}
            />
          ))}
        </div>

        <div id="nodes-container">
          {state.nodes.map((node) => {
            const accentColor = node.accentColor || node.color || '#00e5ff';
            const textColor = node.textColor || '#e2e8f0';
            const isImageNode = node.kind === 'image';

            return (
              <div
                key={node.id}
                id={node.id}
                className={`node ${isImageNode ? 'image-node' : ''}`}
                style={{
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                  width: `${node.w ?? 240}px`,
                  minHeight: `${node.h ?? 180}px`,
                  height: 'auto',
                  borderColor: isImageNode ? 'rgba(148, 163, 184, 0.45)' : accentColor,
                }}
                onDoubleClick={() => onNodeDoubleClick(node)}
                onMouseDown={(event) => {
                  if (event.target.closest('.node-delete') || event.target.closest('.node-lock')) return;
                  handleNodeDragStart(event, node.id);
                }}
              >
                <div className="port port-input" data-node-id={node.id} />
                {!isImageNode && (
                  <div className="node-header" onMouseDown={(event) => handleNodeDragStart(event, node.id)} style={{ borderBottomColor: accentColor }}>
                    <div className="node-title-group">
                      <span className="node-icon" style={{ color: accentColor }}><FlatIcon name={node.icon || 'box'} size={16} /></span>
                      <span className="node-title" style={{ color: textColor }}>{node.title}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button
                        type="button"
                        className="node-lock"
                        title={node.locked ? 'Unlock node' : 'Lock node'}
                        onMouseDown={(event) => event.stopPropagation()}
                        onClick={(e) => { e.stopPropagation(); updateNode?.(node.id, { locked: !node.locked }); }}
                      >
                        <FlatIcon name={node.locked ? 'unlock' : 'lock'} size={14} />
                      </button>
                      <span className="node-delete" onClick={() => onDeleteNode(node.id)}><FlatIcon name="close" size={12} /></span>
                    </div>
                  </div>
                )}
                {isImageNode ? (
                  <div className="node-body image-node-body">
                    <button
                      type="button"
                      className="node-lock image-lock"
                      title={node.locked ? 'Unlock node' : 'Lock node'}
                      onMouseDown={(event) => event.stopPropagation()}
                      onClick={(e) => { e.stopPropagation(); updateNode?.(node.id, { locked: !node.locked }); }}
                    >
                      <FlatIcon name={node.locked ? 'unlock' : 'lock'} size={14} />
                    </button>
                    <span className="node-delete image-delete" onClick={() => onDeleteNode(node.id)}><FlatIcon name="close" size={12} /></span>
                    {node.imageData ? (
                      <img
                        className="image-node-preview"
                        src={node.imageData}
                        alt="Workflow image reference"
                      />
                    ) : (
                      <div className="image-node-placeholder">
                        <FlatIcon name="image" size={26} />
                        <span>No image selected</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="node-body">
                    <div className="node-sub" style={{ color: accentColor }}>{node.sub}</div>
                    <div className="node-details" style={{ color: textColor }}>{node.details}</div>
                  </div>
                )}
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
            );
          })}
        </div>
      </div>
    </div>
  );
}
