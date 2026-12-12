import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import api from '../../api/axiosConfig';
import Reviews from './Reviews';

jest.mock('../../api/axiosConfig', () => ({
  post: jest.fn()
}));

const movie = {
  imdbId: 'tt1234567',
  title: 'Example Movie',
  poster: 'https://example.com/poster.jpg',
  reviews: []
};

const renderReviews = (props = {}) => {
  const defaultProps = {
    getMovieData: jest.fn(),
    movie,
    reviews: [],
    setReviews: jest.fn(),
    loading: false,
    error: '',
    ...props
  };

  return {
    ...render(
      <MemoryRouter initialEntries={['/Reviews/tt1234567']}>
        <Routes>
          <Route path="/Reviews/:movieId" element={<Reviews {...defaultProps} />} />
        </Routes>
      </MemoryRouter>
    ),
    ...defaultProps
  };
};

describe('Reviews', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('loads the selected movie and submits a trimmed review', async () => {
    api.post.mockResolvedValue({data: {id: 'review-1', body: 'A great film'}});
    const {getMovieData, setReviews} = renderReviews();
    const textbox = screen.getByRole('textbox');

    expect(getMovieData).toHaveBeenCalledWith(
      'tt1234567',
      expect.objectContaining({aborted: false})
    );

    fireEvent.change(textbox, {target: {value: '  A great film  '}});
    fireEvent.click(screen.getByRole('button', {name: 'Submit review'}));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/api/v1/reviews', {
        reviewBody: 'A great film',
        imdbId: 'tt1234567'
      });
    });

    await waitFor(() => expect(setReviews).toHaveBeenCalled());
    const updateReviews = setReviews.mock.calls[0][0];
    expect(updateReviews([])).toEqual([{id: 'review-1', body: 'A great film'}]);
    await waitFor(() => expect(textbox).toHaveValue(''));
  });

  test('keeps the draft and reports a failed review submission', async () => {
    api.post.mockRejectedValue(new Error('API unavailable'));
    renderReviews();
    const textbox = screen.getByRole('textbox');

    fireEvent.change(textbox, {target: {value: 'Keep this draft'}});
    fireEvent.click(screen.getByRole('button', {name: 'Submit review'}));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your review could not be submitted. Please try again.'
    );
    expect(textbox).toHaveValue('Keep this draft');
  });

  test('does not send an empty review', () => {
    renderReviews();
    fireEvent.change(screen.getByRole('textbox'), {target: {value: '   '}});
    fireEvent.submit(screen.getByRole('button', {name: 'Submit review'}).closest('form'));

    expect(api.post).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Write a review before submitting.');
  });
});
