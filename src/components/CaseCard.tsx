import { CaseResult } from '../types';

const TYPE_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  'Personal Injury':    { bg: 'bg-amber-50',  text: 'text-amber-700',  border: 'border-amber-200' },
  'Car Accident':       { bg: 'bg-sky-50',    text: 'text-sky-700',    border: 'border-sky-200' },
  'Slip & Fall':        { bg: 'bg-teal-50',   text: 'text-teal-700',   border: 'border-teal-200' },
  'Medical Malpractice':{ bg: 'bg-rose-50',   text: 'text-rose-700',   border: 'border-rose-200' },
};

const DOT_STYLES: Record<string, string> = {
  'Personal Injury':    'bg-amber-400',
  'Car Accident':       'bg-sky-400',
  'Slip & Fall':        'bg-teal-400',
  'Medical Malpractice':'bg-rose-400',
};

interface Props {
  caseResult: CaseResult;
  onView: (c: CaseResult) => void;
}

export function CaseCard({ caseResult: c, onView }: Props) {
  const style = TYPE_STYLES[c.caseType] ?? { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
  const dot   = DOT_STYLES[c.caseType] ?? 'bg-gray-400';

  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(c.settlementAmount);

  return (
    <article
      className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden cursor-pointer"
      onClick={() => onView(c)}
      itemScope
      itemType="https://schema.org/LegalService"
    >
      <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #1e3a5f 0%, #2e6da4 100%)' }} />

      <div className="p-6 flex flex-col flex-1 gap-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}
            itemProp="serviceType"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
            {c.caseType}
          </span>
          <time
            className="text-xs text-gray-400 font-medium shrink-0 mt-0.5"
            dateTime={String(c.caseYear)}
            itemProp="foundingDate"
          >
            {c.caseYear}
          </time>
        </div>

        {/* Title */}
        <h3
          className="text-gray-900 font-semibold text-base leading-snug group-hover:text-blue-900 transition-colors"
          itemProp="name"
        >
          {c.title}
        </h3>

        {/* Excerpt */}
        <p
          className="text-gray-500 text-sm leading-relaxed flex-1"
          itemProp="description"
        >
          {c.excerpt}
        </p>

        {/* Settlement */}
        <div className="pt-2 border-t border-gray-50">
          <p className="text-xs text-gray-400 uppercase tracking-wider font-medium mb-1">Settlement</p>
          <p
            className="text-2xl font-bold text-gray-900"
            itemProp="priceRange"
          >
            {formatted}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
          <span itemProp="areaServed">{c.clientCity}, {c.clientState}</span>
          <span>{c.caseDuration} months</span>
        </div>

        {/* CTA */}
        <button
          className="mt-1 w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-150"
          style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2e6da4 100%)' }}
          onClick={(e) => { e.stopPropagation(); onView(c); }}
        >
          View Case Details
        </button>
      </div>
    </article>
  );
}
