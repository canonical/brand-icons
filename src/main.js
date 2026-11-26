import metadata from '../metadata.json';
import { createVariant, variants, renderPng } from './svg.js';

const sources = import.meta.glob('../icons/final/**/*.svg', { query: '?raw', import: 'default', eager: true });
const allIcons = metadata.icons.map(icon => ({ ...icon, category: icon.category.toLowerCase() })).sort((first, second) => first.title.localeCompare(second.title));
const state = { category: 'all', query: '', variant: 'light-color', scale: 1, selected: allIcons[0], sort: 'asc', detailsOpen: false };
const categoryNames = { analytics: 'Analytics', cloud: 'Cloud', devops: 'DevOps', document: 'Document', finance: 'Finance', general: 'General', hardware: 'Hardware', industry: 'Industry', iot: 'IoT', media: 'Media', network: 'Network', people: 'People', security: 'Security', support: 'Support' };
const categories = [...new Set(allIcons.map(icon => icon.category))].sort();
const cache = new Map();
const element = id => document.getElementById(id);
const escapeText = text => String(text).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
let panelTrigger;

function closeDetails() {
  state.detailsOpen = false;
  element('detail-shell').hidden = true;
  element('browser-workspace').classList.remove('has-details');
  syncSelection();
  (panelTrigger?.isConnected ? panelTrigger : element('search')).focus();
}

function openDetails(trigger) {
  panelTrigger = trigger;
  state.detailsOpen = true;
  element('detail-shell').hidden = false;
  element('browser-workspace').classList.add('has-details');
  element('detail-shell').scrollTop = 0;
  syncSelection();
  element('close-details').focus({ preventScroll: true });
}

function syncSelection() {
  for (const tile of element('icon-grid').querySelectorAll('[data-icon]')) {
    const selected = state.detailsOpen && tile.dataset.icon === state.selected.id;
    tile.setAttribute('aria-pressed', String(selected));
    tile.setAttribute('aria-expanded', String(selected));
  }
}

function toggleCategories(open) {
  element('category-navigation').classList.toggle('is-drawer-expanded', open);
  element('category-navigation').classList.toggle('is-drawer-hidden', !open);
  element('open-categories').setAttribute('aria-expanded', String(open));
  element('close-categories').setAttribute('aria-expanded', String(open));
  if (open) element('close-categories').focus();
}

function getSvg(icon = state.selected, variant = state.variant) {
  const key = `${icon.id}:${variant}`;
  if (!cache.has(key)) cache.set(key, createVariant(sources[`../${icon.filename}`], variant));
  return cache.get(key);
}

function renderCategories() {
  element('categories').innerHTML = ['all', ...categories].map(category => {
    const count = category === 'all' ? allIcons.length : allIcons.filter(icon => icon.category === category).length;
    return `<li class="p-side-navigation__item"><a class="p-side-navigation__link" href="#${category}" data-category="${category}" ${state.category === category ? 'aria-current="page"' : ''}>${category === 'all' ? 'All icons' : categoryNames[category] || category}<span class="p-side-navigation__status"><span class="p-badge">${count}</span></span></a></li>`;
  }).join('');
}

function renderVariants() {
  const labels = ['Light color', 'Light mono', 'Dark color', 'Dark mono'];
  element('variants').innerHTML = variants.map((variant, index) => `<option value="${variant}" ${variant === state.variant ? 'selected' : ''}>${labels[index]}</option>`).join('');
}

