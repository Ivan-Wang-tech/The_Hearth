/**
 * Ethnic Detail Page Logic (Static)
 * Loads data from ./data/ethnic_groups.json and renders the selected ethnic group.
 */

const DATA_URL = './data/ethnic_groups.json';
const urlParams = new URLSearchParams(window.location.search);
const ethnicId = urlParams.get('id');

if (!ethnicId) {
  alert('Missing ethnic group ID parameter.');
  window.location.href = 'index.html';
}

async function loadEthnicDetail() {
  try {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    const groups = await res.json();
    const allGroups = Array.isArray(groups) ? groups : [];

    const group = allGroups.find(g => g.id === ethnicId || g.name === ethnicId);
    if (!group) {
      alert('Ethnic group not found.');
      window.location.href = 'index.html';
      return;
    }

    const items = (group.cultural_items || []).map(it => ({
      ...it,
      ethnic_id: it.ethnic_id || group.id,
      ethnic_group: it.ethnic_group || group.name
    }));

    renderHeader(group);
    renderBasicInfo(group);
    renderInterviewInfo(group.interviewee || {});
    renderCulturalItems(items);

  } catch (error) {
    console.error('Load failed:', error);
    alert('Failed to load data. Please open via a local server (http://), not file://');
  }
}

function renderHeader(group) {
  const nameZh = group.name || '';
  const nameEn = group.name_en || '';

  document.getElementById('ethnicName').textContent = nameZh;
  document.getElementById('ethnicNameEn').textContent = nameEn;

  const disclaimerEl = document.getElementById('ethnicDisclaimer');
  disclaimerEl.textContent = group.disclaimer ? group.disclaimer : '';

  document.getElementById('ethnicPopulation').textContent = group.population_china
    ? (group.population_china / 10000).toFixed(1) + ' ×10k'
    : '';

  document.title = `${nameZh || 'Ethnic Group'} - Chinese Ethnic Minorities Digital Archive`;
}

function renderBasicInfo(group) {
  const globalPop = group.population_global ? (group.population_global / 10000).toFixed(0) + ' ×10k' : '—';
  const chinaPop = group.population_china ? (group.population_china / 10000).toFixed(1) + ' ×10k' : '—';
  const rank = (group.rank_in_china || group.rank_in_china === 0) ? `#${group.rank_in_china}` : '—';
  const regions = Array.isArray(group.main_regions) ? group.main_regions.join(', ') : '—';

  document.getElementById('basicInfo').innerHTML = `
    <div class="info-item">
      <strong><i class="bi bi-globe"></i> Global Population</strong>
      <div class="text-muted">${globalPop}</div>
    </div>
    <div class="info-item">
      <strong><i class="bi bi-flag"></i> Population in China</strong>
      <div class="text-muted">${chinaPop}</div>
    </div>
    <div class="info-item">
      <strong><i class="bi bi-trophy"></i> National Rank (China)</strong>
      <div class="text-muted">${rank}</div>
    </div>
    <div class="info-item">
      <strong><i class="bi bi-geo-alt"></i> Main Regions</strong>
      <div class="text-muted">${regions}</div>
    </div>
    ${group.interview_date ? `
      <div class="info-item">
        <strong><i class="bi bi-calendar"></i> Interview Date</strong>
        <div class="text-muted">${group.interview_date}</div>
      </div>
    ` : ''}
  `;
}

function renderInterviewInfo(interviewee) {
  if (!interviewee || Object.keys(interviewee).length === 0) {
    document.getElementById('interviewInfo').innerHTML = `<div class="text-muted">No interview information available.</div>`;
    return;
  }

  document.getElementById('interviewInfo').innerHTML = `
    <div class="row">
      <div class="col-md-6">
        ${interviewee.name ? `<p><strong>Interviewee:</strong> ${escapeHtml(interviewee.name)}</p>` : ''}
        ${interviewee.location ? `<p><strong>Location:</strong> ${escapeHtml(interviewee.location)}</p>` : ''}
      </div>
      <div class="col-md-6">
        ${interviewee.role ? `<p><strong>Role:</strong> ${escapeHtml(interviewee.role)}</p>` : ''}
        ${interviewee.workshop ? `<p><strong>Organization:</strong> ${escapeHtml(interviewee.workshop)}</p>` : ''}
        ${interviewee.school ? `<p><strong>School:</strong> ${escapeHtml(interviewee.school)}</p>` : ''}
      </div>
    </div>
  `;
}

function renderCulturalItems(items) {
  const container = document.getElementById('culturalItems');
  if (!container) return;

  const countEl = document.getElementById('itemsCount');
  if (countEl) countEl.textContent = String(items?.length || 0);

  if (!items || items.length === 0) {
    container.innerHTML = `<div class="text-muted">No cultural items available.</div>`;
    return;
  }

  const categoryNames = {
    craft: 'Craft',
    mythology: 'Mythology',
    festival: 'Festival',
    ritual: 'Ritual',
    clothing: 'Clothing',
    history: 'History',
    literature: 'Literature',
    heritage_story: 'Heritage Story'
  };

  container.innerHTML = items.map(item => {
    const displayName = item.name_en ? `${item.name || ''} (${item.name_en})` : (item.name || '');
    return `
      <div class="card mb-3">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <span class="category-badge cat-${item.category}">${categoryNames[item.category] || item.category}</span>
              <h5 class="mt-2 mb-1">${escapeHtml(displayName)}</h5>
              ${item.description ? `<p class="text-muted mb-2">${escapeHtml(item.description)}</p>` : ''}
            </div>
            <button class="btn btn-sm btn-outline-primary" type="button"
              onclick='showItemDetail(${safeJsonForOnclick(item)})'>
              View Details
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function showItemDetail(item) {
  const modal = new bootstrap.Modal(document.getElementById('itemDetailModal'));

  const categoryNames = {
    craft: 'Craft',
    mythology: 'Mythology',
    festival: 'Festival',
    ritual: 'Ritual',
    clothing: 'Clothing',
    history: 'History',
    literature: 'Literature',
    heritage_story: 'Heritage Story'
  };

  const itemTitle = item.name_en ? `${item.name || ''} (${item.name_en})` : (item.name || '');

  document.getElementById('itemDetailTitle').innerHTML = `
    <span class="category-badge cat-${item.category}">${categoryNames[item.category] || item.category}</span>
    ${escapeHtml(itemTitle)}
    <small class="text-muted">${item.ethnic_group ? `(${escapeHtml(item.ethnic_group)})` : ''}</small>
  `;

  let bodyHtml = `
    <div class="mb-3">
      <h6><i class="bi bi-info-circle"></i> Basic Information</h6>
      ${item.name_en ? `<p><strong>English Name:</strong> ${escapeHtml(item.name_en)}</p>` : ''}
      ${item.description ? `<p><strong>Description:</strong> ${escapeHtml(item.description)}</p>` : ''}
    </div>
  `;

  bodyHtml += `
    <div class="mt-4">
      <details>
        <summary class="text-muted small" style="cursor:pointer;">View Full Data</summary>
        <pre class="mt-2 p-2 bg-light rounded small" style="max-height:300px; overflow-y:auto;">${escapeHtml(JSON.stringify(item, null, 2))}</pre>
      </details>
    </div>
  `;

  document.getElementById('itemDetailBody').innerHTML = bodyHtml;
  modal.show();
}

function safeJsonForOnclick(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/'/g, "\\'");
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

document.addEventListener('DOMContentLoaded', loadEthnicDetail);
