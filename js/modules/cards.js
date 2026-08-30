import { fetchRecipeBySlug, fetchRecipes } from './recipes-service.js';

const PAGE_SIZE = 24;
const SEARCH_DEBOUNCE_MS = 300;

let currentPage = 0;
let hasNextPage = false;
let listAbortController = null;
let detailAbortController = null;
let searchTimeoutId = null;

export function loadRecipes() {
  document.getElementById('category-filter')
    .addEventListener('change', handleFilterChange);

  document.getElementById('country-filter')
    .addEventListener('change', handleFilterChange);

  document.getElementById('search')
    .addEventListener('input', handleSearchInput);

  document.getElementById('load-more-recipes')
    .addEventListener('click', loadMoreRecipes);

  loadRecipePage({ page: 0, append: false });
}

async function loadRecipePage({ page, append }) {
  if (listAbortController) {
    listAbortController.abort();
  }

  listAbortController = new AbortController();

  if (!append) {
    setListState('loading', 'Cargando recetas...');
  } else {
    setLoadMoreLoading(true);
  }

  try {
    const filters = getCurrentFilters();

    const result = await fetchRecipes({
      page,
      size: PAGE_SIZE,
      category: filters.category,
      country: filters.country,
      q: filters.q,
      signal: listAbortController.signal
    });

    currentPage = result.page;
    hasNextPage = result.hasNext;

    renderRecipes(result.content, { append });
    updateLoadMoreButton();

    if (!append && result.content.length === 0) {
      setListState('empty', 'No se encontraron recetas.');
    } else {
      clearListState();
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      return;
    }

    const message = error.message === 'Recipe API base URL is not configured.'
      ? 'La API de recetas no está configurada.'
      : 'No fue posible cargar las recetas. Intenta nuevamente más tarde.';

    setListState('error', message);
    hideLoadMoreButton();
  } finally {
    setLoadMoreLoading(false);
  }
}

function renderRecipes(recipes, { append = false } = {}) {
  const container = document.getElementById('results');

  if (!append) {
    container.innerHTML = '';
  }

  recipes.forEach(recipe => {
    const card = document.createElement('article');
    card.className = 'card';

    const image = recipe.primaryImage;

    card.innerHTML = `
      ${image?.url
        ? `<img src="${image.url}" alt="${image.altText || recipe.name}">`
        : ''}
      <h3>${recipe.name}</h3>
      <p><strong>Tipo:</strong> ${recipe.cuisine || 'No especificado'}</p>
      <p><strong>Tiempo:</strong> ${formatTime(recipe.time)}</p>
      <p><strong>Dificultad:</strong> ${formatDifficulty(recipe.difficulty)}</p>
    `;

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Ver receta';
    button.addEventListener('click', () => showRecipeDetail(recipe.slug));

    card.appendChild(button);
    container.appendChild(card);
  });
}

export async function showRecipeDetail(slug) {
  const detail = document.getElementById('recipe-detail');

  if (detailAbortController) {
    detailAbortController.abort();
  }

  detailAbortController = new AbortController();

  detail.innerHTML = `
    <div>
      <p class="recipe-state-message">Cargando receta...</p>
    </div>
  `;
  detail.classList.add('active');

  try {
    const recipe = await fetchRecipeBySlug(slug, {
      signal: detailAbortController.signal
    });

    const primaryImage =
      recipe.images.find(image => image.primary) ??
      recipe.images[0] ??
      null;

    detail.innerHTML = `
      <div>
        <h2>${recipe.name}</h2>

        ${primaryImage?.url
          ? `<img src="${primaryImage.url}" alt="${primaryImage.altText || recipe.name}">`
          : ''}

        <h3>Ingredientes</h3>
        <ul>
          ${recipe.ingredients
            .map(ingredient => `<li>${ingredient.text}</li>`)
            .join('')}
        </ul>

        <h3>Pasos</h3>
        <ol>
          ${recipe.steps
            .map(step => `<li>${step.instruction}</li>`)
            .join('')}
        </ol>

        <p><strong>Tiempo:</strong> ${formatTime(recipe.time)}</p>
        <p><strong>Dificultad:</strong> ${formatDifficulty(recipe.difficulty)}</p>

        <button type="button" id="close-btn">Cerrar</button>
      </div>
    `;

    document.getElementById('close-btn')
      .addEventListener('click', closeDetail);
  } catch (error) {
    if (error.name === 'AbortError') {
      return;
    }

    detail.innerHTML = `
      <div>
        <p class="recipe-state-message recipe-state-error">
          No fue posible cargar esta receta.
        </p>
        <button type="button" id="close-btn">Cerrar</button>
      </div>
    `;

    document.getElementById('close-btn')
      .addEventListener('click', closeDetail);
  }
}

function handleFilterChange() {
  resetPaginationAndLoad();
}

function handleSearchInput() {
  window.clearTimeout(searchTimeoutId);

  searchTimeoutId = window.setTimeout(() => {
    resetPaginationAndLoad();
  }, SEARCH_DEBOUNCE_MS);
}

function resetPaginationAndLoad() {
  currentPage = 0;
  hasNextPage = false;
  hideLoadMoreButton();

  loadRecipePage({
    page: 0,
    append: false
  });
}

function loadMoreRecipes() {
  if (!hasNextPage) {
    return;
  }

  loadRecipePage({
    page: currentPage + 1,
    append: true
  });
}

function getCurrentFilters() {
  return {
    category: document.getElementById('category-filter').value,
    country: document.getElementById('country-filter').value,
    q: document.getElementById('search').value.trim()
  };
}

function updateLoadMoreButton() {
  const button = document.getElementById('load-more-recipes');

  button.hidden = !hasNextPage;
  button.disabled = !hasNextPage;
}

function hideLoadMoreButton() {
  const button = document.getElementById('load-more-recipes');

  button.hidden = true;
  button.disabled = true;
}

function setLoadMoreLoading(isLoading) {
  const button = document.getElementById('load-more-recipes');

  button.disabled = isLoading || !hasNextPage;
  button.textContent = isLoading
    ? 'Cargando...'
    : 'Ver más recetas';
}

function setListState(type, message) {
  const state = document.getElementById('recipes-state');

  state.textContent = message;
  state.dataset.state = type;
  state.hidden = false;
}

function clearListState() {
  const state = document.getElementById('recipes-state');

  state.textContent = '';
  state.removeAttribute('data-state');
  state.hidden = true;
}

function closeDetail() {
  const detail = document.getElementById('recipe-detail');

  if (detailAbortController) {
    detailAbortController.abort();
    detailAbortController = null;
  }

  detail.classList.remove('active');
  detail.innerHTML = '';
}

function formatTime(time) {
  return Number.isInteger(time)
    ? `${time} minutos`
    : 'No especificado';
}

function formatDifficulty(difficulty) {
  const labels = {
    EASY: 'Fácil',
    MEDIUM: 'Media',
    HARD: 'Alta'
  };

  return labels[difficulty] ?? 'No especificado';
}
