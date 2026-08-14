import React from 'react';
import {
  FiBox,
  FiBookOpen,
  FiCpu,
  FiFileText,
  FiFolder,
  FiImage,
  FiLayers,
  FiMonitor,
  FiPenTool,
  FiPlay,
  FiPlus,
  FiRefreshCw,
  FiSave,
  FiSearch,
  FiSettings,
  FiTarget,
  FiUpload,
  FiX,
  FiLock,
  FiUnlock,
} from 'react-icons/fi';

export const FLAT_ICON_OPTIONS = [
  { value: 'file-text', label: 'Notes', icon: FiFileText },
  { value: 'cpu', label: 'AI', icon: FiCpu },
  { value: 'book-open', label: 'Docs', icon: FiBookOpen },
  { value: 'pen-tool', label: 'Prompt', icon: FiPenTool },
  { value: 'image', label: 'Art', icon: FiImage },
  { value: 'box', label: 'Assets', icon: FiBox },
  { value: 'layers', label: 'Workflow', icon: FiLayers },
  { value: 'image', label: 'Image', icon: FiImage },
  { value: 'settings', label: 'Setup', icon: FiSettings },
  { value: 'gamepad', label: 'Game', icon: FiPlay },
  { value: 'folder', label: 'Group', icon: FiFolder },
  { value: 'monitor', label: 'Board', icon: FiMonitor },
];

const iconMap = {
  'file-text': FiFileText,
  'book-open': FiBookOpen,
  'cpu': FiCpu,
  'pen-tool': FiPenTool,
  'palette': FiImage,
  'box': FiBox,
  'layers': FiLayers,
  'image': FiImage,
  'settings': FiSettings,
  'gamepad': FiPlay,
  'folder': FiFolder,
  'monitor': FiMonitor,
  'plus': FiPlus,
  'upload': FiUpload,
  'search': FiSearch,
  'target': FiTarget,
  'save': FiSave,
  'refresh': FiRefreshCw,
  'close': FiX,
  'lock': FiLock,
  'unlock': FiUnlock,
};

export function getFlatIcon(iconName) {
  const IconComponent = iconMap[iconName] || FiFileText;
  return IconComponent;
}

export function FlatIcon({ name, className, size = 16, ...props }) {
  const IconComponent = getFlatIcon(name);
  return React.createElement(IconComponent, { className, size, ...props });
}
