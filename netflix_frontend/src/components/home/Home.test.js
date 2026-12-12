import {render, screen} from '@testing-library/react';
import Home from './Home';

describe('Home', () => {
  test('shows a loading state while movies are being fetched', () => {
    render(<Home loading movies={null} />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading movies');
  });

  test('shows an API error instead of an empty carousel', () => {
    render(<Home loading={false} error="Could not connect" movies={null} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not connect');
  });

  test('explains when there are no movies to show', () => {
    render(<Home loading={false} movies={[]} />);

    expect(screen.getByText('No movies are available yet.')).toBeInTheDocument();
  });
});
