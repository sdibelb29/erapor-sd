
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { createTeacherAccount } from "@/lib/auth";
import type { FormEvent, ChangeEvent } from "react";
import * as XLSX from "xlsx";

type Rombel = {
  id: number;
  grade: string;
  name: string;
  teacher: string;
};

type Teacher = {
  id: number;
  name: string;
  nip: string;
  nuptk: string;
  gender: string;
  username: string;
  role: string;
  assignment: string;
  status: string;
};

type Subject = {
  id: number;
  name: string;
};

type LearningObjective = {
  id: number;
  subjectId: number;
  rombel: string;
  description: string;
};

type SubjectGradeConfig = {
  subjectId: number;
  kktp: number;
};

type ScoreRecord = {
  key: string;
  studentId: number;
  rombel: string;
  subjectId: number;
  year: string;
  semester: string;
  tpScores: (number | null)[];
  sts: number | null;
  sas: number | null;
  reportScore: number | null;
  description: string;
  descriptionManual: boolean;
};

type AttendanceStatus = "Hadir" | "Sakit" | "Izin" | "Alpa" | "";

type AttendanceRecord = {
  key: string;
  date: string;
  studentId: number;
  rombel: string;
  status: AttendanceStatus;
  note: string;
};

type AttendanceSummaryRecord = {
  key: string;
  studentId: number;
  rombel: string;
  year: string;
  semester: string;
  Hadir: number;
  Sakit: number;
  Izin: number;
  Alpa: number;
};

type KokurikulerRecord = {
  id: number;
  studentId: number;
  rombel: string;
  year: string;
  semester: string;
  activity: string;
  theme: string;
  dimensions: string[];
  achievement: string;
  description: string;
};

const profilDimensions = [
  "Keimanan dan ketakwaan terhadap Tuhan YME",
  "Kewargaan",
  "Penalaran kritis",
  "Kreativitas",
  "Kolaborasi",
  "Kemandirian",
  "Kesehatan",
  "Komunikasi",
];

type EkstrakurikulerRecord = {
  id: number;
  studentId: number;
  rombel: string;
  year: string;
  semester: string;
  activity: string;
  achievement: string;
  description: string;
};

type Student = {
  id: number;
  nis: string;
  nisn: string;
  name: string;
  gender: string;
  birthPlace: string;
  birthDate: string;
  className: string;
  address: string;
  parent: string;
};

const initialRombels: Rombel[] = [
  { id: 1, grade: "Kelas 2", name: "Jendral Soedirman", teacher: "" },
  { id: 2, grade: "Kelas 2", name: "Ki Hadjar Dewantara", teacher: "" },
];

const menus = [
  "Dashboard",
  "Data Sekolah",
  "Data Guru",
  "Data Siswa",
  "Rombongan Belajar",
  "Mata Pelajaran",
  "Tujuan Pembelajaran",
  "Input Nilai",
  "Absensi",
  "Kokurikuler",
  "Ekstrakurikuler",
  "Cetak Rapor",
  "Leger Nilai",
  "Pengaturan",
];

const initialSubjects: Subject[] = [
  { id: 1, name: "Bahasa Indonesia" },
  { id: 2, name: "Matematika" },
  { id: 3, name: "Pendidikan Pancasila" },
  { id: 4, name: "IPAS" },
  { id: 5, name: "Seni Rupa" },
  { id: 6, name: "Pendidikan Agama" },
  { id: 7, name: "PJOK" },
  { id: 8, name: "Bahasa Daerah" },
  { id: 9, name: "Muatan Lokal" },
];

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-600";

const emptyTeacher: Omit<Teacher, "id"> = {
  name: "",
  nip: "",
  nuptk: "",
  gender: "Laki-laki",
  username: "",
  role: "Guru Kelas",
  assignment: "Kelas 2 - Jendral Soedirman",
  status: "Aktif",
};

const emptyStudent: Omit<Student, "id"> = {
  nis: "",
  nisn: "",
  name: "",
  gender: "Laki-laki",
  birthPlace: "",
  birthDate: "",
  className: "Kelas 2 - Jendral Soedirman",
  address: "",
  parent: "",
};

const emptyRombel: Omit<Rombel, "id"> = {
  grade: "Kelas 2",
  name: "",
  teacher: "",
};

 export default function Home() {
  const [active, setActive] = useState("Dashboard");
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const visibleMenus = !profile
  ? []
  : profile.role === "admin"
  ? menus
  : profile.role === "guru_kelas"
  ? [
      "Dashboard",
      "Data Siswa",
      "Input Nilai",
      "Absensi",
      "Kokurikuler",
      "Ekstrakurikuler",
      "Cetak Rapor",
    ]
  : profile.role === "guru_mapel"
  ? [
      "Dashboard",
      "Mata Pelajaran",
      "Tujuan Pembelajaran",
      "Input Nilai",
      "Cetak Rapor",
      "Leger Nilai",
    ]
  : ["Dashboard"];
  const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loginError, setLoginError] = useState("");
const [loading, setLoading] = useState(false);

async function handleLogin(e: FormEvent) {
  e.preventDefault();
  setLoading(true);
  setLoginError("");

  const loginEmail = email.includes("@")
  ? email
  : `${email}@erapor.invalid`;

const { error } = await supabase.auth.signInWithPassword({
  email: loginEmail,
  password,
});
  if (error) {
    setLoginError("Email atau password salah.");
    setLoading(false);
    return;
  }

  const { data } = await supabase.auth.getUser();
  setUser(data.user);
  setLoading(false);
}
const [checkingLogin, setCheckingLogin] = useState(true);

useEffect(() => {
  supabase.auth.getUser().then(({ data }) => {
    setUser(data.user);
    setCheckingLogin(false);
  });

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    setUser(session?.user ?? null);
    setCheckingLogin(false);
  });

  return () => subscription.unsubscribe();
}, []);
useEffect(() => {
  async function loadProfile() {
    if (!user) {
      setProfile(null);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, role, class_id")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("Gagal memuat profil:", error.message);
      setProfile(null);
      return;
    }

    setProfile(data);
  }

  loadProfile();
}, [user]);

  const [school, setSchool] = useState({
    name: "UPTD SPF SD INPRES BERTINGKAT LABUANG BAJI",
    npsn: "",
    address: "",
    principal: "Reni Astuty Latif, S.Pd., M.Pd.",
    principalNip: "",
    year: "2026/2027",
    semester: "Ganjil",
    signatureCity: "Makassar",
  });

  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [rombels, setRombels] = useState<Rombel[]>(initialRombels);
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [learningObjectives, setLearningObjectives] = useState<LearningObjective[]>([]);
  const [loaded, setLoaded] = useState(false);

  // MATA PELAJARAN
  const [subjectFormOpen, setSubjectFormOpen] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState<number | null>(null);
  const [subjectName, setSubjectName] = useState("");
  const [subjectNotice, setSubjectNotice] = useState("");

  // TUJUAN PEMBELAJARAN
  const [tpFormOpen, setTpFormOpen] = useState(false);
  const [editingTpId, setEditingTpId] = useState<number | null>(null);
  const [tpForm, setTpForm] = useState({
    subjectId: initialSubjects[0].id,
    rombel: initialRombels.map((r) => `${r.grade} - ${r.name}`)[0],
    description: "",
  });
  const [tpNotice, setTpNotice] = useState("");
  const [tpSubjectFilter, setTpSubjectFilter] = useState("Semua Mata Pelajaran");
  const [tpRombelFilter, setTpRombelFilter] = useState("Semua Rombel");

  // DATA GURU
  const [teacherFormOpen, setTeacherFormOpen] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<number | null>(null);
  const [teacherForm, setTeacherForm] = useState(emptyTeacher);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [teacherNotice, setTeacherNotice] = useState("");
  const [accountFormOpen, setAccountFormOpen] = useState(false);
