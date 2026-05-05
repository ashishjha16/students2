import React, { createContext, useEffect, useMemo, useState } from "react";
import {
  STORAGE_KEYS,
  createLocalId,
  getStoredItem,
  loadStudents,
  loadTeachers,
  logSignupSaved,
  setStoredArray,
  setStoredItem,
} from "@/lib/storage";

// Types
export interface Class {
  id: string;
  year: "First Year" | "Second Year" | "Third Year" | "Final Year";
  division: string;
  classTeacher1Id?: string;
  classTeacher1Name?: string;
  classTeacher2Id?: string;
  classTeacher2Name?: string;
  studentCount: number;
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  prn: string;
  rollNumber: string;
  year: "First Year" | "Second Year" | "Third Year" | "Final Year";
  division: string;
  email: string;
  studentPhone: string;
  parentPhone: string;
  alternateParentPhone: string;
  dateOfBirth: string;
  createdAt: string;
  classId: string;
  className: string;
  attendancePercentage: number;
  password: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  qualification: string;
  experience: string;
  classIds: string[];
  password: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: "present" | "absent";
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  description: string;
  parentPhone: string;
  date: string;
  status: "pending" | "approved" | "denied";
}

export type NoticeAudience = "students" | "teachers" | "both";

export interface NoticeAttachment {
  fileName: string;
  mimeType: string;
  dataUrl: string;
}

export interface Notice {
  id: string;
  title: string;
  description: string;
  audience: NoticeAudience;
  attachment?: NoticeAttachment | null;
  createdAt: string;
}

export interface ResultRecord {
  id: string;
  studentId: string;
  studentName: string;
  year: Student["year"];
  division: string;
  subject: string;
  marksOrGrade: string;
  teacherId: string;
  teacherName: string;
  createdAt: string;
}

export interface AppContextType {
  classes: Class[];
  students: Student[];
  teachers: Teacher[];
  attendance: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  notices: Notice[];
  results: ResultRecord[];

  addClass: (classData: Omit<Class, "id" | "studentCount" | "createdAt">) => void;
  updateClass: (
    classId: string,
    classData: Omit<Class, "id" | "studentCount" | "createdAt">,
  ) => void;
  addStudent: (studentData: Omit<Student, "id">) => void;
  updateStudent: (studentId: string, studentData: Omit<Student, "id">) => void;
  deleteStudent: (studentId: string) => void;
  addAttendance: (record: Omit<AttendanceRecord, "id">) => void;
  applyLeave: (leaveData: Omit<LeaveRequest, "id">) => void;
  approveLeave: (leaveRequestId: string) => void;
  denyLeave: (leaveRequestId: string) => void;
  getClassById: (classId: string) => Class | undefined;
  getStudentsByClass: (classId: string) => Student[];
  getStudentById: (studentId: string) => Student | undefined;
  getAttendanceByStudent: (studentId: string) => AttendanceRecord[];
  getAttendanceByClass: (classId: string, date?: string) => AttendanceRecord[];
  getLeavesByClass: (classId: string) => LeaveRequest[];
  getTeacherById: (teacherId: string) => Teacher | undefined;
  getTeacherByEmail: (email: string) => Teacher | undefined;
  getStudentByEmail: (email: string) => Student | undefined;
  addTeacher: (teacherData: Omit<Teacher, "id">) => void;
  updateTeacher: (teacherId: string, teacherData: Omit<Teacher, "id">) => void;
  deleteTeacher: (teacherId: string) => void;
  assignTeacherToClass: (teacherId: string, classId: string) => void;
  addNotice: (notice: Omit<Notice, "id" | "createdAt">) => void;
  deleteNotice: (noticeId: string) => void;
  getNoticesForPortal: (role: "student" | "teacher") => Notice[];
  addResult: (result: Omit<ResultRecord, "id" | "createdAt">) => void;
}

