/**
 * MC3 Streaming Projection — Export Functions
 *
 * Handles HTML report generation, XLSX export (via SheetJS), and JSON export.
 */

window.MC3Export = (function () {
  'use strict';

  // ── JSON export/import ─────────────────────────────────────────

  function exportJSON(projection) {
    var json = JSON.stringify(projection, null, 2);
    var blob = new Blob([json], { type: 'application/json' });
    downloadBlob(blob, (projection.name || 'mc3-projection').replace(/\s+/g, '_') + '.json');
  }

  function importJSON(callback) {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function (e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (evt) {
        try {
          var data = JSON.parse(evt.target.result);
          callback(null, data);
        } catch (err) {
          callback(err, null);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  // ── XLSX export ────────────────────────────────────────────────

  function exportXLSX(projection) {
    if (typeof XLSX === 'undefined') {
      alert('SheetJS library not loaded. XLSX export unavailable.');
      return;
    }

    var config = projection.config;
    var multiplier = config.multiplier;
    var wb = XLSX.utils.book_new();

    var yearKeys = Object.keys(projection.years).sort(function (a, b) {
      return parseInt(a) - parseInt(b);
    });

    for (var yi = 0; yi < yearKeys.length; yi++) {
      var mc3Y = parseInt(yearKeys[yi]);
      var yearData = projection.years[yearKeys[yi]];
      var artists = yearData.artists || [];
      var mc3Start = config.mc3_year_1_start;
      var startCalYear = mc3Start + mc3Y - 1;

      // Build rows
      var rows = [];
      // Header row
      var header = ['Artist', 'Title', 'Release Month', 'M1 Streams'];
      for (var m = 2; m <= 12; m++) {
        header.push('M' + m);
        header.push('M' + m + ' Streams');
      }
      header.push('Total Streams');
      rows.push(header);

      for (var ai = 0; ai < artists.length; ai++) {
        var artist = artists[ai];
        var tierConfig = null;
        for (var ti = 0; ti < config.tiers.length; ti++) {
          if (config.tiers[ti].name === artist.tier) {
            tierConfig = config.tiers[ti];
            break;
          }
        }

        var m1 = artist.m1 || (tierConfig ? tierConfig.default_m1 : 0);
        var trackCount = artist.track_count || (tierConfig ? tierConfig.default_tracks : 1);
        var tail = m1 * (multiplier - 1) / 11;
        var total = m1 + 11 * tail;

        if (artist.tracks && artist.tracks.length > 0) {
          // Detailed tracks
          for (var ti = 0; ti < artist.tracks.length; ti++) {
            var t = artist.tracks[ti];
            var tM1 = t.m1;
            var tTail = tM1 * (multiplier - 1) / 11;
            var tTotal = tM1 + 11 * tTail;
            var parts = t.release_month.split('-');
            var relYear = parseInt(parts[0]);
            var relMonth = parseInt(parts[1]);
            var row = buildTrackRow(artist.name, t.title || ('Track ' + (ti + 1)), relYear, relMonth, tM1, tTail, tTotal);
            rows.push(row);
          }
        } else {
          // Template tracks — distribute evenly
          for (var i = 0; i < trackCount; i++) {
            var monthOffset = Math.floor(i * 12 / trackCount);
            var calMonth = 4 + monthOffset;
            var calYear = startCalYear;
            if (calMonth > 12) {
              calMonth -= 12;
              calYear += 1;
            }
            var row = buildTrackRow(artist.name, artist.name + ' Track ' + (i + 1), calYear, calMonth, m1, tail, total);
            rows.push(row);
          }
        }
      }

      var ws = XLSX.utils.aoa_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, 'Y' + mc3Y);
    }

    var filename = (projection.name || 'MC3_Projection').replace(/\s+/g, '_') + '.xlsx';
    XLSX.writeFile(wb, filename);
  }

  function buildTrackRow(artist, title, relYear, relMonth, m1, tail, total) {
    var row = [artist, title];
    // Release month date
    row.push(new Date(relYear, relMonth - 1, 1));
    row.push(m1);

    // M2–M12: date + tail for each
    var y = relYear;
    var m = relMonth;
    for (var offset = 1; offset < 12; offset++) {
      m += 1;
      if (m > 12) { m = 1; y += 1; }
      row.push(new Date(y, m - 1, 1));
      row.push(tail);
    }

    row.push(total);
    return row;
  }

  // ── HTML report export ─────────────────────────────────────────

  function exportHTML(projection) {
    var result = MC3Engine.computeAll(projection);
    var config = projection.config;
    var html = generateReportHTML(result, config);
    var blob = new Blob([html], { type: 'text/html' });
    downloadBlob(blob, (projection.name || 'MC3_Projection').replace(/\s+/g, '_') + '.html');
  }

  function generateReportHTML(result, config) {
    var mc3Years = result.mc3Years;

    // Find max monthly total for bar scaling
    var maxMonthly = 0;
    for (var i = 0; i < mc3Years.length; i++) {
      for (var j = 0; j < mc3Years[i].months.length; j++) {
        var t = mc3Years[i].months[j].total;
        if (t > maxMonthly) maxMonthly = t;
      }
    }
    if (maxMonthly === 0) maxMonthly = 1;

    var parts = [];
    parts.push(HTML_REPORT_HEADER(config));

    // Column header
    parts.push('<div class="col-header">');
    parts.push('<div style="width:140px">Month</div><div style="flex:1"></div>');
    parts.push('<div style="width:100px;text-align:right;color:#2563eb;font-weight:600;padding-right:12px">New Release</div>');
    parts.push('<div style="width:100px;text-align:right;color:#7c3aed;font-weight:600;padding-right:12px">Catalogue</div>');
    parts.push('<div style="width:100px;text-align:right;font-weight:600;padding-right:16px">Total</div>');
    parts.push('</div>');

    for (var i = 0; i < mc3Years.length; i++) {
      parts.push(renderYearBlock(mc3Years[i], maxMonthly, config));
    }

    parts.push(renderSummaryTable(mc3Years, result));
    parts.push('</body></html>');
    return parts.join('\n');
  }

  function renderYearBlock(yr, maxMonthly, config) {
    var lines = [];
    var endYear = yr.startYear + 1;
    var label = 'MC3 Y' + yr.mc3Year + ' (Apr ' + yr.startYear + ' &ndash; Mar ' + endYear + ')';

    var trackParts = [];
    if (yr.nrTracks > 0) trackParts.push('<span style="color:#2563eb">NR Tracks: ' + yr.nrTracks + '</span>');
    if (yr.catTracks > 0) trackParts.push('<span style="color:#7c3aed">Catalogue Tracks: ' + yr.catTracks + '</span>');
    var trackInfo = trackParts.length > 0 ? ' <span style="color:#94a3b8;font-weight:400;font-size:12px">&ndash;  ' + trackParts.join(' &nbsp;|&nbsp; ') + '</span>' : '';

    var nrDisplay = yr.nrTotal > 0 ? fmtNum(yr.nrTotal) : '&ndash;';
    var catDisplay = yr.catTotal > 0 ? fmtNum(yr.catTotal) : '&ndash;';
    var totalDisplay = fmtNum(yr.nrTotal + yr.catTotal);

    lines.push('<div class="year-block"><div class="year-header">');
    lines.push('<span class="year-header-label">' + label + trackInfo + '</span>');
    lines.push('<div class="year-header-spacer"></div>');
    lines.push('<div class="year-header-stats">');
    lines.push('<div class="year-header-nr">' + nrDisplay + '</div>');
    lines.push('<div class="year-header-cat">' + catDisplay + '</div>');
    lines.push('<div class="year-header-total">' + totalDisplay + '</div>');
    lines.push('</div></div>');

    // Month rows
    for (var j = 0; j < yr.months.length; j++) {
      var md = yr.months[j];
      lines.push(renderMonthRow(md, maxMonthly));
    }
    lines.push('</div>');
    return lines.join('\n');
  }

  function renderMonthRow(md, maxMonthly) {
    var scale = 100 / maxMonthly;
    var nrW = md.nr * scale;
    var catOnly = md.cat - md.lfe;
    var catW = catOnly * scale;
    var lfeW = md.lfe * scale;

    var bars = '';
    if (nrW > 0.01) {
      var r = (catW > 0.01 || lfeW > 0.01) ? '3px 0 0 3px' : '3px';
      bars += '<div style="width:' + nrW.toFixed(2) + '%;height:22px;background:#93b5f1;border-radius:' + r + '"></div>';
    }
    if (catW > 0.01) {
      var r = nrW <= 0.01 ? (lfeW <= 0.01 ? '3px' : '3px 0 0 3px') : (lfeW <= 0.01 ? '0 3px 3px 0' : '0');
      bars += '<div style="width:' + catW.toFixed(2) + '%;height:22px;background:#b8a9e0;border-radius:' + r + '"></div>';
    }
    if (lfeW > 0.01) {
      var r = (nrW <= 0.01 && catW <= 0.01) ? '3px' : '0 3px 3px 0';
      bars += '<div style="width:' + lfeW.toFixed(2) + '%;height:22px;background:#6ee7b7;border-radius:' + r + '"></div>';
    }
    if (!bars) bars = '<div style="height:22px"></div>';

    var nrD = md.nr > 0 ? fmtNum(md.nr) : '&ndash;';
    var catD = md.cat > 0 ? fmtNum(md.cat) : '&ndash;';
    var totalD = md.total > 0 ? fmtNum(md.total) : '&ndash;';

    return '<div class="row"><div class="month-label">' + md.label + '</div>' +
      '<div class="bar-container">' + bars + '</div>' +
      '<div class="stats"><div class="stat-nr">' + nrD + '</div>' +
      '<div class="stat-cat">' + catD + '</div>' +
      '<div class="stat-total">' + totalD + '</div></div></div>';
  }

  function renderSummaryTable(mc3Years, result) {
    var lines = [];
    lines.push('<table class="summary-table"><thead><tr>');
    lines.push('<th>Year</th><th class="num">NR Masters</th><th class="num">New Release</th>');
    lines.push('<th class="num">Cat Masters</th><th class="num">Catalogue</th><th class="num">Total</th>');
    lines.push('</tr></thead><tbody>');

    for (var i = 0; i < mc3Years.length; i++) {
      var s = mc3Years[i];
      lines.push('<tr><td class="year-label">MC3 Y' + s.mc3Year + '</td>');
      lines.push('<td class="num">' + (s.nrTracks > 0 ? s.nrTracks : '&ndash;') + '</td>');
      lines.push('<td class="num">' + (s.nrTotal > 0 ? fmtNum(s.nrTotal) : '&ndash;') + '</td>');
      lines.push('<td class="num">' + (s.catTracks > 0 ? s.catTracks : '&ndash;') + '</td>');
      lines.push('<td class="num">' + (s.catTotal > 0 ? fmtNum(s.catTotal) : '&ndash;') + '</td>');
      lines.push('<td class="num">' + fmtNum(s.nrTotal + s.catTotal) + '</td></tr>');
    }

    lines.push('<tr class="total-row"><td class="year-label">Total</td>');
    lines.push('<td class="num"></td><td class="num">' + fmtNum(result.grandNR) + '</td>');
    lines.push('<td class="num"></td><td class="num">' + fmtNum(result.grandCat) + '</td>');
    lines.push('<td class="num">' + fmtNum(result.grandTotal) + '</td></tr>');
    lines.push('</tbody></table>');
    return lines.join('\n');
  }

  function fmtNum(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  // ── HTML report template ───────────────────────────────────────

  function HTML_REPORT_HEADER(config) {
    return '<!DOCTYPE html>\n<html><head><meta charset="utf-8">\n<style>\n' +
      '* { margin: 0; padding: 0; box-sizing: border-box; }\n' +
      'body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f8fafc; padding: 32px; color: #1e293b; }\n' +
      'h1 { font-size: 24px; font-weight: 700; margin-bottom: 4px; }\n' +
      '.subtitle { font-size: 14px; color: #64748b; margin-bottom: 8px; }\n' +
      '.methodology { font-size: 13px; color: #94a3b8; margin-bottom: 24px; line-height: 1.6; }\n' +
      '.methodology span { display: inline-block; background: #f1f5f9; padding: 2px 8px; border-radius: 4px; font-family: "SF Mono", SFMono-Regular, Menlo, monospace; font-size: 12px; margin: 2px 4px 2px 0; }\n' +
      '.legend { display: flex; gap: 24px; margin-bottom: 24px; }\n' +
      '.legend-item { display: flex; align-items: center; gap: 6px; font-size: 13px; }\n' +
      '.legend-dot { width: 12px; height: 12px; border-radius: 3px; }\n' +
      '.year-block { margin-bottom: 20px; }\n' +
      '.year-header { font-size: 14px; font-weight: 700; color: #475569; padding: 8px 0; border-bottom: 2px solid #e2e8f0; margin-bottom: 4px; display: flex; align-items: center; }\n' +
      '.year-header-label { flex-shrink: 0; }\n' +
      '.year-header-spacer { flex: 1; }\n' +
      '.year-header-stats { display: flex; flex-shrink: 0; align-items: center; }\n' +
      '.year-header-nr { font-size: 13px; color: #2563eb; font-weight: 700; width: 100px; text-align: right; padding-right: 12px; }\n' +
      '.year-header-cat { font-size: 13px; color: #7c3aed; font-weight: 700; width: 100px; text-align: right; padding-right: 12px; }\n' +
      '.year-header-total { font-size: 13px; color: #1e293b; font-weight: 700; width: 100px; text-align: right; padding-right: 16px; }\n' +
      '.row { display: flex; align-items: center; padding: 5px 0; border-bottom: 1px solid #f1f5f9; }\n' +
      '.month-label { width: 140px; font-size: 13px; color: #64748b; flex-shrink: 0; }\n' +
      '.bar-container { flex: 1; display: flex; align-items: center; gap: 0; }\n' +
      '.stats { display: flex; flex-shrink: 0; align-items: center; }\n' +
      '.stat-nr { font-size: 12px; color: #6b8fd4; width: 100px; text-align: right; padding-right: 12px; }\n' +
      '.stat-cat { font-size: 12px; color: #9b8ec4; width: 100px; text-align: right; padding-right: 12px; }\n' +
      '.stat-total { font-size: 12px; color: #1e293b; font-weight: 600; width: 100px; text-align: right; padding-right: 16px; }\n' +
      '.col-header { display: flex; padding: 4px 0 8px; border-bottom: 1px solid #e2e8f0; margin-bottom: 8px; }\n' +
      '.col-header div { font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }\n' +
      '.summary-table { margin-top: 32px; border-collapse: collapse; width: 100%; max-width: 1100px; }\n' +
      '.summary-table th { text-align: left; font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; padding: 8px 16px 8px 0; border-bottom: 2px solid #e2e8f0; }\n' +
      '.summary-table th.num { text-align: right; padding-right: 16px; }\n' +
      '.summary-table td { font-size: 14px; padding: 8px 16px 8px 0; border-bottom: 1px solid #f1f5f9; color: #334155; }\n' +
      '.summary-table td.num { text-align: right; font-variant-numeric: tabular-nums; padding-right: 16px; }\n' +
      '.summary-table td.year-label { font-weight: 600; color: #475569; width: 120px; }\n' +
      '.summary-table tr.total-row td { border-top: 2px solid #e2e8f0; font-weight: 700; color: #1e293b; border-bottom: none; }\n' +
      '</style></head><body>\n' +
      '<h1>MC3 Streaming Projection</h1>\n' +
      '<div class="subtitle">MC3 Calendar Year (April &ndash; March) &middot; ' + config.lifecycle_years + '-Year Track Lifecycle</div>\n' +
      '<div class="methodology"><b>Methodology:</b> ' +
      '<span>Y1 Total = M1 &times; ' + config.multiplier + '</span> ' +
      '<span>M2&ndash;M12 = (Y1 &minus; M1) &div; 11</span> ' +
      '<span>Y2 = ' + Math.round(config.decay_y2 * 100) + '% of Y1</span> ' +
      '<span>Y3&ndash;Y' + config.lifecycle_years + ' = ' + Math.round(config.decay_annual * 100) + '% of prior year</span> ' +
      '<span>Catalogue months = Year total &div; 12</span>' +
      (config.lfe && config.lfe.enabled ? ' <span>LFE Catalogue: ' + config.lfe.masters + ' masters, ' + Math.round(config.lfe.y1_total / 1e6) + 'M Y1, ' + Math.round((1 - config.lfe.decay) * 100) + '% decay YoY</span>' : '') +
      '</div>\n' +
      '<div class="legend">' +
      '<div class="legend-item"><div class="legend-dot" style="background:#93b5f1"></div>New Release</div>' +
      '<div class="legend-item"><div class="legend-dot" style="background:#b8a9e0"></div>Catalogue</div>' +
      (config.lfe && config.lfe.enabled ? '<div class="legend-item"><div class="legend-dot" style="background:#6ee7b7"></div>LFE Catalogue</div>' : '') +
      '</div>\n';
  }

  // ── Download helper ────────────────────────────────────────────

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    exportJSON: exportJSON,
    importJSON: importJSON,
    exportXLSX: exportXLSX,
    exportHTML: exportHTML,
    generateReportHTML: generateReportHTML
  };
})();
