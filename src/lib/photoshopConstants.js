/**
 * photoshopConstants.js
 *
 * Static data for the PhotoshopToolbar component extracted here so the
 * component file stays focused on behaviour rather than data.
 */

// ── Colour picker preset palette ──────────────────────────────────────────────
export const PRESET_PALETTE = [
  '#a855f7', '#31a8ff', '#ef4444', '#10b981',
  '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4',
  '#3b82f6', '#6366f1', '#14b8a6', '#eab308',
  '#f97316', '#a3e635', '#ffffff', '#000000',
];

// ── Tool definitions ──────────────────────────────────────────────────────────
// Each tool must have a stable `id` used throughout the component for
// active-state comparisons and effect dependencies.
import { createElement } from 'react';

const path  = (d, extra = {}) => createElement('path',  { d, ...extra });
const rect  = (props)          => createElement('rect',  props);
const circle = (props)         => createElement('circle', props);
const g     = (children)       => createElement('g',  {}, ...children);

export const PS_TOOLS = [
  {
    id: 'move',
    name: 'Move Tool',
    shortcut: 'V',
    desc: 'Moves a selection or layer. Drag any element around — resets automatically after 2 seconds.',
    svg: path('M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3 3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3'),
  },
  {
    id: 'marquee',
    name: 'Rectangular Marquee Tool',
    shortcut: 'M',
    desc: 'Draws rectangular Photoshop marquee selection boxes on the webpage.',
    svg: rect({ x: 3, y: 3, width: 18, height: 18, rx: 2, strokeDasharray: '3 3' }),
  },
  {
    id: 'lasso',
    name: 'Polygonal Lasso Tool',
    shortcut: 'L',
    desc: 'Draws freehand polygonal selection paths on the webpage.',
    svg: path('M12 3c-4.4 0-8 3.6-8 8 0 5 8 10 8 10s8-5 8-10c0-4.4-3.6-8-8-8z'),
  },
  {
    id: 'wand',
    name: 'Magic Wand Tool',
    shortcut: 'W',
    desc: 'Click any card or element to select and highlight all matching items across the page.',
    svg: path('M15 4l5 5M4 20l11-11M8 4h.01M4 8h.01M18 16h.01'),
  },
  {
    id: 'crop',
    name: 'Crop Tool',
    shortcut: 'C',
    desc: 'Draw a crop rectangle anywhere to zoom in on the cropped area — resets after 2 seconds.',
    svg: path('M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2'),
  },
  {
    id: 'eyedropper',
    name: 'Eyedropper Tool',
    shortcut: 'I',
    desc: 'Click any text or element on the webpage to paint it with the active colour swatch — resets after 2 seconds.',
    svg: path('M14.5 3.5a2.12 2.12 0 0 1 3 3L6 18l-4 1 1-4L14.5 3.5z'),
  },
  {
    id: 'brush',
    name: 'Brush Tool',
    shortcut: 'B',
    desc: 'Paints smooth glowing custom strokes directly on the webpage using the active colour swatch.',
    svg: path('M18 2.5a2.5 2.5 0 0 1 3.5 3.5L10 17.5 4 19.5l2-6L18 2.5z'),
  },
  {
    id: 'eraser',
    name: 'Eraser Tool',
    shortcut: 'E',
    desc: 'Click or drag over texts and images on the webpage to erase them — resets after 2 seconds.',
    svg: path('M18 13l-6 6-7-7 6-6 7 7zM12 19h7'),
  },
  {
    id: 'pen',
    name: 'Pen Tool',
    shortcut: 'P',
    desc: 'Draws vector paths and bezier anchor curves.',
    svg: path('M12 2L2 22l10-4 10 4L12 2z'),
  },
  {
    id: 'type',
    name: 'Horizontal Type Tool',
    shortcut: 'T',
    desc: 'Creates typography text layers and opens contact section.',
    isText: true,
  },
  {
    id: 'path',
    name: 'Path Selection Tool',
    shortcut: 'A',
    desc: 'Selects vector paths showing shape anchor points and direction lines.',
    svg: path('M3 3l7 18 3-7 7-3L3 3z', { fill: 'currentColor' }),
  },
  {
    id: 'shape',
    name: 'Rectangle Tool',
    shortcut: 'U',
    desc: 'Draws vector rectangles, rounded shapes, and paths.',
    svg: rect({ x: 4, y: 4, width: 16, height: 16, rx: 1 }),
  },
  {
    id: 'hand',
    name: 'Hand Tool',
    shortcut: 'H',
    desc: 'Navigates around an image or page view smoothly.',
    svg: g([
      path('M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V2a2 2 0 0 0-4 0v11'),
      path('M6 13V11a2 2 0 0 0-4 0v6a8 8 0 0 0 14 5.3L20 17v-4a2 2 0 0 0-4 0'),
    ]),
  },
  {
    id: 'zoom',
    name: 'Zoom Tool',
    shortcut: 'Z',
    desc: 'Magnifies or reduces the view of an image or page section.',
    svg: g([
      circle({ cx: 11, cy: 11, r: 7 }),
      path('M21 21l-4.35-4.35'),
    ]),
  },
  {
    id: 'more',
    name: 'Edit Toolbar...',
    shortcut: '...',
    desc: 'Customise and arrange tools in your Photoshop toolbar.',
    isDots: true,
  },
];
