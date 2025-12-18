/**
 * Chinese Ethnic Minorities Digital Archive
 * Main JavaScript File (Static Version)
 *
 * This file handles:
 * - Data loading from JSON files
 * - Search functionality
 * - Dynamic content rendering
 * - Modal dialogs
 * - Interactive features
 */

const DATA_URL = './data/ethnic_groups.json';

let allEthnicGroups = [];
let allCulturalItems = [];

const CATEGORY_NAMES = {
  craft: 'Craft',
  mythology: 'Mythology',
  festival: 'Festival',
  ritual: 'Ritual',
  clothing: 'Clothing',
  history: 'History',
  literature: 'Literature',
  heritage_story: 'Heritage Story'
};

document.addEventListener('DOMContentLoaded', async function () {
  await loadAllData();

  if (document.getElementById('statEthnicGroups')) renderStatistics();
  if (document.getElementById('ethnicList')) renderEthnicCards();
  if (document.getElementById('comparisonBody')) renderComparison();
  if (document.getElementById('populationChart')) renderCharts();

  setupSearchListeners();
  setupSmoothScroll();

  console.log('✅ Digital Archive Platform Loaded');
  console.log(`📊 Loaded ${allEthnicGroups.length} groups with ${allCulturalItems.length} cultural items`);
});

async function loadAllData() {
  try {
    const res = await fetch(DATA_URL);
    const groups = await res.json();

    allEthnicGroups = Array.isArray(groups) ? groups : [];

    allCulturalItems = allEthnicGroups.flatMap(group =>
      (group.cultural_items || []).map(item => ({
        ...item,
        ethnic_id: item.ethnic_id || group.id,
        ethnic_group: item.ethnic_group || group.name
      }))
    );
  } catch (error) {
    console.error('Failed to load local data:', error);
    const results = document.getElementById('searchResults');
    if (results) {
      results.innerHTML = `<div class="p-3 text-center text-muted">
        Data failed to load. Make sure you are opening the site via a local server (http://), not file://
      </div>`;
      results.style.display = 'block';
    }
  }
}

function setupSearchListeners() {
  const searchInput = document.getElementById('searchInput');
  if (!searchInput) return;

  searchInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') performSearch();
  });

  searchInput.addEventListener('input', function (e) {
    if (e.target.value === '') {
      const results = document.getElementById('searchResults');
      if (results) results.style.display = 'none';
    }
  });
}

function performSearch() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  if (!query) return;

  const results = [];

  for (const group of allEthnicGroups) {
    const hay = JSON.stringify(group).toLowerCase();
    if (hay.includes(query)) {
      results.push({
        type: 'ethnic_group',
        data: group,
        highlight: `Match found in ${group.name}`
      });
    }
  }

  for (const item of allCulturalItems) {
    const hay = JSON.stringify(item).toLowerCase();
    if (hay.includes(query)) {
      results.push({
        type: 'cultural_item',
        data: item,
        highlight: `Match found in ${item.name} (${item.ethnic_group || ''})`
      });
    }
  }

  if (results.length > 0) {
    displaySearchResults(results.slice(0, 50));
  } else {
    const el = document.getElementById('searchResults');
    if (el) {
      el.innerHTML = `<div class="p-3 text-center text-muted">No results found</div>`;
      el.style.display = 'block';
    }
  }
}

function displaySearchResults(results) {
  const html = results.map(result => {
    if (result.type === 'cultural_item') {
      const item = result.data;
      const displayName = item.name_en ? `${item.name} (${item.name_en})` : item.name;

      return `
        <div class="search-result-item" onclick='showItemDetail(${JSON.stringify(item).replace(/'/g, "&apos;")})'>
          <span class="category-badge cat-${item.category}">${CATEGORY_NAMES[item.category] || item.category}</span>
          <strong>${displayName}</strong>
          <small class="text-muted">(${item.ethnic_group || ''})</small>
          <p class="mb-0 mt-1 text-muted small">${item.description || ''}</p>
        </div>
      `;
    } else if (result.type === 'ethnic_group') {
      const group = result.data;
      const pop10k = group.population_china ? (group.population_china / 10000).toFixed(1) : '—';
      return `
        <div class="search-result-item" onclick="viewEthnicDetail('${group.id}')">
          <strong>${group.name}</strong> <small class="text-muted">${group.name_en || ''}</small>
          <p class="mb-0 mt-1 text-muted small">Population (China): ${pop10k} ×10k</p>
        </div>
      `;
    }
    return '';
  }).join('');

  const el = document.getElementById('searchResults');
  if (el) {
    el.innerHTML = html;
    el.style.display = 'block';
  }
}

