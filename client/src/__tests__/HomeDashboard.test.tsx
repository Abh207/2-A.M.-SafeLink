import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { SafeLinkProvider } from '../context/SafeLinkContext';
import { AppRoutes } from '../App';

describe('LPU Touch Dashboard & Mobile SafeLink Hub', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/api/auth/me')) {
          return new Response(
            JSON.stringify({ user: null, csrfToken: null, simulationMode: true }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return new Response(JSON.stringify({ rooms: [], contacts: [], steps: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
  });

  function renderApp(initialPath = '/') {
    return render(
      <MemoryRouter initialEntries={[initialPath]}>
        <AuthProvider>
          <SafeLinkProvider>
            <AppRoutes />
          </SafeLinkProvider>
        </AuthProvider>
      </MemoryRouter>
    );
  }

  it('renders the 13 exact LPU Touch tile names in exact order plus 2 A.M. SafeLink', async () => {
    renderApp('/');

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText("Today's Timetable")).toBeInTheDocument();
    expect(screen.getByText('Your Dost')).toBeInTheDocument();
    expect(
      screen.getByText('Last Date to Clear Next Term Fee: 31st December 2026.')
    ).toBeInTheDocument();

    const expectedLabels = [
      'Announce',
      'Edu Revolution',
      'Fee Statement',
      'Attendance',
      'Assignment',
      'Results',
      'Exams',
      'RMS Status',
      'Practical Feedback',
      'View Marks',
      'Make Up Adjustment',
      'Mess Food Scanner',
      'Time table',
      '2 A.M. SafeLink',
    ];

    const tileButtons = screen.getAllByTestId(/^tile-/);
    expect(tileButtons.map((el) => el.querySelector('span:last-child')?.textContent)).toEqual(
      expectedLabels
    );
  });

  it('customizes optional tiles while keeping 2 A.M. SafeLink pinned', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await screen.findByTestId('add-tiles-button');
    await user.click(screen.getByTestId('add-tiles-button'));
    const dialog = screen.getByRole('dialog', { name: 'Add More Tiles' });
    await user.click(within(dialog).getByRole('button', { name: /Time table/i }));
    await user.click(within(dialog).getByRole('button', { name: 'Done' }));

    expect(screen.queryByTestId('tile-time-table')).not.toBeInTheDocument();
    expect(screen.getByTestId('tile-safelink-entry')).toBeInTheDocument();
  });

  it('navigates to /safelink mobile hub with 9 clean modules, zero QR cards, and working Dark Mode toggle', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(await screen.findByTestId('tile-safelink-entry'));

    expect(await screen.findByText('Campus Emergency')).toBeInTheDocument();
    expect(screen.getByText('Help is one tap away.')).toBeInTheDocument();

    // Removed sections & QR must NOT exist
    expect(screen.queryByText(/CONFIGURED ROOM QR/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Door QR Card/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Need help right now\?/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Safety Resources/i)).not.toBeInTheDocument();
    expect(screen.queryByTestId('safelink-card-settings')).not.toBeInTheDocument();

    // 9 clean remaining SafeLink module cards
    const keptModules = [
      'my-incidents',
      'announcements',
      'responder-desk',
      'emergency-contacts',
      'first-aid-guide',
      'location-guide',
      'my-profile',
      'admin-setup',
      'offline-call',
    ];
    for (const id of keptModules) {
      expect(screen.getByTestId(`safelink-card-${id}`)).toBeInTheDocument();
    }

    // 2 A.M. Dark Mode toggle works
    const toggleBtn = screen.getByTestId('toggle-low-glare-dark');
    await user.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-label', 'Switch to light mode');
  });
});
