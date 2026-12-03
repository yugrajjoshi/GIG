import { useState, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  Sparkles,
  Wrench,
  Zap,
  Hammer,
  Paintbrush,
  Wind,
  Truck,
  Trees,
  Star,
  Clock,
  ShieldCheck,
  Users,
  HeartHandshake,
  ArrowRight,
  CheckCircle2,
  X,
  Calendar,
  MapPin,
  PlusCircle,
  SlidersHorizontal,
  LayoutGrid,
} from "lucide-react";
import Navbar from "../../components/ui/navbar";
import { readStoredUser, type StoredUser } from "../../lib/user";

type CategoryId =
  | "all"
  | "cleaning"
  | "plumbing"
  | "electrical"
  | "carpentry"
  | "painting"
  | "appliance"
  | "moving"
  | "gardening";

interface Category {
  id: CategoryId;
  label: string;
  icon: LucideIcon;
}

interface CooperativeGuild {
  id: string;
  name: string;
  specialty: string;
  members: number;
  rating: number;
  workerSharePct: number;
  area: string;
  tagline: string;
}

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  category: Exclude<CategoryId, "all">;
  coopId: string;
  coopName: string;
  price: number;
  duration: string;
  eta: string;
  rating: number;
  reviews: number;
  workerSharePct: number;
  popular?: boolean;
}

interface BookingItem {
  id: string;
  serviceTitle: string;
  coopName: string;
  date: string;
  timeSlot: string;
  address: string;
  price: number;
  status: "Confirmed" | "Worker Assigned" | "Completed" | "Cancelled";
}

const CATEGORIES: Category[] = [
  { id: "all", label: "All Services", icon: LayoutGrid },
  { id: "cleaning", label: "Home Cleaning", icon: Sparkles },
  { id: "plumbing", label: "Plumbing", icon: Wrench },
  { id: "electrical", label: "Electrical", icon: Zap },
  { id: "carpentry", label: "Carpentry", icon: Hammer },
  { id: "painting", label: "Painting", icon: Paintbrush },
  { id: "appliance", label: "AC & Cooling", icon: Wind },
  { id: "moving", label: "Moving & Help", icon: Truck },
  { id: "gardening", label: "Gardening", icon: Trees },
];

const COOPERATIVES: CooperativeGuild[] = [
  {
    id: "coop-shakti",
    name: "Shakti Home Care Co-op",
    specialty: "Deep Cleaning & Sanitization",
    members: 42,
    rating: 4.9,
    workerSharePct: 88,
    area: "Indiranagar & Koramangala",
    tagline: "Women-led eco-friendly home care cooperative.",
  },
  {
    id: "coop-spark",
    name: "Namma Spark Guild",
    specialty: "Electrical & AC Maintenance",
    members: 31,
    rating: 4.8,
    workerSharePct: 87,
    area: "Bengaluru Central & East",
    tagline: "Certified electricians sharing tools and fair wages.",
  },
  {
    id: "coop-sahyadri",
    name: "Sahyadri Fixers Collective",
    specialty: "Plumbing, Carpentry & Paint",
    members: 56,
    rating: 4.9,
    workerSharePct: 89,
    area: "All Neighborhoods",
    tagline: "Master artisans with transparent fixed-rate repairs.",
  },
  {
    id: "coop-green",
    name: "Haritha Urban Roots Co-op",
    specialty: "Balcony Gardens & Shifting",
    members: 24,
    rating: 4.7,
    workerSharePct: 86,
    area: "HSR, Indiranagar & Bandra",
    tagline: "Community growers and careful neighborhood movers.",
  },
];

