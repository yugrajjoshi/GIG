import { useState, useRef, useEffect } from "react";
import {
  Search,
  MapPin,
  CalendarCheck,
  User,
  LogOut,
  ChevronDown,
  X,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import logo from "../../assets/logo.svg";
import {
  formatDob,
  getUserInitials,
  type StoredUser,
} from "../../lib/user";

const LOCATIONS = [
  "Indiranagar, Bengaluru",
  "Koramangala, Bengaluru",
  "HSR Layout, Bengaluru",
  "Bandra West, Mumbai",
  "Kothrud, Pune",
];

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedLocation: string;
  onLocationChange: (location: string) => void;
  activeBookingsCount: number;
  onScrollToBookings: () => void;
  user: StoredUser | null;
  onLogout: () => void;
}

export default function Navbar({
  searchQuery,
  onSearchChange,
  selectedLocation,
  onLocationChange,
  activeBookingsCount,
  onScrollToBookings,
  user,
  onLogout,
}: NavbarProps) {
  const [locationOpen, setLocationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const locationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        locationRef.current &&
        !locationRef.current.contains(event.target as Node)
      ) {
        setLocationOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayInitials = getUserInitials(user, "CU");
  const formattedDob = formatDob(user?.dob);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-20">
          {/* Left: Logo + Location Selector */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#top"
              className="flex items-center gap-2 focus:outline-none"
              aria-label="Cooperative Gig Platform Home"
            >
              <img
                src={logo}
                alt="Platform Logo"
                className="h-12 w-12 rounded-xl object-contain"
              />
            </a>

            {/* Location Picker */}
            <div className="relative hidden lg:block" ref={locationRef}>
              <button
                type="button"
                onClick={() => setLocationOpen((prev) => !prev)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-gray-100 hover:bg-gray-200/70 text-gray-700 text-xs font-medium transition cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#07A182] shrink-0" />
                <span className="max-w-[150px] truncate">{selectedLocation}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              {locationOpen && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50">
                  <p className="px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Service Neighborhood
                  </p>
                  {LOCATIONS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        onLocationChange(loc);
                        setLocationOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-orange-50 transition cursor-pointer ${
                        selectedLocation === loc
                          ? "text-orange-500 font-semibold bg-orange-50/50"
                          : "text-gray-700"
                      }`}
                    >
                      <span>{loc}</span>
                      {selectedLocation === loc && (
                        <span className="w-2 h-2 rounded-full bg-orange-400" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Center: Pill Search Bar */}
          <div className="flex-1 max-w-2xl">
            <div className="relative flex items-center w-full h-12 rounded-full bg-gray-50 border border-gray-200 shadow-md focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-400 focus-within:border-transparent transition">
              <Search className="w-4 h-4 text-gray-400 ml-4 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="What help are you looking for?"
                aria-label="What help are you looking for?"
                className="w-full h-full bg-transparent px-3 text-sm text-gray-800 placeholder:text-gray-400 outline-none rounded-full"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="mr-3 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right: Bookings Shortcut & Circular Profile Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onScrollToBookings}
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-full bg-gray-100 hover:bg-orange-50 text-gray-700 hover:text-orange-600 text-sm font-medium transition cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4 text-[#07A182]" />
              <span>Bookings</span>
              {activeBookingsCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-xs font-bold rounded-full bg-orange-400 text-white">
                  {activeBookingsCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-label="Open profile menu"
                className="w-12 h-12 rounded-full bg-gradient-to-br from-[#052A58] to-[#0047A0] text-white font-semibold text-sm shadow-lg hover:shadow-xl hover:scale-[1.03] active:scale-[0.98] transition flex items-center justify-center border-2 border-white ring-1 ring-gray-200 cursor-pointer"
              >
                {user?.name || user?.phone ? (
                  <span>{displayInitials}</span>
                ) : (
                  <User className="w-5 h-5" />
                )}
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50">
                  <div className="px-4 py-3 border-b border-gray-100 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-gray-800 truncate">
                        {user?.name || "Customer Account"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-[#07A182] shrink-0">
                        <ShieldCheck className="w-3 h-3" />
                        Verified
                      </span>
                    </div>
                    {formattedDob ? (
                      <p className="text-xs text-gray-500 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        <span>DOB: {formattedDob}</span>
                      </p>
                    ) : (
                      <p className="text-xs text-gray-500">Customer Member</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onScrollToBookings();
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition cursor-pointer"
                  >
                    <CalendarCheck className="w-4 h-4 text-[#07A182]" />
                    <span>My Bookings ({activeBookingsCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Location Bar */}
        <div className="flex lg:hidden items-center justify-between pb-3 pt-0.5">
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <MapPin className="w-3.5 h-3.5 text-[#07A182]" />
            <select
              value={selectedLocation}
              onChange={(e) => onLocationChange(e.target.value)}
              aria-label="Select neighborhood"
              className="bg-transparent font-medium text-gray-700 outline-none cursor-pointer"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={onScrollToBookings}
            className="text-xs font-semibold text-orange-500 flex items-center gap-1 sm:hidden cursor-pointer"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            Bookings ({activeBookingsCount})
          </button>
        </div>
      </div>
    </header>
  );
}
