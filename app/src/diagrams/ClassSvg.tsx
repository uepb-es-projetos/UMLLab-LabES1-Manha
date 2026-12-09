import React from 'react';
import type { ClassLabData } from '../types/uml';

interface ClassSvgProps {
  data: ClassLabData;
  svgRef?: React.Ref<SVGSVGElement>;
}

export const ClassSvg: React.FC<ClassSvgProps> = ({ data, svgRef }) => {
  const { classes, relationships } = data;

  const cols = classes.length <= 2 ? Math.max(classes.length, 1) : 3;
  const cardW = 250;
  const colGap = 100;
  const rowGap = 90;
  const marginX = 48;
  const marginY = 40;

  const cardHeights = classes.map((c) => {
    const attrH = Math.max(c.attributes.length, 1) * 18 + 14;
    const methH = Math.max(c.methods.length, 1) * 18 + 14;
    return 34 + attrH + methH;
  });

  const rows = Math.max(Math.ceil(classes.length / cols), 1);
  const rowHeights: number[] = [];
  for (let r = 0; r < rows; r++) {
    let maxH = 120;
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (idx < cardHeights.length) {
        maxH = Math.max(maxH, cardHeights[idx]);
      }
    }
    rowHeights.push(maxH);
  }

  const positions = new Map<string, { x: number; y: number; w: number; h: number }>();
  let curY = marginY;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (idx >= classes.length) break;
      const item = classes[idx];
      positions.set(item.id, {
        x: marginX + c * (cardW + colGap),
        y: curY,
        w: cardW,
        h: cardHeights[idx],
      });
    }
    curY += rowHeights[r] + rowGap;
  }

  const width = Math.max(marginX * 2 + cols * cardW + (cols - 1) * colGap, 780);
  const height = Math.max(curY + 24, 380);

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className="bg-white select-none"
      role="img"
      aria-label="Diagrama de Classes UML"
    >
      <defs>
        <marker id="cls-gen" markerWidth="12" markerHeight="12" refX="11" refY="6" orient="auto">
          <polygon points="1,1 11,6 1,11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
        </marker>
        <marker id="cls-dep" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
          <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#334155" strokeWidth="1.5" />
        </marker>
        <marker id="cls-agg" markerWidth="14" markerHeight="10" refX="1" refY="5" orient="auto">
          <polygon points="1,5 7,1 13,5 7,9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.4" />
        </marker>
        <marker id="cls-comp" markerWidth="14" markerHeight="10" refX="1" refY="5" orient="auto">
          <polygon points="1,5 7,1 13,5 7,9" fill="#0F172A" stroke="#0F172A" strokeWidth="1.4" />
        </marker>
      </defs>

      <rect x={0} y={0} width={width} height={height} fill="#FFFFFF" />

      {/* Relacionamentos */}
      {relationships.map((rel, idx) => {
        const src = positions.get(rel.sourceClassId);
        const tgt = positions.get(rel.targetClassId);
        if (!src || !tgt) return null;

        const srcCx = src.x + src.w / 2;
        const srcCy = src.y + src.h / 2;
        const tgtCx = tgt.x + tgt.w / 2;
        const tgtCy = tgt.y + tgt.h / 2;

        const dx = tgtCx - srcCx;
        const dy = tgtCy - srcCy;

        let x1 = srcCx;
        let y1 = srcCy;
        let x2 = tgtCx;
        let y2 = tgtCy;

        if (Math.abs(dx) >= Math.abs(dy)) {
          x1 = dx >= 0 ? src.x + src.w : src.x;
          x2 = dx >= 0 ? tgt.x : tgt.x + tgt.w;
          y1 = srcCy + ((idx % 3) - 1) * 14;
          y2 = tgtCy + ((idx % 3) - 1) * 14;
        } else {
          y1 = dy >= 0 ? src.y + src.h : src.y;
          y2 = dy >= 0 ? tgt.y : tgt.y + tgt.h;
          x1 = srcCx + ((idx % 3) - 1) * 18;
          x2 = tgtCx + ((idx % 3) - 1) * 18;
        }

        const isDashed = rel.kind === 'dependency';
        const markerStart =
          rel.kind === 'aggregation'
            ? 'url(#cls-agg)'
            : rel.kind === 'composition'
            ? 'url(#cls-comp)'
            : undefined;
        const markerEnd =
          rel.kind === 'generalization'
            ? 'url(#cls-gen)'
            : rel.kind === 'dependency'
            ? 'url(#cls-dep)'
            : undefined;

        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;

        const multSrcX = x1 + (x2 - x1) * 0.16;
        const multSrcY = y1 + (y2 - y1) * 0.16 - 6;
        const multTgtX = x1 + (x2 - x1) * 0.84;
        const multTgtY = y1 + (y2 - y1) * 0.84 - 6;

        return (
          <g key={rel.id}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#0F172A"
              strokeWidth={1.5}
              strokeDasharray={isDashed ? '5 4' : undefined}
              markerStart={markerStart}
              markerEnd={markerEnd}
            />
            {rel.label && (
              <g>
                <rect
                  x={mx - 42}
                  y={my - 10}
                  width={84}
                  height={16}
                  rx={3}
                  fill="#FFFFFF"
                  stroke="#E2E8F0"
                  strokeWidth={0.8}
                />
                <text x={mx} y={my + 2} textAnchor="middle" fontSize={10} fontWeight={600} fill="#334155">
                  {rel.label.length > 15 ? `${rel.label.slice(0, 14)}…` : rel.label}
                </text>
              </g>
            )}
            {rel.kind !== 'generalization' && rel.kind !== 'dependency' && (
              <>
                {rel.sourceMultiplicity && (
                  <text x={multSrcX} y={multSrcY} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#9E1B22">
                    {rel.sourceMultiplicity}
                  </text>
                )}
                {rel.targetMultiplicity && (
                  <text x={multTgtX} y={multTgtY} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#9E1B22">
                    {rel.targetMultiplicity}
                  </text>
                )}
              </>
            )}
          </g>
        );
      })}

      {/* Caixas de Classes */}
      {classes.map((cls) => {
        const pos = positions.get(cls.id);
        if (!pos) return null;
        const attrH = Math.max(cls.attributes.length, 1) * 18 + 14;
        const headerY = pos.y;
        const attrY = headerY + 34;
        const methY = attrY + attrH;

        return (
          <g key={cls.id}>
            <rect
              x={pos.x}
              y={pos.y}
              width={pos.w}
              height={pos.h}
              rx={4}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth={1.7}
            />
            <rect x={pos.x} y={headerY} width={pos.w} height={34} rx={4} fill="#F8FAFC" />
            <line x1={pos.x} y1={attrY} x2={pos.x + pos.w} y2={attrY} stroke="#0F172A" strokeWidth={1.2} />
            <text
              x={pos.x + pos.w / 2}
              y={headerY + 22}
              textAnchor="middle"
              fontSize={12.5}
              fontWeight={700}
              fill="#0F172A"
            >
              {cls.name || 'Classe'}
            </text>

            {/* Atributos */}
            {cls.attributes.length === 0 ? (
              <text x={pos.x + 10} y={attrY + 18} fontSize={10.5} fontStyle="italic" fill="#94A3B8">
                (sem atributos)
              </text>
            ) : (
              cls.attributes.map((attr, i) => {
                const def = attr.defaultValue?.trim() ? ` = ${attr.defaultValue.trim()}` : '';
                const text = `${attr.visibility} ${attr.name}: ${attr.type}${def}`;
                return (
                  <text
                    key={attr.id}
                    x={pos.x + 10}
                    y={attrY + 18 + i * 18}
                    fontSize={10.5}
                    fontFamily="JetBrains Mono, Consolas, monospace"
                    fill="#1E293B"
                  >
                    {text.slice(0, 32)}
                  </text>
                );
              })
            )}

            <line x1={pos.x} y1={methY} x2={pos.x + pos.w} y2={methY} stroke="#0F172A" strokeWidth={1.2} />

            {/* Métodos */}
            {cls.methods.length === 0 ? (
              <text x={pos.x + 10} y={methY + 18} fontSize={10.5} fontStyle="italic" fill="#94A3B8">
                (sem métodos)
              </text>
            ) : (
              cls.methods.map((m, i) => {
                const params = m.parameters?.trim() ?? '';
                const text = `${m.visibility} ${m.name}(${params}): ${m.returnType || 'void'}`;
                return (
                  <text
                    key={m.id}
                    x={pos.x + 10}
                    y={methY + 18 + i * 18}
                    fontSize={10.5}
                    fontFamily="JetBrains Mono, Consolas, monospace"
                    fill="#1E293B"
                  >
                    {text.slice(0, 32)}
                  </text>
                );
              })
            )}
          </g>
        );
      })}

      {classes.length === 0 && (
        <text x={width / 2} y={height / 2} textAnchor="middle" fontSize={13} fill="#64748B">
          Adicione classes, atributos e relacionamentos à esquerda para gerar o diagrama.
        </text>
      )}
    </svg>
  );
};