function renderStatistics() {
  const totalGroups = allEthnicGroups.length;
  const totalPopulation = allEthnicGroups.reduce((sum, g) => sum + (g.population_china || 0), 0);
  const totalItems = allCulturalItems.length;
  const categories = new Set(allCulturalItems.map(item => item.category)).size;

  document.getElementById('statEthnicGroups').textContent = totalGroups;
  document.getElementById('statPopulation').textContent = (totalPopulation / 10000).toFixed(0); // ×10k
  document.getElementById('statCulturalItems').textContent = totalItems;
  document.getElementById('statCategories').textContent = categories;

  const heroEthnicCount = document.getElementById('heroEthnicCount');
  const heroCulturalCount = document.getElementById('heroCulturalCount');
  if (heroEthnicCount) heroEthnicCount.textContent = totalGroups;
  if (heroCulturalCount) heroCulturalCount.textContent = totalItems;
}

function renderEthnicCards() {
  const html = allEthnicGroups.map(group => {
    const items = allCulturalItems.filter(item =>
      item.ethnic_id === group.id || item.ethnic_group === group.name
    );

    const pop10k = group.population_china ? (group.population_china / 10000).toFixed(1) : '—';
    const regions = Array.isArray(group.main_regions) ? group.main_regions : [];
    const regionText = regions.slice(0, 2).join(', ') + (regions.length > 2 ? '...' : '');

    return `
      <div class="col-md-6 col-lg-4 mb-4">
        <div class="ethnic-card" onclick="viewEthnicDetail('${group.id}')">
          <div class="ethnic-card-header">
            ${group.name}
            <small>${group.name_en || ''}</small>
          </div>

          <div class="ethnic-card-body">
            <p><i class="bi bi-people-fill"></i> <strong>Population (China):</strong> ${pop10k} ×10k</p>
            <p><i class="bi bi-collection"></i> <strong>Cultural Items:</strong> ${items.length}</p>
            <p><i class="bi bi-geo-alt"></i> <strong>Regions:</strong> ${regionText || '—'}</p>

            <button class="btn mt-auto" type="button"
              onclick="event.stopPropagation(); viewEthnicDetail('${group.id}')">
              <i class="bi bi-arrow-right-circle"></i> View Details
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const el = document.getElementById('ethnicList');
  if (el) el.innerHTML = html;
}

function renderComparison() {
  const rows = allEthnicGroups.map(group => {
    const items = allCulturalItems.filter(item =>
      item.ethnic_id === group.id || item.ethnic_group === group.name
    );

    const pop10k = group.population_china ? (group.population_china / 10000).toFixed(1) : '—';
    const rankText = (group.rank_in_china || group.rank_in_china === 0) ? `#${group.rank_in_china}` : '—';
    const regions = Array.isArray(group.main_regions) ? group.main_regions : [];
    const regionText = regions.slice(0, 3).join(', ') + (regions.length > 3 ? '...' : '');

    return `
      <tr style="cursor: pointer;" onclick="viewEthnicDetail('${group.id}')">
        <td><strong>${group.name}</strong> <small class="text-muted">${group.name_en || ''}</small></td>
        <td>${pop10k}</td>
        <td>${rankText}</td>
        <td><span class="badge bg-primary">${items.length}</span></td>
        <td>${regionText || '—'}</td>
      </tr>
    `;
  }).join('');

  const el = document.getElementById('comparisonBody');
  if (el) el.innerHTML = rows;
}

function renderCharts() {
  if (typeof echarts === 'undefined') return;

  const popChartEl = document.getElementById('populationChart');
  const itemsChartEl = document.getElementById('itemsChart');
  if (!popChartEl || !itemsChartEl) return;

  const popChart = echarts.init(popChartEl);
  const popData = allEthnicGroups.map(g => ({
    name: g.name,
    value: (g.population_china || 0) / 10000
  }));

  popChart.setOption({
    title: { text: 'Population Comparison (×10k)', left: 'center' },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '10%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', name: '×10k' },
    yAxis: { type: 'category', data: popData.map(d => d.name) },
    series: [{
      type: 'bar',
      data: popData.map(d => d.value),
      label: { show: true, position: 'right', formatter: '{c}×10k' },
      barWidth: '60%'
    }]
  });

  const itemsChart = echarts.init(itemsChartEl);
  const itemsData = allEthnicGroups.map(g => {
    const count = allCulturalItems.filter(item =>
      item.ethnic_id === g.id || item.ethnic_group === g.name
    ).length;
    return { name: g.name, value: count };
  });

  itemsChart.setOption({
    title: { text: 'Cultural Items Count', left: 'center' },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '10%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', name: 'Items' },
    yAxis: { type: 'category', data: itemsData.map(d => d.name) },
    series: [{
      type: 'bar',
      data: itemsData.map(d => d.value),
      label: { show: true, position: 'right', formatter: '{c}' },
      barWidth: '60%'
    }]
  });

  window.addEventListener('resize', function () {
    popChart.resize();
    itemsChart.resize();
  });
}

