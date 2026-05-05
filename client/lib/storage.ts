export const STORAGE_KEYS = {
  students: "students",
  teachers: "teachers",
  classes: "appClasses",
  attendance: "appAttendance",
  leaveRequests: "appLeaveRequests",
  notices: "appNotices",
  results: "appResults",
} as const;

const LEGACY_STORAGE_KEYS = {
  students: "appStudents",
  teachers: "appTeachers",
} as const;

const canUseStorage = () =>
  typeof window !== "undefined" && typeof window.localStorage !== "undefined";

const isDev = () => import.meta.env.DEV;

function debugLog(message: string, payload?: unknown) {
  if (isDev()) {
    console.log(message, payload);
  }
}

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch (error) {
    console.error("Failed to parse localStorage value", error);
    return fallback;
  }
}

export function getStoredArray<T>(key: string, fallback: T[] = []): T[] {
  if (!canUseStorage()) {
    return fallback;
  }

  return safeParse<T[]>(window.localStorage.getItem(key), fallback);
}

export function setStoredArray<T>(key: string, value: T[]) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getStoredItem<T>(key: string, fallback: T): T {
  if (!canUseStorage()) {
    return fallback;
  }

  return safeParse<T>(window.localStorage.getItem(key), fallback);
}

export function setStoredItem<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getLegacyAwareArray<T>(
  key: string,
  legacyKey?: string,
  fallback: T[] = [],
): T[] {
  if (!canUseStorage()) {
    return fallback;
  }

  const currentValue = window.localStorage.getItem(key);
  if (currentValue) {
    return safeParse<T[]>(currentValue, fallback);
  }

  if (legacyKey) {
    const legacyValue = window.localStorage.getItem(legacyKey);
    if (legacyValue) {
      const parsed = safeParse<T[]>(legacyValue, fallback);
      window.localStorage.setItem(key, JSON.stringify(parsed));
      return parsed;
    }
  }

  return fallback;
}

export function createLocalId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadStudents<T>(fallback: T[] = []) {
  const students = getLegacyAwareArray<T>(
    STORAGE_KEYS.students,
    LEGACY_STORAGE_KEYS.students,
    fallback,
  );
  debugLog("students loaded from localStorage", students);
  return students;
}

export function loadTeachers<T>(fallback: T[] = []) {
  const teachers = getLegacyAwareArray<T>(
    STORAGE_KEYS.teachers,
    LEGACY_STORAGE_KEYS.teachers,
    fallback,
  );
  debugLog("teachers loaded from localStorage", teachers);
  return teachers;
}

export function logSignupSaved(kind: "student" | "teacher", payload: unknown) {
  debugLog("signup saved successfully", { kind, payload });
}
