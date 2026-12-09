import React, { useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Move,
} from 'lucide-react';
import type { ValidationIssue } from '../types/uml';

interface DiagramViewportProps {
  title: string;
  subtitle: string;
  issues: ValidationIssue[];
  children: React.ReactNode;
}

export const DiagramViewport: React.FC<DiagramViewportProps> = ({
  title,
  subtitle,
  issues,
  children,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [showIssues, setShowIssues] = useState(issues.length > 0);

  const zoomIn = () => setZoom((z) => Math.min(Number((z + 0.15).toFixed(2)), 2));
  const zoomOut = () => setZoom((z) => Math.max(Number((z - 0.15).toFixed(2)), 0.45));
  const fitToView = () => {
    setZoom(0.85);
    setPan({ x: 0, y: 0 });
  };
  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy });
  };

  const handleMouseUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const errorCount = issues.filter((i) => i.severity === 'error').length;

  return (
    <>
      <div className="lg:sticky lg:top-4 flex flex-col rounded border border-[#E2E8F0] bg-white overflow-hidden">
        {/* Toolbar compacta */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-[#0F172A] truncate">{title}</h3>
              <span className="text-[11px] text-[#64748B] truncate hidden sm:inline">
                &middot; {subtitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span
              className="hidden md:inline-flex items-center gap-1 text-[10.5px] text-[#64748B] mr-1.5"
              title="Arraste o diagrama para mover"
            >
              <Move className="h-3 w-3" /> Arrastar
            </span>
            <button
              type="button"
              onClick={zoomOut}
              className="inline-flex items-center justify-center rounded border border-[#CBD5E1] bg-white p-1 text-[#334155] hover:bg-slate-100"
              title="Diminuir zoom"
              aria-label="Diminuir zoom"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[40px] text-center text-[11px] font-mono text-[#334155]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={zoomIn}
              className="inline-flex items-center justify-center rounded border border-[#CBD5E1] bg-white p-1 text-[#334155] hover:bg-slate-100"
              title="Aumentar zoom"
              aria-label="Aumentar zoom"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={fitToView}
              className="inline-flex items-center justify-center rounded border border-[#CBD5E1] bg-white px-2 py-1 text-[10.5px] font-semibold text-[#334155] hover:bg-slate-100"
              title="Ajustar à área de visualização"
            >
              Ajustar
            </button>
            <button
              type="button"
              onClick={resetView}
              className="inline-flex items-center justify-center rounded border border-[#CBD5E1] bg-white p-1 text-[#334155] hover:bg-slate-100"
              title="Organizar / Redefinir posição"
              aria-label="Redefinir posição"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="ml-1 inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 py-1 text-[11px] font-semibold text-[#334155] hover:bg-slate-100"
              title="Visualizar em tela cheia"
            >
              <Maximize2 className="h-3 w-3" />
              Tela cheia
            </button>
          </div>
        </div>

        {/* Área do Diagrama com pan manual */}
        <div
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`overflow-auto bg-white p-3 flex items-start justify-center min-h-[460px] max-h-[68vh] ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div
            className="origin-top-left transition-transform duration-75"
            style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
          >
            {children}
          </div>
        </div>

        {/* Barra de Verificações Estruturais */}
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2">
          <button
            type="button"
            onClick={() => setShowIssues((v) => !v)}
            className="flex w-full items-center justify-between text-left text-[11.5px]"
          >
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#334155]">
              {issues.length === 0 ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  <span className="text-emerald-800">Estrutura consistente (avaliação conceitual pela professora)</span>
                </>
              ) : (
                <>
                  <AlertTriangle
                    className={`h-3.5 w-3.5 ${errorCount > 0 ? 'text-[#9E1B22]' : 'text-amber-600'}`}
                  />
                  <span>
                    {issues.length} aviso{issues.length > 1 ? 's' : ''} estrutural
                    {issues.length > 1 ? 'is' : ''}
                  </span>
                </>
              )}
            </span>
            {issues.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                {showIssues ? 'Ocultar' : 'Detalhes'}
                {showIssues ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </span>
            )}
          </button>

          {showIssues && issues.length > 0 && (
            <ul className="mt-2 space-y-1 max-h-32 overflow-y-auto">
              {issues.map((issue) => (
                <li
                  key={issue.id}
                  className={`rounded border px-2.5 py-1.5 text-[11.5px] ${
                    issue.severity === 'error'
                      ? 'border-[#FECDD3] bg-[#FEF2F2] text-[#991B1B]'
                      : 'border-[#FEF08A] bg-[#FEFCE8] text-[#854D0E]'
                  }`}
                >
                  <span className="font-semibold">{issue.title}</span>{' '}
                  <span className="opacity-90">{issue.howToFix}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Modal Tela Cheia */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Tela cheia — ${title}`}
        >
          <div className="flex items-center justify-between rounded-t border-b border-[#E2E8F0] bg-white px-4 py-2.5">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>
              <p className="text-xs text-[#64748B]">{subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={zoomOut}
                className="rounded border border-[#CBD5E1] px-2 py-1 text-xs font-semibold hover:bg-slate-100"
              >
                -
              </button>
              <span className="text-xs font-mono">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={zoomIn}
                className="rounded border border-[#CBD5E1] px-2 py-1 text-xs font-semibold hover:bg-slate-100"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                className="inline-flex items-center gap-1 rounded bg-[#9E1B22] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7E1218]"
              >
                <Minimize2 className="h-3.5 w-3.5" /> Fechar
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto rounded-b bg-white p-6 flex items-start justify-center">
            <div
              className="origin-top-left"
              style={{ transform: `scale(${zoom})` }}
            >
              {children}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
