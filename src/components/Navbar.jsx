import { useState } from 'react';
import { FlatIcon } from '../icons';

export default function Navbar({ onAddNode, onAddImage, onAddGroup, onAddNote, onLoadLayout, onZoomIn, onZoomOut, onResetView, onExport }) {
  const [isOpen, setIsOpen] = useState(true);

  const controls = [
    { label: 'Add Node', icon: 'plus', action: onAddNode },
    { label: 'Add Image', icon: 'image', action: onAddImage },
    { label: 'Add Group', icon: 'folder', action: onAddGroup },
    { label: 'Add Note', icon: 'file-text', action: onAddNote },
    { label: 'Load Layout', icon: 'upload', action: onLoadLayout },
    { label: '+', icon: 'search', action: onZoomIn },
    { label: '-', icon: 'search', action: onZoomOut },
    { label: 'Reset View', icon: 'target', action: onResetView },
    { label: 'Save Layout', icon: 'save', action: onExport, primary: true },
  ];

  return (
    <header className={`navbar ${isOpen ? 'navbar-open' : 'navbar-collapsed'}`}>
      <div className="brand" aria-label="Workflow editor" />

      <button
        type="button"
        className="nav-toggle"
        aria-label="Toggle navigation"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span />
        <span />
        <span />
      </button>

      <div className="controls-group">
        {controls.map(({ label, icon, action, primary }) => (
          <button
            key={label}
            type="button"
            className={`btn ${primary ? 'btn-primary' : ''}`}
            onClick={() => {
              action();
              setIsOpen(false);
            }}
          >
            <FlatIcon name={icon} size={14} /> {label}
          </button>
        ))}
      </div>
    </header>
  );
}
