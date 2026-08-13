export default function Navbar({ onAddNode, onAddGroup, onAddNote, onLoadLayout, onZoomIn, onZoomOut, onResetView, onExport }) {
  return (
    <header className="navbar">
      <div className="brand">
        🎮 ARTIFEX Workflow Map <span>Node Editor</span>
      </div>

      <div className="controls-group">
        <button className="btn" onClick={onAddNode}>➕ Add Node</button>
        <button className="btn" onClick={onAddGroup}>🖼️ Add Group</button>
        <button className="btn" onClick={onAddNote}>📝 Add Note</button>
        <button className="btn" onClick={onLoadLayout}>📂 Load Layout</button>
        <div style={{ width: '1px', height: '24px', background: 'var(--card-border)', margin: '0 4px' }} />
        <button className="btn" onClick={onZoomIn}>🔍 +</button>
        <button className="btn" onClick={onZoomOut}>🔍 -</button>
        <button className="btn" onClick={onResetView}>🎯 Reset View</button>
        <button className="btn btn-primary" onClick={onExport}>💾 Save Layout</button>
      </div>
    </header>
  );
}
