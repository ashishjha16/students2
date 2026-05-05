import type { Class, Student } from "@/context/AppContext";

export const DIVISION_FILTER_ALL = "all" as const;

const CID_PREFIX = "cid:";
const PAIR_SEP = "\u001f"; // unlikely in division names

export function classFilterValue(classId: string) {
  return `${CID_PREFIX}${classId}`;
}

export function parseClassIdFromDivisionValue(value: string): string | null {
  if (value.startsWith(CID_PREFIX)) {
    return value.slice(CID_PREFIX.length);
  }
  return null;
}

function normalizeDivision(value: string) {
  return value.trim().toLowerCase();
}

export function pairFilterValue(year: Student["year"], division: string) {
  return `pair:${year}${PAIR_SEP}${division.trim()}`;
}

function parsePairFilterValue(value: string): { year: Student["year"]; division: string } | null {
  if (!value.startsWith("pair:")) {
    return null;
  }
  const rest = value.slice("pair:".length);
  const idx = rest.indexOf(PAIR_SEP);
  if (idx === -1) {
    return null;
  }
  const year = rest.slice(0, idx) as Student["year"];
  const division = rest.slice(idx + PAIR_SEP.length);
  return { year, division };
}

export interface DivisionSelectOption {
  value: string;
  label: string;
}

/** Division dropdown options from existing class rows only. */
export function buildDivisionSelectOptions(
  classes: Class[],
  _students: Student[],
  selectedYear: Student["year"] | "all",
): DivisionSelectOption[] {
  const classOptions = classes
    .filter((c) => (selectedYear === "all" ? true : c.year === selectedYear))
    .map((c) => ({
      value: classFilterValue(c.id),
      label: selectedYear === "all" ? `${c.year} — ${c.division}` : c.division,
    }));
  return classOptions;
}

export function studentMatchesYearAndDivisionFilter(
  student: Student,
  selectedYear: Student["year"] | "all",
  divisionValue: string,
  classes: Class[],
): boolean {
  const matchesYear = selectedYear === "all" ? true : student.year === selectedYear;

  if (divisionValue === DIVISION_FILTER_ALL) {
    return matchesYear;
  }

  const classId = parseClassIdFromDivisionValue(divisionValue);
  if (classId) {
    const cls = classes.find((c) => c.id === classId);
    if (!cls) {
      return false;
    }
    if (selectedYear !== "all" && cls.year !== selectedYear) {
      return false;
    }
    const sameClass = student.classId === cls.id;
    const samePair =
      student.year === cls.year &&
      normalizeDivision(student.division) === normalizeDivision(cls.division);
    const inThisClass = sameClass || samePair;
    if (selectedYear === "all") {
      return inThisClass;
    }
    return matchesYear && inThisClass;
  }

  const pair = parsePairFilterValue(divisionValue);
  if (pair) {
    const matchesPair =
      student.year === pair.year &&
      normalizeDivision(student.division) === normalizeDivision(pair.division);
    if (selectedYear === "all") {
      return matchesPair;
    }
    return student.year === selectedYear && matchesPair;
  }

  // Legacy plain division label
  return (
    matchesYear &&
    normalizeDivision(student.division) === normalizeDivision(divisionValue)
  );
}
