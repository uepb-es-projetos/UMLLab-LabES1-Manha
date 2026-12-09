import React from 'react';
import type { ActivityLabData } from '../types/uml';

interface ActivitySvgProps {
  data: ActivityLabData;
  svgRef?: React.Ref<SVGSVGElement>;
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['(Sem descrição)'];
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= maxChars) {
      cur = (cur + ' ' + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

export const ActivitySvg: React.FC<ActivitySvgProps> = ({ data, svgRef }) => {
  const { featureName, startTrigger, useSwimlanes, steps, endOutcome } = data;

  const laneNames = useSwimlanes
    ? Array.from(
        new Set(
          steps
            .map((s) => s.swimlane?.trim())
            .filter((l): l is string => Boolean(l)),
        ),
      )
    : [];

  const hasLanes = useSwimlanes && laneNames.length > 0;
  const laneWidth = 230;
  const width = hasLanes ? Math.max(760, laneNames.length * laneWidth + 120) : 780;
  const centerX = hasLanes ? 160 : 300;
  let currentY = hasLanes ? 95 : 70;

  const getLaneX = (swimlane?: string) => {
    if (!hasLanes) return centerX;
    const idx = swimlane ? laneNames.indexOf(swimlane.trim()) : 0;
    const safeIdx = idx >= 0 ? idx : 0;
    return 60 + safeIdx * laneWidth + laneWidth / 2;
  };

  type RenderNode =
    | { kind: 'start'; x: number; y: number }
    | { kind: 'action'; id: string; label: string; swimlane?: string; x: number; y: number; h: number }
    | {
        kind: 'decision';
        id: string;
        condition: string;
        trueLabel: string;
        trueAction: string;
        falseLabel: string;
        falseAction: string;
        falseMode: 'continue' | 'return_previous' | 'end_activity';
        prevActionY?: number;
        x: number;
        y: number;
      }
    | { kind: 'fork'; id: string; actions: string[]; x: number; y: number }
    | { kind: 'end'; label: string; x: number; y: number };

  const nodes: RenderNode[] = [{ kind: 'start', x: centerX, y: currentY }];
  currentY += 50;

  let lastActionY: number | undefined;
  let lastX = centerX;

  for (const s of steps) {
    if (s.kind === 'action') {
      const nx = getLaneX(s.swimlane);
      const h = 46;
      nodes.push({ kind: 'action', id: s.id, label: s.label, swimlane: s.swimlane, x: nx, y: currentY, h });
      lastActionY = currentY + h / 2;
      lastX = nx;
      currentY += h + 34;
    } else if (s.kind === 'fork') {
      const actions = (s.parallelActions ?? []).filter((a) => a.trim());
      nodes.push({ kind: 'fork', id: s.id, actions: actions.length ? actions : ['Ação paralela A', 'Ação paralela B'], x: lastX, y: currentY });
      currentY += 126;
    } else if (s.kind === 'decision') {
      const mode =
        s.falseOutcomeMode ?? (s.falseReturnsToPrevious ? 'return_previous' : 'continue');
      nodes.push({
        kind: 'decision',
        id: s.id,
        condition: s.label,
        trueLabel: s.trueBranchLabel || 'Sim',
        trueAction: s.trueAction || 'Continuar fluxo',
        falseLabel: s.falseBranchLabel || 'Não',
        falseAction: s.falseAction || 'Informar erro',
        falseMode: mode,
        prevActionY: lastActionY,
        x: lastX,
        y: currentY + 24,
      });
      currentY += mode === 'continue' ? 210 : 175;
    }
  }

  nodes.push({ kind: 'end', label: endOutcome, x: lastX, y: currentY + 10 });
  const height = Math.max(currentY + 85, 380);

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className="bg-white select-none"
      role="img"
      aria-label="Diagrama de Atividades UML"
    >
      <defs>
        <marker id="act-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M 1 1 L 8 5 L 1 9 z" fill="#0F172A" />
        </marker>
      </defs>

      <rect x={0} y={0} width={width} height={height} fill="#FFFFFF" />

      {/* Cabeçalho */}
      <text x={24} y={26} fontSize={12.5} fontWeight={700} fill="#0F172A">
        Atividade: {featureName.trim() || 'Selecione uma funcionalidade'}
      </text>
      <line x1={24} y1={35} x2={width - 24} y2={35} stroke="#E2E8F0" strokeWidth={1} />

      {/* Raias de responsabilidade (Swimlanes) */}
      {hasLanes &&
        laneNames.map((lane, idx) => {
          const lx = 60 + idx * laneWidth;
          return (
            <g key={lane}>
              <rect
                x={lx}
                y={44}
                width={laneWidth}
                height={height - 60}
                fill={idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'}
                stroke="#CBD5E1"
                strokeWidth={1}
              />
              <rect x={lx} y={44} width={laneWidth} height={26} fill="#F1F5F9" stroke="#CBD5E1" strokeWidth={1} />
              <text x={lx + laneWidth / 2} y={61} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0F172A">
                {lane}
              </text>
            </g>
          );
        })}

      {nodes.map((node, idx) => {
        const nextNode = nodes[idx + 1];

        if (node.kind === 'start') {
          const nextTopY = nextNode
            ? nextNode.kind === 'decision'
              ? nextNode.y - 28
              : nextNode.y
            : node.y + 40;
          const nextX = nextNode ? nextNode.x : node.x;
          return (
            <g key="start">
              <circle cx={node.x} cy={node.y} r={11} fill="#0F172A" />
              <text x={node.x + 18} y={node.y + 4} fontSize={10.5} fill="#64748B" fontWeight={600}>
                {startTrigger ? startTrigger.slice(0, 36) : 'Início'}
              </text>
              {nextNode && (
                <path
                  d={`M ${node.x} ${node.y + 11} L ${node.x} ${(node.y + 11 + nextTopY) / 2} L ${nextX} ${(node.y + 11 + nextTopY) / 2} L ${nextX} ${nextTopY - 3}`}
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth={1.6}
                  markerEnd="url(#act-arrow)"
                />
              )}
            </g>
          );
        }

        if (node.kind === 'action') {
          const lines = wrapLines(node.label, 28);
          const nextTopY = nextNode
            ? nextNode.kind === 'decision'
              ? nextNode.y - 28
              : nextNode.kind === 'end'
              ? nextNode.y - 16
              : nextNode.y
            : node.y + 60;
          const nextX = nextNode ? nextNode.x : node.x;
          return (
            <g key={node.id}>
              <rect
                x={node.x - 110}
                y={node.y}
                width={220}
                height={node.h}
                rx={12}
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth={1.6}
              />
              {lines.map((line, i) => (
                <text
                  key={i}
                  x={node.x}
                  y={node.y + node.h / 2 + (i - (lines.length - 1) / 2) * 13 + 4}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight={600}
                  fill="#0F172A"
                >
                  {line}
                </text>
              ))}
              {nextNode && (
                <path
                  d={
                    nextX === node.x
                      ? `M ${node.x} ${node.y + node.h} L ${nextX} ${nextTopY - 3}`
                      : `M ${node.x} ${node.y + node.h} L ${node.x} ${(node.y + node.h + nextTopY) / 2} L ${nextX} ${(node.y + node.h + nextTopY) / 2} L ${nextX} ${nextTopY - 3}`
                  }
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth={1.6}
                  markerEnd="url(#act-arrow)"
                />
              )}
            </g>
          );
        }

        if (node.kind === 'fork') {
          const yFork = node.y;
          const yJoin = node.y + 92;
          const boxY = node.y + 24;
          const nextTopY = nextNode
            ? nextNode.kind === 'decision'
              ? nextNode.y - 28
              : nextNode.kind === 'end'
              ? nextNode.y - 16
              : nextNode.y
            : yJoin + 30;
          const leftX = node.x - 125;
          const rightX = node.x + 125;

          return (
            <g key={node.id}>
              {/* Barra Fork */}
              <rect x={node.x - 140} y={yFork} width={280} height={6} rx={2} fill="#0F172A" />
              <line x1={leftX} y1={yFork + 6} x2={leftX} y2={boxY - 3} stroke="#0F172A" strokeWidth={1.5} markerEnd="url(#act-arrow)" />
              <line x1={rightX} y1={yFork + 6} x2={rightX} y2={boxY - 3} stroke="#0F172A" strokeWidth={1.5} markerEnd="url(#act-arrow)" />

              <rect x={leftX - 95} y={boxY} width={190} height={40} rx={10} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.5} />
              <text x={leftX} y={boxY + 24} textAnchor="middle" fontSize={11} fontWeight={600} fill="#0F172A">
                {(node.actions[0] || 'Ação paralela 1').slice(0, 25)}
              </text>

              <rect x={rightX - 95} y={boxY} width={190} height={40} rx={10} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.5} />
              <text x={rightX} y={boxY + 24} textAnchor="middle" fontSize={11} fontWeight={600} fill="#0F172A">
                {(node.actions[1] || 'Ação paralela 2').slice(0, 25)}
              </text>

              <line x1={leftX} y1={boxY + 40} x2={leftX} y2={yJoin - 3} stroke="#0F172A" strokeWidth={1.5} markerEnd="url(#act-arrow)" />
              <line x1={rightX} y1={boxY + 40} x2={rightX} y2={yJoin - 3} stroke="#0F172A" strokeWidth={1.5} markerEnd="url(#act-arrow)" />

              {/* Barra Join */}
              <rect x={node.x - 140} y={yJoin} width={280} height={6} rx={2} fill="#0F172A" />
              {nextNode && (
                <line x1={node.x} y1={yJoin + 6} x2={node.x} y2={nextTopY - 3} stroke="#0F172A" strokeWidth={1.6} markerEnd="url(#act-arrow)" />
              )}
            </g>
          );
        }

        if (node.kind === 'decision') {
          const dy = node.y;
          const dx = node.x;
          const nextTopY = nextNode
            ? nextNode.kind === 'decision'
              ? nextNode.y - 28
              : nextNode.kind === 'end'
              ? nextNode.y - 16
              : nextNode.y
            : dy + 170;

          const trueBoxY = dy + 54;
          const falseBoxX = dx + 175;
          const falseBoxY = dy - 22;
          const mergeY = trueBoxY + 62;

          return (
            <g key={node.id}>
              {/* Losango de Decisão */}
              <polygon
                points={`${dx},${dy - 28} ${dx + 44},${dy} ${dx},${dy + 28} ${dx - 44},${dy}`}
                fill="#FEF2F2"
                stroke="#9E1B22"
                strokeWidth={1.8}
              />
              <text x={dx} y={dy + 4} textAnchor="middle" fontSize={10} fontWeight={700} fill="#9E1B22">
                {node.condition.length > 14 ? `${node.condition.slice(0, 13)}…` : node.condition}
              </text>

              {/* Ramo Verdadeiro */}
              <line x1={dx} y1={dy + 28} x2={dx} y2={trueBoxY - 3} stroke="#0F172A" strokeWidth={1.5} markerEnd="url(#act-arrow)" />
              <text x={dx + 8} y={dy + 43} fontSize={10} fontWeight={700} fill="#166534">
                [{node.trueLabel}]
              </text>

              <rect x={dx - 110} y={trueBoxY} width={220} height={40} rx={10} fill="#F0FDF4" stroke="#166534" strokeWidth={1.4} />
              {wrapLines(node.trueAction, 26).map((line, i, arr) => (
                <text
                  key={i}
                  x={dx}
                  y={trueBoxY + 20 + (i - (arr.length - 1) / 2) * 12 + 4}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={600}
                  fill="#0F172A"
                >
                  {line}
                </text>
              ))}

              {/* Ramo Falso */}
              <line x1={dx + 44} y1={dy} x2={falseBoxX - 3} y2={dy} stroke="#0F172A" strokeWidth={1.5} markerEnd="url(#act-arrow)" />
              <text x={dx + 108} y={dy - 7} textAnchor="middle" fontSize={10} fontWeight={700} fill="#9E1B22">
                [{node.falseLabel}]
              </text>

              <rect x={falseBoxX} y={falseBoxY} width={195} height={44} rx={10} fill="#FEF2F2" stroke="#9E1B22" strokeWidth={1.4} />
              {wrapLines(node.falseAction, 23).map((line, i, arr) => (
                <text
                  key={i}
                  x={falseBoxX + 97}
                  y={falseBoxY + 22 + (i - (arr.length - 1) / 2) * 12 + 4}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="#0F172A"
                >
                  {line}
                </text>
              ))}

              {/* Comportamento do ramo falso */}
              {node.falseMode === 'return_previous' && node.prevActionY !== undefined && (
                <path
                  d={`M ${falseBoxX + 97} ${falseBoxY} L ${falseBoxX + 97} ${node.prevActionY} L ${dx + 114} ${node.prevActionY}`}
                  fill="none"
                  stroke="#9E1B22"
                  strokeWidth={1.4}
                  markerEnd="url(#act-arrow)"
                />
              )}

              {node.falseMode === 'end_activity' && (
                <g>
                  <line x1={falseBoxX + 97} y1={falseBoxY + 44} x2={falseBoxX + 97} y2={falseBoxY + 70} stroke="#0F172A" strokeWidth={1.4} markerEnd="url(#act-arrow)" />
                  <circle cx={falseBoxX + 97} cy={falseBoxY + 84} r={11} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.8} />
                  <circle cx={falseBoxX + 97} cy={falseBoxY + 84} r={6} fill="#0F172A" />
                </g>
              )}

              {node.falseMode === 'continue' ? (
                <g>
                  {/* Mesclagem UML (losango vazio) */}
                  <line x1={dx} y1={trueBoxY + 40} x2={dx} y2={mergeY - 12} stroke="#0F172A" strokeWidth={1.5} markerEnd="url(#act-arrow)" />
                  <path
                    d={`M ${falseBoxX + 97} ${falseBoxY + 44} L ${falseBoxX + 97} ${mergeY} L ${dx + 16} ${mergeY}`}
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth={1.4}
                    markerEnd="url(#act-arrow)"
                  />
                  <polygon
                    points={`${dx},${mergeY - 11} ${dx + 14},${mergeY} ${dx},${mergeY + 11} ${dx - 14},${mergeY}`}
                    fill="#FFFFFF"
                    stroke="#0F172A"
                    strokeWidth={1.5}
                  />
                  {nextNode && (
                    <line x1={dx} y1={mergeY + 11} x2={dx} y2={nextTopY - 3} stroke="#0F172A" strokeWidth={1.6} markerEnd="url(#act-arrow)" />
                  )}
                </g>
              ) : (
                nextNode && (
                  <line x1={dx} y1={trueBoxY + 40} x2={dx} y2={nextTopY - 3} stroke="#0F172A" strokeWidth={1.6} markerEnd="url(#act-arrow)" />
                )
              )}
            </g>
          );
        }

        return (
          <g key="end">
            <circle cx={node.x} cy={node.y} r={14} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2} />
            <circle cx={node.x} cy={node.y} r={8} fill="#0F172A" />
            <text x={node.x + 20} y={node.y + 4} fontSize={10.5} fontWeight={600} fill="#334155">
              {node.label.length > 38 ? `${node.label.slice(0, 37)}…` : node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
