import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SongListActionModal } from '../components/SongListActionModal';
import { SongListsProvider } from '../context/SongListsContext';
import { HomePage } from '../pages/HomePage';
import { ListPage } from '../pages/ListPage';
import { SongPage } from '../pages/SongPage';
import { getSongIndex } from '../utils/songLoader';

function renderApp(initialRoute = '/') {
  return render(
    <SongListsProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/song/:id" element={<SongPage />} />
          <Route path="/list/:id" element={<ListPage />} />
        </Routes>
        <SongListActionModal />
      </MemoryRouter>
    </SongListsProvider>,
  );
}

describe('Personal Song Lists / Worship Setlists', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('creates lists, toggles + and - dynamically inside SongPage, and handles multi-list removal', async () => {
    const firstSong = getSongIndex()[0];
    renderApp(`/song/${firstSong.id}`);

    // 1. Click + inside SongPage when no lists exist -> create "Sunday Worship"
    const addBtn = await screen.findByRole('button', { name: `Add ${firstSong.title} to list` });
    fireEvent.click(addBtn);

    const modalInput = screen.getByPlaceholderText(/Sunday Worship/i);
    fireEvent.change(modalInput, { target: { value: 'Sunday Worship' } });
    fireEvent.click(screen.getByRole('button', { name: /Create & Add/i }));

    // Button should now switch to Remove state (−)
    const removeBtn = screen.getByRole('button', { name: `Remove ${firstSong.title} from list` });
    expect(removeBtn).toBeInTheDocument();

    // 2. Navigate back to Home, create a second list "Youth Meeting" from My Lists
    fireEvent.click(screen.getByRole('button', { name: 'Go back' }));
    fireEvent.click(screen.getByRole('button', { name: /New List/i }));
    const createInput = screen.getByPlaceholderText(/Sunday Worship, Youth Meeting/i);
    fireEvent.change(createInput, { target: { value: 'Youth Meeting' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    // Add same song to Youth Meeting via ListPage
    fireEvent.click(screen.getByRole('link', { name: /Youth Meeting/i }));
    fireEvent.click(screen.getByRole('button', { name: '+ Add Songs' }));
    const addButtons = screen.getAllByRole('button', { name: /^Add$/i });
    fireEvent.click(addButtons[0]);

    // Open the song again from Youth Meeting
    fireEvent.click(screen.getByRole('link', { name: new RegExp(firstSong.title, 'i') }));

    // 3. Click − when song is in 2 lists -> shows selection dialog
    const removeFromSongPage = await screen.findByRole('button', {
      name: `Remove ${firstSong.title} from list`,
    });
    fireEvent.click(removeFromSongPage);
    expect(
      screen.getByText('Which list would you like to remove this song from?'),
    ).toBeInTheDocument();

    // Remove from Sunday Worship -> song remains in Youth Meeting so button stays Remove (−)
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /Sunday Worship/i }));
    const stillInListBtn = screen.getByRole('button', {
      name: `Remove ${firstSong.title} from list`,
    });
    expect(stillInListBtn).toBeInTheDocument();

    // 4. Click − when song is in 1 list -> removes directly and flips back to Add (+)
    fireEvent.click(stillInListBtn);
    const backToPlusBtn = screen.getByRole('button', {
      name: `Add ${firstSong.title} to list`,
    });
    expect(backToPlusBtn).toBeInTheDocument();
  }, 15000);

  it('supports automatic sequence numbering, reordering, renaming, and deleting without affecting catalogue', () => {
    const songs = getSongIndex();
    const s1 = songs[0];
    const s2 = songs[1];
    const s3 = songs[2];

    localStorage.setItem(
      'chordkey.personalSongLists',
      JSON.stringify([
        {
          id: 'list-1',
          name: 'Praise Set',
          songIds: [s1.id, s2.id, s3.id],
          createdAt: '2026-12-04T00:00:00.000Z',
          updatedAt: '2026-12-04T00:00:00.000Z',
        },
      ]),
    );

    renderApp('/list/list-1');

    // Sequence numbers 1, 2, 3
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();

    // Remove middle song (s2) via 3-dot menu + confirmation -> remaining become 1, 2
    fireEvent.click(screen.getByRole('button', { name: `Actions for ${s2.title}` }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[1]);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.queryByText('3')).not.toBeInTheDocument();

    // Move s3 up via 3-dot menu -> s3 becomes 1
    fireEvent.click(screen.getByRole('button', { name: `Actions for ${s3.title}` }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Move Up' })[1]);
    const saved = JSON.parse(localStorage.getItem('chordkey.personalSongLists') || '[]');
    expect(saved[0].songIds).toEqual([s3.id, s1.id]);

    // Rename list
    fireEvent.click(screen.getByRole('button', { name: 'Rename' }));
    fireEvent.change(screen.getByLabelText('List name'), {
      target: { value: 'Sunday Morning' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('heading', { name: 'Sunday Morning' })).toBeInTheDocument();

    // Delete list -> navigates home, catalogue still has all songs
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete List' }));
    expect(screen.getByText(`${songs.length} songs`)).toBeInTheDocument();
  });
});
