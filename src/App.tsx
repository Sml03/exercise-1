import { useState, useMemo, useRef } from 'react';
import { Scale, ChevronDown } from 'lucide-react';
import { CaseType, CaseResult } from './types';
import { SAMPLE_CASES, CASE_TYPES } from './data';
import { CaseCard } from './components/CaseCard';
import { FilterBar } from './components/FilterBar';
import { CaseModal } from './components/CaseModal';
import { GTMLog, GTMEvent } from './components/GTMLog';
import { CodeViewer } from './components/CodeViewer';

const FUNCTIONS_PHP_SNIPPET = `<?php
// ── 1. Register Custom Post Type ────────────────────────────────────────
add_action( 'init', 'lftheme_register_case_results_cpt' );
function lftheme_register_case_results_cpt(): void {
    register_post_type( 'case_result', [
        'labels'       => [ 'name' => 'Case Results', ... ],
        'public'       => true,
        'has_archive'  => true,
        'rewrite'      => [ 'slug' => 'case-results' ],
        'supports'     => [ 'title', 'editor', 'thumbnail', 'excerpt' ],
        'show_in_rest' => true,
    ]);
}

// ── 2. High-Value Cases Query (no N+1) ──────────────────────────────────
function lftheme_get_high_value_cases( string $case_type = '' ): array {
    return ( new WP_Query([
        'post_type'              => 'case_result',
        'post_status'            => 'publish',
        'posts_per_page'         => 5,
        'orderby'                => [ '_settlement_amount' => 'DESC' ],
        'meta_key'               => '_settlement_amount',
        'meta_type'              => 'NUMERIC',
        'update_post_meta_cache' => true,   // single extra query, free cache hits
        'update_post_term_cache' => false,  // skip unused term JOIN
        'no_found_rows'          => true,   // skip SQL_CALC_FOUND_ROWS
        'meta_query' => [
            [ 'key' => '_settlement_amount', 'value' => 100000,
              'compare' => '>=', 'type' => 'NUMERIC' ],
            ...( $case_type ? [[ 'key' => '_case_type', 'value' => $case_type ]] : [] ),
        ],
    ]))->posts;
}

// ── 3. AJAX Handler ──────────────────────────────────────────────────────
add_action( 'wp_ajax_filter_case_results',        'lftheme_ajax_filter_case_results' );
add_action( 'wp_ajax_nopriv_filter_case_results', 'lftheme_ajax_filter_case_results' );
function lftheme_ajax_filter_case_results(): void {
    check_ajax_referer( 'case_results_nonce', 'nonce' );
    $case_type = sanitize_text_field( $_POST['case_type'] ?? '' );
    wp_send_json_success([ 'html' => lftheme_render_high_value_cases( $case_type ) ]);
}`;

const ARCHIVE_PHP_SNIPPET = `<?php /* archive-case-results.php */ get_header(); ?>
<main class="case-results-archive">
  <div class="container">
    <header class="archive-header">
      <h1>Our Case Results</h1>
    </header>

    <!-- AJAX filter bar (progressive-enhanced) -->
    <nav class="case-filter-bar" data-case-filter>
      <?php foreach ( $case_types as $slug => $label ) : ?>
        <button class="filter-btn" data-type="<?= esc_attr($slug) ?>">
          <?= esc_html($label) ?>
        </button>
      <?php endforeach; ?>
    </nav>

    <!-- aria-live region for screen reader announcements -->
    <p class="sr-only" aria-live="polite" id="case-filter-status"></p>

    <!-- Results grid: replaced by AJAX on filter click -->
    <div id="case-results-container">
      <?= lftheme_render_high_value_cases( $active_type ) ?>
    </div>

    <!-- No-JS fallback form -->
    <noscript>
      <form method="get">
        <select name="case_type">...</select>
        <button type="submit">Filter</button>
      </form>
    </noscript>
  </div>
</main>
<?php get_footer(); ?>`;

const JS_SNIPPET = `// case-results.js
(function () {
  "use strict";

  function fetchCases(caseType) {
    const formData = new FormData();
    formData.append("action", "filter_case_results");
    formData.append("nonce", lfCaseResults.nonce);
    formData.append("case_type", caseType);

    container.classList.add("is-loading");

    fetch(lfCaseResults.ajaxUrl, { method: "POST", body: formData })
      .then(res => res.json())
      .then(data => {
        container.innerHTML = data.data.html;
        container.classList.remove("is-loading");
        bindCardTracking();                    // re-attach after DOM swap
        history.replaceState(null, "", url);   // bookmarkable URL
      });
  }

  function trackCardView(card) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event:             "case_result_view",
      case_type:         card.dataset.caseType,
      settlement_amount: parseInt(card.dataset.settlement, 10),
      settlement_tier:   getSettlementTier(amount),
    });
  }

  function getSettlementTier(amount) {
    if (amount >= 1_000_000) return "seven-figure";
    if (amount >= 500_000)   return "high-six-figure";
    if (amount >= 100_000)   return "six-figure";
    return "under-six-figure";
  }
})();`;

