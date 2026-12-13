import { Copy, MessageSquare, PhoneCall } from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import { useSafeLink } from '../../context/SafeLinkContext';

export function OfflineCallSubpage() {
  const { room, routeString, profile, safeLinkUser, settings, showToast } = useSafeLink();
  const dark = settings.lowGlareDark;

  const callerName = safeLinkUser?.name || profile.studentName;
  const helplineNumber = '7906706679';
  const smsBody = `2AM EMERGENCY HELP NEEDED (${callerName}): ${room.blockName} (${room.blockCode}), Wing ${room.wing}, Floor ${room.floor}, Room ${room.roomNumber} (${routeString}). Please respond urgently.`;

  const whatToSayText = `1. Name: ${callerName}\n2. Problem: [Your 2 A.M. emergency]\n3. Location: ${room.blockName} (${room.blockCode}), Wing ${room.wing}, Floor ${room.floor}, Room ${room.roomNumber}, ${routeString}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatToSayText);
    } catch {
      // clipboard fallback
    }
    showToast('Copied call guide.');
  };

  return (
    <SafeLinkSubpageShell
      title="Offline Call"
      subtitle="No internet needed — direct voice & SMS"
    >
      <div className="space-y-4">
        {/* Bold High-Contrast Primary Call Button (SOS Crimson) */}
        <a
          href={`tel:${helplineNumber}`}
          data-testid="offline-call-helpline"
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#DC2626] px-4 py-5 text-center text-base font-extrabold text-white shadow-sm hover:bg-[#B91C1C] transition"
        >
          <PhoneCall className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Call 24/7 Helpline Now — {helplineNumber}</span>
        </a>

        {/* Clean Offline SMS Button */}
        <a
          href={`sms:${helplineNumber}?body=${encodeURIComponent(smsBody)}`}
          data-testid="offline-sms-helpline"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#111315] px-4 py-4 text-sm font-bold text-white hover:bg-black transition"
        >
          <MessageSquare className="h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
          <span>Send Offline SMS to {helplineNumber}</span>
        </a>

        {/* Compact What to Say on the Call Card */}
        <section
          className={`rounded-2xl border p-4 space-y-3 text-xs ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23] text-white'
              : 'border-[#E2E8E5] bg-white text-[#111315] shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold">What to Say on the Call</h2>
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                dark
                  ? 'border-[#2C3238] bg-[#14171A] text-white'
                  : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
              }`}
            >
              <Copy className="h-3 w-3" aria-hidden="true" />
              Copy
            </button>
          </div>

          <ul className="space-y-2 list-disc pl-5 text-xs leading-relaxed">
            <li>
              <strong>Your Name:</strong> {callerName}
            </li>
            <li>
              <strong>Your Problem:</strong> (fever, injury, safety, panic, etc.)
            </li>
            <li>
              <strong>Your Exact Hostel / Room / Gate:</strong> {room.blockName} ({room.blockCode}),
              Wing {room.wing}, Floor {room.floor}, Room {room.roomNumber} • {routeString}
            </li>
          </ul>
        </section>
      </div>
    </SafeLinkSubpageShell>
  );
}