const DEMO_CLASSES: Class[] = [
  {
    id: "class1",
    year: "First Year",
    division: "Division G",
    classTeacher1Id: "teacher1",
    classTeacher1Name: "Mrs. Sharma",
    studentCount: 45,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
  {
    id: "class2",
    year: "First Year",
    division: "Division A",
    classTeacher1Id: "teacher2",
    classTeacher1Name: "Mr. Patel",
    studentCount: 42,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
  },
  {
    id: "class3",
    year: "Second Year",
    division: "Division B",
    classTeacher1Id: "teacher3",
    classTeacher1Name: "Ms. Gupta",
    studentCount: 40,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

const normalizeClass = (classData: Partial<Class> & { classTeacherId?: string; classTeacherName?: string }): Class => ({
  id: classData.id || createLocalId("class"),
  year: (classData.year as Student["year"]) || "First Year",
  division: classData.division?.trim() || "",
  classTeacher1Id: classData.classTeacher1Id || classData.classTeacherId || "",
  classTeacher1Name: classData.classTeacher1Name || classData.classTeacherName || "",
  classTeacher2Id: classData.classTeacher2Id || "",
  classTeacher2Name: classData.classTeacher2Name || "",
  studentCount: classData.studentCount ?? 0,
  createdAt: classData.createdAt || new Date().toISOString(),
});

const normalizeStudent = (student: Partial<Student>): Student => ({
  id: student.id || createLocalId("student"),
  name: student.name || "",
  prn: student.prn || "",
  rollNumber: student.rollNumber || "",
  year: (student.year as Student["year"]) || "First Year",
  division: student.division || "",
  email: student.email || "",
  studentPhone: student.studentPhone || "",
  parentPhone: student.parentPhone || "",
  alternateParentPhone: student.alternateParentPhone || "",
  dateOfBirth: student.dateOfBirth || "",
  createdAt: student.createdAt || new Date().toISOString(),
  classId: student.classId || "",
  className:
    student.className ||
    [student.year, student.division].filter(Boolean).join(" - "),
  attendancePercentage: student.attendancePercentage ?? 0,
  password: student.password || "",
});

const normalizeTeacher = (teacher: Partial<Teacher>): Teacher => ({
  id: teacher.id || createLocalId("teacher"),
  name: teacher.name || "",
  email: teacher.email || "",
  phone: teacher.phone || "",
  subject: teacher.subject || "",
  qualification: teacher.qualification || "",
  experience: teacher.experience || "",
  classIds: teacher.classIds || [],
  password: teacher.password || "",
  createdAt: teacher.createdAt || new Date().toISOString(),
});

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [classes, setClasses] = useState<Class[]>(() =>
    getStoredItem<Array<Partial<Class> & { classTeacherId?: string; classTeacherName?: string }>>(
      STORAGE_KEYS.classes,
      DEMO_CLASSES,
    ).map(normalizeClass),
  );
  const [students, setStudents] = useState<Student[]>(() =>
    loadStudents<Student>().map(normalizeStudent),
  );
  const [teachers, setTeachers] = useState<Teacher[]>(() =>
    loadTeachers<Teacher>().map(normalizeTeacher),
  );
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(() =>
    getStoredItem<AttendanceRecord[]>(STORAGE_KEYS.attendance, []),
  );
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() =>
    getStoredItem<LeaveRequest[]>(STORAGE_KEYS.leaveRequests, []),
  );
  const [notices, setNotices] = useState<Notice[]>(() =>
    getStoredItem<Notice[]>(STORAGE_KEYS.notices, []),
  );
  const [results, setResults] = useState<ResultRecord[]>(() =>
    getStoredItem<ResultRecord[]>(STORAGE_KEYS.results, []),
  );

  useEffect(() => {
    setClasses((current) => current.map(normalizeClass));
    setStudents((current) => current.map(normalizeStudent));
    setTeachers((current) => current.map(normalizeTeacher));
  }, []);

  useEffect(() => {
    setStudents((current) => {
      let changed = false;
      const next = current.map((s) => {
        if (s.classId) {
          return s;
        }
        const cls = classes.find(
          (c) =>
            c.year === s.year &&
            c.division.trim().toLowerCase() === s.division.trim().toLowerCase(),
        );
        if (!cls) {
          return s;
        }
        changed = true;
        return {
          ...s,
          classId: cls.id,
          className: [s.year, s.division].filter(Boolean).join(" - ") || s.year,
        };
      });
      return changed ? next : current;
    });
  }, [classes]);

  // Persist data to localStorage
  useEffect(() => {
    setStoredItem(STORAGE_KEYS.classes, classes);
  }, [classes]);

  useEffect(() => {
    setStoredArray(STORAGE_KEYS.students, students);
  }, [students]);

  useEffect(() => {
    setStoredArray(STORAGE_KEYS.teachers, teachers);
  }, [teachers]);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.attendance, attendance);
  }, [attendance]);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.leaveRequests, leaveRequests);
  }, [leaveRequests]);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.notices, notices);
  }, [notices]);

  useEffect(() => {
    setStoredItem(STORAGE_KEYS.results, results);
  }, [results]);

  const resolveClassForStudent = (
    year: Student["year"],
    division: string,
    preferredClassId?: string,
  ) => {
    if (preferredClassId && classes.some((c) => c.id === preferredClassId)) {
      return preferredClassId;
    }
    const match = classes.find(
      (c) =>
        c.year === year &&
        c.division.trim().toLowerCase() === division.trim().toLowerCase(),
    );
    return match?.id ?? "";
  };

  const syncTeacherClassMembership = (
    classId: string,
    previousTeacherIds: string[],
    nextTeacherIds: string[],
  ) => {
    setTeachers((current) =>
      current.map((teacher) => {
        const currentlyAssigned = teacher.classIds.includes(classId);
        const shouldBeAssigned = nextTeacherIds.includes(teacher.id);
        const wasAssigned = previousTeacherIds.includes(teacher.id);

        if (shouldBeAssigned && !currentlyAssigned) {
          return { ...teacher, classIds: [...teacher.classIds, classId] };
        }
        if (!shouldBeAssigned && wasAssigned && currentlyAssigned) {
          return { ...teacher, classIds: teacher.classIds.filter((id) => id !== classId) };
        }
        return teacher;
      }),
    );
  };

  const addClass = (classData: Omit<Class, "id" | "studentCount" | "createdAt">) => {
    const trimmedDivision = classData.division.trim();
    if (!trimmedDivision) {
      throw new Error("Division name is required.");
    }
    const duplicate = classes.some(
      (c) =>
        c.year === classData.year &&
        c.division.trim().toLowerCase() === trimmedDivision.toLowerCase(),
    );
    if (duplicate) {
      throw new Error("A class with this year and division already exists.");
    }

    const teacher1 = classData.classTeacher1Id
      ? teachers.find((t) => t.id === classData.classTeacher1Id)
      : undefined;
    const teacher2 = classData.classTeacher2Id
      ? teachers.find((t) => t.id === classData.classTeacher2Id)
      : undefined;

    const newClass: Class = {
      ...classData,
      division: trimmedDivision,
      classTeacher1Id: teacher1?.id || "",
      classTeacher1Name: classData.classTeacher1Name?.trim() || teacher1?.name || "",
      classTeacher2Id: teacher2?.id || "",
      classTeacher2Name: classData.classTeacher2Name?.trim() || teacher2?.name || "",
      id: createLocalId("class"),
      studentCount: 0,
      createdAt: new Date().toISOString(),
    };

    setClasses((prev) => [...prev, newClass]);
    syncTeacherClassMembership(
      newClass.id,
      [],
      [newClass.classTeacher1Id, newClass.classTeacher2Id].filter(Boolean) as string[],
    );
  };

  const updateClass = (
    classId: string,
    classData: Omit<Class, "id" | "studentCount" | "createdAt">,
  ) => {
    const trimmedDivision = classData.division.trim();
    if (!trimmedDivision) {
      throw new Error("Division name is required.");
    }

    const duplicate = classes.some(
      (c) =>
        c.id !== classId &&
        c.year === classData.year &&
        c.division.trim().toLowerCase() === trimmedDivision.toLowerCase(),
    );
    if (duplicate) {
      throw new Error("A class with this year and division already exists.");
    }

    const previousClass = classes.find((c) => c.id === classId);
    if (!previousClass) {
      throw new Error("Class not found.");
    }

    const teacher1 = classData.classTeacher1Id
      ? teachers.find((t) => t.id === classData.classTeacher1Id)
      : undefined;
    const teacher2 = classData.classTeacher2Id
      ? teachers.find((t) => t.id === classData.classTeacher2Id)
      : undefined;

    const nextClass: Class = {
      ...previousClass,
      year: classData.year,
      division: trimmedDivision,
      classTeacher1Id: teacher1?.id || "",
      classTeacher1Name: classData.classTeacher1Name?.trim() || teacher1?.name || "",
      classTeacher2Id: teacher2?.id || "",
      classTeacher2Name: classData.classTeacher2Name?.trim() || teacher2?.name || "",
    };

    setClasses((current) => current.map((c) => (c.id === classId ? nextClass : c)));
    syncTeacherClassMembership(
      classId,
      [previousClass.classTeacher1Id, previousClass.classTeacher2Id].filter(Boolean) as string[],
      [nextClass.classTeacher1Id, nextClass.classTeacher2Id].filter(Boolean) as string[],
    );
  };

  const addStudent = (studentData: Omit<Student, "id">) => {
    const resolvedClassId = resolveClassForStudent(
      studentData.year,
      studentData.division,
      studentData.classId,
    );
    const className =
      [studentData.year, studentData.division.trim()].filter(Boolean).join(" - ") ||
      studentData.year;

    const newStudent: Student = {
      ...studentData,
      id: createLocalId("student"),
      classId: resolvedClassId,
      className,
      division: studentData.division.trim(),
    };
    setStudents([...students, newStudent]);
    logSignupSaved("student", newStudent);
    if (resolvedClassId) {
      setClasses((prev) =>
        prev.map((c) =>
          c.id === resolvedClassId ? { ...c, studentCount: c.studentCount + 1 } : c,
        ),
      );
    }
  };

  const updateStudent = (studentId: string, studentData: Omit<Student, "id">) => {
    const previous = students.find((s) => s.id === studentId);
    const resolvedClassId = resolveClassForStudent(
      studentData.year,
      studentData.division,
      studentData.classId,
    );
    const className =
      [studentData.year, studentData.division.trim()].filter(Boolean).join(" - ") ||
      studentData.year;

    const nextPayload: Student = {
      ...studentData,
      id: studentId,
      classId: resolvedClassId,
      className,
      division: studentData.division.trim(),
    };

    setStudents((current) =>
      current.map((student) => (student.id === studentId ? nextPayload : student)),
    );

    const prevClassId = previous?.classId ?? "";
    if (prevClassId !== resolvedClassId) {
      setClasses((current) =>
        current.map((c) => {
          if (c.id === prevClassId && prevClassId) {
            return { ...c, studentCount: Math.max(0, c.studentCount - 1) };
          }
          if (c.id === resolvedClassId && resolvedClassId) {
            return { ...c, studentCount: c.studentCount + 1 };
          }
          return c;
        }),
      );
    }
  };

  const deleteStudent = (studentId: string) => {
    const studentToDelete = students.find((student) => student.id === studentId);
    setStudents((current) => current.filter((student) => student.id !== studentId));

    if (studentToDelete?.classId) {
      setClasses((current) =>
        current.map((classItem) =>
          classItem.id === studentToDelete.classId
            ? {
                ...classItem,
                studentCount: Math.max(0, classItem.studentCount - 1),
              }
            : classItem,
        ),
      );
    }
  };

  const addAttendance = (record: Omit<AttendanceRecord, "id">) => {
    const newRecord: AttendanceRecord = {
      ...record,
      id: createLocalId("attendance"),
    };
    setAttendance([...attendance, newRecord]);

    // Update student attendance percentage
    const studentAttendanceRecords = [
      ...attendance,
      newRecord,
    ].filter((a) => a.studentId === record.studentId);
    const presentDays = studentAttendanceRecords.filter(
      (a) => a.status === "present"
    ).length;
    const totalDays = studentAttendanceRecords.length;
    const percentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    setStudents(
      students.map((s) =>
        s.id === record.studentId
          ? { ...s, attendancePercentage: Math.round(percentage) }
          : s
      )
    );
  };

  const applyLeave = (leaveData: Omit<LeaveRequest, "id">) => {
    const newLeave: LeaveRequest = {
      ...leaveData,
      id: createLocalId("leave"),
    };
    setLeaveRequests([...leaveRequests, newLeave]);
  };

  const approveLeave = (leaveRequestId: string) => {
    setLeaveRequests(
      leaveRequests.map((leave) =>
        leave.id === leaveRequestId ? { ...leave, status: "approved" } : leave
      )
    );
  };

  const denyLeave = (leaveRequestId: string) => {
    setLeaveRequests(
      leaveRequests.map((leave) =>
        leave.id === leaveRequestId ? { ...leave, status: "denied" } : leave
      )
    );
  };

  const getClassById = (classId: string) => {
    return classes.find((c) => c.id === classId);
  };

  const getStudentsByClass = (classId: string) => {
    const cls = classes.find((c) => c.id === classId);
    if (!cls) {
      return students.filter((s) => s.classId === classId);
    }
    return students.filter(
      (s) =>
        s.classId === classId ||
        (s.year === cls.year &&
          s.division.trim().toLowerCase() === cls.division.trim().toLowerCase()),
    );
  };

  const getStudentById = (studentId: string) => {
    return students.find((s) => s.id === studentId);
  };

  const getAttendanceByStudent = (studentId: string) => {
    return attendance.filter((a) => a.studentId === studentId);
  };

  const getAttendanceByClass = (classId: string, date?: string) => {
    return attendance.filter(
      (a) => a.classId === classId && (!date || a.date === date)
    );
  };

  const getLeavesByClass = (classId: string) => {
    return leaveRequests.filter((l) => l.classId === classId);
  };

  const getTeacherById = (teacherId: string) => {
    return teachers.find((t) => t.id === teacherId);
  };

  const getTeacherByEmail = (email: string) => {
    return teachers.find((t) => t.email.toLowerCase() === email.toLowerCase());
  };

  const getStudentByEmail = (email: string) => {
    return students.find((s) => s.email.toLowerCase() === email.toLowerCase());
  };

  const addTeacher = (teacherData: Omit<Teacher, "id">) => {
    const newTeacher: Teacher = {
      ...teacherData,
      id: createLocalId("teacher"),
    };
    setTeachers([...teachers, newTeacher]);
    logSignupSaved("teacher", newTeacher);
  };

  const updateTeacher = (teacherId: string, teacherData: Omit<Teacher, "id">) => {
    setTeachers((current) =>
      current.map((teacher) =>
        teacher.id === teacherId ? { ...teacherData, id: teacherId } : teacher,
      ),
    );
  };

  const deleteTeacher = (teacherId: string) => {
    setTeachers((current) => current.filter((teacher) => teacher.id !== teacherId));
  };

  const assignTeacherToClass = (teacherId: string, classId: string) => {
    const teacher = teachers.find((t) => t.id === teacherId);
    setTeachers(
      teachers.map((t) =>
        t.id === teacherId
          ? {
              ...t,
              classIds: t.classIds.includes(classId)
                ? t.classIds
                : [...t.classIds, classId],
            }
          : t,
      ),
    );
    setClasses(
      classes.map((c) =>
        c.id === classId
          ? {
              ...c,
              classTeacher1Id: teacherId,
              classTeacher1Name: teacher?.name ?? "",
            }
          : c,
      ),
    );
  };

  const addNotice = (notice: Omit<Notice, "id" | "createdAt">) => {
    const entry: Notice = {
      ...notice,
      id: createLocalId("notice"),
      createdAt: new Date().toISOString(),
    };
    setNotices((prev) => [entry, ...prev]);
  };

  const deleteNotice = (noticeId: string) => {
    setNotices((prev) => prev.filter((n) => n.id !== noticeId));
  };

  const getNoticesForPortal = (role: "student" | "teacher") => {
    return notices.filter((n) => {
      if (n.audience === "both") {
        return true;
      }
      if (role === "student") {
        return n.audience === "students";
      }
      return n.audience === "teachers";
    });
  };

  const addResult = (result: Omit<ResultRecord, "id" | "createdAt">) => {
    const entry: ResultRecord = {
      ...result,
      id: createLocalId("result"),
      createdAt: new Date().toISOString(),
    };
    setResults((prev) => [...prev, entry]);
  };

  const value: AppContextType = useMemo(
    () => ({
      classes,
      students,
      teachers,
      attendance,
      leaveRequests,
      notices,
      results,
      addClass,
      updateClass,
      addStudent,
      updateStudent,
      deleteStudent,
      addAttendance,
      applyLeave,
      approveLeave,
      denyLeave,
      getClassById,
      getStudentsByClass,
      getStudentById,
      getAttendanceByStudent,
      getAttendanceByClass,
      getLeavesByClass,
      getTeacherById,
      getTeacherByEmail,
      getStudentByEmail,
      addTeacher,
      updateTeacher,
      deleteTeacher,
      assignTeacherToClass,
      addNotice,
      deleteNotice,
      getNoticesForPortal,
      addResult,
    }),
    [classes, students, teachers, attendance, leaveRequests, notices, results],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = React.useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
