// Elementos principales
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const randomBtn = document.getElementById('randomBtn');
const cocktailsGrid = document.getElementById('cocktailsGrid');
const loading = document.getElementById('loading');
const errorAlert = document.getElementById('errorAlert');
const errorMessage = document.getElementById('errorMessage');
const closeAlert = document.getElementById('closeAlert');
const modalOverlay = document.getElementById('modalOverlay');
const modalCustom = document.getElementById('modalCustom');
const modalClose = document.getElementById('modalClose');
const modalBody = document.getElementById('modalBody');

const hamburger = document.getElementById('hamburger');
const menuDropdown = document.getElementById('menuDropdown');

const API_BASE_URL = 'https://www.thecocktaildb.com/api/json/v1/1';

// ---------------- Hamburger (sin Bootstrap) ----------------
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  menuDropdown.classList.toggle('menu-open');
});

// Close menu on link click
menuDropdown.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    menuDropdown.classList.remove('menu-open');
  });
});

// ---------------- Eventos ----------------
searchBtn.addEventListener('click', searchCocktails);
randomBtn.addEventListener('click', getRandomCocktail);
closeAlert.addEventListener('click', hideError);

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

searchInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') searchCocktails();
});

// Inicialización - carga aleatoria
window.addEventListener('load', () => {
  getRandomCocktail();
});

// ---------------- UI Helpers ----------------
function showLoading(){
  // Usamos skeletons
  loading.style.display = 'block';
  // Limpiar resultados previos
  cocktailsGrid.innerHTML = '';
  // Añadir 3 skeletons
  const skeletonRow = document.createElement('div');
  skeletonRow.className = 'skeleton-row';
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('div');
    s.className = 'skeleton-card';
    s.innerHTML = `
      <div class="s-img"></div>
      <div class="s-line"></div>
      <div class="s-line short"></div>
    `;
    skeletonRow.appendChild(s);
  }
  cocktailsGrid.appendChild(skeletonRow);
}

function hideLoading(){
  loading.style.display = 'none';
  // no borramos aquí la grid, solo cuando corresponde
}

// Error alert
function showError(msg){
  errorMessage.textContent = msg;
  errorAlert.style.display = 'block';
  errorAlert.classList.add('show');
  // auto hide
  setTimeout(hideError, 5000);
}
function hideError(){
  errorAlert.classList.remove('show');
  setTimeout(() => {
    errorAlert.style.display = 'none';
  }, 300);
}

// Modal control
function openModalOverlay(){
  modalOverlay.classList.add('show');
  modalOverlay.style.display = 'flex';
}
function closeModal(){
  modalOverlay.classList.remove('show');
  modalOverlay.style.display = 'none';
  // Vaciar contenido (permitido innerHTML para limpiar contenedor)
  modalBody.innerHTML = '';
}

// ---------------- API Calls ----------------
function searchCocktails(){
  const term = searchInput.value.trim();
  if (!term){
    showError('Por favor, introduce un nombre de cóctel.');
    return;
  }

  hideError();
  showLoading();

  fetch(`${API_BASE_URL}/search.php?s=${encodeURIComponent(term)}`)
    .then(res => {
      if (!res.ok) throw new Error('Error de respuesta');
      return res.json();
    })
    .then(data => {
      hideLoading();
      if (!data.drinks){
        cocktailsGrid.innerHTML = ''; // limpiar contenedor
        showError('No se encontraron cócteles con ese término.');
        return;
      }
      displayCocktails(data.drinks);
    })
    .catch(err => {
      hideLoading();
      cocktailsGrid.innerHTML = '';
      showError('Error de conexión. Inténtalo más tarde.');
      console.error(err);
    });
}

function getRandomCocktail(){
  hideError();
  showLoading();

  fetch(`${API_BASE_URL}/random.php`)
    .then(res => {
      if (!res.ok) throw new Error('Error de respuesta');
      return res.json();
    })
    .then(data => {
      hideLoading();
      if (!data.drinks) {
        cocktailsGrid.innerHTML = '';
        showError('No se pudo obtener un cóctel aleatorio.');
        return;
      }
      displayCocktails(data.drinks);
    })
    .catch(err => {
      hideLoading();
      cocktailsGrid.innerHTML = '';
      showError('Error de conexión. Inténtalo más tarde.');
      console.error(err);
    });
}

