import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  FileText,
  Settings,
  Code2,
  Menu,
  X,
  Plus,
  Search,
  Printer,
  Pencil,
  Trash2,
  ClipboardList,
  BarChart3,
  ArrowLeft,
  LogOut,
  Eye,
  SlidersHorizontal,
  Download,
} from 'lucide-react';
import {
  DEMO_USERS,
  INITIAL_PERMISSIONS,
  INITIAL_SETTINGS,
  INITIAL_STUDENTS,
} from './data/seedData';
import { CLASS_OPTIONS } from './data/options';
import {
  HomevisitSettings,
  SessionUser,
  StudentHomevisit,
} from './types/homevisit';
import {
  DerivedHomevisitStatusKey,
  calculateCompletionProgress,
  formatThaiDateTime,
  getClassLabel,
  getClassRoomLabel,
  getHomevisitDisplayStatus,
} from './utils/formatters';
import { HomevisitForm } from './components/HomevisitForm';
import { PrintReportView } from './components/PrintReportView';
import { PhpModuleViewer } from './components/PhpModuleViewer';
import { AdminSettingsPanel } from './components/AdminSettingsPanel';
import { AddStudentModal } from './components/AddStudentModal';
import { SpecialReportView } from './components/SpecialReportView';
import { exportAllStudentsCsv } from './utils/exportCsv';

const STORAGE_KEY_STUDENTS = 'homevisit_students_v1';
const STORAGE_KEY_SETTINGS = 'homevisit_settings_v1';

type ActiveView = 'students' | 'school_report' | 'special_report' | 'form' | 'reports' | 'print' | 'settings' | 'php';

