import {fireEvent, render, screen} from '@testing-library/react';
import MoviePoster from './MoviePoster';

test('uses the local placeholder when the remote poster fails', () => {
  render(<MoviePoster src="https://example.com/missing.jpg" title="Example Movie" />);
  const poster = screen.getByRole('img', {name: 'Example Movie poster'});

  fireEvent.error(poster);

  expect(poster).toHaveAttribute('src', '/poster-placeholder.svg');
});
