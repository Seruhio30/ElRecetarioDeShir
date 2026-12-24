import {
    AdminApiError,
    archiveAdminRecipe,
    createAdminRecipe,
    getAdminRecipe,
    getAdminSession,
    listAdminRecipes,
    loginAdmin,
    logoutAdmin,
    publishAdminRecipe,
    restoreAdminRecipe,
    updateAdminRecipe,
    uploadAdminRecipeImage,
    updateAdminRecipeImage,
    deleteAdminRecipeImage,
    buildAdminMediaUrl,
    getRecipeShoppingList,
    searchRecipeShoppingPrice
} from './admin-api.js?v=shopping-price-1';

const state = {
    session: null,
    currentRecipeId: null,
    currentRecipeStatus: null,
    page: 0,
    size: 20,
    status: '',
    q: '',
    pendingAction: null
};

const elements = {
    initialLoading: document.querySelector('#initial-loading'),
    loginView: document.querySelector('#login-view'),
    adminView: document.querySelector('#admin-view'),
    sessionActions: document.querySelector('#session-actions'),
    sessionUser: document.querySelector('#session-user'),
    logoutButton: document.querySelector('#logout-button'),
    globalMessage: document.querySelector('#global-message'),

    loginForm: document.querySelector('#login-form'),
    loginUsername: document.querySelector('#login-username'),
    loginPassword: document.querySelector('#login-password'),
    loginError: document.querySelector('#login-error'),
    loginSubmit: document.querySelector('#login-submit'),

    navRecipes: document.querySelector('#nav-recipes'),
    navCreate: document.querySelector('#nav-create'),

    recipesView: document.querySelector('#recipes-view'),
    editorView: document.querySelector('#editor-view'),
    shoppingView: document.querySelector('#shopping-view'),
    shoppingForm: document.querySelector('#shopping-form'),
    shoppingBack: document.querySelector('#shopping-back'),
    shoppingName: document.querySelector('#shopping-recipe-name'),
    shoppingYield: document.querySelector('#shopping-yield'),
    shoppingYieldWarning: document.querySelector('#shopping-yield-warning'),
    shoppingEditYield: document.querySelector('#shopping-edit-yield'),
    shoppingPeople: document.querySelector('#shopping-people'),
    shoppingBase: document.querySelector('#shopping-base'),
    shoppingBaseField: document.querySelector('#shopping-base-field'),
    shoppingCalculate: document.querySelector('#shopping-calculate'),
    shoppingMessage: document.querySelector('#shopping-message'),
    shoppingResults: document.querySelector('#shopping-results'),
    shoppingSummary: document.querySelector('#shopping-summary'),
    shoppingTableBody: document.querySelector('#shopping-table-body'),
    shoppingConsolidatedTab: document.querySelector('#shopping-consolidated-tab'),
    shoppingDetailTab: document.querySelector('#shopping-detail-tab'),
    shoppingConsolidatedWrapper: document.querySelector('#shopping-consolidated-wrapper'),
    shoppingDetailWrapper: document.querySelector('#shopping-detail-wrapper'),
    shoppingConsolidatedBody: document.querySelector('#shopping-consolidated-body'),
    shoppingPriceResults: document.querySelector('#shopping-price-results'),
    shoppingPriceTitle: document.querySelector('#shopping-price-title'),
    shoppingPriceQuantity: document.querySelector('#shopping-price-quantity'),
    shoppingPriceMessage: document.querySelector('#shopping-price-message'),
    shoppingPriceSourceDate: document.querySelector('#shopping-price-source-date'),
    shoppingPriceOffers: document.querySelector('#shopping-price-offers'),
    shoppingPriceNotice: document.querySelector('#shopping-price-notice'),
    shoppingPriceClose: document.querySelector('#shopping-price-close'),
    shoppingConsolidationUnavailable: document.querySelector('#shopping-consolidation-unavailable'),
    actionConfirmation: document.querySelector('#action-confirmation'),

    createRecipeButton: document.querySelector('#create-recipe-button'),
    recipeFilters: document.querySelector('#recipe-filters'),
    recipeSearch: document.querySelector('#recipe-search'),
    recipeStatusFilter: document.querySelector('#recipe-status-filter'),
    recipesLoading: document.querySelector('#recipes-loading'),
    recipesEmpty: document.querySelector('#recipes-empty'),
    recipesTableWrapper: document.querySelector('#recipes-table-wrapper'),
    recipesTableBody: document.querySelector('#recipes-table-body'),
    recipesPagination: document.querySelector('#recipes-pagination'),
    previousPage: document.querySelector('#previous-page'),
    nextPage: document.querySelector('#next-page'),
    pageInformation: document.querySelector('#page-information'),

    editorModeLabel: document.querySelector('#editor-mode-label'),
    editorTitle: document.querySelector('#editor-title'),
    editorSlug: document.querySelector('#editor-slug'),
    backToRecipes: document.querySelector('#back-to-recipes'),
    recipeForm: document.querySelector('#recipe-form'),
    recipeFormError: document.querySelector('#recipe-form-error'),
    saveRecipe: document.querySelector('#save-recipe'),
    cancelEditor: document.querySelector('#cancel-editor'),

    recipeName: document.querySelector('#recipe-name'),
    recipeCuisine: document.querySelector('#recipe-cuisine'),
    recipeCountry: document.querySelector('#recipe-country'),
    recipeCategory: document.querySelector('#recipe-category'),
    recipeType: document.querySelector('#recipe-type'),
    recipeDifficulty: document.querySelector('#recipe-difficulty'),
    recipeTime: document.querySelector('#recipe-time'),
    yieldQuantity: document.querySelector('#yield-quantity'),
    yieldMin: document.querySelector('#yield-min'),
    yieldMax: document.querySelector('#yield-max'),
    yieldUnit: document.querySelector('#yield-unit'),
    yieldDisplay: document.querySelector('#yield-display'),

    ingredientsList: document.querySelector('#ingredients-list'),
    stepsList: document.querySelector('#steps-list'),
    addIngredient: document.querySelector('#add-ingredient'),
    addStep: document.querySelector('#add-step'),

    imagesSaveHint: document.querySelector('#images-save-hint'),
    imagesManager: document.querySelector('#images-manager'),
    recipeImageFile: document.querySelector('#recipe-image-file'),
    uploadRecipeImage: document.querySelector('#upload-recipe-image'),
    imagesFeedback: document.querySelector('#images-feedback'),
    recipeImagesList: document.querySelector('#recipe-images-list'),
    recipeImagesEmpty: document.querySelector('#recipe-images-empty'),

    confirmationTitle: document.querySelector('#confirmation-title'),
    confirmationMessage: document.querySelector('#confirmation-message'),
    confirmAction: document.querySelector('#confirm-action'),
    cancelAction: document.querySelector('#cancel-action')
};

