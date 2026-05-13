/**
 * Case Results — AJAX filtering + GTM event tracking
 *
 * Progressive enhancement: The page works without JavaScript via the
 * <noscript> fallback form.  With JS, filter clicks hit admin-ajax.php
 * and swap only the grid HTML, never reloading the page.
 *
 * GTM events are fired after every successful case-card click so the
 * marketing team can segment campaigns by case type and settlement tier.
 */

(function () {
  "use strict";

  /** @type {HTMLElement|null} */
  const container = document.getElementById("case-results-container");

  /** @type {HTMLElement|null} */
  const filterBar = document.querySelector("[data-case-filter]");

  /** @type {HTMLElement|null} */
  const statusEl = document.getElementById("case-filter-status");

  if (!container || !filterBar) return;

  // ── AJAX Filtering ─────────────────────────────────────────────────────────

  /**
   * Fetch filtered results from the server and replace the grid.
   *
   * @param {string} caseType  slug or empty string for "all"
   */
  function fetchCases(caseType) {
    const formData = new FormData();
    formData.append("action", "filter_case_results");
    formData.append("nonce", lfCaseResults.nonce);
    formData.append("case_type", caseType);

    container.setAttribute("aria-busy", "true");
    container.classList.add("is-loading");
    if (statusEl) statusEl.textContent = "Loading results…";

    fetch(lfCaseResults.ajaxUrl, {
      method: "POST",
      credentials: "same-origin",
      body: formData,
    })
      .then(function (res) {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then(function (data) {
        if (!data.success) throw new Error(data.data?.message || "Server error");

        container.innerHTML = data.data.html;
        container.removeAttribute("aria-busy");
        container.classList.remove("is-loading");

        if (statusEl) {
          const count = container.querySelectorAll(".case-card").length;
          statusEl.textContent = count
            ? count + " results displayed."
            : "No results found.";
        }

        // Re-attach click listeners to newly rendered cards.
        bindCardTracking();

        // Update URL without a reload so the browser history is bookmarkable.
        const url = new URL(window.location.href);
        if (caseType) {
          url.searchParams.set("case_type", caseType);
        } else {
          url.searchParams.delete("case_type");
        }
        history.replaceState(null, "", url.toString());
      })
      .catch(function (err) {
        container.removeAttribute("aria-busy");
        container.classList.remove("is-loading");
        console.error("[Case Results] Fetch error:", err);
        if (statusEl) statusEl.textContent = "Failed to load results. Please try again.";
      });
  }

  // ── Filter Button Clicks ───────────────────────────────────────────────────

  filterBar.addEventListener("click", function (e) {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;

    // Update active state.
    filterBar.querySelectorAll(".filter-btn").forEach(function (b) {
      b.classList.remove("filter-btn--active");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("filter-btn--active");
    btn.setAttribute("aria-pressed", "true");

    fetchCases(btn.dataset.type || "");
  });

  // ── GTM Event Tracking ─────────────────────────────────────────────────────

  /**
   * Push a case_result_view event to the GTM dataLayer.
   *
   * Marketing use-case: downstream attribution segments leads by case type
   * (e.g. show car-accident retargeting ads to visitors who viewed those cases)
   * and settlement tier (>$1M cases signal high-value lead intent).
   *
   * @param {HTMLElement} card
   */
  function trackCardView(card) {
    const caseType      = card.dataset.caseType   || "";
    const settlementRaw = parseInt(card.dataset.settlement || "0", 10);

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event:             "case_result_view",
      case_type:         caseType,
      settlement_amount: settlementRaw,
      settlement_tier:   getSettlementTier(settlementRaw),
    });
  }

  /**
   * Classify settlement into a marketing tier label.
   * Lets the marketing team build audience segments without raw dollar values.
   *
   * @param {number} amount
   * @returns {string}
   */
  function getSettlementTier(amount) {
    if (amount >= 1_000_000) return "seven-figure";
    if (amount >= 500_000)   return "high-six-figure";
    if (amount >= 100_000)   return "six-figure";
    return "under-six-figure";
  }

  /** Attach delegated click + keyboard listeners to all visible case cards. */
  function bindCardTracking() {
    container.querySelectorAll(".case-card").forEach(function (card) {
      card.querySelector(".case-card__link")?.addEventListener("click", function () {
        trackCardView(card);
      });
    });
  }

  // Initial bind on page load.
  bindCardTracking();
})();