const SERVICES: ServiceItem[] = [
  {
    id: "srv-1",
    title: "2BHK Eco Deep Cleaning",
    description:
      "Thorough kitchen degreasing, bathroom descaling, floor scrubbing, and non-toxic sanitization by a 2-member co-op team.",
    category: "cleaning",
    coopId: "coop-shakti",
    coopName: "Shakti Home Care Co-op",
    price: 1299,
    duration: "3–4 hrs",
    eta: "Today, 2 hrs",
    rating: 4.9,
    reviews: 318,
    workerSharePct: 88,
    popular: true,
  },
  {
    id: "srv-2",
    title: "Tap, Mixer & Leak Repair",
    description:
      "Precision diagnosis and replacement of leaking taps, sink traps, angle valves, and pipe joints with 30-day warranty.",
    category: "plumbing",
    coopId: "coop-sahyadri",
    coopName: "Sahyadri Fixers Collective",
    price: 299,
    duration: "45 mins",
    eta: "Within 90 mins",
    rating: 4.8,
    reviews: 214,
    workerSharePct: 89,
    popular: true,
  },
  {
    id: "srv-3",
    title: "Switchboard & MCB Diagnostics",
    description:
      "Safe troubleshooting for tripping breakers, modular switch replacements, ceiling fan installation, and earthing checks.",
    category: "electrical",
    coopId: "coop-spark",
    coopName: "Namma Spark Guild",
    price: 349,
    duration: "60 mins",
    eta: "Within 60 mins",
    rating: 4.9,
    reviews: 276,
    workerSharePct: 87,
    popular: true,
  },
  {
    id: "srv-4",
    title: "Split AC Foam-Jet Service",
    description:
      "Deep coil cleaning, filter wash, drain line flushing, and cooling pressure check for peak summer efficiency.",
    category: "appliance",
    coopId: "coop-spark",
    coopName: "Namma Spark Guild",
    price: 549,
    duration: "75 mins",
    eta: "Same Day",
    rating: 4.8,
    reviews: 402,
    workerSharePct: 87,
    popular: true,
  },
  {
    id: "srv-5",
    title: "Furniture Assembly & Hinge Fix",
    description:
      "Door alignment, wardrobe hinge replacement, flat-pack assembly, and custom shelf mounting with dust-free drilling.",
    category: "carpentry",
    coopId: "coop-sahyadri",
    coopName: "Sahyadri Fixers Collective",
    price: 399,
    duration: "60–90 mins",
    eta: "Today",
    rating: 4.7,
    reviews: 149,
    workerSharePct: 89,
  },
  {
    id: "srv-6",
    title: "Single Room Accent Repainting",
    description:
      "Low-VOC washable emulsion touch-ups or full accent wall finish including putty prep and floor masking.",
    category: "painting",
    coopId: "coop-sahyadri",
    coopName: "Sahyadri Fixers Collective",
    price: 1799,
    duration: "1 Day",
    eta: "Tomorrow",
    rating: 4.9,
    reviews: 94,
    workerSharePct: 89,
  },
  {
    id: "srv-7",
    title: "Bathroom & Kitchen Express Clean",
    description:
      "Focused 90-minute sparkle clean targeting tiles, grout, exhaust fans, sink fixtures, and chimney exterior.",
    category: "cleaning",
    coopId: "coop-shakti",
    coopName: "Shakti Home Care Co-op",
    price: 599,
    duration: "90 mins",
    eta: "Within 2 hrs",
    rating: 4.8,
    reviews: 185,
    workerSharePct: 88,
  },
  {
    id: "srv-8",
    title: "Balcony Garden Setup & Pruning",
    description:
      "Organic potting soil refresh, seasonal pruning, pest-safe neem treatment, and drip tray setup for urban balconies.",
    category: "gardening",
    coopId: "coop-green",
    coopName: "Haritha Urban Roots Co-op",
    price: 499,
    duration: "90 mins",
    eta: "Tomorrow",
    rating: 4.8,
    reviews: 112,
    workerSharePct: 86,
  },
  {
    id: "srv-9",
    title: "Local Mini-Shift (2 Helpers)",
    description:
      "Careful packing, loading, and room placement for studio apartments, appliances, or heavy furniture within neighborhood.",
    category: "moving",
    coopId: "coop-green",
    coopName: "Haritha Urban Roots Co-op",
    price: 999,
    duration: "2–3 hrs",
    eta: "Same Day",
    rating: 4.7,
    reviews: 88,
    workerSharePct: 86,
  },
];

const TIME_SLOTS = [
  "09:00 AM - 11:00 AM",
  "11:30 AM - 01:30 PM",
  "02:30 PM - 04:30 PM",
  "05:00 PM - 07:00 PM",
];

const INITIAL_BOOKINGS: BookingItem[] = [
  {
    id: "BK-1042",
    serviceTitle: "Split AC Foam-Jet Service",
    coopName: "Namma Spark Guild",
    date: "Tomorrow",
    timeSlot: "11:30 AM - 01:30 PM",
    address: "Indiranagar, Bengaluru",
    price: 549,
    status: "Worker Assigned",
  },
];

const BOOKINGS_STORAGE_KEY = "coop_customer_bookings_v1";
const CURRENT_YEAR = new Date().getFullYear();