const labels = {
    status: {
        DRAFT: 'Borrador',
        PUBLISHED: 'Publicada',
        ARCHIVED: 'Archivada'
    },
    category: {
        NATIONAL: 'Nacional',
        INTERNATIONAL: 'Internacional'
    },
    type: {
        MAIN_COURSE: 'Plato principal',
        SIDE_DISH: 'Acompañamiento',
        SAUCE: 'Salsa',
        BASE: 'Base',
        DESSERT: 'Postre',
        DRINK: 'Bebida'
    },
    difficulty: {
        EASY: 'Fácil',
        MEDIUM: 'Media',
        HARD: 'Difícil'
    }
};

function show(element) {
    element.hidden = false;
}

function hide(element) {
    element.hidden = true;
}

function setButtonLoading(button, loading, loadingText = 'Procesando…') {
    if (!button.dataset.defaultText) {
        button.dataset.defaultText = button.textContent.trim();
    }

    button.disabled = loading;
    button.textContent = loading
        ? loadingText
        : button.dataset.defaultText;
}

function showGlobalMessage(message, type = 'success') {
    elements.globalMessage.textContent = message;
    elements.globalMessage.dataset.type = type;
    show(elements.globalMessage);
}

function hideGlobalMessage() {
    hide(elements.globalMessage);
    elements.globalMessage.textContent = '';
    delete elements.globalMessage.dataset.type;
}

function showLoginError(message) {
    elements.loginError.textContent = message;
    show(elements.loginError);
}

function hideLoginError() {
    hide(elements.loginError);
    elements.loginError.textContent = '';
}

function showRecipeFormError(message) {
    elements.recipeFormError.textContent = message;
    show(elements.recipeFormError);
}

function hideRecipeFormError() {
    hide(elements.recipeFormError);
    elements.recipeFormError.textContent = '';
}

function resetViews() {
    resetShopping();
    hide(elements.recipesView);
    hide(elements.editorView);
    hide(elements.actionConfirmation);
    elements.navRecipes.classList.remove('is-active');
    elements.navCreate.classList.remove('is-active');
}

function showRecipesView() {
    resetViews();
    show(elements.recipesView);
    elements.navRecipes.classList.add('is-active');
}

function showEditorView() {
    resetViews();
    show(elements.editorView);
    elements.navCreate.classList.add('is-active');
}

function showAuthenticatedUi(session) {
    state.session = session;
    elements.sessionUser.textContent = session.username;
    hide(elements.initialLoading);
    hide(elements.loginView);
    show(elements.sessionActions);
    show(elements.adminView);
}

function showLoggedOutUi(message = '') {
    resetShopping();
    state.session = null;
    state.currentRecipeId = null;
    state.currentRecipeStatus = null;

    hide(elements.initialLoading);
    hide(elements.sessionActions);
    hide(elements.adminView);
    show(elements.loginView);

    elements.loginPassword.value = '';

    if (message) {
        showLoginError(message);
    } else {
        hideLoginError();
    }

    elements.loginUsername.focus();
}

function handleApiError(error, fallbackMessage) {
    if (error instanceof AdminApiError && error.isAuthenticationError) {
        showLoggedOutUi('Tu sesión expiró. Inicia sesión nuevamente.');
        return true;
    }

    showGlobalMessage(
        error instanceof AdminApiError
            ? error.message
            : fallbackMessage,
        'error'
    );

    return false;
}

function createActionButton(text, action, id, className = 'button-secondary') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `button ${className}`;
    button.textContent = text;
    button.dataset.action = action;
    button.dataset.id = id;
    return button;
}

function renderRecipeActions(recipe) {
    const container = document.createElement('div');
    container.className = 'table-actions';

    if (recipe.status === 'DRAFT') {
        container.append(
            createActionButton('Editar', 'edit', recipe.id),
            createActionButton('Publicar', 'publish', recipe.id, 'button-primary')
        );
    }

    if (recipe.status === 'PUBLISHED') {
        container.append(
            createActionButton('Editar', 'edit', recipe.id),
            createActionButton('Archivar', 'archive', recipe.id, 'button-danger')
        );
    }

    if (recipe.status === 'ARCHIVED') {
        container.append(
            createActionButton('Restaurar', 'restore', recipe.id, 'button-primary')
        );
    }

    if (recipe.status !== 'ARCHIVED') {
        container.append(createActionButton('Compras', 'shopping', recipe.id));
    }

    return container;
}

function renderRecipes(recipes) {
    elements.recipesTableBody.replaceChildren();

    recipes.forEach((recipe) => {
        const row = document.createElement('tr');

        const values = [
            recipe.name,
            labels.status[recipe.status] || recipe.status,
            labels.category[recipe.category] || recipe.category,
            recipe.countryCode,
            labels.type[recipe.type] || recipe.type,
            labels.difficulty[recipe.difficulty] || recipe.difficulty
        ];

        values.forEach((value, index) => {
            const cell = document.createElement('td');

            if (index === 1) {
                const badge = document.createElement('span');
                badge.className = 'status-badge';
                badge.textContent = value;
                cell.append(badge);
            } else {
                cell.textContent = value ?? '—';
            }

            row.append(cell);
        });

        const actionsCell = document.createElement('td');
        actionsCell.append(renderRecipeActions(recipe));
        row.append(actionsCell);

        elements.recipesTableBody.append(row);
    });
}

async function loadRecipes() {
    hideGlobalMessage();
    hide(elements.recipesEmpty);
    hide(elements.recipesTableWrapper);
    hide(elements.recipesPagination);
    show(elements.recipesLoading);

    try {
        const response = await listAdminRecipes({
            page: state.page,
            size: state.size,
            status: state.status,
            q: state.q
        });

        hide(elements.recipesLoading);

        if (response.content.length === 0) {
            show(elements.recipesEmpty);
            return;
        }

        renderRecipes(response.content);
        show(elements.recipesTableWrapper);

        elements.previousPage.disabled = response.page <= 0;
        elements.nextPage.disabled = !response.hasNext;
        elements.pageInformation.textContent =
            `Página ${response.page + 1} de ${Math.max(response.totalPages, 1)}`;

        if (response.totalPages > 1) {
            show(elements.recipesPagination);
        }
    } catch (error) {
        hide(elements.recipesLoading);
        handleApiError(error, 'No se pudo cargar el listado de recetas.');
    }
}

function createOrderedItem(kind, value = '') {
    const item = document.createElement('div');
    item.className = 'ordered-item';
    item.dataset.kind = kind;

    const field = document.createElement('div');
    field.className = 'field';

    const label = document.createElement('label');

    const input = document.createElement('textarea');
    input.required = true;

    if (kind === 'ingredient') {
        label.textContent = 'Ingrediente';
        input.maxLength = 1000;
        input.dataset.role = 'ingredient-text';
    } else {
        label.textContent = 'Instrucción';
        input.dataset.role = 'step-instruction';
    }

    input.value = value;

    field.append(label, input);

    const actions = document.createElement('div');
    actions.className = 'ordered-actions';

    actions.append(
        createActionButton('↑', 'move-up', '', 'button-secondary'),
        createActionButton('↓', 'move-down', '', 'button-secondary'),
        createActionButton('Eliminar', 'remove', '', 'button-secondary')
    );

    item.append(field, actions);

    return item;
}

