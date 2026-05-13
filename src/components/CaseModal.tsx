import { useEffect } from 'react';
import { X, MapPin, Clock, Calendar, DollarSign } from 'lucide-react';
import { CaseResult } from '../types';

interface Props {
  caseResult: CaseResult;
  onClose: () => void;
}

const TYPE_ACCENT: Record<string, string> = {
  'Personal Injury':    '#d97706',
  'Car Accident':       '#0284c7',
  'Slip & Fall':        '#0d9488',
  'Medical Malpractice':'#e11d48',
};

export function CaseModal({ caseResult: c, onClose }: Props) {
  const accent = TYPE_ACCENT[c.caseType] ?? '#1e3a5f';

  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(c.settlementAmount);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Case details: ${c.title}`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Color bar */}
        <div className="h-2 w-full" style={{ background: `linear-gradient(90deg, ${accent} 0%, ${accent}99 100%)` }} />

        <div className="p-7">
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            aria-label="Close"
          >
            <X size={14} className="text-gray-600" />
          </button>

          {/* Badge */}
          <span
            className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4"
            style={{ background: `${accent}18`, color: accent }}
          >
            {c.caseType}
          </span>

          <h2 className="text-xl font-bold text-gray-900 mb-3 leading-snug pr-8">{c.title}</h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-6">{c.excerpt}</p>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { Icon: DollarSign, label: 'Settlement', value: formatted },
              { Icon: Calendar,   label: 'Case Year',  value: String(c.caseYear) },
              { Icon: Clock,      label: 'Duration',   value: `${c.caseDuration} months` },
              { Icon: MapPin,     label: 'Location',   value: `${c.clientCity}, ${c.clientState}` },
            ].map(({ Icon, label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3.5 flex items-start gap-3">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: `${accent}18` }}
                >
                  <Icon size={14} style={{ color: accent }} />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">{label}</p>
                  <p className="text-gray-900 font-semibold text-sm mt-0.5">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-gray-400 leading-relaxed">
            Results may vary. Prior case results do not guarantee or predict a similar outcome in any future case.
          </p>
        </div>
      </div>
    </div>
  );
}
