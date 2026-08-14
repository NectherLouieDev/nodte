export const initialWorkflowState = {
  panX: 80,
  panY: 80,
  scale: 0.9,
  // canvas size (px) visible limit border
  canvasW: 3000,
  canvasH: 1600,
  nodes: [
    { id: 'node-1', title: 'Raw GDD Notes', sub: 'Unstructured Ideas', icon: 'file-text', details: '• Region 12 setting\n• Low-poly style\n• Exploration & puzzles\n• Baybayin & cultural items', accentColor: '#00e5ff', textColor: '#e2e8f0', x: 100, y: 280 },
    { id: 'node-2', title: 'Meta-Refinement', sub: 'DeepSeek AI', icon: 'cpu', details: 'Transform rough notes into structured GDD specs with authentic Region 12 culture.', accentColor: '#00e5ff', textColor: '#e2e8f0', x: 400, y: 280 },
    { id: 'node-3', title: 'Structured GDD', sub: 'Single Source of Truth', icon: 'book-open', details: 'Guarantees consistency across Art, Code, UI, and 3D Assets.', accentColor: '#00e5ff', textColor: '#e2e8f0', x: 700, y: 280 },
    { id: 'node-4', title: 'Prompt Engine', sub: 'DeepSeek Reasoning', icon: 'pen-tool', details: 'Generates 3D-ready orthographic prompts with precise GDD constraints.', accentColor: '#00e5ff', textColor: '#e2e8f0', x: 1040, y: 280 },
    { id: 'node-5', title: '2D Concept Generator', sub: 'ChatGPT / Gemini', icon: 'image', details: '• Kubo House\n• Torogan Palace\n• Salakot Hat\n• Bamboo Torch', accentColor: '#00e5ff', textColor: '#e2e8f0', x: 1360, y: 160 },
    { id: 'node-6', title: 'UI & Item Icons', sub: 'ChatGPT / Gemini', icon: 'box', details: '• T\'nalak Cloth\n• Baybayin Stones\n• Kulintang Gongs', accentColor: '#00e5ff', textColor: '#e2e8f0', x: 1360, y: 380 },
    { id: 'node-7', title: '3D Generator', sub: 'Meshy / Trellis', icon: 'image', details: 'Image-to-3D generation exporting FBX/GLB meshes (<5000 tris).', accentColor: '#00e5ff', textColor: '#e2e8f0', x: 1680, y: 160 },
    { id: 'node-8', title: 'Blender QC', sub: 'Cleanup & Retopo', icon: 'settings', details: 'Manual QC for UV unwrapping, triangle count optimization & PBR materials.', accentColor: '#00e5ff', textColor: '#e2e8f0', x: 1680, y: 380 },
    { id: 'node-9', title: 'Unity Engine URP', sub: 'Game Integration', icon: 'gamepad', details: 'Game-ready prefabs, materials & interactive props placed in scene.', accentColor: '#00e5ff', textColor: '#e2e8f0', x: 2000, y: 270 }
  ],
  connections: [
    { id: 'c1', from: 'node-1', to: 'node-2' },
    { id: 'c2', from: 'node-2', to: 'node-3' },
    { id: 'c3', from: 'node-3', to: 'node-4' },
    { id: 'c4', from: 'node-4', to: 'node-5' },
    { id: 'c5', from: 'node-4', to: 'node-6' },
    { id: 'c6', from: 'node-5', to: 'node-7' },
    { id: 'c7', from: 'node-6', to: 'node-8' },
    { id: 'c8', from: 'node-7', to: 'node-9' },
    { id: 'c9', from: 'node-8', to: 'node-9' }
  ],
  groups: [
    { id: 'g1', title: 'Phase 1: GDD Meta-Refinement', x: 370, y: 200, w: 580, h: 260, accentColor: '#3b82f6', textColor: '#ffffff' },
    { id: 'g2', title: 'Phase 2: Contextual Prompting', x: 1010, y: 200, w: 280, h: 260, accentColor: '#a855f7', textColor: '#ffffff' },
    { id: 'g3', title: 'Phase 3: Asset Generation & Execution', x: 1330, y: 100, w: 580, h: 430, accentColor: '#10b981', textColor: '#ffffff' },
    { id: 'g4', title: 'Phase 4: Game Integration', x: 1970, y: 190, w: 290, h: 270, accentColor: '#f59e0b', textColor: '#ffffff' }
  ],
  notes: [
    {
      id: 'n1',
      title: '1. Setup & Project Overview',
      text: 'ARTIFEX: The Echo of Baybayin\n\nThis pipeline allows a solo developer to rapidly produce cultural game assets. The GDD serves as the Single Source of Truth to prevent asset prompt drift across AI models.',
      accentColor: '#ef4444',
      textColor: '#fecdd3',
      x: 370,
      y: -20,
    },
  ],
};
