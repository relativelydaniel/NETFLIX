import './App.css';
import api from './api/axiosConfig';
import {useCallback, useEffect, useState} from 'react';
import Layout from './components/Layout';
import {Routes, Route} from 'react-router-dom';
import Home from './components/home/Home';
import Header from './components/header/Header';
import Trailer from './components/trailer/Trailer';
import Reviews from './components/reviews/Reviews';
import NotFound from './components/notFound/NotFound';

function App() {

  const [movies, setMovies] = useState(null);
  const [moviesLoading, setMoviesLoading] = useState(true);
  const [moviesError, setMoviesError] = useState('');
  const [movie, setMovie] = useState();
  const [reviews, setReviews] = useState([]);
  const [movieLoading, setMovieLoading] = useState(true);
  const [movieError, setMovieError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const getMovies = async () => {
      try {
        const response = await api.get('/api/v1/movies', {signal: controller.signal});
        setMovies(Array.isArray(response.data) ? response.data : []);
      } catch {
        if (!controller.signal.aborted) {
          setMoviesError('Unable to load movies. Check the API connection and try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setMoviesLoading(false);
        }
      }
    };

    getMovies();
    return () => controller.abort();
  }, []);

  const getMovieData = useCallback(async (movieId, signal) => {
    setMovieLoading(true);
    setMovieError('');
    setMovie(null);
    setReviews([]);

    try {
      const response = await api.get(`/api/v1/movies/${movieId}`, {signal});
      const singleMovie = response.data;

      if (!singleMovie || !singleMovie.imdbId) {
        setMovieError('This movie could not be found.');
        return;
      }

      setMovie(singleMovie);
      setReviews(Array.isArray(singleMovie.reviews) ? singleMovie.reviews : []);
    } catch {
      if (!signal?.aborted) {
        setMovieError('Unable to load this movie. Check the API connection and try again.');
      }
    } finally {
      if (!signal?.aborted) {
        setMovieLoading(false);
      }
    }
  }, []);

  return (
    <div className="App">
      <Header/>
      <Routes>
          <Route path="/" element={<Layout/>}>
            <Route path="/" element={<Home movies={movies} loading={moviesLoading} error={moviesError} />} ></Route>
            <Route path="/Trailer/:ytTrailerId" element={<Trailer/>}></Route>
            <Route path="/Reviews/:movieId" element={
              <Reviews
                getMovieData={getMovieData}
                movie={movie}
                reviews={reviews}
                setReviews={setReviews}
                loading={movieLoading}
                error={movieError}
              />
            }></Route>
            <Route path="*" element = {<NotFound/>}></Route>
          </Route>
      </Routes>

    </div>
  );
}

export default App;