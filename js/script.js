const MOVIES_DATA_URL =
  "https://japceibal.github.io/japflix_api/movies-data.json";
const moviesList = [];

/**
 * Elementos html
 */
const btnBuscar = document.getElementById("btnBuscar");
const inputBuscar = document.getElementById("inputBuscar");

const dropdownElementList = document.getElementById("dropdownButton");
let offcanvasTop = document.getElementById("offcanvasTop");
const offcanvasTopLabel = document.getElementById("offcanvasTopLabel");
const offcanvasBody = document.getElementById("offcanvasBody");
const movieGenres = document.getElementById("movieGenres");

const yearSpan = document.getElementById("year");
const runtimeSpan = document.getElementById("runtime");
const budgetSpan = document.getElementById("budget");
const revenueSpan = document.getElementById("revenue");

/**
 * Obtener las películas de la URL y agregarlas a una lista
 */
function getMovies() {
  fetch(MOVIES_DATA_URL)
    .then((response) => response.json())
    .then((movies) => {
      movies.forEach((movie) => {
        moviesList.push(movie);
      });
    })
    .catch((error) => console.log(error));
}

/**
 * Llamado de la función anterior
 */
getMovies();

/**
 * Obtener el número de estrellas, en una escala 1-5, que debería tener una película
 * Teniendo en cuenta el voto promedio que está en una escala del 1-10
 * @param {number} voteAverage
 * @returns numStars
 */
function getNumberOfStars(voteAverage) {
  let numStars = voteAverage / 2;
  return numStars;
}

/**
 * Crea el div que contendrá el número de estrellas
 * @param {object} movie
 * @returns
 */
function setStarsRating(movie) {
  const divRating = document.createElement("div");
  divRating.classList.add("rating");

  const numStars = getNumberOfStars(movie.vote_average); // Uso función anterior

  for (let index = 1; index <= 5; index++) { // Crear las 5 estrellas
    const star = document.createElement("span");
    star.classList.add("fa", "fa-star");

    if (numStars >= index) star.classList.add("checked"); // Las "colorea" dependiendo de numStars
    divRating.appendChild(star);
  }
  return divRating;
}

/**
 * Muestra las películas que coinciden con la búsqueda
 * Principalmente, esta función hace la creación de los elementos HTML
 * @param {object[]} moviesList
 */
function showMovies(moviesList) {
  const albumLista = document.getElementById("lista");
  albumLista.innerHTML = "";

  for (let movie of moviesList) {
    const item = document.createElement("li");

    const divMovie = document.createElement("div");
    divMovie.classList.add("movie-container");
    divMovie.setAttribute("id", movie.id);

    const movieTitle = document.createElement("h4");
    movieTitle.innerHTML = movie.title;
    const movieTagline = document.createElement("p");
    movieTagline.innerHTML = movie.tagline;

    const divInfo = document.createElement("div");
    divInfo.classList.add("info");
    divInfo.appendChild(movieTitle);
    divInfo.appendChild(movieTagline);

    const divRating = setStarsRating(movie);

    divMovie.appendChild(divInfo);
    divMovie.appendChild(divRating);

    item.appendChild(divMovie);
    albumLista.appendChild(item);
  }
}

/**
 * Filtrar la lista de películas por un query dado
 * Devuelve un nuevo array con los elementos que coincidan en:
 * - Título
 * - Tagline
 * - Overview
 * - Género (por el nombre)
 * @param {String} query
 * @returns
 */
const filterItems = (query) => {
  return moviesList.filter(
    (movie) =>
      movie.title.toLowerCase().includes(query.toLowerCase()) ||
      movie.tagline.toLowerCase().includes(query.toLowerCase()) ||
      movie.overview.toLowerCase().includes(query.toLowerCase()) ||
      movie.genres.some((genre) =>
        genre.name.toLowerCase().includes(query.toLowerCase())
      )
  );
};

/**
 * Buscar película por medio del id (para traer sus datos)
 * @param {number} id
 * @returns
 */
function getMovieById(id) {
  return moviesList.find((movie) => movie.id === parseInt(id));
}

/**
 * Cuando se haga click sobre el botón de buscar
 * - Filtra
 * - A cada movie-container se le agrega un eventListener para cuando se les hace click
 */
btnBuscar.addEventListener("click", (e) => {
  // Filtrar
  const inputValue = inputBuscar.value;
  if (inputValue) {
    const moviesFiltered = filterItems(inputValue);
    showMovies(moviesFiltered);
  } else {
    showMovies(moviesList);
  }

  // Para desplegar el offCanvas al hacer click sobre una película
  const movies = document.getElementsByClassName("movie-container");
  Array.from(movies).forEach((movie) => {
    movie.addEventListener("click", (e) => {
      localStorage.setItem("movieId", movie.getAttribute("id"));

      e.stopPropagation();
      let bsOffCanvas = new bootstrap.Offcanvas(offcanvasTop);
      bsOffCanvas.show();
    });
  });
});

/**
 * Cuando se despliegue un offcanvas, se agregarán los datos de la película seleccionada
 */
offcanvasTop.addEventListener("show.bs.offcanvas", (e) => {
  const movieId = localStorage.getItem("movieId");
  const movie = getMovieById(movieId);
  if (movie) {
    offcanvasTopLabel.innerHTML = movie.title; // Título
    offcanvasBody.innerHTML = movie.overview; // Resumen

    const genres = movie.genres.map((g) => g.name).toString(); // Lista de géneros a string 
    movieGenres.innerHTML = genres.split(/[ ,]+/).join(' - '); // Para mostrarlos así: Animación - Comedia

    const releaseDate = new Date(movie.release_date); // Transformar a fecha
    yearSpan.innerHTML = releaseDate.getFullYear(); // Obtener solo el año
    
    runtimeSpan.innerHTML = movie.runtime + ' mins'; // Duración en minutos
    budgetSpan.innerHTML = '$' + movie.budget; // Presupuesto
    revenueSpan.innerHTML = '$' + movie.revenue; // Ganancia
  }
});

/**
 * Para que se cierre el dropdown cuando se cierra el offcanvas...
 */
offcanvasTop.addEventListener("hidden.bs.offcanvas", (e) => {  
  const dropdownToggles = offcanvasTop.querySelectorAll('[data-bs-toggle="dropdown"]');

  dropdownToggles.forEach(toggle => {
    const dropdownInstance = bootstrap.Dropdown.getInstance(toggle);
    if (dropdownInstance) {
      dropdownInstance.hide();
    }
  });
})
