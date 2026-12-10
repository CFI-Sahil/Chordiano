import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SongListsProvider } from '../context/SongListsContext';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { SongPage } from '../pages/SongPage';
import { loadSongById, songIndex } from '../utils/songLoader';

function renderWithRoute(initialEntry: string) {
  return render(
    <SongListsProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/song/:id" element={<SongPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>
    </SongListsProvider>
  );
}

describe('Chordiano App UI & Integration', () => {
  it('loads all verified songs via loadSongById', async () => {
    expect(songIndex.length).toBeGreaterThan(0);
    for (const entry of songIndex) {
      const parsed = await loadSongById(entry.id);
      expect(parsed).not.toBeNull();
      expect(parsed?.title).toBe(entry.title);
      expect(parsed?.originalKey).toBe(entry.originalKey);
    }
  });

  it('renders homepage with Songbook, song count, and search suggestions', async () => {
    renderWithRoute('/');

    expect(screen.getByText('Your worship chord library')).toBeInTheDocument();
    expect(screen.getByText(`${songIndex.length} songs`)).toBeInTheDocument();
    expect(screen.getByText('Songbook')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/search song title/i);
    fireEvent.focus(searchInput);
    fireEvent.change(searchInput, { target: { value: 'YESHU TERA' } });

    const options = await screen.findAllByRole('option', { name: /Yeshu Tera Naam/i });
    expect(options.length).toBeGreaterThan(0);

    const option = options.find((el) => el.textContent?.startsWith('Yeshu Tera Naamयीशु तेरा नाम')) ?? options[options.length - 1];
    fireEvent.click(option);
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Yeshu Tera Naam' })).toBeInTheDocument();
    });
  });

  it('supports script switching, transposition, capo, and reset on Screen 2', async () => {
    renderWithRoute('/song/yeshu-ke-charno-mein');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Yeshu Ke Charno Mein' })).toBeInTheDocument();
    });

    // Defaults to Roman English lyrics
    expect(screen.getByText(/Haathon ko/i)).toBeInTheDocument();
    expect(screen.getByTestId('current-key')).toHaveTextContent('E');

    // Transpose +1 (E -> F)
    fireEvent.click(screen.getByRole('button', { name: 'Transpose up' }));
    expect(screen.getByTestId('current-key')).toHaveTextContent('F');

    // Switch to Hindi Script
    fireEvent.click(screen.getByRole('button', { name: 'Hindi Script' }));
    expect(screen.getByText(/हाथों को/i)).toBeInTheDocument();

    // Reset (F -> E)
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByTestId('current-key')).toHaveTextContent('E');
  });

  it('renders NotFoundPage for invalid song ID', async () => {
    renderWithRoute('/song/does-not-exist');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Song Not Found' })).toBeInTheDocument();
    });
  });
});
