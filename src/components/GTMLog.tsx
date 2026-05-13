interface GTMEvent {
  id: number;
  event: string;
  case_type: string;
  settlement_amount: number;
  settlement_tier: string;
  timestamp: string;
}

interface Props {
  events: GTMEvent[];
  onClear: () => void;
}

const TIER_COLORS: Record<string, string> = {
  'seven-figure':      'bg-amber-100 text-amber-800',
  'high-six-figure':   'bg-sky-100 text-sky-800',
  'six-figure':        'bg-teal-100 text-teal-800',
  'under-six-figure':  'bg-gray-100 text-gray-600',
};

export function GTMLog({ events, onClear }: Props) {
  return (
    <aside className="bg-gray-950 rounded-2xl overflow-hidden border border-gray-800">
      <div className="px-5 py-3.5 flex items-center justify-between border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs font-mono font-semibold text-gray-200 tracking-widest uppercase">
            GTM dataLayer
          </span>
        </div>
        {events.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      <div className="p-4 min-h-[120px] max-h-72 overflow-y-auto space-y-2 font-mono text-xs">
        {events.length === 0 ? (
          <p className="text-gray-600 text-center py-6">Click a case card to fire a GTM event…</p>
        ) : (
          [...events].reverse().map((ev) => (
            <div key={ev.id} className="bg-gray-900 rounded-lg p-3 border border-gray-800 animate-fade-in">
              <div className="flex items-center justify-between mb-2">
                <span className="text-green-400 font-bold">"{ev.event}"</span>
                <span className="text-gray-600 text-[10px]">{ev.timestamp}</span>
              </div>
              <div className="space-y-1 text-gray-400">
                <div>
                  <span className="text-blue-400">case_type:</span>{' '}
                  <span className="text-amber-300">"{ev.case_type}"</span>
                </div>
                <div>
                  <span className="text-blue-400">settlement_amount:</span>{' '}
                  <span className="text-teal-300">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(ev.settlement_amount)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-blue-400">settlement_tier:</span>{' '}
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${TIER_COLORS[ev.settlement_tier] ?? 'bg-gray-100 text-gray-600'}`}>
                    {ev.settlement_tier}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}

export type { GTMEvent };