const ingredientUnits = {
    GRAM: 'g', KILOGRAM: 'kg', MILLILITER: 'ml',
    LITER: 'l', UNIT: 'unidades', CUP: 'tazas',
    TABLESPOON: 'cucharadas', TEASPOON: 'cucharaditas',
    PACKAGE: 'paquetes', PORTION: 'porciones',
    RECIPE: 'recetas', BRANCH: 'ramas', STALK: 'tallos',
    OTHER: 'otra'
};

let ingredientFieldSequence = 0;

function ingredientField(labelText, role, value, type, maxLength) {
    const field = document.createElement('div');
    field.className = 'field';
    const label = document.createElement('label');
    const input = document.createElement(type === 'select' ? 'select' : 'input');

    input.id = `ingredient-field-${++ingredientFieldSequence}`;
    input.dataset.role = role;
    label.htmlFor = input.id;
    label.textContent = labelText;

    if (type === 'select') {
        input.append(new Option('Sin especificar', ''));
        Object.entries(ingredientUnits).forEach(([key, text]) => {
            input.append(new Option(text, key));
        });
    } else {
        input.type = type;
        if (type === 'number') {
            input.min = '0';
            input.step = '0.001';
            input.max = '999999999.999';
        } else if (maxLength) {
            input.maxLength = maxLength;
        }
    }

    input.value = value ?? '';
    field.append(label, input);
    return field;
}

function addIngredient(ingredient = {}) {
    const item = createOrderedItem(
        'ingredient', ingredient.displayText ?? ingredient.text ?? ''
    );

    const oldField = item.querySelector('.field');
    oldField.classList.add('field-wide');
    oldField.querySelector('label').textContent = 'Texto visible del ingrediente';

    const grid = document.createElement('div');
    grid.className = 'form-grid';

    oldField.replaceWith(grid);

    const nameField = ingredientField(
        'Nombre', 'ingredient-name', ingredient.ingredientName, 'text', 300
    );
    nameField.classList.add('field-wide');

    const notesField = ingredientField(
        'Observaciones', 'ingredient-notes', ingredient.notes, 'text', 500
    );
    notesField.classList.add('field-wide');

    grid.append(
        nameField,
        ingredientField('Cantidad', 'ingredient-quantity', ingredient.quantity, 'number'),
        ingredientField('Cantidad máxima', 'ingredient-max', ingredient.quantityMax, 'number'),
        ingredientField('Unidad', 'ingredient-unit', ingredient.unit, 'select'),
        notesField,
        oldField
    );

    const generate = document.createElement('button');
    generate.type = 'button';
    generate.className = 'button button-secondary';
    generate.textContent = 'Generar texto visible';

    generate.addEventListener('click', () => {
        const value = (role) =>
            item.querySelector(`[data-role="${role}"]`).value.trim();
        const quantity = value('ingredient-quantity');
        const maximum = value('ingredient-max');
        const amount = maximum && quantity ? `${quantity}-${maximum}` : quantity;
        const parts = [
            amount,
            ingredientUnits[value('ingredient-unit')],
            value('ingredient-name'),
            value('ingredient-notes')
        ].filter(Boolean);
        if (parts.length) {
            item.querySelector('[data-role="ingredient-text"]').value = parts.join(' ');
        }
    });

    oldField.append(generate);
    elements.ingredientsList.append(item);
}

function addStep(value = '') {
    elements.stepsList.append(createOrderedItem('step', value));
}

function resetEditor() {
    state.currentRecipeId = null;
    state.currentRecipeStatus = 'DRAFT';

    elements.recipeForm.reset();
    elements.ingredientsList.replaceChildren();
    elements.stepsList.replaceChildren();

    elements.editorModeLabel.textContent = 'Crear';
    elements.editorTitle.textContent = 'Nueva receta';
    elements.editorSlug.textContent = '';
    hide(elements.editorSlug);

    elements.saveRecipe.textContent = 'Guardar borrador';
    elements.saveRecipe.dataset.defaultText = 'Guardar borrador';

    addIngredient();
    addStep();
    updateImagesEditor(null);

    hideRecipeFormError();
}

function populateEditor(recipe) {
    state.currentRecipeId = recipe.id;
    state.currentRecipeStatus = recipe.status;

    elements.editorModeLabel.textContent = 'Editar';
    elements.editorTitle.textContent = recipe.name;
    elements.editorSlug.textContent = `Slug: ${recipe.slug}`;
    show(elements.editorSlug);

    elements.recipeName.value = recipe.name ?? '';
    elements.recipeCuisine.value = recipe.cuisine ?? '';
    elements.recipeCountry.value = recipe.countryCode ?? '';
    elements.recipeCategory.value = recipe.category;
    elements.recipeType.value = recipe.type;
    elements.recipeDifficulty.value = recipe.difficulty;
    elements.recipeTime.value = recipe.time ?? '';
    elements.yieldQuantity.value = recipe.yieldQuantity ?? '';
    elements.yieldMin.value = recipe.yieldMin ?? '';
    elements.yieldMax.value = recipe.yieldMax ?? '';
    elements.yieldUnit.value = recipe.yieldUnit ?? '';
    elements.yieldDisplay.value = recipe.yieldDisplay ?? '';

    elements.ingredientsList.replaceChildren();
    elements.stepsList.replaceChildren();

    [...recipe.ingredients]
        .sort((a, b) => a.position - b.position)
        .forEach((ingredient) => addIngredient(ingredient));

    [...recipe.steps]
        .sort((a, b) => a.position - b.position)
        .forEach((step) => addStep(step.instruction));

    if (recipe.ingredients.length === 0) {
        addIngredient();
    }

    if (recipe.steps.length === 0) {
        addStep();
    }

    elements.saveRecipe.textContent = 'Guardar cambios';
    elements.saveRecipe.dataset.defaultText = 'Guardar cambios';

    updateImagesEditor(recipe);
    hideRecipeFormError();
}

function showImagesFeedback(message, type = 'success') {
    elements.imagesFeedback.textContent = message;
    elements.imagesFeedback.dataset.type = type;
    show(elements.imagesFeedback);
}

function hideImagesFeedback() {
    hide(elements.imagesFeedback);
    elements.imagesFeedback.textContent = '';
    delete elements.imagesFeedback.dataset.type;
}

