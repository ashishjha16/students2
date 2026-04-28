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
  classTeacherId?: string;
  classTeacherName?: string;
  studentCount: number;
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

export interface AppContextType {
  classes: Class[];
  students: Student[];
  teachers: Teacher[];
  attendance: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  
  addClass: (classData: Omit<Class, "id" | "studentCount">) => void;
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
}

const DEMO_CLASSES: Class[] = [
  {
    id: "class1",
    year: "First Year",
    division: "Division G",
    classTeacherId: "teacher1",
    classTeacherName: "Mrs. Sharma",
    studentCount: 45,
  },
  {
    id: "class2",
    year: "First Year",
    division: "Division A",
    classTeacherId: "teacher2",
    classTeacherName: "Mr. Patel",
    studentCount: 42,
  },
  {
    id: "class3",
    year: "Second Year",
    division: "Division B",
    classTeacherId: "teacher3",
    classTeacherName: "Ms. Gupta",
    studentCount: 40,
  },
];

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
    getStoredItem<Class[]>(STORAGE_KEYS.classes, DEMO_CLASSES),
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

  useEffect(() => {
    setStudents((current) => current.map(normalizeStudent));
    setTeachers((current) => current.map(normalizeTeacher));
  }, []);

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

  const addClass = (classData: Omit<Class, "id" | "studentCount">) => {
    const newClass: Class = {
      ...classData,
      id: createLocalId("class"),
      studentCount: 0,
    };
    setClasses([...classes, newClass]);
  };

  const addStudent = (studentData: Omit<Student, "id">) => {
    const newStudent: Student = {
      ...studentData,
      id: createLocalId("student"),
    };
    setStudents([...students, newStudent]);
    logSignupSaved("student", newStudent);
    // Update class student count
    if (studentData.classId) {
      setClasses(
        classes.map((c) =>
          c.id === studentData.classId
            ? { ...c, studentCount: c.studentCount + 1 }
            : c,
        ),
      );
    }
  };

  const updateStudent = (studentId: string, studentData: Omit<Student, "id">) => {
    setStudents((current) =>
      current.map((student) =>
        student.id === studentId ? { ...studentData, id: studentId } : student,
      ),
    );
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
    return students.filter((s) => s.classId === classId);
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
    setTeachers(
      teachers.map((t) =>
        t.id === teacherId
          ? {
              ...t,
              classIds: t.classIds.includes(classId)
                ? t.classIds
                : [...t.classIds, classId],
            }
          : t
      )
    );
    setClasses(
      classes.map((c) =>
        c.id === classId
          ? { ...c, classTeacherId: teacherId }
          : c
      )
    );
  };

  const value: AppContextType = useMemo(
    () => ({
      classes,
      students,
      teachers,
      attendance,
      leaveRequests,
      addClass,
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
    }),
    [classes, students, teachers, attendance, leaveRequests],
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
