import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, MapPin, Save, User, Users } from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import { CAMPUS_AREAS, useSafeLink } from '../../context/SafeLinkContext';
import { useAuth } from '../../context/AuthContext';

export function ProfileSubpage() {
  const { user } = useAuth();
  const {
    room,
    routeString,
    profile,
    safeLinkUser,
    settings,
    updateRoom,
    updateProfile,
    signOutSafeLinkUser,
    showToast,
  } = useSafeLink();
  const dark = settings.lowGlareDark;

  const [studentName, setStudentName] = useState(profile.studentName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [campusArea, setCampusArea] = useState(profile.campusArea || CAMPUS_AREAS[0]);

  const [blockCode, setBlockCode] = useState(room.blockCode);
  const [blockName, setBlockName] = useState(room.blockName);
  const [wing, setWing] = useState(room.wing);
  const [floor, setFloor] = useState(String(room.floor));
  const [roomNumber, setRoomNumber] = useState(room.roomNumber);
  const [nightGate, setNightGate] = useState(room.nightGate);
  const [staircase, setStaircase] = useState(room.staircase);
  const [entranceSide, setEntranceSide] = useState(room.entranceSide);

  const [roommateName, setRoommateName] = useState(profile.roommateName);
  const [roommateRoom, setRoommateRoom] = useState(profile.roommateRoom);
  const [roommatePhone, setRoommatePhone] = useState(profile.roommatePhone);
  const [medicalNotes, setMedicalNotes] = useState(profile.medicalNotes);

  // Sync all fields if auth user signs in/out or profile context changes
  useEffect(() => {
    setStudentName(profile.studentName);
    setEmail(profile.email);
    setPhone(profile.phone);
    setCampusArea(profile.campusArea || CAMPUS_AREAS[0]);
    setBlockCode(room.blockCode);
    setBlockName(room.blockName);
    setWing(room.wing);
    setFloor(String(room.floor));
    setRoomNumber(room.roomNumber);
    setNightGate(room.nightGate);
    setStaircase(room.staircase);
    setEntranceSide(room.entranceSide);
    setRoommateName(profile.roommateName);
    setRoommateRoom(profile.roommateRoom);
    setRoommatePhone(profile.roommatePhone);
    setMedicalNotes(profile.medicalNotes);
  }, [profile, room]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateRoom({
      blockCode: blockCode.trim() || 'BH-6',
      blockName: blockName.trim() || 'Boys Hostel 6',
      wing: wing.trim() || 'B',
      floor: Number(floor) || 2,
      roomNumber: roomNumber.trim() || '214',
      nightGate: nightGate.trim() || 'Gate 2',
      staircase: staircase.trim() || 'Staircase B',
      entranceSide: entranceSide.trim() || 'East Entrance',
    });
    updateProfile({
      studentName: studentName.trim() || 'Hosteller H1',
      email: email.trim(),
      phone: phone.trim(),
      campusArea,
      roommateName: roommateName.trim(),
      roommateRoom: roommateRoom.trim(),
      roommatePhone: roommatePhone.trim(),
      medicalNotes: medicalNotes.trim(),
    });
    showToast('Profile & hostel location saved and synced.');
  };

  const inputCls = `mt-1 w-full rounded-xl border px-3 py-2 text-xs ${
    dark ? 'border-[#2C3238] bg-[#14171A] text-white' : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
  }`;

  return (
    <SafeLinkSubpageShell
      title="My Profile"
      subtitle="Hostel location, contact info & trusted roommate"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {/* Auth Sync Strip */}
        <div
          className={`flex items-center justify-between gap-2 rounded-2xl border p-3 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <span className="truncate">
            {safeLinkUser
              ? `Signed in: ${safeLinkUser.name} (${safeLinkUser.email})`
              : user
                ? `Synced with ${user.name} (${user.email})`
                : 'Device-local profile (optional sign-in available)'}
          </span>
          {safeLinkUser ? (
            <button
              type="button"
              data-testid="profile-signout-btn"
              onClick={signOutSafeLinkUser}
              className="shrink-0 font-bold text-[#DC2626] underline"
            >
              Sign Out
            </button>
          ) : (
            <Link to="/safelink/auth" className="shrink-0 font-bold underline">
              Sign In / Sign Up →
            </Link>
          )}
        </div>

        {/* Saved Hostel & Room Summary Card */}
        <section
          aria-label="Saved Hostel Location Summary"
          className={`rounded-2xl border p-4 space-y-1.5 ${
            dark
              ? 'border-[#4ADE80]/40 bg-[#1B1F23]'
              : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
          }`}
        >
          <div
            className={`text-[10px] font-bold uppercase tracking-wider ${
              dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
            }`}
          >
            Saved Hostel &amp; Night-Gate Location
          </div>
          <div className="text-sm font-extrabold">
            {room.blockName} ({room.blockCode})
          </div>
          <div className="font-semibold">
            Wing {room.wing} • Floor {room.floor} • Room {room.roomNumber}
          </div>
          <div
            className={`flex items-center gap-1.5 font-semibold ${
              dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
            }`}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{routeString}</span>
          </div>
        </section>

        {/* Editable Personal & Location Details */}
        <section
          className={`rounded-2xl border p-4 space-y-3 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <h2 className="text-sm font-bold flex items-center gap-2">
            <User className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`} />
            Personal &amp; Hostel Room Details
          </h2>

          <div>
            <label htmlFor="pf-name" className="block font-semibold">
              Student Name
            </label>
            <input
              id="pf-name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="pf-email" className="block font-semibold">
                Email
              </label>
              <input
                id="pf-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="pf-phone" className="block font-semibold">
                Phone Number
              </label>
              <input
                id="pf-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="pf-area" className="block font-semibold">
              Default Campus Area
            </label>
            <select
              id="pf-area"
              value={campusArea}
              onChange={(e) => setCampusArea(e.target.value)}
              className={inputCls}
            >
              {CAMPUS_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="pf-bname" className="block font-semibold">
                Hostel Name
              </label>
              <input
                id="pf-bname"
                value={blockName}
                onChange={(e) => setBlockName(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="pf-block" className="block font-semibold">
                Block Code
              </label>
              <input
                id="pf-block"
                value={blockCode}
                onChange={(e) => setBlockCode(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="pf-wing" className="block font-semibold">
                Wing
              </label>
              <input
                id="pf-wing"
                value={wing}
                onChange={(e) => setWing(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="pf-floor" className="block font-semibold">
                Floor
              </label>
              <input
                id="pf-floor"
                type="number"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="pf-room" className="block font-semibold">
                Room Number
              </label>
              <input
                id="pf-room"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="pf-gate" className="block font-semibold">
                Open Night Gate
              </label>
              <input
                id="pf-gate"
                value={nightGate}
                onChange={(e) => setNightGate(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="pf-stair" className="block font-semibold">
                Staircase
              </label>
              <input
                id="pf-stair"
                value={staircase}
                onChange={(e) => setStaircase(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="pf-side" className="block font-semibold">
                Staircase Side
              </label>
              <input
                id="pf-side"
                value={entranceSide}
                onChange={(e) => setEntranceSide(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </section>

        {/* Trusted Roommate / Floor Peer Volunteer */}
        <section
          className={`rounded-2xl border p-4 space-y-3 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Users className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`} />
            Trusted Roommate / Peer Volunteer
          </h2>
          <div>
            <label htmlFor="pf-rm-name" className="block font-semibold">
              Peer Name
            </label>
            <input
              id="pf-rm-name"
              value={roommateName}
              onChange={(e) => setRoommateName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="pf-rm-room" className="block font-semibold">
                Peer Room
              </label>
              <input
                id="pf-rm-room"
                value={roommateRoom}
                onChange={(e) => setRoommateRoom(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="pf-rm-phone" className="block font-semibold">
                Peer Phone (Demo)
              </label>
              <input
                id="pf-rm-phone"
                value={roommatePhone}
                onChange={(e) => setRoommatePhone(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </section>

        {/* Medical Notes */}
        <section
          className={`rounded-2xl border p-4 space-y-2 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <label htmlFor="pf-med" className="block text-sm font-bold">
            Quick Medical Notes (Allergies, Asthma, Blood Group)
          </label>
          <textarea
            id="pf-med"
            rows={2}
            value={medicalNotes}
            onChange={(e) => setMedicalNotes(e.target.value)}
            className={inputCls}
          />
          <p className={`flex items-center gap-1.5 text-[11px] font-medium ${dark ? 'text-[#4ADE80]' : 'text-[#15803D]'}`}>
            <Lock className="h-3.5 w-3.5 shrink-0" />
            Stored locally on this device only.
          </p>
        </section>

        <button
          type="submit"
          data-testid="save-profile-btn"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#111315] px-4 py-3 text-xs font-bold text-white hover:bg-black"
        >
          <Save className="h-4 w-4 text-[#4ADE80]" />
          Save Profile
        </button>
      </form>
    </SafeLinkSubpageShell>
  );
}
