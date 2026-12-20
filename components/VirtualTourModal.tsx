import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  X,
  RotateCw,
  Pause,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Compass,
  MoveHorizontal,
  ChevronLeft,
  ChevronRight,
  MapPin,
  ArrowUpRight,
  Building2,
} from 'lucide-react';
import { Property } from '../types';
import { getVirtualTourScenes, VirtualTourScene } from '../utils/propertyTier';

interface VirtualTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property;
}

const normalizeYaw = (deg: number): number => {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
};

const getCardinalDirection = (deg: number): string => {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(normalizeYaw(deg) / 45) % 8;
  return dirs[idx];
};

export const VirtualTourModal: React.FC<VirtualTourModalProps> = ({
  isOpen,
  onClose,
  property,
}) => {
  const scenes: VirtualTourScene[] = useMemo(() => getVirtualTourScenes(property), [property]);

  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [yaw, setYaw] = useState(120);
  const [pitch, setPitch] = useState(0);
  const [zoom, setZoom] = useState(1.08);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const modalContainerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const velocityRef = useRef<{ vx: number; vy: number }>({ vx: 0, vy: 0 });
  const lastPointerRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const activeScene = scenes[activeSceneIndex] || scenes[0];

  // Respect user's reduced-motion preference on open
  useEffect(() => {
    if (!isOpen) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setIsAutoRotating(!prefersReduced);
    setActiveSceneIndex(0);
    setYaw(scenes[0]?.initialYaw ?? 120);
    setPitch(0);
    setZoom(1.08);
    setIsTransitioning(false);
  }, [isOpen, scenes]);

  // Smooth animation loop for auto-rotation and drag inertia
  useEffect(() => {
    if (!isOpen) return;
    let rafId: number;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isDragging) {
        const { vx, vy } = velocityRef.current;
        if (Math.abs(vx) > 0.2 || Math.abs(vy) > 0.1) {
          setYaw((prev) => normalizeYaw(prev + vx * dt));
          setPitch((prev) => Math.max(-12, Math.min(12, prev + vy * dt)));
          velocityRef.current = { vx: vx * 0.92, vy: vy * 0.9 };
        } else if (isAutoRotating && !isTransitioning) {
          setYaw((prev) => normalizeYaw(prev + 9 * dt));
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, isDragging, isAutoRotating, isTransitioning]);

  const selectScene = useCallback(
    (index: number) => {
      if (index === activeSceneIndex || index < 0 || index >= scenes.length) return;
      setIsTransitioning(true);
      setTimeout(() => {
        setActiveSceneIndex(index);
        setYaw(scenes[index]?.initialYaw ?? 150);
        setPitch(0);
        setTimeout(() => setIsTransitioning(false), 180);
      }, 150);
    },
    [activeSceneIndex, scenes]
  );

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft') {
        setIsAutoRotating(false);
        setYaw((prev) => normalizeYaw(prev - 12));
      } else if (e.key === 'ArrowRight') {
        setIsAutoRotating(false);
        setYaw((prev) => normalizeYaw(prev + 12));
      } else if (e.key === 'ArrowUp') {
        setPitch((prev) => Math.min(12, prev + 3));
      } else if (e.key === 'ArrowDown') {
        setPitch((prev) => Math.max(-12, prev - 3));
      } else if (e.key === '+' || e.key === '=') {
        setZoom((prev) => Math.min(2.0, Number((prev + 0.15).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((prev) => Math.max(1.0, Number((prev - 0.15).toFixed(2))));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  if (!isOpen || !activeScene) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setIsAutoRotating(false);
    velocityRef.current = { vx: 0, vy: 0 };
    dragStartRef.current = { x: e.clientX, y: e.clientY, yaw, pitch };
    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const stageWidth = stageRef.current?.clientWidth || 1000;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;

    const sensitivityYaw = 140 / (stageWidth * zoom);
    const sensitivityPitch = 0.035 / zoom;

    const nextYaw = normalizeYaw(dragStartRef.current.yaw - dx * sensitivityYaw);
    const nextPitch = Math.max(-12, Math.min(12, dragStartRef.current.pitch + dy * sensitivityPitch));

    setYaw(nextYaw);
    setPitch(nextPitch);

    const now = performance.now();
    if (lastPointerRef.current) {
      const dt = Math.max((now - lastPointerRef.current.time) / 1000, 0.008);
      const stepDx = e.clientX - lastPointerRef.current.x;
      const stepDy = e.clientY - lastPointerRef.current.y;
      velocityRef.current = {
        vx: Math.max(-180, Math.min(180, (-stepDx * sensitivityYaw) / dt)),
        vy: Math.max(-30, Math.min(30, (stepDy * sensitivityPitch) / dt)),
      };
    }
    lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((prev) => Math.max(1.0, Math.min(2.0, Number((prev + delta).toFixed(2)))));
  };

  const toggleFullscreen = () => {
    if (!modalContainerRef.current) return;
    if (!document.fullscreenElement) {
      modalContainerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const resetView = () => {
    setYaw(activeScene.initialYaw);
    setPitch(0);
    setZoom(1.08);
    velocityRef.current = { vx: 0, vy: 0 };
  };

  // Seamless panoramic track math:
  // Track width is 900% of stage (3 cycles of [Normal 150%, Mirrored 150%]).
  // One full 360° cycle = 33.333333% of track width. Stage FOV at 1x = 120°.
  const normalizedYaw = normalizeYaw(yaw);
  const trackTranslateX = -33.333333 - (normalizedYaw / 360) * 33.333333;
  const trackTranslateY = (pitch / 12) * 10;
  const viewCenterYaw = normalizeYaw(normalizedYaw + 60);
  const cardinal = getCardinalDirection(viewCenterYaw);

  const imageFailed = failedImages[activeScene.imageUrl];

  return (
    <div
      ref={modalContainerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`360-degree virtual tour of ${property.title}`}
      className="fixed inset-0 z-[200] bg-slate-950 text-white flex flex-col select-none overflow-hidden"
    >
      {/* Top Overlay Header Bar */}
      <header className="relative z-30 flex items-center justify-between gap-4 px-4 sm:px-6 py-4 bg-gradient-to-b from-slate-950/90 via-slate-950/60 to-transparent">
        <div className="min-w-0 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-primary-300" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-primary-300">360° Virtual Tour</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{activeScene.title}</span>
            </div>
            <h2 className="text-base sm:text-lg font-serif font-bold text-white truncate">
              {property.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Compass Heading Readout */}
          <div
            className="hidden md:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/15 text-xs text-slate-200 tabular-nums"
            aria-label={`Current heading ${Math.round(viewCenterYaw)} degrees ${cardinal}`}
          >
            <Compass className="w-3.5 h-3.5 text-primary-300" />
            <span className="font-mono font-medium">
              {String(Math.round(viewCenterYaw)).padStart(3, '0')}° {cardinal}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-950/75 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-950/75 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Close virtual tour"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main 360 Panoramic Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={`relative flex-1 overflow-hidden touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Zoom Layer */}
        <div
          className={`w-full h-full relative transition-opacity duration-300 ${
            isTransitioning ? 'opacity-30' : 'opacity-100'
          }`}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging
              ? 'opacity 200ms ease'
              : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms ease',
          }}
        >
          {imageFailed ? (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center gap-3 p-8 text-center">
              <Building2 className="w-12 h-12 text-slate-500" />
              <p className="text-lg font-serif text-slate-200">{activeScene.title}</p>
              <p className="text-sm text-slate-400 max-w-md">{activeScene.subtitle}</p>
            </div>
          ) : (
            /* 3-Cycle Mirrored Panoramic Track (6 tiles = 900% stage width) */
            <div
              className="absolute left-0 flex h-[136%] -top-[18%] will-change-transform"
              style={{
                width: '900%',
                transform: `translate3d(${trackTranslateX}%, ${trackTranslateY}%, 0)`,
              }}
            >
              {[0, 1, 2, 3, 4, 5].map((tileIndex) => {
                const isMirrored = tileIndex % 2 === 1;
                return (
                  <div
                    key={`${activeScene.id}-tile-${tileIndex}`}
                    className="h-full shrink-0 overflow-hidden"
                    style={{ width: '16.666667%' }}
                  >
                    <img
                      src={activeScene.imageUrl}
                      alt={`${property.title} - ${activeScene.title}`}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [activeScene.imageUrl]: true }))
                      }
                      className="w-full h-full object-cover pointer-events-none"
                      style={{
                        transform: isMirrored ? 'scaleX(-1)' : 'none',
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Spatial Room Hotspots */}
          {!imageFailed &&
            activeScene.hotspots.map((hotspot) => {
              const deltaYaw = ((hotspot.azimuthDeg - viewCenterYaw + 540) % 360) - 180;
              if (Math.abs(deltaYaw) > 58) return null;

              const leftPct = 50 + (deltaYaw / 120) * 100;
              const topPct = 50 + ((hotspot.pitchDeg - pitch) / 36) * 100;

              return (
                <button
                  key={hotspot.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectScene(hotspot.targetSceneIndex);
                  }}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex items-center gap-2.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-950/80 hover:bg-primary-600 backdrop-blur-md border border-white/25 text-white text-xs font-semibold shadow-2xl transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0"
                >
                  <span className="w-6 h-6 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                  <span>{hotspot.label}</span>
                </button>
              );
            })}
        </div>

        {/* Subtle Top/Bottom Scrims for Legibility */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-slate-950/50 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />

        {/* Left / Right Quick Pan Arrows */}
        <button
          type="button"
          onClick={() => {
            setIsAutoRotating(false);
            setYaw((prev) => normalizeYaw(prev - 30));
          }}
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-xl bg-slate-950/65 hover:bg-slate-950/90 backdrop-blur-md border border-white/15 text-white/85 hover:text-white absolute left-5 top-1/2 -translate-y-1/2 z-20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Pan view left"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            setIsAutoRotating(false);
            setYaw((prev) => normalizeYaw(prev + 30));
          }}
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-xl bg-slate-950/65 hover:bg-slate-950/90 backdrop-blur-md border border-white/15 text-white/85 hover:text-white absolute right-5 top-1/2 -translate-y-1/2 z-20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Pan view right"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Center Drag Instruction Hint (subtle, bottom-above controls) */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-950/65 backdrop-blur-sm border border-white/10 text-xs text-slate-200 whitespace-nowrap">
          <MoveHorizontal className="w-3.5 h-3.5 text-primary-300" />
          <span>Drag to look 360°</span>
          <span aria-hidden="true">·</span>
          <span>Scroll to zoom</span>
        </div>
      </div>

      {/* Bottom Interactive Controls & Room Selector Strip */}
      <footer className="relative z-30 bg-slate-950/95 border-t border-white/10 px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
          {/* Room / Scene Filmstrip */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 lg:pb-0">
            {scenes.map((scene, idx) => {
              const isActive = idx === activeSceneIndex;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => selectScene(idx)}
                  className={`flex items-center gap-2.5 p-1.5 pr-3.5 rounded-xl border text-left transition-all shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isActive
                      ? 'bg-white text-slate-900 border-white shadow-lg'
                      : 'bg-white/5 hover:bg-white/10 text-slate-200 border-white/10'
                  }`}
                >
                  <img
                    src={scene.imageUrl}
                    alt={scene.title}
                    referrerPolicy="no-referrer"
                    className="w-11 h-9 rounded-lg object-cover shrink-0 bg-slate-800"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold whitespace-nowrap">{scene.title}</p>
                    <p
                      className={`text-[11px] whitespace-nowrap ${
                        isActive ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      Room {idx + 1} of {scenes.length}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Panorama Controls */}
          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mr-2 hidden sm:flex">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span className="truncate max-w-[180px]">{property.location}</span>
            </div>

            <button
              type="button"
              onClick={() => setIsAutoRotating((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                isAutoRotating
                  ? 'bg-primary-600 text-white border-primary-500 hover:bg-primary-500'
                  : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
              }`}
            >
              {isAutoRotating ? <Pause className="w-3.5 h-3.5" /> : <RotateCw className="w-3.5 h-3.5" />}
              <span>{isAutoRotating ? 'Pause Orbit' : 'Auto-Rotate'}</span>
            </button>

            <button
              type="button"
              onClick={() => setZoom((prev) => Math.max(1.0, Number((prev - 0.18).toFixed(2))))}
              disabled={zoom <= 1.0}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Zoom out"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setZoom((prev) => Math.min(2.0, Number((prev + 0.18).toFixed(2))))}
              disabled={zoom >= 2.0}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Zoom in"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={resetView}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Reset camera view"
              title="Reset camera view"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
