// ==UserScript==
// @name         YouTube Dynamic Video Grid
// @namespace    https://github.com/nicholas-fedor/youtube-dynamic-grid
// @version      1.0.5
// @description  Dynamically adjusts the YouTube video grid to display an optimal number of videos per row based on window width, overriding the default 3-video grid for a more responsive layout
// @author       Nick Fedor
// @match        *://www.youtube.com/*
// @match        *://youtube.com/*
// @icon         https://www.youtube.com/favicon.ico
// @homepageURL  https://github.com/nicholas-fedor/youtube-dynamic-grid
// @supportURL   https://github.com/nicholas-fedor/youtube-dynamic-grid/issues
// @updateURL    https://github.com/nicholas-fedor/youtube-dynamic-grid/raw/main/youtube-dynamic-grid.user.js
// @downloadURL  https://github.com/nicholas-fedor/youtube-dynamic-grid/raw/main/youtube-dynamic-grid.user.js
// @license      MIT
// @grant        none
// @noframes
// @run-at       document-end
// ==/UserScript==

/**
 * YouTube Dynamic Video Grid Tampermonkey script.
 * Widens the YouTube video grid to the full page and fits up to 12 videos per row to its width.
 * Leaves Shorts and playlist pages in YouTube's own layout.
 */

(function () {
  'use strict';

  // Configuration constants
  const CONFIG = {
    VIDEO_WIDTH: 340, // Preferred video width in pixels
    SPACING: 16, // Space between videos and between rows in pixels
    MIN_ITEMS: 1, // Minimum items per row
    MAX_ITEMS: 12, // Maximum items per row
  };

  // Matches video grids. Shorts keep YouTube's own layout, so the item rule
  // below also skips Shorts shown inside a video grid.
  const GRID_SELECTOR =
    'ytd-rich-grid-renderer:not([hidden], [is-shorts-grid])';

  // Layout rules that don't depend on the number of items per row.
  // [page-subtype] makes the column rule specific enough to override YouTube's
  // own !important width, which keeps channel pages in a narrow column.
  // YouTube subtracts --ytd-rich-grid-item-margin from each video's width, so
  // it has to match the margins set beside it.
  const LAYOUT_CSS = `
    ytd-two-column-browse-results-renderer[page-subtype]:has(${GRID_SELECTOR}),
    ${GRID_SELECTOR} > #contents {
      max-width: 100% !important;
      width: 100% !important;
      padding: 0 !important;
    }
    ${GRID_SELECTOR} {
      max-width: 100% !important;
      padding: 0 !important;
    }
    ${GRID_SELECTOR} ytd-rich-item-renderer:not(.ytdRichItemRendererIsSlimMedia) {
      --ytd-rich-grid-item-margin: ${CONFIG.SPACING}px !important;
      margin: 0 ${CONFIG.SPACING / 2}px ${CONFIG.SPACING}px !important;
    }
  `;

  const style = document.createElement('style');
  let appliedItemsPerRow = null;

  /**
   * Logs a message to the console when the page URL contains debug=1.
   * @param {string} message - Message to log
   */
  const debug = message => {
    if (window.location.search.includes('debug=1')) {
      console.log(`[YouTube Dynamic Grid] ${message}`);
    }
  };

  /**
   * Calculates how many items of the preferred width fit in a grid, rounded to
   * the nearest whole item.
   * @param {number} width - Grid width in pixels
   * @returns {number} Number of items per row (1-12)
   */
  const calculateItemsPerRow = width => {
    const items = Math.round(width / (CONFIG.VIDEO_WIDTH + CONFIG.SPACING));
    return Math.max(CONFIG.MIN_ITEMS, Math.min(CONFIG.MAX_ITEMS, items));
  };

  /**
   * Applies the number of items per row to every video grid.
   * @param {number} itemsPerRow - Number of items per row
   */
  const applyItemsPerRow = itemsPerRow => {
    if (itemsPerRow === appliedItemsPerRow) return;
    appliedItemsPerRow = itemsPerRow;
    style.textContent = `${LAYOUT_CSS}
    ${GRID_SELECTOR} {
      --ytd-rich-grid-items-per-row: ${itemsPerRow} !important;
      --ytd-rich-grid-posts-per-row: ${itemsPerRow} !important;
    }
  `;
    debug(`Updated grid to ${itemsPerRow} items per row`);
  };

  // Reports a grid when it first gets a width and whenever its size changes.
  // YouTube keeps the grids of earlier pages in the document. They have no
  // width while hidden and are reported again when their page returns.
  const gridSizes = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      if (contentRect.width > 0 && target.matches(GRID_SELECTOR)) {
        applyItemsPerRow(calculateItemsPerRow(contentRect.width));
      }
    }
  });

  /**
   * Observes the size of every grid YouTube adds to its page container.
   * Shorts grids are included because YouTube can turn one into a video grid.
   * @param {Element} pageManager - Container that holds every page
   */
  const watchGrids = pageManager => {
    const observed = new WeakSet();
    const observeNewGrids = () => {
      for (const grid of pageManager.querySelectorAll(
        'ytd-rich-grid-renderer'
      )) {
        if (observed.has(grid)) continue;
        observed.add(grid);
        gridSizes.observe(grid);
        debug('Observing grid');
      }
    };
    new MutationObserver(observeNewGrids).observe(pageManager, {
      childList: true,
      subtree: true,
    });
    observeNewGrids();
  };

  style.id = 'dynamic-grid-style';
  style.textContent = LAYOUT_CSS;
  document.head.append(style);

  // YouTube creates the page container after this script starts and keeps it
  // for the whole visit.
  const findPageManager = () => document.querySelector('ytd-page-manager');
  const pageManager = findPageManager();
  if (pageManager) {
    watchGrids(pageManager);
  } else {
    new MutationObserver((_, observer) => {
      const added = findPageManager();
      if (!added) return;
      observer.disconnect();
      watchGrids(added);
    }).observe(document.body, { childList: true, subtree: true });
  }
})();
