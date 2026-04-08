/**
 * MC3 Streaming Projection — Chart Rendering
 *
 * Renders yearly summary bar chart and updates grand total displays.
 * Uses inline HTML bars (no canvas/SVG needed).
 */

window.MC3Chart = (function () {
  'use strict';

  var COLORS = {
    nr: '#93b5f1',
    cat: '#b8a9e0',
    lfe: '#6ee7b7'
  };

  /**
   * Format a number with comma separators.
   */
  function fmtNum(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  /**
   * Format a number as abbreviated (e.g., 1.60B, 246M, 47M).
   */
  function fmtAbbrev(n) {
    if (n >= 1e9) {
      var b = n / 1e9;
      return b.toFixed(2) + 'B';
    } else if (n >= 1e6) {
      var m = n / 1e6;
      if (m >= 100) return Math.round(m) + 'M';
      if (m >= 10) return Math.round(m) + 'M';
      return m.toFixed(1) + 'M';
    } else if (n >= 1e3) {
      return Math.round(n / 1e3) + 'K';
    }
    return Math.round(n).toString();
  }

  /**
   * Render the yearly summary bar chart into the given container.
   *
   * @param {HTMLElement} container - The #chart-bars element
   * @param {Array} mc3Years - Array of MC3YearSummary from engine
   */
  function renderBars(container, mc3Years) {
    if (!mc3Years || mc3Years.length === 0) {
      container.innerHTML = '<div style="color:var(--text-tertiary);padding:24px;text-align:center;">No data to display. Add artists to a year to see projections.</div>';
      return;
    }

    // Find max total for scaling
    var maxTotal = 0;
    for (var i = 0; i < mc3Years.length; i++) {
      var total = mc3Years[i].nrTotal + mc3Years[i].catTotal;
      if (total > maxTotal) maxTotal = total;
    }
    if (maxTotal === 0) maxTotal = 1;

    var html = '';

    // Column headers
    html += '<div class="chart-row chart-header-row">';
    html += '<div class="chart-label"></div>';
    html += '<div class="chart-bar-wrap"></div>';
    html += '<div class="chart-stats">';
    html += '<span class="chart-stat-nr" style="font-weight:600;color:#2563eb;">NR</span>';
    html += '<span class="chart-stat-cat" style="font-weight:600;color:#7c3aed;">Cat</span>';
    html += '<span class="chart-stat-total" style="font-weight:600;">Total</span>';
    html += '</div></div>';

    for (var i = 0; i < mc3Years.length; i++) {
      var yr = mc3Years[i];
      var total = yr.nrTotal + yr.catTotal;

      // Percentages for bar widths
      var nrPct = (yr.nrTotal / maxTotal) * 100;
      var catOnly = yr.catTotal - yr.lfeTotal; // Cat without LFE
      var catPct = (catOnly / maxTotal) * 100;
      var lfePct = (yr.lfeTotal / maxTotal) * 100;

      // Is this a catalogue-only year? (no NR tracks)
      var isCatOnly = yr.nrTracks === 0;
      var opacity = isCatOnly ? '0.6' : '1';

      var label = 'Y' + yr.mc3Year;
      var yearRange = yr.startYear + '–' + (yr.startYear + 1);

      html += '<div class="chart-row" style="opacity:' + opacity + '">';
      html += '<div class="chart-label"><span class="chart-year">' + label + '</span><span class="chart-range">' + yearRange + '</span></div>';
      html += '<div class="chart-bar-wrap">';

      if (nrPct > 0.05) {
        var nrRadius = (catPct > 0.05 || lfePct > 0.05) ? '4px 0 0 4px' : '4px';
        html += '<div class="chart-bar-seg" data-tooltip="NR: ' + fmtNum(yr.nrTotal) + '" style="width:' + nrPct.toFixed(2) + '%;background:' + COLORS.nr + ';border-radius:' + nrRadius + '"></div>';
      }
      if (catPct > 0.05) {
        var catLeft = nrPct <= 0.05 ? '4px 0 0 4px' : '0';
        var catRight = lfePct > 0.05 ? '0' : '0 4px 4px 0';
        if (nrPct <= 0.05 && lfePct <= 0.05) { catLeft = '4px'; catRight = '4px'; }
        html += '<div class="chart-bar-seg" data-tooltip="Cat: ' + fmtNum(catOnly) + '" style="width:' + catPct.toFixed(2) + '%;background:' + COLORS.cat + ';border-radius:' + catLeft + ' ' + catRight + '"></div>';
      }
      if (lfePct > 0.05) {
        var lfeRadius = (nrPct <= 0.05 && catPct <= 0.05) ? '4px' : '0 4px 4px 0';
        html += '<div class="chart-bar-seg" data-tooltip="LFE: ' + fmtNum(yr.lfeTotal) + '" style="width:' + lfePct.toFixed(2) + '%;background:' + COLORS.lfe + ';border-radius:' + lfeRadius + '"></div>';
      }

      html += '</div>';

      // Right-side stats: NR / Cat / Total
      var nrDisplay = yr.nrTotal > 0 ? fmtAbbrev(yr.nrTotal) : '–';
      var catDisplay = yr.catTotal > 0 ? fmtAbbrev(yr.catTotal) : '–';
      html += '<div class="chart-stats">';
      html += '<span class="chart-stat-nr">' + nrDisplay + '</span>';
      html += '<span class="chart-stat-cat">' + catDisplay + '</span>';
      html += '<span class="chart-stat-total">' + fmtAbbrev(total) + '</span>';
      html += '</div>';
      html += '</div>';
    }

    container.innerHTML = html;
  }

  /**
   * Update the grand total displays.
   *
   * @param {object} result - The full computeAll result
   */
  function updateGrandTotals(result) {
    var ids = [
      ['grand-nr', result.grandNR],
      ['grand-cat', result.grandCat],
      ['grand-total', result.grandTotal],
      ['sidebar-grand-nr', result.grandNR],
      ['sidebar-grand-cat', result.grandCat],
      ['sidebar-grand-total', result.grandTotal]
    ];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i][0]);
      if (el) el.textContent = fmtNum(ids[i][1]);
    }
  }

  /**
   * Full render: bars + totals.
   */
  function render(result) {
    var container = document.getElementById('chart-bars');
    if (container) {
      renderBars(container, result.mc3Years);
    }
    updateGrandTotals(result);
  }

  return {
    render: render,
    renderBars: renderBars,
    updateGrandTotals: updateGrandTotals,
    fmtNum: fmtNum,
    fmtAbbrev: fmtAbbrev
  };
})();