function renderRecipeImages(images = []) {
    elements.recipeImagesList.replaceChildren();

    const sortedImages = [...images]
        .sort((a, b) => a.position - b.position);

    if (sortedImages.length === 0) {
        show(elements.recipeImagesEmpty);
        return;
    }

    hide(elements.recipeImagesEmpty);

    sortedImages.forEach((image) => {
        const card = document.createElement('article');
        card.className = 'recipe-image-card';
        card.dataset.imageId = image.id;

        const preview = document.createElement('div');
        preview.className = 'recipe-image-preview';

        const img = document.createElement('img');
        img.src = buildAdminMediaUrl(image.url);
        img.alt = image.altText || image.originalFilename || 'Imagen de receta';
        preview.append(img);

        const details = document.createElement('div');
        details.className = 'recipe-image-details';

        const meta = document.createElement('p');
        meta.className = 'recipe-image-meta';
        meta.textContent =
            `${image.originalFilename || 'Sin nombre'} · ${image.mediaType}`;

        const altField = document.createElement('div');
        altField.className = 'field';

        const altLabel = document.createElement('label');
        altLabel.htmlFor = `recipe-image-alt-${image.id}`;
        altLabel.textContent = 'Texto alternativo';

        const altInput = document.createElement('input');
        altInput.id = `recipe-image-alt-${image.id}`;
        altInput.type = 'text';
        altInput.maxLength = 500;
        altInput.value = image.altText || '';
        altInput.dataset.role = 'image-alt';

        altField.append(altLabel, altInput);

        const primaryLabel = document.createElement('label');
        primaryLabel.className = 'primary-image-label';

        const primaryInput = document.createElement('input');
        primaryInput.type = 'radio';
        primaryInput.name = 'primary-recipe-image';
        primaryInput.checked = image.primaryImage;
        primaryInput.dataset.role = 'image-primary';

        primaryLabel.append(
            primaryInput,
            document.createTextNode(' Imagen principal')
        );

        const actions = document.createElement('div');
        actions.className = 'recipe-image-actions';

        const saveButton = createActionButton(
            'Guardar imagen',
            'save-image',
            image.id,
            'button-secondary'
        );

        const deleteButton = createActionButton(
            'Eliminar',
            'delete-image',
            image.id,
            'button-danger'
        );

        actions.append(saveButton, deleteButton);

        details.append(meta, altField, primaryLabel, actions);
        card.append(preview, details);
        elements.recipeImagesList.append(card);
    });
}

function updateImagesEditor(recipe) {
    hideImagesFeedback();

    if (!recipe?.id) {
        show(elements.imagesSaveHint);
        hide(elements.imagesManager);
        elements.recipeImagesList.replaceChildren();
        return;
    }

    hide(elements.imagesSaveHint);
    show(elements.imagesManager);
    elements.recipeImageFile.value = '';
    renderRecipeImages(recipe.images || []);
}

function collectOrderedValues(container, selector, fieldName) {
    return [...container.querySelectorAll('.ordered-item')].map((item, position) => {
        const input = item.querySelector(selector);

        return {
            position,
            [fieldName]: input.value.trim()
        };
    });
}

function optionalNumber(value) {
    return value.trim() === '' ? null : Number(value);
}

function collectIngredients() {
    return [...elements.ingredientsList.querySelectorAll('.ordered-item')]
        .map((item, position) => {
            const value = (role) =>
                item.querySelector(`[data-role="${role}"]`).value.trim();
            const displayText = value('ingredient-text');
            return {
                position,
                text: displayText,
                displayText,
                ingredientName: value('ingredient-name') || null,
                quantity: optionalNumber(value('ingredient-quantity')),
                quantityMax: optionalNumber(value('ingredient-max')),
                unit: value('ingredient-unit') || null,
                notes: value('ingredient-notes') || null
            };
        });
}

function buildRecipePayload() {
    const timeValue = elements.recipeTime.value.trim();

    return {
        name: elements.recipeName.value.trim(),
        cuisine: elements.recipeCuisine.value.trim() || null,
        category: elements.recipeCategory.value,
        countryCode: elements.recipeCountry.value.trim().toUpperCase(),
        type: elements.recipeType.value,
        difficulty: elements.recipeDifficulty.value,
        time: timeValue === '' ? null : Number(timeValue),
        yieldQuantity: optionalNumber(elements.yieldQuantity.value),
        yieldMin: optionalNumber(elements.yieldMin.value),
        yieldMax: optionalNumber(elements.yieldMax.value),
        yieldUnit: elements.yieldUnit.value || null,
        yieldDisplay: elements.yieldDisplay.value.trim() || null,
        ingredients: collectIngredients(),
        steps: collectOrderedValues(
            elements.stepsList,
            '[data-role="step-instruction"]',
            'instruction'
        )
    };
}

async function openCreateEditor() {
    hideGlobalMessage();
    resetEditor();
    showEditorView();
    elements.recipeName.focus();
}

async function openEditEditor(id) {
    hideGlobalMessage();
    showEditorView();

    elements.editorTitle.textContent = 'Cargando receta…';
    elements.recipeForm.hidden = true;

    try {
        const recipe = await getAdminRecipe(id);
        populateEditor(recipe);
        elements.recipeForm.hidden = false;
        elements.recipeName.focus();
    } catch (error) {
        elements.recipeForm.hidden = false;

        if (!handleApiError(error, 'No se pudo cargar la receta.')) {
            showRecipesView();
        }
    }
}

function moveOrderedItem(item, direction) {
    if (direction === 'up' && item.previousElementSibling) {
        item.parentElement.insertBefore(item, item.previousElementSibling);
    }

    if (direction === 'down' && item.nextElementSibling) {
        item.parentElement.insertBefore(item.nextElementSibling, item);
    }
}

function handleOrderedEditorClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) {
        return;
    }

    const item = button.closest('.ordered-item');
    if (!item) {
        return;
    }

    const action = button.dataset.action;

    if (action === 'move-up') {
        moveOrderedItem(item, 'up');
    }

    if (action === 'move-down') {
        moveOrderedItem(item, 'down');
    }

    if (action === 'remove') {
        item.remove();
    }
}

async function reloadCurrentRecipeImages() {
    if (!state.currentRecipeId) {
        return;
    }

    const recipe = await getAdminRecipe(state.currentRecipeId);
    updateImagesEditor(recipe);
}

async function handleImageUpload() {
    hideImagesFeedback();

    if (!state.currentRecipeId) {
        showImagesFeedback(
            'Guarda la receta antes de subir imágenes.',
            'error'
        );
        return;
    }

    const file = elements.recipeImageFile.files[0];

    if (!file) {
        showImagesFeedback('Selecciona una imagen.', 'error');
        elements.recipeImageFile.focus();
        return;
    }

    setButtonLoading(
        elements.uploadRecipeImage,
        true,
        'Subiendo…'
    );

    try {
        await uploadAdminRecipeImage(state.currentRecipeId, file);
        await reloadCurrentRecipeImages();
        showImagesFeedback('Imagen subida correctamente.');
        elements.recipeImageFile.value = '';
    } catch (error) {
        if (!handleApiError(error, 'No se pudo subir la imagen.')) {
            showImagesFeedback(
                error instanceof AdminApiError
                    ? error.message
                    : 'No se pudo subir la imagen.',
                'error'
            );
        }
    } finally {
        setButtonLoading(elements.uploadRecipeImage, false);
    }
}