export default function App() {
  const [currentUser, setCurrentUser] = useState<SessionUser>(DEMO_USERS[0]); // Start as Admin 99
  const [students, setStudents] = useState<StudentHomevisit[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STUDENTS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_STUDENTS;
  });

  const [settings, setSettings] = useState<HomevisitSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return INITIAL_SETTINGS;
  });

  const [activeView, setActiveView] = useState<ActiveView>('students');
  const [returnView, setReturnView] = useState<ActiveView>('students');
  const [selectedStudentId, setSelectedStudentId] = useState<number>(INITIAL_STUDENTS[0].id);
  const [loggedOut, setLoggedOut] = useState(false);
  const [printTargets, setPrintTargets] = useState<StudentHomevisit[]>([]);
  const [printTitle, setPrintTitle] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StudentHomevisit | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState<string>('');
  const [filterRoom, setFilterRoom] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | DerivedHomevisitStatusKey>('all');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
    } catch {
      // Ignore quota exceeded on large base64 photos
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Compute teacher's authorized rooms from student_check_permission
  const teacherRooms = useMemo(() => {
    if (currentUser.login_status !== 4) return [];
    return INITIAL_PERMISSIONS.filter((p) => p.person_id === currentUser.login_user_id);
  }, [currentUser]);

  // Students visible to current user role
  const accessibleStudents = useMemo(() => {
    if (currentUser.login_status === 99) return students;
    if (currentUser.login_status === 6) {
      return students.filter((s) => s.person_id === currentUser.login_user_id);
    }
    if (currentUser.login_status === 4) {
      return students.filter((s) =>
        teacherRooms.some((r) => r.class_now === s.class_now && r.room_now === s.room)
      );
    }
    return [];
  }, [students, currentUser, teacherRooms]);

  // Filtered students for table / report view
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accessibleStudents
      .filter((s) => {
        if (filterClass && String(s.class_now) !== filterClass) return false;
        if (filterRoom && String(s.room) !== filterRoom) return false;
        if (filterStatus !== 'all' && getHomevisitDisplayStatus(s).key !== filterStatus) return false;
        if (q) {
          const hay = `${s.student_id} ${s.person_id} ${s.prename}${s.name} ${s.surname} ${s.nickname}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (a.class_now !== b.class_now) return a.class_now - b.class_now;
        if (a.room !== b.room) return a.room - b.room;
        return Number(a.student_number) - Number(b.student_number);
      });
  }, [accessibleStudents, searchQuery, filterClass, filterRoom, filterStatus]);

  const stats = useMemo(() => {
    const total = accessibleStudents.length;
    let visited = 0;
    let inProgress = 0;
    let incomplete = 0;
    accessibleStudents.forEach((s) => {
      const k = getHomevisitDisplayStatus(s).key;
      if (k === 'visited') visited += 1;
      else if (k === 'in_progress') inProgress += 1;
      else incomplete += 1;
    });
    return { total, visited, inProgress, incomplete };
  }, [accessibleStudents]);

  const canTeacherEditStudent = (s: StudentHomevisit) => {
    if (currentUser.login_status === 99) return true;
    if (currentUser.login_status === 6) return s.person_id === currentUser.login_user_id;
    return teacherRooms.some((r) => r.class_now === s.class_now && r.room_now === s.room);
  };

  // School-wide students (filtered) for School Overview Report (Teacher 4 & Admin 99)
  const schoolFilteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students
      .filter((s) => {
        if (filterClass && String(s.class_now) !== filterClass) return false;
        if (filterRoom && String(s.room) !== filterRoom) return false;
        if (filterStatus !== 'all' && getHomevisitDisplayStatus(s).key !== filterStatus) return false;
        if (q) {
          const hay = `${s.student_id} ${s.person_id} ${s.prename}${s.name} ${s.surname} ${s.nickname}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (a.class_now !== b.class_now) return a.class_now - b.class_now;
        if (a.room !== b.room) return a.room - b.room;
        return Number(a.student_number) - Number(b.student_number);
      });
  }, [students, searchQuery, filterClass, filterRoom, filterStatus]);

  const schoolStats = useMemo(() => {
    const total = students.length;
    let visited = 0;
    let inProgress = 0;
    let incomplete = 0;
    let sumPct = 0;
    const roomMap = new Map<string, { label: string; classNow: number; room: number; total: number; visited: number; sumPct: number; allPhotosCount: number }>();
    students.forEach((s) => {
      const key = `${s.class_now}-${s.room}`;
      const prog = calculateCompletionProgress(s);
      const disp = getHomevisitDisplayStatus(s, prog);
      sumPct += prog.percent;
      if (disp.key === 'visited') visited += 1;
      else if (disp.key === 'in_progress') inProgress += 1;
      else incomplete += 1;
      const existing = roomMap.get(key) || {
        label: getClassRoomLabel(s.class_now, s.room),
        classNow: s.class_now,
        room: s.room,
        total: 0,
        visited: 0,
        sumPct: 0,
        allPhotosCount: 0,
      };
      existing.total += 1;
      if (disp.key === 'visited') existing.visited += 1;
      existing.sumPct += prog.percent;
      if (prog.hasAllPhotos) existing.allPhotosCount += 1;
      roomMap.set(key, existing);
    });
    const avgPercent = total > 0 ? Math.round(sumPct / total) : 0;
    const rooms = Array.from(roomMap.values()).sort((a, b) =>
      a.classNow !== b.classNow ? a.classNow - b.classNow : a.room - b.room
    );
    return { total, visited, inProgress, incomplete, avgPercent, rooms };
  }, [students]);

  const switchRole = (user: SessionUser) => {
    setCurrentUser(user);
    setLoggedOut(false);
    setSearchQuery('');
    setFilterClass('');
    setFilterRoom('');
    setFilterStatus('all');
    setMobileMenuOpen(false);
    if (user.login_status === 6) {
      const own = students.find((s) => s.person_id === user.login_user_id);
      if (own) setSelectedStudentId(own.id);
      setActiveView('form');
    } else {
      setActiveView('students');
    }
  };

  const handleSaveStudent = (updated: StudentHomevisit) => {
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleApplyTermToAll = (semester: string, edYear: string) => {
    setStudents((prev) => prev.map((s) => ({ ...s, semester, ed_year: edYear })));
    setSettings((prev) => ({ ...prev, semester, ed_year: edYear, updated_at: new Date().toISOString() }));
  };

  const handleAddStudent = (newStudent: StudentHomevisit) => {
    setStudents((prev) => [...prev, newStudent]);
    setAddModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setStudents((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const openPrintSingle = (student: StudentHomevisit) => {
    if (currentUser.login_status === 6) return;
    setPrintTargets([student]);
    setPrintTitle(`รายงานเยี่ยมบ้าน: ${student.prename}${student.name} ${student.surname} (${getClassRoomLabel(student.class_now, student.room)})`);
    setActiveView('print');
  };

  const openPrintBatch = (targets: StudentHomevisit[], title: string) => {
    if (currentUser.login_status === 6 || targets.length === 0) return;
    setPrintTargets(targets);
    setPrintTitle(title);
    setActiveView('print');
  };

  const selectedStudent =
    (activeView === 'form' && currentUser.login_status !== 6 ? students : accessibleStudents).find(
      (s) => s.id === selectedStudentId
    ) ||
    accessibleStudents[0] ||
    null;

  const availableRooms = useMemo(() => {
    const source = activeView === 'school_report' ? students : accessibleStudents;
    const set = new Set<number>();
    source.forEach((s) => {
      if (!filterClass || String(s.class_now) === filterClass) {
        set.add(s.room);
      }
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [activeView, students, accessibleStudents, filterClass]);

  const navItems: { id: ActiveView; label: string; icon: React.ReactNode; show: boolean }[] = [
    {
      id: 'form',
      label: 'แบบฟอร์มของฉัน',
      icon: <ClipboardList className="w-4 h-4" />,
      show: currentUser.login_status === 6,
    },
    {
      id: 'students',
      label: currentUser.login_status === 4 ? 'นักเรียนในที่ปรึกษา' : 'ข้อมูลนักเรียนทั้งหมด',
      icon: <Users className="w-4 h-4" />,
      show: currentUser.login_status !== 6,
    },
    {
      id: 'school_report',
      label: 'ภาพรวมทั้งโรงเรียน',
      icon: <BarChart3 className="w-4 h-4" />,
      show: currentUser.login_status !== 6,
    },
    {
      id: 'special_report',
      label: 'รายงานเงื่อนไขพิเศษ',
      icon: <SlidersHorizontal className="w-4 h-4" />,
      show: currentUser.login_status !== 6,
    },
    {
      id: 'reports',
      label: 'รายงานและพิมพ์ PDF',
      icon: <FileText className="w-4 h-4" />,
      show: currentUser.login_status !== 6,
    },
    {
      id: 'settings',
      label: 'ตั้งค่า / เปิด-ปิดแก้ไข',
      icon: <Settings className="w-4 h-4" />,
      show: currentUser.login_status === 99,
    },
    {
      id: 'php',
      label: 'ไฟล์โมดูล PHP / SQL',
      icon: <Code2 className="w-4 h-4" />,
      show: currentUser.login_status !== 6,
    },
  ];

  const breadcrumbText = (() => {
    switch (activeView) {
      case 'form':
        return selectedStudent
          ? `แบบฟอร์มเยี่ยมบ้าน / ${selectedStudent.prename}${selectedStudent.name} ${selectedStudent.surname}`
          : 'แบบฟอร์มเยี่ยมบ้าน';
      case 'school_report':
        return 'รายงานภาพรวมทั้งโรงเรียน (สืบค้นรายบุคคล / ห้องเรียน)';
      case 'special_report':
        return 'รายงานเงื่อนไขพิเศษ (กรองนักเรียนทั้งโรงเรียน 16 เงื่อนไข)';
      case 'reports':
        return 'รายงานและการออกเอกสาร PDF (A4)';
      case 'print':
        return 'ตัวอย่างก่อนพิมพ์เอกสาร A4';
      case 'settings':
        return 'ตั้งค่าระบบและสิทธิ์การแก้ไข';
      case 'php':
        return 'ซอร์สโค้ดโมดูล PHP / SQL (Homevisit)';
      default:
        return currentUser.login_status === 4
          ? `นักเรียนในที่ปรึกษา (${teacherRooms.map((r) => `${getClassLabel(r.class_now)}/${r.room_now}`).join(', ')})`
          : 'ทะเบียนข้อมูลเยี่ยมบ้านนักเรียน';
    }
  })();

  const nextId = students.reduce((m, s) => Math.max(m, s.id), 0) + 1;

  if (loggedOut) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8FA] p-4 text-[#0F172A]">
        <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-sm text-center">
          <div className="text-xl font-bold text-[#1E3A5F]">ออกจากระบบเรียบร้อยแล้ว</div>
          <p className="text-sm text-slate-600">
            กรุณาเลือกบัญชีทดสอบเพื่อกลับเข้าสู่ระบบเยี่ยมบ้านนักเรียน (ในระบบจริงจะล้าง PHP SESSION และกลับไปหน้าเข้าสู่ระบบหลัก)
          </p>
          <div className="space-y-2 pt-2">
            {DEMO_USERS.map((u) => (
              <button
                key={u.login_user_id}
                type="button"
                onClick={() => switchRole(u)}
                className="w-full py-2 px-4 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-[#1E3A5F] cursor-pointer"
              >
                เข้าสู่ระบบในฐานะ: {u.role_label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F6F8FA] text-[#0F172A]">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`no-print fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 flex flex-col gap-6">
          <div className="flex items-center justify-between px-2">
            <div>
              <div className="text-base font-bold tracking-tight text-[#1E3A5F] whitespace-nowrap">
                Homevisit
              </div>
              <div className="text-xs text-slate-500 whitespace-nowrap">
                ระบบเยี่ยมบ้านนักเรียน
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden w-8 h-8 flex items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {navItems
              .filter((n) => n.show)
              .map((item) => {
                const active =
                  activeView === item.id ||
                  (activeView === 'form' && item.id === 'students' && currentUser.login_status !== 6) ||
                  (activeView === 'print' && item.id === 'reports');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveView(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#EEF2F6] text-[#1E3A5F]'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F172A]'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
          </nav>
        </div>

        {/* Session Role Simulator */}
        <div className="p-4 border-t border-slate-200 space-y-2.5 bg-slate-50/70">
          <div className="text-xs font-medium text-slate-500">
            สลับบทบาท SESSION (จำลองระบบเดิม)
          </div>
          <select
            value={currentUser.login_user_id}
            onChange={(e) => {
              const found = DEMO_USERS.find((u) => u.login_user_id === e.target.value);
              if (found) switchRole(found);
            }}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
          >
            {DEMO_USERS.map((u) => (
              <option key={u.login_user_id} value={u.login_user_id}>
                {u.role_label}
              </option>
            ))}
          </select>
          <div className="text-xs text-slate-600 leading-relaxed">
            <div className="font-medium text-[#0F172A] truncate">
              {currentUser.login_prename}
              {currentUser.login_name} {currentUser.login_surname}
            </div>
            <div className="font-mono text-[11px] text-slate-500 tabular-nums">
              status={currentUser.login_status} · {currentUser.login_user_id}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-sm font-medium text-slate-700 truncate">
              {breadcrumbText}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentUser.login_status === 99 && activeView === 'students' && (
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                เพิ่มนักเรียน
              </button>
            )}
            {currentUser.login_status === 4 && activeView === 'students' && (
              <button
                type="button"
                onClick={() =>
                  openPrintBatch(
                    filteredStudents,
                    `รายงานเยี่ยมบ้านทั้งห้อง (${teacherRooms.map((r) => `${getClassLabel(r.class_now)}/${r.room_now}`).join(', ')})`
                  )
                }
                disabled={filteredStudents.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Printer className="w-4 h-4" />
                พิมพ์ทั้งห้อง (A4)
              </button>
            )}
            {activeView !== 'students' && currentUser.login_status !== 6 && (
              <button
                type="button"
                onClick={() => setActiveView(activeView === 'form' ? returnView : 'students')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => setLoggedOut(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#DC2626] bg-white border border-red-200 rounded-md hover:bg-red-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1280px] w-full mx-auto">
          {/* ====== VIEW: STUDENT ROSTER (Admin 99 & Teacher 4) ====== */}
          {activeView === 'students' && currentUser.login_status !== 6 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight">
                    {currentUser.login_status === 4
                      ? 'ข้อมูลเยี่ยมบ้านนักเรียนในที่ปรึกษา'
                      : 'จัดการข้อมูลเยี่ยมบ้านนักเรียน'}
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    {settings.school_name} · ภาคเรียนที่ {settings.semester} ปีการศึกษา {settings.ed_year}
                    {currentUser.login_status === 4 && (
                      <>
                        {' · '}สิทธิ์แก้ไขครู: {settings.allow_teacher_edit ? 'เปิดอยู่' : 'ปิดชั่วคราว'}
                      </>
                    )}
                    {currentUser.login_status === 99 && (
                      <>
                        {' · '}นักเรียน: {settings.allow_student_edit ? 'เปิด' : 'ปิด'} / ครู: {settings.allow_teacher_edit ? 'เปิด' : 'ปิด'}
                      </>
                    )}
                  </p>
                </div>
                {currentUser.login_status === 99 && (
                  <button
                    type="button"
                    onClick={() => exportAllStudentsCsv(students, settings)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#15803D] bg-white border border-emerald-300 rounded-md hover:bg-emerald-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    ส่งออก CSV ข้อมูลนักเรียนทั้งหมด (Admin)
                  </button>
                )}
              </div>

              {/* Clean Single-Row Summary Numbers */}
              <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                <div className="p-4">
                  <div className="text-xs text-slate-500">นักเรียนทั้งหมด</div>
                  <div className="text-2xl font-semibold text-[#0F172A] tabular-nums mt-1">
                    {stats.total} <span className="text-xs font-normal text-slate-500">คน</span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">ครูเยี่ยมบ้านแล้ว</div>
                  <div className="text-2xl font-semibold text-[#15803D] tabular-nums mt-1">
                    {stats.visited} <span className="text-xs font-normal text-slate-500">คน</span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">กำลังดำเนินการ</div>
                  <div className="text-2xl font-semibold text-[#B45309] tabular-nums mt-1">
                    {stats.inProgress} <span className="text-xs font-normal text-slate-500">คน</span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">ยังไม่กรอก</div>
                  <div className="text-2xl font-semibold text-slate-700 tabular-nums mt-1">
                    {stats.incomplete} <span className="text-xs font-normal text-slate-500">คน</span>
                  </div>
                </div>
              </div>

              {/* Filter Toolbar */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ค้นหาเลขประจำตัวนักเรียน, ชื่อ-สกุล, ชื่อเล่น หรือเลข 13 หลัก"
                      className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm text-[#0F172A]"
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={filterClass}
                      onChange={(e) => {
                        setFilterClass(e.target.value);
                        setFilterRoom('');
                      }}
                      className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">ทุกระดับชั้น</option>
                      {CLASS_OPTIONS.map((c) => (
                        <option key={c.value} value={String(c.value)}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={filterRoom}
                      onChange={(e) => setFilterRoom(e.target.value)}
                      className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">ทุกห้อง</option>
                      {availableRooms.map((r) => (
                        <option key={r} value={String(r)}>
                          ห้อง {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                    {(
                      [
                        { id: 'all', label: 'ทั้งหมด' },
                        { id: 'visited', label: 'ครูเยี่ยมบ้านแล้ว' },
                        { id: 'in_progress', label: 'กำลังดำเนินการ' },
                        { id: 'incomplete', label: 'ยังไม่กรอก' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFilterStatus(tab.id)}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          filterStatus === tab.id
                            ? 'bg-white text-[#0F172A] shadow-sm'
                            : 'text-slate-600 hover:text-[#0F172A]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={filteredStudents.length === 0}
                    onClick={() =>
                      openPrintBatch(
                        filteredStudents,
                        `รายงานเยี่ยมบ้านตามรายการค้นหา (${filteredStudents.length} คน)`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    พิมพ์รายการนี้ ({filteredStudents.length} คน)
                  </button>
                </div>
              </div>

              {/* Compact Data Table */}
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <th className="py-2.5 px-3 text-left whitespace-nowrap">ชั้น/ห้อง</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">เลขที่</th>
                        <th className="py-2.5 px-3 text-left whitespace-nowrap">เลขประจำตัว</th>
                        <th className="py-2.5 px-3 text-left whitespace-nowrap">ชื่อ - นามสกุล</th>
                        <th className="py-2.5 px-3 text-left whitespace-nowrap">ความคืบหน้า</th>
                        <th className="py-2.5 px-3 text-left whitespace-nowrap">สถานะการเยี่ยมบ้าน</th>
                        <th className="py-2.5 px-3 text-left whitespace-nowrap">วันเวลาบันทึกครู</th>
                        <th className="py-2.5 px-3 text-right whitespace-nowrap">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-sm text-slate-500">
                            ไม่พบข้อมูลนักเรียนที่ตรงกับเงื่อนไขการค้นหา
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map((s) => {
                          const prog = calculateCompletionProgress(s);
                          const st = getHomevisitDisplayStatus(s, prog);
                          return (
                            <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="py-2.5 px-3 tabular-nums whitespace-nowrap text-slate-700">
                                {getClassRoomLabel(s.class_now, s.room)}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap text-slate-700">
                                {s.student_number}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-xs tabular-nums whitespace-nowrap text-slate-800">
                                {s.student_id}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap font-medium text-[#0F172A]">
                                {s.prename}
                                {s.name} {s.surname}
                                {s.nickname ? (
                                  <span className="text-slate-500 font-normal ml-1">({s.nickname})</span>
                                ) : null}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <div className="flex items-center gap-2" title={prog.statusNote || `รูปภาพ ${prog.photoCount}/3`}>
                                  <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${prog.barColor}`} style={{ width: `${prog.percent}%` }} />
                                  </div>
                                  <span className={`text-xs font-semibold tabular-nums ${prog.textColor}`}>{prog.percent}%</span>
                                </div>
                                {prog.percent > 92 && !prog.hasAllPhotos && (
                                  <div className="text-[10px] text-[#7E22CE] mt-0.5">รูป {prog.photoCount}/3</div>
                                )}
                              </td>
                              <td className={`py-2.5 px-3 whitespace-nowrap text-xs font-medium ${st.colorClass}`}>
                                {st.label}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                                {s.teacher_saved_at ? formatThaiDateTime(s.teacher_saved_at) : '-'}
                              </td>
                              <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReturnView('students');
                                      setSelectedStudentId(s.id);
                                      setActiveView('form');
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                                  >
                                    <Pencil className="w-3 h-3" />
                                    แก้ไข
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openPrintSingle(s)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-[#1E3A5F] rounded hover:bg-[#162C49] cursor-pointer"
                                  >
                                    <Printer className="w-3 h-3" />
                                    PDF
                                  </button>
                                  {currentUser.login_status === 99 && (
                                    <button
                                      type="button"
                                      onClick={() => setDeleteTarget(s)}
                                      className="inline-flex items-center justify-center w-7 h-7 text-slate-500 border border-slate-200 rounded hover:text-[#DC2626] hover:border-red-200 hover:bg-red-50 cursor-pointer"
                                      title="ลบรายชื่อนักเรียน"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ====== VIEW: SCHOOL-WIDE OVERVIEW REPORT (Teacher 4 & Admin 99) ====== */}
          {activeView === 'school_report' && currentUser.login_status !== 6 && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight">
                  รายงานภาพรวมทั้งโรงเรียน
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  {settings.school_name} · ภาคเรียนที่ {settings.semester} ปีการศึกษา {settings.ed_year} — ครูสามารถดูรายงานและสืบค้นได้ทั้งโรงเรียน (ไม่สามารถแก้ไขข้อมูลนอกห้องที่ปรึกษาได้)
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 bg-white border border-slate-200 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                <div className="p-4">
                  <div className="text-xs text-slate-500">ทั้งโรงเรียน</div>
                  <div className="text-2xl font-semibold tabular-nums mt-1">{schoolStats.total}</div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">ครูเยี่ยมบ้านแล้ว</div>
                  <div className="text-2xl font-semibold text-[#15803D] tabular-nums mt-1">{schoolStats.visited}</div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">กำลังดำเนินการ</div>
                  <div className="text-2xl font-semibold text-[#B45309] tabular-nums mt-1">{schoolStats.inProgress}</div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">ยังไม่กรอก</div>
                  <div className="text-2xl font-semibold text-slate-700 tabular-nums mt-1">{schoolStats.incomplete}</div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500">ความคืบหน้าเฉลี่ย</div>
                  <div className="text-2xl font-semibold text-[#1D4ED8] tabular-nums mt-1">{schoolStats.avgPercent}%</div>
                </div>
              </div>

              {/* Per-room summary cards */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <div className="text-sm font-semibold text-[#0F172A]">สรุปความคืบหน้าแยกตามห้องเรียน</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {schoolStats.rooms.map((rm) => {
                    const pct = rm.total > 0 ? Math.round(rm.sumPct / rm.total) : 0;
                    const roomAllPhotos = rm.total > 0 && rm.allPhotosCount === rm.total;
                    const rmText = pct < 50 ? 'text-[#DC2626]' : pct < 75 ? 'text-[#EA580C]' : pct <= 92 ? 'text-[#A16207]' : roomAllPhotos ? 'text-[#15803D]' : 'text-[#7E22CE]';
                    const rmBar = pct < 50 ? 'bg-[#EF4444]' : pct < 75 ? 'bg-[#F97316]' : pct <= 92 ? 'bg-[#EAB308]' : roomAllPhotos ? 'bg-[#16A34A]' : 'bg-[#9333EA]';
                    return (
                      <button
                        key={rm.label}
                        type="button"
                        onClick={() => {
                          setFilterClass(String(rm.classNow));
                          setFilterRoom(String(rm.room));
                        }}
                        className="text-left p-3 rounded-lg border border-slate-200 hover:border-[#1E3A5F] hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                          <span>ห้อง {rm.label}</span>
                          <span className={`tabular-nums ${rmText}`}>{pct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden my-1.5">
                          <div className={`h-full rounded-full ${rmBar}`} style={{ width: `${pct}%` }} />
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          เยี่ยมแล้ว {rm.visited}/{rm.total} · รูปครบ {rm.allPhotosCount}/{rm.total}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Search toolbar */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
                <div className="md:col-span-2 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="สืบค้นเลขประจำตัว, ชื่อ-สกุล หรือเลข 13 หลัก"
                    className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm"
                  />
                </div>
                <select
                  value={filterClass}
                  onChange={(e) => {
                    setFilterClass(e.target.value);
                    setFilterRoom('');
                  }}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">ทุกระดับชั้น</option>
                  {CLASS_OPTIONS.map((c) => (
                    <option key={c.value} value={String(c.value)}>{c.label}</option>
                  ))}
                </select>
                <select
                  value={filterRoom}
                  onChange={(e) => setFilterRoom(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">ทุกห้อง</option>
                  {availableRooms.map((r) => (
                    <option key={r} value={String(r)}>ห้อง {r}</option>
                  ))}
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as 'all' | DerivedHomevisitStatusKey)}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="all">ทุกสถานะ</option>
                  <option value="visited">ครูเยี่ยมบ้านแล้ว</option>
                  <option value="in_progress">กำลังดำเนินการ</option>
                  <option value="incomplete">ยังไม่กรอก</option>
                </select>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                        <th className="py-2.5 px-3 text-left">ชั้น/ห้อง</th>
                        <th className="py-2.5 px-3 text-right">เลขที่</th>
                        <th className="py-2.5 px-3 text-left">เลขประจำตัว</th>
                        <th className="py-2.5 px-3 text-left">ชื่อ - นามสกุล</th>
                        <th className="py-2.5 px-3 text-left">ความคืบหน้า</th>
                        <th className="py-2.5 px-3 text-left">สถานะ</th>
                        <th className="py-2.5 px-3 text-right">ดูข้อมูล</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {schoolFilteredStudents.length === 0 ? (
                        <tr><td colSpan={7} className="py-10 text-center text-slate-500">ไม่พบข้อมูลนักเรียน</td></tr>
                      ) : (
                        schoolFilteredStudents.map((s) => {
                          const prog = calculateCompletionProgress(s);
                          const st = getHomevisitDisplayStatus(s, prog);
                          const canEditRow = canTeacherEditStudent(s);
                          return (
                            <tr key={s.id} className="hover:bg-slate-50/80">
                              <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">{getClassRoomLabel(s.class_now, s.room)}</td>
                              <td className="py-2.5 px-3 text-right tabular-nums">{s.student_number}</td>
                              <td className="py-2.5 px-3 font-mono text-xs">{s.student_id}</td>
                              <td className="py-2.5 px-3 font-medium whitespace-nowrap">{s.prename}{s.name} {s.surname}</td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <div className="flex items-center gap-2" title={prog.statusNote || `รูปภาพ ${prog.photoCount}/3`}>
                                  <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${prog.barColor}`} style={{ width: `${prog.percent}%` }} />
                                  </div>
                                  <span className={`text-xs font-semibold tabular-nums ${prog.textColor}`}>{prog.percent}%</span>
                                </div>
                                {prog.percent > 92 && !prog.hasAllPhotos && (
                                  <div className="text-[10px] text-[#7E22CE] mt-0.5">รูป {prog.photoCount}/3</div>
                                )}
                              </td>
                              <td className={`py-2.5 px-3 text-xs font-medium whitespace-nowrap ${st.colorClass}`}>{st.label}</td>
                              <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReturnView('school_report');
                                      setSelectedStudentId(s.id);
                                      setActiveView('form');
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                                  >
                                    {canEditRow ? <Pencil className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                    {canEditRow ? 'แก้ไข/ดู' : 'ดูอย่างเดียว'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openPrintSingle(s)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-[#1E3A5F] rounded hover:bg-[#162C49] cursor-pointer"
                                  >
                                    <Printer className="w-3 h-3" />
                                    PDF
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
              </div>
            </div>
          )}

          {/* ====== VIEW: SPECIAL CONDITIONS REPORT (Teacher 4 & Admin 99) ====== */}
          {activeView === 'special_report' && currentUser.login_status !== 6 && (
            <SpecialReportView
              students={students}
              settings={settings}
              canEditStudent={canTeacherEditStudent}
              onOpenStudent={(s) => {
                setReturnView('special_report');
                setSelectedStudentId(s.id);
                setActiveView('form');
              }}
              onPrintSingle={openPrintSingle}
              onPrintBatch={openPrintBatch}
            />
          )}

          {/* ====== VIEW: REPORTS & PDF SEARCH (Admin 99 & Teacher 4 ONLY) ====== */}
          {activeView === 'reports' && currentUser.login_status !== 6 && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight">
                  รายงานเยี่ยมบ้านนักเรียนและออกเอกสาร PDF (A4)
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  ค้นหารายบุคคลด้วยเลขประจำตัวนักเรียน ระดับชั้น หรือห้องเรียน เพื่อพิมพ์เป็น PDF ขนาด A4 แบบทางการ (2 หน้าต่อคน) — สงวนสิทธิ์เฉพาะครูที่ปรึกษาและผู้ดูแลระบบ
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      สืบค้นเลขประจำตัวนักเรียน / ชื่อ-สกุล
                    </label>
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="เช่น 45101 หรือ ณัฐภัทร"
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">ระดับชั้น</label>
                    <select
                      value={filterClass}
                      onChange={(e) => {
                        setFilterClass(e.target.value);
                        setFilterRoom('');
                      }}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">ทุกระดับชั้น</option>
                      {CLASS_OPTIONS.map((c) => (
                        <option key={c.value} value={String(c.value)}>
                          {c.fullLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">ห้องเรียน</label>
                    <select
                      value={filterRoom}
                      onChange={(e) => setFilterRoom(e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">ทุกห้อง</option>
                      {availableRooms.map((r) => (
                        <option key={r} value={String(r)}>
                          ห้อง {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="text-sm text-slate-600 tabular-nums">
                    พบข้อมูล <span className="font-semibold text-[#0F172A]">{filteredStudents.length}</span> คน (รวม {filteredStudents.length * 2} หน้า A4)
                  </div>
                  <button
                    type="button"
                    disabled={filteredStudents.length === 0}
                    onClick={() =>
                      openPrintBatch(
                        filteredStudents,
                        `รายงานเยี่ยมบ้านทั้งชุด (${filterClass ? getClassLabel(Number(filterClass)) : 'ทุกชั้น'}${filterRoom ? `/${filterRoom}` : ''})`
                      )
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Printer className="w-4 h-4" />
                    พิมพ์ / ดาวน์โหลด PDF ทั้งห้อง
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    ไม่พบข้อมูลรายงานตามเงื่อนไขที่เลือก
                  </div>
                ) : (
                  filteredStudents.map((s) => (
                    <div
                      key={s.id}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#0F172A]">
                          {s.prename}
                          {s.name} {s.surname}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                          {getClassRoomLabel(s.class_now, s.room)} · เลขที่ {s.student_number} · รหัส {s.student_id} · {getHomevisitDisplayStatus(s).label}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openPrintSingle(s)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        ดาวน์โหลด PDF รายบุคคล
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ====== VIEW: HOMEVISIT 5-PART FORM ====== */}
          {activeView === 'form' && selectedStudent && (
            <HomevisitForm
              student={selectedStudent}
              user={currentUser}
              settings={settings}
              readOnly={currentUser.login_status === 4 && !canTeacherEditStudent(selectedStudent)}
              onSave={handleSaveStudent}
              onBack={currentUser.login_status !== 6 ? () => setActiveView(returnView) : undefined}
              onPrint={currentUser.login_status !== 6 ? openPrintSingle : undefined}
              onLogout={() => setLoggedOut(true)}
            />
          )}

          {activeView === 'form' && !selectedStudent && (
            <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-500">
              ไม่พบข้อมูลนักเรียนสำหรับบัญชีที่เข้าสู่ระบบ
            </div>
          )}

          {/* ====== VIEW: PRINT A4 PDF PREVIEW ====== */}
          {activeView === 'print' && currentUser.login_status !== 6 && (
            <PrintReportView
              students={printTargets}
              settings={settings}
              title={printTitle}
              onBack={() => setActiveView(returnView)}
            />
          )}

          {/* ====== VIEW: ADMIN SETTINGS (99 only) ====== */}
          {activeView === 'settings' && currentUser.login_status === 99 && (
            <AdminSettingsPanel
              settings={settings}
              studentCount={students.length}
              onUpdate={setSettings}
              onApplyTermToAll={handleApplyTermToAll}
            />
          )}

          {/* ====== VIEW: PHP/SQL SOURCE MODULE ====== */}
          {activeView === 'php' && currentUser.login_status !== 6 && <PhpModuleViewer />}
        </main>
      </div>

      {/* Add Student Modal (Admin 99) */}
      {addModalOpen && currentUser.login_status === 99 && (
        <AddStudentModal
          nextId={nextId}
          semester={settings.semester}
          edYear={settings.ed_year}
          onAdd={handleAddStudent}
          onClose={() => setAddModalOpen(false)}
        />
      )}

      {/* Delete Confirmation Modal (Admin 99) */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-sm p-5 space-y-4 shadow-xl">
            <h3 className="text-base font-semibold text-[#0F172A]">ยืนยันการลบข้อมูลนักเรียน</h3>
            <p className="text-sm text-slate-600">
              ต้องการลบข้อมูลของ{' '}
              <span className="font-medium text-[#0F172A]">
                {deleteTarget.prename}
                {deleteTarget.name} {deleteTarget.surname}
              </span>{' '}
              (รหัส {deleteTarget.student_id}) ออกจากระบบหรือไม่?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3.5 py-1.5 text-sm font-medium text-white bg-[#DC2626] hover:bg-red-700 rounded-md cursor-pointer"
              >
                ยืนยันลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
