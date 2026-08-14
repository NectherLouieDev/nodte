import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { initialWorkflowState } from '../data/workflowData';

export const NODE_WIDTH = 240;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const normalizeWorkflowState = (source) => {
  const safeSource = source && typeof source === 'object' ? source : initialWorkflowState;

  const safeNodes = Array.isArray(safeSource.nodes)
    ? safeSource.nodes.map((node) => ({
        ...node,
        kind: node.kind || 'node',
        accentColor: node.accentColor || node.color || '#00e5ff',
        textColor: node.textColor || '#e2e8f0',
        color: node.accentColor || node.color || '#00e5ff',
        imageData: node.imageData || '',
        imageAlt: node.imageAlt || node.title || '',
        x: Number(node.x) || 0,
        y: Number(node.y) || 0,
        w: Number(node.w) || (node.kind === 'image' ? 260 : 240),
        h: Number(node.h) || (node.kind === 'image' ? 220 : 180),
        // lock prevents moving/resizing when true
        locked: node.locked === true,
      }))
    : initialWorkflowState.nodes;

  const safeGroups = Array.isArray(safeSource.groups)
    ? safeSource.groups.map((group) => ({
        ...group,
        accentColor: group.accentColor || group.color || '#00e5ff',
        textColor: group.textColor || '#ffffff',
        color: group.accentColor || group.color || '#00e5ff',
        x: Number(group.x) || 0,
        y: Number(group.y) || 0,
        w: Number(group.w) || 320,
        h: Number(group.h) || 220,
        // lock prevents moving/resizing when true
        locked: group.locked === true,
      }))
    : initialWorkflowState.groups;

  const safeNotes = Array.isArray(safeSource.notes)
    ? safeSource.notes.map((note) => ({
        ...note,
        accentColor: note.accentColor || note.color || '#ef4444',
        textColor: note.textColor || note.textColor || '#fecdd3',
        color: note.accentColor || note.color || '#ef4444',
        x: Number(note.x) || 0,
        y: Number(note.y) || 0,
        w: Number(note.w) || 420,
        h: Number(note.h) || 180,
        // lock prevents moving/resizing when true
        locked: note.locked === true,
      }))
    : initialWorkflowState.notes;

  const safeConnections = Array.isArray(safeSource.connections)
    ? safeSource.connections.map((connection) => ({
        ...connection,
        id: connection.id || `c_${Date.now()}`,
      }))
    : initialWorkflowState.connections;

  return {
    panX: Number.isFinite(Number(safeSource.panX)) ? Number(safeSource.panX) : initialWorkflowState.panX,
    panY: Number.isFinite(Number(safeSource.panY)) ? Number(safeSource.panY) : initialWorkflowState.panY,
    scale: Number.isFinite(Number(safeSource.scale)) ? Number(safeSource.scale) : initialWorkflowState.scale,
    // canvas limit size (for drawing dashed border and for export)
    canvasW: Number.isFinite(Number(safeSource.canvasW)) ? Number(safeSource.canvasW) : (initialWorkflowState.canvasW || 3000),
    canvasH: Number.isFinite(Number(safeSource.canvasH)) ? Number(safeSource.canvasH) : (initialWorkflowState.canvasH || 1600),
    nodes: safeNodes,
    groups: safeGroups,
    notes: safeNotes,
    connections: safeConnections,
  };
};

const isNodeInsideGroup = (node, group) => {
  const nodeRight = node.x + (Number(node.w) || NODE_WIDTH);
  const nodeBottom = node.y + (Number(node.h) || 180);
  return node.x >= group.x && nodeRight <= group.x + group.w && node.y >= group.y && nodeBottom <= group.y + group.h;
};

const getFallbackState = () => normalizeWorkflowState(initialWorkflowState);

