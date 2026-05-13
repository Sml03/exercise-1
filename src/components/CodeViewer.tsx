import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface Tab {
  label: string;
  filename: string;
  language: string;
  content: string;
}

interface Props {
  tabs: Tab[];
}

export function CodeViewer({ tabs }: Props) {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  const tab = tabs[activeTab];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(tab.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gray-950 rounded-2xl overflow-hidden border border-gray-800">
      {/* Tab bar */}
      <div className="flex items-center gap-0 border-b border-gray-800 overflow-x-auto">
        {tabs.map((t, i) => (
          <button
            key={t.filename}
            onClick={() => setActiveTab(i)}
            className={`px-4 py-3 text-xs font-mono whitespace-nowrap transition-colors border-b-2 ${
              i === activeTab
                ? 'text-white border-blue-400 bg-gray-900'
                : 'text-gray-500 border-transparent hover:text-gray-300'
            }`}
          >
            {t.filename}
          </button>
        ))}
        <div className="ml-auto px-3">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors py-3"
          >
            {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Code content */}
      <pre className="p-5 text-xs font-mono text-gray-300 overflow-auto max-h-96 leading-relaxed whitespace-pre-wrap">
        <code>{tab.content}</code>
      </pre>
    </div>
  );
}