const [accountUsername, setAccountUsername] = useState("");
const [accountPassword, setAccountPassword] = useState("");
const [accountRole, setAccountRole] = useState<"guru_kelas" | "guru_mapel">("guru_kelas");
const [accountNotice, setAccountNotice] = useState("");
const [accountLoading, setAccountLoading] = useState(false);

  // DATA SISWA
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyStudent);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("Semua Rombel");
  const [notice, setNotice] = useState("");
  const [importNotice, setImportNotice] = useState("");

  // ROMBONGAN BELAJAR
  const [rombelFormOpen, setRombelFormOpen] = useState(false);
  const [editingRombelId, setEditingRombelId] = useState<number | null>(null);
  const [rombelForm, setRombelForm] = useState(emptyRombel);
  const [rombelNotice, setRombelNotice] = useState("");

  // INPUT NILAI: state untuk rombel, mata pelajaran, konfigurasi, dan nilai siswa
  const [scoreRecords, setScoreRecords] = useState<ScoreRecord[]>([]);
  const [gradeConfigs, setGradeConfigs] = useState<SubjectGradeConfig[]>([]);
  const [gradeRombel, setGradeRombel] = useState(
    `${initialRombels[0].grade} - ${initialRombels[0].name}`
  );
  const [gradeSubjectId, setGradeSubjectId] = useState<number>(initialSubjects[0].id);
  const [gradeStudentId, setGradeStudentId] = useState("all");
  const [gradeNotice, setGradeNotice] = useState("");

  // ABSENSI
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceSummaryRecords, setAttendanceSummaryRecords] = useState<AttendanceSummaryRecord[]>([]);
  const [attendanceRombel, setAttendanceRombel] = useState(
    `${initialRombels[0].grade} - ${initialRombels[0].name}`
  );
  const [attendanceDate, setAttendanceDate] = useState("");
  const [attendanceNotice, setAttendanceNotice] = useState("");

  // KOKURIKULER
  const [kokurikulerRecords, setKokurikulerRecords] = useState<KokurikulerRecord[]>([]);
  const [kokurikulerRombel, setKokurikulerRombel] = useState(
    `${initialRombels[0].grade} - ${initialRombels[0].name}`
  );
  const [kokurikulerStudentId, setKokurikulerStudentId] = useState("");
  const [kokurikulerActivity, setKokurikulerActivity] = useState("");
  const [kokurikulerTheme, setKokurikulerTheme] = useState("");
  const [kokurikulerDimensions, setKokurikulerDimensions] = useState<string[]>([]);
  const [kokurikulerAchievement, setKokurikulerAchievement] = useState("Berkembang sesuai harapan");
  const [kokurikulerDescription, setKokurikulerDescription] = useState("");
  const [kokurikulerNotice, setKokurikulerNotice] = useState("");
  const [ekstrakurikulerRecords, setEkstrakurikulerRecords] = useState<EkstrakurikulerRecord[]>([]);
  const [ekstrakurikulerRombel, setEkstrakurikulerRombel] = useState(
    `${initialRombels[0].grade} - ${initialRombels[0].name}`
  );
  const [ekstrakurikulerStudentId, setEkstrakurikulerStudentId] = useState("");
  const [ekstrakurikulerActivity, setEkstrakurikulerActivity] = useState("Pramuka");
  const [ekstrakurikulerAchievement, setEkstrakurikulerAchievement] = useState("Baik");
  const [ekstrakurikulerDescription, setEkstrakurikulerDescription] = useState("");
  const [ekstrakurikulerEditingId, setEkstrakurikulerEditingId] = useState<number | null>(null);
  const [ekstrakurikulerNotice, setEkstrakurikulerNotice] = useState("");

  // CETAK RAPOR
  const [reportRombel, setReportRombel] = useState(`${initialRombels[0].grade} - ${initialRombels[0].name}`);
  const [reportStudentId, setReportStudentId] = useState("");
  const [reportDate, setReportDate] = useState("Makassar, 6 Desember 2026");
  const [reportHomeroomNote, setReportHomeroomNote] = useState("");
  const [reportParentResponse, setReportParentResponse] = useState("");

  // LEGER NILAI
  const [legerRombel, setLegerRombel] = useState(`${initialRombels[0].grade} - ${initialRombels[0].name}`);
  const [legerIncludeRank, setLegerIncludeRank] = useState(false);

  useEffect(() => {
    try {
      const savedSchool = localStorage.getItem("erapor-school");
      const savedStudents = localStorage.getItem("erapor-students");
      const savedTeachers = localStorage.getItem("erapor-teachers");
      const savedRombels = localStorage.getItem("erapor-rombels");
      const savedSubjects = localStorage.getItem("erapor-subjects");
      const savedLearningObjectives = localStorage.getItem("erapor-learning-objectives");
      const savedScoreRecords = localStorage.getItem("erapor-score-records");
      const savedGradeConfigs = localStorage.getItem("erapor-grade-configs");
      const savedAttendance = localStorage.getItem("erapor-attendance");
      const savedAttendanceSummary = localStorage.getItem("erapor-attendance-summary");
      const savedKokurikuler = localStorage.getItem("erapor-kokurikuler");
      const savedEkstrakurikuler = localStorage.getItem("erapor-ekstrakurikuler");

      if (savedSchool) {
        setSchool((old) => ({ ...old, ...JSON.parse(savedSchool) }));
      }

      if (savedStudents) setStudents(JSON.parse(savedStudents));
      if (savedTeachers) setTeachers(JSON.parse(savedTeachers));
      if (savedRombels) setRombels(JSON.parse(savedRombels));
      if (savedSubjects) setSubjects(JSON.parse(savedSubjects));
      if (savedLearningObjectives) {
        setLearningObjectives(JSON.parse(savedLearningObjectives));
      }
      if (savedScoreRecords) setScoreRecords(JSON.parse(savedScoreRecords));
      if (savedGradeConfigs) setGradeConfigs(JSON.parse(savedGradeConfigs));
      if (savedAttendance) setAttendanceRecords(JSON.parse(savedAttendance));
      if (savedAttendanceSummary) setAttendanceSummaryRecords(JSON.parse(savedAttendanceSummary));
      if (savedKokurikuler) setKokurikulerRecords(JSON.parse(savedKokurikuler));
      if (savedEkstrakurikuler) setEkstrakurikulerRecords(JSON.parse(savedEkstrakurikuler));
    } catch {
      console.error("Data tersimpan tidak dapat dibaca.");
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem("erapor-school", JSON.stringify(school));
    localStorage.setItem("erapor-students", JSON.stringify(students));
    localStorage.setItem("erapor-teachers", JSON.stringify(teachers));
    localStorage.setItem("erapor-rombels", JSON.stringify(rombels));
    localStorage.setItem("erapor-subjects", JSON.stringify(subjects));
    localStorage.setItem(
      "erapor-learning-objectives",
      JSON.stringify(learningObjectives)
    );
    localStorage.setItem("erapor-score-records", JSON.stringify(scoreRecords));
    localStorage.setItem("erapor-grade-configs", JSON.stringify(gradeConfigs));
    localStorage.setItem("erapor-attendance", JSON.stringify(attendanceRecords));
    localStorage.setItem("erapor-attendance-summary", JSON.stringify(attendanceSummaryRecords));
    localStorage.setItem("erapor-kokurikuler", JSON.stringify(kokurikulerRecords));
    localStorage.setItem("erapor-ekstrakurikuler", JSON.stringify(ekstrakurikulerRecords));
  }, [school, students, teachers, rombels, subjects, learningObjectives, scoreRecords, gradeConfigs, attendanceRecords, attendanceSummaryRecords, kokurikulerRecords, ekstrakurikulerRecords, loaded]);

  const rombelOptions = rombels.map((r) => `${r.grade} - ${r.name}`);

  // Sesuaikan pilihan rombel Input Nilai dengan daftar rombel yang benar-benar tersimpan.
  useEffect(() => {
    if (!loaded || rombelOptions.length === 0) return;
    if (!rombelOptions.includes(gradeRombel)) setGradeRombel(rombelOptions[0]);
  }, [loaded, rombels]);

  useEffect(() => {
    if (!loaded || attendanceDate) return;
    const today = new Date();
    const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    setAttendanceDate(localToday);
  }, [loaded, attendanceDate]);

  useEffect(() => {
    if (!loaded || rombelOptions.length === 0) return;
    if (!rombelOptions.includes(attendanceRombel)) setAttendanceRombel(rombelOptions[0]);
  }, [loaded, rombels]);

  // MATA PELAJARAN
  function openAddSubjectForm() {
    setEditingSubjectId(null);
    setSubjectName("");
    setSubjectNotice("");
    setSubjectFormOpen(true);
  }

  function openEditSubjectForm(subject: Subject) {
    setEditingSubjectId(subject.id);
    setSubjectName(subject.name);
    setSubjectNotice("");
    setSubjectFormOpen(true);
  }

  function saveSubject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = subjectName.trim();

    if (!cleanName) {
      setSubjectNotice("Nama mata pelajaran wajib diisi.");
      return;
    }

    const duplicate = subjects.some(
      (subject) =>
        subject.id !== editingSubjectId &&
        subject.name.toLowerCase() === cleanName.toLowerCase()
    );

    if (duplicate) {
      setSubjectNotice("Mata pelajaran tersebut sudah terdaftar.");
      return;
    }

    if (editingSubjectId !== null) {
      const oldSubject = subjects.find((subject) => subject.id === editingSubjectId);
      setSubjects((old) =>
        old.map((subject) =>
          subject.id === editingSubjectId
            ? { ...subject, name: cleanName }
            : subject
        )
      );

      if (oldSubject && oldSubject.name !== cleanName) {
        setTeachers((old) =>
          old.map((teacher) =>
            teacher.role === "Guru Mapel" && teacher.assignment === oldSubject.name
              ? { ...teacher, assignment: cleanName }
              : teacher
          )
        );
      }
      setSubjectNotice("Mata pelajaran berhasil diperbarui.");
    } else {
      setSubjects((old) => [...old, { id: Date.now(), name: cleanName }]);
      setSubjectNotice("Mata pelajaran berhasil ditambahkan.");
    }

    setSubjectFormOpen(false);
  }

  function deleteSubject(id: number) {
    const target = subjects.find((subject) => subject.id === id);
    if (!target) return;

    const assignedTeacher = teachers.some(
      (teacher) =>
        teacher.role === "Guru Mapel" && teacher.assignment === target.name
    );
    const usedInTp = learningObjectives.some((tp) => tp.subjectId === id);
    const usedInGrades = scoreRecords.some((record) => record.subjectId === id);

    if (assignedTeacher || usedInTp || usedInGrades) {
      alert(
        "Mata pelajaran ini masih digunakan oleh guru atau Tujuan Pembelajaran. Ubah penugasan atau hapus TP terkait terlebih dahulu."
      );
      return;
    }

    if (window.confirm(`Hapus mata pelajaran ${target.name}?`)) {
      setSubjects((old) => old.filter((subject) => subject.id !== id));
      setSubjectNotice("Mata pelajaran berhasil dihapus.");
    }
  }

  // TUJUAN PEMBELAJARAN
  function openAddTpForm() {
    setEditingTpId(null);
    setTpForm({
      subjectId: subjects[0]?.id ?? 0,
      rombel: rombelOptions[0] ?? "",
      description: "",
    });
    setTpNotice("");
    setTpFormOpen(true);
  }

  function openEditTpForm(tp: LearningObjective) {
    setEditingTpId(tp.id);
    setTpForm({
      subjectId: tp.subjectId,
      rombel: tp.rombel,
      description: tp.description,
    });
    setTpNotice("");
    setTpFormOpen(true);
  }

  function saveTp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!tpForm.subjectId || !tpForm.rombel || !tpForm.description.trim()) {
      setTpNotice("Mata pelajaran, rombel, dan tujuan pembelajaran wajib diisi.");
      return;
    }

    const duplicate = learningObjectives.some(
      (tp) =>
        tp.id !== editingTpId &&
        tp.subjectId === tpForm.subjectId &&
        tp.rombel === tpForm.rombel &&
        tp.description.trim().toLowerCase() === tpForm.description.trim().toLowerCase()
    );

    if (duplicate) {
      setTpNotice("Tujuan Pembelajaran yang sama sudah terdaftar untuk rombel dan mata pelajaran ini.");
      return;
    }

    if (editingTpId !== null) {
      setLearningObjectives((old) =>
        old.map((tp) =>
          tp.id === editingTpId
            ? { ...tpForm, description: tpForm.description.trim(), id: editingTpId }
            : tp
        )
      );
      setTpNotice("Tujuan Pembelajaran berhasil diperbarui.");
    } else {
      setLearningObjectives((old) => [
        ...old,
        { ...tpForm, description: tpForm.description.trim(), id: Date.now() },
      ]);
      setTpNotice("Tujuan Pembelajaran berhasil ditambahkan.");
    }

    setTpFormOpen(false);
  }

  function deleteTp(id: number) {
    if (window.confirm("Hapus Tujuan Pembelajaran ini?")) {
      setLearningObjectives((old) => old.filter((tp) => tp.id !== id));
      setTpNotice("Tujuan Pembelajaran berhasil dihapus.");
    }
  }

  const filteredLearningObjectives = learningObjectives.filter((tp) => {
    const matchesSubject =
      tpSubjectFilter === "Semua Mata Pelajaran" ||
      String(tp.subjectId) === tpSubjectFilter;
    const matchesRombel =
      tpRombelFilter === "Semua Rombel" || tp.rombel === tpRombelFilter;
    return matchesSubject && matchesRombel;
  });

  // INPUT NILAI
  function getGradeConfig(subjectId: number): SubjectGradeConfig {
    const saved = gradeConfigs.find((item) => item.subjectId === subjectId);
    return { subjectId, kktp: saved?.kktp ?? 75 };
  }

  function updateGradeConfig(value: number) {
    const next: SubjectGradeConfig = { subjectId: gradeSubjectId, kktp: value };
    setGradeConfigs((old) => {
      const exists = old.some((item) => item.subjectId === gradeSubjectId);
      return exists
        ? old.map((item) => item.subjectId === gradeSubjectId ? next : item)
        : [...old, next];
    });
  }

  function makeScoreKey(studentId: number, rombel: string, subjectId: number) {
    return `${school.year}|${school.semester}|${rombel}|${subjectId}|${studentId}`;
  }

  function getScoreRecord(studentId: number): ScoreRecord {
    const key = makeScoreKey(studentId, gradeRombel, gradeSubjectId);
    return scoreRecords.find((record) => record.key === key) || {
      key,
      studentId,
      rombel: gradeRombel,
      subjectId: gradeSubjectId,
      year: school.year,
      semester: school.semester,
      tpScores: [null, null, null, null, null],
      sts: null,
      sas: null,
      reportScore: null,
      description: "",
      descriptionManual: false,
    };
  }

  function calculateAutomaticGrade(record: ScoreRecord): number | null {
    const values = [
      ...record.tpScores,
      record.sts,
      record.sas,
    ].filter((value): value is number => value !== null && Number.isFinite(value));
    if (values.length === 0) return null;
    const average = values.reduce((sum, value) => sum + value, 0) / values.length;
    return Math.round(average * 100) / 100;
  }

  function getFinalGrade(record: ScoreRecord): number | null {
    return record.reportScore !== null ? record.reportScore : calculateAutomaticGrade(record);
  }

  function makeAutoDescription(record: ScoreRecord): string {
    const config = getGradeConfig(record.subjectId);
    const objectives = learningObjectives
      .filter((tp) => tp.subjectId === record.subjectId && tp.rombel === record.rombel)
      .slice(0, 5);
    const mastered: string[] = [];
    const developing: string[] = [];
    record.tpScores.forEach((score, index) => {
      if (score === null || !objectives[index]) return;
      if (score >= config.kktp) mastered.push(objectives[index].description);
      else developing.push(objectives[index].description);
    });
    if (mastered.length === 0 && developing.length === 0) {
      return "Capaian pembelajaran belum dapat dideskripsikan karena nilai TP belum diisi.";
    }
    const parts: string[] = [];
    if (mastered.length) parts.push(`Menunjukkan pemahaman yang baik pada: ${mastered.join("; ")}.`);
    if (developing.length) parts.push(`Perlu meningkatkan pemahaman pada: ${developing.join("; ")}.`);
    return parts.join(" ");
  }

  function updateStudentScore(studentId: number, patch: Partial<ScoreRecord>) {
    const key = makeScoreKey(studentId, gradeRombel, gradeSubjectId);
    setScoreRecords((old) => {
      const existing = old.find((record) => record.key === key);
      const base: ScoreRecord = existing || {
        key,
        studentId,
        rombel: gradeRombel,
        subjectId: gradeSubjectId,
        year: school.year,
        semester: school.semester,
        tpScores: [null, null, null, null, null],
        sts: null,
        sas: null,
        reportScore: null,
        description: "",
        descriptionManual: false,
      };
      const updated = { ...base, ...patch };
      if (patch.tpScores || patch.sts !== undefined || patch.sas !== undefined) {
        if (!updated.descriptionManual) updated.description = makeAutoDescription(updated);
      }
      return existing
        ? old.map((record) => record.key === key ? updated : record)
        : [...old, updated];
    });
  }

  function updateScoreNumber(studentId: number, field: "tp1" | "tp2" | "tp3" | "tp4" | "tp5" | "sts" | "sas" | "reportScore", raw: string) {
    const parsed = raw.trim() === "" ? null : Number(raw);
    const value = parsed === null || !Number.isFinite(parsed)
      ? null
      : Math.max(0, Math.min(100, parsed));
    const record = getScoreRecord(studentId);
    if (field.startsWith("tp")) {
      const index = Number(field.slice(2)) - 1;
      const nextScores = [...record.tpScores];
      nextScores[index] = value;
      updateStudentScore(studentId, { tpScores: nextScores });
    } else {
      updateStudentScore(studentId, { [field]: value } as Partial<ScoreRecord>);
    }
  }

  function makeAttendanceKey(studentId: number, date: string, rombel: string) {
    return `${date}|${rombel}|${studentId}`;
  }

  function getAttendanceRecord(studentId: number): AttendanceRecord {
    const key = makeAttendanceKey(studentId, attendanceDate, attendanceRombel);
    return attendanceRecords.find((record) => record.key === key) || {
      key, date: attendanceDate, studentId, rombel: attendanceRombel, status: "", note: "",
    };
  }

  function updateAttendance(studentId: number, patch: Partial<AttendanceRecord>) {
    const key = makeAttendanceKey(studentId, attendanceDate, attendanceRombel);
    setAttendanceRecords((old) => {
      const existing = old.find((record) => record.key === key);
      const updated: AttendanceRecord = {
        key, date: attendanceDate, studentId, rombel: attendanceRombel,
        status: patch.status ?? existing?.status ?? "",
        note: patch.note ?? existing?.note ?? "",
      };
      if (!updated.status && !updated.note.trim()) return old.filter((record) => record.key !== key);
      return existing
        ? old.map((record) => record.key === key ? updated : record)
        : [...old, updated];
    });
    setAttendanceNotice("Perubahan absensi tersimpan otomatis.");
  }

  function markAllStudentsPresent() {
    if (!attendanceDate || attendanceStudents.length === 0) return;
    setAttendanceRecords((old) => {
      let next = [...old];
      attendanceStudents.forEach((student) => {
        const key = makeAttendanceKey(student.id, attendanceDate, attendanceRombel);
        const existing = next.find((record) => record.key === key);
        const updated: AttendanceRecord = {
          key, date: attendanceDate, studentId: student.id, rombel: attendanceRombel,
          status: "Hadir", note: existing?.note ?? "",
        };
        next = existing
          ? next.map((record) => record.key === key ? updated : record)
          : [...next, updated];
      });
      return next;
    });
    setAttendanceNotice("Semua siswa pada rombel ini ditandai hadir.");
  }

  function makeAttendanceSummaryKey(studentId: number, rombel: string) {
    return `${school.year}|${school.semester}|${rombel}|${studentId}`;
  }

  function getAttendanceSummary(studentId: number): AttendanceSummaryRecord {
    const key = makeAttendanceSummaryKey(studentId, attendanceRombel);
    return attendanceSummaryRecords.find((record) => record.key === key) || {
      key, studentId, rombel: attendanceRombel, year: school.year, semester: school.semester,
      Hadir: 0, Sakit: 0, Izin: 0, Alpa: 0,
    };
  }

  function updateAttendanceSummary(studentId: number, field: "Hadir" | "Sakit" | "Izin" | "Alpa", raw: string) {
    const key = makeAttendanceSummaryKey(studentId, attendanceRombel);
    const parsed = raw.trim() === "" ? 0 : Number(raw);
    const value = Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0;
    setAttendanceSummaryRecords((old) => {
      const existing = old.find((record) => record.key === key);
      const base: AttendanceSummaryRecord = existing || {
        key, studentId, rombel: attendanceRombel, year: school.year, semester: school.semester,
        Hadir: 0, Sakit: 0, Izin: 0, Alpa: 0,
      };
      const updated = { ...base, [field]: value };
      return existing
        ? old.map((record) => record.key === key ? updated : record)
        : [...old, updated];
    });
    setAttendanceNotice("Rekap kehadiran berhasil disimpan otomatis.");
  }

  function normalizeRombel(value: string) {
    return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/\bkelas\b/g, "").replace(/[^a-z0-9]/g, "");
  }

  function isStudentInRombel(student: Student, selectedRombel: string) {
    const studentClass = normalizeRombel(student.className || "");
    const selectedClass = normalizeRombel(selectedRombel);
    const selectedName = normalizeRombel(selectedRombel.split(" - ").slice(1).join(" - "));
    return studentClass === selectedClass ||
      (!!selectedName && (studentClass === selectedName || studentClass.endsWith(selectedName)));
  }

  function isStudentInSelectedRombel(student: Student) {
    return isStudentInRombel(student, gradeRombel);
  }

  const attendanceStudents = students
    .filter((student) => isStudentInRombel(student, attendanceRombel))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
  const kokurikulerStudents = students
    .filter((student) => isStudentInRombel(student, kokurikulerRombel))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
  const kokurikulerForRombel = kokurikulerRecords
    .filter((record) => record.rombel === kokurikulerRombel && record.year === school.year && record.semester === school.semester)
    .sort((a, b) => a.activity.localeCompare(b.activity, "id"));
  const ekstrakurikulerStudents = students
    .filter((student) => isStudentInRombel(student, ekstrakurikulerRombel))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
  const ekstrakurikulerForRombel = ekstrakurikulerRecords
    .filter((record) => record.rombel === ekstrakurikulerRombel && record.year === school.year && record.semester === school.semester)
    .sort((a, b) => a.activity.localeCompare(b.activity, "id"));

  const reportStudents = students
    .filter((student) => isStudentInRombel(student, reportRombel))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
  const reportStudent = reportStudents.find((student) => String(student.id) === reportStudentId) || reportStudents[0] || null;
  const reportGrades = reportStudent ? subjects.map((subject) => {
    const record = scoreRecords.find((item) => item.studentId === reportStudent.id && item.rombel === reportRombel && item.subjectId === subject.id && item.year === school.year && item.semester === school.semester);
    return { subject, score: record ? getFinalGrade(record) : null, description: record ? (record.description || (record.tpScores.some((value) => value !== null) ? makeAutoDescription(record) : "")) : "" };
  }).filter((item) => item.score !== null || item.description) : [];
  const reportAttendance = reportStudent ? attendanceSummaryRecords.find((item) => item.studentId === reportStudent.id && item.rombel === reportRombel && item.year === school.year && item.semester === school.semester) : undefined;
  const reportKokurikuler = reportStudent ? kokurikulerRecords.filter((item) => item.studentId === reportStudent.id && item.rombel === reportRombel && item.year === school.year && item.semester === school.semester) : [];
  const reportEkstrakurikuler = reportStudent ? ekstrakurikulerRecords.filter((item) => item.studentId === reportStudent.id && item.rombel === reportRombel && item.year === school.year && item.semester === school.semester) : [];
  const reportRombelData = rombels.find((item) => `${item.grade} - ${item.name}` === reportRombel);

  const legerStudents = students
    .filter((student) => isStudentInRombel(student, legerRombel))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));

  const legerRows = legerStudents.map((student) => {
    const subjectScores = subjects.map((subject) => {
      const record = scoreRecords.find((item) =>
        item.studentId === student.id &&
        item.rombel === legerRombel &&
        item.subjectId === subject.id &&
        item.year === school.year &&
        item.semester === school.semester
      );
      return record ? getFinalGrade(record) : null;
    });
    const availableScores = subjectScores.filter(
      (score): score is number => score !== null && Number.isFinite(score)
    );
    const average = availableScores.length
      ? Math.round((availableScores.reduce((sum, score) => sum + score, 0) / availableScores.length) * 100) / 100
      : null;
    return { student, subjectScores, average };
  });

  const legerRankedRows = [...legerRows].sort((a, b) =>
    (b.average ?? -1) - (a.average ?? -1) || a.student.name.localeCompare(b.student.name, "id")
  );
  const legerRankByStudent = new Map(
    legerRankedRows.map((item, index) => [item.student.id, item.average === null ? null : index + 1])
  );

  const attendanceSummaryForRombel = attendanceStudents.map((student) => ({
    student,
    ...getAttendanceSummary(student.id),
  }));
  const attendanceSummaryTotals = attendanceSummaryForRombel.reduce((totals, item) => ({
    Hadir: totals.Hadir + item.Hadir,
    Sakit: totals.Sakit + item.Sakit,
    Izin: totals.Izin + item.Izin,
    Alpa: totals.Alpa + item.Alpa,
  }), { Hadir: 0, Sakit: 0, Izin: 0, Alpa: 0 });

  const gradeStudents = students
    .filter(isStudentInSelectedRombel)
    .filter((student) => gradeStudentId === "all" || String(student.id) === gradeStudentId)
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
  const selectedSubject = subjects.find((subject) => subject.id === gradeSubjectId);
  const selectedGradeConfig = getGradeConfig(gradeSubjectId);
  const gradeObjectives = learningObjectives
    .filter((tp) => tp.subjectId === gradeSubjectId && tp.rombel === gradeRombel)
    .slice(0, 5);

  function saveKokurikuler() {
    const studentId = Number(kokurikulerStudentId);
    if (!kokurikulerActivity.trim()) {
      setKokurikulerNotice("Nama kegiatan wajib diisi.");
      return;
    }
    if (!studentId) {
      setKokurikulerNotice("Pilih siswa terlebih dahulu.");
      return;
    }
    if (kokurikulerDimensions.length === 0) {
      setKokurikulerNotice("Pilih minimal satu dimensi profil lulusan.");
      return;
    }
    const existing = kokurikulerRecords.find((record) =>
      record.studentId === studentId && record.rombel === kokurikulerRombel &&
      record.year === school.year && record.semester === school.semester &&
      record.activity.trim().toLowerCase() === kokurikulerActivity.trim().toLowerCase()
    );
    const nextRecord: KokurikulerRecord = {
      id: existing?.id ?? Date.now(), studentId, rombel: kokurikulerRombel,
      year: school.year, semester: school.semester, activity: kokurikulerActivity.trim(),
      theme: kokurikulerTheme.trim(), dimensions: kokurikulerDimensions,
      achievement: kokurikulerAchievement, description: kokurikulerDescription.trim(),
    };
    setKokurikulerRecords((old) => existing
      ? old.map((record) => record.id === existing.id ? nextRecord : record)
      : [...old, nextRecord]
    );
    setKokurikulerNotice(existing ? "Catatan kokurikuler berhasil diperbarui." : "Catatan kokurikuler berhasil disimpan.");
  }

  function editKokurikuler(record: KokurikulerRecord) {
    setKokurikulerStudentId(String(record.studentId));
    setKokurikulerActivity(record.activity);
    setKokurikulerTheme(record.theme);
    setKokurikulerDimensions(record.dimensions);
    setKokurikulerAchievement(record.achievement);
    setKokurikulerDescription(record.description);
    setKokurikulerNotice("Data dipilih untuk diedit. Ubah isian lalu tekan Simpan.");
  }

  function deleteKokurikuler(id: number) {
    if (window.confirm("Hapus catatan kokurikuler ini?")) {
      setKokurikulerRecords((old) => old.filter((record) => record.id !== id));
      setKokurikulerNotice("Catatan kokurikuler dihapus.");
    }
  }


  // EKSTRAKURIKULER
  function saveEkstrakurikuler() {
    const studentId = Number(ekstrakurikulerStudentId);
    if (!ekstrakurikulerActivity.trim()) {
      setEkstrakurikulerNotice("Nama kegiatan ekstrakurikuler wajib diisi.");
      return;
    }
    if (!studentId) {
      setEkstrakurikulerNotice("Pilih siswa terlebih dahulu.");
      return;
    }
    const existing = ekstrakurikulerRecords.find((record) => record.id === ekstrakurikulerEditingId);
    const duplicate = ekstrakurikulerRecords.some((record) =>
      record.id !== ekstrakurikulerEditingId &&
      record.studentId === studentId &&
      record.rombel === ekstrakurikulerRombel &&
      record.year === school.year &&
      record.semester === school.semester &&
      record.activity.trim().toLowerCase() === ekstrakurikulerActivity.trim().toLowerCase()
    );
    if (duplicate) {
      setEkstrakurikulerNotice("Siswa tersebut sudah memiliki catatan untuk kegiatan ini. Silakan edit catatan yang ada.");
      return;
    }
    const nextRecord: EkstrakurikulerRecord = {
      id: existing?.id ?? Date.now(),
      studentId,
      rombel: ekstrakurikulerRombel,
      year: school.year,
      semester: school.semester,
      activity: ekstrakurikulerActivity.trim(),
      achievement: ekstrakurikulerAchievement,
      description: ekstrakurikulerDescription.trim(),
    };
    setEkstrakurikulerRecords((old) => existing
      ? old.map((record) => record.id === existing.id ? nextRecord : record)
      : [...old, nextRecord]
    );
    setEkstrakurikulerNotice(existing ? "Catatan ekstrakurikuler berhasil diperbarui." : "Catatan ekstrakurikuler berhasil disimpan.");
    setEkstrakurikulerEditingId(null);
    setEkstrakurikulerStudentId("");
    setEkstrakurikulerDescription("");
  }

  function editEkstrakurikuler(record: EkstrakurikulerRecord) {
    setEkstrakurikulerRombel(record.rombel);
    setEkstrakurikulerEditingId(record.id);
    setEkstrakurikulerStudentId(String(record.studentId));
    setEkstrakurikulerActivity(record.activity);
    setEkstrakurikulerAchievement(record.achievement);
    setEkstrakurikulerDescription(record.description);
    setEkstrakurikulerNotice("Data dipilih untuk diedit. Ubah isian lalu tekan Simpan.");
  }

  function deleteEkstrakurikuler(id: number) {
    if (window.confirm("Hapus catatan ekstrakurikuler ini?")) {
      setEkstrakurikulerRecords((old) => old.filter((record) => record.id !== id));
      if (ekstrakurikulerEditingId === id) setEkstrakurikulerEditingId(null);
      setEkstrakurikulerNotice("Catatan ekstrakurikuler berhasil dihapus.");
    }
  }

  function resetEkstrakurikulerForm() {
    setEkstrakurikulerEditingId(null);
    setEkstrakurikulerStudentId("");
    setEkstrakurikulerActivity("Pramuka");
    setEkstrakurikulerAchievement("Baik");
    setEkstrakurikulerDescription("");
    setEkstrakurikulerNotice("");
  }

  // DATA SEKOLAH
  function updateSchool(field: string, value: string) {
    setSchool((old) => ({ ...old, [field]: value }));
  }

  // DATA ROMBEL
  function openAddRombelForm() {
    setEditingRombelId(null);
    setRombelForm(emptyRombel);
    setRombelFormOpen(true);
    setRombelNotice("");
  }

  function openEditRombelForm(rombel: Rombel) {
    setEditingRombelId(rombel.id);
    setRombelForm({
      grade: rombel.grade,
      name: rombel.name,
      teacher: rombel.teacher,
    });
    setRombelFormOpen(true);
    setRombelNotice("");
  }

  function saveRombel(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!rombelForm.name.trim()) {
      setRombelNotice("Nama rombel wajib diisi.");
      return;
    }

    const newName = `${rombelForm.grade} - ${rombelForm.name.trim()}`;

    const duplicate = rombels.some(
      (r) =>
        r.id !== editingRombelId &&
        `${r.grade} - ${r.name}`.toLowerCase() === newName.toLowerCase()
    );

    if (duplicate) {
      setRombelNotice("Rombel tersebut sudah terdaftar.");
      return;
    }

    if (editingRombelId !== null) {
      const oldRombel = rombels.find((r) => r.id === editingRombelId);
      const oldName = oldRombel
        ? `${oldRombel.grade} - ${oldRombel.name}`
        : "";

      setRombels((old) =>
        old.map((r) =>
          r.id === editingRombelId
            ? { ...rombelForm, id: editingRombelId }
            : r
        )
      );

      if (oldName && oldName !== newName) {
        setStudents((old) =>
          old.map((s) =>
            s.className === oldName ? { ...s, className: newName } : s
          )
        );

        setTeachers((old) =>
          old.map((t) =>
            t.role === "Guru Kelas" && t.assignment === oldName
              ? { ...t, assignment: newName }
              : t
          )
        );

        setLearningObjectives((old) =>
          old.map((tp) =>
            tp.rombel === oldName ? { ...tp, rombel: newName } : tp
          )
        );
        setScoreRecords((old) =>
          old.map((record) =>
            record.rombel === oldName
              ? { ...record, rombel: newName, key: record.key.replace(`|${oldName}|`, `|${newName}|`) }
              : record
          )
        );
        setAttendanceRecords((old) =>
          old.map((record) =>
            record.rombel === oldName
              ? { ...record, rombel: newName, key: record.key.replace(`|${oldName}|`, `|${newName}|`) }
              : record
          )
        );
        setAttendanceSummaryRecords((old) =>
          old.map((record) => record.rombel === oldName
            ? { ...record, rombel: newName, key: makeAttendanceSummaryKey(record.studentId, newName) }
            : record)
        );
        setKokurikulerRecords((old) =>
          old.map((record) => record.rombel === oldName ? { ...record, rombel: newName } : record)
        );
        setEkstrakurikulerRecords((old) =>
          old.map((record) => record.rombel === oldName ? { ...record, rombel: newName } : record)
        );
      }

      setRombelNotice("Data rombel berhasil diperbarui.");
    } else {
      setRombels((old) => [
        ...old,
        { ...rombelForm, id: Date.now() },
      ]);
      setRombelNotice("Rombel berhasil ditambahkan.");
    }

    setRombelFormOpen(false);
  }

  function deleteRombel(id: number) {
    const target = rombels.find((r) => r.id === id);
    if (!target) return;

    const targetName = `${target.grade} - ${target.name}`;

    const hasStudents = students.some((s) => s.className === targetName);
    const hasTeacher = teachers.some(
      (t) => t.role === "Guru Kelas" && t.assignment === targetName
    );
    const hasTp = learningObjectives.some((tp) => tp.rombel === targetName);
    const hasGrades = scoreRecords.some((record) => record.rombel === targetName);
    const hasAttendance = attendanceRecords.some((record) => record.rombel === targetName);
    const hasAttendanceSummary = attendanceSummaryRecords.some((record) => record.rombel === targetName);
    const hasKokurikuler = kokurikulerRecords.some((record) => record.rombel === targetName);
    const hasEkstrakurikuler = ekstrakurikulerRecords.some((record) => record.rombel === targetName);

    if (hasStudents || hasTeacher || hasTp || hasGrades || hasAttendance || hasAttendanceSummary || hasKokurikuler || hasEkstrakurikuler) {
      alert(
        "Rombel ini masih memiliki siswa, guru, Tujuan Pembelajaran, nilai, data absensi, catatan kokurikuler, atau ekstrakurikuler. Pindahkan atau hapus data terkait terlebih dahulu."
      );
      return;
    }

    if (window.confirm(`Hapus rombel ${targetName}?`)) {
      setRombels((old) => old.filter((r) => r.id !== id));
      setRombelNotice("Rombel berhasil dihapus.");
    }
  }

  // DATA GURU
  function openAddTeacherForm() {
    setEditingTeacherId(null);
    setTeacherForm({
      ...emptyTeacher,
      assignment: rombelOptions[0] || "",
    });
    setTeacherFormOpen(true);
    setTeacherNotice("");
  }

  function openEditTeacherForm(teacher: Teacher) {
    setEditingTeacherId(teacher.id);
    setTeacherForm({
      name: teacher.name,
      nip: teacher.nip,
      nuptk: teacher.nuptk,
      gender: teacher.gender,
      username: teacher.username,
      role: teacher.role,
      assignment: teacher.assignment,
      status: teacher.status,
    });
    setTeacherFormOpen(true);
    setTeacherNotice("");
  }

  function saveTeacher(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!teacherForm.name.trim()) {
      setTeacherNotice("Nama guru wajib diisi.");
      return;
    }

    if (teacherForm.role !== "Admin" && !teacherForm.assignment) {
      setTeacherNotice("Penugasan guru wajib dipilih.");
      return;
    }

    if (editingTeacherId !== null) {
      setTeachers((old) =>
        old.map((teacher) =>
          teacher.id === editingTeacherId
            ? { ...teacherForm, id: editingTeacherId }
            : teacher
        )
      );
      setTeacherNotice("Data guru berhasil diperbarui.");
    } else {
      setTeachers((old) => [
        ...old,
        { ...teacherForm, id: Date.now() },
      ]);
      setTeacherNotice("Data guru berhasil ditambahkan.");
    }

    setTeacherFormOpen(false);
  }

  function deleteTeacher(id: number) {
    if (window.confirm("Yakin ingin menghapus data guru ini?")) {
      setTeachers((old) => old.filter((teacher) => teacher.id !== id));
      setTeacherNotice("Data guru berhasil dihapus.");
    }
  }

  const filteredTeachers = teachers.filter(
    (teacher) =>
      teacher.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      teacher.nip.toLowerCase().includes(teacherSearch.toLowerCase()) ||
      teacher.nuptk.toLowerCase().includes(teacherSearch.toLowerCase())
  );

  // DATA SISWA
  function openAddForm() {
    setEditingId(null);
    setForm({
      ...emptyStudent,
      className: rombelOptions[0] || "",
    });
    setFormOpen(true);
    setNotice("");
  }

  function openEditForm(student: Student) {
    setEditingId(student.id);
    setForm({
      nis: student.nis,
      nisn: student.nisn,
      name: student.name,
      gender: student.gender,
      birthPlace: student.birthPlace,
      birthDate: student.birthDate,
      className: student.className,
      address: student.address,
      parent: student.parent,
    });
    setFormOpen(true);
    setNotice("");
  }

  function saveStudent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.name.trim()) {
      setNotice("Nama siswa wajib diisi.");
      return;
    }

    if (!form.className) {
      setNotice("Pilih rombongan belajar terlebih dahulu.");
      return;
    }

    const duplicate = students.some(
      (s) =>
        s.id !== editingId &&
        ((form.nis && s.nis === form.nis) ||
          (form.nisn && s.nisn === form.nisn))
    );

    if (duplicate) {
      setNotice("NIS atau NISN sudah terdaftar pada siswa lain.");
      return;
    }

    if (editingId !== null) {
      setStudents((old) =>
        old.map((s) =>
          s.id === editingId ? { ...form, id: editingId } : s
        )
      );
      setNotice("Data siswa berhasil diperbarui.");
    } else {
      setStudents((old) => [
        ...old,
        { ...form, id: Date.now() },
      ]);
      setNotice("Siswa berhasil ditambahkan.");
    }

    setFormOpen(false);
  }

  function deleteStudent(id: number) {
    if (window.confirm("Yakin ingin menghapus data siswa ini?")) {
      setStudents((old) => old.filter((s) => s.id !== id));
      setAttendanceRecords((old) => old.filter((record) => record.studentId !== id));
      setAttendanceSummaryRecords((old) => old.filter((record) => record.studentId !== id));
      setKokurikulerRecords((old) => old.filter((record) => record.studentId !== id));
      setEkstrakurikulerRecords((old) => old.filter((record) => record.studentId !== id));
      setNotice("Data siswa berhasil dihapus.");
    }
  }

  // MEMBACA TANGGAL DARI EXCEL
  function formatExcelDate(value: unknown): string {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return value.toISOString().slice(0, 10);
    }

    if (typeof value === "number") {
      const parsed = XLSX.SSF.parse_date_code(value);

      if (parsed) {
        return `${parsed.y}-${String(parsed.m).padStart(2, "0")}-${String(
          parsed.d
        ).padStart(2, "0")}`;
      }
    }

    const text = String(value ?? "").trim();
    if (!text) return "";

    // Format tanggal DD/MM/YYYY
    const match = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);

    if (match) {
      return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(
        2,
        "0"
      )}`;
    }

    return text;
  }

  // IMPOR DATA SISWA DARI EXCEL
  async function importStudents(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportNotice("Sedang membaca file Excel...");

    try {
      const buffer = await file.arrayBuffer();

      const workbook = XLSX.read(buffer, {
        type: "array",
        cellDates: true,
      });

      const firstSheetName = workbook.SheetNames[0];

      if (!firstSheetName) {
        setImportNotice("File Excel tidak memiliki lembar kerja.");
        return;
      }

      const worksheet = workbook.Sheets[firstSheetName];

      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        worksheet,
        { defval: "" }
      );

      if (rows.length === 0) {
        setImportNotice("File Excel tidak memiliki data.");
        return;
      }

      const normalize = (value: unknown) =>
        String(value ?? "")
          .trim()
          .toLowerCase()
          .replace(/[\s_-]/g, "");

      function getValue(
        row: Record<string, unknown>,
        aliases: string[]
      ): unknown {
        const key = Object.keys(row).find((item) =>
          aliases.includes(normalize(item))
        );

        return key ? row[key] : "";
      }

      const imported: Student[] = [];
      let skipped = 0;

      rows.forEach((row, index) => {
        const name = String(
          getValue(row, ["nama", "namasiswa", "namalengkap"]) ?? ""
        ).trim();

        const nis = String(getValue(row, ["nis"]) ?? "").trim();
        const nisn = String(getValue(row, ["nisn"]) ?? "").trim();

        const genderRaw = normalize(
          getValue(row, ["jk", "jeniskelamin", "gender"])
        );

        const birthPlace = String(
          getValue(row, ["tempatlahir"]) ?? ""
        ).trim();

        const birthDate = formatExcelDate(
          getValue(row, ["tanggallahir"])
        );

        const classRaw = String(
          getValue(row, ["rombel", "kelas", "rombonganbelajar"]) ?? ""
        ).trim();

        const address = String(getValue(row, ["alamat"]) ?? "").trim();

        const parent = String(
          getValue(row, [
            "orangtua",
            "namaorangtua",
            "orangtua/wali",
            "wali",
          ]) ?? ""
        ).trim();

        const matchedRombel = rombelOptions.find(
          (option) =>
            normalize(option) === normalize(classRaw) ||
            normalize(option.split(" - ").slice(1).join(" - ")) ===
              normalize(classRaw)
        );

        if (!name || !matchedRombel) {
          skipped++;
          return;
        }

        const duplicateExisting = students.some(
          (student) =>
            (nis && student.nis === nis) ||
            (nisn && student.nisn === nisn)
        );

        const duplicateImported = imported.some(
          (student) =>
            (nis && student.nis === nis) ||
            (nisn && student.nisn === nisn)
        );

        if (duplicateExisting || duplicateImported) {
          skipped++;
          return;
        }

        const gender = ["p", "perempuan", "wanita"].includes(genderRaw)
          ? "Perempuan"
          : "Laki-laki";

        imported.push({
          id: Date.now() + index,
          nis,
          nisn,
          name,
          gender,
          birthPlace,
          birthDate,
          className: matchedRombel,
          address,
          parent,
        });
      });

      if (imported.length > 0) {
        setStudents((old) => [...old, ...imported]);
      }

      setImportNotice(
        `${imported.length} siswa berhasil diimpor. ${skipped} baris dilewati karena nama atau rombel kosong/tidak cocok, atau NIS/NISN sudah terdaftar.`
      );
    } catch (error) {
      console.error("Kesalahan impor Excel:", error);
      setImportNotice(
        "File tidak dapat dibaca. Pastikan file berformat .xlsx atau .xls dan susunan kolomnya sesuai template."
      );
    } finally {
      e.target.value = "";
    }
  }

  // UNDUH TEMPLATE EXCEL
  function downloadStudentTemplate() {
    const template = [
      {
        NIS: "001",
        NISN: "1234567890",
        Nama: "Contoh Nama Siswa",
        "Jenis Kelamin": "L",
        "Tempat Lahir": "Makassar",
        "Tanggal Lahir": "2018-01-15",
        Rombel: rombelOptions[0] || "Kelas 2 - Jendral Soedirman",
        Alamat: "Alamat siswa",
        OrangTua: "Nama orang tua",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(template);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Data Siswa");

    XLSX.writeFile(workbook, "Template_Impor_Siswa.xlsx");
  }

  const filteredStudents = students.filter((s) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      s.name.toLowerCase().includes(keyword) ||
      s.nis.toLowerCase().includes(keyword) ||
      s.nisn.toLowerCase().includes(keyword);

    const matchesClass =
      classFilter === "Semua Rombel" || s.className === classFilter;

    return matchesSearch && matchesClass;
  });

  const field = (
    label: string,
    key: keyof typeof form,
    type = "text",
    placeholder = ""
  ) => (
    <div>
      <label className="mb-1.5 block text-sm font-semibold">{label}</label>
      <input
        className={inputClass}
        type={type}
        value={form[key]}
        placeholder={placeholder}
        onChange={(e) =>
          setForm((old) => ({ ...old, [key]: e.target.value }))
        }
      />
    </div>
  );

  return (
        checkingLogin ? (
      <div className="flex min-h-screen items-center justify-center">
        Memeriksa login...
      </div>
    ) : !user ? (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-xl bg-white p-8 shadow-lg">
   <h1 className="mb-4 text-xl font-bold">Login E-Rapor SD</h1>

<form onSubmit={handleLogin} className="space-y-4">
  <div>
    <label className="mb-1 block text-sm font-semibold">NIP / Username</label>
    <input
      type="text"
      required
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      className="w-full rounded-lg border p-3"
      placeholder="Masukkan NIP atau username"
    />
  </div>

  <div>
    <label className="mb-1 block text-sm font-semibold">Password</label>
    <input
      type="password"
      required
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      className="w-full rounded-lg border p-3"
      placeholder="Masukkan password"
    />
  </div>

  {loginError && (
    <p className="text-sm text-red-600">{loginError}</p>
  )}

  <button
    type="submit"
    disabled={loading}
    className="w-full rounded-lg bg-blue-950 p-3 font-bold text-white"
  >
    {loading ? "Memproses..." : "Masuk"}
  </button>
</form>
        </div>
      </div>
    ) : (
    <div className="min-h-screen bg-slate-100 text-slate-800 md:flex">
      {/* SIDEBAR */}
      <aside className="bg-blue-950 p-4 text-white md:fixed md:inset-y-0 md:w-64 md:overflow-y-auto">
        <div className="mb-6 border-b border-blue-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400 text-2xl">
              🎓
            </div>
            <div>
              <h1 className="text-lg font-bold">E-RAPOR SD</h1>
              <p className="text-xs text-blue-200">Kurikulum Merdeka</p>
            </div>
          </div>
        </div>

        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-blue-300">
          Menu Utama
        </p>

        <nav className="grid grid-cols-2 gap-1 md:block">
          {visibleMenus.map((menu) => (
            <button
              key={menu}
              onClick={() => {
                setActive(menu);
                setNotice("");
              }}
              className={`mb-1 w-full rounded-lg px-3 py-3 text-left text-sm ${
                active === menu
                  ? "bg-yellow-400 font-bold text-blue-950"
                  : "text-blue-100 hover:bg-blue-900"
              }`}
            >
              {menu}
            </button>
          ))}
        </nav>

        <div className="mt-5 border-t border-blue-800 pt-4 text-sm">
          <p className="text-xs text-blue-300">Tahun Pelajaran</p>
          <p className="font-semibold">{school.year}</p>
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <main className="min-w-0 flex-1 p-4 md:ml-64 md:p-8">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">
              Sistem Informasi Akademik
            </p>
            <h2 className="text-2xl font-bold text-blue-950">{active}</h2>
          </div>

          <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
  <p className="text-sm font-bold">{user?.email}</p>
  <p className="text-xs text-slate-500">Akun Login</p>
  <button
    onClick={async () => {
      await supabase.auth.signOut();
      setUser(null);
    }}
    className="mt-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white"
  >
    Keluar
  </button>
</div>
        </header>

        {!loaded ? (
          <p>Memuat data...</p>
        ) : (
          <>
            {/* DASHBOARD */}
            {active === "Dashboard" && (
              <>
                <section className="mb-6 rounded-2xl bg-gradient-to-r from-blue-950 to-blue-700 p-7 text-white">
                  <span className="rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-blue-950">
                    E-RAPOR SEKOLAH
                  </span>
                  <h3 className="mt-4 text-2xl font-bold">
                    Selamat Datang di E-Rapor SD
                  </h3>
                  <p className="mt-2 text-sm text-blue-100">{school.name}</p>
                </section>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[
                    [String(students.length), "Jumlah Siswa"],
                    [String(teachers.length), "Jumlah Guru"],
                    [String(rombels.length), "Rombongan Belajar"],
                    [String(subjects.length), "Mata Pelajaran"],
                  ].map(([value, label]) => (
                    <div
                      key={label}
                      className="rounded-xl bg-white p-5 shadow-sm"
                    >
                      <p className="text-2xl font-bold text-blue-950">
                        {value}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">{label}</p>
                    </div>
                  ))}
                </div>

                <section className="mt-6 rounded-xl bg-white p-5 shadow-sm">
                  <h3 className="font-bold text-blue-950">
                    Informasi Sekolah
                  </h3>
                  <p className="mt-3 font-semibold">{school.name}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Tahun Pelajaran {school.year} · Semester {school.semester}
                  </p>
                  <button
                    onClick={() => setActive("Data Sekolah")}
                    className="mt-4 rounded-lg bg-blue-950 px-4 py-2 text-sm text-white"
                  >
                    Lengkapi Data Sekolah
                  </button>
                </section>
              </>
            )}

            {/* DATA SEKOLAH */}
            {active === "Data Sekolah" && (
              <section className="rounded-2xl bg-white p-5 shadow-sm md:p-7">
                <h3 className="mb-5 text-lg font-bold text-blue-950">
                  Identitas Sekolah
                </h3>

                <div className="grid gap-4 md:grid-cols-2">
                  {[
                    ["Nama Sekolah", "name"],
                    ["NPSN", "npsn"],
                    ["Alamat Sekolah", "address"],
                    ["Nama Kepala Sekolah", "principal"],
                    ["NIP Kepala Sekolah", "principalNip"],
                    ["Tahun Pelajaran", "year"],
                  ].map(([label, key]) => (
                    <div key={key}>
                      <label className="mb-1.5 block text-sm font-semibold">
                        {label}
                      </label>
                      <input
                        className={inputClass}
                        value={school[key as keyof typeof school]}
                        onChange={(e) => updateSchool(key, e.target.value)}
                      />
                    </div>
                  ))}

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold">
                      Semester
                    </label>
                    <select
                      className={inputClass}
                      value={school.semester}
                      onChange={(e) =>
                        updateSchool("semester", e.target.value)
                      }
                    >
                      <option>Ganjil</option>
                      <option>Genap</option>
                    </select>
                  </div>
                </div>

                <p className="mt-5 text-sm text-green-700">
                  Data tersimpan otomatis di browser ini.
                </p>
              </section>
            )}

            {/* ROMBONGAN BELAJAR */}
            {active === "Rombongan Belajar" && (
              <>
                <div className="mb-5 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-2xl font-bold text-blue-950">
                      {rombels.length}
                    </p>
                    <p className="text-sm text-slate-500">Total Rombel</p>
                  </div>

                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-2xl font-bold text-blue-950">
                      {students.length}
                    </p>
                    <p className="text-sm text-slate-500">Total Siswa</p>
                  </div>
                </div>

                <section className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-blue-950">
                        Daftar Rombongan Belajar
                      </h3>
                      <p className="text-sm text-slate-500">
                        Buat rombel berdasarkan tingkat kelas dan nama pahlawan.
                      </p>
                    </div>

                    <button
                      onClick={openAddRombelForm}
                      className="rounded-lg bg-blue-950 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                      + Tambah Rombel
                    </button>
                  </div>

                  {rombelNotice && (
                    <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                      {rombelNotice}
                    </p>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="bg-blue-950 text-white">
                          {[
                            "No",
                            "Tingkat Kelas",
                            "Nama Rombel",
                            "Wali Kelas",
                            "Jumlah Siswa",
                            "Opsi",
                          ].map((heading) => (
                            <th key={heading} className="p-3">
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {rombels.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="p-8 text-center text-slate-400"
                            >
                              Belum ada rombongan belajar.
                            </td>
                          </tr>
                        ) : (
                          rombels.map((rombel, index) => {
                            const fullName = `${rombel.grade} - ${rombel.name}`;
                            const totalStudents = students.filter(
                              (s) => s.className === fullName
                            ).length;

                            return (
                              <tr
                                key={rombel.id}
                                className="border-b border-slate-200 hover:bg-blue-50"
                              >
                                <td className="p-3">{index + 1}</td>
                                <td className="p-3">{rombel.grade}</td>
                                <td className="p-3 font-semibold">
                                  {rombel.name}
                                </td>
                                <td className="p-3">{rombel.teacher || "-"}</td>
                                <td className="p-3">{totalStudents}</td>
                                <td className="p-3">
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() =>
                                        openEditRombelForm(rombel)
                                      }
                                      className="rounded bg-yellow-100 px-3 py-1.5 text-yellow-800"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() => deleteRombel(rombel.id)}
                                      className="rounded bg-red-100 px-3 py-1.5 text-red-700"
                                    >
                                      Hapus
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Data rombel tersimpan otomatis di browser ini.
                  </p>
                </section>

                {rombelFormOpen && (
                  <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
                    <section className="my-6 w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl md:p-7">
                      <div className="mb-5 flex items-center justify-between">
                        <h3 className="text-xl font-bold text-blue-950">
                          {editingRombelId !== null
                            ? "Edit Rombongan Belajar"
                            : "Tambah Rombongan Belajar"}
                        </h3>
                        <button
                          onClick={() => setRombelFormOpen(false)}
                          className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
                        >
                          ✕
                        </button>
                      </div>

                      <form onSubmit={saveRombel}>
                        <div className="grid gap-4">
                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Tingkat Kelas
                            </label>
                            <select
                              className={inputClass}
                              value={rombelForm.grade}
                              onChange={(e) =>
                                setRombelForm({
                                  ...rombelForm,
                                  grade: e.target.value,
                                })
                              }
                            >
                              {[1, 2, 3, 4, 5, 6].map((n) => (
                                <option key={n}>Kelas {n}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Nama Rombel *
                            </label>
                            <input
                              className={inputClass}
                              value={rombelForm.name}
                              onChange={(e) =>
                                setRombelForm({
                                  ...rombelForm,
                                  name: e.target.value,
                                })
                              }
                              placeholder="Contoh: Jendral Soedirman"
                              required
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Wali Kelas
                            </label>
                            <select
                              className={inputClass}
                              value={rombelForm.teacher}
                              onChange={(e) =>
                                setRombelForm({
                                  ...rombelForm,
                                  teacher: e.target.value,
                                })
                              }
                            >
                              <option value="">Belum ditentukan</option>
                              {teachers
                                .filter(
                                  (t) =>
                                    t.role === "Guru Kelas" &&
                                    t.status === "Aktif"
                                )
                                .map((t) => (
                                  <option key={t.id} value={t.name}>
                                    {t.name}
                                  </option>
                                ))}
                            </select>
                          </div>
                        </div>

                        {rombelNotice && (
                          <p className="mt-4 text-sm text-red-600">
                            {rombelNotice}
                          </p>
                        )}

                        <div className="mt-6 flex justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setRombelFormOpen(false)}
                            className="rounded-lg border border-slate-300 px-5 py-3 text-sm"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white"
                          >
                            Simpan Rombel
                          </button>
                        </div>
                      </form>
                    </section>
                  </div>
                )}
              </>
            )}

            {/* DATA GURU */}
            {active === "Data Guru" && (
              <>
                <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-3">
                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-2xl font-bold text-blue-950">
                      {teachers.length}
                    </p>
                    <p className="text-sm text-slate-500">Total Guru</p>
                  </div>

                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-2xl font-bold text-blue-950">
                      {teachers.filter((t) => t.role === "Guru Kelas").length}
                    </p>
                    <p className="text-sm text-slate-500">Guru Kelas</p>
                  </div>

                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-2xl font-bold text-blue-950">
                      {teachers.filter((t) => t.role === "Guru Mapel").length}
                    </p>
                    <p className="text-sm text-slate-500">Guru Mapel</p>
                  </div>
                </div>

                <section className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-blue-950">
                        Daftar Guru dan Tenaga Pendidik
                      </h3>
                      <p className="text-sm text-slate-500">
                        Atur identitas, jabatan, dan penugasan setiap guru.
                      </p>
                    </div>

                    <button
                      onClick={openAddTeacherForm}
                      className="rounded-lg bg-blue-950 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                    >
                      + Tambah Guru
                    </button>
                  </div>

                  <input
                    className={`${inputClass} mb-4`}
                    placeholder="Cari nama, NIP, atau NUPTK..."
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                  />

                  {teacherNotice && (
                    <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                      {teacherNotice}
                    </p>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="bg-blue-950 text-white">
                          {[
                            "No",
                            "Nama Guru",
                            "NIP",
                            "NUPTK",
                            "Jabatan",
                            "Penugasan",
                            "Status",
                            "Opsi",
                          ].map((heading) => (
                            <th key={heading} className="p-3">
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {filteredTeachers.length === 0 ? (
                          <tr>
                            <td
                              colSpan={8}
                              className="p-8 text-center text-slate-400"
                            >
                              Belum ada data guru. Klik Tambah Guru untuk memulai.
                            </td>
                          </tr>
                        ) : (
                          filteredTeachers.map((teacher, index) => (
                            <tr
                              key={teacher.id}
                              className="border-b border-slate-200 hover:bg-blue-50"
                            >
                              <td className="p-3">{index + 1}</td>
                              <td className="p-3 font-semibold">
                                {teacher.name}
                              </td>
                              <td className="p-3">{teacher.nip || "-"}</td>
                              <td className="p-3">{teacher.nuptk || "-"}</td>
                              <td className="p-3">{teacher.role}</td>
                              <td className="p-3">
                                {teacher.role === "Admin"
                                  ? "Semua data"
                                  : teacher.assignment}
                              </td>
                              <td className="p-3">{teacher.status}</td>
                              <td className="p-3">
                                <div className="flex gap-2">
                                  <button
                                    onClick={() =>
                                      openEditTeacherForm(teacher)
                                    }
                                    className="rounded bg-yellow-100 px-3 py-1.5 text-yellow-800"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => deleteTeacher(teacher.id)}
                                    className="rounded bg-red-100 px-3 py-1.5 text-red-700"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Data tersimpan di browser ini. Login dan hak akses online
                    belum diaktifkan.
                  </p>
                </section>

                {teacherFormOpen && (
                  <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
                    <section className="my-6 w-full max-w-3xl rounded-2xl bg-white p-5 shadow-xl md:p-7">
                      <div className="mb-5 flex items-center justify-between">
                        <h3 className="text-xl font-bold text-blue-950">
                          {editingTeacherId !== null
                            ? "Edit Data Guru"
                            : "Tambah Data Guru"}
                        </h3>
                        <button
                          onClick={() => setTeacherFormOpen(false)}
                          className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
                        >
                          ✕
                        </button>
                      </div>

                      <form onSubmit={saveTeacher}>
                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Nama Lengkap *
                            </label>
                            <input
                              className={inputClass}
                              value={teacherForm.name}
                              onChange={(e) =>
                                setTeacherForm({
                                  ...teacherForm,
                                  name: e.target.value,
                                })
                              }
                              placeholder="Nama lengkap guru"
                              required
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Jenis Kelamin
                            </label>
                            <select
                              className={inputClass}
                              value={teacherForm.gender}
                              onChange={(e) =>
                                setTeacherForm({
                                  ...teacherForm,
                                  gender: e.target.value,
                                })
                              }
                            >
                              <option>Laki-laki</option>
                              <option>Perempuan</option>
                            </select>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              NIP
                            </label>
                            <input
                              className={inputClass}
                              value={teacherForm.nip}
                              onChange={(e) =>
                                setTeacherForm({
                                  ...teacherForm,
                                  nip: e.target.value,
                                })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              NUPTK
                            </label>
                            <input
                              className={inputClass}
                              value={teacherForm.nuptk}
                              onChange={(e) =>
                                setTeacherForm({
                                  ...teacherForm,
                                  nuptk: e.target.value,
                                })
                              }
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Username
                            </label>
                            <input
                              className={inputClass}
                              value={teacherForm.username}
                              onChange={(e) =>
                                setTeacherForm({
                                  ...teacherForm,
                                  username: e.target.value,
                                })
                              }
                              placeholder="Username akun (opsional)"
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Jabatan / Peran
                            </label>
                            <select
                              className={inputClass}
                              value={teacherForm.role}
                              onChange={(e) =>
                                setTeacherForm({
                                  ...teacherForm,
                                  role: e.target.value,
                                  assignment:
                                    e.target.value === "Guru Mapel"
                                      ? subjects[0]?.name || ""
                                      : rombelOptions[0] || "",
                                })
                              }
                            >
                              <option>Guru Kelas</option>
                              <option>Guru Mapel</option>
                              <option>Admin</option>
                            </select>
                          </div>

                          {teacherForm.role !== "Admin" && (
                            <div>
                              <label className="mb-1.5 block text-sm font-semibold">
                                {teacherForm.role === "Guru Kelas"
                                  ? "Rombel yang Ditugaskan"
                                  : "Mata Pelajaran yang Ditugaskan"}
                              </label>

                              <select
                                className={inputClass}
                                value={teacherForm.assignment}
                                onChange={(e) =>
                                  setTeacherForm({
                                    ...teacherForm,
                                    assignment: e.target.value,
                                  })
                                }
                              >
                                {teacherForm.role === "Guru Kelas" ? (
                                  rombelOptions.map((rombel) => (
                                    <option key={rombel} value={rombel}>
                                      {rombel}
                                    </option>
                                  ))
                                ) : (
                                  subjects.map((subject) => (
                                    <option key={subject.id} value={subject.name}>
                                      {subject.name}
                                    </option>
                                  ))
                                )}
                              </select>

                              {teacherForm.role === "Guru Kelas" &&
                                rombelOptions.length === 0 && (
                                  <p className="mt-1 text-xs text-red-600">
                                    Buat rombel terlebih dahulu.
                                  </p>
                                )}
                            </div>
                          )}

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Status
                            </label>
                            <select
                              className={inputClass}
                              value={teacherForm.status}
                              onChange={(e) =>
                                setTeacherForm({
                                  ...teacherForm,
                                  status: e.target.value,
                                })
                              }
                            >
                              <option>Aktif</option>
                              <option>Nonaktif</option>
                            </select>
                          </div>
                        </div>

                        <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                          Username di sini hanya dicatat sebagai data. Jangan
                          masukkan password. Akun login dan pembatasan hak akses
                          akan dibuat setelah database terhubung.
                        </div>

                        <div className="mt-6 flex flex-wrap justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setTeacherFormOpen(false)}
                            className="rounded-lg border border-slate-300 px-5 py-3 text-sm"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white"
                          >
                            Simpan Guru
                          </button>
                        </div>
                      </form>
                    </section>
                  </div>
                )}
              </>
            )}

            {/* DATA SISWA */}
            {active === "Data Siswa" && (
              <>
                <div className="mb-5 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-2xl font-bold text-blue-950">
                      {students.length}
                    </p>
                    <p className="text-sm text-slate-500">Total Siswa</p>
                  </div>

                  <div className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-2xl font-bold text-blue-950">
                      {students.filter((s) => s.gender === "Perempuan").length}
                    </p>
                    <p className="text-sm text-slate-500">Siswa Perempuan</p>
                  </div>
                </div>

                <section className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-blue-950">
                        Daftar Peserta Didik
                      </h3>
                      <p className="text-sm text-slate-500">
                        Kelola identitas peserta didik.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={downloadStudentTemplate}
                        className="rounded-lg border border-blue-950 px-4 py-3 text-sm font-semibold text-blue-950 hover:bg-blue-50"
                      >
                        ↓ Template Excel
                      </button>

                      <label className="cursor-pointer rounded-lg bg-green-700 px-4 py-3 text-sm font-semibold text-white hover:bg-green-800">
                        ↑ Impor Excel
                        <input
                          type="file"
                          accept=".xlsx,.xls"
                          onChange={importStudents}
                          className="hidden"
                        />
                      </label>

                      <button
                        onClick={openAddForm}
                        className="rounded-lg bg-blue-950 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                      >
                        + Tambah Siswa
                      </button>
                    </div>
                  </div>

                  <div className="mb-4 grid gap-3 md:grid-cols-2">
                    <input
                      className={inputClass}
                      placeholder="Cari nama, NIS, atau NISN..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                      className={inputClass}
                      value={classFilter}
                      onChange={(e) => setClassFilter(e.target.value)}
                    >
                      <option>Semua Rombel</option>
                      {rombelOptions.map((rombel) => (
                        <option key={rombel}>{rombel}</option>
                      ))}
                    </select>
                  </div>

                  {notice && (
                    <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                      {notice}
                    </p>
                  )}

                  {importNotice && (
                    <p className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                      {importNotice}
                    </p>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="bg-blue-950 text-white">
                          {[
                            "No",
                            "NIS",
                            "NISN",
                            "Nama Siswa",
                            "L/P",
                            "Rombel",
                            "Opsi",
                          ].map((h) => (
                            <th key={h} className="p-3">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {filteredStudents.length === 0 ? (
                          <tr>
                            <td
                              colSpan={7}
                              className="p-8 text-center text-slate-400"
                            >
                              Belum ada data siswa. Klik Tambah Siswa untuk memulai.
                            </td>
                          </tr>
                        ) : (
                          filteredStudents.map((s, index) => (
                            <tr
                              key={s.id}
                              className="border-b border-slate-200 hover:bg-blue-50"
                            >
                              <td className="p-3">{index + 1}</td>
                              <td className="p-3">{s.nis || "-"}</td>
                              <td className="p-3">{s.nisn || "-"}</td>
                              <td className="p-3 font-semibold">{s.name}</td>
                              <td className="p-3">
                                {s.gender === "Laki-laki" ? "L" : "P"}
                              </td>
                              <td className="p-3">{s.className}</td>
                              <td className="p-3">
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => openEditForm(s)}
                                    className="rounded bg-yellow-100 px-3 py-1.5 text-yellow-800"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => deleteStudent(s.id)}
                                    className="rounded bg-red-100 px-3 py-1.5 text-red-700"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Menampilkan {filteredStudents.length} dari {students.length} siswa.
                  </p>
                </section>

                {formOpen && (
                  <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
                    <section className="my-6 w-full max-w-3xl rounded-2xl bg-white p-5 shadow-xl md:p-7">
                      <div className="mb-5 flex items-center justify-between">
                        <h3 className="text-xl font-bold text-blue-950">
                          {editingId !== null
                            ? "Edit Data Siswa"
                            : "Tambah Data Siswa"}
                        </h3>
                        <button
                          onClick={() => setFormOpen(false)}
                          className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
                        >
                          ✕
                        </button>
                      </div>

                      <form onSubmit={saveStudent}>
                        <div className="grid gap-4 md:grid-cols-2">
                          {field(
                            "Nama Lengkap",
                            "name",
                            "text",
                            "Nama sesuai dokumen resmi"
                          )}

                          {field("NIS", "nis", "text", "Nomor induk siswa")}
                          {field(
                            "NISN",
                            "nisn",
                            "text",
                            "Nomor induk siswa nasional"
                          )}

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Jenis Kelamin
                            </label>
                            <select
                              className={inputClass}
                              value={form.gender}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  gender: e.target.value,
                                })
                              }
                            >
                              <option>Laki-laki</option>
                              <option>Perempuan</option>
                            </select>
                          </div>

                          {field("Tempat Lahir", "birthPlace")}
                          {field("Tanggal Lahir", "birthDate", "date")}

                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">
                              Rombongan Belajar
                            </label>
                            <select
                              className={inputClass}
                              value={form.className}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  className: e.target.value,
                                })
                              }
                              required
                            >
                              {rombelOptions.map((rombel) => (
                                <option key={rombel}>{rombel}</option>
                              ))}
                            </select>

                            {rombelOptions.length === 0 && (
                              <p className="mt-1 text-xs text-red-600">
                                Tambahkan rombel terlebih dahulu melalui menu
                                Rombongan Belajar.
                              </p>
                            )}
                          </div>

                          {field("Nama Orang Tua/Wali", "parent")}

                          <div className="md:col-span-2">
                            <label className="mb-1.5 block text-sm font-semibold">
                              Alamat
                            </label>
                            <textarea
                              className={inputClass}
                              rows={2}
                              value={form.address}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  address: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className="mt-6 flex flex-wrap justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setFormOpen(false)}
                            className="rounded-lg border border-slate-300 px-5 py-3 text-sm"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            disabled={rombelOptions.length === 0}
                            className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                          >
                            Simpan Siswa
                          </button>
                        </div>
                      </form>
                    </section>
                  </div>
                )}
              </>
            )}

            {/* MATA PELAJARAN */}
            {active === "Mata Pelajaran" && (
              <section className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-blue-950">Daftar Mata Pelajaran</h3>
                    <p className="text-sm text-slate-500">
                      Tambahkan, ubah, dan hapus mata pelajaran yang digunakan dalam rapor.
                    </p>
                  </div>
                  <button
                    onClick={openAddSubjectForm}
                    className="rounded-lg bg-blue-950 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    + Tambah Mata Pelajaran
                  </button>
                </div>

                {subjectNotice && (
                  <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {subjectNotice}
                  </p>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-blue-950 text-white">
                        <th className="p-3">No</th>
                        <th className="p-3">Nama Mata Pelajaran</th>
                        <th className="p-3">Jumlah TP</th>
                        <th className="p-3">Opsi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjects.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-8 text-center text-slate-400">
                            Belum ada mata pelajaran. Klik Tambah Mata Pelajaran.
                          </td>
                        </tr>
                      ) : (
                        subjects.map((subject, index) => (
                          <tr key={subject.id} className="border-b border-slate-200 hover:bg-blue-50">
                            <td className="p-3">{index + 1}</td>
                            <td className="p-3 font-semibold">{subject.name}</td>
                            <td className="p-3">
                              {learningObjectives.filter((tp) => tp.subjectId === subject.id).length}
                            </td>
                            <td className="p-3">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => openEditSubjectForm(subject)}
                                  className="rounded bg-yellow-100 px-3 py-1.5 text-yellow-800"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteSubject(subject.id)}
                                  className="rounded bg-red-100 px-3 py-1.5 text-red-700"
                                >
                                  Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {subjectFormOpen && (
                  <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
                    <section className="my-6 w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl md:p-7">
                      <h3 className="mb-5 text-xl font-bold text-blue-950">
                        {editingSubjectId !== null ? "Edit Mata Pelajaran" : "Tambah Mata Pelajaran"}
                      </h3>
                      <form onSubmit={saveSubject}>
                        <label className="mb-1.5 block text-sm font-semibold">Nama Mata Pelajaran *</label>
                        <input
                          className={inputClass}
                          value={subjectName}
                          onChange={(e) => setSubjectName(e.target.value)}
                          placeholder="Contoh: Bahasa Indonesia"
                          required
                        />
                        {subjectNotice && (
                          <p className="mt-3 text-sm text-red-600">{subjectNotice}</p>
                        )}
                        <div className="mt-6 flex justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setSubjectFormOpen(false)}
                            className="rounded-lg border border-slate-300 px-5 py-3 text-sm"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white"
                          >
                            Simpan Mata Pelajaran
                          </button>
                        </div>
                      </form>
                    </section>
                  </div>
                )}
                <p className="mt-4 text-xs text-slate-400">
                  Data mata pelajaran tersimpan otomatis di browser ini.
                </p>
              </section>
            )}

            {/* TUJUAN PEMBELAJARAN */}
            {active === "Tujuan Pembelajaran" && (
              <section className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-blue-950">Daftar Tujuan Pembelajaran</h3>
                    <p className="text-sm text-slate-500">
                      Masukkan TP sesuai mata pelajaran dan rombongan belajar.
                    </p>
                  </div>
                  <button
                    onClick={openAddTpForm}
                    disabled={subjects.length === 0 || rombelOptions.length === 0}
                    className="rounded-lg bg-blue-950 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    + Tambah TP
                  </button>
                </div>

                {tpNotice && (
                  <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                    {tpNotice}
                  </p>
                )}

                <div className="mb-4 grid gap-3 md:grid-cols-2">
                  <select
                    className={inputClass}
                    value={tpSubjectFilter}
                    onChange={(e) => setTpSubjectFilter(e.target.value)}
                  >
                    <option value="Semua Mata Pelajaran">Semua Mata Pelajaran</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={String(subject.id)}>{subject.name}</option>
                    ))}
                  </select>
                  <select
                    className={inputClass}
                    value={tpRombelFilter}
                    onChange={(e) => setTpRombelFilter(e.target.value)}
                  >
                    <option value="Semua Rombel">Semua Rombel</option>
                    {rombelOptions.map((rombel) => (
                      <option key={rombel} value={rombel}>{rombel}</option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-blue-950 text-white">
                        <th className="p-3">No</th>
                        <th className="p-3">Mata Pelajaran</th>
                        <th className="p-3">Rombel</th>
                        <th className="p-3">Tujuan Pembelajaran</th>
                        <th className="p-3">Opsi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLearningObjectives.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-slate-400">
                            Belum ada Tujuan Pembelajaran untuk pilihan tersebut.
                          </td>
                        </tr>
                      ) : (
                        filteredLearningObjectives.map((tp, index) => (
                          <tr key={tp.id} className="border-b border-slate-200 align-top hover:bg-blue-50">
                            <td className="p-3">{index + 1}</td>
                            <td className="p-3 font-semibold">
                              {subjects.find((subject) => subject.id === tp.subjectId)?.name || "Mata pelajaran tidak ditemukan"}
                            </td>
                            <td className="p-3">{tp.rombel}</td>
                            <td className="whitespace-pre-wrap p-3">{tp.description}</td>
                            <td className="p-3">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => openEditTpForm(tp)}
                                  className="rounded bg-yellow-100 px-3 py-1.5 text-yellow-800"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => deleteTp(tp.id)}
                                  className="rounded bg-red-100 px-3 py-1.5 text-red-700"
                                >
                                  Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {tpFormOpen && (
                  <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
                    <section className="my-6 w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl md:p-7">
                      <h3 className="mb-5 text-xl font-bold text-blue-950">
                        {editingTpId !== null ? "Edit Tujuan Pembelajaran" : "Tambah Tujuan Pembelajaran"}
                      </h3>
                      <form onSubmit={saveTp}>
                        <div className="grid gap-4">
                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">Mata Pelajaran *</label>
                            <select
                              className={inputClass}
                              value={tpForm.subjectId}
                              onChange={(e) => setTpForm({ ...tpForm, subjectId: Number(e.target.value) })}
                              required
                            >
                              {subjects.map((subject) => (
                                <option key={subject.id} value={subject.id}>{subject.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">Rombongan Belajar *</label>
                            <select
                              className={inputClass}
                              value={tpForm.rombel}
                              onChange={(e) => setTpForm({ ...tpForm, rombel: e.target.value })}
                              required
                            >
                              {rombelOptions.map((rombel) => (
                                <option key={rombel} value={rombel}>{rombel}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="mb-1.5 block text-sm font-semibold">Tujuan Pembelajaran *</label>
                            <textarea
                              className={inputClass}
                              rows={5}
                              value={tpForm.description}
                              onChange={(e) => setTpForm({ ...tpForm, description: e.target.value })}
                              placeholder="Tuliskan tujuan pembelajaran..."
                              required
                            />
                          </div>
                        </div>
                        {tpNotice && <p className="mt-3 text-sm text-red-600">{tpNotice}</p>}
                        <div className="mt-6 flex justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setTpFormOpen(false)}
                            className="rounded-lg border border-slate-300 px-5 py-3 text-sm"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            disabled={subjects.length === 0 || rombelOptions.length === 0}
                            className="rounded-lg bg-blue-950 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                          >
                            Simpan TP
                          </button>
                        </div>
                      </form>
                    </section>
                  </div>
                )}
                <p className="mt-4 text-xs text-slate-400">
                  Data Tujuan Pembelajaran tersimpan otomatis di browser ini.
                </p>
              </section>
            )}

            {/* INPUT NILAI */}
            {active === "Input Nilai" && (
              <section className="space-y-5">
                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <h3 className="text-lg font-bold text-blue-950">Pengaturan Input Nilai</h3>
                  <p className="mt-1 text-sm text-slate-500">
Pilih rombel dan mata pelajaran. Nilai akhir dihitung dari rata-rata semua nilai TP, STS, dan SAS yang sudah diisi.
                  </p>
                  <div className="mt-4 grid gap-4 md:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Rombongan Belajar</label>
                      <select className={inputClass} value={gradeRombel} onChange={(e) => { setGradeRombel(e.target.value); setGradeStudentId("all"); }}>
                        {rombelOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Mata Pelajaran</label>
                      <select className={inputClass} value={gradeSubjectId} onChange={(e) => setGradeSubjectId(Number(e.target.value))}>
                        {subjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold">KKTP</label>
                      <input className={inputClass} type="number" min="0" max="100" value={selectedGradeConfig.kktp}
                        onChange={(e) => updateGradeConfig(Math.max(0, Math.min(100, Number(e.target.value))))} />
                    </div>
                  </div>
                  <div className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
                    <strong>Perhitungan nilai akhir:</strong> jumlah seluruh nilai TP 1–5, STS, dan SAS yang terisi dibagi banyaknya komponen yang terisi. Tidak menggunakan bobot atau persentase.
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-blue-950">Daftar Nilai Siswa</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {gradeRombel || "Belum ada rombel"} · {selectedSubject?.name || "Belum ada mata pelajaran"} · {school.year} Semester {school.semester}
                    </p>
                  </div>
                  <div className="mb-4 max-w-md">
                    <label className="mb-1 block text-sm font-semibold">Pilih Siswa</label>
                    <select className={inputClass} value={gradeStudentId} onChange={(e) => setGradeStudentId(e.target.value)}>
                      <option value="all">Semua siswa di rombel ini</option>
                      {students.filter(isStudentInSelectedRombel).sort((a, b) => a.name.localeCompare(b.name, "id")).map((student) => (
                        <option key={student.id} value={String(student.id)}>{student.name}</option>
                      ))}
                    </select>
                    <p className="mt-1 text-xs text-slate-500">Pilih satu siswa untuk mengisi nilainya sendiri, atau pilih “Semua siswa” untuk menampilkan seluruh daftar kelas.</p>
                  </div>
                  {gradeNotice && <p className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">{gradeNotice}</p>}
                  {gradeStudents.length === 0 ? (
                    <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                      Belum ada siswa yang terhubung ke rombel ini. Buka menu Data Siswa, edit data siswa, lalu pastikan kolom Rombongan Belajar sama dengan pilihan rombel di atas.
                    </p>
                  ) : subjects.length === 0 ? (
                    <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">Tambahkan mata pelajaran terlebih dahulu.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1450px] border-collapse text-left text-xs">
                        <thead>
                          <tr className="bg-blue-950 text-white">
                            <th className="sticky left-0 z-10 bg-blue-950 p-2">No</th>
                            <th className="sticky left-10 z-10 min-w-[190px] bg-blue-950 p-2">Nama Siswa</th>
                            {[1, 2, 3, 4, 5].map((n) => <th key={n} className="min-w-[85px] p-2">TP {n}</th>)}
                            <th className="min-w-[85px] p-2">STS</th>
                            <th className="min-w-[85px] p-2">SAS</th>
                            <th className="min-w-[110px] p-2">Nilai Akhir (Rata-rata)</th>
                            <th className="min-w-[110px] p-2">Koreksi Nilai Rapor</th>
                            <th className="min-w-[260px] p-2">Deskripsi Capaian</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gradeStudents.map((student, index) => {
                            const record = getScoreRecord(student.id);
                            const automaticGrade = calculateAutomaticGrade(record);
                            const finalGrade = getFinalGrade(record);
                            return (
                              <tr key={student.id} className="border-b border-slate-200 align-top hover:bg-blue-50">
                                <td className="sticky left-0 bg-white p-2">{index + 1}</td>
                                <td className="sticky left-10 bg-white p-2 font-semibold">{student.name}</td>
                                {[0, 1, 2, 3, 4].map((n) => (
                                  <td key={n} className="p-2">
                                    <input aria-label={`TP ${n + 1} ${student.name}`} className="w-16 rounded border border-slate-300 px-2 py-2"
                                      type="number" min="0" max="100" placeholder="-" value={record.tpScores[n] ?? ""}
                                      onChange={(e) => updateScoreNumber(student.id, `tp${n + 1}` as "tp1" | "tp2" | "tp3" | "tp4" | "tp5", e.target.value)} />
                                  </td>
                                ))}
                                <td className="p-2">
                                  <input aria-label={`STS ${student.name}`} className="w-16 rounded border border-slate-300 px-2 py-2"
                                    type="number" min="0" max="100" placeholder="-" value={record.sts ?? ""}
                                    onChange={(e) => updateScoreNumber(student.id, "sts", e.target.value)} />
                                </td>
                                <td className="p-2">
                                  <input aria-label={`SAS ${student.name}`} className="w-16 rounded border border-slate-300 px-2 py-2"
                                    type="number" min="0" max="100" placeholder="-" value={record.sas ?? ""}
                                    onChange={(e) => updateScoreNumber(student.id, "sas", e.target.value)} />
                                </td>
                                <td className="p-2 text-center font-bold text-blue-950">{automaticGrade ?? "—"}</td>
                                <td className="p-2">
                                  <input aria-label={`Nilai rapor ${student.name}`} className="w-20 rounded border border-blue-300 bg-blue-50 px-2 py-2 font-semibold"
                                    type="number" min="0" max="100" placeholder={automaticGrade === null ? "Isi manual" : String(automaticGrade)}
                                    value={record.reportScore ?? ""}
                                    onChange={(e) => updateScoreNumber(student.id, "reportScore", e.target.value)} />
                                  {record.reportScore !== null && (
                                    <button className="mt-1 block text-[10px] text-blue-700 underline"
                                      onClick={() => updateStudentScore(student.id, { reportScore: null })}>Pakai otomatis</button>
                                  )}
                                </td>
                                <td className="p-2">
                                  <textarea className="w-64 rounded border border-slate-300 p-2" rows={3}
                                    placeholder="Deskripsi otomatis akan muncul setelah nilai TP diisi"
                                    value={record.descriptionManual ? record.description : (record.description || (record.tpScores.some((value) => value !== null) ? makeAutoDescription(record) : ""))}
                                    onChange={(e) => updateStudentScore(student.id, { description: e.target.value, descriptionManual: true })} />
                                  <button className="mt-1 text-[10px] text-blue-700 underline"
                                    onClick={() => updateStudentScore(student.id, { description: makeAutoDescription(record), descriptionManual: false })}>
                                    Buat ulang deskripsi otomatis
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <p className="mt-4 text-xs text-slate-500">
                    Data nilai dan pengaturan bobot tersimpan otomatis di browser ini. Nilai rapor manual dapat diisi meskipun semua kolom TP, STS, dan SAS kosong.
                  </p>
                </div>
              </section>
            )}

            {/* ABSENSI */}
            {active === "Absensi" && (
              <section className="space-y-5">
                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <h3 className="text-lg font-bold text-blue-950">Rekap Kehadiran Siswa</h3>
                  <p className="mt-1 text-sm text-slate-500">Masukkan jumlah total kehadiran setiap siswa selama satu semester. Tidak perlu mengisi absensi setiap hari.</p>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Rombongan Belajar</label>
                      <select className={inputClass} value={attendanceRombel} onChange={(e) => { setAttendanceRombel(e.target.value); setAttendanceNotice(""); }}>
                        {rombelOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Tahun Ajaran dan Semester</label>
                      <div className={`${inputClass} bg-slate-50 text-slate-700`}>{school.year} · Semester {school.semester}</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {[
                    { label: "Total Hadir", value: attendanceSummaryTotals.Hadir, style: "bg-green-50 text-green-800" },
                    { label: "Total Sakit", value: attendanceSummaryTotals.Sakit, style: "bg-yellow-50 text-yellow-800" },
                    { label: "Total Izin", value: attendanceSummaryTotals.Izin, style: "bg-blue-50 text-blue-800" },
                    { label: "Total Alpa", value: attendanceSummaryTotals.Alpa, style: "bg-red-50 text-red-800" },
                  ].map((item) => (
                    <div key={item.label} className={`rounded-xl p-4 ${item.style}`}>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="mt-1 text-2xl font-bold">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-blue-950">Input Rekap per Siswa</h3>
                      <p className="mt-1 text-sm text-slate-500">Isi jumlah hari Hadir, Sakit, Izin, dan Alpa berdasarkan rekap yang sudah dimiliki.</p>
                    </div>
                    {attendanceNotice && <span className="rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700">{attendanceNotice}</span>}
                  </div>
                  {attendanceStudents.length === 0 ? (
                    <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">Belum ada siswa pada rombel ini. Periksa penempatan rombel siswa di menu Data Siswa.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                        <thead><tr className="bg-blue-950 text-white">
                          <th className="p-3">No.</th><th className="p-3">Nama Siswa</th>
                          <th className="p-3 text-center">Hadir</th><th className="p-3 text-center">Sakit</th>
                          <th className="p-3 text-center">Izin</th><th className="p-3 text-center">Alpa</th><th className="p-3 text-center">Jumlah</th>
                        </tr></thead>
                        <tbody>
                          {attendanceSummaryForRombel.map((item, index) => {
                            const total = item.Hadir + item.Sakit + item.Izin + item.Alpa;
                            return (
                              <tr key={item.student.id} className="border-b border-slate-200 hover:bg-blue-50">
                                <td className="p-3">{index + 1}</td>
                                <td className="p-3 font-semibold">{item.student.name}</td>
                                {(["Hadir", "Sakit", "Izin", "Alpa"] as const).map((field) => (
                                  <td key={field} className="p-2">
                                    <input className={`${inputClass} min-w-[82px] text-center`} type="number" min="0" step="1" value={item[field] === 0 ? "" : item[field]} placeholder="0" onChange={(e) => updateAttendanceSummary(item.student.id, field, e.target.value)} />
                                  </td>
                                ))}
                                <td className="p-3 text-center font-bold text-blue-950">{total}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <p className="mt-3 text-xs text-slate-500">Data tersimpan otomatis di browser. Rekap ini mengikuti tahun ajaran dan semester yang diatur pada menu Data Sekolah.</p>
                </div>
              </section>
            )}

            {/* KOKURIKULER */}
            {active === "Kokurikuler" && (
              <section className="space-y-5">
                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <h3 className="text-lg font-bold text-blue-950">Penilaian Kokurikuler</h3>
                  <p className="mt-1 text-sm text-slate-500">Catat kegiatan kokurikuler dan perkembangan setiap siswa berdasarkan dimensi profil lulusan. Satu catatan disimpan untuk satu siswa dan satu kegiatan.</p>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Rombongan Belajar</label>
                      <select className={inputClass} value={kokurikulerRombel} onChange={(e) => { setKokurikulerRombel(e.target.value); setKokurikulerStudentId(""); setKokurikulerNotice(""); }}>
                        {rombelOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Tahun Ajaran dan Semester</label>
                      <div className={`${inputClass} bg-slate-50 text-slate-700`}>{school.year} · Semester {school.semester}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <h3 className="text-lg font-bold text-blue-950">Input Kegiatan dan Perkembangan Siswa</h3>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Nama Kegiatan</label>
                      <input className={inputClass} value={kokurikulerActivity} onChange={(e) => setKokurikulerActivity(e.target.value)} placeholder="Contoh: Aku Anak Disiplin" />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Tema / Topik</label>
                      <input className={inputClass} value={kokurikulerTheme} onChange={(e) => setKokurikulerTheme(e.target.value)} placeholder="Contoh: Disiplin di sekolah" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-semibold">Pilih Siswa</label>
                      <select className={inputClass} value={kokurikulerStudentId} onChange={(e) => setKokurikulerStudentId(e.target.value)}>
                        <option value="">-- Pilih nama siswa --</option>
                        {kokurikulerStudents.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
                      </select>
                      {kokurikulerStudents.length === 0 && <p className="mt-1 text-xs text-amber-700">Belum ada siswa pada rombel ini. Periksa Data Siswa.</p>}
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-semibold">Dimensi Profil Lulusan</label>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {profilDimensions.map((dimension) => (
                          <label key={dimension} className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm">
                            <input type="checkbox" className="mt-0.5" checked={kokurikulerDimensions.includes(dimension)} onChange={(e) => setKokurikulerDimensions((old) => e.target.checked ? [...old, dimension] : old.filter((item) => item !== dimension))} />
                            <span>{dimension}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Capaian Perkembangan</label>
                      <select className={inputClass} value={kokurikulerAchievement} onChange={(e) => setKokurikulerAchievement(e.target.value)}>
                        <option>Mulai berkembang</option>
                        <option>Berkembang sesuai harapan</option>
                        <option>Sangat berkembang</option>
                        <option>Memerlukan bimbingan</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-semibold">Deskripsi Perkembangan</label>
                      <textarea className={`${inputClass} min-h-24`} value={kokurikulerDescription} onChange={(e) => setKokurikulerDescription(e.target.value)} placeholder="Tuliskan perkembangan, sikap, partisipasi, atau hal yang perlu ditingkatkan oleh siswa." />
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={saveKokurikuler} className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">Simpan Catatan</button>
                    <button type="button" onClick={() => { setKokurikulerActivity(""); setKokurikulerTheme(""); setKokurikulerStudentId(""); setKokurikulerDimensions([]); setKokurikulerAchievement("Berkembang sesuai harapan"); setKokurikulerDescription(""); setKokurikulerNotice(""); }} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Kosongkan Form</button>
                    {kokurikulerNotice && <span className="text-sm text-green-700">{kokurikulerNotice}</span>}
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-blue-950">Rekap Kokurikuler Siswa</h3>
                      <p className="mt-1 text-sm text-slate-500">{kokurikulerForRombel.length} catatan untuk {school.year} semester {school.semester}.</p>
                    </div>
                  </div>
                  {kokurikulerForRombel.length === 0 ? (
                    <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Belum ada catatan kokurikuler untuk rombel dan semester ini.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                        <thead><tr className="bg-blue-950 text-white"><th className="p-3">Nama Siswa</th><th className="p-3">Kegiatan</th><th className="p-3">Dimensi</th><th className="p-3">Capaian</th><th className="p-3">Deskripsi</th><th className="p-3">Aksi</th></tr></thead>
                        <tbody>
                          {kokurikulerForRombel.map((record) => {
                            const student = students.find((item) => item.id === record.studentId);
                            return <tr key={record.id} className="border-b border-slate-200 align-top hover:bg-blue-50">
                              <td className="p-3 font-semibold">{student?.name || "Siswa tidak ditemukan"}</td>
                              <td className="p-3"><div className="font-medium">{record.activity}</div><div className="text-xs text-slate-500">{record.theme}</div></td>
                              <td className="p-3">{record.dimensions.join(", ")}</td>
                              <td className="p-3">{record.achievement}</td>
                              <td className="p-3">{record.description || "—"}</td>
                              <td className="p-3"><div className="flex gap-2"><button type="button" onClick={() => editKokurikuler(record)} className="rounded-md border border-blue-300 px-3 py-1.5 text-xs font-semibold text-blue-700">Edit</button><button type="button" onClick={() => deleteKokurikuler(record.id)} className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700">Hapus</button></div></td>
                            </tr>;
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <p className="mt-3 text-xs text-slate-500">Data tersimpan otomatis di browser dan dipisahkan berdasarkan rombel, tahun ajaran, serta semester.</p>
                </div>
              </section>
            )}


            {/* EKSTRAKURIKULER */}
            {active === "Ekstrakurikuler" && (
              <section className="space-y-5">
                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <h3 className="text-lg font-bold text-blue-950">Data Ekstrakurikuler</h3>
                  <p className="mt-1 text-sm text-slate-500">Catat kegiatan ekstrakurikuler yang diikuti siswa beserta predikat dan deskripsi perkembangannya.</p>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Rombongan Belajar</label>
                      <select className={inputClass} value={ekstrakurikulerRombel} onChange={(e) => { setEkstrakurikulerRombel(e.target.value); setEkstrakurikulerStudentId(""); setEkstrakurikulerEditingId(null); setEkstrakurikulerNotice(""); }}>
                        {rombelOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Tahun Ajaran dan Semester</label>
                      <div className={`${inputClass} bg-slate-50 text-slate-700`}>{school.year} · Semester {school.semester}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <h3 className="text-lg font-bold text-blue-950">{ekstrakurikulerEditingId ? "Edit Catatan Ekstrakurikuler" : "Input Kegiatan dan Penilaian Siswa"}</h3>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Nama Kegiatan</label>
                      <input className={inputClass} list="ekstrakurikuler-options" value={ekstrakurikulerActivity} onChange={(e) => setEkstrakurikulerActivity(e.target.value)} placeholder="Contoh: Pramuka" />
                      <datalist id="ekstrakurikuler-options">
                        <option value="Pramuka" />
                        <option value="Seni Tari" />
                        <option value="Olahraga" />
                        <option value="Seni Musik" />
                        <option value="Dokter Kecil" />
                        <option value="Paduan Suara" />
                      </datalist>
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Pilih Siswa</label>
                      <select className={inputClass} value={ekstrakurikulerStudentId} onChange={(e) => setEkstrakurikulerStudentId(e.target.value)}>
                        <option value="">-- Pilih nama siswa --</option>
                        {ekstrakurikulerStudents.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
                      </select>
                      {ekstrakurikulerStudents.length === 0 && <p className="mt-1 text-xs text-amber-700">Belum ada siswa pada rombel ini. Periksa Data Siswa.</p>}
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Predikat</label>
                      <select className={inputClass} value={ekstrakurikulerAchievement} onChange={(e) => setEkstrakurikulerAchievement(e.target.value)}>
                        <option>Sangat Baik</option>
                        <option>Baik</option>
                        <option>Cukup</option>
                        <option>Perlu Bimbingan</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="mb-1 block text-sm font-semibold">Deskripsi / Keterangan</label>
                      <textarea className={`${inputClass} min-h-24`} value={ekstrakurikulerDescription} onChange={(e) => setEkstrakurikulerDescription(e.target.value)} placeholder="Tuliskan keaktifan, keterampilan, atau perkembangan siswa dalam kegiatan." />
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={saveEkstrakurikuler} className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">{ekstrakurikulerEditingId ? "Simpan Perubahan" : "Simpan Catatan"}</button>
                    <button type="button" onClick={resetEkstrakurikulerForm} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Kosongkan Form</button>
                    {ekstrakurikulerNotice && <span className="text-sm text-green-700">{ekstrakurikulerNotice}</span>}
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-blue-950">Rekap Ekstrakurikuler Siswa</h3>
                    <p className="mt-1 text-sm text-slate-500">{ekstrakurikulerForRombel.length} catatan untuk {school.year} semester {school.semester}.</p>
                  </div>
                  {ekstrakurikulerForRombel.length === 0 ? (
                    <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Belum ada catatan ekstrakurikuler untuk rombel dan semester ini.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[800px] border-collapse text-left text-sm">
                        <thead><tr className="bg-blue-950 text-white"><th className="p-3">Nama Siswa</th><th className="p-3">Kegiatan</th><th className="p-3">Predikat</th><th className="p-3">Deskripsi</th><th className="p-3">Aksi</th></tr></thead>
                        <tbody>
                          {ekstrakurikulerForRombel.map((record) => {
                            const student = students.find((item) => item.id === record.studentId);
                            return <tr key={record.id} className="border-b border-slate-200 align-top hover:bg-blue-50">
                              <td className="p-3 font-semibold">{student?.name || "Siswa tidak ditemukan"}</td>
                              <td className="p-3">{record.activity}</td>
                              <td className="p-3">{record.achievement}</td>
                              <td className="p-3">{record.description || "—"}</td>
                              <td className="p-3"><div className="flex gap-2"><button type="button" onClick={() => editEkstrakurikuler(record)} className="rounded-md border border-blue-300 px-3 py-1.5 text-xs font-semibold text-blue-700">Edit</button><button type="button" onClick={() => deleteEkstrakurikuler(record.id)} className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700">Hapus</button></div></td>
                            </tr>;
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <p className="mt-3 text-xs text-slate-500">Data tersimpan otomatis di browser dan dipisahkan berdasarkan rombel, tahun ajaran, serta semester.</p>
                </div>
              </section>
            )}

            {/* CETAK RAPOR */}
            {active === "Cetak Rapor" && (
              <section className="space-y-5">
                <div className="no-print rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <h3 className="text-lg font-bold text-blue-950">Cetak Rapor Peserta Didik</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Pratinjau rapor dua halaman dengan ukuran kertas A4 portrait.
                  </p>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Rombongan Belajar</label>
                      <select
                        className={inputClass}
                        value={reportRombel}
                        onChange={(e) => {
                          setReportRombel(e.target.value);
                          setReportStudentId("");
                          setReportHomeroomNote("");
                          setReportParentResponse("");
                        }}
                      >
                        {rombelOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-semibold">Pilih Siswa</label>
                      <select
                        className={inputClass}
                        value={reportStudent?.id ? String(reportStudent.id) : ""}
                        onChange={(e) => {
                          setReportStudentId(e.target.value);
                          setReportHomeroomNote("");
                          setReportParentResponse("");
                        }}
                      >
                        <option value="">-- Pilih nama siswa --</option>
                        {reportStudents.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-semibold">Tempat dan Tanggal Rapor</label>
                      <input
                        className={inputClass}
                        value={reportDate}
                        onChange={(e) => setReportDate(e.target.value)}
                        placeholder="Makassar, ..."
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-semibold">Catatan Wali Kelas</label>
                      <textarea
                        className={inputClass}
                        rows={3}
                        value={reportHomeroomNote}
                        onChange={(e) => setReportHomeroomNote(e.target.value)}
                        placeholder="Tuliskan catatan perkembangan siswa..."
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-semibold">Tanggapan Orang Tua/Wali</label>
                      <textarea
                        className={inputClass}
                        rows={3}
                        value={reportParentResponse}
                        onChange={(e) => setReportParentResponse(e.target.value)}
                        placeholder="Diisi oleh orang tua/wali..."
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        type="button"
                        disabled={!reportStudent}
                        onClick={() => window.print()}
                        className="w-full rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        Cetak / Simpan PDF
                      </button>
                    </div>
                  </div>

                  {reportStudents.length === 0 && (
                    <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                      Belum ada siswa pada rombel ini. Tambahkan atau periksa Data Siswa terlebih dahulu.
                    </p>
                  )}
                  <p className="mt-3 text-xs text-slate-500">
                    Saat mencetak, pilih kertas A4, orientasi portrait, dan skala 100% atau default.
                    Pilih Save as PDF untuk menyimpan berkas.
                  </p>
                </div>

                {reportStudent ? (() => {
                  const reportTeacher = teachers.find(
                    (teacher) => teacher.name === reportRombelData?.teacher
                  );
                  const gradeNumber = Number((reportRombelData?.grade || reportRombel).match(/\d+/)?.[0] || 2);
                  const phase = gradeNumber <= 2 ? "A" : gradeNumber <= 4 ? "B" : "C";
                  const firstPageGrades = reportGrades.slice(0, 7);
                  const secondPageGrades = reportGrades.slice(7);

                  return (
                    <div id="print-area" className="report-print-container">
                      {/* HALAMAN 1 */}
                      <article className="report-page">
                        <h1 className="report-title">LAPORAN HASIL BELAJAR</h1>

                        <div className="report-identity">
                          <div>
                            <p><span className="identity-label">Nama Murid</span><span>: {reportStudent.name}</span></p>
                            <p><span className="identity-label">NISN / NIS</span><span>: {reportStudent.nisn || "-"} / {reportStudent.nis || "-"}</span></p>
                            <p><span className="identity-label">Nama Sekolah</span><span>: {school.name}</span></p>
                            <p><span className="identity-label">Alamat</span><span>: {reportStudent.address || school.address || "-"}</span></p>
                          </div>
                          <div>
                            <p><span className="identity-label">Kelas</span><span>: {reportRombel}</span></p>
                            <p><span className="identity-label">Fase</span><span>: {phase}</span></p>
                            <p><span className="identity-label">Semester</span><span>: {school.semester}</span></p>
                            <p><span className="identity-label">Tahun Pelajaran</span><span>: {school.year}</span></p>
                          </div>
                        </div>

                        <div className="report-divider" />
                        <h2 className="report-section-title">A. Intrakurikuler</h2>

                        <table className="report-table">
                          <thead>
                            <tr>
                              <th className="col-number">No</th>
                              <th className="col-subject">Mata Pelajaran</th>
                              <th className="col-score">Nilai<br />Akhir</th>
                              <th>Capaian Kompetensi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {firstPageGrades.length > 0 ? firstPageGrades.map((item, index) => (
                              <tr key={item.subject.id}>
                                <td className="cell-center">{index + 1}</td>
                                <td>{item.subject.name}</td>
                                <td className="cell-center cell-bold">{item.score ?? "-"}</td>
                                <td>{item.description || "-"}</td>
                              </tr>
                            )) : (
                              <tr><td colSpan={4} className="cell-center">Nilai belum diinput.</td></tr>
                            )}
                          </tbody>
                        </table>
                      </article>

                      {/* HALAMAN 2 */}
                      <article className="report-page">
                        {secondPageGrades.length > 0 && (
                          <table className="report-table report-continuation">
                            <thead>
                              <tr>
                                <th className="col-number">No</th>
                                <th className="col-subject">Mata Pelajaran</th>
                                <th className="col-score">Nilai<br />Akhir</th>
                                <th>Capaian Kompetensi</th>
                              </tr>
                            </thead>
                            <tbody>
                              {secondPageGrades.map((item, index) => (
                                <tr key={item.subject.id}>
                                  <td className="cell-center">{index + 8}</td>
                                  <td>{item.subject.name}</td>
                                  <td className="cell-center cell-bold">{item.score ?? "-"}</td>
                                  <td>{item.description || "-"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}

                        <h2 className="report-section-title">B. Kokurikuler</h2>
                        <div className="report-box">
                          {reportKokurikuler.length > 0 ? reportKokurikuler.map((item) => (
                            <p key={item.id} className="report-paragraph">
                              Melalui kegiatan {item.activity}{item.theme ? ` dengan tema ${item.theme}` : ""},
                              Ananda menunjukkan capaian {item.achievement.toLowerCase()}
                              {item.dimensions.length ? ` pada dimensi ${item.dimensions.join(", ")}` : ""}.
                              {item.description ? ` ${item.description}` : ""}
                            </p>
                          )) : <p>Belum ada catatan kokurikuler.</p>}
                        </div>

                        <h2 className="report-section-title">C. Ekstrakurikuler</h2>
                        <table className="report-table">
                          <thead>
                            <tr>
                              <th className="col-number">No</th>
                              <th className="col-extra">Ekstrakurikuler</th>
                              <th>Keterangan</th>
                            </tr>
                          </thead>
                          <tbody>
                            {reportEkstrakurikuler.length > 0 ? reportEkstrakurikuler.map((item, index) => (
                              <tr key={item.id}>
                                <td className="cell-center">{index + 1}</td>
                                <td>{item.activity}</td>
                                <td>{item.achievement}{item.description ? `, ${item.description}` : ""}</td>
                              </tr>
                            )) : (
                              <tr><td colSpan={3} className="cell-center">Belum ada catatan ekstrakurikuler.</td></tr>
                            )}
                          </tbody>
                        </table>

                        <div className="report-two-columns">
                          <div>
                            <h2 className="report-section-title report-section-no-top">D. Ketidakhadiran</h2>
                            <table className="report-table">
                              <tbody>
                                <tr><td>Sakit</td><td className="cell-center">{reportAttendance?.Sakit ?? 0} hari</td></tr>
                                <tr><td>Izin</td><td className="cell-center">{reportAttendance?.Izin ?? 0} hari</td></tr>
                                <tr><td>Tanpa Keterangan</td><td className="cell-center">{reportAttendance?.Alpa ?? 0} hari</td></tr>
                              </tbody>
                            </table>
                          </div>
                          <div>
                            <h2 className="report-section-title report-section-no-top">E. Catatan Wali Kelas</h2>
                            <div className="report-box report-homeroom-note">{reportHomeroomNote || " "}</div>
                          </div>
                        </div>

                        <h2 className="report-section-title">F. Tanggapan Orang Tua/Wali</h2>
                        <div className="report-box report-parent-response">{reportParentResponse || " "}</div>

                        <div className="report-signatures">
                          <div>
                            <p>Orang Tua/Wali,</p>
                            <div className="signature-space" />
                            <p className="signature-name">{reportStudent.parent || "................................"}</p>
                          </div>
                          <div>
                            <p>Mengetahui,</p>
                            <p>Kepala Sekolah,</p>
                            <div className="signature-space" />
                            <p className="signature-name">{school.principal || "................................"}</p>
                            <p>NIP. {school.principalNip || "-"}</p>
                          </div>
                          <div>
                            <p>{school.signatureCity || "................"}, {reportDate.replace(/^.*?,\s*/, "")}</p>
                            <p>Wali Kelas,</p>
                            <div className="signature-space" />
                            <p className="signature-name">{reportRombelData?.teacher || "................................"}</p>
                            <p>NIP. {reportTeacher?.nip || "-"}</p>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })() : (
                  <div className="no-print rounded-xl bg-white p-6 text-center text-sm text-slate-500">
                    Pilih rombel dan siswa untuk melihat pratinjau rapor.
                  </div>
                )}

                <style>{`
                  .report-print-container { width: 100%; color: #111; font-family: Arial, Helvetica, sans-serif; }
                  .report-page { box-sizing: border-box; width: 100%; max-width: 800px; min-height: 1050px; margin: 0 auto 24px; padding: 38px; background: #fff; color: #111; font-size: 11px; line-height: 1.32; box-shadow: 0 2px 12px rgba(0,0,0,.08); }
                  .report-title { margin: 0 0 20px; text-align: center; font-size: 17px; font-weight: 700; }
                  .report-identity { display: grid; grid-template-columns: 1.3fr 1fr; gap: 18px; font-size: 10.5px; }
                  .report-identity p { display: flex; gap: 4px; margin: 0 0 5px; }
                  .identity-label { flex: 0 0 105px; }
                  .report-divider { margin: 12px 0; border-top: 2px solid #111; }
                  .report-section-title { margin: 14px 0 6px; font-size: 11px; font-weight: 700; }
                  .report-section-no-top { margin-top: 0; }
                  .report-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10px; line-height: 1.3; }
                  .report-table th, .report-table td { border: 1px solid #555; padding: 6px; vertical-align: top; overflow-wrap: anywhere; }
                  .report-table th { background: #e9edf4; text-align: center; vertical-align: middle; font-weight: 700; }
                  .report-table .col-number { width: 6%; }
                  .report-table .col-subject { width: 29%; }
                  .report-table .col-score { width: 11%; }
                  .report-table .col-extra { width: 35%; }
                  .report-table tr { break-inside: avoid; page-break-inside: avoid; }
                  .cell-center { text-align: center; vertical-align: middle !important; }
                  .cell-bold { font-weight: 700; }
                  .report-continuation { margin-bottom: 4px; }
                  .report-box { min-height: 40px; padding: 8px; border: 1px solid #555; font-size: 10px; line-height: 1.4; }
                  .report-paragraph { margin: 0 0 5px; }
                  .report-two-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 12px; align-items: start; }
                  .report-homeroom-note { min-height: 78px; }
                  .report-parent-response { min-height: 46px; }
                  .report-signatures { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-top: 18px; text-align: center; font-size: 9.5px; }
                  .signature-space { height: 58px; }
                  .signature-name { font-weight: 700; text-decoration: underline; overflow-wrap: anywhere; }
                  @page { size: A4 portrait; margin: 12mm; }
                  @media print {
                    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    body * { visibility: hidden !important; }
                    #print-area, #print-area * { visibility: visible !important; }
                    #print-area { position: absolute !important; top: 0 !important; left: 0 !important; width: 100% !important; max-width: none !important; margin: 0 !important; padding: 0 !important; }
                    .no-print { display: none !important; }
                    .report-page { width: 100% !important; max-width: none !important; height: 273mm !important; min-height: 273mm !important; margin: 0 !important; padding: 0 !important; box-shadow: none !important; overflow: hidden !important; break-after: page !important; page-break-after: always !important; }
                    .report-page:last-child { break-after: auto !important; page-break-after: auto !important; }
                    .report-table th { background: #e9edf4 !important; }
                  }
                `}</style>
              </section>
            )}

            {/* LEGER NILAI */}
            {active === "Leger Nilai" && (
              <section className="space-y-5">
                <div className="no-print rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-blue-950">Leger Nilai Peserta Didik</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Rekap seluruh nilai mata pelajaran dalam satu rombongan belajar.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        disabled={legerRows.length === 0}
                        className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        Cetak Leger
                      </button>
                      <button
                        type="button"
                        disabled={legerRows.length === 0 || subjects.length === 0}
                        onClick={() => {
                          const headers = [
                            "No",
                            "NIS",
                            "NISN",
                            "Nama Siswa",
                            ...subjects.map((subject) => subject.name),
                            "Jumlah Nilai Terisi",
                            "Rata-rata",
                            ...(legerIncludeRank ? ["Peringkat"] : []),
                          ];
                          const data = legerRows.map((item, index) => {
                            const finalScores = item.subjectScores.filter(
                              (score): score is number => score !== null && Number.isFinite(score)
                            );
                            return {
                              No: index + 1,
                              NIS: item.student.nis,
                              NISN: item.student.nisn,
                              "Nama Siswa": item.student.name,
                              ...Object.fromEntries(subjects.map((subject, subjectIndex) => [
                                subject.name,
                                item.subjectScores[subjectIndex] ?? "",
                              ])),
                              "Jumlah Nilai Terisi": finalScores.length,
                              "Rata-rata": item.average ?? "",
                              ...(legerIncludeRank ? { Peringkat: legerRankByStudent.get(item.student.id) ?? "" } : {}),
                            };
                          });
                          const worksheet = XLSX.utils.json_to_sheet(data, { header: headers });
                          worksheet["!cols"] = headers.map((header, index) => ({
                            wch: index === 3 ? 28 : index < 4 ? 12 : 16,
                          }));
                          const workbook = XLSX.utils.book_new();
                          XLSX.utils.book_append_sheet(workbook, worksheet, "Leger Nilai");
                          XLSX.writeFile(
                            workbook,
                            `Leger_Nilai_${legerRombel.replace(/[^a-z0-9]+/gi, "_")}_${school.year.replace("/", "-")}_${school.semester}.xlsx`
                          );
                        }}
                        className="rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        Ekspor Excel
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-semibold">Rombongan Belajar</label>
                      <select
                        className={inputClass}
                        value={legerRombel}
                        onChange={(e) => setLegerRombel(e.target.value)}
                      >
                        {rombelOptions.map((item) => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm">
                        <input
                          type="checkbox"
                          checked={legerIncludeRank}
                          onChange={(e) => setLegerIncludeRank(e.target.checked)}
                          className="h-4 w-4"
                        />
                        Tampilkan peringkat siswa
                      </label>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                    <div className="rounded-xl bg-blue-50 p-3">
                      <p className="text-xs text-blue-700">Jumlah Siswa</p>
                      <p className="mt-1 text-xl font-bold text-blue-950">{legerRows.length}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-600">Mata Pelajaran</p>
                      <p className="mt-1 text-xl font-bold text-slate-900">{subjects.length}</p>
                    </div>
                    <div className="rounded-xl bg-green-50 p-3">
                      <p className="text-xs text-green-700">Nilai Terisi</p>
                      <p className="mt-1 text-xl font-bold text-green-900">
                        {legerRows.reduce((total, item) => total + item.subjectScores.filter((score) => score !== null).length, 0)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-3">
                      <p className="text-xs text-amber-700">Tahun / Semester</p>
                      <p className="mt-1 text-sm font-bold text-amber-950">{school.year} · {school.semester}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    Nilai diambil dari menu Input Nilai. Nilai akhir per mata pelajaran mengikuti nilai rapor jika dikoreksi, atau rata-rata TP, STS, dan SAS jika tidak dikoreksi.
                  </p>
                </div>

                <div id="print-area" className="leger-print-area rounded-2xl bg-white p-4 shadow-sm md:p-6">
                  <div className="mb-4 text-center">
                    <h2 className="text-lg font-bold text-slate-950">LEGER NILAI</h2>
                    <p className="text-sm font-semibold text-slate-800">{school.name}</p>
                    <p className="text-xs text-slate-600">
                      {legerRombel} · Tahun Pelajaran {school.year} · Semester {school.semester}
                    </p>
                  </div>

                  {legerRows.length === 0 ? (
                    <p className="no-print rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                      Belum ada siswa pada rombel ini. Periksa penempatan rombel pada menu Data Siswa.
                    </p>
                  ) : subjects.length === 0 ? (
                    <p className="no-print rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                      Belum ada mata pelajaran. Tambahkan mata pelajaran terlebih dahulu.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="leger-table w-full min-w-[900px] border-collapse text-left text-xs">
                        <thead>
                          <tr>
                            <th rowSpan={2}>No.</th>
                            <th rowSpan={2}>NIS</th>
                            <th rowSpan={2}>Nama Siswa</th>
                            <th colSpan={subjects.length}>Nilai Mata Pelajaran</th>
                            <th rowSpan={2}>Jumlah Nilai Terisi</th>
                            <th rowSpan={2}>Rata-rata</th>
                            {legerIncludeRank && <th rowSpan={2}>Peringkat</th>}
                          </tr>
                          <tr>
                            {subjects.map((subject) => <th key={subject.id}>{subject.name}</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {legerRows.map((item, index) => (
                            <tr key={item.student.id}>
                              <td className="text-center">{index + 1}</td>
                              <td>{item.student.nis || "—"}</td>
                              <td className="font-semibold">{item.student.name}</td>
                              {item.subjectScores.map((score, subjectIndex) => (
                                <td key={subjects[subjectIndex].id} className="text-center">
                                  {score === null ? "—" : score}
                                </td>
                              ))}
                              <td className="text-center">
                                {item.subjectScores.filter((score) => score !== null).length}
                              </td>
                              <td className="text-center font-bold">
                                {item.average === null ? "—" : item.average}
                              </td>
                              {legerIncludeRank && (
                                <td className="text-center">
                                  {legerRankByStudent.get(item.student.id) ?? "—"}
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <p className="mt-3 text-xs text-slate-500">
                    Keterangan: tanda "—" berarti nilai mata pelajaran belum diinput.
                  </p>
                </div>

                <style>{`
                  .leger-table th, .leger-table td {
                    border: 1px solid #94a3b8;
                    padding: 7px 8px;
                    vertical-align: middle;
                  }
                  .leger-table th {
                    background: #eaf0f8;
                    color: #172554;
                    text-align: center;
                    font-weight: 700;
                  }
                  .leger-table tbody tr:nth-child(even) { background: #f8fafc; }
                  @page { size: A4 landscape; margin: 10mm; }
                  @media print {
                    body * { visibility: hidden !important; }
                    #print-area, #print-area * { visibility: visible !important; }
                    #print-area {
                      position: absolute !important;
                      top: 0 !important;
                      left: 0 !important;
                      width: 100% !important;
                      margin: 0 !important;
                      padding: 0 !important;
                      box-shadow: none !important;
                    }
                    .no-print { display: none !important; }
                    .leger-table { width: 100% !important; min-width: 0 !important; font-size: 8px !important; }
                    .leger-table th, .leger-table td { padding: 4px !important; }
                  }
                `}</style>
              </section>
            )}

            {/* PENGATURAN */}
            {active === "Pengaturan" && (
              <div className="space-y-5">
                <section className="rounded-2xl bg-white p-5 shadow-sm md:p-7">
                  <h3 className="mb-1 text-lg font-bold text-blue-950">Tahun Ajaran dan Semester</h3>
                  <p className="mb-4 text-sm text-slate-500">Pengaturan ini menjadi acuan periode pada pengisian nilai dan rapor.</p>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div><label className="mb-1.5 block text-sm font-semibold">Tahun Ajaran</label><input className={inputClass} value={school.year} onChange={(e) => updateSchool("year", e.target.value)} placeholder="Contoh: 2026/2027" /></div>
                    <div><label className="mb-1.5 block text-sm font-semibold">Semester</label><select className={inputClass} value={school.semester} onChange={(e) => updateSchool("semester", e.target.value)}><option>Ganjil</option><option>Genap</option></select></div>
                  </div>
                </section>
                <section className="rounded-2xl bg-white p-5 shadow-sm md:p-7">
                  <h3 className="mb-4 text-lg font-bold text-blue-950">Identitas Sekolah</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    {[["Nama Sekolah", "name"], ["NPSN", "npsn"], ["Alamat Sekolah", "address"]].map(([label, key]) => <div key={key}><label className="mb-1.5 block text-sm font-semibold">{label}</label><input className={inputClass} value={school[key as keyof typeof school]} onChange={(e) => updateSchool(key, e.target.value)} /></div>)}
                  </div>
                </section>
                <section className="rounded-2xl bg-white p-5 shadow-sm md:p-7">
                  <h3 className="mb-1 text-lg font-bold text-blue-950">Pengaturan Kepala Sekolah</h3>
                  <p className="mb-4 text-sm text-slate-500">Nama dan NIP akan ditampilkan pada kolom tanda tangan rapor.</p>
                  <div className="grid gap-4 md:grid-cols-2"><div><label className="mb-1.5 block text-sm font-semibold">Nama Kepala Sekolah</label><input className={inputClass} value={school.principal} onChange={(e) => updateSchool("principal", e.target.value)} /></div><div><label className="mb-1.5 block text-sm font-semibold">NIP Kepala Sekolah</label><input className={inputClass} value={school.principalNip} onChange={(e) => updateSchool("principalNip", e.target.value)} /></div></div>
                </section>
                <section className="rounded-2xl bg-white p-5 shadow-sm md:p-7">
                  <h3 className="mb-1 text-lg font-bold text-blue-950">Pengaturan Guru Kelas</h3>
                  <p className="mb-4 text-sm text-slate-500">Tentukan wali kelas untuk setiap rombongan belajar. Data guru diambil dari menu Data Guru.</p>
                  <div className="space-y-3">{rombels.length === 0 ? <p className="text-sm text-slate-400">Belum ada rombongan belajar.</p> : rombels.map((rombel) => <div key={rombel.id} className="grid gap-2 rounded-xl border border-slate-200 p-3 md:grid-cols-2 md:items-center"><div className="text-sm font-semibold text-slate-700">{rombel.grade} - {rombel.name}</div><select className={inputClass} value={rombel.teacher} onChange={(e) => setRombels((old) => old.map((item) => item.id === rombel.id ? { ...item, teacher: e.target.value } : item))}><option value="">Pilih wali kelas</option>{teachers.filter((teacher) => teacher.status === "Aktif").map((teacher) => <option key={teacher.id} value={teacher.name}>{teacher.name}</option>)}</select></div>)}</div>
                </section>
                <section className="rounded-2xl bg-white p-5 shadow-sm md:p-7">
                  <h3 className="mb-1 text-lg font-bold text-blue-950">Pengaturan Tanda Tangan Rapor</h3>
                  <p className="mb-4 text-sm text-slate-500">Atur kota penerbitan rapor. Nama dan NIP kepala sekolah serta wali kelas mengikuti pengaturan di atas.</p>
                  <div className="max-w-md"><label className="mb-1.5 block text-sm font-semibold">Tempat/Kota Tanda Tangan</label><input className={inputClass} value={school.signatureCity || ""} onChange={(e) => updateSchool("signatureCity", e.target.value)} placeholder="Contoh: Makassar" /></div>
                  <div className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-900">Pratinjau: {school.signatureCity || "................"}, {reportDate.replace(/^.*?,\s*/, "") || "tanggal rapor"}<br />Kepala Sekolah: {school.principal || "Belum diatur"}<br />Wali Kelas: mengikuti wali kelas pada rombongan belajar.</div>
                </section>
                <p className="text-xs text-green-700">Semua pengaturan tersimpan otomatis di browser ini.</p>
              </div>
            )}

            {/* MENU LAIN YANG BELUM DIBANGUN */}
            {![
              "Dashboard",
              "Data Sekolah",
              "Data Guru",
              "Data Siswa",
              "Rombongan Belajar",
              "Mata Pelajaran",
              "Tujuan Pembelajaran",
              "Input Nilai",
              "Absensi",
              "Kokurikuler",
              "Ekstrakurikuler",
              "Cetak Rapor",
              "Leger Nilai",
              "Pengaturan",
            ].includes(active) && (
              <section className="rounded-2xl bg-white p-7 shadow-sm">
                <h3 className="text-xl font-bold text-blue-950">{active}</h3>
                <p className="mt-2 text-sm text-slate-500">
                  Menu ini akan kita bangun pada tahap berikutnya.
                </p>
              </section>
            )}
          </>
        )}

        <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-400">
          E-Rapor SD © 2026 · {school.name}
        </footer>
      </main>
    </div>
    )
  );
}