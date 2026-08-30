import { API_CONFIG } from '../config.js';

const RECIPES_PATH = '/api/recipes';

function getApiBaseUrl() {
  const baseUrl = API_CONFIG?.baseUrl?.trim();

  if (!baseUrl) {
    throw new Error('Recipe API base URL is not configured.');
  }

  return baseUrl.replace(/\/+$/, '');
}

function buildApiUrl(path, params = {}) {
  const url = new URL(`${getApiBaseUrl()}${path}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    url.searchParams.set(key, String(value));
  });

  return url;
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Recipe API request failed with status ${response.status}.`);
  }

  return response.json();
}

function normalizeImage(image) {
  if (!image) {
    return null;
  }

  return {
    ...image,
    url: image.url
      ? new URL(image.url, `${getApiBaseUrl()}/`).toString()
      : null
  };
}

function normalizeRecipeSummary(recipe) {
  return {
    ...recipe,
    primaryImage: normalizeImage(recipe.primaryImage)
  };
}

function normalizeRecipeDetail(recipe) {
  return {
    ...recipe,
    images: Array.isArray(recipe.images)
      ? recipe.images.map(normalizeImage)
      : []
  };
}

export async function fetchRecipes({
  page = 0,
  size = 24,
  category = '',
  country = '',
  q = '',
  signal
} = {}) {
  const url = buildApiUrl(RECIPES_PATH, {
    page,
    size,
    category,
    country,
    q: q.trim()
  });

  const data = await requestJson(url, { signal });

  return {
    ...data,
    content: Array.isArray(data.content)
      ? data.content.map(normalizeRecipeSummary)
      : []
  };
}

export async function fetchRecipeBySlug(slug, { signal } = {}) {
  if (!slug) {
    throw new Error('Recipe slug is required.');
  }

  const safeSlug = encodeURIComponent(slug);
  const url = buildApiUrl(`${RECIPES_PATH}/${safeSlug}`);
  const data = await requestJson(url, { signal });

  return normalizeRecipeDetail(data);
}
