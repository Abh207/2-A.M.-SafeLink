import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Copy, PhoneCall, ShieldCheck, Siren } from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import { apiRequest } from '../../lib/api';
import { useSafeLink } from '../../context/SafeLinkContext';
import type { EmergencyContact } from '../../types';

// Illustrative sample numbers only — NOT real or verified campus emergency lines.
export const FALLBACK_CONTACTS: EmergencyContact[] = [
  {
    id: 'c-1',
    name: 'Campus 24/7 Control Room (Simulation)',
    role: 'CONTROL_ROOM',
    phoneNumber: '+91 98765 43210',
    hostelBlock: null,
    activeHours: '24/7 Continuous',
    isPrimaryOffline: true,
    isVerified: false,
    isSimulationOnly: true,
  },
  {
    id: 'c-2',
    name: 'Rakesh Kumar — Hostel Night Guard (Simulation)',
    role: 'NIGHT_GUARD',
    phoneNumber: '+91 98765 43212',
    hostelBlock: 'BH-6',
    activeHours: '10:00 PM – 6:00 AM',
    isPrimaryOffline: false,
    isVerified: false,
    isSimulationOnly: true,
  },
  {
    id: 'c-3',
    name: 'BH-6 Hostel Warden / Caretaker Desk (Simulation)',
    role: 'WARDEN',
    phoneNumber: '+91 98765 43211',
    hostelBlock: 'BH-6',
    activeHours: '24/7 On-Call',
    isPrimaryOffline: false,
    isVerified: false,
    isSimulationOnly: true,
  },
  {
    id: 'c-4',
    name: 'Uni-Health Centre / Standby Ambulance (Simulation)',
    role: 'UNI_HEALTH',
    phoneNumber: '+91 98765 43213',
    hostelBlock: null,
    activeHours: '24/7 Standby',
    isPrimaryOffline: false,
    isVerified: false,
    isSimulationOnly: true,
  },
];

const LEGACY_PLACEHOLDER_MAP: Record<string, string> = {
  '+91-0000-000-200': '+91 98765 43210',
  '+91-0000-000-202': '+91 98765 43211',
  '+91-0000-000-201': '+91 98765 43212',
  '+91-0000-000-203': '+91 98765 43213',
};

function normalizeContactNumbers(list: EmergencyContact[]): EmergencyContact[] {
  return list.map((c) => ({
    ...c,
    phoneNumber: LEGACY_PLACEHOLDER_MAP[c.phoneNumber] || c.phoneNumber,
  }));
}

export function ContactsSubpage() {
  const { settings, showToast } = useSafeLink();
  const dark = settings.lowGlareDark;

  const [contacts, setContacts] = useState<EmergencyContact[]>(FALLBACK_CONTACTS);

  useEffect(() => {
    apiRequest<{ contacts: EmergencyContact[] }>('/api/contacts/public')
      .then((res) => {
        if (res.contacts?.length > 0) {
          setContacts(normalizeContactNumbers(res.contacts));
        }
      })
      .catch(() => {});
  }, []);

  const handleCopyNumber = async (num: string) => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(num);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const el = document.createElement('textarea');
        el.value = num;
        el.setAttribute('readonly', '');
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      } catch {
        // ignore fallback failures
      }
    }

    showToast('Phone number copied!');
  };

  const handleCallClick = (contact: EmergencyContact) => {
    if (contact.isSimulationOnly || !contact.isVerified) {
      showToast(
        'Demo contact only — illustrative number, do not rely on this in a real emergency.'
      );
    }
  };

  return (
    <SafeLinkSubpageShell
      title="Emergency Contacts"
      subtitle="24/7 campus directory (Demo)"
    >
      <div className="space-y-3.5">
        <div
          className={`rounded-2xl border p-3.5 text-xs space-y-2 ${
            dark
              ? 'border-[#4ADE80]/40 bg-[#1B1F23] text-[#4ADE80]'
              : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
          }`}
        >
          <div className="flex items-start gap-2">
            <ShieldCheck
              className={`h-4 w-4 shrink-0 mt-0.5 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
            />
            <span>
              <strong>Alert All at Once:</strong> Starting the Emergency Flow notifies Night Guard, Hostel Warden, and Uni-Health simultaneously.
            </span>
          </div>
          <Link
            to="/safelink/emergency/select-problem"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#DC2626] px-3 py-2 font-bold text-white hover:bg-[#B91C1C]"
          >
            <Siren className="h-3.5 w-3.5" />
            Start Emergency Flow
          </Link>
        </div>

        <div className="space-y-3">
          {contacts.map((c) => {
            const telHref = `tel:${c.phoneNumber.replace(/[^+\d]/g, '')}`;
            const isDemo = c.isSimulationOnly || !c.isVerified;
            return (
              <div
                key={c.id}
                data-testid={`contact-card-${c.id}`}
                className={`rounded-2xl border p-4 space-y-3 ${
                  dark
                    ? 'border-[#2C3238] bg-[#1B1F23]'
                    : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
                      {c.activeHours}
                    </span>
                    <span className="rounded-full bg-[#F2F4F3] px-2 py-0.5 text-[10px] font-semibold text-[#525860]">
                      {c.isVerified ? 'Verified Official' : 'Simulation Placeholder'}
                    </span>
                  </div>
                  <h2 className="mt-2 text-sm font-bold break-words">{c.name}</h2>
                  <div
                    className={`mt-0.5 font-mono text-base font-extrabold tracking-tight break-words ${
                      dark ? 'text-white' : 'text-[#111315]'
                    }`}
                  >
                    {c.phoneNumber}
                  </div>
                  {isDemo && (
                    <p
                      className={`mt-1 flex items-center gap-1 text-[10.5px] ${
                        dark ? 'text-slate-400' : 'text-[#525860]'
                      }`}
                    >
                      <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Demo contact (illustrative number) — do not rely on in an emergency.</span>
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  <a
                    href={telHref}
                    data-testid={`call-contact-${c.id}`}
                    onClick={() => handleCallClick(c)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#111315] py-2.5 text-xs font-bold text-white hover:bg-black"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-[#4ADE80]" />
                    Call Now
                  </a>
                  <button
                    type="button"
                    data-testid={`copy-contact-${c.id}`}
                    onClick={() => handleCopyNumber(c.phoneNumber)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                      dark
                        ? 'border-[#2C3238] bg-[#14171A] text-white'
                        : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
                    }`}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SafeLinkSubpageShell>
  );
}
