import { CaseType } from '../types';
import { CASE_TYPES } from '../data';

interface Props {
  active: CaseType | '';
  onChange: (t: CaseType | '') => void;
}

export function FilterBar({ active, onChange }: Props) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Filter cases by type">
      {CASE_TYPES.map(({ value, label }) => {
        const isActive = active === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(value)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-150 ${
              isActive
                ? 'text-white border-transparent shadow-md'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-800'
            }`}
            style={
              isActive
                ? { background: 'linear-gradient(135deg, #1e3a5f 0%, #2e6da4 100%)' }
                : undefined
            }
          >
            {label}
          </button>
        );
      })}
    </nav>
  );
}
