/**
 * About Page – Dynamic Statistics
 * Reads from the same JSON source as the index page.
 */
const DATA_URL = './data/ethnic_groups.json';

/**
 * Format numbers with thousand separators.
 * Returns an em dash if the value is invalid.
 */
function formatNumber(n) {
  if (n == null || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString();
}

async function loadAboutStats() {
  try {
    const res = await fetch(DATA_URL);
    const groups = await res.json();
    const all = Array.isArray(groups) ? groups : [];

    // Total number of documented communities
    const communityCount = all.length;

    // Total number of cultural items across all communities
    const totalItems = all.reduce(
      (sum, g) => sum + ((g.cultural_items || []).length),
      0
    );

    /**
     * "People represented"
     * This value is currently hard-coded in the HTML.
     * Since the JSON may or may not include this field,
     * we only overwrite the DOM value if valid data exists.
     */
    const totalPeopleFromJson = all.reduce(
      (sum, g) => sum + (Number(g.people_represented) || 0),
      0
    );

    // Generate community name labels (English + Chinese if available)
    const names = all.map(g =>
      g.name_en ? `${g.name_en} (${g.name})` : g.name
    );

    // Separate official ethnic groups and cultural communities
    const official = all
      .filter(g => g.is_official_56 !== false)
      .map(g => (g.name_en ? `${g.name_en} (${g.name})` : g.name));

    const cultural = all
      .filter(g => g.is_official_56 === false)
      .map(g => (g.name_en ? `${g.name_en} (${g.name})` : g.name));

    // DOM elements
    const elCommunities = document.getElementById('aboutStatCommunities');
    const elItems = document.getElementById('aboutStatItems');
    const elPeople = document.getElementById('aboutStatPeople');
    const elCommunitiesDetail = document.getElementById(
      'aboutStatCommunitiesDetail'
    );

    if (elCommunities) elCommunities.textContent = String(communityCount);
    if (elItems) elItems.textContent = String(totalItems);

    // Only update people count if JSON data exists
    if (elPeople && totalPeopleFromJson > 0) {
      elPeople.textContent = formatNumber(totalPeopleFromJson);
    }

    // Render community list detail
    if (elCommunitiesDetail) {
      if (cultural.length > 0) {
        elCommunitiesDetail.innerHTML =
          `<strong>Official:</strong> ${official.join(' & ') || '—'}<br>` +
          `<strong>Cultural communities:</strong> ${cultural.join(' & ')}`;
      } else {
        elCommunitiesDetail.textContent = names.join(' & ') || '—';
      }
    }
  } catch (e) {
    console.error('Failed to load About page statistics:', e);
    // Silent failure: keep the original hard-coded values
  }
}

document.addEventListener('DOMContentLoaded', loadAboutStats);