async function saveImageMetadata(card, button) {
    const imageId = Number(card.dataset.imageId);
    const altInput = card.querySelector('[data-role="image-alt"]');
    const primaryInput = card.querySelector('[data-role="image-primary"]');

    setButtonLoading(button, true, 'Guardando…');
    hideImagesFeedback();

    try {
        await updateAdminRecipeImage(
            state.currentRecipeId,
            imageId,
            {
                altText: altInput.value.trim() || null,
                primaryImage: primaryInput.checked
                    ? true
                    : null
            }
        );

        await reloadCurrentRecipeImages();
        showImagesFeedback('Imagen actualizada correctamente.');
    } catch (error) {
        if (!handleApiError(error, 'No se pudo actualizar la imagen.')) {
            showImagesFeedback(
                error instanceof AdminApiError
                    ? error.message
                    : 'No se pudo actualizar la imagen.',
                'error'
            );
        }
    } finally {
        setButtonLoading(button, false);
    }
}

function requestImageDeleteConfirmation(imageId) {
    state.pendingAction = {
        action: 'delete-image',
        id: state.currentRecipeId,
        imageId
    };

    resetViews();
    elements.confirmationTitle.textContent = 'Eliminar imagen';
    elements.confirmationMessage.textContent =
        'La imagen y su archivo físico se eliminarán de forma permanente.';
    elements.confirmAction.textContent = 'Eliminar';
    elements.confirmAction.dataset.defaultText = 'Eliminar';
    show(elements.actionConfirmation);
    elements.confirmAction.focus();
}

function requestLifecycleConfirmation(action, id) {
    const config = {
        publish: {
            title: 'Publicar receta',
            message: 'La receta quedará visible en la API pública.',
            button: 'Publicar'
        },
        archive: {
            title: 'Archivar receta',
            message: 'La receta dejará de estar disponible públicamente.',
            button: 'Archivar'
        },
        restore: {
            title: 'Restaurar receta',
            message: 'La receta volverá al estado DRAFT.',
            button: 'Restaurar'
        }
    }[action];

    if (!config) {
        return;
    }

    state.pendingAction = { action, id };

    resetViews();
    elements.confirmationTitle.textContent = config.title;
    elements.confirmationMessage.textContent = config.message;
    elements.confirmAction.textContent = config.button;
    elements.confirmAction.dataset.defaultText = config.button;
    show(elements.actionConfirmation);
    elements.confirmAction.focus();
}

async function executePendingAction() {
    if (!state.pendingAction) {
        return;
    }

    const { action, id, imageId } = state.pendingAction;
    setButtonLoading(elements.confirmAction, true);

    try {
        if (action === 'delete-image') {
            await deleteAdminRecipeImage(id, imageId);
            state.pendingAction = null;
            await openEditEditor(id);
            showImagesFeedback('Imagen eliminada correctamente.');
            return;
        }

        if (action === 'publish') {
            await publishAdminRecipe(id);
            showGlobalMessage('Receta publicada correctamente.');
        }

        if (action === 'archive') {
            await archiveAdminRecipe(id);
            showGlobalMessage('Receta archivada correctamente.');
        }

        if (action === 'restore') {
            await restoreAdminRecipe(id);
            showGlobalMessage('Receta restaurada como borrador.');
        }

        state.pendingAction = null;
        showRecipesView();
        await loadRecipes();
    } catch (error) {
        handleApiError(error, 'No se pudo completar la acción.');
    } finally {
        setButtonLoading(elements.confirmAction, false);
    }
}

async function handleLogin(event) {
    event.preventDefault();
    hideLoginError();
    hideGlobalMessage();

    if (!elements.loginForm.reportValidity()) {
        return;
    }

    setButtonLoading(elements.loginSubmit, true, 'Ingresando…');

    try {
        const session = await loginAdmin(
            elements.loginUsername.value.trim(),
            elements.loginPassword.value
        );

        elements.loginPassword.value = '';
        showAuthenticatedUi(session);
        showRecipesView();
        await loadRecipes();
    } catch (error) {
        if (error instanceof AdminApiError && error.status === 401) {
            showLoginError('Usuario o contraseña incorrectos.');
        } else {
            showLoginError(
                error instanceof AdminApiError
                    ? error.message
                    : 'No se pudo iniciar sesión.'
            );
        }
    } finally {
        setButtonLoading(elements.loginSubmit, false);
    }
}

async function handleLogout() {
    setButtonLoading(elements.logoutButton, true, 'Cerrando…');

    try {
        await logoutAdmin();
    } catch (error) {
        if (!(error instanceof AdminApiError && error.isAuthenticationError)) {
            showGlobalMessage('No se pudo completar el cierre de sesión.', 'error');
        }
    } finally {
        setButtonLoading(elements.logoutButton, false);
        showLoggedOutUi();
    }
}

async function handleRecipeSubmit(event) {
    event.preventDefault();
    hideRecipeFormError();
    hideGlobalMessage();

    if (!elements.recipeForm.reportValidity()) {
        return;
    }

    const payload = buildRecipePayload();

    setButtonLoading(elements.saveRecipe, true, 'Guardando…');

    try {
        const isEditing = state.currentRecipeId !== null;

        const recipe = isEditing
            ? await updateAdminRecipe(state.currentRecipeId, payload)
            : await createAdminRecipe(payload);

        state.currentRecipeId = recipe.id;
        state.currentRecipeStatus = recipe.status;

        showGlobalMessage(
            isEditing
                ? 'Receta guardada correctamente.'
                : 'Borrador creado correctamente.'
        );

        if (isEditing) {
            showRecipesView();
            await loadRecipes();
        } else {
            populateEditor(recipe);
            showEditorView();
            showImagesFeedback(
                'Borrador creado. Ya puedes subir imágenes.'
            );
            elements.recipeImageFile.focus();
        }
    } catch (error) {
        if (error instanceof AdminApiError && error.isAuthenticationError) {
            showLoggedOutUi('Tu sesión expiró. Inicia sesión nuevamente.');
        } else {
            showRecipeFormError(
                error instanceof AdminApiError
                    ? error.message
                    : 'No se pudo guardar la receta.'
            );
        }
    } finally {
        setButtonLoading(elements.saveRecipe, false);
    }
}

async function initialize() {
    try {
        const session = await getAdminSession();
        showAuthenticatedUi(session);
        showRecipesView();
        await loadRecipes();
    } catch (error) {
        if (error instanceof AdminApiError && error.isAuthenticationError) {
            showLoggedOutUi();
            return;
        }

        hide(elements.initialLoading);
        showLoggedOutUi('No se pudo comprobar la sesión.');
    }
}

elements.loginForm.addEventListener('submit', handleLogin);
elements.logoutButton.addEventListener('click', handleLogout);

elements.navRecipes.addEventListener('click', async () => {
    showRecipesView();
    await loadRecipes();
});

elements.navCreate.addEventListener('click', openCreateEditor);
elements.createRecipeButton.addEventListener('click', openCreateEditor);

elements.backToRecipes.addEventListener('click', async () => {
    showRecipesView();
    await loadRecipes();
});

elements.cancelEditor.addEventListener('click', async () => {
    showRecipesView();
    await loadRecipes();
});

elements.recipeFilters.addEventListener('submit', async (event) => {
    event.preventDefault();

    state.page = 0;
    state.status = elements.recipeStatusFilter.value;
    state.q = elements.recipeSearch.value.trim();

    await loadRecipes();
});

