import React, { useState } from 'react';
import { ChevronDown, ChevronRight, HelpCircle } from 'lucide-react';

export interface ConceptGuideItem {
  name: string;
  symbol: string;
  meaning: string;
  purpose: string;
  whenToUse: string;
  whenNotToUse: string;
  example: string;
  question: string;
}

interface PedagogicalBoxProps {
  title: string;
  explanation: string;
  example?: string;
  concepts?: ConceptGuideItem[];
}

export const PedagogicalBox: React.FC<PedagogicalBoxProps> = ({
  title,
  explanation,
  example,
  concepts,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div className="border-b border-[#E2E8F0] pb-2.5 text-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left text-[#334155] hover:text-[#0F172A] py-0.5"
      >
        <span className="inline-flex items-center gap-1.5 font-medium">
          <HelpCircle className="h-3.5 w-3.5 text-[#9E1B22]" />
          <span>{title}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
          {open ? 'Ocultar guia' : 'Guia e exemplos UML'}
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </span>
      </button>

      {open && (
        <div className="mt-2 space-y-2.5 text-[12px] text-[#334155] leading-relaxed pl-1">
          <p>{explanation}</p>
          {example && (
            <p className="text-[#64748B]">
              <strong className="text-[#0F172A]">Exemplo:</strong> {example}
            </p>
          )}

          {concepts && concepts.length > 0 && (
            <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 space-y-2">
              <div className="flex flex-wrap gap-1">
                {concepts.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                      activeIdx === idx
                        ? 'border-[#9E1B22] bg-[#FEF2F2] text-[#9E1B22]'
                        : 'border-[#CBD5E1] bg-white text-[#475569]'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              {concepts[activeIdx] && (
                <div className="space-y-1 text-[11.5px]">
                  <div>
                    <strong className="text-[#0F172A]">Símbolo:</strong>{' '}
                    <span className="font-mono text-[#9E1B22]">{concepts[activeIdx].symbol}</span>
                  </div>
                  <div>
                    <strong className="text-[#0F172A]">O que significa:</strong>{' '}
                    {concepts[activeIdx].meaning}
                  </div>
                  <div>
                    <strong className="text-[#0F172A]">Para que serve:</strong>{' '}
                    {concepts[activeIdx].purpose}
                  </div>
                  <div>
                    <strong className="text-emerald-800">Quando usar:</strong>{' '}
                    {concepts[activeIdx].whenToUse}
                  </div>
                  <div>
                    <strong className="text-[#9E1B22]">Quando NÃO usar:</strong>{' '}
                    {concepts[activeIdx].whenNotToUse}
                  </div>
                  <div>
                    <strong className="text-[#0F172A]">Exemplo visual:</strong>{' '}
                    {concepts[activeIdx].example}
                  </div>
                  <div className="pt-0.5 text-[#0F172A] italic">
                    Pergunta orientadora: {concepts[activeIdx].question}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface FeedbackBannerProps {
  message: string | null;
}

export const FeedbackBanner: React.FC<FeedbackBannerProps> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="border-l-2 border-[#9E1B22] bg-[#F8FAFC] px-3 py-1.5 text-[11.5px] text-[#334155]">
      <strong className="text-[#0F172A]">Significado na UML:</strong> {message}
    </div>
  );
};
