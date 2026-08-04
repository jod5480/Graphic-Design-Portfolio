'use client';

import { useState, useEffect, useRef } from 'react';
import { PRESET_PALETTE, PS_TOOLS } from '@/lib/photoshopConstants';


export default function PhotoshopToolbar() {
  const [activeTool, setActiveTool] = useState(null);
  const [hoveredTool, setHoveredTool] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [foregroundColor, setForegroundColor] = useState('#a855f7');
  const [backgroundColor, setBackgroundColor] = useState('#000000');
  const [loupePos, setLoupePos] = useState({ x: 0, y: 0, show: false });

  // Color Picker Modal States
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [pickerTarget, setPickerTarget] = useState('fg'); // 'fg' | 'bg'
  const [tempColor, setTempColor] = useState('#a855f7');

  // Move Tool references
  const isDraggingRef = useRef(false);
  const dragTargetRef = useRef(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const initialTransformRef = useRef({ x: 0, y: 0 });
  const movedElementsRef = useRef(new Set());
  const autoResetTimerRef = useRef(null);

  // Marquee & Lasso & Drawing & Wand & Crop & Eraser & Eyedropper references
  const canvasRef = useRef(null);
  const marqueeBoxRef = useRef(null);
  const lassoSvgRef = useRef(null);
  const cropBoxRef = useRef(null);
  const lassoPointsRef = useRef([]);
  const strokePointsRef = useRef([]);
  const erasedElementsRef = useRef(new Set());
  const recoloredElementsRef = useRef(new Map());
  const isDrawingRef = useRef(false);
  const marqueeStartRef = useRef({ x: 0, y: 0 });
  const selectionTimerRef = useRef(null);
  const cropTimerRef = useRef(null);
  const eraserTimerRef = useRef(null);
  const eyedropperTimerRef = useRef(null);
  const wandSelectedElsRef = useRef(new Set());

  // Smooth reset helper for Move Tool
  const resetAllMovedElements = () => {
    movedElementsRef.current.forEach((el) => {
      if (el) {
        el.style.transition = 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.transform = 'translate3d(0, 0, 0)';
        setTimeout(() => {
          if (el) {
            el.style.transition = '';
            el.style.transform = '';
          }
        }, 650);
      }
    });
    movedElementsRef.current.clear();
  };

  // Helper to clear magic wand selections
  const clearMagicSelections = () => {
    wandSelectedElsRef.current.forEach((el) => {
      if (el) el.classList.remove('ps-magic-selected');
    });
    wandSelectedElsRef.current.clear();
  };

  // Helper to reset erased elements back to visible state
  const restoreErasedElements = () => {
    erasedElementsRef.current.forEach((el) => {
      if (el) {
        el.style.transition = 'all 0.5s ease';
        el.style.opacity = '';
        el.style.filter = '';
        el.style.transform = '';
        setTimeout(() => {
          if (el) el.style.transition = '';
        }, 500);
      }
    });
    erasedElementsRef.current.clear();
  };

  // Helper to restore recolored elements back to original CSS colors
  const restoreRecoloredElements = () => {
    recoloredElementsRef.current.forEach((origStyles, el) => {
      if (el) {
        el.style.transition = 'all 0.5s ease';
        el.style.color = origStyles.color || '';
        el.style.borderColor = origStyles.borderColor || '';
        el.style.textShadow = origStyles.textShadow || '';
        el.style.boxShadow = origStyles.boxShadow || '';
        setTimeout(() => {
          if (el) el.style.transition = '';
        }, 500);
      }
    });
    recoloredElementsRef.current.clear();
  };

  // Helper to reset Crop Zoom smoothly
  const resetCropZoom = () => {
    const targetEl = document.querySelector('main') || document.body;
    if (targetEl) {
      targetEl.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
      targetEl.style.transform = '';
      setTimeout(() => {
        if (targetEl) targetEl.style.transition = '';
      }, 600);
    }

    if (cropBoxRef.current) {
      cropBoxRef.current.style.transition = 'opacity 0.4s ease';
      cropBoxRef.current.style.opacity = '0';
      setTimeout(() => {
        if (cropBoxRef.current) cropBoxRef.current.style.display = 'none';
      }, 400);
    }
  };

  // Double Click Swatch Handler to open Photoshop Color Picker Palette
  const handleDoubleClickSwatch = (target) => {
    setPickerTarget(target);
    setTempColor(target === 'fg' ? foregroundColor : backgroundColor);
    setShowColorPicker(true);
  };

  // Apply Color from Color Picker Dialog
  const handleApplyColor = () => {
    if (pickerTarget === 'fg') {
      setForegroundColor(tempColor);
    } else {
      setBackgroundColor(tempColor);
    }
    setShowColorPicker(false);

    // Play swatch animation
    const swatch = document.getElementById('ps-fg-swatch');
    if (swatch) {
      swatch.classList.add('ps-swatch-picked');
      setTimeout(() => swatch.classList.remove('ps-swatch-picked'), 400);
    }
  };

  // Prevent unwanted text selection while Photoshop tool is active
  useEffect(() => {
    if (!activeTool) {
      document.body.classList.remove('ps-active-tool');
      return;
    }

    document.body.classList.add('ps-active-tool');

    const preventTextSelect = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) return;
      if (window.getSelection) {
        window.getSelection().removeAllRanges();
      }
    };

    const preventSelectStart = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) return;
      e.preventDefault();
    };

    window.addEventListener('selectstart', preventSelectStart);
    window.addEventListener('mousedown', preventTextSelect);

    return () => {
      document.body.classList.remove('ps-active-tool');
      window.removeEventListener('selectstart', preventSelectStart);
      window.removeEventListener('mousedown', preventTextSelect);
    };
  }, [activeTool]);

  // -------------------------------------------------------------
  // 1. MOVE TOOL (V) - Layer Drag Engine + 2s Auto-Reset
  // -------------------------------------------------------------
  useEffect(() => {
    if (activeTool !== 'move') {
      document.body.classList.remove('ps-move-mode');
      resetAllMovedElements();
      return;
    }

    document.body.classList.add('ps-move-mode');

    const getMovableTarget = (el) => {
      if (!el || el === document.body || el === document.documentElement) return null;
      if (el.closest('.ps-toolbar-wrapper') || el.closest('#neon-grid-canvas') || el.closest('.ps-color-picker-modal')) return null;

      const container = el.closest(
        '.hero-card, .about-card, .contact-card, .work-card, .stat-card, .experience-card, section, button, a, h1, h2, h3, p, img, .pill, .tag'
      );
      return container || el;
    };

    const handleMouseDown = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) return;

      const target = getMovableTarget(e.target);
      if (!target) return;

      if (autoResetTimerRef.current) clearTimeout(autoResetTimerRef.current);

      e.preventDefault();
      e.stopPropagation();

      isDraggingRef.current = true;
      dragTargetRef.current = target;
      startXRef.current = e.clientX;
      startYRef.current = e.clientY;

      const style = window.getComputedStyle(target);
      const matrix = new DOMMatrixReadOnly(style.transform);
      initialTransformRef.current = { x: matrix.m41, y: matrix.m42 };

      target.style.transition = 'none';
      target.classList.add('ps-dragging-layer');
      target.style.position = style.position === 'static' ? 'relative' : style.position;
      target.style.zIndex = '9990';
      target.style.cursor = 'grabbing';
    };

    const handleMouseMove = (e) => {
      if (!isDraggingRef.current || !dragTargetRef.current) return;

      e.preventDefault();
      const deltaX = e.clientX - startXRef.current;
      const deltaY = e.clientY - startYRef.current;

      const newX = initialTransformRef.current.x + deltaX;
      const newY = initialTransformRef.current.y + deltaY;

      dragTargetRef.current.style.transform = `translate3d(${newX}px, ${newY}px, 0)`;
      movedElementsRef.current.add(dragTargetRef.current);
    };

    const handleMouseUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      if (dragTargetRef.current) {
        dragTargetRef.current.classList.remove('ps-dragging-layer');
        dragTargetRef.current.style.cursor = '';
        dragTargetRef.current = null;
      }

      if (autoResetTimerRef.current) clearTimeout(autoResetTimerRef.current);
      autoResetTimerRef.current = setTimeout(() => {
        resetAllMovedElements();
      }, 2000);
    };

    window.addEventListener('mousedown', handleMouseDown, true);
    window.addEventListener('mousemove', handleMouseMove, true);
    window.addEventListener('mouseup', handleMouseUp, true);

    return () => {
      document.body.classList.remove('ps-move-mode');
      if (autoResetTimerRef.current) clearTimeout(autoResetTimerRef.current);
      window.removeEventListener('mousedown', handleMouseDown, true);
      window.removeEventListener('mousemove', handleMouseMove, true);
      window.removeEventListener('mouseup', handleMouseUp, true);
    };
  }, [activeTool]);

  // -------------------------------------------------------------
  // 2. RECTANGULAR MARQUEE TOOL (M) - Marching Ants Selection Box
  // -------------------------------------------------------------
  useEffect(() => {
    if (activeTool !== 'marquee') {
      if (marqueeBoxRef.current) marqueeBoxRef.current.style.display = 'none';
      return;
    }

    const handleMouseDown = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) return;
      e.preventDefault();

      if (selectionTimerRef.current) clearTimeout(selectionTimerRef.current);

      isDrawingRef.current = true;
      marqueeStartRef.current = { x: e.clientX, y: e.clientY };

      let box = marqueeBoxRef.current;
      if (!box) {
        box = document.createElement('div');
        box.className = 'ps-marquee-selection-box';
        document.body.appendChild(box);
        marqueeBoxRef.current = box;
      }

      box.style.display = 'block';
      box.style.left = `${e.clientX}px`;
      box.style.top = `${e.clientY}px`;
      box.style.width = '0px';
      box.style.height = '0px';
      box.style.opacity = '1';
    };

    const handleMouseMove = (e) => {
      if (!isDrawingRef.current || !marqueeBoxRef.current) return;
      e.preventDefault();

      const startX = marqueeStartRef.current.x;
      const startY = marqueeStartRef.current.y;
      const currentX = e.clientX;
      const currentY = e.clientY;

      const left = Math.min(startX, currentX);
      const top = Math.min(startY, currentY);
      const width = Math.abs(currentX - startX);
      const height = Math.abs(currentY - startY);

      const box = marqueeBoxRef.current;
      box.style.left = `${left}px`;
      box.style.top = `${top}px`;
      box.style.width = `${width}px`;
      box.style.height = `${height}px`;
    };

    const handleMouseUp = () => {
      if (!isDrawingRef.current) return;
      isDrawingRef.current = false;

      if (selectionTimerRef.current) clearTimeout(selectionTimerRef.current);
      selectionTimerRef.current = setTimeout(() => {
        if (marqueeBoxRef.current) {
          marqueeBoxRef.current.style.transition = 'opacity 0.5s ease';
          marqueeBoxRef.current.style.opacity = '0';
          setTimeout(() => {
            if (marqueeBoxRef.current) marqueeBoxRef.current.style.display = 'none';
          }, 500);
        }
      }, 3000);
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (selectionTimerRef.current) clearTimeout(selectionTimerRef.current);
    };
  }, [activeTool]);

  // -------------------------------------------------------------
  // 3. POLYGONAL LASSO TOOL (L) - Freehand Polygonal Path Selection
  // -------------------------------------------------------------
  useEffect(() => {
    if (activeTool !== 'lasso') {
      if (lassoSvgRef.current) lassoSvgRef.current.style.display = 'none';
      return;
    }

    const handleMouseDown = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) return;
      e.preventDefault();

      if (selectionTimerRef.current) clearTimeout(selectionTimerRef.current);

      isDrawingRef.current = true;
      lassoPointsRef.current = [{ x: e.clientX, y: e.clientY }];

      let svg = lassoSvgRef.current;
      if (!svg) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.id = 'ps-lasso-svg';
        svg.style.position = 'fixed';
        svg.style.inset = '0';
        svg.style.width = '100vw';
        svg.style.height = '100vh';
        svg.style.pointerEvents = 'none';
        svg.style.zIndex = '9992';
        svg.innerHTML = '<polygon class="ps-lasso-polygon-path" points="" />';
        document.body.appendChild(svg);
        lassoSvgRef.current = svg;
      }

      svg.style.display = 'block';
      svg.style.opacity = '1';
      const poly = svg.querySelector('polygon');
      if (poly) {
        poly.setAttribute('points', `${e.clientX},${e.clientY}`);
      }
    };

    const handleMouseMove = (e) => {
      if (!isDrawingRef.current || !lassoSvgRef.current) return;
      e.preventDefault();

      lassoPointsRef.current.push({ x: e.clientX, y: e.clientY });
      const pointsStr = lassoPointsRef.current.map((p) => `${p.x},${p.y}`).join(' ');

      const poly = lassoSvgRef.current.querySelector('polygon');
      if (poly) {
        poly.setAttribute('points', pointsStr);
      }
    };

    const handleMouseUp = () => {
      if (!isDrawingRef.current) return;
      isDrawingRef.current = false;

      if (lassoPointsRef.current.length > 2) {
        const first = lassoPointsRef.current[0];
        lassoPointsRef.current.push(first);
        const pointsStr = lassoPointsRef.current.map((p) => `${p.x},${p.y}`).join(' ');
        const poly = lassoSvgRef.current?.querySelector('polygon');
        if (poly) poly.setAttribute('points', pointsStr);
      }

      if (selectionTimerRef.current) clearTimeout(selectionTimerRef.current);
      selectionTimerRef.current = setTimeout(() => {
        if (lassoSvgRef.current) {
          lassoSvgRef.current.style.transition = 'opacity 0.5s ease';
          lassoSvgRef.current.style.opacity = '0';
          setTimeout(() => {
            if (lassoSvgRef.current) lassoSvgRef.current.style.display = 'none';
          }, 500);
        }
      }, 3000);
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (selectionTimerRef.current) clearTimeout(selectionTimerRef.current);
    };
  }, [activeTool]);

  // -------------------------------------------------------------
  // 4. MAGIC WAND TOOL (W) - Select & Highlight Matching Elements
  // -------------------------------------------------------------
  useEffect(() => {
    if (activeTool !== 'wand') {
      document.body.classList.remove('ps-wand-mode');
      clearMagicSelections();
      return;
    }

    document.body.classList.add('ps-wand-mode');

    const handleWandClick = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) return;
      e.preventDefault();
      e.stopPropagation();

      clearMagicSelections();
      if (selectionTimerRef.current) clearTimeout(selectionTimerRef.current);

      const target = e.target;
      let matchingSelector = '';

      if (target.closest('.work-card')) matchingSelector = '.work-card';
      else if (target.closest('.hero-card')) matchingSelector = '.hero-card';
      else if (target.closest('.about-card')) matchingSelector = '.about-card';
      else if (target.closest('.contact-card')) matchingSelector = '.contact-card';
      else if (target.closest('.stat-card')) matchingSelector = '.stat-card';
      else if (target.closest('button')) matchingSelector = 'button';
      else if (target.closest('a')) matchingSelector = 'a';
      else if (target.closest('h1, h2, h3')) matchingSelector = 'h1, h2, h3';
      else if (target.closest('img')) matchingSelector = 'img';
      else if (target.closest('.pill, .tag')) matchingSelector = '.pill, .tag';
      else matchingSelector = target.tagName.toLowerCase();

      const matchingElements = document.querySelectorAll(matchingSelector);
      matchingElements.forEach((el) => {
        if (!el.closest('.ps-toolbar-wrapper') && !el.closest('.ps-color-picker-modal')) {
          el.classList.add('ps-magic-selected');
          wandSelectedElsRef.current.add(el);
        }
      });

      selectionTimerRef.current = setTimeout(() => {
        clearMagicSelections();
      }, 3500);
    };

    window.addEventListener('click', handleWandClick, true);

    return () => {
      document.body.classList.remove('ps-wand-mode');
      clearMagicSelections();
      window.removeEventListener('click', handleWandClick, true);
      if (selectionTimerRef.current) clearTimeout(selectionTimerRef.current);
    };
  }, [activeTool]);

  // -------------------------------------------------------------
  // 5. CROP TOOL (C) - Draw Crop Box & Zoom Cropped Area (2s Auto-Reset)
  // -------------------------------------------------------------
  useEffect(() => {
    if (activeTool !== 'crop') {
      document.body.classList.remove('ps-crop-mode');
      resetCropZoom();
      return;
    }

    document.body.classList.add('ps-crop-mode');

    const handleMouseDown = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) return;
      e.preventDefault();

      if (cropTimerRef.current) clearTimeout(cropTimerRef.current);

      isDrawingRef.current = true;
      marqueeStartRef.current = { x: e.clientX, y: e.clientY };

      let box = cropBoxRef.current;
      if (!box) {
        box = document.createElement('div');
        box.className = 'ps-crop-drawn-box';
        box.innerHTML = `
          <div style="position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 1fr 1fr; grid-template-rows: 1fr 1fr 1fr; pointer-events: none;">
            ${[...Array(9)].map(() => '<div style="border: 0.5px dashed rgba(255,255,255,0.35);"></div>').join('')}
          </div>
        `;
        document.body.appendChild(box);
        cropBoxRef.current = box;
      }

      box.style.display = 'block';
      box.style.left = `${e.clientX}px`;
      box.style.top = `${e.clientY}px`;
      box.style.width = '0px';
      box.style.height = '0px';
      box.style.opacity = '1';
    };

    const handleMouseMove = (e) => {
      if (!isDrawingRef.current || !cropBoxRef.current) return;
      e.preventDefault();

      const startX = marqueeStartRef.current.x;
      const startY = marqueeStartRef.current.y;
      const currentX = e.clientX;
      const currentY = e.clientY;

      const left = Math.min(startX, currentX);
      const top = Math.min(startY, currentY);
      const width = Math.max(25, Math.abs(currentX - startX));
      const height = Math.max(25, Math.abs(currentY - startY));

      const box = cropBoxRef.current;
      box.style.left = `${left}px`;
      box.style.top = `${top}px`;
      box.style.width = `${width}px`;
      box.style.height = `${height}px`;
    };

    const handleMouseUp = () => {
      if (!isDrawingRef.current || !cropBoxRef.current) return;
      isDrawingRef.current = false;

      const box = cropBoxRef.current;
      const rect = box.getBoundingClientRect();

      if (rect.width > 25 && rect.height > 25) {
        const targetEl = document.querySelector('main') || document.body;

        const scaleX = window.innerWidth / rect.width;
        const scaleY = window.innerHeight / rect.height;
        const zoomScale = Math.min(Math.max(Math.min(scaleX, scaleY), 1.25), 3.0);

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const deltaX = (window.innerWidth / 2 - centerX);
        const deltaY = (window.innerHeight / 2 - centerY);

        targetEl.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        targetEl.style.transform = `translate3d(${deltaX * (zoomScale - 0.5)}px, ${deltaY * (zoomScale - 0.5)}px, 0) scale(${zoomScale})`;
      }

      if (cropTimerRef.current) clearTimeout(cropTimerRef.current);
      cropTimerRef.current = setTimeout(() => {
        resetCropZoom();
      }, 2000);
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.body.classList.remove('ps-crop-mode');
      resetCropZoom();
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (cropTimerRef.current) clearTimeout(cropTimerRef.current);
    };
  }, [activeTool]);

  // -------------------------------------------------------------
  // 6. EYEDROPPER TOOL (I) - Recolor Webpage Texts & Elements (2s Auto-Reset)
  // -------------------------------------------------------------
  useEffect(() => {
    if (activeTool !== 'eyedropper') {
      document.body.classList.remove('ps-eyedropper-mode');
      setLoupePos((prev) => ({ ...prev, show: false }));
      restoreRecoloredElements();
      return;
    }

    document.body.classList.add('ps-eyedropper-mode');

    const handleMouseMove = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) {
        setLoupePos((prev) => ({ ...prev, show: false }));
        return;
      }

      setLoupePos({ x: e.clientX, y: e.clientY, show: true });
    };

    const handleRecolorClick = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('#neon-grid-canvas') || e.target.closest('.ps-color-picker-modal')) return;
      e.preventDefault();
      e.stopPropagation();

      const target = e.target;
      const elementToRecolor = target.closest('h1, h2, h3, p, span, button, a, img, .pill, .tag, .work-card, .hero-card, .about-card, .contact-card, .stat-card') || target;

      if (elementToRecolor) {
        if (eyedropperTimerRef.current) clearTimeout(eyedropperTimerRef.current);

        if (!recoloredElementsRef.current.has(elementToRecolor)) {
          recoloredElementsRef.current.set(elementToRecolor, {
            color: elementToRecolor.style.color,
            borderColor: elementToRecolor.style.borderColor,
            textShadow: elementToRecolor.style.textShadow,
            boxShadow: elementToRecolor.style.boxShadow,
          });
        }

        elementToRecolor.style.transition = 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
        elementToRecolor.style.color = foregroundColor;
        elementToRecolor.style.borderColor = foregroundColor;
        elementToRecolor.style.textShadow = `0 0 12px ${foregroundColor}`;
        elementToRecolor.style.boxShadow = `0 0 25px ${foregroundColor}44`;

        if (eyedropperTimerRef.current) clearTimeout(eyedropperTimerRef.current);
        eyedropperTimerRef.current = setTimeout(() => {
          restoreRecoloredElements();
        }, 2000);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleRecolorClick, true);

    return () => {
      document.body.classList.remove('ps-eyedropper-mode');
      setLoupePos((prev) => ({ ...prev, show: false }));
      restoreRecoloredElements();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleRecolorClick, true);
      if (eyedropperTimerRef.current) clearTimeout(eyedropperTimerRef.current);
    };
  }, [activeTool, foregroundColor]);

  // -------------------------------------------------------------
  // 7. ERASER TOOL (E) - Erase Texts & Images with 2s Auto-Reset
  // -------------------------------------------------------------
  useEffect(() => {
    if (activeTool !== 'eraser') {
      document.body.classList.remove('ps-eraser-mode');
      restoreErasedElements();
      return;
    }

    document.body.classList.add('ps-eraser-mode');

    let isEraserDragging = false;

    const eraseTargetUnderCursor = (x, y) => {
      const target = document.elementFromPoint(x, y);
      if (!target || target.closest('.ps-toolbar-wrapper') || target.closest('#neon-grid-canvas') || target.closest('.ps-color-picker-modal')) return;

      const erasableEl = target.closest('img, h1, h2, h3, p, span, button, a, .work-card, .hero-card, .about-card, .contact-card, .stat-card, .pill, .tag') || target;

      if (erasableEl && !erasedElementsRef.current.has(erasableEl)) {
        erasableEl.style.transition = 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
        erasableEl.style.opacity = '0.04';
        erasableEl.style.filter = 'blur(14px)';
        erasableEl.style.transform = 'scale(0.95)';
        erasedElementsRef.current.add(erasableEl);
      }
    };

    const handleMouseDown = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) return;
      e.preventDefault();

      if (eraserTimerRef.current) clearTimeout(eraserTimerRef.current);
      isEraserDragging = true;
      eraseTargetUnderCursor(e.clientX, e.clientY);
    };

    const handleMouseMove = (e) => {
      if (!isEraserDragging) return;
      e.preventDefault();
      eraseTargetUnderCursor(e.clientX, e.clientY);
    };

    const handleMouseUp = () => {
      if (!isEraserDragging) return;
      isEraserDragging = false;

      if (eraserTimerRef.current) clearTimeout(eraserTimerRef.current);
      eraserTimerRef.current = setTimeout(() => {
        restoreErasedElements();
      }, 2000);
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.body.classList.remove('ps-eraser-mode');
      restoreErasedElements();
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (eraserTimerRef.current) clearTimeout(eraserTimerRef.current);
    };
  }, [activeTool]);

  // -------------------------------------------------------------
  // 8. BRUSH TOOL (B) - Ultra-Smooth Glowing Paint Canvas
  // -------------------------------------------------------------
  useEffect(() => {
    if (activeTool !== 'brush') {
      document.body.classList.remove('ps-brush-mode');
      return;
    }

    document.body.classList.add('ps-brush-mode');

    let canvas = canvasRef.current;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'ps-drawing-overlay-canvas';
      canvas.style.position = 'fixed';
      canvas.style.inset = '0';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '9991';
      document.body.appendChild(canvas);
      canvasRef.current = canvas;
    }

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let isDrawing = false;
    let autoClearTimer = null;

    const handleResize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const handleMouseDown = (e) => {
      if (e.target.closest('.ps-toolbar-wrapper') || e.target.closest('.ps-color-picker-modal')) return;
      isDrawing = true;
      strokePointsRef.current = [{ x: e.clientX, y: e.clientY }];

      if (autoClearTimer) clearTimeout(autoClearTimer);
    };

    const handleMouseMove = (e) => {
      if (!isDrawing) return;

      const pts = strokePointsRef.current;
      pts.push({ x: e.clientX, y: e.clientY });

      if (pts.length > 2) {
        const p1 = pts[pts.length - 2];
        const p2 = pts[pts.length - 1];
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
        ctx.strokeStyle = foregroundColor;
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = foregroundColor;
        ctx.shadowBlur = 24;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 0;
        ctx.stroke();
      }
    };

    const handleMouseUp = () => {
      if (!isDrawing) return;
      isDrawing = false;

      if (autoClearTimer) clearTimeout(autoClearTimer);
      autoClearTimer = setTimeout(() => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }, 3500);
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.body.classList.remove('ps-brush-mode');
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (autoClearTimer) clearTimeout(autoClearTimer);
    };
  }, [activeTool, foregroundColor]);

  const handleToolClick = (toolId) => {
    if (activeTool === toolId) {
      setActiveTool(null);
      return;
    }

    setActiveTool(toolId);

    if (toolId === 'type') {
      const contactEl = document.getElementById('contact');
      if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth' });
    } else if (toolId === 'hand') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (toolId === 'zoom') {
      window.scrollBy({ top: 350, behavior: 'smooth' });
    }
  };

  const swapColors = () => {
    setForegroundColor(backgroundColor);
    setBackgroundColor(foregroundColor);
  };

  return (
    <>
      {/* EYEDROPPER LIVE COLOR LOUPE HUD */}
      {loupePos.show && activeTool === 'eyedropper' && (
        <div
          style={{
            position: 'fixed',
            left: `${loupePos.x + 18}px`,
            top: `${loupePos.y - 45}px`,
            zIndex: 9999,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: '#1a1a1a',
            border: '1.5px solid #ffffff',
            borderRadius: '999px',
            padding: '4px 10px 4px 6px',
            boxShadow: '0 8px 25px rgba(0,0,0,0.85), 0 0 10px rgba(255,255,255,0.2)',
            animation: 'psTooltipFadeIn 0.15s ease',
          }}
        >
          <div
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: foregroundColor,
              border: '1.5px solid #ffffff',
              boxShadow: '0 0 6px rgba(0,0,0,0.5)',
            }}
          />
          <span style={{ fontSize: '11px', fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: '#ffffff' }}>
            {foregroundColor}
          </span>
        </div>
      )}

      {/* PHOTOSHOP COLOR PICKER MODAL POPUP */}
      {showColorPicker && (
        <div
          className="ps-color-picker-modal"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'psTooltipFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div
            style={{
              width: '320px',
              background: '#2b2b2b',
              border: '1px solid #444444',
              borderRadius: '6px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.9), 0 0 1px rgba(255, 255, 255, 0.2)',
              overflow: 'hidden',
              fontFamily: 'Inter, sans-serif',
              color: '#ffffff',
            }}
          >
            {/* TITLE BAR */}
            <div
              style={{
                background: '#1f1f1f',
                padding: '8px 12px',
                borderBottom: '1px solid #3a3a3a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.2px' }}>
                Color Picker ({pickerTarget === 'fg' ? 'Foreground Color' : 'Background Color'})
              </span>
              <button
                onClick={() => setShowColorPicker(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#aaaaaa',
                  fontSize: '14px',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                ✕
              </button>
            </div>

            {/* MODAL BODY */}
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* CURRENT VS NEW COLOR PREVIEW BAR */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                  <span style={{ fontSize: '10px', color: '#aaaaaa', fontWeight: 600 }}>CURRENT / NEW</span>
                  <div style={{ display: 'flex', height: '36px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #444' }}>
                    <div style={{ flex: 1, background: pickerTarget === 'fg' ? foregroundColor : backgroundColor }} />
                    <div style={{ flex: 1, background: tempColor }} />
                  </div>
                </div>

                {/* NATIVE COLOR WHEEL TRIGGER */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                  <span style={{ fontSize: '10px', color: '#aaaaaa', fontWeight: 600 }}>WHEEL</span>
                  <input
                    type="color"
                    value={tempColor}
                    onChange={(e) => setTempColor(e.target.value)}
                    style={{
                      width: '36px',
                      height: '36px',
                      padding: 0,
                      border: '1px solid #555',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      background: 'none',
                    }}
                  />
                </div>
              </div>

              {/* PALETTE PRESET SWATCHES GRID */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '10px', color: '#aaaaaa', fontWeight: 600 }}>SWATCH PALETTE</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '6px' }}>
                  {PRESET_PALETTE.map((color) => (
                    <button
                      key={color}
                      onClick={() => setTempColor(color)}
                      style={{
                        width: '28px',
                        height: '24px',
                        borderRadius: '3px',
                        background: color,
                        border: tempColor.toLowerCase() === color.toLowerCase() ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.2)',
                        boxShadow: tempColor.toLowerCase() === color.toLowerCase() ? '0 0 8px rgba(255,255,255,0.8)' : 'none',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'transform 0.1s ease',
                      }}
                      onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
                      onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                    />
                  ))}
                </div>
              </div>

              {/* HEX VALUE INPUT */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#1c1c1c', border: '1px solid #444', borderRadius: '4px', padding: '6px 10px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#31a8ff', fontFamily: 'monospace' }}>#</span>
                <input
                  type="text"
                  value={tempColor.replace('#', '')}
                  onChange={(e) => setTempColor('#' + e.target.value)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontWeight: 700,
                    width: '100%',
                    outline: 'none',
                  }}
                />
              </div>

              {/* OK / CANCEL BUTTONS */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                <button
                  onClick={() => setShowColorPicker(false)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '4px',
                    background: '#3a3a3a',
                    border: '1px solid #555555',
                    color: '#cccccc',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleApplyColor}
                  style={{
                    padding: '6px 16px',
                    borderRadius: '4px',
                    background: '#31a8ff',
                    border: '1px solid #1a8ad4',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: '0 0 12px rgba(49, 168, 255, 0.4)',
                  }}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING TOOLBAR */}
      <div
        className="ps-toolbar-wrapper"
        style={{
          position: 'fixed',
          left: isCollapsed ? '-34px' : '32px',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 9995,
          transition: 'left 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          userSelect: 'none',
        }}
      >
        {/* COLLAPSE / EXPAND » ARROW TAB */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? 'Expand Photoshop Toolbar' : 'Collapse Photoshop Toolbar'}
          style={{
            position: 'absolute',
            right: '-18px',
            top: '6px',
            width: '18px',
            height: '24px',
            background: '#333333',
            border: '1px solid #444444',
            borderLeft: 'none',
            borderRadius: '0 4px 4px 0',
            color: '#cccccc',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            boxShadow: '2px 0 8px rgba(0, 0, 0, 0.5)',
            zIndex: 10,
          }}
        >
          {isCollapsed ? '»' : '«'}
        </button>

        {/* EXACT PHOTOSHOP TOOLBAR CONTAINER */}
        <div
          style={{
            background: '#333333',
            border: '1px solid #262626',
            borderRadius: '4px',
            padding: '4px 3px 6px',
            boxShadow: '0 12px 35px rgba(0, 0, 0, 0.6), 0 0 1px rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '36px',
            boxSizing: 'border-box',
          }}
        >
          {/* TOP EXPAND ARROW & TEXTURED GRIP BAR */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', marginBottom: '4px' }}>
            <div
              onClick={() => setIsCollapsed(!isCollapsed)}
              style={{
                color: '#aaaaaa',
                fontSize: '10px',
                cursor: 'pointer',
                lineHeight: 1,
                padding: '2px 0',
              }}
            >
              »
            </div>
            {/* TEXTURED GRIP LINES */}
            <div style={{
              width: '20px',
              height: '3px',
              borderTop: '1px solid #444444',
              borderBottom: '1px solid #444444',
              margin: '1px 0 3px',
            }} />
          </div>

          {/* TOOL ICONS COLUMN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', width: '100%' }}>
            {PS_TOOLS.map((tool) => {
              const isActive = activeTool === tool.id;
              const isHovered = hoveredTool === tool.id;

              return (
                <div key={tool.id} style={{ position: 'relative', width: '100%' }}>
                  <button
                    onClick={() => handleToolClick(tool.id)}
                    onMouseEnter={() => setHoveredTool(tool.id)}
                    onMouseLeave={() => setHoveredTool(null)}
                    aria-label={`${tool.name} (${tool.shortcut})`}
                    style={{
                      width: '30px',
                      height: '28px',
                      margin: '0 auto',
                      borderRadius: '2px',
                      background: isActive ? '#222222' : 'transparent',
                      border: isActive ? '1px solid #555555' : '1px solid transparent',
                      color: isActive ? '#ffffff' : '#d0d0d0',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      transition: 'all 0.1s ease',
                      padding: 0,
                    }}
                    onMouseOver={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.background = '#3d3d3d';
                        e.currentTarget.style.color = '#ffffff';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = '#d0d0d0';
                      }
                    }}
                  >
                    {tool.isText ? (
                      <span style={{ fontFamily: 'Outfit, serif', fontWeight: 800, fontSize: '15px' }}>T</span>
                    ) : tool.isDots ? (
                      <span style={{ fontSize: '11px', letterSpacing: '-1px', color: '#aaaaaa' }}>•••</span>
                    ) : (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {tool.svg}
                      </svg>
                    )}

                    {/* TINY SUB-TOOL TRIANGLE INDICATOR IN BOTTOM RIGHT CORNER */}
                    <svg
                      width="4"
                      height="4"
                      viewBox="0 0 6 6"
                      style={{
                        position: 'absolute',
                        right: '1.5px',
                        bottom: '1.5px',
                        fill: isActive ? '#ffffff' : '#888888',
                        pointerEvents: 'none',
                      }}
                    >
                      <polygon points="6,0 6,6 0,6" />
                    </svg>
                  </button>

                  {/* PHOTOSHOP RICH TOOLTIP TUTORIAL CARD */}
                  {isHovered && (
                    <div
                      className="ps-rich-tooltip"
                      style={{
                        position: 'absolute',
                        left: '42px',
                        top: '-15px',
                        background: '#1e1e1e',
                        border: '1px solid #444444',
                        borderRadius: '6px',
                        padding: '10px 12px',
                        width: '210px',
                        boxShadow: '0 12px 30px rgba(0, 0, 0, 0.85), 0 0 1px rgba(255, 255, 255, 0.1)',
                        pointerEvents: 'none',
                        zIndex: 100,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        animation: 'psTooltipFadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      {/* HEADER TITLE & SHORTCUT BADGE */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'Inter, sans-serif', color: '#ffffff' }}>
                          {tool.name}
                        </span>
                        <span style={{ fontSize: '10px', fontFamily: 'JetBrains Mono, monospace', color: '#31a8ff', background: 'rgba(49, 168, 255, 0.18)', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(49, 168, 255, 0.3)' }}>
                          ({tool.shortcut})
                        </span>
                      </div>

                      {/* TUTORIAL MINI ANIMATION/PREVIEW BOX */}
                      <div
                        style={{
                          width: '100%',
                          height: '75px',
                          background: '#121212',
                          border: '1px solid #333333',
                          borderRadius: '4px',
                          overflow: 'hidden',
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {tool.id === 'move' ? (
                          <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div className="ps-tutorial-card-anim">
                              <span>Layer</span>
                            </div>
                            <div className="ps-tutorial-cursor-anim">↗</div>
                          </div>
                        ) : tool.id === 'marquee' ? (
                          <div style={{ width: '50px', height: '35px', border: '1.5px dashed #31a8ff', borderRadius: '2px', animation: 'psBlink 1s infinite' }} />
                        ) : tool.id === 'lasso' ? (
                          <svg width="60" height="40" viewBox="0 0 60 40">
                            <polygon points="10,10 50,8 45,32 15,30" stroke="#31a8ff" strokeWidth="1.5" strokeDasharray="3 3" fill="rgba(49,168,255,0.2)" />
                          </svg>
                        ) : tool.id === 'wand' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '18px', animation: 'psBlink 0.8s infinite' }}>🪄</span>
                            <div style={{ width: '30px', height: '30px', border: '1.5px dashed #a855f7', borderRadius: '4px', background: 'rgba(168, 85, 247, 0.2)' }} />
                          </div>
                        ) : tool.id === 'eyedropper' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: foregroundColor, border: '2px solid #ffffff' }} />
                            <span style={{ fontSize: '11px', color: '#ffffff', fontFamily: 'monospace' }}>{foregroundColor}</span>
                          </div>
                        ) : tool.id === 'brush' ? (
                          <svg width="60" height="35" viewBox="0 0 60 35">
                            <path d="M10,25 Q 30,5 50,20" stroke={foregroundColor} strokeWidth="4" fill="none" strokeLinecap="round" />
                          </svg>
                        ) : tool.id === 'eraser' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '35px', height: '25px', background: 'rgba(255,255,255,0.1)', border: '1px dashed #ffffff', opacity: 0.3 }} />
                            <span style={{ fontSize: '14px', animation: 'psBlink 0.8s infinite' }}>🧹</span>
                          </div>
                        ) : tool.id === 'crop' ? (
                          <div style={{ width: '45px', height: '30px', border: '1.5px dashed #ffffff', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gridTemplateRows: '1fr 1fr 1fr' }}>
                            {[...Array(9)].map((_, idx) => (
                              <div key={idx} style={{ border: '0.5px solid rgba(255,255,255,0.3)' }} />
                            ))}
                          </div>
                        ) : tool.id === 'type' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#31a8ff', fontFamily: 'Outfit, sans-serif', fontWeight: 'bold', fontSize: '14px' }}>
                            <span>T</span>
                            <span className="ps-typing-cursor">|</span>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#31a8ff' }}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              {tool.svg || <rect x="3" y="3" width="18" height="18" rx="2"/>}
                            </svg>
                          </div>
                        )}
                      </div>

                      {/* DESCRIPTION */}
                      <p style={{ margin: 0, fontSize: '11px', color: '#cccccc', lineHeight: 1.4, fontFamily: 'Inter, sans-serif' }}>
                        {tool.desc}
                      </p>

                      {/* FOOTER LEARN LINK */}
                      <div style={{ fontSize: '10px', color: '#31a8ff', fontWeight: 600, fontFamily: 'Inter, sans-serif' }}>
                        Learn how to use {tool.name} ↗
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* SEPARATOR LINE */}
          <div style={{ width: '22px', height: '1px', background: '#444444', margin: '4px 0' }} />

          {/* SWAP COLORS ICON & DEFAULT D/X */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '22px', marginBottom: '2px' }}>
            <div
              onClick={() => {
                setForegroundColor('#a855f7');
                setBackgroundColor('#000000');
              }}
              title="Default Colors (D)"
              style={{
                width: '8px',
                height: '8px',
                border: '1px solid #aaaaaa',
                background: '#000000',
                cursor: 'pointer',
              }}
            />
            <div
              onClick={swapColors}
              title="Switch Colors (X)"
              style={{ color: '#aaaaaa', fontSize: '10px', cursor: 'pointer', lineHeight: 1 }}
            >
              ⇄
            </div>
          </div>

          {/* FOREGROUND & BACKGROUND COLOR SWATCHES */}
          <div
            style={{
              position: 'relative',
              width: '24px',
              height: '24px',
              margin: '2px 0 4px',
              cursor: 'pointer',
            }}
            onClick={swapColors}
            title="Click to swap colors — Double click to open Color Picker Palette"
          >
            {/* BACKGROUND COLOR SWATCH */}
            <div
              onDoubleClick={(e) => {
                e.stopPropagation();
                handleDoubleClickSwatch('bg');
              }}
              title="Double click to change Background Color"
              style={{
                position: 'absolute',
                bottom: '0',
                right: '0',
                width: '15px',
                height: '15px',
                background: backgroundColor,
                border: '1.5px solid #ffffff',
                boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
                cursor: 'pointer',
              }}
            />
            {/* FOREGROUND COLOR SWATCH */}
            <div
              id="ps-fg-swatch"
              onDoubleClick={(e) => {
                e.stopPropagation();
                handleDoubleClickSwatch('fg');
              }}
              title="Double click to change Foreground Color"
              style={{
                position: 'absolute',
                top: '0',
                left: '0',
                width: '15px',
                height: '15px',
                background: foregroundColor,
                border: '1.5px solid #ffffff',
                boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
                zIndex: 2,
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                cursor: 'pointer',
              }}
            />
          </div>

          {/* QUICK MASK MODE BUTTON */}
          <div
            title="Edit in Quick Mask Mode (Q)"
            style={{
              width: '22px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#aaaaaa',
              cursor: 'pointer',
              marginTop: '2px',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18"/>
              <circle cx="12" cy="12" r="5" strokeDasharray="2 2"/>
            </svg>
          </div>

          {/* SCREEN MODE BUTTON */}
          <div
            title="Change Screen Mode (F)"
            style={{
              width: '22px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#aaaaaa',
              cursor: 'pointer',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="14" height="14" rx="1"/>
              <rect x="7" y="7" width="14" height="14" rx="1"/>
            </svg>
          </div>
        </div>
      </div>

      {/* MOVE & WAND & BRUSH & ERASER GLOBAL ANIMATIONS */}
    </>
  );
}