function renderGrid() {
  const query = state.query.trim().toLowerCase();
  const filtered = allIcons.filter(icon => (state.category === 'all' || icon.category === state.category) && [icon.title, icon.category, ...(icon.keywords || [])].join(' ').toLowerCase().includes(query));
  if (state.sort === 'desc') filtered.reverse();
  element('category-title').textContent = state.category === 'all' ? 'All icons' : categoryNames[state.category] || state.category;
  element('result-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'icon' : 'icons'}`;
  element('visible-count').textContent = `${filtered.length} / ${allIcons.length} icons`;
  element('icon-grid').innerHTML = filtered.map(icon => `<div class="p-card"><button class="p-button--base icon-tile" data-icon="${escapeText(icon.id)}" aria-label="Select ${escapeText(icon.title)}" aria-controls="detail-shell"><span class="tile-art" aria-hidden="true">${getSvg(icon, 'light-color').source}</span><span class="tile-name p-text--small">${escapeText(icon.title)}</span></button></div>`).join('');
  element('empty-state').hidden = filtered.length !== 0;
  syncSelection();
}

function renderScale() {
  const svg = getSvg();
  element('scales').innerHTML = [1, 2, 4, 8].map(scale => `<option value="${scale}" ${state.scale === scale ? 'selected' : ''}>${svg.width * scale} px (${scale}×)</option>`).join('');
  element('png-size').textContent = `${svg.width * state.scale} × ${svg.height * state.scale} px`;
}

function renderDetails() {
  const icon = state.selected;
  const svg = getSvg();
  element('detail-preview').innerHTML = svg.source;
  element('detail-preview').classList.toggle('is-dark', state.variant.startsWith('dark'));
  element('detail-preview').classList.toggle('is-shaded', !state.variant.startsWith('dark'));
  element('copy-svg').classList.toggle('is-dark', state.variant.startsWith('dark'));
  element('detail-name').textContent = icon.title;
  const categoryName = categoryNames[icon.category] || icon.category;
  element('detail-category-name').textContent = categoryName;
  element('detail-category').setAttribute('aria-label', `Browse ${categoryName} icons`);
  const keywords = icon.keywords || [];
  element('keyword-list').innerHTML = keywords.map(keyword => `<li class="p-inline-list__item"><button type="button" class="p-chip" data-keyword="${escapeText(keyword)}" aria-label="Search all icons for ${escapeText(keyword)}"><span class="p-chip__value">${escapeText(keyword)}</span></button></li>`).join('');
  element('detail-keywords').hidden = keywords.length === 0;
  renderVariants();
  renderScale();
}

function showResults(category, query) {
  state.category = category;
  state.query = query;
  element('search').value = query;
  closeDetails();
  renderCategories();
  renderGrid();
  element('search').focus();
}

let toastTimer;
function notify(message, error = false) {
  element('toast-message').textContent = message;
  element('toast').classList.toggle('p-notification--negative', error);
  element('toast').classList.toggle('p-notification--positive', !error);
  element('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { element('toast').hidden = true; }, 5000);
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

element('categories').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  event.preventDefault();
  state.category = button.dataset.category;
  renderCategories();
  renderGrid();
  toggleCategories(false);
});
element('variants').addEventListener('change', event => {
  state.variant = event.target.value;
  renderDetails();
});
element('icon-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-icon]');
  if (!button) return;
  state.selected = allIcons.find(icon => icon.id === button.dataset.icon);
  renderDetails();
  openDetails(button);
});
element('search').addEventListener('input', event => {
  state.query = event.target.value;
  renderGrid();
});
element('keyword-list').addEventListener('click', event => {
  const button = event.target.closest('[data-keyword]');
  if (!button) return;
  showResults('all', button.dataset.keyword);
});
element('detail-category').addEventListener('click', () => {
  showResults(state.selected.category, '');
});
element('sort').addEventListener('change', event => {
  state.sort = event.target.value;
  renderGrid();
});
element('scales').addEventListener('change', event => {
  state.scale = Number(event.target.value);
  const svg = getSvg();
  element('png-size').textContent = `${svg.width * state.scale} × ${svg.height * state.scale} px`;
});
element('reset-details').addEventListener('click', () => {
  state.variant = 'light-color';
  state.scale = 1;
  renderDetails();
});
element('reset-filters').addEventListener('click', () => {
  state.query = '';
  state.category = 'all';
  element('search').value = '';
  renderCategories();
  renderGrid();
});
element('download-svg').addEventListener('click', () => {
  download(new Blob([getSvg().source], { type: 'image/svg+xml' }), `${state.selected.id}-${state.variant}.svg`);
  notify('SVG download started.');
});
element('download-png').addEventListener('click', async () => {
  const button = element('download-png');
  const filename = `${state.selected.id}-${state.variant}@${state.scale}x.png`;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  try {
    const blob = await renderPng(getSvg(), state.scale);
    download(blob, filename);
    notify('PNG download started.');
  } catch (error) {
    console.error(error);
    notify('Could not generate the PNG. Please try again.', true);
  } finally {
    button.disabled = false;
    button.removeAttribute('aria-busy');
  }
});
element('copy-svg').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(getSvg().source);
    notify('SVG code copied.');
  } catch {
    notify('Clipboard access is unavailable. Download the SVG instead.', true);
  }
});
element('close-details').addEventListener('click', closeDetails);
element('open-categories').addEventListener('click', () => toggleCategories(true));
element('close-categories').addEventListener('click', () => {
  toggleCategories(false);
  element('open-categories').focus();
});
element('category-overlay').addEventListener('click', () => toggleCategories(false));
element('close-toast').addEventListener('click', () => { element('toast').hidden = true; });
element('search-form').addEventListener('submit', event => event.preventDefault());
element('search-form').addEventListener('reset', () => {
  state.query = '';
  element('search').value = '';
  renderGrid();
  element('search').focus();
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    element('search').focus();
  }
  if (event.key === 'Escape') {
    if (state.detailsOpen) closeDetails();
    toggleCategories(false);
    element('search').blur();
  }
});

renderCategories();
renderDetails();
renderGrid();