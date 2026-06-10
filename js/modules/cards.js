let allRecipes = [];

export async function loadRecipes() {

  const response = await fetch('./data/recipes.json');
  const recipes = await response.json();

  //guardar array de recetas
  allRecipes = recipes
  renderRecipes(allRecipes);
  document.getElementById('category-filter').addEventListener('change', applyFilters);
  document.getElementById('country-filter').addEventListener('change', applyFilters);
  document.getElementById('search').addEventListener('input', applyFilters);
}


function renderRecipes(recipesToShow) {
  const container = document.getElementById('results');
  container.innerHTML = '';

  recipesToShow.forEach(recipe => {
    const card = document.createElement('div');
    card.className = 'card';

    card.innerHTML = `
      <img src="${recipe.image}" alt="${recipe.name}">
      <h3>${recipe.name}</h3>
      <p><strong>Tipo:</strong> ${recipe.cuisine}</p>
      <p><strong>Tiempo:</strong> ${recipe.time}</p>
      <p><strong>Dificultad:</strong> ${recipe.difficulty}</p>
    `;

    // Botón Ver receta
    const button = document.createElement('button');
    button.textContent = "Ver receta";
    button.addEventListener('click', () => showRecipeDetail(recipe));
    card.appendChild(button);

    container.appendChild(card);
  });

}

export function showRecipeDetail(recipe) {
  const detail = document.getElementById('recipe-detail');
  detail.innerHTML = `
    <div>
      <h2>${recipe.name}</h2>
      <img src="${recipe.image}" alt="${recipe.name}">
      <h3>Ingredientes</h3>
      <ul>${recipe.ingredients.map(i => `<li>${i}</li>`).join('')}</ul>
      <h3>Pasos</h3>
      <ol>${recipe.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <p><strong>Tiempo:</strong> ${recipe.time}</p>
      <p><strong>Dificultad:</strong> ${recipe.difficulty}</p>
      <button id="close-btn">Cerrar</button>
    </div>
  `;

  // Mostrar modal
  detail.classList.add('active');

  // Conectar botón cerrar
  document.getElementById('close-btn').addEventListener('click', closeDetail);
}

function closeDetail() {
  const detail = document.getElementById('recipe-detail');
  detail.classList.remove('active');
}


function applyFilters() {
  // 1. Leo valores del HTML
  const categoryValue = document.getElementById('category-filter').value;
  const countryValue = document.getElementById('country-filter').value;
  const searchValue = document.getElementById('search').value;

  // 2. Filtrar allRecipes
  const filteredRecipes = allRecipes.filter(recipe => {
    const matchesCategory = categoryValue === '' || recipe.category === categoryValue;
    const matchesCountry = countryValue === '' || recipe.country === countryValue;
    const matchesSearch = recipe.name.toLowerCase().includes(searchValue.toLowerCase());
    return matchesCategory && matchesCountry && matchesSearch;
  })



  // 3. Mandar resultado a renderRecipes()
  renderRecipes(filteredRecipes);
}


