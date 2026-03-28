const form = document.getElementById('searchForm');
const queryInput = document.getElementById('query');
const statusBox = document.getElementById('status');
const resultsBox = document.getElementById('results');
const assetsBox = document.getElementById('assets');

function setStatus(message, isError = false) {
  statusBox.innerHTML = message
    ? `<div class="msg" style="border-color:${isError ? 'rgba(255,80,80,.3)' : 'rgba(255,255,255,.08)'}">${message}</div>`
    : '';
}

function formatNumber(value) {
  if (value === undefined || value === null || value === '') return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return new Intl.NumberFormat('tr-TR').format(num);
}

function formatDate(value) {
  if (!value) return 'Tarih yok';
  const date = new Date(value);
  return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function renderProfile(profile) {
  const logo = profile.logo_urls?.original_logo_url || 'https://placehold.co/300x300?text=No+Image';
  resultsBox.innerHTML = `
    <article class="profile-card card">
      <img src="${logo}" alt="${profile.display_name || 'Profil'}" />
      <div class="profile-meta">
        <h2>${profile.display_name || 'İsimsiz Profil'}</h2>
        <p><strong>Kullanıcı adı:</strong> ${profile.snap_user_name || '—'}</p>
        <p><strong>Açıklama:</strong> ${profile.description || 'Açıklama yok'}</p>
        <p><strong>Kategori:</strong> ${profile.category || '—'} / ${profile.subcategory || '—'}</p>
        <p><strong>Website:</strong> ${profile.website ? `<a href="${profile.website}" target="_blank" rel="noreferrer">${profile.website}</a>` : 'Yok'}</p>
        <div class="actions">
          <button id="loadAssetsBtn">İçerikleri getir</button>
          ${profile.snap_user_name ? `<a href="https://www.snapchat.com/add/${profile.snap_user_name}" target="_blank" rel="noreferrer"><button type="button" class="ghost">Snapchat profilini aç</button></a>` : ''}
        </div>
      </div>
      <div class="metric-box">
        <div class="value">${formatNumber(profile.subscriber_count)}</div>
        <div class="label">Abone / takipçi</div>
      </div>
    </article>
  `;

  document.getElementById('loadAssetsBtn')?.addEventListener('click', () => loadAssets(profile.id));
}

function renderAssets(title, items) {
  if (!items || !items.length) {
    return `<p class="card" style="padding:18px; color:#b6c2df;">${title} için görünür içerik bulunamadı.</p>`;
  }

  return `
    <h3 class="section-title">${title}</h3>
    <div class="asset-grid">
      ${items.map(item => `
        <article class="asset-card">
          <img src="${item.thumbnail_url || 'https://placehold.co/800x450?text=No+Preview'}" alt="${item.title || 'İçerik'}" />
          <div class="body">
            <h3>${item.title || item.name || 'İçerik'}</h3>
            <p>${formatDate(item.created_at)}</p>
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

async function loadAssets(profileId) {
  if (!profileId) return;
  setStatus('İçerikler getiriliyor...');
  assetsBox.innerHTML = '';

  try {
    const response = await fetch(`/api/profile/${encodeURIComponent(profileId)}/assets`);
    const data = await response.json();

    if (!response.ok) throw new Error(data.message || 'İçerikler alınamadı.');

    assetsBox.innerHTML = `
      ${renderAssets('Saved Stories', data.saved_stories)}
      ${renderAssets('Spotlights', data.spotlights)}
    `;
    setStatus('İçerikler yüklendi.');
  } catch (error) {
    setStatus(error.message, true);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = queryInput.value.trim();
  if (!query) return;

  setStatus('Profil aranıyor...');
  resultsBox.innerHTML = '';
  assetsBox.innerHTML = '';

  try {
    const response = await fetch(`/api/profile/search?query=${encodeURIComponent(query)}`);
    const data = await response.json();

    if (!response.ok) throw new Error(data.message || 'Arama yapılamadı.');

    const first = data.public_profiles?.[0]?.public_profile;
    if (!first) {
      setStatus('Sonuç bulunamadı. Farklı bir kullanıcı adı deneyin.', true);
      return;
    }

    renderProfile(first);
    setStatus('Profil bulundu.');
  } catch (error) {
    setStatus(error.message, true);
  }
});