function viewEthnicDetail(ethnicId) {
  window.location.href = `ethnic_detail.html?id=${ethnicId}`;
}

function showItemDetail(item) {
  const modalEl = document.getElementById('itemDetailModal');
  if (!modalEl) return;

  const modal = new bootstrap.Modal(modalEl);

  const displayName = item.name_en ? `${item.name} (${item.name_en})` : item.name;

  document.getElementById('itemDetailTitle').innerHTML = `
    <span class="category-badge cat-${item.category}">${CATEGORY_NAMES[item.category] || item.category}</span>
    ${displayName}
    <small>(${item.ethnic_group || ''})</small>
  `;

  let bodyHtml = `
    <div class="mb-3">
      <h6><i class="bi bi-info-circle"></i> Basic Information</h6>
      ${item.name_en ? `<p><strong>English Name:</strong> ${item.name_en}</p>` : ''}
      ${item.description ? `<p><strong>Description:</strong> ${item.description}</p>` : ''}
    </div>
  `;

  if (item.category === 'mythology' && item.story) {
    bodyHtml += `
      <div class="mb-3">
        <h6><i class="bi bi-book"></i> Story</h6>
        ${item.story.protagonists ? `<p><strong>Protagonists:</strong> ${item.story.protagonists}</p>` : ''}
        ${item.story.plot ? `<p><strong>Plot:</strong> ${item.story.plot}</p>` : ''}
        ${item.story.moral ? `<p><strong>Moral:</strong> ${item.story.moral}</p>` : ''}
      </div>
    `;
  }

  if (item.category === 'festival' && (item.activities || item.festival_activities)) {
    const acts = item.activities || item.festival_activities || [];
    bodyHtml += `
      <div class="mb-3">
        <h6><i class="bi bi-calendar-event"></i> Festival Activities</h6>
        ${item.date ? `<p><strong>Date:</strong> ${item.date}</p>` : ''}
        ${item.duration_days ? `<p><strong>Duration:</strong> ${item.duration_days} days</p>` : ''}
        ${acts.length ? `<p><strong>Activities:</strong></p><ul>${acts.map(a => `<li>${a}</li>`).join('')}</ul>` : ''}
      </div>
    `;
  }

  if (item.patterns && item.patterns.length > 0) {
    bodyHtml += `
      <div class="mb-3">
        <h6><i class="bi bi-star"></i> Patterns</h6>
        <div class="pattern-grid">
          ${item.patterns.slice(0, 6).map(p => `
            <div class="pattern-item">
              <div style="font-size: 2rem;">${p.icon || '🎨'}</div>
              <small>${p.name || ''}</small>
            </div>
          `).join('')}
        </div>
        ${item.patterns.length > 6 ? `<small class="text-muted">${item.patterns.length - 6} more patterns...</small>` : ''}
      </div>
    `;
  }

  if (item.heritage_status) {
    const hs = item.heritage_status;
    bodyHtml += `
      <div class="mb-3">
        <h6><i class="bi bi-exclamation-triangle text-warning"></i> Heritage Status</h6>
        <div class="alert alert-warning">
          ${hs.risk_level ? `<p class="mb-1"><strong>Risk Level:</strong> ${hs.risk_level}${hs.risk_score ? ` (${hs.risk_score}/100)` : ''}</p>` : ''}
          ${hs.practitioners_past_number && hs.practitioners_current_number ? `<p class="mb-1"><strong>Practitioners:</strong> ${hs.practitioners_past_number} → ${hs.practitioners_current_number}${hs.decline_percent ? ` (↓${hs.decline_percent}%)` : ''}</p>` : ''}
        </div>
      </div>
    `;
  }

  bodyHtml += `
    <div class="mt-4">
      <details>
        <summary class="text-muted small" style="cursor: pointer;">View Complete Data Structure</summary>
        <pre class="mt-2 p-2 bg-light rounded small" style="max-height: 300px; overflow-y: auto;">${JSON.stringify(item, null, 2)}</pre>
      </details>
    </div>
  `;

  document.getElementById('itemDetailBody').innerHTML = bodyHtml;
  modal.show();

  const searchResults = document.getElementById('searchResults');
  if (searchResults) searchResults.style.display = 'none';
}

function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navbarHeight = document.querySelector('.navbar')?.offsetHeight || 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navbarHeight - 20;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    loadAllData,
    performSearch,
    viewEthnicDetail,
    showItemDetail
  };
}