// ---------------- Render DOM (sin innerHTML salvo para vaciar) ----------------
function displayCocktails(cocktails){
  // Limpiar contenedor (permitido)
  cocktailsGrid.innerHTML = '';

  cocktails.forEach(c => {
    const col = document.createElement('div');
    col.className = 'col-12 col-md-6 col-lg-4';  // 1 / 2 / 3 columnas responsivas


    const card = document.createElement('article');
    card.className = 'cocktail-card';
    card.setAttribute('role', 'article');

    // Imagen contenedor
    const imgWrap = document.createElement('div');
    imgWrap.className = 'card-img-container';
    const img = document.createElement('img');
    img.src = c.strDrinkThumb || 'img/fallback.jpg';
    img.alt = c.strDrink;
    img.loading = 'lazy';
    imgWrap.appendChild(img);
    const overlay = document.createElement('div');
    overlay.className = 'card-overlay';
    imgWrap.appendChild(overlay);

    // Body
    const body = document.createElement('div');
    body.className = 'card-body-custom';

    const title = document.createElement('h3');
    title.className = 'card-title-custom';
    title.textContent = c.strDrink;

    const cat = document.createElement('p');
    cat.className = 'card-category';
    cat.textContent = c.strCategory || 'Sin categoría';

    // Ver más - botón que abre modal; guardamos id en data-attr
    const viewBtn = document.createElement('button');
    viewBtn.className = 'btn-view-more';
    viewBtn.type = 'button';
    viewBtn.textContent = 'Ver más detalles';
    viewBtn.setAttribute('aria-label', `Ver detalles de ${c.strDrink}`);
    viewBtn.addEventListener('click', () => openModalWithCocktail(c.idDrink));

    // Montaje
    body.appendChild(title);
    body.appendChild(cat);
    body.appendChild(viewBtn);

    card.appendChild(imgWrap);
    card.appendChild(body);

    col.appendChild(card);
    cocktailsGrid.appendChild(col);
  });
}

// ---------------- Modal render (sin innerHTML salvo al limpiar) ----------------
function openModalWithCocktail(id){
  showLoading();

  fetch(`${API_BASE_URL}/lookup.php?i=${encodeURIComponent(id)}`)
    .then(res => {
      if (!res.ok) throw new Error('Error de respuesta');
      return res.json();
    })
    .then(data => {
      hideLoading();
      if (!data.drinks || data.drinks.length === 0){
        showError('No se pudieron cargar los detalles.');
        return;
      }
      const cocktail = data.drinks[0];
      displayModal(cocktail);
    })
    .catch(err => {
      hideLoading();
      showError('Error al cargar los detalles del cóctel.');
      console.error(err);
    });
}

function displayModal(cocktail){
  // vaciar contenedor (permitido)
  modalBody.innerHTML = '';

  // Contenedor principal
  const row = document.createElement('div');
  row.className = 'row';

  // Col imagen
  const colImg = document.createElement('div');
  colImg.className = 'col-md-5';
  const img = document.createElement('img');
  img.className = 'modal-image';
  img.src = cocktail.strDrinkThumb || 'img/fallback.jpg';
  img.alt = cocktail.strDrink;
  colImg.appendChild(img);

  // Col info
  const colInfo = document.createElement('div');
  colInfo.className = 'col-md-7';
  const title = document.createElement('h2');
  title.className = 'modal-title-custom';
  title.textContent = cocktail.strDrink;

  // Badges
  const badgesWrap = document.createElement('div');
  badgesWrap.className = 'mb-3';
  const catBadge = document.createElement('span');
  catBadge.className = 'badge-custom badge-category';
  catBadge.textContent = cocktail.strCategory || 'Sin categoría';
  const alcoholBadge = document.createElement('span');
  alcoholBadge.className = 'badge-custom ' + (cocktail.strAlcoholic === 'Alcoholic' ? 'badge-alcoholic' : 'badge-non-alcoholic');
  alcoholBadge.textContent = cocktail.strAlcoholic || 'N/A';
  badgesWrap.appendChild(catBadge);
  badgesWrap.appendChild(alcoholBadge);

  // Ingredientes (lista)
  const ingrTitle = document.createElement('h3');
  ingrTitle.className = 'modal-section-title';
  ingrTitle.textContent = 'Ingredientes';

  const ingrList = document.createElement('ul');
  ingrList.className = 'ingredients-list';

  const ingredients = getIngredients(cocktail);
  ingredients.forEach(it => {
    const li = document.createElement('li');
    li.textContent = (it.measure ? it.measure + ' ' : '') + it.name;
    ingrList.appendChild(li);
  });

  // Instrucciones
  const instTitle = document.createElement('h3');
  instTitle.className = 'modal-section-title';
  instTitle.textContent = 'Instrucciones';
  const instText = document.createElement('p');
  instText.className = 'instructions-text';
  instText.textContent = cocktail.strInstructions || 'Sin instrucciones.';

  // MontajeInfo
  colInfo.appendChild(title);
  colInfo.appendChild(badgesWrap);
  colInfo.appendChild(ingrTitle);
  colInfo.appendChild(ingrList);
  colInfo.appendChild(instTitle);
  colInfo.appendChild(instText);

  row.appendChild(colImg);
  row.appendChild(colInfo);
  modalBody.appendChild(row);

  // mostrar modal
  openModalOverlay();
}

// ---------------- Utilidades ----------------
function getIngredients(cocktail){
  const ingredients = [];
  for (let i = 1; i <= 15; i++){
    const ing = cocktail['strIngredient' + i];
    const measure = cocktail['strMeasure' + i];
    if (ing && ing.trim() !== ''){
      ingredients.push({ name: ing, measure: measure ? measure.trim() : '' });
    }
  }
  return ingredients;
}