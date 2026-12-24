import { API_CONFIG } from '../../js/config.js';

let csrfToken = null;
let csrfHeaderName = 'X-CSRF-TOKEN';

function buildUrl(path, params = {}) {
    const url = new URL(`${API_CONFIG.baseUrl}${path}`);

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            url.searchParams.set(key, value);
        }
    });

    return url;
}

async function parseResponse(response) {
    if (response.status === 204) {
        return null;
    }

    const contentType = response.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
        return response.json();
    }

    const text = await response.text();
    return text ? { message: text } : null;
}

async function request(path, options = {}) {
    const {
        method = 'GET',
        body,
        params,
        csrf = false
    } = options;

    const headers = {
        Accept: 'application/json'
    };

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    if (csrf) {
        if (!csrfToken) {
            await refreshCsrfToken();
        }

        headers[csrfHeaderName] = csrfToken;
    }

    let response;

    try {
        response = await fetch(buildUrl(path, params), {
            method,
            headers,
            credentials: 'include',
            body: body === undefined ? undefined : JSON.stringify(body)
        });
    } catch (error) {
        throw new AdminApiError(
            'NETWORK_ERROR',
            'No se pudo conectar con el servidor.',
            0,
            error
        );
    }

    const payload = await parseResponse(response);

    if (!response.ok) {
        throw new AdminApiError(
            payload?.code || 'REQUEST_FAILED',
            payload?.message || 'No se pudo completar la solicitud.',
            response.status
        );
    }

    return payload;
}

export class AdminApiError extends Error {
    constructor(code, message, status, cause = undefined) {
        super(message, { cause });
        this.name = 'AdminApiError';
        this.code = code;
        this.status = status;
    }

    get isAuthenticationError() {
        return this.status === 401;
    }

    get isAuthorizationError() {
        return this.status === 403;
    }
}

export async function refreshCsrfToken() {
    const response = await request('/api/admin/auth/csrf');

    csrfToken = response.token;
    csrfHeaderName = response.headerName || 'X-CSRF-TOKEN';

    return response;
}

export function clearCsrfToken() {
    csrfToken = null;
    csrfHeaderName = 'X-CSRF-TOKEN';
}

export async function getAdminSession() {
    return request('/api/admin/auth/session');
}

export async function loginAdmin(username, password) {
    await refreshCsrfToken();

    const session = await request('/api/admin/auth/login', {
        method: 'POST',
        csrf: true,
        body: {
            username,
            password
        }
    });

    await refreshCsrfToken();

    return session;
}

export async function logoutAdmin() {
    try {
        await request('/api/admin/auth/logout', {
            method: 'POST',
            csrf: true
        });
    } finally {
        clearCsrfToken();
    }
}

export async function listAdminRecipes({
    page = 0,
    size = 20,
    status = '',
    q = ''
} = {}) {
    return request('/api/admin/recipes', {
        params: {
            page,
            size,
            status,
            q
        }
    });
}

export async function getAdminRecipe(id) {
    return request(`/api/admin/recipes/${id}`);
}

export async function createAdminRecipe(recipe) {
    return request('/api/admin/recipes', {
        method: 'POST',
        csrf: true,
        body: recipe
    });
}

export async function updateAdminRecipe(id, recipe) {
    return request(`/api/admin/recipes/${id}`, {
        method: 'PATCH',
        csrf: true,
        body: recipe
    });
}

export async function publishAdminRecipe(id) {
    return request(`/api/admin/recipes/${id}/publish`, {
        method: 'POST',
        csrf: true
    });
}

export async function archiveAdminRecipe(id) {
    return request(`/api/admin/recipes/${id}/archive`, {
        method: 'POST',
        csrf: true
    });
}

export async function restoreAdminRecipe(id) {
    return request(`/api/admin/recipes/${id}/restore`, {
        method: 'POST',
        csrf: true
    });
}

async function multipartRequest(path, formData) {
    if (!csrfToken) {
        await refreshCsrfToken();
    }

    let response;

    try {
        response = await fetch(buildUrl(path), {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                [csrfHeaderName]: csrfToken
            },
            credentials: 'include',
            body: formData
        });
    } catch (error) {
        throw new AdminApiError(
            'NETWORK_ERROR',
            'No se pudo conectar con el servidor.',
            0,
            error
        );
    }

    const payload = await parseResponse(response);

    if (!response.ok) {
        throw new AdminApiError(
            payload?.code || 'REQUEST_FAILED',
            payload?.message || 'No se pudo completar la solicitud.',
            response.status
        );
    }

    return payload;
}

export async function uploadAdminRecipeImage(recipeId, file) {
    const formData = new FormData();
    formData.append('file', file);

    return multipartRequest(
        `/api/admin/recipes/${recipeId}/images`,
        formData
    );
}

export async function updateAdminRecipeImage(recipeId, imageId, metadata) {
    return request(
        `/api/admin/recipes/${recipeId}/images/${imageId}`,
        {
            method: 'PATCH',
            csrf: true,
            body: metadata
        }
    );
}

export async function deleteAdminRecipeImage(recipeId, imageId) {
    return request(
        `/api/admin/recipes/${recipeId}/images/${imageId}`,
        {
            method: 'DELETE',
            csrf: true
        }
    );
}

export function buildAdminMediaUrl(path) {
    return new URL(`${API_CONFIG.baseUrl}${path}`).toString();
}

export async function getRecipeShoppingList(id, people, baseServings = null) {
    return request(`/api/admin/recipes/${id}/shopping-list`, {
        params: {
            people,
            baseServings
        }
    });
}

export async function searchRecipeShoppingPrice(id, payload) {
    return request(`/api/admin/recipes/${id}/shopping-price-search`, {
        method: 'POST',
        csrf: true,
        body: payload
    });
}
