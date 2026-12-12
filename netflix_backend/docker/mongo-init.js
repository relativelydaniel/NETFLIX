const movies = JSON.parse(cat('/seed/movies.json'));
const movieDocuments = movies.map(({reviewIds, ...movie}) => ({
  ...movie,
  reviews: []
}));
const moviesCollection = db.getSiblingDB('movies').movies;

if (moviesCollection.countDocuments() === 0) {
  moviesCollection.insertMany(movieDocuments);
}
