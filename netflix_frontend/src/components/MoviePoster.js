const PLACEHOLDER_POSTER = '/poster-placeholder.svg';

const MoviePoster = ({src, title, className}) => {
    const handleError = (event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = PLACEHOLDER_POSTER;
    };

    return (
        <img
            src={src || PLACEHOLDER_POSTER}
            alt={`${title || 'Movie'} poster`}
            className={className}
            loading="lazy"
            onError={handleError}
        />
    );
};

export default MoviePoster;
