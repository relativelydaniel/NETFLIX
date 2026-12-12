import './Hero.css';
import Carousel from 'react-material-ui-carousel';
import { Paper } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons';
import {Link, useNavigate} from "react-router-dom";
import Button from 'react-bootstrap/Button';
import MoviePoster from '../MoviePoster';

const getTrailerId = (trailerLink) => {
    try {
        const url = new URL(trailerLink);
        if (url.hostname === 'youtu.be') {
            return url.pathname.slice(1) || null;
        }
        if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
            return url.searchParams.get('v');
        }
        return null;
    } catch {
        return null;
    }
};

const Hero = ({movies}) => {

    const navigate = useNavigate();

    function reviews(movieId) {
        navigate(`/Reviews/${movieId}`);
    }

    return (
        <div className="movie-carousel-container">
            <Carousel>
                {movies.map((movie) => {
                    const trailerId = getTrailerId(movie.trailerLink);
                    return (
                        <Paper key={movie.imdbId}>
                            <div className="movie-card-container">
                                <div
                                    className="movie-card"
                                    style={{"--img": `url(${movie.backdrops?.[0] || movie.poster || ''})`}}
                                >
                                    <div className="movie-detail">
                                        <div className="movie-poster">
                                            <MoviePoster src={movie.poster} title={movie.title} />
                                        </div>
                                        <div className="movie-title">
                                            <h4>{movie.title}</h4>
                                        </div>
                                        <div className="movie-buttons-container">
                                            {trailerId ? (
                                                <Link
                                                    to={`/Trailer/${trailerId}`}
                                                    aria-label={`Watch ${movie.title} trailer`}
                                                >
                                                    <span className="play-button-icon-container">
                                                        <FontAwesomeIcon className="play-button-icon" icon={faCirclePlay} />
                                                    </span>
                                                </Link>
                                            ) : <span>Trailer unavailable</span>}
                                            <div className="movie-review-button-container">
                                                <Button variant="info" onClick={() => reviews(movie.imdbId)}>
                                                    Reviews
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Paper>
                    );
                })}
            </Carousel>
        </div>
    );
}

export default Hero