let eventCounter = 0;

function getSettlementTier(amount: number): string {
  if (amount >= 1_000_000) return 'seven-figure';
  if (amount >= 500_000)   return 'high-six-figure';
  if (amount >= 100_000)   return 'six-figure';
  return 'under-six-figure';
}

export default function App() {
  const [activeFilter, setActiveFilter] = useState<CaseType | ''>('');
  const [selectedCase, setSelectedCase] = useState<CaseResult | null>(null);
  const [gtmEvents, setGtmEvents] = useState<GTMEvent[]>([]);
  const [activeSection, setActiveSection] = useState<'demo' | 'code'>('demo');
  const demoRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const base = SAMPLE_CASES.filter(c => c.settlementAmount >= 100_000);
    if (!activeFilter) return base.slice(0, 6);
    return base.filter(c => c.caseType === activeFilter).slice(0, 6);
  }, [activeFilter]);

  const handleView = (c: CaseResult) => {
    setSelectedCase(c);
    const event: GTMEvent = {
      id: ++eventCounter,
      event: 'case_result_view',
      case_type: c.caseType,
      settlement_amount: c.settlementAmount,
      settlement_tier: getSettlementTier(c.settlementAmount),
      timestamp: new Date().toLocaleTimeString(),
    };
    setGtmEvents(prev => [...prev, event]);
  };

  const filterOptions = CASE_TYPES.filter(t => t.value !== '') as { value: CaseType; label: string }[];
  const counts = useMemo(() => {
    const base = SAMPLE_CASES.filter(c => c.settlementAmount >= 100_000);
    return Object.fromEntries(
      filterOptions.map(t => [t.value, base.filter(c => c.caseType === t.value).length])
    );
  }, [filterOptions]);

  return (
    <div className="min-h-screen" style={{ background: '#f8f9fb' }}>
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2e6da4 100%)' }}
            >
              <Scale size={14} className="text-white" />
            </div>
            <span className="font-bold text-gray-900 text-sm tracking-tight">Legal Firm</span>
            <span className="text-gray-300 text-sm mx-1">|</span>
            <span className="text-gray-500 text-xs">WordPress Exercise</span>
          </div>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {(['demo', 'code'] as const).map(s => (
              <button
                key={s}
                onClick={() => setActiveSection(s)}
                className={`px-3 py-1 text-xs font-semibold rounded-md capitalize transition-all ${
                  activeSection === s
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {s === 'demo' ? 'Live Demo' : 'Source Code'}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header
        className="text-white py-20 px-6"
        style={{ background: 'linear-gradient(135deg, #0f2340 0%, #1e3a5f 50%, #2e6da4 100%)' }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-3.5 py-1.5 text-xs font-medium mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            WordPress Custom Post Type — Exercise 1
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            Case Results<br />
            <span className="text-blue-300">CPT with Marketing Data</span>
          </h1>
          <p className="text-blue-100 text-base max-w-2xl mb-8 leading-relaxed">
            Custom post type, metaboxes, single WP_Query with meta cache warming, AJAX filtering,
            Schema.org microdata, and GTM event tracking — all without plugins.
          </p>

          <div className="flex flex-wrap gap-4">
            {[
              { label: 'Total Cases', value: String(SAMPLE_CASES.length) },
              { label: 'High-Value ($100K+)', value: String(SAMPLE_CASES.filter(c => c.settlementAmount >= 100_000).length) },
              { label: 'Case Types', value: '4' },
              {
                label: 'Largest Settlement',
                value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
                  .format(Math.max(...SAMPLE_CASES.map(c => c.settlementAmount))),
              },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/10 border border-white/20 rounded-xl px-4 py-3">
                <p className="text-xs text-blue-200 mb-0.5">{label}</p>
                <p className="text-xl font-bold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10">
        {activeSection === 'demo' ? (
          <div ref={demoRef}>
            {/* Filter counts */}
            <div className="flex flex-wrap gap-3 mb-8">
              {filterOptions.map(t => (
                <div
                  key={t.value}
                  className="bg-white rounded-xl px-4 py-2.5 border border-gray-100 shadow-sm text-center min-w-[100px]"
                >
                  <p className="text-lg font-bold text-gray-900">{counts[t.value] ?? 0}</p>
                  <p className="text-[11px] text-gray-400">{t.label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
              {/* Main column */}
              <div className="flex-1 min-w-0" id="results">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-bold text-gray-900">Featured High-Value Cases</h2>
                      <p className="text-xs text-gray-400 mt-0.5">Settlements over $100,000 — sorted by value</p>
                    </div>
                    <span className="text-xs text-gray-400 bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1">
                      {filtered.length} result{filtered.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <FilterBar active={activeFilter} onChange={setActiveFilter} />
                </div>

                {filtered.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {filtered.map(c => (
                      <CaseCard key={c.id} caseResult={c} onView={handleView} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                    <p className="text-gray-400 text-sm">No cases found for this filter.</p>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="w-full lg:w-80 shrink-0 space-y-4">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h3 className="font-bold text-gray-900 text-sm mb-1">GTM Event Monitor</h3>
                  <p className="text-xs text-gray-400 mb-3">
                    Click any case card to simulate a{' '}
                    <code className="bg-gray-100 px-1 py-0.5 rounded text-[11px]">case_result_view</code>{' '}
                    dataLayer push.
                  </p>
                  <GTMLog events={gtmEvents} onClear={() => setGtmEvents([])} />
                </div>

                <div className="bg-blue-950 rounded-2xl p-5 text-white">
                  <h4 className="font-semibold text-sm mb-3">Why These GTM Parameters?</h4>
                  <ul className="text-xs text-blue-200 space-y-2.5">
                    <li>
                      <strong className="text-white block mb-0.5">case_type</strong>
                      Retarget visitors with matched practice-area ads
                    </li>
                    <li>
                      <strong className="text-white block mb-0.5">settlement_amount</strong>
                      Raw value for funnel analysis and LTV modeling
                    </li>
                    <li>
                      <strong className="text-white block mb-0.5">settlement_tier</strong>
                      Audience bucket without exposing dollar values in ad platform names
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                  <h4 className="font-semibold text-gray-900 text-sm mb-3">Schema.org Output</h4>
                  <pre className="bg-gray-50 rounded-xl p-3 text-[10px] text-gray-600 font-mono overflow-x-auto leading-relaxed">{`<article
  itemscope
  itemtype="https://schema.org/LegalService"
>
  <span itemprop="serviceType">
    Car Accident
  </span>
  <h3 itemprop="name">...</h3>
  <p itemprop="priceRange">
    $1,850,000
  </p>
  <span itemprop="areaServed">
    Springfield, IL
  </span>
</article>`}</pre>
                </div>
              </div>
            </div>

            <a
              href="#"
              onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="mt-10 inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ChevronDown size={14} className="rotate-180" />
              Back to top
            </a>
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">WordPress Source Files</h2>
              <p className="text-sm text-gray-500">
                Production-ready code following WordPress VIP coding standards. Full files are in{' '}
                <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">public/</code>.
              </p>
            </div>

            <CodeViewer
              tabs={[
                { label: 'functions.php', filename: 'functions.php', language: 'php', content: FUNCTIONS_PHP_SNIPPET },
                { label: 'archive-case-results.php', filename: 'archive-case-results.php', language: 'php', content: ARCHIVE_PHP_SNIPPET },
                { label: 'case-results.js', filename: 'assets/js/case-results.js', language: 'js', content: JS_SNIPPET },
              ]}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                {
                  title: 'No N+1 Queries',
                  body: 'update_post_meta_cache: true pre-warms the meta cache in one additional query. Every get_post_meta() call inside the render loop is a free cache hit — no per-post DB round-trips.',
                },
                {
                  title: 'Schema.org Microdata',
                  body: 'Each case card uses LegalService schema. Settlement maps to priceRange, city/state to areaServed. This enables Google rich snippets for legal service outcomes.',
                },
                {
                  title: 'Progressive Enhancement',
                  body: 'Filtering works without JavaScript via a <noscript> GET form. With JS, fetch() replaces only the grid HTML. history.replaceState keeps filtered URLs bookmarkable and shareable.',
                },
                {
                  title: 'Security Checklist',
                  body: 'Nonce on metabox save + AJAX. Capability check before writing. Case types allowlisted. All output escaped. wp_unslash before sanitize prevents double-escape bugs.',
                },
              ].map(({ title, body }) => (
                <div key={title} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                  <h3 className="font-bold text-gray-900 text-sm mb-2">{title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{body}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {selectedCase && (
        <CaseModal caseResult={selectedCase} onClose={() => setSelectedCase(null)} />
      )}
    </div>
  );
}
