const MOVIES_DATA_URL =
  "https://japceibal.github.io/japflix_api/movies-data.json";
const moviesList = [];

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

  const numStars = getNumberOfStars(movie.vote_average);

  for (let index = 1; index < 6; index++) {
    const star = document.createElement("span");
    star.classList.add("fa", "fa-star");

    if (numStars >= index) star.classList.add("checked");
    divRating.appendChild(star);
  }

  return divRating;
}

/**
 * Muestra las películas que coinciden con la búsqueda
 * Principalmente, la creación de los elementos HTML
 * @param {Object[]} moviesList
 */
function showMovies(moviesList) {
  const albumLista = document.getElementById("lista");
  albumLista.innerHTML = "";

  for (let movie of moviesList) {
    const item = document.createElement("li");

    const divMovie = document.createElement("div");
    divMovie.classList.add("movie-container");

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

const filterItems = (query) => {
  return moviesList.filter(
    (movie) =>
      movie.title.toLowerCase().includes(query.toLowerCase()) ||
      movie.tagline.toLowerCase().includes(query.toLowerCase()) ||
      movie.overview.toLowerCase().includes(query.toLowerCase())||
      movie.genres.some(
        (genre) => genre.name.toLowerCase().includes(query.toLowerCase())
      )
  );
};

document.addEventListener("DOMContentLoaded", (e) => {
  const btnBuscar = document.getElementById("btnBuscar");
  const inputBuscar = document.getElementById("inputBuscar");

  getMovies();

  btnBuscar.addEventListener("click", (e) => {
    const inputValue = inputBuscar.value;
    if (inputValue) {
      const moviesFiltered = filterItems(inputValue);
      showMovies(moviesFiltered);
    } else {
      showMovies(moviesList);
    }
  });
});