elements.previousPage.addEventListener('click', async () => {
    if (state.page > 0) {
        state.page -= 1;
        await loadRecipes();
    }
});

elements.nextPage.addEventListener('click', async () => {
    state.page += 1;
    await loadRecipes();
});

elements.recipesTableBody.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === 'edit') {
        await openEditEditor(id);
        return;
    }

    if (action === 'shopping') {
        await openShopping(id);
        return;
    }

    requestLifecycleConfirmation(action, id);
});

elements.recipeForm.addEventListener('submit', handleRecipeSubmit);

elements.addIngredient.addEventListener('click', () => {
    addIngredient();
});

elements.addStep.addEventListener('click', () => {
    addStep();
});

elements.ingredientsList.addEventListener('click', handleOrderedEditorClick);
elements.stepsList.addEventListener('click', handleOrderedEditorClick);

elements.uploadRecipeImage.addEventListener('click', handleImageUpload);

elements.recipeImagesList.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) {
        return;
    }

    const card = button.closest('.recipe-image-card');
    if (!card) {
        return;
    }

    if (button.dataset.action === 'save-image') {
        await saveImageMetadata(card, button);
        return;
    }

    if (button.dataset.action === 'delete-image') {
        requestImageDeleteConfirmation(
            Number(button.dataset.id)
        );
    }
});

elements.confirmAction.addEventListener('click', executePendingAction);

elements.cancelAction.addEventListener('click', async () => {
    state.pendingAction = null;
    showRecipesView();
    await loadRecipes();
});


let shoppingRecipeId = null;
let shoppingRequest = 0;
let priceRequest = 0;
let priceSearchBusy = false;

const shoppingWarnings = {
    INGREDIENT_NAME_REQUIRED: 'Falta el nombre del ingrediente.',
    QUANTITY_REVIEW_REQUIRED: 'Revisar la cantidad.',
    INVALID_QUANTITY_RANGE: 'Rango de cantidades inválido.',
    UNIT_REVIEW_REQUIRED: 'Revisar la unidad de medida.',
    SUBRECIPE_REVIEW_REQUIRED: 'Requiere revisar la subreceta.',
    CALCULATION_PRECISION_REVIEW_REQUIRED: 'Cantidad demasiado pequeña para calcular con precisión.'
};

function shoppingNumber(value) {
    return Number(value).toLocaleString('es-CR', {
        maximumFractionDigits: 9
    });
}

function shoppingQuantity(min, max, unit) {
    if (min == null) return 'Por revisar';

    const quantity = max != null && Number(max) !== Number(min)
        ? `${shoppingNumber(min)} – ${shoppingNumber(max)}`
        : shoppingNumber(min);

    return `${quantity} ${ingredientUnits[unit] || unit || ''}`.trim();
}

function resetShopping() {
    clearShoppingPrice();
    shoppingRequest += 1;
    shoppingRecipeId = null;
    hide(elements.shoppingView);
    hide(elements.shoppingResults);
    hide(elements.shoppingMessage);
    hide(elements.shoppingBaseField);
    elements.shoppingForm.reset();
    elements.shoppingBase.required = false;
    elements.shoppingBase.readOnly = false;
    hide(elements.shoppingYieldWarning);
    elements.shoppingBase.disabled = false;
    elements.shoppingPeople.disabled = false;
    elements.shoppingTableBody.replaceChildren();
    elements.shoppingConsolidatedBody.replaceChildren();
    setButtonLoading(elements.shoppingCalculate, false);
}

function showShoppingMessage(message, type = 'success') {
    elements.shoppingMessage.textContent = message;
    elements.shoppingMessage.dataset.type = type;
    show(elements.shoppingMessage);
}

async function openShopping(id) {
    hideGlobalMessage();
    resetViews();

    shoppingRecipeId = id;
    const request = ++shoppingRequest;

    show(elements.shoppingView);
    elements.navRecipes.classList.add('is-active');
    elements.shoppingName.textContent = 'Cargando receta…';
    elements.shoppingYield.textContent = '';
    hide(elements.shoppingForm);

    try {
        const recipe = await getAdminRecipe(id);
        if (request !== shoppingRequest) return;

        elements.shoppingName.textContent = recipe.name;
        elements.shoppingYield.textContent = recipe.yieldDisplay
            ? `Rendimiento original: ${recipe.yieldDisplay}`
            : 'Rendimiento original: confirmar si es necesario.';

        const knownServings =
            recipe.yieldUnit === 'SERVING' &&
            Number(recipe.yieldQuantity) > 0 &&
            recipe.yieldMin == null &&
            recipe.yieldMax == null;

        show(elements.shoppingBaseField);

        if (knownServings) {
            elements.shoppingBase.value = recipe.yieldQuantity;
            elements.shoppingBase.readOnly = true;
            elements.shoppingBase.required = false;
            hide(elements.shoppingYieldWarning);

            elements.shoppingYield.textContent =
                `Rendimiento registrado: ${shoppingNumber(recipe.yieldQuantity)} porciones.`;
        } else {
            elements.shoppingBase.value = '';
            elements.shoppingBase.readOnly = false;
            elements.shoppingBase.required = true;
            show(elements.shoppingYieldWarning);
        }

        elements.shoppingPeople.value = '';
        show(elements.shoppingForm);
        elements.shoppingPeople.focus();
    } catch (error) {
        if (request !== shoppingRequest) return;

        if (!handleApiError(error, 'No se pudo cargar la receta.')) {
            showRecipesView();
        }
    }
}


function selectShoppingView(consolidated) {
    if (consolidated && elements.shoppingConsolidatedTab.disabled) {
        return;
    }

    elements.shoppingConsolidatedWrapper.hidden = !consolidated;
    elements.shoppingDetailWrapper.hidden = consolidated;

    for (const [button, active] of [
        [elements.shoppingConsolidatedTab, consolidated],
        [elements.shoppingDetailTab, !consolidated]
    ]) {
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('button-primary', active);
        button.classList.toggle('button-secondary', !active);
    }
}


const commercialUnits = new Set([
    'GRAM', 'KILOGRAM', 'MILLILITER', 'LITER', 'UNIT'
]);

const crcFormatter = new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency: 'CRC',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

function canSearchShoppingPrice(ingredient) {
    return Boolean(
        ingredient.name &&
        ingredient.sourcePositions?.length &&
        Number(ingredient.requiredQuantity) > 0 &&
        !ingredient.warnings?.length &&
        commercialUnits.has(ingredient.requiredUnit)
    );
}

function clearShoppingPrice() {
    priceRequest += 1;
    hide(elements.shoppingPriceResults);
    hide(elements.shoppingPriceMessage);
    hide(elements.shoppingPriceSourceDate);
    hide(elements.shoppingPriceNotice);
    elements.shoppingPriceOffers.replaceChildren();
}

function refreshPriceSearchButtons() {
    for (const button of elements.shoppingConsolidatedBody
            .querySelectorAll('[data-price-search]')) {
        button.disabled = priceSearchBusy;
    }
}

