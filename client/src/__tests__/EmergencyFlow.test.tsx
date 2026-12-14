import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { SafeLinkProvider } from '../context/SafeLinkContext';
import { AppRoutes } from '../App';

describe('SafeLink Full Auth Page (/safelink/auth), Global Sync & Emergency Flow', () => {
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
        return new Response(JSON.stringify({ contacts: [], rooms: [], steps: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
  });

  function renderApp(initialPath = '/safelink') {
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

  it('navigates to /safelink/auth, signs up, syncs globally across hub/Profile/Location/OfflineCall/GetHelp, and supports Sign Out + Sign In', async () => {
    const user = userEvent.setup();
    renderApp('/safelink');

    // 1. Click Sign In / Sign Up -> dedicated /safelink/auth page (no modal)
    expect(await screen.findByTestId('navbar-brand-logo')).toHaveAttribute(
      'src',
      `${import.meta.env.BASE_URL}safelink-logo.png`
    );
    await user.click(await screen.findByTestId('navbar-signin-btn'));
    expect(await screen.findByText('Welcome to 2 A.M. SafeLink')).toBeInTheDocument();
    expect(screen.getByTestId('auth-brand-logo')).toHaveAttribute(
      'src',
      `${import.meta.env.BASE_URL}safelink-logo.png`
    );

    // Fill Sign Up form (zero pre-filled dummy values)
    expect(screen.getByLabelText('Full Name')).toHaveValue('');
    await user.type(screen.getByLabelText('Full Name'), 'Abhay Chouhan');
    await user.type(screen.getByLabelText('University Email Address'), 'abhay@campus.edu');
    await user.type(screen.getByLabelText(/Mobile Number/i), '9876543210');
    await user.type(screen.getByLabelText('Password'), 'Secret123');

    await user.selectOptions(screen.getByLabelText('Campus Area'), 'Boys Hostel');
    await user.type(screen.getByLabelText('Hostel Block'), 'BH-4');
    await user.type(screen.getByLabelText('Hostel Name'), 'Boys Hostel 4');
    await user.type(screen.getByLabelText('Wing'), 'A');
    await user.type(screen.getByLabelText('Floor'), '3');
    await user.type(screen.getByLabelText('Room Number'), '308');
    await user.type(screen.getByLabelText('Nearest Open Night Gate'), 'Gate 2');
    await user.type(screen.getByLabelText('Staircase'), 'Staircase A');
    await user.type(screen.getByLabelText('Staircase Side'), 'West Entrance');
    await user.type(screen.getByLabelText('Trusted Roommate Name'), 'Rohan Verma');

    await user.click(screen.getByTestId('signup-submit-btn'));

    // 2. Redirects to /safelink with circular avatar "AC" & updated BH-4 Rm 308 badge
    const avatar = await screen.findByTestId('navbar-profile-avatar');
    expect(avatar).toHaveTextContent('AC');
    expect(screen.getByTestId('hub-room-badge')).toHaveTextContent('BH-4 • Rm 308');
    expect(screen.getByText(/Welcome, Abhay Chouhan! Your details are synced\./i)).toBeInTheDocument();

    // 3. Check Location Guide sync
    await user.click(screen.getByTestId('safelink-card-location-guide'));
    expect(await screen.findByText("Abhay Chouhan's Active Location")).toBeInTheDocument();
    expect(screen.getAllByText(/Boys Hostel 4 \(BH-4\) • Wing A • Floor 3 • Room 308/i).length).toBeGreaterThan(0);

    // 4. Check Offline Call sync
    await user.click(screen.getByRole('link', { name: /back/i }));
    await user.click(await screen.findByTestId('safelink-card-offline-call'));
    expect((await screen.findAllByText(/Abhay Chouhan/)).length).toBeGreaterThan(0);
    expect(screen.getByText(/Boys Hostel 4 \(BH-4\), Wing A, Floor 3, Room 308/i)).toBeInTheDocument();

    // 5. Check Get Help Step 2 auto-fills all profile fields + roommate when signed in & remains editable
    await user.click(screen.getByRole('link', { name: /back/i }));
    await user.click(await screen.findByTestId('start-emergency-flow-btn'));
    await user.click(await screen.findByTestId('problem-card-HIGH_FEVER_DIZZINESS'));
    await user.click(await screen.findByTestId('choice-get-help'));

    expect(await screen.findByLabelText('Student Name')).toHaveValue('Abhay Chouhan');
    expect(screen.getByLabelText('Phone / Contact Number')).toHaveValue('9876543210');
    expect(screen.getByLabelText('Campus Area')).toHaveValue('Boys Hostel');
    expect((screen.getByLabelText('Exact Location Details') as HTMLTextAreaElement).value).toContain('Room 308');
    expect(screen.getByRole('checkbox')).toBeChecked();

    // Verify Reset to Profile & Clear controls + editable field behavior
    await user.click(screen.getByTestId('clear-details-btn'));
    expect(screen.getByLabelText('Student Name')).toHaveValue('');
    await user.click(screen.getByTestId('reset-profile-details-btn'));
    expect(screen.getByLabelText('Student Name')).toHaveValue('Abhay Chouhan');

    // 6. Go to My Profile via circular avatar, test Sign Out & Sign In back
    await user.click(screen.getByRole('link', { name: /Open My Profile/i }));
    expect(await screen.findByLabelText('Student Name')).toHaveValue('Abhay Chouhan');
    await user.click(screen.getByTestId('profile-signout-btn'));

    await user.click(screen.getByRole('link', { name: /back/i }));
    await user.click(await screen.findByTestId('navbar-signin-btn'));
    await user.click(screen.getByRole('tab', { name: 'Sign In' }));

    // Wrong password error
    await user.type(screen.getByLabelText('Email Address'), 'abhay@campus.edu');
    await user.type(screen.getByLabelText('Password'), 'WrongPass');
    await user.click(screen.getByTestId('signin-submit-btn'));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Incorrect email or password/i);

    // Correct password succeeds
    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), 'Secret123');
    await user.click(screen.getByTestId('signin-submit-btn'));

    expect(await screen.findByTestId('navbar-profile-avatar')).toHaveTextContent('AC');
    expect(screen.getByTestId('hub-room-badge')).toHaveTextContent('BH-4 • Rm 308');
  });

  it('supports compact Step 1 Your Location, Detect Location, custom problem, First Aid -> Get Help, 20-min My Incidents & Remove', async () => {
    const user = userEvent.setup();
    renderApp('/safelink/emergency/select-problem');

    // Step 1 should be clean & compact without embedded map
    expect(screen.queryByTestId('lpu-safelink-map')).not.toBeInTheDocument();
    expect(screen.getByTestId('open-campus-map-btn')).toHaveAttribute(
      'href',
      '/safelink/map?from=emergency'
    );
    await user.click(screen.getByTestId('detect-location-btn'));
    expect(screen.getByTestId('found-location-banner')).toHaveTextContent(/Boys Hostel 6/i);

    await user.type(screen.getByLabelText(/Write your own 2 A.M. problem/i), 'Lost room key at 2 AM');
    await user.click(screen.getByTestId('custom-problem-continue'));

    await user.click(await screen.findByTestId('choice-first-aid'));
    expect(await screen.findByRole('heading', { name: 'Lost room key at 2 AM' })).toBeInTheDocument();
    await user.click(screen.getByTestId('still-need-help-btn'));

    await user.type(await screen.findByLabelText('Student Name'), 'Abhay');
    await user.type(screen.getByLabelText('Phone / Contact Number'), '7906706679');
    await user.selectOptions(screen.getByLabelText('Campus Area'), 'Boys Hostel');
    await user.type(screen.getByLabelText('Exact Location Details'), 'BH-6 Wing B Rm 214 Gate 2');
    await user.click(screen.getByTestId('submit-emergency-btn'));

    expect(await screen.findByTestId('submitted-incident-id')).toHaveTextContent('#SL-205');
    expect(screen.getByTestId('receipt-brand-logo')).toHaveAttribute(
      'src',
      `${import.meta.env.BASE_URL}safelink-logo.png`
    );
    expect(screen.getByTestId('submitted-eta').textContent).toMatch(/^(19|20):/);

    await user.click(screen.getByTestId('view-in-incidents-btn'));
    await user.click(await screen.findByTestId('check-progress-#SL-205'));
    expect(await screen.findByTestId('progress-20min-timer')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close progress tracker/i }));

    await user.click(screen.getByTestId('remove-incident-#SL-205'));
    await user.click(screen.getByTestId('confirm-remove-#SL-205'));
    expect(screen.queryByTestId('incident-card-#SL-205')).not.toBeInTheDocument();
  });

  it('opens /safelink/map from Step 1, supports From -> To routing, Swap, step-by-step directions & returns to emergency flow', async () => {
    const user = userEvent.setup();
    renderApp('/safelink/emergency/select-problem');

    await user.click(await screen.findByTestId('open-campus-map-btn'));
    expect(await screen.findByTestId('lpu-safelink-map')).toBeInTheDocument();
    expect(screen.getByTestId('map-selected-title')).toHaveTextContent(/Boys Hostel 6.*Hospital/i);
    expect(screen.getByTestId('route-summary-row')).toHaveTextContent(/min walk/i);
    expect(within(screen.getByTestId('step-by-step-directions')).getAllByRole('listitem').length).toBeGreaterThanOrEqual(3);

    // Pick Block 28 destination via quick pill, tap building 10 on SVG, then Swap
    await user.click(screen.getByTestId('quick-dest-28'));
    expect(screen.getByTestId('map-selected-title')).toHaveTextContent(/Engineering \(Block 28\)/i);

    await user.click(screen.getByTestId('map-building-10'));
    expect(screen.getByTestId('map-selected-title')).toHaveTextContent(/Girls Hostel 2/i);

    await user.click(screen.getByTestId('map-swap-btn'));
    expect(screen.getByTestId('map-selected-title')).toHaveTextContent(/Girls Hostel 2.*Boys Hostel 6/i);

    // Zoom controls work
    await user.click(screen.getByTestId('map-zoom-in'));
    await user.click(screen.getByTestId('map-zoom-out'));
    await user.click(screen.getByTestId('map-recenter'));

    // Return to emergency flow with selected location
    await user.click(screen.getByTestId('map-use-location-for-help-btn'));
    expect(await screen.findByTestId('found-location-banner')).toHaveTextContent(/Girls Hostel 2/i);

    await user.click(screen.getByTestId('problem-card-ACUTE_DISTRESS_PANIC'));
    await user.click(await screen.findByTestId('choice-get-help'));
    expect(await screen.findByLabelText('Exact Location Details')).toHaveValue('');
    await user.click(screen.getByTestId('use-map-location-btn'));
    expect((screen.getByLabelText('Exact Location Details') as HTMLTextAreaElement).value).toContain('Girls Hostel 2');
  });

  it('displays illustrative Indian sample numbers on Emergency Contacts and tests Call Now and Copy per card', async () => {
    const user = userEvent.setup();
    const writeTextSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextSpy },
      configurable: true,
    });

    renderApp('/safelink/contacts');

    expect(await screen.findByText('+91 98765 43210')).toBeInTheDocument();
    expect(screen.getByText('+91 98765 43211')).toBeInTheDocument();
    expect(screen.getByText('+91 98765 43212')).toBeInTheDocument();
    expect(screen.getByText('+91 98765 43213')).toBeInTheDocument();

    // Verify Call Now tel: hrefs match each contact
    expect(screen.getByTestId('call-contact-c-1')).toHaveAttribute('href', 'tel:+919876543210');
    expect(screen.getByTestId('call-contact-c-2')).toHaveAttribute('href', 'tel:+919876543212');
    expect(screen.getByTestId('call-contact-c-3')).toHaveAttribute('href', 'tel:+919876543211');
    expect(screen.getByTestId('call-contact-c-4')).toHaveAttribute('href', 'tel:+919876543213');

    // Verify each Copy button copies its corresponding card number & shows toast
    await user.click(screen.getByTestId('copy-contact-c-3'));
    expect(writeTextSpy).toHaveBeenCalledWith('+91 98765 43211');
    expect(await screen.findByRole('status')).toHaveTextContent('Phone number copied!');

    await user.click(screen.getByTestId('copy-contact-c-4'));
    expect(writeTextSpy).toHaveBeenCalledWith('+91 98765 43213');

    // Verify Call Now on simulation contact warns that it is a demo contact
    await user.click(screen.getByTestId('call-contact-c-1'));
    expect(await screen.findByRole('status')).toHaveTextContent(/Demo contact only/i);
  });
});
