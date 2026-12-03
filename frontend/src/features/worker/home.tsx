import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  Briefcase,
  Search,
  X,
  LogOut,
  ShieldCheck,
  MapPin,
  Clock,
  Wallet,
  Star,
  CheckCircle2,
  Play,
  HeartHandshake,
  Users,
  Wrench,
  Zap,
  Sparkles,
  Hammer,
  Wind,
  LayoutGrid,
  Calendar,
  Award,
  Vote,
  Power,
  ChevronRight,
  User,
} from "lucide-react";
import logo from "../../assets/logo.svg";
import {
  formatDob,
  getUserInitials,
  readStoredUser,
  type StoredUser,
} from "../../lib/user";

type GigCategory =
  | "all"
  | "urgent"
  | "plumbing"
  | "electrical"
  | "cleaning"
  | "carpentry"
  | "appliance";

type JobStatus = "open" | "accepted" | "in_progress" | "completed" | "passed";

interface WorkerJob {
  id: string;
  title: string;
  customerArea: string;
  address: string;
  distanceKm: number;
  category: Exclude<GigCategory, "all" | "urgent">;
  urgent?: boolean;
  date: string;
  timeSlot: string;
  duration: string;
  customerPrice: number;
  workerSharePct: number;
  notes: string;
  status: JobStatus;
}

interface FilterTab {
  id: GigCategory;
  label: string;
  icon: LucideIcon;
}

const FILTER_TABS: FilterTab[] = [
  { id: "all", label: "All Open Gigs", icon: LayoutGrid },
  { id: "urgent", label: "Urgent Today", icon: Clock },
  { id: "plumbing", label: "Plumbing", icon: Wrench },
  { id: "electrical", label: "Electrical", icon: Zap },
  { id: "appliance", label: "AC & Cooling", icon: Wind },
  { id: "carpentry", label: "Carpentry", icon: Hammer },
  { id: "cleaning", label: "Cleaning", icon: Sparkles },
];

const INITIAL_JOBS: WorkerJob[] = [
  {
    id: "GIG-4081",
    title: "Tap, Mixer & Leak Repair",
    customerArea: "Indiranagar 100ft Rd",
    address: "Apt 302, Greenview Residency, 12th Main, Indiranagar",
    distanceKm: 1.2,
    category: "plumbing",
    urgent: true,
    date: "Today",
    timeSlot: "02:30 PM - 04:30 PM",
    duration: "45 mins",
    customerPrice: 299,
    workerSharePct: 89,
    notes: "Kitchen sink mixer cartridge dripping continuously; customer has spare washer.",
    status: "open",
  },
  {
    id: "GIG-4084",
    title: "Switchboard & MCB Diagnostics",
    customerArea: "Koramangala 4th Block",
    address: "14, 5th Cross, Koramangala 4th Block",
    distanceKm: 2.6,
    category: "electrical",
    urgent: true,
    date: "Today",
    timeSlot: "05:00 PM - 07:00 PM",
    duration: "60 mins",
    customerPrice: 349,
    workerSharePct: 88,
    notes: "Main bedroom 16A AC socket MCB keeps tripping after 10 minutes.",
    status: "open",
  },
  {
    id: "GIG-4087",
    title: "Split AC Foam-Jet Service",
    customerArea: "HSR Layout Sector 2",
    address: "Villa 8, Palms Enclave, HSR Sector 2",
    distanceKm: 3.9,
    category: "appliance",
    date: "Tomorrow",
    timeSlot: "11:30 AM - 01:30 PM",
    duration: "75 mins",
    customerPrice: 549,
    workerSharePct: 88,
    notes: "1.5 Ton inverter split AC; outdoor unit accessible from utility balcony.",
    status: "open",
  },
  {
    id: "GIG-4090",
    title: "Furniture Assembly & Hinge Fix",
    customerArea: "Ulsoor Lake View",
    address: "Flat 104, Kensington Terrace, Ulsoor",
    distanceKm: 2.1,
    category: "carpentry",
    date: "Tomorrow",
    timeSlot: "09:00 AM - 11:00 AM",
    duration: "75 mins",
    customerPrice: 399,
    workerSharePct: 89,
    notes: "Two wardrobe soft-close hinges misaligned + 4-tier shoe rack assembly.",
    status: "open",
  },
  {
    id: "GIG-4092",
    title: "Bathroom & Kitchen Express Clean",
    customerArea: "Domlur Layout",
    address: "42, 2nd Stage, Domlur",
    distanceKm: 1.8,
    category: "cleaning",
    date: "Today",
    timeSlot: "05:00 PM - 07:00 PM",
    duration: "90 mins",
    customerPrice: 599,
    workerSharePct: 88,
    notes: "Focus on bathroom glass partition descaling and stove chimney wipe-down.",
    status: "open",
  },
  {
    id: "GIG-4069",
    title: "Wardrobe Lock & Door Alignment",
    customerArea: "Indiranagar 80ft Rd",
    address: "House 19, HAL 2nd Stage, Indiranagar",
    distanceKm: 1.5,
    category: "carpentry",
    date: "Today",
    timeSlot: "11:30 AM - 01:30 PM",
    duration: "60 mins",
    customerPrice: 449,
    workerSharePct: 89,
    notes: "Teak main bedroom door scraping bottom frame; bring wood planer.",
    status: "accepted",
  },
  {
    id: "GIG-4052",
    title: "Ceiling Fan & Regulator Install",
    customerArea: "Koramangala 6th Block",
    address: "B-12, Maple Court, Koramangala",
    distanceKm: 3.1,
    category: "electrical",
    date: "Yesterday",
    timeSlot: "02:30 PM - 04:30 PM",
    duration: "45 mins",
    customerPrice: 399,
    workerSharePct: 88,
    notes: "Replaced stepped regulator and balanced BLDC fan.",
    status: "completed",
  },
];

