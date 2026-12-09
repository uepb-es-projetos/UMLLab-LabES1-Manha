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
  const { featureName, steps, endOutcome } = data;

  const width = 760;
  const centerX = 320;
  let currentY = 64;

  type RenderNode =
    | { kind: 'start'; y: number }
    | { kind: 'action'; id: string; label: string; y: number; h: number }
    | {
        kind: 'decision';
        id: string;
        condition: string;
        trueLabel: string;
        trueAction: string;
        falseLabel: string;
        falseAction: string;
        y: number;
      }
    | { kind: 'end'; label: string; y: number };

  const nodes: RenderNode[] = [{ kind: 'start', y: currentY }];
  currentY += 56;

  for (const s of steps) {
    if (s.kind === 'action') {
      const h = 48;
      nodes.push({ kind: 'action', id: s.id, label: s.label, y: currentY, h });
      currentY += h + 38;
    } else {
      nodes.push({
        kind: 'decision',
        id: s.id,
        condition: s.label,
        trueLabel: s.trueBranchLabel || 'Sim',
        trueAction: s.trueAction || 'Continuar fluxo',
        falseLabel: s.falseBranchLabel || 'Não',
        falseAction: s.falseAction || 'Tratar erro / corrigir',
        y: currentY,
      });
      currentY += 165;
    }
  }

  nodes.push({ kind: 'end', label: endOutcome, y: currentY + 10 });
  const height = Math.max(currentY + 95, 360);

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
        <marker
          id="act-arrow"
          markerWidth="10"
          markerHeight="10"
          refX="8"
          refY="5"
          orient="auto"
        >
          <path d="M 1 1 L 8 5 L 1 9 z" fill="#0F172A" />
        </marker>
      </defs>

      <rect x={0} y={0} width={width} height={height} fill="#FFFFFF" />

      {/* Título da Funcionalidade */}
      <text x={24} y={28} fontSize={12.5} fontWeight={700} fill="#0F172A">
        Funcionalidade: {featureName.trim() || 'Selecione uma funcionalidade'}
      </text>
      <line x1={24} y1={36} x2={width - 24} y2={36} stroke="#E2E8F0" strokeWidth={1} />

      {nodes.map((node, idx) => {
        const nextNode = nodes[idx + 1];

        if (node.kind === 'start') {
          const nextY = nextNode ? (nextNode.kind === 'decision' ? nextNode.y - 30 : nextNode.y) : node.y + 40;
          return (
            <g key="start">
              <circle cx={centerX} cy={node.y} r={11} fill="#0F172A" />
              <text x={centerX + 20} y={node.y + 4} fontSize={10.5} fill="#64748B" fontWeight={600}>
                Início
              </text>
              {nextNode && (
                <line
                  x1={centerX}
                  y1={node.y + 11}
                  x2={centerX}
                  y2={nextY - 3}
                  stroke="#0F172A"
                  strokeWidth={1.6}
                  markerEnd="url(#act-arrow)"
                />
              )}
            </g>
          );
        }

        if (node.kind === 'action') {
          const lines = wrapLines(node.label, 30);
          const nextY = nextNode
            ? nextNode.kind === 'decision'
              ? nextNode.y - 30
              : nextNode.kind === 'end'
              ? nextNode.y - 16
              : nextNode.y
            : node.y + 60;
          return (
            <g key={node.id}>
              <rect
                x={centerX - 125}
                y={node.y}
                width={250}
                height={node.h}
                rx={12}
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth={1.6}
              />
              {lines.map((line, i) => (
                <text
                  key={i}
                  x={centerX}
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
                <line
                  x1={centerX}
                  y1={node.y + node.h}
                  x2={centerX}
                  y2={nextY - 3}
                  stroke="#0F172A"
                  strokeWidth={1.6}
                  markerEnd="url(#act-arrow)"
                />
              )}
            </g>
          );
        }

        if (node.kind === 'decision') {
          const dy = node.y;
          const nextY = nextNode
            ? nextNode.kind === 'decision'
              ? nextNode.y - 30
              : nextNode.kind === 'end'
              ? nextNode.y - 16
              : nextNode.y
            : dy + 160;
          const trueBoxY = dy + 54;
          const falseBoxX = centerX + 185;
          const falseBoxY = dy - 22;

          return (
            <g key={node.id}>
              {/* Losango de Decisão */}
              <polygon
                points={`${centerX},${dy - 28} ${centerX + 34},${dy} ${centerX},${dy + 28} ${centerX - 34},${dy}`}
                fill="#FEF2F2"
                stroke="#9E1B22"
                strokeWidth={1.8}
              />
              <text
                x={centerX - 42}
                y={dy + 4}
                textAnchor="end"
                fontSize={10.5}
                fontWeight={700}
                fill="#9E1B22"
              >
                {node.condition.length > 26 ? `${node.condition.slice(0, 25)}…` : node.condition}
              </text>

              {/* Ramo Verdadeiro (para baixo) */}
              <line
                x1={centerX}
                y1={dy + 28}
                x2={centerX}
                y2={trueBoxY - 3}
                stroke="#0F172A"
                strokeWidth={1.5}
                markerEnd="url(#act-arrow)"
              />
              <text x={centerX + 8} y={dy + 42} fontSize={10} fontWeight={700} fill="#166534">
                [{node.trueLabel}]
              </text>

              <rect
                x={centerX - 115}
                y={trueBoxY}
                width={230}
                height={42}
                rx={10}
                fill="#F0FDF4"
                stroke="#166534"
                strokeWidth={1.4}
              />
              {wrapLines(node.trueAction, 28).map((line, i, arr) => (
                <text
                  key={i}
                  x={centerX}
                  y={trueBoxY + 21 + (i - (arr.length - 1) / 2) * 12 + 4}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={600}
                  fill="#0F172A"
                >
                  {line}
                </text>
              ))}

              {/* Ramo Falso (para direita) */}
              <line
                x1={centerX + 34}
                y1={dy}
                x2={falseBoxX - 3}
                y2={dy}
                stroke="#0F172A"
                strokeWidth={1.5}
                markerEnd="url(#act-arrow)"
              />
              <text x={centerX + 108} y={dy - 7} textAnchor="middle" fontSize={10} fontWeight={700} fill="#9E1B22">
                [{node.falseLabel}]
              </text>

              <rect
                x={falseBoxX}
                y={falseBoxY}
                width={210}
                height={46}
                rx={10}
                fill="#FEF2F2"
                stroke="#9E1B22"
                strokeWidth={1.4}
              />
              {wrapLines(node.falseAction, 25).map((line, i, arr) => (
                <text
                  key={i}
                  x={falseBoxX + 105}
                  y={falseBoxY + 23 + (i - (arr.length - 1) / 2) * 12 + 4}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="#0F172A"
                >
                  {line}
                </text>
              ))}

              {/* Conexão ao próximo nó */}
              {nextNode && (
                <line
                  x1={centerX}
                  y1={trueBoxY + 42}
                  x2={centerX}
                  y2={nextY - 3}
                  stroke="#0F172A"
                  strokeWidth={1.6}
                  markerEnd="url(#act-arrow)"
                />
              )}
            </g>
          );
        }

        // Nó Final
        return (
          <g key="end">
            <circle cx={centerX} cy={node.y} r={14} fill="#FFFFFF" stroke="#0F172A" strokeWidth={2} />
            <circle cx={centerX} cy={node.y} r={8} fill="#0F172A" />
            <text x={centerX + 22} y={node.y + 4} fontSize={10.5} fontWeight={600} fill="#334155">
              Fim: {node.label.length > 42 ? `${node.label.slice(0, 41)}…` : node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
