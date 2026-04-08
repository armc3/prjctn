/**
 * MC3 Streaming Projection Model — JavaScript Calculation Engine
 *
 * Direct port of the Python model in generate_mc3_html.py.
 * Produces identical numbers to the Python version.
 *
 * MC3 year = April-March. Y1 = Apr 2025-Mar 2026, Y2 = Apr 2026-Mar 2027, etc.
 *
 * Usage:
 *   const result = MC3Engine.computeAll(projection);
 *   // result = { mc3Years: [...], grandNR, grandCat, grandTotal }
 */

window.MC3Engine = (function () {
  // -----------------------------------------------------------------------
  // Helpers
  // -----------------------------------------------------------------------

  /**
   * Return the MC3 year number for a calendar date.
   * MC3 Y1 = Apr 2025-Mar 2026, Y2 = Apr 2026-Mar 2027, etc.
   */
  function mc3YearForDate(year, month, mc3Start) {
    if (month >= 4) {
      return year - mc3Start + 1;
    } else {
      return year - mc3Start;
    }
  }

  /**
   * Return array of {year, month} for the 12 months in an MC3 year.
   * MC3 Y1 = Apr mc3Start .. Mar mc3Start+1
   */
  function mc3YearMonths(mc3Year, mc3Start) {
    var startCal = mc3Start + mc3Year - 1;
    var months = [];
    for (var m = 4; m <= 12; m++) {
      months.push({ year: startCal, month: m });
    }
    for (var m = 1; m <= 3; m++) {
      months.push({ year: startCal + 1, month: m });
    }
    return months;
  }

  /**
   * Format "YYYY-MM" key from year and month.
   */
  function monthKey(year, month) {
    return year + "-" + (month < 10 ? "0" : "") + month;
  }

  /**
   * Get or create a monthly data entry in the map.
   */
  function getMonth(monthly, key) {
    if (!monthly[key]) {
      monthly[key] = { nr: 0, cat: 0, lfe: 0 };
    }
    return monthly[key];
  }

  /**
   * Advance a year/month pair by a number of months.
   * Returns {year, month}.
   */
  function advanceMonth(year, month, offset) {
    var totalMonths = (year * 12 + (month - 1)) + offset;
    return {
      year: Math.floor(totalMonths / 12),
      month: (totalMonths % 12) + 1
    };
  }

  /**
   * Classify a track into a tier based on its M1 value.
   * Tiers are checked from highest m1_min to lowest; first match wins.
   */
  function classifyTier(m1, tiers) {
    // Sort tiers by m1_min descending so highest threshold is checked first
    var sorted = tiers.slice().sort(function (a, b) {
      return b.m1_min - a.m1_min;
    });
    for (var i = 0; i < sorted.length; i++) {
      if (m1 >= sorted[i].m1_min) {
        return sorted[i].name;
      }
    }
    // Fallback: return last tier (lowest threshold)
    return sorted[sorted.length - 1].name;
  }

  /**
   * Find a tier config object by name.
   */
  function findTier(name, tiers) {
    for (var i = 0; i < tiers.length; i++) {
      if (tiers[i].name === name) return tiers[i];
    }
    return null;
  }

  // -----------------------------------------------------------------------
  // expandArtists — convert roster into flat Track[]
  // -----------------------------------------------------------------------

  /**
   * Converts the projection roster into a flat array of track objects.
   *
   * Returns: [{ artist, m1, tail, y1_total, releaseYear, releaseMonth, mc3Year }]
   */
  function expandArtists(projection) {
    var config = projection.config;
    var multiplier = config.multiplier;
    var mc3Start = config.mc3_year_1_start;
    var tiers = config.tiers;
    var tracks = [];

    var yearKeys = Object.keys(projection.years);
    for (var yi = 0; yi < yearKeys.length; yi++) {
      var mc3Year = parseInt(yearKeys[yi], 10);
      var yearData = projection.years[yearKeys[yi]];
      var artists = yearData.artists || [];

      for (var ai = 0; ai < artists.length; ai++) {
        var artist = artists[ai];

        if (artist.tracks && artist.tracks.length > 0) {
          // Detailed format: per-track M1 and release_month
          for (var ti = 0; ti < artist.tracks.length; ti++) {
            var t = artist.tracks[ti];
            var m1 = t.m1;
            // Parse release_month "YYYY-MM"
            var parts = t.release_month.split("-");
            var relYear = parseInt(parts[0], 10);
            var relMonth = parseInt(parts[1], 10);
            var tail = m1 * (multiplier - 1) / 11;
            var y1_total = m1 + 11 * tail;

            tracks.push({
              artist: artist.name,
              m1: m1,
              tail: tail,
              y1_total: y1_total,
              releaseYear: relYear,
              releaseMonth: relMonth,
              mc3Year: mc3YearForDate(relYear, relMonth, mc3Start)
            });
          }
        } else {
          // Template format: distribute track_count evenly across MC3 year
          var tierName = artist.tier;
          var tierConfig = findTier(tierName, tiers);

          var m1 = artist.m1 || (tierConfig ? tierConfig.default_m1 : 0);
          var trackCount = artist.track_count || (tierConfig ? tierConfig.default_tracks : 1);
          var tail = m1 * (multiplier - 1) / 11;
          var y1_total = m1 + 11 * tail;

          // MC3 year starts in April of (mc3Start + mc3Year - 1)
          var startCalYear = mc3Start + mc3Year - 1;

          for (var i = 0; i < trackCount; i++) {
            // Distribute: track i releases in month 4 + floor(i * 12 / N)
            var monthOffset = Math.floor(i * 12 / trackCount);
            var calMonth = 4 + monthOffset; // 4=April
            var calYear = startCalYear;
            if (calMonth > 12) {
              calMonth -= 12;
              calYear += 1;
            }

            tracks.push({
              artist: artist.name,
              m1: m1,
              tail: tail,
              y1_total: y1_total,
              releaseYear: calYear,
              releaseMonth: calMonth,
              mc3Year: mc3Year
            });
          }
        }
      }
    }

    return tracks;
  }

  // -----------------------------------------------------------------------
  // computeNR — new release streams (12-month lifecycle per track)
  // -----------------------------------------------------------------------

  /**
   * Compute NR streams per calendar month.
   * Each track: M1 in release month, tail for next 11 months.
   * Returns the monthly map (mutated in place if provided).
   */
  function computeNR(tracks, monthly) {
    if (!monthly) monthly = {};

    for (var i = 0; i < tracks.length; i++) {
      var track = tracks[i];

      // M1 in release month
      var key = monthKey(track.releaseYear, track.releaseMonth);
      getMonth(monthly, key).nr += track.m1;

      // M2-M12: next 11 months
      var y = track.releaseYear;
      var m = track.releaseMonth;
      for (var offset = 1; offset < 12; offset++) {
        m += 1;
        if (m > 12) {
          m = 1;
          y += 1;
        }
        var k = monthKey(y, m);
        getMonth(monthly, k).nr += track.tail;
      }
    }

    return monthly;
  }

  // -----------------------------------------------------------------------
  // computeCatalogue — post-NR catalogue streams
  // -----------------------------------------------------------------------

  /**
   * Add catalogue streams to the monthly map.
   * After 12-month NR lifecycle, each track contributes catalogue for
   * (lifecycle_years - 1) more years.
   *
   * Matches Python logic exactly:
   *   cat_year_offset 1 (Y2): decay = decay_y2
   *   cat_year_offset 2+ (Y3+): decay = decay_y2 * decay_annual^(offset-1)
   *   Monthly = y1_total * decay / 12
   *   Starting month = release_month + 12*offset
   */
  function computeCatalogue(tracks, config, monthly) {
    if (!monthly) monthly = {};
    var lifecycleYears = config.lifecycle_years;
    var decayY2 = config.decay_y2;
    var decayAnnual = config.decay_annual;

    for (var i = 0; i < tracks.length; i++) {
      var track = tracks[i];

      for (var catYearOffset = 1; catYearOffset < lifecycleYears; catYearOffset++) {
        var decay;
        if (catYearOffset === 1) {
          decay = decayY2;
        } else {
          decay = decayY2 * Math.pow(decayAnnual, catYearOffset - 1);
        }

        var yearTotal = track.y1_total * decay;
        var monthlyCat = yearTotal / 12;

        // Starting month: advance release date by 12*catYearOffset months
        // Python logic: totalMonths = release_month + start_month_offset - 1
        //               y = release_year + totalMonths // 12
        //               m = totalMonths % 12 + 1
        var startMonthOffset = 12 * catYearOffset;
        var totalMonths = track.releaseMonth + startMonthOffset - 1;
        var y = track.releaseYear + Math.floor(totalMonths / 12);
        var m = (totalMonths % 12) + 1;

        for (var j = 0; j < 12; j++) {
          var k = monthKey(y, m);
          getMonth(monthly, k).cat += monthlyCat;
          m += 1;
          if (m > 12) {
            m = 1;
            y += 1;
          }
        }
      }
    }

    return monthly;
  }

  // -----------------------------------------------------------------------
  // computeLFE — LFE catalogue streams
  // -----------------------------------------------------------------------

  /**
   * Add LFE catalogue streams to the monthly map.
   * Starting from lfe.start_year/start_month:
   *   Monthly = annual / 12
   *   Every 12 months: annual *= lfe.decay
   *   Continue for 20*12 months
   */
  function computeLFE(config, monthly) {
    if (!monthly) monthly = {};
    var lfe = config.lfe;
    if (!lfe || !lfe.enabled) return monthly;

    var y = lfe.start_year;
    var m = lfe.start_month;
    var annual = lfe.y1_total;
    var monthsInCurrentYear = 0;
    var maxMonths = 20 * 12;

    for (var i = 0; i < maxMonths; i++) {
      var monthlyLfe = annual / 12;
      var k = monthKey(y, m);
      getMonth(monthly, k).lfe += monthlyLfe;

      monthsInCurrentYear += 1;
      if (monthsInCurrentYear >= 12) {
        annual *= lfe.decay;
        monthsInCurrentYear = 0;
      }

      m += 1;
      if (m > 12) {
        m = 1;
        y += 1;
      }
    }

    return monthly;
  }

  // -----------------------------------------------------------------------
  // Tier breakdown
  // -----------------------------------------------------------------------

  /**
   * Compute tier breakdown for a set of tracks.
   * Groups by artist, classifies each artist's tier by first track M1,
   * then aggregates per tier.
   */
  function computeTierBreakdown(tracks, tiers) {
    // Group by artist
    var artistMap = {};
    for (var i = 0; i < tracks.length; i++) {
      var t = tracks[i];
      if (!artistMap[t.artist]) artistMap[t.artist] = [];
      artistMap[t.artist].push(t);
    }

    // Group by tier
    var tierData = {};
    var tierOrder = [];
    for (var ti = 0; ti < tiers.length; ti++) {
      tierOrder.push(tiers[ti].name);
    }

    var artistNames = Object.keys(artistMap);
    for (var ai = 0; ai < artistNames.length; ai++) {
      var name = artistNames[ai];
      var artistTracks = artistMap[name];
      var tier = classifyTier(artistTracks[0].m1, tiers);

      if (!tierData[tier]) {
        tierData[tier] = {
          tier: tier,
          projects: 0,
          totalMasters: 0,
          streamsPerProject: 0,
          totalStreams: 0
        };
      }
      var td = tierData[tier];
      td.projects += 1;
      td.totalMasters += artistTracks.length;
      for (var ti = 0; ti < artistTracks.length; ti++) {
        td.totalStreams += artistTracks[ti].y1_total;
      }
    }

    // Compute streams per project
    var keys = Object.keys(tierData);
    for (var i = 0; i < keys.length; i++) {
      var td = tierData[keys[i]];
      if (td.projects > 0) {
        td.streamsPerProject = td.totalStreams / td.projects;
      }
    }

    // Return in tier order
    var result = [];
    for (var i = 0; i < tierOrder.length; i++) {
      if (tierData[tierOrder[i]]) {
        result.push(tierData[tierOrder[i]]);
      }
    }
    return result;
  }

  // -----------------------------------------------------------------------
  // aggregateMC3Years
  // -----------------------------------------------------------------------

  /**
   * Group months into MC3 years.
   *
   * Returns: MC3YearSummary[]
   */
  function aggregateMC3Years(monthly, tracks, config) {
    var mc3Start = config.mc3_year_1_start;
    var lifecycleYears = config.lifecycle_years;
    var tiers = config.tiers;
    var lfe = config.lfe;

    // Find MC3 year range from all month keys
    var allKeys = Object.keys(monthly).sort();
    if (allKeys.length === 0) return [];

    // Parse first/last month keys to determine range
    var firstParts = allKeys[0].split("-");
    var minMC3 = mc3YearForDate(parseInt(firstParts[0], 10), parseInt(firstParts[1], 10), mc3Start);
    if (minMC3 < 1) minMC3 = 1;

    // Group tracks by MC3 year for NR track counts and tier breakdown
    var tracksByMC3Year = {};
    for (var i = 0; i < tracks.length; i++) {
      var t = tracks[i];
      var my = t.mc3Year;
      if (!tracksByMC3Year[my]) tracksByMC3Year[my] = [];
      tracksByMC3Year[my].push(t);
    }

    // Find max release MC3 year
    var mc3YearKeys = Object.keys(tracksByMC3Year);
    var maxReleaseMC3 = 1;
    for (var i = 0; i < mc3YearKeys.length; i++) {
      var k = parseInt(mc3YearKeys[i], 10);
      if (k > maxReleaseMC3) maxReleaseMC3 = k;
    }
    var maxMC3 = maxReleaseMC3 + lifecycleYears;

    // Track counts per MC3 year
    var trackCounts = {};
    for (var i = 0; i < mc3YearKeys.length; i++) {
      var k = parseInt(mc3YearKeys[i], 10);
      trackCounts[k] = tracksByMC3Year[k].length;
    }

    var summaries = [];

    for (var mc3Y = minMC3; mc3Y <= maxMC3; mc3Y++) {
      var startCal = mc3Start + mc3Y - 1;
      var nrTracks = trackCounts[mc3Y] || 0;

      // Count catalogue tracks: all tracks from prior MC3 years still in lifecycle
      var catCount = 0;
      for (var priorY = 1; priorY < mc3Y; priorY++) {
        var yearsSince = mc3Y - priorY;
        if (yearsSince <= lifecycleYears - 1) {
          catCount += (trackCounts[priorY] || 0);
        }
      }
      // Add LFE masters if applicable (LFE starts in Y2)
      if (lfe && lfe.enabled && mc3Y >= 2) {
        catCount += lfe.masters;
      }

      // Aggregate months for this MC3 year
      var yearMonths = mc3YearMonths(mc3Y, mc3Start);
      var months = [];
      var nrTotal = 0;
      var catTotal = 0;
      var lfeTotal = 0;

      for (var mi = 0; mi < yearMonths.length; mi++) {
        var ym = yearMonths[mi];
        var k = monthKey(ym.year, ym.month);
        var md = monthly[k] || { nr: 0, cat: 0, lfe: 0 };

        var monthLabel = monthName(ym.year, ym.month);
        months.push({
          year: ym.year,
          month: ym.month,
          label: monthLabel,
          nr: md.nr,
          cat: md.cat + md.lfe, // Cat column includes LFE (matches Python)
          lfe: md.lfe,
          total: md.nr + md.cat + md.lfe
        });

        nrTotal += md.nr;
        catTotal += md.cat + md.lfe; // Cat total includes LFE (matches Python)
        lfeTotal += md.lfe;
      }

      // Tier breakdown (only for years with NR tracks)
      var tierBreakdown = [];
      if (tracksByMC3Year[mc3Y]) {
        tierBreakdown = computeTierBreakdown(tracksByMC3Year[mc3Y], tiers);
      }

      // Only include years that have any streams
      if (nrTotal > 0 || catTotal > 0) {
        summaries.push({
          mc3Year: mc3Y,
          startYear: startCal,
          nrTracks: nrTracks,
          catTracks: catCount,
          nrTotal: nrTotal,
          catTotal: catTotal,
          lfeTotal: lfeTotal,
          tierBreakdown: tierBreakdown,
          months: months
        });
      }
    }

    return summaries;
  }

  /**
   * Short month name helper for labels.
   */
  var MONTH_NAMES = [
    "", "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  function monthName(year, month) {
    return MONTH_NAMES[month] + " " + year;
  }

  // -----------------------------------------------------------------------
  // computeAll — main entry point
  // -----------------------------------------------------------------------

  /**
   * Orchestrates the full projection computation.
   *
   * Returns: { mc3Years: [...], grandNR, grandCat, grandTotal }
   */
  function computeAll(projection) {
    var config = projection.config;

    // 1. Expand roster into flat track list
    var tracks = expandArtists(projection);

    // 2. Build monthly map with NR streams
    var monthly = {};
    computeNR(tracks, monthly);

    // 3. Add catalogue streams
    computeCatalogue(tracks, config, monthly);

    // 4. Add LFE catalogue
    computeLFE(config, monthly);

    // 5. Aggregate into MC3 year summaries
    var mc3Years = aggregateMC3Years(monthly, tracks, config);

    // 6. Grand totals
    var grandNR = 0;
    var grandCat = 0;
    for (var i = 0; i < mc3Years.length; i++) {
      grandNR += mc3Years[i].nrTotal;
      grandCat += mc3Years[i].catTotal;
    }
    var grandTotal = grandNR + grandCat;

    return {
      mc3Years: mc3Years,
      grandNR: grandNR,
      grandCat: grandCat,
      grandTotal: grandTotal
    };
  }

  // -----------------------------------------------------------------------
  // Public API
  // -----------------------------------------------------------------------

  return {
    expandArtists: expandArtists,
    computeNR: computeNR,
    computeCatalogue: computeCatalogue,
    computeLFE: computeLFE,
    aggregateMC3Years: aggregateMC3Years,
    computeAll: computeAll,
    classifyTier: classifyTier,
    mc3YearForDate: mc3YearForDate,
    mc3YearMonths: mc3YearMonths
  };
})();
