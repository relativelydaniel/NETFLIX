import React, {useEffect, useRef, useState} from 'react';
import api from '../../api/axiosConfig';
import {useParams} from 'react-router-dom';
import {Alert, Container, Row, Col, Spinner} from 'react-bootstrap';
import ReviewForm from '../reviewForm/ReviewForm';
import MoviePoster from '../MoviePoster';

const Reviews = ({getMovieData, movie, reviews, setReviews, loading, error}) => {
    const revText = useRef();
    const {movieId} = useParams();
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        getMovieData(movieId, controller.signal);
        return () => controller.abort();
    }, [getMovieData, movieId]);

    const addReview = async (e) => {
        e.preventDefault();
        const reviewBody = revText.current?.value.trim();
        if (!reviewBody) {
            setSubmitError('Write a review before submitting.');
            return;
        }

        setSubmitting(true);
        setSubmitError('');
        try {
            const response = await api.post('/api/v1/reviews', {reviewBody, imdbId: movieId});
            if (!response.data || typeof response.data.body !== 'string') {
                throw new Error('The review response was invalid.');
            }
            setReviews((currentReviews) => [
                ...(Array.isArray(currentReviews) ? currentReviews : []),
                response.data
            ]);
            revText.current.value = '';
        } catch {
            setSubmitError('Your review could not be submitted. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center" role="status">
                <Spinner animation="border" aria-hidden="true" />
                <p className="mt-3">Loading movie and reviews…</p>
            </Container>
        );
    }

    if (error || !movie) {
        return (
            <Container className="py-5">
                <Alert variant="danger" role="alert">{error || 'This movie could not be found.'}</Alert>
            </Container>
        );
    }

    const movieReviews = Array.isArray(reviews) ? reviews : [];

    return (
        <Container>
            <Row>
                <Col><h3>Reviews for {movie.title}</h3></Col>
            </Row>
            <Row className="mt-2">
                <Col>
                    <MoviePoster src={movie.poster} title={movie.title} className="img-fluid" />
                </Col>
                <Col>
                    <ReviewForm
                        handleSubmit={addReview}
                        revText={revText}
                        labelText="Write a review"
                        submitting={submitting}
                    />
                    {submitError && (
                        <Alert className="mt-3" variant="danger" role="alert">
                            {submitError}
                        </Alert>
                    )}
                    <hr />
                    {movieReviews.length === 0
                        ? <p>No reviews yet. Be the first to write one.</p>
                        : movieReviews.map((review, index) => (
                            <article
                                key={review.id || review.created || `${movieId}-review-${index}`}
                                className="mb-3"
                            >
                                <p>{review.body}</p>
                                <hr />
                            </article>
                        ))}
                </Col>
            </Row>
        </Container>
    );
}

export default Reviews
