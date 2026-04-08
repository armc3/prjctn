(function () {
  'use strict';

  // =========================================================================
  // State
  // =========================================================================

  var state = {
    projection: null,
    activeYear: 1,
    result: null
  };

  // =========================================================================
  // DOM refs
  // =========================================================================

  var dom = {};

  function cacheDom() {
    dom.btnNew = document.getElementById('btn-new');
    dom.btnLoad = document.getElementById('btn-load');
    dom.loadDropdown = document.getElementById('load-dropdown');
    dom.btnExport = document.getElementById('btn-export');
    dom.exportDropdown = document.getElementById('export-dropdown');
    dom.projectionName = document.getElementById('projection-name');
    dom.yearTabs = document.getElementById('year-tabs');
    dom.addYearBtn = document.getElementById('add-year-btn');
    dom.yearContent = document.getElementById('year-content');
    dom.rosterLabel = document.getElementById('roster-label');
    dom.rosterContainer = document.getElementById('roster-container');
    dom.addArtistBtn = document.getElementById('add-artist-btn');
    dom.addArtistForm = document.getElementById('add-artist-form');
    dom.addArtistTier = document.getElementById('add-artist-tier');
    dom.addArtistName = document.getElementById('add-artist-name');
    dom.addArtistTracks = document.getElementById('add-artist-tracks');
    dom.addArtistTotal = document.getElementById('add-artist-total');
    dom.addArtistM1 = document.getElementById('add-artist-m1');
    dom.addArtistConfirm = document.getElementById('add-artist-confirm');
    dom.addArtistCancel = document.getElementById('add-artist-cancel');
    dom.chartBars = document.getElementById('chart-bars');
    dom.configMultiplier = document.getElementById('config-multiplier');
    dom.configDecayY2 = document.getElementById('config-decay-y2');
    dom.configDecayAnnual = document.getElementById('config-decay-annual');
    dom.configLifecycle = document.getElementById('config-lifecycle');
    dom.tiersContainer = document.getElementById('tiers-container');
    dom.addTierBtn = document.getElementById('add-tier-btn');
    dom.lfeEnabled = document.getElementById('lfe-enabled');
    dom.lfeMasters = document.getElementById('lfe-masters');
    dom.lfeY1Total = document.getElementById('lfe-y1-total');
    dom.lfeDecay = document.getElementById('lfe-decay');
    dom.lfeStart = document.getElementById('lfe-start');
  }

  // =========================================================================
  // Default Projection
  // =========================================================================

  var DEFAULT_PROJECTION = {
    id: "mc3_default",
    name: "MC3 Projection v2",
    config: {
      multiplier: 5.5,
      decay_y2: 0.50,
      decay_annual: 0.95,
      lifecycle_years: 11,
      mc3_year_1_start: 2025,
      tiers: [
        { name: "Large", m1_min: 1000000, default_m1: 1454545, default_tracks: 10 },
        { name: "Medium", m1_min: 300000, default_m1: 454545, default_tracks: 12 },
        { name: "Small", m1_min: 150000, default_m1: 227273, default_tracks: 12 },
        { name: "X-Small", m1_min: 0, default_m1: 90909, default_tracks: 10 }
      ],
      lfe: { enabled: true, masters: 300, y1_total: 100000000, decay: 0.95, start_year: 2026, start_month: 7 }
    },
    years: {
      "1": { artists: [
        { name: "DJ Gigola", tier: "X-Small", tracks: [
          { m1: 7000, release_month: "2025-04" },
          { m1: 66900, release_month: "2025-04" }
        ]},
        { name: "Marlon Hoffstadt", tier: "Large", tracks: [
          { m1: 299000, release_month: "2025-05" },
          { m1: 828500, release_month: "2025-05" },
          { m1: 684000, release_month: "2025-07" },
          { m1: 124900, release_month: "2025-07" },
          { m1: 186900, release_month: "2025-07" },
          { m1: 108600, release_month: "2025-07" },
          { m1: 163700, release_month: "2025-07" },
          { m1: 4520000, release_month: "2025-08" },
          { m1: 37100, release_month: "2025-10" },
          { m1: 58200, release_month: "2025-10" },
          { m1: 445400, release_month: "2025-10" },
          { m1: 171900, release_month: "2025-11" }
        ]},
        { name: "ALCATRAZ", tier: "X-Small", tracks: [
          { m1: 86700, release_month: "2025-06" },
          { m1: 37200, release_month: "2025-08" }
        ]},
        { name: "Clara Kimera, notinbed", tier: "X-Small", tracks: [
          { m1: 128100, release_month: "2025-06" },
          { m1: 25800, release_month: "2025-07" },
          { m1: 20800, release_month: "2025-08" },
          { m1: 65700, release_month: "2025-08" }
        ]},
        { name: "MCR-T, HorsegiirL", tier: "Large", tracks: [
          { m1: 1680000, release_month: "2025-07" }
        ]},
        { name: "ATRIP", tier: "X-Small", tracks: [
          { m1: 49100, release_month: "2025-08" }
        ]},
        { name: "MCR-T, Six Sex", tier: "Small", tracks: [
          { m1: 252900, release_month: "2025-08" },
          { m1: 410900, release_month: "2025-09" },
          { m1: 446100, release_month: "2025-09" }
        ]},
        { name: "X CLUB.", tier: "Medium", tracks: [
          { m1: 328000, release_month: "2025-09" },
          { m1: 174200, release_month: "2025-10" }
        ]},
        { name: "Pegassi", tier: "Small", tracks: [
          { m1: 278300, release_month: "2025-10" }
        ]},
        { name: "Ecco2k", tier: "X-Small", tracks: [
          { m1: 108400, release_month: "2025-11" },
          { m1: 66500, release_month: "2025-11" },
          { m1: 39100, release_month: "2025-11" },
          { m1: 28800, release_month: "2025-11" },
          { m1: 20900, release_month: "2025-11" }
        ]},
        { name: "Povoa", tier: "X-Small", tracks: [
          { m1: 16000, release_month: "2025-11" },
          { m1: 5200, release_month: "2026-01" }
        ]},
        { name: "The Twins", tier: "X-Small", tracks: [
          { m1: 78, release_month: "2025-11" },
          { m1: 526, release_month: "2025-11" },
          { m1: 289, release_month: "2025-11" },
          { m1: 4000, release_month: "2025-11" },
          { m1: 1100, release_month: "2025-11" },
          { m1: 11200, release_month: "2025-11" },
          { m1: 340, release_month: "2025-12" },
          { m1: 481, release_month: "2025-12" },
          { m1: 523, release_month: "2025-12" },
          { m1: 5800, release_month: "2025-12" },
          { m1: 680, release_month: "2025-12" },
          { m1: 2400, release_month: "2025-12" }
        ]}
      ]},
      "2": { artists: [
        { name: "The Twins", tier: "Small", tracks: [
          { m1: 200000, release_month: "2026-04" },
          { m1: 200000, release_month: "2026-04" },
          { m1: 200000, release_month: "2026-04" },
          { m1: 200000, release_month: "2026-04" },
          { m1: 200000, release_month: "2026-04" }
        ]},
        { name: "Marlon Hoffstadt", tier: "Large", tracks: [
          { m1: 2318182, release_month: "2026-04" },
          { m1: 2318182, release_month: "2026-07" },
          { m1: 272727, release_month: "2026-08" },
          { m1: 272727, release_month: "2026-08" },
          { m1: 272727, release_month: "2026-08" },
          { m1: 272727, release_month: "2026-08" },
          { m1: 272727, release_month: "2026-08" },
          { m1: 272727, release_month: "2026-08" },
          { m1: 2318182, release_month: "2026-10" },
          { m1: 2318182, release_month: "2026-12" }
        ]},
        { name: "Ecco2k", tier: "Medium", track_count: 14, m1: 389610 },
        { name: "MC3 Project", tier: "X-Small", tracks: [
          { m1: 100000, release_month: "2026-05" },
          { m1: 100000, release_month: "2026-05" },
          { m1: 100000, release_month: "2026-07" },
          { m1: 100000, release_month: "2026-07" },
          { m1: 100000, release_month: "2026-08" },
          { m1: 100000, release_month: "2026-08" },
          { m1: 100000, release_month: "2026-10" },
          { m1: 100000, release_month: "2026-10" },
          { m1: 100000, release_month: "2026-10" },
          { m1: 100000, release_month: "2026-10" },
          { m1: 100000, release_month: "2026-11" },
          { m1: 100000, release_month: "2026-11" },
          { m1: 100000, release_month: "2026-11" },
          { m1: 100000, release_month: "2026-11" },
          { m1: 100000, release_month: "2027-01" },
          { m1: 100000, release_month: "2027-01" },
          { m1: 100000, release_month: "2027-02" },
          { m1: 100000, release_month: "2027-02" },
          { m1: 100000, release_month: "2027-03" },
          { m1: 100000, release_month: "2027-03" }
        ]},
        { name: "LFE Project", tier: "Small", tracks: [
          { m1: 200000, release_month: "2026-05" },
          { m1: 200000, release_month: "2026-05" },
          { m1: 200000, release_month: "2026-06" },
          { m1: 200000, release_month: "2026-06" },
          { m1: 200000, release_month: "2026-07" },
          { m1: 200000, release_month: "2026-07" },
          { m1: 200000, release_month: "2026-08" },
          { m1: 200000, release_month: "2026-08" },
          { m1: 200000, release_month: "2026-09" },
          { m1: 200000, release_month: "2026-09" },
          { m1: 200000, release_month: "2026-10" },
          { m1: 200000, release_month: "2026-10" },
          { m1: 200000, release_month: "2026-11" },
          { m1: 200000, release_month: "2026-11" },
          { m1: 200000, release_month: "2026-12" },
          { m1: 200000, release_month: "2026-12" },
          { m1: 200000, release_month: "2027-02" },
          { m1: 200000, release_month: "2027-02" },
          { m1: 200000, release_month: "2027-03" },
          { m1: 200000, release_month: "2027-03" }
        ]},
        { name: "Hamdi", tier: "X-Small", track_count: 10, m1: 100000 },
        { name: "DJ Gigola", tier: "X-Small", track_count: 12, m1: 83334 },
        { name: "Brutalismus 3000", tier: "Small", track_count: 12, m1: 227273 },
        { name: "Southstar", tier: "Small", track_count: 12, m1: 227273 },
        { name: "MCR-T", tier: "Small", track_count: 10, m1: 272727 }
      ]},
      "3": { artists: [
        { name: "Large Artist 1", tier: "Large", track_count: 10, m1: 1454545 },
        { name: "Medium Artist 1", tier: "Medium", track_count: 12, m1: 454545 },
        { name: "Medium Artist 2", tier: "Medium", track_count: 12, m1: 454545 },
        { name: "Medium Artist 3", tier: "Medium", track_count: 12, m1: 454545 },
        { name: "Small Artist 1", tier: "Small", track_count: 12, m1: 227273 },
        { name: "Small Artist 2", tier: "Small", track_count: 12, m1: 227273 },
        { name: "Small Artist 3", tier: "Small", track_count: 12, m1: 227273 },
        { name: "Small Artist 4", tier: "Small", track_count: 12, m1: 227273 },
        { name: "X-Small Artist 1", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 2", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 3", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 4", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 5", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 6", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 7", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 8", tier: "X-Small", track_count: 10, m1: 90909 }
      ]},
      "4": { artists: [
        { name: "Large Artist 1", tier: "Large", track_count: 10, m1: 1454545 },
        { name: "Medium Artist 1", tier: "Medium", track_count: 12, m1: 467532 },
        { name: "Medium Artist 2", tier: "Medium", track_count: 12, m1: 467532 },
        { name: "Medium Artist 3", tier: "Medium", track_count: 11, m1: 467532 },
        { name: "Medium Artist 4", tier: "Medium", track_count: 12, m1: 467532 },
        { name: "Small Artist 1", tier: "Small", track_count: 12, m1: 227273 },
        { name: "Small Artist 2", tier: "Small", track_count: 12, m1: 227273 },
        { name: "Small Artist 3", tier: "Small", track_count: 12, m1: 227273 },
        { name: "Small Artist 4", tier: "Small", track_count: 12, m1: 227273 },
        { name: "X-Small Artist 1", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 2", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 3", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 4", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 5", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 6", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 7", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 8", tier: "X-Small", track_count: 10, m1: 90909 }
      ]},
      "5": { artists: [
        { name: "Large Artist 1", tier: "Large", track_count: 10, m1: 1454545 },
        { name: "Large Artist 2", tier: "Large", track_count: 10, m1: 1454545 },
        { name: "Medium Artist 1", tier: "Medium", track_count: 13, m1: 436364 },
        { name: "Medium Artist 2", tier: "Medium", track_count: 13, m1: 436364 },
        { name: "Medium Artist 3", tier: "Medium", track_count: 12, m1: 436364 },
        { name: "Medium Artist 4", tier: "Medium", track_count: 12, m1: 436364 },
        { name: "Small Artist 1", tier: "Small", track_count: 13, m1: 218182 },
        { name: "Small Artist 2", tier: "Small", track_count: 13, m1: 218182 },
        { name: "Small Artist 3", tier: "Small", track_count: 12, m1: 218182 },
        { name: "Small Artist 4", tier: "Small", track_count: 12, m1: 218182 },
        { name: "X-Small Artist 1", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 2", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 3", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 4", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 5", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 6", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 7", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 8", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 9", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 10", tier: "X-Small", track_count: 10, m1: 90909 }
      ]},
      "6": { artists: [
        { name: "Large Artist 1", tier: "Large", track_count: 10, m1: 1454545 },
        { name: "Large Artist 2", tier: "Large", track_count: 10, m1: 1454545 },
        { name: "Medium Artist 1", tier: "Medium", track_count: 13, m1: 436364 },
        { name: "Medium Artist 2", tier: "Medium", track_count: 13, m1: 436364 },
        { name: "Medium Artist 3", tier: "Medium", track_count: 12, m1: 436364 },
        { name: "Medium Artist 4", tier: "Medium", track_count: 12, m1: 436364 },
        { name: "Small Artist 1", tier: "Small", track_count: 13, m1: 218182 },
        { name: "Small Artist 2", tier: "Small", track_count: 13, m1: 218182 },
        { name: "Small Artist 3", tier: "Small", track_count: 12, m1: 218182 },
        { name: "Small Artist 4", tier: "Small", track_count: 12, m1: 218182 },
        { name: "X-Small Artist 1", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 2", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 3", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 4", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 5", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 6", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 7", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 8", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 9", tier: "X-Small", track_count: 10, m1: 90909 },
        { name: "X-Small Artist 10", tier: "X-Small", track_count: 10, m1: 90909 }
      ]}
    }
  };

  // =========================================================================
  // Helpers
  // =========================================================================

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function fmtNum(n) {
    return MC3Chart.fmtNum(n);
  }

  function fmtAbbrev(n) {
    return MC3Chart.fmtAbbrev(n);
  }

  /** Count tracks for an artist entry. */
  function artistTrackCount(artist) {
    if (artist.tracks && artist.tracks.length > 0) {
      return artist.tracks.length;
    }
    return artist.track_count || 0;
  }

  /** Get the representative M1 for an artist (first track m1 or the flat m1). */
  function artistM1(artist) {
    if (artist.tracks && artist.tracks.length > 0) {
      return artist.tracks[0].m1;
    }
    return artist.m1 || 0;
  }

  function getYearData() {
    var key = String(state.activeYear);
    if (!state.projection.years[key]) {
      state.projection.years[key] = { artists: [] };
    }
    return state.projection.years[key];
  }

  /** Get sorted year keys as integers. */
  function yearKeys() {
    return Object.keys(state.projection.years).map(Number).sort(function (a, b) { return a - b; });
  }

  // =========================================================================
  // Persistence
  // =========================================================================

  var STORAGE_KEY = 'mc3_projection';

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.projection));
    } catch (e) {
      // localStorage full or unavailable
    }
  }

  function loadFromStorage() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      // corrupt data
    }
    return null;
  }

  // =========================================================================
  // Recompute
  // =========================================================================

  function recompute() {
    state.result = MC3Engine.computeAll(state.projection);
    MC3Chart.render(state.result);
    save();
  }

  // =========================================================================
  // Render: Config sidebar
  // =========================================================================

  function renderConfig() {
    var c = state.projection.config;
    dom.configMultiplier.value = c.multiplier;
    dom.configDecayY2.value = c.decay_y2;
    dom.configDecayAnnual.value = c.decay_annual;
    dom.configLifecycle.value = c.lifecycle_years;
  }

  function renderLFE() {
    var lfe = state.projection.config.lfe;
    dom.lfeEnabled.checked = lfe.enabled;
    dom.lfeMasters.value = lfe.masters;
    dom.lfeY1Total.value = lfe.y1_total;
    dom.lfeDecay.value = lfe.decay;
    // Format "YYYY-MM" for the month input
    var m = lfe.start_month < 10 ? '0' + lfe.start_month : String(lfe.start_month);
    dom.lfeStart.value = lfe.start_year + '-' + m;
  }

  // =========================================================================
  // Render: Tiers
  // =========================================================================

  function renderTiers() {
    var tiers = state.projection.config.tiers;
    var html = '';
    for (var i = 0; i < tiers.length; i++) {
      var t = tiers[i];
      html += '<div class="tier-card" data-tier-index="' + i + '">';
      html += '<div class="tier-card-header">';
      html += '<input class="tier-card-name tier-name" value="' + escAttr(t.name) + '">';
      html += '<button class="btn btn-icon btn-danger-icon tier-delete">&times;</button>';
      html += '</div>';
      html += '<div class="tier-card-fields">';
      html += '<div class="tier-card-field"><label>M1 Min</label><input class="tier-m1-min form-input" type="number" value="' + t.m1_min + '"></div>';
      html += '<div class="tier-card-field"><label>Default M1</label><input class="tier-default-m1 form-input" type="number" value="' + t.default_m1 + '"></div>';
      html += '<div class="tier-card-field"><label>Tracks</label><input class="tier-default-tracks form-input" type="number" value="' + t.default_tracks + '"></div>';
      html += '</div></div>';
    }
    dom.tiersContainer.innerHTML = html;
  }

  function escAttr(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // =========================================================================
  // Render: Year Tabs
  // =========================================================================

  function renderYearTabs() {
    var keys = yearKeys();
    // Remove existing tabs (but keep the add button)
    var tabs = dom.yearTabs.querySelectorAll('.year-tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].remove();
    }
    // Insert tabs before the add button
    for (var i = 0; i < keys.length; i++) {
      var btn = document.createElement('button');
      btn.className = 'year-tab' + (keys[i] === state.activeYear ? ' active' : '');
      btn.setAttribute('data-year', keys[i]);

      var label = document.createElement('span');
      label.textContent = 'Y' + keys[i];
      btn.appendChild(label);

      // Delete button (×) — shown on hover via CSS
      var del = document.createElement('span');
      del.className = 'year-tab-delete';
      del.textContent = '\u00d7';
      del.setAttribute('data-delete-year', keys[i]);
      btn.appendChild(del);

      dom.yearTabs.insertBefore(btn, dom.addYearBtn);
    }
  }

  // =========================================================================
  // Render: Roster
  // =========================================================================

  function renderRoster() {
    var yearData = getYearData();
    var artists = yearData.artists || [];
    var tiers = state.projection.config.tiers;

    // Count total tracks
    var totalTracks = 0;
    for (var i = 0; i < artists.length; i++) {
      totalTracks += artistTrackCount(artists[i]);
    }
    dom.rosterLabel.textContent = 'Y' + state.activeYear + ' Roster \u00B7 ' + totalTracks + ' tracks';

    // Group artists by tier
    var tierOrder = tiers.map(function (t) { return t.name; });
    var groups = {};
    for (var i = 0; i < tierOrder.length; i++) {
      groups[tierOrder[i]] = [];
    }
    // Add an "Other" bucket for tiers not in config
    var otherKey = '__other__';
    groups[otherKey] = [];

    for (var i = 0; i < artists.length; i++) {
      var a = artists[i];
      var bucket = groups[a.tier] !== undefined ? a.tier : otherKey;
      groups[bucket].push({ artist: a, index: i });
    }

    var mult = state.projection.config.multiplier;

    function buildArtistRow(a, idx) {
      var tc = artistTrackCount(a);
      var m1 = artistM1(a);
      var totalPerTrack = m1 * mult;
      var totalAll = totalPerTrack * tc;
      var r = '';
      r += '<div class="artist-row" data-artist-index="' + idx + '">';
      r += '<input class="artist-name" type="text" value="' + escAttr(a.name) + '">';
      r += '<input class="artist-tracks" type="number" min="1" value="' + tc + '">';
      r += '<input class="artist-total" type="text" value="' + fmtNum(totalAll) + '" title="Y1 total across all tracks">';
      r += '<input class="artist-m1" type="text" value="' + fmtNum(m1) + '" title="M1 streams per track">';
      r += '<button class="btn btn-icon btn-danger-icon artist-delete">&times;</button>';
      r += '</div>';
      return r;
    }

    // Column header
    var html = '';
    if (artists.length > 0) {
      html += '<div class="artist-row artist-row-header">';
      html += '<span class="artist-col-label" style="flex:1;">Name</span>';
      html += '<span class="artist-col-label" style="width:64px;text-align:center;">Tracks</span>';
      html += '<span class="artist-col-label" style="width:120px;text-align:right;">Y1 Total</span>';
      html += '<span class="artist-col-label" style="width:120px;text-align:right;">M1</span>';
      html += '<span style="width:32px;"></span>';
      html += '</div>';
    }

    for (var ti = 0; ti < tierOrder.length; ti++) {
      var tierName = tierOrder[ti];
      var items = groups[tierName];
      if (items.length === 0) continue;

      var groupTracks = 0;
      for (var j = 0; j < items.length; j++) {
        groupTracks += artistTrackCount(items[j].artist);
      }

      html += '<div class="tier-group" data-tier="' + escAttr(tierName) + '">';
      html += '<div class="tier-group-header">';
      html += '<span class="tier-group-toggle">&#9662;</span>';
      html += '<span>' + escAttr(tierName) + '</span>';
      html += '<span class="tier-group-meta">' + items.length + ' artist' + (items.length !== 1 ? 's' : '') + ' &middot; ' + groupTracks + ' tracks</span>';
      html += '</div>';
      html += '<div class="tier-group-body">';

      for (var j = 0; j < items.length; j++) {
        html += buildArtistRow(items[j].artist, items[j].index);
      }

      html += '</div></div>';
    }

    // Other bucket
    if (groups[otherKey].length > 0) {
      var items = groups[otherKey];
      var groupTracks = 0;
      for (var j = 0; j < items.length; j++) {
        groupTracks += artistTrackCount(items[j].artist);
      }
      html += '<div class="tier-group" data-tier="other">';
      html += '<div class="tier-group-header">';
      html += '<span class="tier-group-toggle">&#9662;</span>';
      html += '<span>Other</span>';
      html += '<span class="tier-group-meta">' + items.length + ' artist' + (items.length !== 1 ? 's' : '') + ' &middot; ' + groupTracks + ' tracks</span>';
      html += '</div>';
      html += '<div class="tier-group-body">';
      for (var j = 0; j < items.length; j++) {
        html += buildArtistRow(items[j].artist, items[j].index);
      }
      html += '</div></div>';
    }

    if (artists.length === 0) {
      html = '<div style="color:var(--text-secondary);font-size:13px;padding:16px 0;text-align:center;">No artists yet. Click "+ Add Artist" to begin.</div>';
    }

    dom.rosterContainer.innerHTML = html;
  }

  // =========================================================================
  // Render: Add Artist form tier dropdown
  // =========================================================================

  function populateAddTierDropdown() {
    var tiers = state.projection.config.tiers;
    var html = '';
    for (var i = 0; i < tiers.length; i++) {
      html += '<option value="' + escAttr(tiers[i].name) + '">' + escAttr(tiers[i].name) + '</option>';
    }
    dom.addArtistTier.innerHTML = html;
    // Pre-fill from first tier
    if (tiers.length > 0) {
      prefillFromTier(tiers[0]);
    }
  }

  function prefillFromTier(tier) {
    // Count existing artists of this tier to generate name
    var yearData = getYearData();
    var count = 0;
    for (var i = 0; i < yearData.artists.length; i++) {
      if (yearData.artists[i].tier === tier.name) count++;
    }
    var mult = state.projection.config.multiplier;
    var totalPerTrack = tier.default_m1 * mult;
    var totalAll = totalPerTrack * tier.default_tracks;
    dom.addArtistName.value = tier.name + ' Artist ' + (count + 1);
    dom.addArtistTracks.value = tier.default_tracks;
    dom.addArtistTotal.value = fmtNum(totalAll);
    dom.addArtistM1.value = fmtNum(tier.default_m1);
  }

  // =========================================================================
  // Render all
  // =========================================================================

  function renderAll() {
    dom.projectionName.textContent = state.projection.name || 'Untitled';
    renderConfig();
    renderLFE();
    renderTiers();
    renderYearTabs();
    renderRoster();
    populateAddTierDropdown();
    recompute();
  }

  // =========================================================================
  // Event handlers: Config
  // =========================================================================

  function bindConfigEvents() {
    dom.configMultiplier.addEventListener('input', function () {
      state.projection.config.multiplier = parseFloat(this.value) || 0;
      recompute();
    });
    dom.configDecayY2.addEventListener('input', function () {
      state.projection.config.decay_y2 = parseFloat(this.value) || 0;
      recompute();
    });
    dom.configDecayAnnual.addEventListener('input', function () {
      state.projection.config.decay_annual = parseFloat(this.value) || 0;
      recompute();
    });
    dom.configLifecycle.addEventListener('input', function () {
      state.projection.config.lifecycle_years = parseInt(this.value, 10) || 1;
      recompute();
    });
  }

  // =========================================================================
  // Event handlers: LFE
  // =========================================================================

  function bindLFEEvents() {
    dom.lfeEnabled.addEventListener('change', function () {
      state.projection.config.lfe.enabled = this.checked;
      recompute();
    });
    dom.lfeMasters.addEventListener('input', function () {
      state.projection.config.lfe.masters = parseInt(this.value, 10) || 0;
      recompute();
    });
    dom.lfeY1Total.addEventListener('input', function () {
      state.projection.config.lfe.y1_total = parseInt(this.value, 10) || 0;
      recompute();
    });
    dom.lfeDecay.addEventListener('input', function () {
      state.projection.config.lfe.decay = parseFloat(this.value) || 0;
      recompute();
    });
    dom.lfeStart.addEventListener('input', function () {
      var parts = this.value.split('-');
      if (parts.length === 2) {
        state.projection.config.lfe.start_year = parseInt(parts[0], 10);
        state.projection.config.lfe.start_month = parseInt(parts[1], 10);
        recompute();
      }
    });
  }

  // =========================================================================
  // Event handlers: Tiers
  // =========================================================================

  function bindTierEvents() {
    dom.tiersContainer.addEventListener('input', function (e) {
      var card = e.target.closest('.tier-card');
      if (!card) return;
      var idx = parseInt(card.getAttribute('data-tier-index'), 10);
      var tier = state.projection.config.tiers[idx];
      if (!tier) return;

      if (e.target.classList.contains('tier-name')) {
        tier.name = e.target.value;
        renderRoster();
        populateAddTierDropdown();
      } else if (e.target.classList.contains('tier-m1-min')) {
        tier.m1_min = parseInt(e.target.value, 10) || 0;
      } else if (e.target.classList.contains('tier-default-m1')) {
        tier.default_m1 = parseInt(e.target.value, 10) || 0;
      } else if (e.target.classList.contains('tier-default-tracks')) {
        tier.default_tracks = parseInt(e.target.value, 10) || 1;
      }
      recompute();
    });

    dom.tiersContainer.addEventListener('click', function (e) {
      if (!e.target.classList.contains('tier-delete')) return;
      var card = e.target.closest('.tier-card');
      if (!card) return;
      var idx = parseInt(card.getAttribute('data-tier-index'), 10);
      state.projection.config.tiers.splice(idx, 1);
      renderTiers();
      renderRoster();
      populateAddTierDropdown();
      recompute();
    });

    dom.addTierBtn.addEventListener('click', function () {
      state.projection.config.tiers.push({
        name: 'New Tier',
        m1_min: 0,
        default_m1: 50000,
        default_tracks: 10
      });
      renderTiers();
      populateAddTierDropdown();
      recompute();
    });
  }

  // =========================================================================
  // Event handlers: Year Tabs
  // =========================================================================

  function bindYearTabEvents() {
    dom.yearTabs.addEventListener('click', function (e) {
      // Delete year button
      var delBtn = e.target.closest('.year-tab-delete');
      if (delBtn) {
        e.stopPropagation();
        var yr = parseInt(delBtn.getAttribute('data-delete-year'), 10);
        var yearData = state.projection.years[String(yr)];
        var artistCount = yearData && yearData.artists ? yearData.artists.length : 0;
        var msg = 'Delete Y' + yr + '?';
        if (artistCount > 0) {
          msg = 'Delete Y' + yr + '? This will remove ' + artistCount + ' artist' + (artistCount > 1 ? 's' : '') + ' and all their data.';
        }
        if (!confirm(msg)) return;
        delete state.projection.years[String(yr)];
        // Switch to nearest remaining year
        var keys = yearKeys();
        if (keys.length > 0) {
          state.activeYear = keys[Math.min(keys.indexOf(yr) || 0, keys.length - 1)] || keys[0];
        }
        renderYearTabs();
        renderRoster();
        recompute();
        return;
      }

      var tab = e.target.closest('.year-tab');
      if (tab) {
        var yr = parseInt(tab.getAttribute('data-year'), 10);
        state.activeYear = yr;
        renderYearTabs();
        renderRoster();
        populateAddTierDropdown();
        hideAddForm();
        return;
      }
    });

    dom.addYearBtn.addEventListener('click', function () {
      var keys = yearKeys();
      var next = keys.length > 0 ? keys[keys.length - 1] + 1 : 1;
      state.projection.years[String(next)] = { artists: [] };
      state.activeYear = next;
      renderYearTabs();
      renderRoster();
      populateAddTierDropdown();
      recompute();
    });
  }

  // =========================================================================
  // Event handlers: Roster
  // =========================================================================

  function bindRosterEvents() {
    // Delegated events on roster container
    dom.rosterContainer.addEventListener('input', function (e) {
      var row = e.target.closest('.artist-row');
      if (!row) return;
      var idx = parseInt(row.getAttribute('data-artist-index'), 10);
      var yearData = getYearData();
      var artist = yearData.artists[idx];
      if (!artist) return;

      if (e.target.classList.contains('artist-name')) {
        artist.name = e.target.value;
        recompute();
      } else if (e.target.classList.contains('artist-tracks')) {
        var newCount = parseInt(e.target.value, 10) || 1;
        updateArtistTrackCount(artist, newCount);
        recompute();
        // Don't re-render roster to preserve focus, but update label
        updateRosterLabel();
      } else if (e.target.classList.contains('artist-total')) {
        // Total edited → compute M1 = Total / (multiplier × tracks)
        var raw = e.target.value.replace(/,/g, '');
        var newTotal = parseFloat(raw) || 0;
        var mult = state.projection.config.multiplier;
        var tc = artistTrackCount(artist);
        var newM1 = Math.round(newTotal / (mult * tc));
        updateArtistM1(artist, newM1);
        // Update M1 display in same row
        var row = e.target.closest('.artist-row');
        var m1Input = row.querySelector('.artist-m1');
        if (m1Input) m1Input.value = fmtNum(newM1);
        recompute();
      } else if (e.target.classList.contains('artist-m1')) {
        var raw = e.target.value.replace(/,/g, '');
        var newM1 = parseInt(raw, 10) || 0;
        updateArtistM1(artist, newM1);
        // Update Total display in same row
        var mult = state.projection.config.multiplier;
        var tc = artistTrackCount(artist);
        var row = e.target.closest('.artist-row');
        var totalInput = row.querySelector('.artist-total');
        if (totalInput) totalInput.value = fmtNum(newM1 * mult * tc);
        recompute();
      }
    });

    // Format M1 and Total on blur
    dom.rosterContainer.addEventListener('blur', function (e) {
      if (e.target.classList.contains('artist-m1') || e.target.classList.contains('artist-total')) {
        var raw = e.target.value.replace(/,/g, '');
        var val = parseInt(raw, 10) || 0;
        e.target.value = fmtNum(val);
      }
    }, true);

    // Select all on focus for M1 and Total
    dom.rosterContainer.addEventListener('focus', function (e) {
      if (e.target.classList.contains('artist-m1') || e.target.classList.contains('artist-total')) {
        var raw = e.target.value.replace(/,/g, '');
        e.target.value = raw;
        setTimeout(function () { e.target.select(); }, 0);
      }
    }, true);

    // Delete artist
    dom.rosterContainer.addEventListener('click', function (e) {
      if (!e.target.classList.contains('artist-delete')) return;
      var row = e.target.closest('.artist-row');
      if (!row) return;
      var idx = parseInt(row.getAttribute('data-artist-index'), 10);
      var yearData = getYearData();
      var artist = yearData.artists[idx];
      var name = artist ? artist.name : 'this artist';
      if (!confirm('Remove "' + name + '" from Y' + state.activeYear + '?')) return;
      yearData.artists.splice(idx, 1);
      renderRoster();
      recompute();
    });

    // Tier group toggle (collapse/expand)
    dom.rosterContainer.addEventListener('click', function (e) {
      var header = e.target.closest('.tier-group-header');
      if (!header) return;
      var group = header.closest('.tier-group');
      if (group) {
        group.classList.toggle('collapsed');
      }
    });
  }

  /** Update track count for an artist. For template artists, just set track_count.
   *  For detailed artists, add/remove tracks from the end. */
  function updateArtistTrackCount(artist, newCount) {
    if (artist.tracks && artist.tracks.length > 0) {
      // Detailed: adjust array length
      while (artist.tracks.length < newCount) {
        // Clone last track as template for new ones
        var last = artist.tracks[artist.tracks.length - 1];
        artist.tracks.push({ m1: last.m1, release_month: last.release_month });
      }
      while (artist.tracks.length > newCount && artist.tracks.length > 1) {
        artist.tracks.pop();
      }
    } else {
      artist.track_count = newCount;
    }
  }

  /** Update M1 for an artist. For template, set artist.m1.
   *  For detailed, update all tracks to the new value. */
  function updateArtistM1(artist, newM1) {
    if (artist.tracks && artist.tracks.length > 0) {
      for (var i = 0; i < artist.tracks.length; i++) {
        artist.tracks[i].m1 = newM1;
      }
    } else {
      artist.m1 = newM1;
    }
  }

  function updateRosterLabel() {
    var yearData = getYearData();
    var totalTracks = 0;
    for (var i = 0; i < yearData.artists.length; i++) {
      totalTracks += artistTrackCount(yearData.artists[i]);
    }
    dom.rosterLabel.textContent = 'Y' + state.activeYear + ' Roster \u00B7 ' + totalTracks + ' tracks';
  }

  // =========================================================================
  // Event handlers: Add Artist
  // =========================================================================

  function bindAddArtistEvents() {
    dom.addArtistBtn.addEventListener('click', function () {
      showAddForm();
    });

    dom.addArtistCancel.addEventListener('click', function () {
      hideAddForm();
    });

    dom.addArtistTier.addEventListener('change', function () {
      var tierName = this.value;
      var tiers = state.projection.config.tiers;
      for (var i = 0; i < tiers.length; i++) {
        if (tiers[i].name === tierName) {
          prefillFromTier(tiers[i]);
          break;
        }
      }
    });

    // Bidirectional Total ↔ M1 on add form
    dom.addArtistTotal.addEventListener('input', function () {
      var raw = this.value.replace(/,/g, '');
      var total = parseFloat(raw) || 0;
      var mult = state.projection.config.multiplier;
      var tc = parseInt(dom.addArtistTracks.value, 10) || 1;
      var m1 = Math.round(total / (mult * tc));
      dom.addArtistM1.value = fmtNum(m1);
    });
    dom.addArtistM1.addEventListener('input', function () {
      var raw = this.value.replace(/,/g, '');
      var m1 = parseFloat(raw) || 0;
      var mult = state.projection.config.multiplier;
      var tc = parseInt(dom.addArtistTracks.value, 10) || 1;
      dom.addArtistTotal.value = fmtNum(Math.round(m1 * mult * tc));
    });
    dom.addArtistTracks.addEventListener('input', function () {
      // Recalc total from M1 when track count changes
      var raw = dom.addArtistM1.value.replace(/,/g, '');
      var m1 = parseFloat(raw) || 0;
      var mult = state.projection.config.multiplier;
      var tc = parseInt(this.value, 10) || 1;
      dom.addArtistTotal.value = fmtNum(Math.round(m1 * mult * tc));
    });

    dom.addArtistConfirm.addEventListener('click', function () {
      var tierName = dom.addArtistTier.value;
      var name = dom.addArtistName.value.trim();
      var trackCount = parseInt(dom.addArtistTracks.value, 10) || 1;
      var m1 = parseInt(dom.addArtistM1.value.replace(/,/g, ''), 10) || 0;

      if (!name) {
        dom.addArtistName.focus();
        return;
      }

      var yearData = getYearData();
      yearData.artists.push({
        name: name,
        tier: tierName,
        track_count: trackCount,
        m1: m1
      });

      hideAddForm();
      renderRoster();
      populateAddTierDropdown();
      recompute();
    });
  }

  function showAddForm() {
    dom.addArtistForm.classList.add('open');
    populateAddTierDropdown();
    dom.addArtistName.focus();
  }

  function hideAddForm() {
    dom.addArtistForm.classList.remove('open');
  }

  // =========================================================================
  // Event handlers: Projection Name
  // =========================================================================

  function bindNameEvents() {
    dom.projectionName.addEventListener('blur', function () {
      var newName = this.textContent.trim();
      if (newName) {
        state.projection.name = newName;
        save();
      } else {
        this.textContent = state.projection.name || 'Untitled';
      }
    });
    dom.projectionName.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.blur();
      }
    });
  }

  // =========================================================================
  // Event handlers: Header actions
  // =========================================================================

  function bindHeaderEvents() {
    // Sidebar toggle
    var toggleBtn = document.getElementById('btn-toggle-sidebar');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        document.querySelector('.layout').classList.toggle('sidebar-collapsed');
      });
    }

    // New
    dom.btnNew.addEventListener('click', function () {
      state.projection = deepClone(DEFAULT_PROJECTION);
      state.activeYear = 1;
      renderAll();
    });

    // Load dropdown toggle
    dom.btnLoad.addEventListener('click', function (e) {
      e.stopPropagation();
      closeAllDropdowns();
      populateLoadDropdown();
      dom.loadDropdown.classList.toggle('open');
    });

    // Export dropdown toggle
    dom.btnExport.addEventListener('click', function (e) {
      e.stopPropagation();
      closeAllDropdowns();
      dom.exportDropdown.classList.toggle('open');
    });

    // Export actions
    dom.exportDropdown.addEventListener('click', function (e) {
      var item = e.target.closest('[data-export]');
      if (!item) return;
      var action = item.getAttribute('data-export');
      closeAllDropdowns();
      if (action === 'html') {
        MC3Export.exportHTML(state.projection);
      } else if (action === 'xlsx') {
        MC3Export.exportXLSX(state.projection);
      } else if (action === 'json') {
        MC3Export.exportJSON(state.projection);
      }
    });

    // Close dropdowns on outside click
    document.addEventListener('click', function () {
      closeAllDropdowns();
    });

    // Stop propagation inside dropdowns
    dom.loadDropdown.addEventListener('click', function (e) { e.stopPropagation(); });
    dom.exportDropdown.addEventListener('click', function (e) { e.stopPropagation(); });
  }

  function closeAllDropdowns() {
    dom.loadDropdown.classList.remove('open');
    dom.exportDropdown.classList.remove('open');
  }

  function populateLoadDropdown() {
    var html = '';
    // Current saved projection
    var saved = loadFromStorage();
    if (saved && saved.name) {
      html += '<button class="dropdown-item" data-load="current">' + escAttr(saved.name) + '</button>';
    }
    html += '<div class="dropdown-divider"></div>';
    html += '<button class="dropdown-item" data-load="import">Import JSON...</button>';
    html += '<button class="dropdown-item" data-load="default">Load Default</button>';
    dom.loadDropdown.innerHTML = html;

    // Bind load actions
    dom.loadDropdown.addEventListener('click', function handler(e) {
      var item = e.target.closest('[data-load]');
      if (!item) return;
      var action = item.getAttribute('data-load');
      closeAllDropdowns();
      dom.loadDropdown.removeEventListener('click', handler);

      if (action === 'current') {
        var data = loadFromStorage();
        if (data) {
          state.projection = data;
          state.activeYear = 1;
          renderAll();
        }
      } else if (action === 'import') {
        MC3Export.importJSON(function (err, data) {
          if (err) {
            alert('Failed to parse JSON: ' + err.message);
            return;
          }
          if (data && data.config && data.years) {
            state.projection = data;
            state.activeYear = 1;
            renderAll();
          } else {
            alert('Invalid projection format.');
          }
        });
      } else if (action === 'default') {
        state.projection = deepClone(DEFAULT_PROJECTION);
        state.activeYear = 1;
        renderAll();
      }
    });
  }

  // =========================================================================
  // Init
  // =========================================================================

  function init() {
    cacheDom();

    // Load or default
    var saved = loadFromStorage();
    if (saved && saved.config && saved.years) {
      state.projection = saved;
    } else {
      state.projection = deepClone(DEFAULT_PROJECTION);
    }

    // Ensure activeYear is valid
    var keys = yearKeys();
    if (keys.length > 0) {
      state.activeYear = keys[0];
    }

    // Bind events
    bindConfigEvents();
    bindLFEEvents();
    bindTierEvents();
    bindYearTabEvents();
    bindRosterEvents();
    bindAddArtistEvents();
    bindNameEvents();
    bindHeaderEvents();

    // Render everything
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