function readStoredBookings(): BookingItem[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return INITIAL_BOOKINGS;
    const parsed = JSON.parse(raw) as BookingItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_BOOKINGS;
  } catch {
    return INITIAL_BOOKINGS;
  }
}

export default function CustomerHome() {
  const navigate = useNavigate();
  const servicesSectionRef = useRef<HTMLElement>(null);
  const bookingsSectionRef = useRef<HTMLDivElement>(null);

  const [user] = useState<StoredUser | null>(() => readStoredUser());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(
    "Indiranagar, Bengaluru"
  );
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [selectedCoopId, setSelectedCoopId] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>(() =>
    readStoredBookings()
  );

  // Booking Modal State
  const [bookingService, setBookingService] = useState<ServiceItem | null>(
    null
  );
  const [bookingDate, setBookingDate] = useState("Today");
  const [bookingSlot, setBookingSlot] = useState(TIME_SLOTS[1]);
  const [bookingAddress, setBookingAddress] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Custom Request Modal State
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customBudget, setCustomBudget] = useState("500");
  const [customNotes, setCustomNotes] = useState("");

  const persistBookings = (updated: BookingItem[]) => {
    setBookings(updated);
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/");
  };

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return SERVICES.filter((service) => {
      const matchesCategory =
        activeCategory === "all" || service.category === activeCategory;
      const matchesCoop =
        !selectedCoopId || service.coopId === selectedCoopId;
      const matchesQuery =
        !query ||
        service.title.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        service.coopName.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query);
      return matchesCategory && matchesCoop && matchesQuery;
    });
  }, [activeCategory, selectedCoopId, searchQuery]);

  const activeBookingsCount = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === "Confirmed" || b.status === "Worker Assigned"
      ).length,
    [bookings]
  );

  const openBookingModal = (service: ServiceItem) => {
    setBookingService(service);
    setBookingDate("Today");
    setBookingSlot(TIME_SLOTS[1]);
    setBookingAddress(selectedLocation);
    setBookingSuccess(false);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingService) return;

    const newBooking: BookingItem = {
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceTitle: bookingService.title,
      coopName: bookingService.coopName,
      date: bookingDate,
      timeSlot: bookingSlot,
      address: bookingAddress.trim() || selectedLocation,
      price: bookingService.price,
      status: "Confirmed",
    };

    persistBookings([newBooking, ...bookings]);
    setBookingSuccess(true);
  };

  const handleCreateCustomRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const parsedPrice = Math.max(199, Number(customBudget) || 500);
    const newBooking: BookingItem = {
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      serviceTitle: customTitle.trim(),
      coopName: "Local Co-op Pool (Matching)",
      date: "Flexible",
      timeSlot: "Next Available",
      address: selectedLocation,
      price: parsedPrice,
      status: "Confirmed",
    };

    persistBookings([newBooking, ...bookings]);
    setCustomTitle("");
    setCustomBudget("500");
    setCustomNotes("");
    setCustomModalOpen(false);
    bookingsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCancelBooking = (id: string) => {
    const updated = bookings.map((b) =>
      b.id === id ? { ...b, status: "Cancelled" as const } : b
    );
    persistBookings(updated);
  };

  const scrollToServices = () => {
    servicesSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToBookings = () => {
    bookingsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const activeCoopFilter = COOPERATIVES.find((c) => c.id === selectedCoopId);

  return (
    <div id="top" className="min-h-screen w-full bg-gray-100 text-gray-800 flex flex-col">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedLocation={selectedLocation}
        onLocationChange={setSelectedLocation}
        activeBookingsCount={activeBookingsCount}
        onScrollToBookings={scrollToBookings}
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10">
        {/* Hero Welcome Banner */}
        <section className="relative overflow-hidden bg-white rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-10">
          {/* Subtle decorative accents matching logo palette */}
          <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-gradient-to-br from-[#07A182]/15 via-[#0047A0]/10 to-orange-400/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-orange-400/10 blur-2xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#052A58]/5 border border-[#052A58]/10 text-[#052A58] text-xs font-semibold">
                <HeartHandshake className="w-4 h-4 text-[#07A182]" />
                <span>Worker-Owned Cooperative Gig Platform</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#052A58] leading-tight">
                {user?.name
                  ? `Welcome back, ${user.name}`
                  : user?.phone
                  ? `Welcome back, ${user.phone}`
                  : "Trusted neighborhood help,"}{" "}
                <span className="text-[#07A182]">owned by the workers</span>{" "}
                who serve you.
              </h1>

              <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
                Book verified local plumbers, cleaners, electricians, and
                artisans in{" "}
                <span className="font-semibold text-gray-700">
                  {selectedLocation}
                </span>
                . Every rupee is transparently split—up to{" "}
                <span className="font-semibold text-[#07A182]">89% goes directly to workers</span>{" "}
                with zero hidden commissions.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={scrollToServices}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-orange-400 hover:bg-orange-500 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition cursor-pointer"
                >
                  <span>Browse Services</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCustomModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-gray-100 hover:bg-gray-200/80 text-[#052A58] font-semibold rounded-xl transition cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-[#07A182]" />
                  <span>Post Custom Job</span>
                </button>
              </div>
            </div>

            {/* Right Trust Metrics Card */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 lg:w-80 shrink-0">
              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#07A182] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#052A58]">
                    88% Avg. Worker Share
                  </p>
                  <p className="text-xs text-gray-500">
                    Fair wages & co-op welfare fund
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#0047A0] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#052A58]">
                    150+ Guild Members
                  </p>
                  <p className="text-xs text-gray-500">
                    Background-verified local pros
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#052A58]">
                    Same-Day Arrival
                  </p>
                  <p className="text-xs text-gray-500">
                    Direct scheduling, no middlemen
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter Strip */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#052A58]">
                Explore by Category
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Select a service type to filter local cooperative offerings
              </p>
            </div>
            {(activeCategory !== "all" || selectedCoopId || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setSelectedCoopId(null);
                  setSearchQuery("");
                }}
                className="text-xs font-semibold text-orange-500 hover:underline cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
            {CATEGORIES.map((category) => {
              const Icon = category.icon;
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  className={`group flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl border transition cursor-pointer ${
                    isActive
                      ? "bg-[#052A58] text-white border-[#052A58] shadow-lg scale-[1.02]"
                      : "bg-white text-gray-700 border-gray-100 shadow-sm hover:shadow-md hover:border-orange-200"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition ${
                      isActive
                        ? "bg-white/15 text-orange-300"
                        : "bg-gray-100 text-[#07A182] group-hover:bg-orange-50 group-hover:text-orange-500"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-center leading-tight">
                    {category.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Services Marketplace Grid */}
        <section ref={servicesSectionRef} className="space-y-5 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-[#052A58]">
                {activeCoopFilter
                  ? `${activeCoopFilter.name} Services`
                  : activeCategory === "all"
                  ? "Popular Cooperative Services"
                  : `${
                      CATEGORIES.find((c) => c.id === activeCategory)?.label
                    } Services`}
              </h2>
              <p className="text-sm text-gray-500">
                Showing {filteredServices.length}{" "}
                {filteredServices.length === 1 ? "service" : "services"} in{" "}
                {selectedLocation}
              </p>
            </div>

            {activeCoopFilter && (
              <button
                type="button"
                onClick={() => setSelectedCoopId(null)}
                className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 shadow-sm cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-orange-500" />
                <span>Guild: {activeCoopFilter.name}</span>
                <X className="w-3.5 h-3.5 text-gray-400" />
              </button>
            )}
          </div>

          {filteredServices.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-12 text-center space-y-3">
              <p className="text-lg font-bold text-gray-800">
                No matching cooperative services found
              </p>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Try clearing your search or category filter, or post a custom job
                request so nearby worker guilds can respond.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("all");
                    setSelectedCoopId(null);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-semibold text-gray-700 transition cursor-pointer"
                >
                  Show All Services
                </button>
                <button
                  type="button"
                  onClick={() => setCustomModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-orange-400 hover:bg-orange-500 text-sm font-semibold text-white shadow-md transition cursor-pointer"
                >
                  Post Custom Job
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <article
                  key={service.id}
                  className="bg-white rounded-3xl shadow-md hover:shadow-xl border border-gray-100 p-6 flex flex-col justify-between transition group"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide bg-[#052A58]/5 text-[#052A58]">
                        {
                          CATEGORIES.find((c) => c.id === service.category)
                            ?.label
                        }
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#07A182]">
                        <HeartHandshake className="w-3 h-3" />
                        {service.workerSharePct}% to worker
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-gray-800 group-hover:text-[#0047A0] transition">
                        {service.title}
                      </h3>
                      <p className="text-xs font-medium text-[#07A182] mt-0.5 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {service.coopName}
                      </p>
                    </div>

                    <p className="text-sm text-gray-500 leading-relaxed">
                      {service.description}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-gray-500 pt-1">
                      <span className="inline-flex items-center gap-1 font-semibold text-gray-700">
                        <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                        {service.rating} ({service.reviews})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        {service.duration}
                      </span>
                      <span className="text-[#07A182] font-medium">
                        ETA: {service.eta}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-gray-400 uppercase font-semibold">
                        Fixed Fair Rate
                      </p>
                      <p className="text-2xl font-extrabold text-[#052A58]">
                        ₹{service.price}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBookingModal(service)}
                      className="px-5 py-2.5 bg-orange-400 hover:bg-orange-500 text-white text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transition cursor-pointer"
                    >
                      Book Now
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Featured Worker Cooperatives + My Bookings */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Worker Cooperatives */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h2 className="text-xl font-bold text-[#052A58]">
                Local Worker Cooperatives
              </h2>
              <p className="text-sm text-gray-500">
                Democratic worker collectives operating in your area
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COOPERATIVES.map((coop) => {
                const isSelected = selectedCoopId === coop.id;
                return (
                  <div
                    key={coop.id}
                    className={`bg-white rounded-2xl p-5 border transition shadow-sm hover:shadow-md flex flex-col justify-between ${
                      isSelected
                        ? "border-orange-400 ring-2 ring-orange-200"
                        : "border-gray-100"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-gray-800 text-base">
                          {coop.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-full shrink-0">
                          <Star className="w-3 h-3 fill-orange-400 text-orange-400" />
                          {coop.rating}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#07A182]">
                        {coop.specialty}
                      </p>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        {coop.tagline}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                      <span className="text-gray-500">
                        {coop.members} worker-owners · {coop.workerSharePct}% share
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCoopId(isSelected ? null : coop.id);
                          scrollToServices();
                        }}
                        className="font-semibold text-[#0047A0] hover:text-orange-500 transition cursor-pointer"
                      >
                        {isSelected ? "Show All" : "View Services →"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* My Bookings */}
          <div
            ref={bookingsSectionRef}
            className="lg:col-span-5 space-y-4 scroll-mt-24"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#052A58]">
                  Your Bookings
                </h2>
                <p className="text-sm text-gray-500">
                  Track scheduled visits & custom requests
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-white border border-gray-200 text-xs font-bold text-[#052A58] shadow-xs">
                {activeBookingsCount} Active
              </span>
            </div>

            <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-5 space-y-3">
              {bookings.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">
                  You have no bookings yet. Pick a service above to get started!
                </p>
              ) : (
                bookings.map((booking) => {
                  const statusColor =
                    booking.status === "Confirmed"
                      ? "bg-emerald-50 text-[#07A182]"
                      : booking.status === "Worker Assigned"
                      ? "bg-blue-50 text-[#0047A0]"
                      : booking.status === "Cancelled"
                      ? "bg-red-50 text-red-500"
                      : "bg-gray-100 text-gray-600";

                  return (
                    <div
                      key={booking.id}
                      className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-mono text-gray-400">
                            {booking.id}
                          </p>
                          <h4 className="font-bold text-gray-800 text-sm">
                            {booking.serviceTitle}
                          </h4>
                          <p className="text-xs text-gray-500">
                            {booking.coopName}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${statusColor}`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {booking.date} · {booking.timeSlot}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" />
                          {booking.address}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-gray-200/70">
                        <span className="font-bold text-sm text-[#052A58]">
                          ₹{booking.price}
                        </span>
                        {booking.status !== "Cancelled" &&
                          booking.status !== "Completed" && (
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(booking.id)}
                              className="text-xs font-medium text-gray-400 hover:text-red-500 transition cursor-pointer"
                            >
                              Cancel booking
                            </button>
                          )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* How Cooperative Model Works Strip */}
        <section className="bg-gradient-to-r from-[#052A58] via-[#0047A0] to-[#028A84] rounded-3xl shadow-xl p-6 sm:p-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-md space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Why Choose Cooperative Gigs
              </p>
              <h2 className="text-2xl font-bold">
                Better quality for you, dignity for workers.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/10">
                <p className="text-orange-300 font-bold text-sm">
                  1. Direct Guild Matching
                </p>
                <p className="text-xs text-white/80 mt-1">
                  Your request goes straight to a neighborhood worker collective.
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/10">
                <p className="text-orange-300 font-bold text-sm">
                  2. Open Wage Split
                </p>
                <p className="text-xs text-white/80 mt-1">
                  See exactly how much reaches the worker and co-op benefits.
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/10">
                <p className="text-orange-300 font-bold text-sm">
                  3. Community Accountability
                </p>
                <p className="text-xs text-white/80 mt-1">
                  Guild members peer-certify workmanship and stand by every job.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-gray-200/80 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <p>
            © {CURRENT_YEAR} Cooperative Gig Platform · Worker-Owned
            Local Services
          </p>
          <p>Fair wages · Transparent pricing · Neighborhood trust</p>
        </div>
      </footer>

      {/* Booking Modal */}
      {bookingService && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setBookingService(null)}
              aria-label="Close booking modal"
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {bookingSuccess ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#07A182] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3
                  id="booking-modal-title"
                  className="text-2xl font-bold text-[#052A58]"
                >
                  Booking Confirmed!
                </h3>
                <p className="text-sm text-gray-500 max-w-sm mx-auto">
                  <span className="font-semibold text-gray-700">
                    {bookingService.coopName}
                  </span>{" "}
                  has received your booking for{" "}
                  <span className="font-semibold text-gray-700">
                    {bookingService.title}
                  </span>{" "}
                  ({bookingDate}, {bookingSlot}).
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingService(null);
                      scrollToBookings();
                    }}
                    className="px-6 py-2.5 bg-orange-400 hover:bg-orange-500 text-white font-semibold rounded-xl shadow-md transition cursor-pointer"
                  >
                    View My Bookings
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#07A182]">
                    {bookingService.coopName}
                  </span>
                  <h3
                    id="booking-modal-title"
                    className="text-xl font-bold text-[#052A58] mt-0.5"
                  >
                    {bookingService.title}
                  </h3>
                </div>

                {/* Transparent Wage Breakdown */}
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                    <span>Transparent Cooperative Breakdown</span>
                    <span className="text-[#052A58] font-bold">
                      Total: ₹{bookingService.price}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-gray-200">
                    <div
                      className="bg-[#07A182]"
                      style={{ width: `${bookingService.workerSharePct}%` }}
                    />
                    <div className="bg-[#0047A0]" style={{ width: "7%" }} />
                    <div className="bg-orange-400 flex-1" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#07A182]" />
                      Worker ({bookingService.workerSharePct}%): ₹
                      {Math.round(
                        (bookingService.price * bookingService.workerSharePct) /
                          100
                      )}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#0047A0]" />
                      Co-op Welfare (7%)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-orange-400" />
                      Platform ({100 - bookingService.workerSharePct - 7}%)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Preferred Day
                    </label>
                    <select
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
                    >
                      <option value="Today">Today</option>
                      <option value="Tomorrow">Tomorrow</option>
                      <option value="This Weekend">This Weekend</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Time Slot
                    </label>
                    <select
                      value={bookingSlot}
                      onChange={(e) => setBookingSlot(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Service Address & Notes
                  </label>
                  <input
                    type="text"
                    value={bookingAddress}
                    onChange={(e) => setBookingAddress(e.target.value)}
                    placeholder="Flat / Street / Landmark"
                    required
                    className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-orange-400 hover:bg-orange-500 text-white font-semibold rounded-xl shadow-md transition cursor-pointer"
                >
                  Confirm Fair-Wage Booking · ₹{bookingService.price}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Post Custom Job Modal */}
      {customModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-job-title"
        >
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setCustomModalOpen(false)}
              aria-label="Close custom job modal"
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleCreateCustomRequest} className="space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#07A182]">
                  Custom Neighborhood Request
                </span>
                <h3
                  id="custom-job-title"
                  className="text-xl font-bold text-[#052A58] mt-0.5"
                >
                  Describe the help you need
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Local cooperatives in {selectedLocation} will claim your job at
                  a fair agreed rate.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Task Title
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., Fix balcony sliding door latch"
                  required
                  className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Estimated Fair Budget (₹)
                </label>
                <input
                  type="number"
                  min={199}
                  value={customBudget}
                  onChange={(e) => setCustomBudget(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-orange-400 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Additional Details
                </label>
                <textarea
                  rows={3}
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Share measurements, preferred timing, or tools needed..."
                  className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-orange-400 outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-orange-400 hover:bg-orange-500 text-white font-semibold rounded-xl shadow-md transition cursor-pointer"
              >
                Submit Request to Local Co-ops
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
