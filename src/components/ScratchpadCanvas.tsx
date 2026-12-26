import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Eraser, PenLine, RotateCcw, Trash2 } from 'lucide-react';

interface Stroke {
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>;
}

interface ScratchpadCanvasProps {
  defaultOpen?: boolean;
  resetKey?: string | number;
}

const PEN_COLORS = [
  { id: 'ink', label: 'Black Ink', value: '#0f172a' },
  { id: 'blue', label: 'Blue', value: '#1d4ed8' },
  { id: 'teal', label: 'Teal', value: '#0f766e' },
] as const;

export function ScratchpadCanvas({ defaultOpen = true, resetKey }: ScratchpadCanvasProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [color, setColor] = useState<string>(PEN_COLORS[0].value);
  const [eraser, setEraser] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  strokesRef.current = strokes;

  const redraw = useCallback((list: Stroke[], active: Stroke | null = null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const drawStroke = (s: Stroke) => {
      if (s.points.length === 0) return;
      ctx.beginPath();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(s.points[0].x, s.points[0].y);
      if (s.points.length === 1) {
        ctx.lineTo(s.points[0].x + 0.1, s.points[0].y + 0.1);
      } else {
        for (let i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x, s.points[i].y);
        }
      }
      ctx.stroke();
    };

    for (const s of list) drawStroke(s);
    if (active) drawStroke(active);
    ctx.restore();
  }, []);

  useEffect(() => {
    setStrokes([]);
    activeStrokeRef.current = null;
    redraw([]);
  }, [redraw, resetKey]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      redraw(strokesRef.current, activeStrokeRef.current);
    };

    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, [open, redraw]);

  const getLocalPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getLocalPoint(e);
    activeStrokeRef.current = {
      color: eraser ? '#f8fafc' : color,
      width: eraser ? 16 : 2.25,
      points: [pt],
    };
    redraw(strokesRef.current, activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    activeStrokeRef.current.points.push(getLocalPoint(e));
    redraw(strokesRef.current, activeStrokeRef.current);
  };

  const finishStroke = () => {
    if (!drawingRef.current || !activeStrokeRef.current) return;
    drawingRef.current = false;
    const completed = activeStrokeRef.current;
    activeStrokeRef.current = null;
    const next = [...strokesRef.current, completed];
    setStrokes(next);
    redraw(next);
  };

  const handleUndo = () => {
    const next = strokes.slice(0, -1);
    setStrokes(next);
    redraw(next);
  };

  const handleClear = () => {
    setStrokes([]);
    activeStrokeRef.current = null;
    redraw([]);
  };

  return (
    <section
      aria-label="Scratchpad"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] print:hidden"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex flex-1 items-center gap-2 text-left"
        >
          <PenLine className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <span className="font-display text-base font-bold text-[var(--text-primary)]">
            Scratchpad
          </span>
          {open ? (
            <ChevronUp className="ml-auto h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          ) : (
            <ChevronDown className="ml-auto h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          )}
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5" role="group" aria-label="Pen tools">
              {PEN_COLORS.map((p) => {
                const active = !eraser && color === p.value;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setEraser(false);
                      setColor(p.value);
                    }}
                    aria-label={`${p.label} pen`}
                    aria-pressed={active}
                    className={`flex h-7 w-7 items-center justify-center rounded-md border ${
                      active
                        ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/30'
                        : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full"
                      style={{ backgroundColor: p.value }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setEraser((prev) => !prev)}
                aria-label="Eraser"
                aria-pressed={eraser}
                className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-bold ${
                  eraser
                    ? 'border-[var(--accent)] bg-[var(--bg-surface-2)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Erase</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={strokes.length === 0}
                aria-label="Undo stroke"
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-bold text-[var(--text-primary)] disabled:opacity-40"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={strokes.length === 0}
                aria-label="Clear scratchpad"
                className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[11px] font-bold text-[var(--warn)] disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div
            className="relative overflow-hidden rounded-lg border border-[var(--border-input)] bg-[var(--bg-inset)]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.04) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          >
            <canvas
              ref={canvasRef}
              aria-label="Work out math steps by hand"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishStroke}
              onPointerCancel={finishStroke}
              className="block h-[210px] w-full cursor-crosshair touch-none"
            />
            {strokes.length === 0 && (
              <span className="pointer-events-none absolute left-3 top-2.5 text-[11px] text-[var(--text-placeholder)]">
                Draw steps, fractions, or diagrams here…
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