function showPriceMessage(message, type = 'success') {
    elements.shoppingPriceMessage.textContent = message;
    elements.shoppingPriceMessage.dataset.type = type;
    show(elements.shoppingPriceMessage);
}

function offerMatches(first, second) {
    if (!first || !second) return false;

    const a = first.offer;
    const b = second.offer;

    return a.sourceUrl === b.sourceUrl &&
        a.retailer === b.retailer &&
        a.productName === b.productName &&
        Number(a.priceCrc) === Number(b.priceCrc) &&
        Number(a.packageQuantity) === Number(b.packageQuantity) &&
        a.packageUnit === b.packageUnit;
}

function addPriceValue(container, label, value) {
    const item = document.createElement('div');
    item.className = 'shopping-price-value';

    const caption = document.createElement('span');
    caption.className = 'muted';
    caption.textContent = label;

    const amount = document.createElement('strong');
    amount.textContent = value;

    item.append(caption, amount);
    container.append(item);
}

function renderShoppingPriceOffer(calculation, comparison) {
    const offer = calculation.offer;

    const card = document.createElement('article');
    card.className = 'shopping-offer-card';

    const heading = document.createElement('h4');
    heading.textContent = offer.productName;

    const retailer = document.createElement('p');
    retailer.className = 'muted';
    retailer.textContent = offer.retailer;

    card.append(heading, retailer);

    const badges = document.createElement('div');
    badges.className = 'shopping-offer-badges';

    for (const [best, label] of [
        [comparison.bestPurchaseOffer, 'Menor desembolso'],
        [comparison.bestConsumedCostOffer, 'Menor costo consumido']
    ]) {
        if (offerMatches(calculation, best)) {
            const badge = document.createElement('span');
            badge.className = 'shopping-offer-badge';
            badge.textContent = label;
            badges.append(badge);
        }
    }

    card.append(badges);

    const values = document.createElement('div');
    values.className = 'shopping-price-values';

    addPriceValue(values, 'Presentación',
        shoppingQuantity(offer.packageQuantity, null, offer.packageUnit));

    addPriceValue(values, 'Precio por paquete',
        crcFormatter.format(offer.priceCrc));

    addPriceValue(values, 'Paquetes necesarios',
        shoppingNumber(calculation.packagesToBuy));

    addPriceValue(values, 'Desembolso de compra',
        crcFormatter.format(calculation.purchaseCostCrc));

    const consumedMin = crcFormatter.format(calculation.consumedCostCrc);
    const consumedMax = crcFormatter.format(calculation.consumedCostMaxCrc);

    addPriceValue(values, 'Costo del ingrediente utilizado',
        consumedMin === consumedMax
            ? consumedMin
            : `${consumedMin} – ${consumedMax}`);

    addPriceValue(values, 'Sobrante respecto a lo requerido',
        shoppingQuantity(
            calculation.surplusQuantity, null, calculation.unit));

    card.append(values);

    try {
        const url = new URL(offer.sourceUrl);

        if (url.protocol === 'https:' && !url.username && !url.password) {
            const link = document.createElement('a');
            link.href = url.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.className = 'shopping-offer-link';
            link.textContent = 'Ver producto en el comercio';
            card.append(link);
        }
    } catch {
        const note = document.createElement('p');
        note.className = 'muted';
        note.textContent = 'Fuente no disponible.';
        card.append(note);
    }

    elements.shoppingPriceOffers.append(card);
}

function renderShoppingPriceResponse(response) {
    const comparison = response.comparison;
    const search = response.search;
    const result = search.result;
    const offers = comparison.comparableOffers || [];

    elements.shoppingPriceOffers.replaceChildren();

    const searchedAt = new Date(result.searchedAt);

    elements.shoppingPriceSourceDate.textContent =
        (search.fromCache
            ? 'Resultado reutilizado sin una nueva búsqueda.'
            : 'Resultado de la búsqueda comercial.') +
        (Number.isNaN(searchedAt.getTime())
            ? ''
            : ' Consultado: ' +
                searchedAt.toLocaleString('es-CR', {
                    timeZone: 'America/Costa_Rica'
                }));

    show(elements.shoppingPriceSourceDate);

    for (const offer of offers) {
        renderShoppingPriceOffer(offer, comparison);
    }

    show(elements.shoppingPriceNotice);

    const warnings = [...(result.warnings || [])];

    if (comparison.rejectedOffers?.length) {
        warnings.push(
            'Se descartaron ofertas con unidades o cantidades incompatibles.'
        );
    }

    if (!offers.length) {
        showPriceMessage(
            'No hay ofertas comerciales compatibles para este ingrediente. ' +
                warnings.join(' '),
            'warning'
        );
    } else if (warnings.length) {
        showPriceMessage(warnings.join(' '), 'warning');
    } else {
        showPriceMessage(
            `Se encontraron ${offers.length} ofertas comparables.`
        );
    }
}

async function handleShoppingPriceSearch(plan, ingredient, button) {
    if (priceSearchBusy || !shoppingRecipeId
            || elements.shoppingResults.hidden
            || !canSearchShoppingPrice(ingredient)) {
        return;
    }

    clearShoppingPrice();

    const request = ++priceRequest;
    const recipeId = shoppingRecipeId;

    priceSearchBusy = true;
    refreshPriceSearchButtons();
    setButtonLoading(button, true, 'Buscando…');

    elements.shoppingPriceTitle.textContent =
        `Precios: ${ingredient.name}`;

    elements.shoppingPriceQuantity.textContent =
        'Cantidad necesaria: ' + shoppingQuantity(
            ingredient.requiredQuantity,
            ingredient.requiredQuantityMax,
            ingredient.requiredUnit);

    show(elements.shoppingPriceResults);
    showPriceMessage('Consultando precios comerciales…');
    elements.shoppingPriceResults.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });

    const payload = {
        people: plan.people,
        baseServings: elements.shoppingBase.readOnly
            ? null
            : plan.baseServings,
        sourcePosition: ingredient.sourcePositions[0],
        expectedName: ingredient.name,
        expectedQuantity: ingredient.requiredQuantity,
        expectedQuantityMax: ingredient.requiredQuantityMax ?? null,
        expectedUnit: ingredient.requiredUnit,
        expectedNotes: ingredient.notes ?? null
    };

    try {
        const response = await searchRecipeShoppingPrice(recipeId, payload);

        if (request !== priceRequest) return;

        renderShoppingPriceResponse(response);

    } catch (error) {
        if (request !== priceRequest) return;

        if (error instanceof AdminApiError && error.isAuthenticationError) {
            showLoggedOutUi('Tu sesión expiró. Inicia sesión nuevamente.');
            return;
        }

        const messages = {
            DISABLED: 'La búsqueda comercial aún está desactivada.',
            QUOTA_EXHAUSTED: 'Se alcanzó el límite de consultas.',
            CONFLICT: 'La receta cambió. Calcula nuevamente los ingredientes.',
            REVIEW_REQUIRED: 'El ingrediente requiere revisión.',
            BAD_REQUEST: 'Revisa los datos del ingrediente.',
            NETWORK_ERROR: 'No se pudo conectar con el servidor.'
        };

        showPriceMessage(
            messages[error.code] ||
                'No se pudo obtener una comparación comercial.',
            'error'
        );
    } finally {
        priceSearchBusy = false;
        setButtonLoading(button, false);
        refreshPriceSearchButtons();
    }
}

