import Hero from '../hero/Hero';
import {Alert, Container, Spinner} from 'react-bootstrap';

const Home = ({movies, loading, error}) => {
  if (loading) {
    return (
      <Container className="py-5 text-center" role="status">
        <Spinner animation="border" aria-hidden="true" />
        <p className="mt-3">Loading movies…</p>
      </Container>
    );
  }

  if (error) {
    return <Container className="py-5"><Alert variant="danger" role="alert">{error}</Alert></Container>;
  }

  if (!movies?.length) {
    return <Container className="py-5"><Alert variant="info">No movies are available yet.</Alert></Container>;
  }

  return <Hero movies={movies} />;
}

export default Home