export function useWorkflowCanvas() {
  const [state, setState] = useState(getFallbackState);
  const [selectedConnectionId, setSelectedConnectionId] = useState(null);
  const [activeConnection, setActiveConnection] = useState(null);
  const [isLoadingLayout, setIsLoadingLayout] = useState(true);

  useEffect(() => {
    let active = true;

    const loadPublicLayout = async () => {
      setIsLoadingLayout(true);
      try {
        const response = await fetch('/workflow-layout.json', { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`Public layout request failed with status ${response.status}`);
        }

        const parsed = await response.json();
        if (active) {
          setState(normalizeWorkflowState(parsed));
        }
      } catch (error) {
        if (active) {
          setState(getFallbackState());
        }
      } finally {
        if (active) {
          setIsLoadingLayout(false);
        }
      }
    };

    loadPublicLayout();
    return () => {
      active = false;
    };
  }, []);

  const viewportRef = useRef(null);
  const canvasRef = useRef(null);
  const dragRef = useRef({ kind: null, id: null, offsetX: 0, offsetY: 0, startX: 0, startY: 0, startW: 0, startH: 0, memberNodes: [] });
  const isPanningRef = useRef(false);
  const startPanRef = useRef({ x: 0, y: 0 });

  const screenToWorld = useCallback(
    (clientX, clientY) => {
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };

      return {
        x: (clientX - rect.left - state.panX) / state.scale,
        y: (clientY - rect.top - state.panY) / state.scale,
      };
    },
    [state.panX, state.panY, state.scale],
  );

  const applyTransform = useCallback(() => {
    if (!canvasRef.current) return;
    canvasRef.current.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.scale})`;
  }, [state.panX, state.panY, state.scale]);

  useEffect(() => {
    applyTransform();
  }, [applyTransform]);

  const createCenterPosition = useCallback(() => {
    return screenToWorld(window.innerWidth / 2, window.innerHeight / 2);
  }, [screenToWorld]);

  const addNode = useCallback(
    (values = {}) => {
      const center = createCenterPosition();
      const isImageNode = values.kind === 'image';
      setState((prev) => ({
        ...prev,
        nodes: [
          ...prev.nodes,
          {
            id: `node_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
            kind: isImageNode ? 'image' : 'node',
            title: values.title || (isImageNode ? 'Reference Image' : 'New Node'),
            sub: values.sub || (isImageNode ? 'Reference Image' : 'Custom Process'),
            icon: values.icon || (isImageNode ? 'image' : 'box'),
            details: values.details || '',
            accentColor: values.accentColor || values.color || '#00e5ff',
            textColor: values.textColor || '#e2e8f0',
            color: values.accentColor || values.color || '#00e5ff',
            imageData: values.imageData || '',
            imageName: values.imageName || '',
            imageAlt: values.imageAlt || values.title || (isImageNode ? 'Reference image' : ''),
            x: values.x ?? center.x - 120,
            y: values.y ?? center.y - 40,
            w: values.w ?? (isImageNode ? 260 : NODE_WIDTH),
            h: values.h ?? (isImageNode ? 220 : 180),
          },
        ],
      }));
    },
    [createCenterPosition],
  );

  const addGroup = useCallback(
    (values = {}) => {
      const center = createCenterPosition();
      setState((prev) => ({
        ...prev,
        groups: [
          ...prev.groups,
          {
            id: `g_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
            title: values.title || 'New Phase Group',
            x: values.x ?? center.x - 150,
            y: values.y ?? center.y - 100,
            w: values.w ?? 320,
            h: values.h ?? 220,
            accentColor: values.accentColor || values.color || '#00e5ff',
            textColor: values.textColor || '#ffffff',
            color: values.accentColor || values.color || '#00e5ff',
          },
        ],
      }));
    },
    [createCenterPosition],
  );

  const addNote = useCallback(
    (values = {}) => {
      const center = createCenterPosition();
      setState((prev) => ({
        ...prev,
        notes: [
          ...prev.notes,
          {
            id: `n_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
            title: values.title || 'Pipeline Rule',
            text: values.text || '',
            accentColor: values.accentColor || values.color || '#ef4444',
            textColor: values.textColor || '#fecdd3',
            color: values.accentColor || values.color || '#ef4444',
            x: values.x ?? center.x - 150,
            y: values.y ?? center.y - 60,
            w: values.w ?? 420,
            h: values.h ?? 160,
          },
        ],
      }));
    },
    [createCenterPosition],
  );

  const updateNode = useCallback((id, values) => {
    setState((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) => {
        if (node.id !== id) return node;

        const accentColor = values.accentColor || values.color || node.accentColor || node.color || '#00e5ff';
        const textColor = values.textColor || node.textColor || '#e2e8f0';
        const kind = values.kind || node.kind || 'node';

        return {
          ...node,
          ...values,
          kind,
          accentColor,
          textColor,
          color: accentColor,
          imageData: values.imageData ?? node.imageData ?? '',
          imageAlt: values.imageAlt ?? node.imageAlt ?? values.title ?? node.title ?? '',
        };
      }),
    }));
  }, []);

  const updateGroup = useCallback((id, values) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((group) => {
        if (group.id !== id) return group;

        const accentColor = values.accentColor || values.color || group.accentColor || group.color || '#00e5ff';
        const textColor = values.textColor || group.textColor || '#ffffff';

        return {
          ...group,
          ...values,
          accentColor,
          textColor,
          color: accentColor,
        };
      }),
    }));
  }, []);

  const updateNote = useCallback((id, values) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((note) => {
        if (note.id !== id) return note;

        const accentColor = values.accentColor || values.color || note.accentColor || note.color || '#ef4444';
        const textColor = values.textColor || note.textColor || '#fecdd3';

        return {
          ...note,
          ...values,
          accentColor,
          textColor,
          color: accentColor,
        };
      }),
    }));
  }, []);

  const deleteNode = useCallback((nodeId) => {
    setState((prev) => ({
      ...prev,
      nodes: prev.nodes.filter((n) => n.id !== nodeId),
      connections: prev.connections.filter((c) => c.from !== nodeId && c.to !== nodeId),
    }));
  }, []);

  const deleteGroup = useCallback((groupId) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.filter((group) => group.id !== groupId),
    }));
  }, []);

  const deleteNote = useCallback((noteId) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((note) => note.id !== noteId),
    }));
  }, []);

  const zoomIn = useCallback(() => {
    setState((prev) => ({
      ...prev,
      scale: Math.min(prev.scale * 1.2, 2.5),
    }));
  }, []);

  const zoomOut = useCallback(() => {
    setState((prev) => ({
      ...prev,
      scale: Math.max(prev.scale * 0.8, 0.3),
    }));
  }, []);

  const resetView = useCallback(() => {
    setState((prev) => ({
      ...prev,
      panX: 80,
      panY: 80,
      scale: 0.9,
    }));
  }, []);

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'artifex_workflow_pipeline.json';
    link.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const loadLayout = useCallback((text) => {
    if (!text || typeof text !== 'string') return;

    setIsLoadingLayout(true);
    try {
      const parsed = JSON.parse(text);
      setState(normalizeWorkflowState(parsed));
    } catch (error) {
      setState(getFallbackState());
      throw error;
    } finally {
      setIsLoadingLayout(false);
    }
  }, []);

  const renderConnectionPath = useCallback(
    (conn) => {
      const fromNode = state.nodes.find((n) => n.id === conn.from);
      const toNode = state.nodes.find((n) => n.id === conn.to);
      if (!fromNode || !toNode) return null;

      const x1 = fromNode.x + (Number(fromNode.w) || NODE_WIDTH);
      const y1 = fromNode.y + 40;
      const x2 = toNode.x;
      const y2 = toNode.y + 40;
      const dx = Math.max(Math.abs(x2 - x1) * 0.5, 60);
      return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    },
    [state.nodes],
  );

  const connectionPaths = useMemo(
    () =>
      state.connections
        .map((conn) => ({ ...conn, path: renderConnectionPath(conn) }))
        .filter((conn) => conn.path),
    [renderConnectionPath, state.connections],
  );

  const handleViewportPointerDown = useCallback(
    (event) => {
      if (
        event.target === event.currentTarget ||
        event.target === canvasRef.current ||
        event.target.id === 'svg-layer'
      ) {
        isPanningRef.current = true;
        startPanRef.current = {
          x: event.clientX - state.panX,
          y: event.clientY - state.panY,
        };
        if (viewportRef.current) {
          viewportRef.current.classList.add('panning');
        }
        setSelectedConnectionId(null);
      }
    },
    [state.panX, state.panY],
  );

  const handleNodeDragStart = useCallback(
    (event, nodeId) => {
      event.stopPropagation();
      const node = state.nodes.find((item) => item.id === nodeId);
      if (!node) return;
        // respect lock
        if (node.locked) return;

        const mouseWorld = screenToWorld(event.clientX, event.clientY);
        dragRef.current = {
          kind: 'node',
          id: nodeId,
          offsetX: mouseWorld.x - node.x,
          offsetY: mouseWorld.y - node.y,
          startX: node.x,
          startY: node.y,
          startW: node.w ?? NODE_WIDTH,
          startH: node.h ?? 180,
          memberNodes: [],
        };
      },
      [screenToWorld, state.nodes],
    );

  const handleGroupDragStart = useCallback(
    (event, groupId) => {
      event.stopPropagation();
      const group = state.groups.find((item) => item.id === groupId);
      if (!group) return;
        // respect lock
        if (group.locked) return;

        const mouseWorld = screenToWorld(event.clientX, event.clientY);
        const memberNodes = state.nodes.filter((node) => isNodeInsideGroup(node, group));
        dragRef.current = {
          kind: 'group',
          id: groupId,
          offsetX: mouseWorld.x - group.x,
          offsetY: mouseWorld.y - group.y,
          startX: group.x,
          startY: group.y,
          startW: group.w,
          startH: group.h,
          memberNodes: memberNodes.map((node) => ({ id: node.id, x: node.x, y: node.y })),
        };
      },
      [screenToWorld, state.groups, state.nodes],
    );

  const handleNoteDragStart = useCallback(
    (event, noteId) => {
      event.stopPropagation();
      const note = state.notes.find((item) => item.id === noteId);
      if (!note) return;
        // respect lock
        if (note.locked) return;

        const mouseWorld = screenToWorld(event.clientX, event.clientY);
        dragRef.current = {
          kind: 'note',
          id: noteId,
          offsetX: mouseWorld.x - note.x,
          offsetY: mouseWorld.y - note.y,
          startX: note.x,
          startY: note.y,
          startW: note.w ?? 420,
          startH: note.h ?? 180,
          memberNodes: [],
        };
      },
      [screenToWorld, state.notes],
    );

  const handleNodeResizeStart = useCallback(
    (event, nodeId) => {
      event.stopPropagation();
      const node = state.nodes.find((item) => item.id === nodeId);
      if (!node) return;
        // respect lock
        if (node.locked) return;
        const nodeEl = document.getElementById(nodeId);
        const rect = nodeEl?.getBoundingClientRect();
        dragRef.current = {
          kind: 'node-resize',
          id: nodeId,
          offsetX: 0,
          offsetY: 0,
          startX: event.clientX,
          startY: event.clientY,
          startW: rect?.width ?? (node.w ?? NODE_WIDTH),
          startH: rect?.height ?? (node.h ?? 180),
          memberNodes: [],
        };
      },
      [state.nodes],
    );

  const handleGroupResizeStart = useCallback(
    (event, groupId) => {
      event.stopPropagation();
      const group = state.groups.find((item) => item.id === groupId);
      if (!group) return;
        // respect lock
        if (group.locked) return;
        dragRef.current = {
          kind: 'group-resize',
          id: groupId,
          offsetX: 0,
          offsetY: 0,
          startX: event.clientX,
          startY: event.clientY,
          startW: group.w,
          startH: group.h,
          memberNodes: [],
        };
      },
      [state.groups],
    );

  const handleNoteResizeStart = useCallback(
    (event, noteId) => {
      event.stopPropagation();
      const note = state.notes.find((item) => item.id === noteId);
      if (!note) return;
        // respect lock
        if (note.locked) return;
        dragRef.current = {
          kind: 'note-resize',
          id: noteId,
          offsetX: 0,
          offsetY: 0,
          startX: event.clientX,
          startY: event.clientY,
          startW: note.w ?? 420,
          startH: note.h ?? 180,
          memberNodes: [],
        };
      },
      [state.notes],
    );

  const handlePortMouseDown = useCallback(
    (event, nodeId) => {
      event.stopPropagation();
      const node = state.nodes.find((item) => item.id === nodeId);
      if (!node) return;

      setActiveConnection({
        fromNodeId: nodeId,
        startX: node.x + (Number(node.w) || NODE_WIDTH),
        startY: node.y + 40,
        currentX: node.x + (Number(node.w) || NODE_WIDTH),
        currentY: node.y + 40,
      });
    },
    [state.nodes],
  );

  const handleWheel = useCallback((event) => {
    event.preventDefault();
    const zoomFactor = event.deltaY < 0 ? 1.1 : 0.9;
    setState((prev) => {
      const nextScale = Math.min(Math.max(prev.scale * zoomFactor, 0.3), 2.5);
      return {
        ...prev,
        panX: event.clientX - (event.clientX - prev.panX) * (nextScale / prev.scale),
        panY: event.clientY - (event.clientY - prev.panY) * (nextScale / prev.scale),
        scale: nextScale,
      };
    });
  }, []);

  useEffect(() => {
    const handleMouseMove = (event) => {
      if (isPanningRef.current) {
        setState((prev) => ({
          ...prev,
          panX: event.clientX - startPanRef.current.x,
          panY: event.clientY - startPanRef.current.y,
        }));
        return;
      }

      if (dragRef.current.kind) {
        const mouseWorld = screenToWorld(event.clientX, event.clientY);
        const { kind, id, offsetX, offsetY, startX, startY, startW, startH, memberNodes } = dragRef.current;

        if (kind === 'node') {
          setState((prev) => ({
            ...prev,
            nodes: prev.nodes.map((node) =>
              node.id === id
                ? {
                    ...node,
                    x: mouseWorld.x - offsetX,
                    y: mouseWorld.y - offsetY,
                  }
                : node,
            ),
          }));
        }

        if (kind === 'group') {
          const nextGroupX = mouseWorld.x - offsetX;
          const nextGroupY = mouseWorld.y - offsetY;
          const deltaX = nextGroupX - startX;
          const deltaY = nextGroupY - startY;

          setState((prev) => ({
            ...prev,
            groups: prev.groups.map((group) =>
              group.id === id
                ? {
                    ...group,
                    x: nextGroupX,
                    y: nextGroupY,
                  }
                : group,
            ),
            nodes: prev.nodes.map((node) => {
              const member = memberNodes.find((item) => item.id === node.id);
              if (!member) return node;
              return {
                ...node,
                x: member.x + deltaX,
                y: member.y + deltaY,
              };
            }),
          }));
        }

        if (kind === 'note') {
          setState((prev) => ({
            ...prev,
            notes: prev.notes.map((note) =>
              note.id === id
                ? {
                    ...note,
                    x: mouseWorld.x - offsetX,
                    y: mouseWorld.y - offsetY,
                  }
                : note,
            ),
          }));
        }

        if (kind === 'node-resize') {
          setState((prev) => ({
            ...prev,
            nodes: prev.nodes.map((node) =>
              node.id === id
                ? {
                    ...node,
                    w: clamp(startW + (event.clientX - startX), 180, 700),
                    h: clamp(startH + (event.clientY - startY), 140, 500),
                  }
                : node,
            ),
          }));
        }

        if (kind === 'group-resize') {
          setState((prev) => ({
            ...prev,
            groups: prev.groups.map((group) =>
              group.id === id
                ? {
                    ...group,
                    w: clamp(startW + (event.clientX - startX), 220, 1200),
                    h: clamp(startH + (event.clientY - startY), 160, 800),
                  }
                : group,
            ),
          }));
        }

        if (kind === 'note-resize') {
          setState((prev) => ({
            ...prev,
            notes: prev.notes.map((note) =>
              note.id === id
                ? {
                    ...note,
                    w: clamp(startW + (event.clientX - startX), 220, 900),
                    h: clamp(startH + (event.clientY - startY), 100, 500),
                  }
                : note,
            ),
          }));
        }
        return;
      }

      if (activeConnection) {
        const mouseWorld = screenToWorld(event.clientX, event.clientY);
        setActiveConnection((prev) =>
          prev
            ? {
                ...prev,
                currentX: mouseWorld.x,
                currentY: mouseWorld.y,
              }
            : prev,
        );
      }
    };

    const handleMouseUp = (event) => {
      if (isPanningRef.current) {
        isPanningRef.current = false;
        if (viewportRef.current) {
          viewportRef.current.classList.remove('panning');
        }
      }

      if (dragRef.current.kind) {
        dragRef.current = { kind: null, id: null, offsetX: 0, offsetY: 0, startX: 0, startY: 0, startW: 0, startH: 0, memberNodes: [] };
      }

      if (activeConnection) {
        const targetPort = document.elementFromPoint(event.clientX, event.clientY);
        if (targetPort && targetPort.classList.contains('port-input')) {
          const toNodeId = targetPort.getAttribute('data-node-id');
          if (toNodeId && toNodeId !== activeConnection.fromNodeId) {
            setState((prev) => {
              const exists = prev.connections.some(
                (entry) => entry.from === activeConnection.fromNodeId && entry.to === toNodeId,
              );

              if (exists) return prev;

              return {
                ...prev,
                connections: [
                  ...prev.connections,
                  {
                    id: `c_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
                    from: activeConnection.fromNodeId,
                    to: toNodeId,
                  },
                ],
              };
            });
          }
        }
        setActiveConnection(null);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [activeConnection, screenToWorld]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedConnectionId) {
        setState((prev) => ({
          ...prev,
          connections: prev.connections.filter((connection) => connection.id !== selectedConnectionId),
        }));
        setSelectedConnectionId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedConnectionId]);

  return {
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
  };
}