elements.shoppingPriceClose.addEventListener('click', clearShoppingPrice);

function renderConsolidatedShopping(plan) {
    elements.shoppingConsolidatedBody.replaceChildren();

    const available = Array.isArray(plan.consolidatedIngredients);

    elements.shoppingConsolidatedTab.disabled = !available;
    elements.shoppingConsolidationUnavailable.hidden = available;

    if (!available) {
        selectShoppingView(false);
        return;
    }

    for (const ingredient of plan.consolidatedIngredients) {
        const row = document.createElement('tr');
        const warnings = ingredient.warnings || [];
        const count = ingredient.sourcePositions?.length || 0;

        const notes = [
            ingredient.notes,
            count > 1 ? `Agrupa ${count} cantidades de la receta.` : '',
            ...warnings.map(code =>
                shoppingWarnings[code] || 'Requiere revisión.')
        ].filter(Boolean).join(' ');

        const values = [
            ingredient.name || 'Sin nombre',
            warnings.length
                ? 'Por revisar'
                : shoppingQuantity(
                    ingredient.requiredQuantity,
                    ingredient.requiredQuantityMax,
                    ingredient.requiredUnit
                ),
            notes || '—'
        ];

        for (const value of values) {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.append(cell);
        }

        if (warnings.length) {
            row.classList.add('shopping-review-row');
        }

        const actionCell = document.createElement('td');

        if (canSearchShoppingPrice(ingredient)) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'button button-secondary';
            button.textContent = 'Buscar precios';
            button.dataset.priceSearch = 'true';
            button.disabled = priceSearchBusy;

            button.addEventListener('click', () => {
                handleShoppingPriceSearch(plan, ingredient, button);
            });

            actionCell.append(button);
        } else {
            const label = document.createElement('span');
            label.className = 'muted';
            label.textContent = 'Requiere revisión';
            actionCell.append(label);
        }

        row.append(actionCell);
        elements.shoppingConsolidatedBody.append(row);
    }

    selectShoppingView(true);
}

function renderShoppingPlan(plan) {
    elements.shoppingTableBody.replaceChildren();

    if (plan.status === 'BASE_SERVINGS_REQUIRED') {
        hide(elements.shoppingResults);
        show(elements.shoppingBaseField);
        show(elements.shoppingYieldWarning);
        elements.shoppingBase.readOnly = false;
        elements.shoppingBase.value = '';
        elements.shoppingBase.required = true;
        showShoppingMessage(
            'Indica para cuántas personas rinde la receta original.',
            'warning'
        );
        return;
    }

    elements.shoppingSummary.textContent =
        `${shoppingNumber(plan.baseServings)} porciones originales → ` +
        `${shoppingNumber(plan.people)} personas. ` +
        `Factor: ${shoppingNumber(plan.scaleFactor)}.`;

    for (const ingredient of plan.ingredients) {
        const row = document.createElement('tr');
        const warnings = ingredient.warnings || [];

        const notes = [
            ingredient.notes,
            ...warnings.map(code =>
                shoppingWarnings[code] || 'Requiere revisión.')
        ].filter(Boolean).join(' ');

        const values = [
            ingredient.name || ingredient.displayText || 'Sin nombre',
            ingredient.originalQuantity == null
                ? ingredient.displayText || 'Por revisar'
                : shoppingQuantity(
                    ingredient.originalQuantity,
                    ingredient.originalQuantityMax,
                    ingredient.originalUnit
                ),
            warnings.length
                ? 'Por revisar'
                : shoppingQuantity(
                    ingredient.requiredQuantity,
                    ingredient.requiredQuantityMax,
                    ingredient.requiredUnit
                ),
            notes || '—'
        ];

        for (const value of values) {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.append(cell);
        }

        if (warnings.length) {
            row.classList.add('shopping-review-row');
        }

        elements.shoppingTableBody.append(row);
    }

    renderConsolidatedShopping(plan);

    show(elements.shoppingResults);

    if (plan.status === 'INGREDIENT_REVIEW_REQUIRED') {
        showShoppingMessage(
            'La lista está incompleta. Revisa los ingredientes señalados antes de comprar.',
            'warning'
        );
    } else {
        showShoppingMessage('Cantidades calculadas correctamente.');
    }
}

async function handleShoppingSubmit(event) {
    event.preventDefault();

    if (!shoppingRecipeId || !elements.shoppingForm.reportValidity()) {
        return;
    }

    clearShoppingPrice();

    const request = ++shoppingRequest;
    const id = shoppingRecipeId;
    const people = elements.shoppingPeople.value;
    const base = elements.shoppingBaseField.hidden ||
        elements.shoppingBase.readOnly
        ? null
        : elements.shoppingBase.value;

    hide(elements.shoppingResults);
    hide(elements.shoppingMessage);

    elements.shoppingPeople.disabled = true;
    elements.shoppingBase.disabled = true;
    setButtonLoading(elements.shoppingCalculate, true, 'Calculando…');

    try {
        const plan = await getRecipeShoppingList(id, people, base);
        if (request !== shoppingRequest) return;

        renderShoppingPlan(plan);
    } catch (error) {
        if (request !== shoppingRequest) return;

        if (error instanceof AdminApiError && error.isAuthenticationError) {
            showLoggedOutUi('Tu sesión expiró. Inicia sesión nuevamente.');
        } else {
            showShoppingMessage(
                'No se pudo calcular la lista. Revisa los datos e inténtalo nuevamente.',
                'error'
            );
        }
    } finally {
        if (request === shoppingRequest) {
            elements.shoppingPeople.disabled = false;
            elements.shoppingBase.disabled = false;
            setButtonLoading(elements.shoppingCalculate, false);

            if (elements.shoppingBase.required && !elements.shoppingBase.value) {
                elements.shoppingBase.focus();
            }
        }
    }
}

elements.shoppingEditYield.addEventListener('click', async () => {
    if (shoppingRecipeId) {
        await openEditEditor(shoppingRecipeId);
        elements.yieldQuantity.focus();
    }
});


elements.shoppingConsolidatedTab.addEventListener('click', () => {
    selectShoppingView(true);
});

elements.shoppingDetailTab.addEventListener('click', () => {
    selectShoppingView(false);
});

elements.shoppingForm.addEventListener('submit', handleShoppingSubmit);

elements.shoppingBack.addEventListener('click', async () => {
    showRecipesView();
    await loadRecipes();
});

for (const input of [elements.shoppingPeople, elements.shoppingBase]) {
    input.addEventListener('input', () => {
        clearShoppingPrice();
        hide(elements.shoppingResults);
        hide(elements.shoppingMessage);
    });
}

initialize();