const WORKER_JOBS_STORAGE_KEY = "coop_worker_jobs_v1";
const WORKER_ONLINE_STORAGE_KEY = "coop_worker_online_v1";
const BASE_WEEKLY_EARNINGS = 5820;
const CURRENT_YEAR = new Date().getFullYear();

function readStoredJobs(): WorkerJob[] {
  try {
    const raw = localStorage.getItem(WORKER_JOBS_STORAGE_KEY);
    if (!raw) return INITIAL_JOBS;
    const parsed = JSON.parse(raw) as WorkerJob[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_JOBS;
  } catch {
    return INITIAL_JOBS;
  }
}

function readOnlineState(): boolean {
  try {
    const raw = localStorage.getItem(WORKER_ONLINE_STORAGE_KEY);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

function calcWorkerPayout(job: WorkerJob): number {
  return Math.round((job.customerPrice * job.workerSharePct) / 100);
}

export default function WorkerHome() {
  const navigate = useNavigate();
  const myJobsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const [user] = useState<StoredUser | null>(() => readStoredUser());
  const [isOnline, setIsOnline] = useState<boolean>(() => readOnlineState());
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<GigCategory>("all");
  const [jobs, setJobs] = useState<WorkerJob[]>(() => readStoredJobs());
  const [inspectJob, setInspectJob] = useState<WorkerJob | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [votedProposal, setVotedProposal] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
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

  const persistJobs = (updated: WorkerJob[]) => {
    setJobs(updated);
    try {
      localStorage.setItem(WORKER_JOBS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const toggleOnline = () => {
    const next = !isOnline;
    setIsOnline(next);
    try {
      localStorage.setItem(WORKER_ONLINE_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    navigate("/");
  };

  const openJobs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (job.status !== "open") return false;
      const matchesTab =
        activeTab === "all"
          ? true
          : activeTab === "urgent"
          ? Boolean(job.urgent)
          : job.category === activeTab;
      const matchesQuery =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.customerArea.toLowerCase().includes(query) ||
        job.notes.toLowerCase().includes(query) ||
        job.category.toLowerCase().includes(query);
      return matchesTab && matchesQuery;
    });
  }, [jobs, activeTab, searchQuery]);

  const myJobs = useMemo(
    () =>
      jobs.filter(
        (job) =>
          job.status === "accepted" ||
          job.status === "in_progress" ||
          job.status === "completed"
      ),
    [jobs]
  );

  const activeJobCount = useMemo(
    () =>
      jobs.filter(
        (job) => job.status === "accepted" || job.status === "in_progress"
      ).length,
    [jobs]
  );

  const completedEarnings = useMemo(
    () =>
      jobs
        .filter((job) => job.status === "completed")
        .reduce((sum, job) => sum + calcWorkerPayout(job), 0),
    [jobs]
  );

  const totalWeeklyTakeHome = BASE_WEEKLY_EARNINGS + completedEarnings;

  const updateJobStatus = (jobId: string, nextStatus: JobStatus) => {
    const updated = jobs.map((job) =>
      job.id === jobId ? { ...job, status: nextStatus } : job
    );
    persistJobs(updated);
    if (inspectJob?.id === jobId) {
      setInspectJob(null);
    }
  };

  const displayInitials = getUserInitials(user, "WK");
  const formattedDob = formatDob(user?.dob);

  return (
    <div className="min-h-screen w-full bg-gray-100 text-gray-800 flex flex-col">
      {/* Sticky Worker Navbar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 h-20">
            {/* Left: Logo + Guild Pill */}
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="#worker-top"
                className="flex items-center gap-2 focus:outline-none"
                aria-label="Worker Portal Home"
              >
                <img
                  src={logo}
                  alt="Platform Logo"
                  className="h-12 w-12 rounded-xl object-contain"
                />
              </a>
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#052A58]/5 border border-[#052A58]/10 text-xs font-semibold text-[#052A58]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#07A182]" />
                <span>Sahyadri Fixers Co-op</span>
              </div>
            </div>

            {/* Center: Pill Search Bar */}
            <div className="flex-1 max-w-xl">
              <div className="relative flex items-center w-full h-12 rounded-full bg-gray-50 border border-gray-200 shadow-md focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-400 focus-within:border-transparent transition">
                <Search className="w-4 h-4 text-gray-400 ml-4 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search nearby gigs, areas, or skills..."
                  aria-label="Search nearby gigs"
                  className="w-full h-full bg-transparent px-3 text-sm text-gray-800 placeholder:text-gray-400 outline-none rounded-full"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="mr-3 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Online Duty Toggle & Profile Dropdown */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleOnline}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition shadow-sm cursor-pointer ${
                  isOnline
                    ? "bg-emerald-50 text-[#07A182] border border-emerald-200 hover:bg-emerald-100"
                    : "bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200"
                }`}
              >
                <Power className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {isOnline ? "Online · Accepting Gigs" : "Offline · Paused"}
                </span>
                <span className="sm:hidden">
                  {isOnline ? "Online" : "Offline"}
                </span>
              </button>

              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  aria-label="Open worker profile menu"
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
                          {user?.name || "Worker-Owner"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 shrink-0">
                          <Briefcase className="w-3 h-3" />
                          Verified
                        </span>
                      </div>
                      {formattedDob ? (
                        <p className="text-xs text-gray-500 flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          <span>DOB: {formattedDob}</span>
                        </p>
                      ) : (
                        <p className="text-xs text-gray-500">
                          Guild Member Session
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        myJobsRef.current?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-[#07A182]" />
                      <span>My Active Jobs ({activeJobCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        handleLogout();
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
        </div>
      </header>

      <main
        id="worker-top"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8"
      >
        {/* Hero & Weekly KPI Summary */}
        <section className="relative overflow-hidden bg-white rounded-3xl shadow-xl border border-gray-100 p-6 sm:p-8 space-y-6">
          <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-gradient-to-br from-orange-400/15 via-[#07A182]/10 to-[#0047A0]/15 blur-2xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-100 text-orange-600 text-xs font-semibold">
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>Worker-Owned Guild · Zero Middleman Cuts</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#052A58]">
                {user?.name
                  ? `Ready for today's shift, ${user.name}`
                  : user?.phone
                  ? `Ready for today's shift, ${user.phone}`
                  : "Welcome to your Cooperative Worker Hub"}
              </h1>
              <p className="text-sm text-gray-500 leading-relaxed">
                {isOnline
                  ? "You are visible to nearby customers in Indiranagar, Koramangala, and HSR. Accept fixed-rate gigs below and keep up to 89% directly."
                  : "You are currently offline. Toggle Online above whenever you want to accept new neighborhood jobs."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() =>
                  myJobsRef.current?.scrollIntoView({ behavior: "smooth" })
                }
                className="inline-flex items-center gap-2 px-5 py-3 bg-orange-400 hover:bg-orange-500 text-white text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transition cursor-pointer"
              >
                <span>My Shift Queue ({activeJobCount})</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Weekly Take-Home</span>
                <Wallet className="w-4 h-4 text-[#07A182]" />
              </div>
              <p className="text-2xl font-extrabold text-[#052A58]">
                ₹{totalWeeklyTakeHome.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] font-semibold text-[#07A182]">
                88.5% avg direct share
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Active Gigs</span>
                <Briefcase className="w-4 h-4 text-orange-500" />
              </div>
              <p className="text-2xl font-extrabold text-[#052A58]">
                {activeJobCount}
              </p>
              <p className="text-[11px] text-gray-500">
                {openJobs.length} open requests nearby
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Peer & Customer Rating</span>
                <Star className="w-4 h-4 fill-orange-400 text-orange-400" />
              </div>
              <p className="text-2xl font-extrabold text-[#052A58]">4.9 ★</p>
              <p className="text-[11px] text-gray-500">
                142 verified jobs completed
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Co-op Dividend Pool</span>
                <Award className="w-4 h-4 text-[#0047A0]" />
              </div>
              <p className="text-2xl font-extrabold text-[#052A58]">₹1,840</p>
              <p className="text-[11px] text-[#0047A0] font-medium">
                Quarterly profit-share accrued
              </p>
            </div>
          </div>
        </section>

        {/* Category / Urgency Filter Strip */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#052A58]">
              Filter Available Gigs
            </h2>
            {(activeTab !== "all" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab("all");
                  setSearchQuery("");
                }}
                className="text-xs font-semibold text-orange-500 hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {FILTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    isActive
                      ? "bg-[#052A58] text-white border-[#052A58] shadow-md"
                      : "bg-white text-gray-700 border-gray-200 hover:border-orange-300"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? "text-orange-300" : "text-[#07A182]"
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Workspace: Open Gigs Feed + My Accepted Jobs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Open Gigs Feed */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#052A58]">
                  Nearby Customer Requests
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  {isOnline
                    ? `${openJobs.length} open gig${
                        openJobs.length === 1 ? "" : "s"
                      } matched to your guild`
                    : "Shift paused — go Online to accept new requests"}
                </p>
              </div>
            </div>

            {openJobs.length === 0 ? (
              <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-10 text-center space-y-3">
                <p className="font-bold text-gray-800">
                  No matching open gigs right now
                </p>
                <p className="text-sm text-gray-500">
                  Clear your filters or check your active shift queue on the
                  right.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("all");
                    setSearchQuery("");
                  }}
                  className="px-5 py-2.5 rounded-xl bg-orange-400 hover:bg-orange-500 text-white text-xs font-semibold shadow-md transition cursor-pointer"
                >
                  Show All Open Gigs
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {openJobs.map((job) => {
                  const takeHome = calcWorkerPayout(job);
                  return (
                    <article
                      key={job.id}
                      className="bg-white rounded-3xl shadow-md hover:shadow-lg border border-gray-100 p-5 sm:p-6 transition space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-mono text-gray-400">
                              {job.id}
                            </span>
                            {job.urgent && (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-600">
                                Urgent Today
                              </span>
                            )}
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize bg-[#052A58]/5 text-[#052A58]">
                              {job.category}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-gray-800">
                            {job.title}
                          </h3>
                        </div>

                        <div className="text-right bg-emerald-50/80 border border-emerald-100 rounded-2xl px-3.5 py-2 shrink-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#07A182]">
                            Your Take-Home ({job.workerSharePct}%)
                          </p>
                          <p className="text-xl font-extrabold text-[#052A58]">
                            ₹{takeHome}
                          </p>
                        </div>
                      </div>

                      <p className="text-sm text-gray-500 leading-relaxed">
                        {job.notes}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#07A182]" />
                          <strong className="text-gray-700">
                            {job.customerArea}
                          </strong>{" "}
                          · {job.distanceKm} km away
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {job.date} · {job.timeSlot}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          Est. {job.duration}
                        </span>
                      </div>

                      <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setInspectJob(job)}
                          className="text-xs font-semibold text-[#0047A0] hover:underline cursor-pointer"
                        >
                          View payout split & address →
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateJobStatus(job.id, "passed")}
                            className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold transition cursor-pointer"
                          >
                            Pass
                          </button>
                          <button
                            type="button"
                            disabled={!isOnline}
                            onClick={() => updateJobStatus(job.id, "accepted")}
                            className="px-5 py-2 rounded-xl bg-orange-400 hover:bg-orange-500 text-white text-xs font-semibold shadow-md transition disabled:opacity-45 cursor-pointer"
                          >
                            Accept Gig
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* My Shift Queue & Cooperative Governance */}
          <div
            ref={myJobsRef}
            className="lg:col-span-5 space-y-6 scroll-mt-24"
          >
            {/* My Accepted / Active / Completed Jobs */}
            <div className="space-y-3">
              <div>
                <h2 className="text-xl font-bold text-[#052A58]">
                  My Shift Queue
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Start accepted jobs and mark completions for instant wallet
                  credit
                </p>
              </div>

              <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-5 space-y-3">
                {myJobs.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">
                    No jobs in your queue yet. Accept a gig from the feed!
                  </p>
                ) : (
                  myJobs.map((job) => {
                    const takeHome = calcWorkerPayout(job);
                    const badgeStyle =
                      job.status === "in_progress"
                        ? "bg-orange-50 text-orange-600"
                        : job.status === "accepted"
                        ? "bg-blue-50 text-[#0047A0]"
                        : "bg-emerald-50 text-[#07A182]";

                    const statusLabel =
                      job.status === "in_progress"
                        ? "In Progress"
                        : job.status === "accepted"
                        ? "Accepted"
                        : "Completed · Paid";

                    return (
                      <div
                        key={job.id}
                        className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-mono text-gray-400">
                              {job.id}
                            </p>
                            <h4 className="font-bold text-sm text-gray-800">
                              {job.title}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {job.address}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${badgeStyle}`}
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>
                            {job.date} · {job.timeSlot}
                          </span>
                          <span className="font-bold text-[#052A58] text-sm">
                            +₹{takeHome}
                          </span>
                        </div>

                        {job.status === "accepted" && (
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-200/70">
                            <button
                              type="button"
                              onClick={() => updateJobStatus(job.id, "open")}
                              className="text-xs font-medium text-gray-400 hover:text-red-500 transition cursor-pointer"
                            >
                              Release back
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateJobStatus(job.id, "in_progress")
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0047A0] hover:bg-[#052A58] text-white text-xs font-semibold transition cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Start Job</span>
                            </button>
                          </div>
                        )}

                        {job.status === "in_progress" && (
                          <div className="flex justify-end pt-2 border-t border-gray-200/70">
                            <button
                              type="button"
                              onClick={() =>
                                updateJobStatus(job.id, "completed")
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#07A182] hover:bg-[#028A84] text-white text-xs font-semibold shadow-sm transition cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Mark Completed</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Guild Governance & Member Perks Card */}
            <div className="bg-gradient-to-br from-[#052A58] to-[#028A84] rounded-3xl shadow-xl p-6 text-white space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-200">
                  <Users className="w-4 h-4" />
                  Guild Governance
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold">
                  1 Member · 1 Vote
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold">
                  Proposal #14: Shared EV Scooter Pool
                </h3>
                <p className="text-xs text-white/80 mt-1 leading-relaxed">
                  Allocate 2% of Q4 cooperative surplus to 6 shared cargo
                  e-scooters for Indiranagar & Koramangala members.
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-emerald-100">
                  {votedProposal ? "42 of 56 votes cast (You voted Yes)" : "41 of 56 votes cast"}
                </span>
                <button
                  type="button"
                  onClick={() => setVotedProposal(true)}
                  disabled={votedProposal}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    votedProposal
                      ? "bg-white/20 text-white cursor-default"
                      : "bg-orange-400 hover:bg-orange-500 text-white shadow-md"
                  }`}
                >
                  <Vote className="w-3.5 h-3.5" />
                  <span>{votedProposal ? "Vote Recorded" : "Vote Yes"}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-gray-200/80 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <p>
            © {CURRENT_YEAR} Cooperative Gig Platform · Worker-Owned Local
            Services
          </p>
          <p>Transparent payouts · Shared ownership · Guild protection</p>
        </div>
      </footer>

      {/* Gig Details & Payout Split Modal */}
      {inspectJob && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gig-detail-title"
        >
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 relative space-y-5">
            <button
              type="button"
              onClick={() => setInspectJob(null)}
              aria-label="Close gig details"
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-mono text-gray-400">
                {inspectJob.id}
              </span>
              <h3
                id="gig-detail-title"
                className="text-xl font-bold text-[#052A58] mt-0.5"
              >
                {inspectJob.title}
              </h3>
              <p className="text-xs text-[#07A182] font-semibold mt-1">
                {inspectJob.customerArea} · {inspectJob.distanceKm} km away
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                <span>Transparent Payout Split</span>
                <span className="text-[#052A58] font-bold">
                  Customer Pays: ₹{inspectJob.customerPrice}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full overflow-hidden flex bg-gray-200">
                <div
                  className="bg-[#07A182]"
                  style={{ width: `${inspectJob.workerSharePct}%` }}
                />
                <div className="bg-[#0047A0]" style={{ width: "7%" }} />
                <div className="bg-orange-400 flex-1" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                <span className="flex items-center gap-1 font-semibold text-[#07A182]">
                  <span className="w-2 h-2 rounded-full bg-[#07A182]" />
                  You ({inspectJob.workerSharePct}%): ₹
                  {calcWorkerPayout(inspectJob)}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#0047A0]" />
                  Co-op Welfare (7%)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-orange-400" />
                  Platform ({100 - inspectJob.workerSharePct - 7}%)
                </span>
              </div>
            </div>

            <div className="space-y-2 text-sm text-gray-600">
              <p>
                <strong className="text-gray-800">Address:</strong>{" "}
                {inspectJob.address}
              </p>
              <p>
                <strong className="text-gray-800">Schedule:</strong>{" "}
                {inspectJob.date} ({inspectJob.timeSlot}) ·{" "}
                {inspectJob.duration}
              </p>
              <p>
                <strong className="text-gray-800">Customer Notes:</strong>{" "}
                {inspectJob.notes}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => updateJobStatus(inspectJob.id, "passed")}
                className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm transition cursor-pointer"
              >
                Pass Gig
              </button>
              <button
                type="button"
                disabled={!isOnline}
                onClick={() => updateJobStatus(inspectJob.id, "accepted")}
                className="flex-2 py-3 rounded-xl bg-orange-400 hover:bg-orange-500 text-white font-semibold text-sm shadow-md transition disabled:opacity-45 cursor-pointer"
              >
                Accept · Earn ₹{calcWorkerPayout(inspectJob)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
