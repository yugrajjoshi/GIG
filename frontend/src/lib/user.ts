export interface StoredUser {
  phone?: string;
  role?: "customer" | "worker" | "cooperative";
  name?: string;
  dob?: string;
}

const USER_STORAGE_KEY = "user";
const PROFILE_BY_PHONE_KEY = "coop_profiles_by_phone_v1";

export function readStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredUser) : null;
  } catch {
    return null;
  }
}

export function readSavedProfileByPhone(
  phone: string
): Pick<StoredUser, "name" | "dob"> | null {
  try {
    const raw = localStorage.getItem(PROFILE_BY_PHONE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, Pick<StoredUser, "name" | "dob">>;
    return map[phone] ?? null;
  } catch {
    return null;
  }
}

export function saveUserWithProfile(user: StoredUser): void {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    if (user.phone && (user.name || user.dob)) {
      const raw = localStorage.getItem(PROFILE_BY_PHONE_KEY);
      const map = raw
        ? (JSON.parse(raw) as Record<string, Pick<StoredUser, "name" | "dob">>)
        : {};
      map[user.phone] = { name: user.name, dob: user.dob };
      localStorage.setItem(PROFILE_BY_PHONE_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getUserInitials(
  user: StoredUser | null,
  fallback = "CO"
): string {
  const name = user?.name?.trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
  if (user?.phone) {
    return user.phone.slice(-2);
  }
  return fallback;
}

export function formatDob(dob?: string): string {
  if (!dob) return "";
  const parsed = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dob;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
