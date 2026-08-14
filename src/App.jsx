import { useRef, useState } from 'react';
import Navbar from './components/Navbar';
import WorkflowCanvas from './components/WorkflowCanvas';
import ElementEditorModal from './components/ElementEditorModal';
import { useWorkflowCanvas } from './hooks/useWorkflowCanvas';

const defaultEditorState = {
  node: {
    title: '',
    sub: '',
    icon: 'box',
    details: '',
    accentColor: '#00e5ff',
    textColor: '#e2e8f0',
  },
  image: {
    imageData: '',
  },
  group: {
    title: 'New Phase Group',
    w: 320,
    h: 220,
    accentColor: '#00e5ff',
    textColor: '#ffffff',
  },
  note: {
    title: 'Pipeline Rule',
    text: 'Details and notes go here...',
    accentColor: '#ef4444',
    textColor: '#fecdd3',
  },
};

export default function App() {
  const fileInputRef = useRef(null);
  const {
    state,
    isLoadingLayout,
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
    deleteNode,
    deleteGroup,
    deleteNote,
    updateNode,
    updateGroup,
    updateNote,
    addNode,
    addGroup,
    addNote,
    zoomIn,
    zoomOut,
    resetView,
    exportData,
    loadLayout,
  } = useWorkflowCanvas();

  const [editor, setEditor] = useState(null);

  const openCreateEditor = (kind) => {
    setEditor({
      kind,
      mode: 'create',
      values: { ...defaultEditorState[kind] },
    });
  };

  const openEditEditor = (kind, item) => {
    setEditor({
      kind,
      mode: 'edit',
      id: item.id,
      values: { ...defaultEditorState[kind], ...item },
    });
  };

  const closeEditor = () => setEditor(null);

  const handleSubmitEditor = (values) => {
    if (!editor) return;

    if (editor.kind === 'node' || editor.kind === 'image') {
      const nodeValues = { ...values, kind: editor.kind === 'image' ? 'image' : 'node' };
      if (editor.mode === 'create') {
        addNode(nodeValues);
      } else {
        updateNode(editor.id, nodeValues);
      }
    }

    if (editor.kind === 'group') {
      if (editor.mode === 'create') {
        addGroup(values);
      } else {
        updateGroup(editor.id, values);
      }
    }

    if (editor.kind === 'note') {
      if (editor.mode === 'create') {
        addNote(values);
      } else {
        updateNote(editor.id, values);
      }
    }

    closeEditor();
  };

  const handleLoadLayoutClick = () => fileInputRef.current?.click();

  const handleLoadLayoutFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      try {
        const json = typeof loadEvent.target?.result === 'string' ? loadEvent.target.result : '';
        loadLayout(json);
      } catch (error) {
        window.alert('Invalid layout file. Please choose a valid saved workflow JSON.');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      {isLoadingLayout && (
        <div className="layout-loading-screen" aria-live="polite" aria-busy="true">
          <div className="layout-loading-card">
            <div className="layout-spinner" />
            <span>Loading workflow…</span>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={handleLoadLayoutFile}
      />

      <Navbar
        onAddNode={() => openCreateEditor('node')}
        onAddImage={() => openCreateEditor('image')}
        onAddGroup={() => openCreateEditor('group')}
        onAddNote={() => openCreateEditor('note')}
        onLoadLayout={handleLoadLayoutClick}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onResetView={resetView}
        onExport={exportData}
      />

      <WorkflowCanvas
        state={state}
        selectedConnectionId={selectedConnectionId}
        setSelectedConnectionId={setSelectedConnectionId}
        activeConnection={activeConnection}
        viewportRef={viewportRef}
        canvasRef={canvasRef}
        connectionPaths={connectionPaths}
        handleViewportPointerDown={handleViewportPointerDown}
        handleNodeDragStart={handleNodeDragStart}
        handleGroupDragStart={handleGroupDragStart}
        handleNoteDragStart={handleNoteDragStart}
        handleNodeResizeStart={handleNodeResizeStart}
        handleGroupResizeStart={handleGroupResizeStart}
        handleNoteResizeStart={handleNoteResizeStart}
        handlePortMouseDown={handlePortMouseDown}
        handleWheel={handleWheel}
        onNodeDoubleClick={(node) => openEditEditor(node.kind === 'image' ? 'image' : 'node', node)}
        onGroupDoubleClick={(group) => openEditEditor('group', group)}
        onNoteDoubleClick={(note) => openEditEditor('note', note)}
        onDeleteNode={deleteNode}
        onDeleteGroup={deleteGroup}
        onDeleteNote={deleteNote}
        updateNode={updateNode}
        updateGroup={updateGroup}
        updateNote={updateNote}
      />

      <ElementEditorModal
        isOpen={Boolean(editor)}
        kind={editor?.kind}
        mode={editor?.mode ?? 'create'}
        initialValues={editor?.values}
        onClose={closeEditor}
        onSubmit={handleSubmitEditor}
      />
    </>
  );
}
