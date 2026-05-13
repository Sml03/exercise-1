# Case Results — WordPress Implementation

## Overview

This document explains the architectural decisions behind the Case Results custom post type
implementation for the legal firm's marketing-integrated WordPress site.

---

## File Index

| File | Purpose |
|------|---------|
| `functions.php` | CPT registration, metaboxes, save hooks, query helpers, AJAX handlers, script enqueue |
| `archive-case-results.php` | Archive template: filter bar + results grid |
| `assets/js/case-results.js` | AJAX filtering, GTM dataLayer push, URL history management |

---

## Architectural Decisions

### 1. Custom Code Instead of ACF / Plugins

Custom metaboxes keep the site free of plugin lock-in. Every meta key uses a leading
underscore (`_settlement_amount`) so WordPress hides them from the default custom fields UI,
preventing accidental edits by non-technical staff.

All values are sanitized on save (`absint`, `sanitize_text_field`, allowlisting) and escaped
on output (`esc_html`, `esc_attr`, `esc_url`), following the WordPress VIP coding standards.

### 2. Single WP_Query — No N+1 Problem

`lftheme_get_high_value_cases()` uses a single `WP_Query` with:

- `meta_query` numeric comparison (cast to `SIGNED`) — filters for `>= $100,000` in SQL,
  not PHP.
- `update_post_meta_cache => true` — pre-warms the meta cache in one extra query, so every
  subsequent `get_post_meta()` call in the render loop is a free cache hit, not a DB round-trip.
- `update_post_term_cache => false` — skips the term JOIN because case results don't use
  taxonomies.
- `no_found_rows => true` — skips the expensive `SQL_CALC_FOUND_ROWS` because pagination is
  not needed for the 5-card widget.

### 3. AJAX with Progressive Enhancement

The filter bar works without JavaScript: a `<noscript>` fallback form submits `?case_type=`
as a GET parameter, which the PHP template reads and passes to the same query function. With
JavaScript, `fetch()` calls `admin-ajax.php`, which re-uses the same PHP function and returns
sanitized HTML. This means one code path handles both scenarios with no duplication.

The current URL is updated with `history.replaceState` so filtered results are bookmarkable
and shareable without a full page load.

### 4. Schema.org Microdata

Each card is annotated with `itemscope itemtype="https://schema.org/LegalService"`. This
signals to Google that the content describes a legal service outcome, which can surface in
rich snippets. Key properties mapped:

- `serviceType` → case type label
- `name` → case title
- `priceRange` → formatted settlement amount
- `description` → excerpt
- `areaServed` → city, state
- `foundingDate` → case year

### 5. GTM Event Design

The `case_result_view` event fires on link click (not card impression) to measure intent, not
just exposure. Three parameters are passed:

| Parameter | Why |
|-----------|-----|
| `case_type` | Enables audience segmentation per practice area (e.g., retarget car-accident visitors with auto-accident ads) |
| `settlement_amount` | Raw value for downstream funnel analysis |
| `settlement_tier` | Bucketed label (`seven-figure`, `high-six-figure`, etc.) to create Google Ads / Meta audiences without exposing raw dollar values in audience names |

Event listeners are re-attached after every AJAX refresh so dynamically rendered cards track
correctly without requiring a page reload.

### 6. Accessibility

- Filter buttons use `aria-pressed` to communicate toggle state to screen readers.
- An `aria-live="polite"` region announces result counts after filtering.
- Cards use descriptive `aria-label` on anchor elements.

---

## Security Checklist

- [x] Nonce verification on metabox save (`wp_verify_nonce`)
- [x] Nonce verification on AJAX endpoint (`check_ajax_referer`)
- [x] Capability check before saving (`current_user_can`)
- [x] Case type allowlisted against known slugs on both save and AJAX
- [x] All output escaped (`esc_html`, `esc_attr`, `esc_url`, `number_format`)
- [x] `wp_unslash` before sanitization (prevents magic-quotes double-escape)
