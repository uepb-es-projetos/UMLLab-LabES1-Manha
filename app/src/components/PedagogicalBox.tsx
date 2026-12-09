import React, { useState } from 'react';
import { ChevronDown, ChevronRight, HelpCircle } from 'lucide-react';

interface PedagogicalBoxProps {
  title: string;
  explanation: string;
  example?: string;
}

export const PedagogicalBox: React.FC<PedagogicalBoxProps> = ({
  title,
  explanation,
  example,
}) => {
  const [open, setOpen] = useState(false);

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
          {open ? 'Ocultar guia' : 'Ver exemplo'}
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </span>
      </button>

      {open && (
        <div className="mt-2 space-y-1.5 text-[12px] text-[#334155] leading-relaxed pl-5">
          <p>{explanation}</p>
          {example && (
            <p className="text-[#64748B]">
              <strong className="text-[#0F172A]">Exemplo:</strong> {example}
            </p>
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
