import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Save,
  Lock,
  Copy,
  Printer,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  HomevisitSettings,
  SessionUser,
  STUDENT_LOCKED_FIELDS,
  StudentHomevisit,
  TEACHER_LOCKED_FIELDS,
} from '../types/homevisit';
import {
  BLOOD_GROUPS,
  CLASS_OPTIONS,
  CLOSEST_FAMILY_OPTIONS,
  COMMUTE_DISTANCE_OPTIONS,
  COMMUTE_DURATION_OPTIONS,
  COMMUTE_METHOD_OPTIONS,
  CONSULT_TARGET_OPTIONS,
  DISABILITY_OPTIONS,
  DISADVANTAGE_OPTIONS,
  DISASTER_RISK_OPTIONS,
  DRINKING_WATER_OPTIONS,
  EDUCATION_LEVELS,
  ELECTRICITY_SUBTYPE_OPTIONS,
  HOME_SAFETY_RISK_OPTIONS,
  HOUSE_TYPE_OPTIONS,
  HOUSEHOLD_DEPENDENT_OPTIONS,
  HOUSING_STATUS_OPTIONS,
  LIVING_WITH_OPTIONS,
  PARENT_HEALTH_OPTIONS,
  PARENT_SPECIAL_STATUS,
  PARENTS_MARITAL_OPTIONS,
  PRENAME_ADULT_OPTIONS,
  PRENAME_STUDENT_OPTIONS,
} from '../data/options';
import {
  calculateAge,
  calculateBodyShape,
  calculateCompletionProgress,
  formatThaiDateTime,
  getClassRoomLabel,
  getHomevisitDisplayStatus,
  getPart5MissingFields,
} from '../utils/formatters';
import { PhotoSlot } from './PhotoSlot';

interface HomevisitFormProps {
  student: StudentHomevisit;
  user: SessionUser;
  settings: HomevisitSettings;
  readOnly?: boolean;
  onSave: (updated: StudentHomevisit) => void;
  onBack?: () => void;
  onPrint?: (student: StudentHomevisit) => void;
  onLogout?: () => void;
}

type FormTab = 1 | 2 | 3 | 4 | 5;

const TABS: { id: FormTab; label: string; short: string }[] = [
  { id: 1, label: 'ตอนที่ 1 ข้อมูลพื้นฐานและสุขภาพ', short: 'ตอนที่ 1 พื้นฐาน' },
  { id: 2, label: 'ตอนที่ 2 ครอบครัวและรูปถ่ายบ้าน', short: 'ตอนที่ 2 ครอบครัว' },
  { id: 3, label: 'ตอนที่ 3 สถานะครัวเรือน', short: 'ตอนที่ 3 ครัวเรือน' },
  { id: 4, label: 'ตอนที่ 4 ข้อมูลเชิงลึก', short: 'ตอนที่ 4 เพื่อนสนิท' },
  { id: 5, label: 'ตอนที่ 5 ความคิดเห็นครู', short: 'ตอนที่ 5 ครู' },
];

export const HomevisitForm: React.FC<HomevisitFormProps> = ({
  student,
  user,
  settings,
  readOnly = false,
  onSave,
  onBack,
  onPrint,
  onLogout,
}) => {
  const [draft, setDraft] = useState<StudentHomevisit>(student);
  const [activeTab, setActiveTab] = useState<FormTab>(1);
  const [savedNotice, setSavedNotice] = useState<string>('');
  const [validationError, setValidationError] = useState<string[]>([]);
  const [photoStatuses, setPhotoStatuses] = useState<Partial<Record<'pic' | 'house_photo_ext' | 'house_photo_int', string>>>({});

  useEffect(() => {
    setDraft(student);
    setSavedNotice('');
    setValidationError([]);
    setPhotoStatuses({});
  }, [student.id]);

  const roleAllowsEdit =
    !readOnly &&
    (user.login_status === 99 ||
      (user.login_status === 4 && settings.allow_teacher_edit) ||
      (user.login_status === 6 && settings.allow_student_edit));

  const isFieldLocked = (field: keyof StudentHomevisit): boolean => {
    if (!roleAllowsEdit) return true;
    if (user.login_status === 99) return false;
    if (user.login_status === 6) {
      if (STUDENT_LOCKED_FIELDS.has(field)) return true;
      const teacherOnlyFields: Array<keyof StudentHomevisit> = [
        'advisor_prename',
        'advisor_name',
        'advisor_surname',
        'advisor_position',
        'advisor_phone',
        'teacher_concern_notes',
        'teacher_summary_notes',
        'advisor_consent_notified',
      ];
      return teacherOnlyFields.includes(field);
    }
    if (user.login_status === 4) {
      return TEACHER_LOCKED_FIELDS.has(field);
    }
    return true;
  };

  const setField = <K extends keyof StudentHomevisit>(key: K, value: StudentHomevisit[K]) => {
    if (isFieldLocked(key)) return;
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const savePhotoImmediately = (key: 'pic' | 'house_photo_ext' | 'house_photo_int', url: string) => {
    if (!roleAllowsEdit) return;
    setDraft((prev) => {
      const next: StudentHomevisit = { ...prev, [key]: url };
      onSave(next);
      return next;
    });
    setPhotoStatuses((prev) => ({
      ...prev,
      [key]: url ? 'บันทึกรูปภาพอัตโนมัติแล้ว' : 'ลบรูปภาพเรียบร้อยแล้ว',
    }));
  };

  const toggleMulti = (
    key: keyof StudentHomevisit,
    option: string,
    exclusiveOption?: string
  ) => {
    if (isFieldLocked(key)) return;
    setDraft((prev) => {
      const current = Array.isArray(prev[key]) ? ([...(prev[key] as string[])]) : [];
      if (current.includes(option)) {
        return { ...prev, [key]: current.filter((item) => item !== option) };
      }
      if (exclusiveOption && option === exclusiveOption) {
        return { ...prev, [key]: [exclusiveOption] };
      }
      const next = exclusiveOption
        ? [...current.filter((item) => item !== exclusiveOption), option]
        : [...current, option];
      return { ...prev, [key]: next };
    });
  };

  const copyRegToCurrentAddress = () => {
    setDraft((prev) => ({
      ...prev,
      cur_addr_no: prev.reg_addr_no,
      cur_addr_village: prev.reg_addr_village,
      cur_addr_moo: prev.reg_addr_moo,
      cur_addr_subdistrict: prev.reg_addr_subdistrict,
      cur_addr_district: prev.reg_addr_district,
      cur_addr_province: prev.reg_addr_province,
      cur_addr_zipcode: prev.reg_addr_zipcode,
    }));
  };

  const copyParentToGuardian = (who: 'father' | 'mother') => {
    if (who === 'father') {
      setDraft((prev) => ({
        ...prev,
        guardian_relation: 'บิดา',
        guardian_person_id: prev.father_person_id,
        guardian_phone: prev.father_phone,
        guardian_prename: prev.father_prename,
        guardian_name: prev.father_name,
        guardian_surname: prev.father_surname,
        guardian_age: prev.father_age,
        guardian_occupation: prev.father_occupation,
        guardian_income: prev.father_income,
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        guardian_relation: 'มารดา',
        guardian_person_id: prev.mother_person_id,
        guardian_phone: prev.mother_phone,
        guardian_prename: prev.mother_prename,
        guardian_name: prev.mother_name,
        guardian_surname: prev.mother_surname,
        guardian_age: prev.mother_age,
        guardian_occupation: prev.mother_occupation,
        guardian_income: prev.mother_income,
      }));
    }
  };

  const copyStudentAddrToGuardian = () => {
    setDraft((prev) => ({
      ...prev,
      guardian_addr_no: prev.cur_addr_no,
      guardian_addr_village: prev.cur_addr_village,
      guardian_addr_moo: prev.cur_addr_moo,
      guardian_addr_subdistrict: prev.cur_addr_subdistrict,
      guardian_addr_district: prev.cur_addr_district,
      guardian_addr_province: prev.cur_addr_province,
      guardian_addr_zipcode: prev.cur_addr_zipcode,
    }));
  };

  const fillAdvisorFromSession = () => {
    setDraft((prev) => ({
      ...prev,
      advisor_prename: user.login_prename,
      advisor_name: user.login_name,
      advisor_surname: user.login_surname,
      advisor_position: user.position_name || 'ครู',
      advisor_phone: user.phone || prev.advisor_phone,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleAllowsEdit) return;
    setSavedNotice('');

    if (user.login_status !== 6) {
      const missingPart5 = getPart5MissingFields(draft);
      if (missingPart5.length > 0) {
        setValidationError(missingPart5);
        setActiveTab(5);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    setValidationError([]);

    const nowIso = new Date().toISOString();
    let updated: StudentHomevisit = { ...draft };

    if (user.login_status === 6) {
      updated.student_saved_at = nowIso;
      if (updated.homevisit_status === 'incomplete') {
        updated.homevisit_status = 'student_done';
      }
    } else {
      updated.teacher_saved_at = nowIso;
      updated.teacher_saved_by = user.login_user_id;
      updated.homevisit_status = 'visited';
    }

    onSave(updated);
    setDraft(updated);
    setSavedNotice(`บันทึกข้อมูลเรียบร้อยแล้ว เมื่อ ${formatThaiDateTime(nowIso)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const age = calculateAge(draft.birth_date);
  const body = calculateBodyShape(draft.weight_kg, draft.height_cm);
  const progress = calculateCompletionProgress(draft);
  const dispStatus = getHomevisitDisplayStatus(draft, progress);

  const inputClass = (locked: boolean) =>
    `w-full rounded-md border px-3 py-2 text-sm transition-colors ${
      locked
        ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed'
        : 'bg-white border-slate-300 text-[#0F172A] hover:border-slate-400'
    }`;

  const FieldLabel: React.FC<{
    label: string;
    required?: boolean;
    locked?: boolean;
  }> = ({ label, required, locked }) => (
    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1">
      <span>
        {required && <span className="text-[#DC2626] mr-0.5">*</span>}
        {label}
      </span>
      {locked && <Lock className="w-3 h-3 text-slate-400 shrink-0" />}
    </label>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 shrink-0 cursor-pointer"
              title="ย้อนกลับ"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-[#0F172A] truncate">
              {draft.prename}
              {draft.name} {draft.surname}{' '}
              {draft.nickname ? <span className="text-slate-500 font-normal">({draft.nickname})</span> : null}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5 tabular-nums">
              <span>รหัส {draft.student_id || '-'}</span>
              <span aria-hidden="true">·</span>
              <span>ชั้น {getClassRoomLabel(draft.class_now, draft.room)}</span>
              <span aria-hidden="true">·</span>
              <span>เลขที่ {draft.student_number}</span>
              <span aria-hidden="true">·</span>
              <span>บันทึกครูล่าสุด: {formatThaiDateTime(draft.teacher_saved_at)}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${dispStatus.colorClass}`}>สถานะ: {dispStatus.label}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onPrint && user.login_status !== 6 && (
            <button
              type="button"
              onClick={() => onPrint(draft)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              พิมพ์ A4
            </button>
          )}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#DC2626] bg-white border border-red-200 rounded-md hover:bg-red-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              ออกจากระบบ
            </button>
          )}
          {!readOnly && (
            <button
              type="submit"
              disabled={!roleAllowsEdit}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              บันทึกข้อมูล
            </button>
          )}
        </div>
      </div>

      {/* Completion Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-700">
            ความคืบหน้าการกรอกข้อมูลเยี่ยมบ้าน · รูปภาพแนบแล้ว {progress.photoCount}/3 ภาพ
          </span>
          <span className={`font-semibold tabular-nums ${progress.textColor}`}>
            {progress.percent}% ({progress.done}/{progress.total} หัวข้อ)
            {progress.statusNote ? ` · ${progress.statusNote}` : ''}
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${progress.barColor}`}
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 pt-0.5">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#EF4444]" /> &lt;50% แดง</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#F97316]" /> 50-74% ส้ม</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#EAB308]" /> 75-92% เหลือง</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#9333EA]" /> &gt;92% รูปไม่ครบ ม่วง</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#16A34A]" /> &gt;92% รูปครบ เขียว</span>
        </div>
      </div>

      {/* Permission & Save Notices */}
      {readOnly && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg border border-sky-200 bg-sky-50 text-sm text-sky-900">
          <AlertCircle className="w-4 h-4 shrink-0 text-sky-700" />
          <span>
            โหมดดูอย่างเดียว: นักเรียนรายนี้ไม่ได้อยู่ในห้องที่ปรึกษาของคุณ สามารถดูและพิมพ์รายงาน PDF ได้เท่านั้น ไม่สามารถแก้ไขข้อมูลได้
          </span>
        </div>
      )}

      {!readOnly && !roleAllowsEdit && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg border border-amber-200 bg-amber-50 text-sm text-amber-900">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
          <span>
            ขณะนี้ผู้ดูแลระบบได้ปิดการแก้ไขข้อมูลสำหรับสิทธิ์ของคุณ สามารถเปิดดูข้อมูลได้เท่านั้น
          </span>
        </div>
      )}

      {validationError.length > 0 && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-sm text-red-900">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-700 mt-0.5" />
          <div>
            <div className="font-semibold">กรุณากรอกข้อมูลตอนที่ 5 ให้ครบทุกช่องก่อนบันทึก:</div>
            <div className="text-xs mt-1">{validationError.join(', ')}</div>
          </div>
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg border border-emerald-200 bg-emerald-50 text-sm text-emerald-900">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
          <span>{savedNotice}</span>
        </div>
      )}

      {user.login_status !== 99 && roleAllowsEdit && (
        <div className="text-xs text-slate-600 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            {user.login_status === 6
              ? 'ช่องที่มีไอคอนแม่กุญแจ (ภาคเรียน, ปีการศึกษา, รหัสนักเรียน, เลขที่, เลข 13 หลัก, คำนำหน้า, ชื่อ-สกุล, เพศ, ชั้น, ห้อง, สถานะ และความคิดเห็นครู) ถูกล็อกตามสิทธิ์นักเรียน'
              : 'ช่องที่มีไอคอนแม่กุญแจ (ภาคเรียน, ปีการศึกษา, รหัสนักเรียน, เลข 13 หลัก, คำนำหน้า, ชื่อ-สกุล, เพศ, ชั้น, ห้อง, สถานะ) ถูกล็อกตามสิทธิ์ครู — ตอนที่ 5 ต้องกรอกครบทุกช่องก่อนบันทึก'}
          </span>
        </div>
      )}

      {/* Section Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === t.id
                ? 'bg-white text-[#1E3A5F] shadow-sm'
                : 'text-slate-600 hover:text-[#0F172A]'
            }`}
          >
            {t.short}
          </button>
        ))}
      </div>

      {/* Form Panel */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-6">
        {/* ================= PART 1 ================= */}
        {activeTab === 1 && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6 pb-6 border-b border-slate-200">
              <div className="shrink-0">
                <PhotoSlot
                  label="รูปถ่ายนักเรียน"
                  variant="student"
                  value={draft.pic}
                  onChange={(url) => savePhotoImmediately('pic', url)}
                  disabled={!roleAllowsEdit}
                  statusMessage={photoStatuses.pic}
                />
              </div>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <FieldLabel label="ภาคเรียนที่" locked={isFieldLocked('semester')} />
                  <input
                    className={inputClass(isFieldLocked('semester'))}
                    disabled={isFieldLocked('semester')}
                    value={draft.semester}
                    onChange={(e) => setField('semester', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="ปีการศึกษา" locked={isFieldLocked('ed_year')} />
                  <input
                    className={inputClass(isFieldLocked('ed_year'))}
                    disabled={isFieldLocked('ed_year')}
                    value={draft.ed_year}
                    onChange={(e) => setField('ed_year', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="เลขประจำตัวนักเรียน" locked={isFieldLocked('student_id')} />
                  <input
                    className={`${inputClass(isFieldLocked('student_id'))} font-mono tabular-nums`}
                    disabled={isFieldLocked('student_id')}
                    value={draft.student_id}
                    onChange={(e) => setField('student_id', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="เลขที่" locked={isFieldLocked('student_number')} />
                  <input
                    className={`${inputClass(isFieldLocked('student_number'))} tabular-nums`}
                    disabled={isFieldLocked('student_number')}
                    value={draft.student_number}
                    onChange={(e) => setField('student_number', e.target.value)}
                  />
                </div>

                <div>
                  <FieldLabel label="คำนำหน้า (ไทย)" locked={isFieldLocked('prename')} />
                  <select
                    className={inputClass(isFieldLocked('prename'))}
                    disabled={isFieldLocked('prename')}
                    value={draft.prename}
                    onChange={(e) => setField('prename', e.target.value)}
                  >
                    {PRENAME_STUDENT_OPTIONS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <FieldLabel label="ชื่อ (ภาษาไทย)" locked={isFieldLocked('name')} />
                  <input
                    className={inputClass(isFieldLocked('name'))}
                    disabled={isFieldLocked('name')}
                    value={draft.name}
                    onChange={(e) => setField('name', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="นามสกุล (ภาษาไทย)" locked={isFieldLocked('surname')} />
                  <input
                    className={inputClass(isFieldLocked('surname'))}
                    disabled={isFieldLocked('surname')}
                    value={draft.surname}
                    onChange={(e) => setField('surname', e.target.value)}
                  />
                </div>

                <div>
                  <FieldLabel label="ชั้นเรียน" locked={isFieldLocked('class_now')} />
                  <select
                    className={inputClass(isFieldLocked('class_now'))}
                    disabled={isFieldLocked('class_now')}
                    value={draft.class_now}
                    onChange={(e) => setField('class_now', Number(e.target.value))}
                  >
                    {CLASS_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>{c.fullLabel}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <FieldLabel label="ห้องเรียน" locked={isFieldLocked('room')} />
                  <input
                    type="number"
                    min={1}
                    className={`${inputClass(isFieldLocked('room'))} tabular-nums`}
                    disabled={isFieldLocked('room')}
                    value={draft.room}
                    onChange={(e) => setField('room', Number(e.target.value))}
                  />
                </div>
                <div>
                  <FieldLabel label="เพศ" locked={isFieldLocked('sex')} />
                  <select
                    className={inputClass(isFieldLocked('sex'))}
                    disabled={isFieldLocked('sex')}
                    value={draft.sex}
                    onChange={(e) => setField('sex', Number(e.target.value) as 1 | 2)}
                  >
                    <option value={1}>ชาย</option>
                    <option value={2}>หญิง</option>
                  </select>
                </div>
                <div>
                  <FieldLabel label="ชื่อเล่น" />
                  <input
                    className={inputClass(isFieldLocked('nickname'))}
                    disabled={isFieldLocked('nickname')}
                    value={draft.nickname}
                    onChange={(e) => setField('nickname', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Extra Identity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-slate-200">
              <div>
                <FieldLabel label="คำนำหน้า (อังกฤษ)" />
                <input
                  className={inputClass(isFieldLocked('prename_en'))}
                  disabled={isFieldLocked('prename_en')}
                  value={draft.prename_en}
                  onChange={(e) => setField('prename_en', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel label="ชื่อ (อังกฤษ)" />
                <input
                  className={inputClass(isFieldLocked('name_en'))}
                  disabled={isFieldLocked('name_en')}
                  value={draft.name_en}
                  onChange={(e) => setField('name_en', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel label="นามสกุล (อังกฤษ)" />
                <input
                  className={inputClass(isFieldLocked('surname_en'))}
                  disabled={isFieldLocked('surname_en')}
                  value={draft.surname_en}
                  onChange={(e) => setField('surname_en', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel label="หมายเลขโทรศัพท์นักเรียน" />
                <input
                  className={`${inputClass(isFieldLocked('student_phone'))} tabular-nums`}
                  disabled={isFieldLocked('student_phone')}
                  value={draft.student_phone}
                  onChange={(e) => setField('student_phone', e.target.value)}
                />
              </div>

              <div>
                <FieldLabel label="เลขประจำตัวประชาชน (13 หลัก)" />
                <input
                  maxLength={13}
                  className={`${inputClass(isFieldLocked('person_id'))} font-mono tabular-nums`}
                  disabled={isFieldLocked('person_id')}
                  value={draft.person_id}
                  onChange={(e) => setField('person_id', e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <div>
                <FieldLabel label="เลขที่ราชการออกให้ (กรณีเด็กต่างด้าว)" required />
                <input
                  className={inputClass(isFieldLocked('official_id_number'))}
                  disabled={isFieldLocked('official_id_number')}
                  value={draft.official_id_number}
                  onChange={(e) => setField('official_id_number', e.target.value)}
                  placeholder="ถ้าไม่มีใส่ -"
                />
              </div>
              <div>
                <FieldLabel label="วัน/เดือน/ปีเกิด" required />
                <input
                  type="date"
                  className={inputClass(isFieldLocked('birth_date'))}
                  disabled={isFieldLocked('birth_date')}
                  value={draft.birth_date}
                  onChange={(e) => setField('birth_date', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel label="อายุ (คำนวณอัตโนมัติ)" locked />
                <div className={`${inputClass(true)} tabular-nums`}>{age.text}</div>
              </div>

              <div>
                <FieldLabel label="สัญชาติ" />
                <input
                  className={inputClass(isFieldLocked('nationality'))}
                  disabled={isFieldLocked('nationality')}
                  value={draft.nationality}
                  onChange={(e) => setField('nationality', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel label="เชื้อชาติ" />
                <input
                  className={inputClass(isFieldLocked('ethnicity'))}
                  disabled={isFieldLocked('ethnicity')}
                  value={draft.ethnicity}
                  onChange={(e) => setField('ethnicity', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel label="ศาสนา" />
                <input
                  className={inputClass(isFieldLocked('religion'))}
                  disabled={isFieldLocked('religion')}
                  value={draft.religion}
                  onChange={(e) => setField('religion', e.target.value)}
                />
              </div>
            </div>

            {/* 2. ประวัติการเรียน */}
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">2. ประวัติการเรียน</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <FieldLabel label="จบการศึกษาระดับ" required />
                  <input
                    className={inputClass(isFieldLocked('prev_edu_level'))}
                    disabled={isFieldLocked('prev_edu_level')}
                    value={draft.prev_edu_level}
                    onChange={(e) => setField('prev_edu_level', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="ผลการเรียนรวมเฉลี่ย (GPA)" />
                  <input
                    className={`${inputClass(isFieldLocked('prev_gpa'))} tabular-nums`}
                    disabled={isFieldLocked('prev_gpa')}
                    value={draft.prev_gpa}
                    onChange={(e) => setField('prev_gpa', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="จากโรงเรียน" required />
                  <input
                    className={inputClass(isFieldLocked('prev_school_name'))}
                    disabled={isFieldLocked('prev_school_name')}
                    value={draft.prev_school_name}
                    onChange={(e) => setField('prev_school_name', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="สังกัด" required />
                  <input
                    className={inputClass(isFieldLocked('prev_school_affiliation'))}
                    disabled={isFieldLocked('prev_school_affiliation')}
                    value={draft.prev_school_affiliation}
                    onChange={(e) => setField('prev_school_affiliation', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="ตำบล/แขวง" />
                  <input
                    className={inputClass(isFieldLocked('prev_school_subdistrict'))}
                    disabled={isFieldLocked('prev_school_subdistrict')}
                    value={draft.prev_school_subdistrict}
                    onChange={(e) => setField('prev_school_subdistrict', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="อำเภอ/เขต" />
                  <input
                    className={inputClass(isFieldLocked('prev_school_district'))}
                    disabled={isFieldLocked('prev_school_district')}
                    value={draft.prev_school_district}
                    onChange={(e) => setField('prev_school_district', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="จังหวัด" />
                  <input
                    className={inputClass(isFieldLocked('prev_school_province'))}
                    disabled={isFieldLocked('prev_school_province')}
                    value={draft.prev_school_province}
                    onChange={(e) => setField('prev_school_province', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="หมายเลขโทรศัพท์โรงเรียนเดิม" />
                  <input
                    className={`${inputClass(isFieldLocked('prev_school_phone'))} tabular-nums`}
                    disabled={isFieldLocked('prev_school_phone')}
                    value={draft.prev_school_phone}
                    onChange={(e) => setField('prev_school_phone', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* 3. ข้อมูลสุขภาพ */}
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">3. ข้อมูลสุขภาพ</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <FieldLabel label="น้ำหนัก (กก.)" />
                  <input
                    type="number"
                    step="0.1"
                    className={`${inputClass(isFieldLocked('weight_kg'))} tabular-nums`}
                    disabled={isFieldLocked('weight_kg')}
                    value={draft.weight_kg}
                    onChange={(e) => setField('weight_kg', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="ส่วนสูง (ซม.)" />
                  <input
                    type="number"
                    step="0.1"
                    className={`${inputClass(isFieldLocked('height_cm'))} tabular-nums`}
                    disabled={isFieldLocked('height_cm')}
                    value={draft.height_cm}
                    onChange={(e) => setField('height_cm', e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel label="รูปร่าง (ประมวลอัตโนมัติ)" locked />
                  <div className={`${inputClass(true)} tabular-nums`}>
                    {body.label} {body.bmi !== '-' ? `(BMI ${body.bmi})` : ''}
                  </div>
                </div>
                <div>
                  <FieldLabel label="หมู่โลหิต" />
                  <select
                    className={inputClass(isFieldLocked('blood_group'))}
                    disabled={isFieldLocked('blood_group')}
                    value={draft.blood_group}
                    onChange={(e) => setField('blood_group', e.target.value)}
                  >
                    {BLOOD_GROUPS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 lg:col-span-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <span className="text-xs font-medium text-slate-700">
                    <span className="text-[#DC2626]">*</span> โรคประจำตัวของนักเรียน:
                  </span>
                  {(['ไม่มีโรคประจำตัว', 'มีโรคประจำตัว'] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer">
                      <input
                        type="radio"
                        name="has_chronic_disease"
                        disabled={isFieldLocked('has_chronic_disease')}
                        checked={draft.has_chronic_disease === opt}
                        onChange={() => setField('has_chronic_disease', opt)}
                      />
                      {opt}
                    </label>
                  ))}
                  {draft.has_chronic_disease === 'มีโรคประจำตัว' && (
                    <input
                      className={`${inputClass(isFieldLocked('chronic_disease_detail'))} sm:max-w-xs`}
                      disabled={isFieldLocked('chronic_disease_detail')}
                      placeholder="ระบุโรคประจำตัว"
                      value={draft.chronic_disease_detail}
                      onChange={(e) => setField('chronic_disease_detail', e.target.value)}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* 4. ที่อยู่ของนักเรียน */}
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">4. ที่อยู่ของนักเรียน</h2>
              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-600">ที่อยู่ตามทะเบียนบ้าน</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  <div>
                    <FieldLabel label="เลขที่" />
                    <input className={inputClass(isFieldLocked('reg_addr_no'))} disabled={isFieldLocked('reg_addr_no')} value={draft.reg_addr_no} onChange={(e) => setField('reg_addr_no', e.target.value)} />
                  </div>
                  <div className="col-span-1 sm:col-span-2">
                    <FieldLabel label="หมู่บ้าน/อาคาร" />
                    <input className={inputClass(isFieldLocked('reg_addr_village'))} disabled={isFieldLocked('reg_addr_village')} value={draft.reg_addr_village} onChange={(e) => setField('reg_addr_village', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="หมู่ที่" />
                    <input className={inputClass(isFieldLocked('reg_addr_moo'))} disabled={isFieldLocked('reg_addr_moo')} value={draft.reg_addr_moo} onChange={(e) => setField('reg_addr_moo', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="ตำบล/แขวง" />
                    <input className={inputClass(isFieldLocked('reg_addr_subdistrict'))} disabled={isFieldLocked('reg_addr_subdistrict')} value={draft.reg_addr_subdistrict} onChange={(e) => setField('reg_addr_subdistrict', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="อำเภอ/เขต" />
                    <input className={inputClass(isFieldLocked('reg_addr_district'))} disabled={isFieldLocked('reg_addr_district')} value={draft.reg_addr_district} onChange={(e) => setField('reg_addr_district', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="จังหวัด" />
                    <input className={inputClass(isFieldLocked('reg_addr_province'))} disabled={isFieldLocked('reg_addr_province')} value={draft.reg_addr_province} onChange={(e) => setField('reg_addr_province', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="รหัสไปรษณีย์" />
                    <input className={`${inputClass(isFieldLocked('reg_addr_zipcode'))} tabular-nums`} disabled={isFieldLocked('reg_addr_zipcode')} value={draft.reg_addr_zipcode} onChange={(e) => setField('reg_addr_zipcode', e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-600">ที่อยู่ปัจจุบัน</div>
                  {roleAllowsEdit && (
                    <button
                      type="button"
                      onClick={copyRegToCurrentAddress}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      คัดลอกตามทะเบียนบ้าน
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  <div>
                    <FieldLabel label="เลขที่" />
                    <input className={inputClass(isFieldLocked('cur_addr_no'))} disabled={isFieldLocked('cur_addr_no')} value={draft.cur_addr_no} onChange={(e) => setField('cur_addr_no', e.target.value)} />
                  </div>
                  <div className="col-span-1 sm:col-span-2">
                    <FieldLabel label="หมู่บ้าน/อาคาร" />
                    <input className={inputClass(isFieldLocked('cur_addr_village'))} disabled={isFieldLocked('cur_addr_village')} value={draft.cur_addr_village} onChange={(e) => setField('cur_addr_village', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="หมู่ที่" />
                    <input className={inputClass(isFieldLocked('cur_addr_moo'))} disabled={isFieldLocked('cur_addr_moo')} value={draft.cur_addr_moo} onChange={(e) => setField('cur_addr_moo', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="ตำบล/แขวง" />
                    <input className={inputClass(isFieldLocked('cur_addr_subdistrict'))} disabled={isFieldLocked('cur_addr_subdistrict')} value={draft.cur_addr_subdistrict} onChange={(e) => setField('cur_addr_subdistrict', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="อำเภอ/เขต" />
                    <input className={inputClass(isFieldLocked('cur_addr_district'))} disabled={isFieldLocked('cur_addr_district')} value={draft.cur_addr_district} onChange={(e) => setField('cur_addr_district', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="จังหวัด" />
                    <input className={inputClass(isFieldLocked('cur_addr_province'))} disabled={isFieldLocked('cur_addr_province')} value={draft.cur_addr_province} onChange={(e) => setField('cur_addr_province', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel label="รหัสไปรษณีย์" />
                    <input className={`${inputClass(isFieldLocked('cur_addr_zipcode'))} tabular-nums`} disabled={isFieldLocked('cur_addr_zipcode')} value={draft.cur_addr_zipcode} onChange={(e) => setField('cur_addr_zipcode', e.target.value)} />
                  </div>
                </div>
              </div>
            </div>

            {/* 5 & 6 */}
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                <span className="text-[#DC2626]">*</span> 5. ประเภทความด้อยโอกาส (เลือกได้มากกว่า 1 ประเภท)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {DISADVANTAGE_OPTIONS.map((opt) => (
                  <label key={opt} className="inline-flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1"
                      disabled={isFieldLocked('disadvantage_types')}
                      checked={draft.disadvantage_types.includes(opt)}
                      onChange={() => toggleMulti('disadvantage_types', opt, 'ไม่ด้อยโอกาส')}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                <span className="text-[#DC2626]">*</span> 6. ประเภทความพิการ (เลือกได้มากกว่า 1 ประเภท)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {DISABILITY_OPTIONS.map((opt) => (
                  <label key={opt} className="inline-flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-1"
                      disabled={isFieldLocked('disability_types')}
                      checked={draft.disability_types.includes(opt)}
                      onChange={() => toggleMulti('disability_types', opt, 'ไม่พิการ')}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= PART 2 ================= */}
        {activeTab === 2 && (
          <div className="space-y-6">
            {/* Father */}
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">7.1 ข้อมูลบิดา</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <FieldLabel label="สถานะข้อมูลบิดา" />
                  <select className={inputClass(isFieldLocked('father_status'))} disabled={isFieldLocked('father_status')} value={draft.father_status} onChange={(e) => setField('father_status', e.target.value)}>
                    {PARENT_SPECIAL_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel label="เลขบัตรประชาชนบิดา" />
                  <input maxLength={13} className={`${inputClass(isFieldLocked('father_person_id'))} font-mono tabular-nums`} disabled={isFieldLocked('father_person_id')} value={draft.father_person_id} onChange={(e) => setField('father_person_id', e.target.value.replace(/\D/g, ''))} />
                </div>
                <div>
                  <FieldLabel label="หมายเลขโทรศัพท์" />
                  <input className={`${inputClass(isFieldLocked('father_phone'))} tabular-nums`} disabled={isFieldLocked('father_phone')} value={draft.father_phone} onChange={(e) => setField('father_phone', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="สุขภาพ" required />
                  <select className={inputClass(isFieldLocked('father_health'))} disabled={isFieldLocked('father_health')} value={draft.father_health} onChange={(e) => setField('father_health', e.target.value)}>
                    {PARENT_HEALTH_OPTIONS.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel label="คำนำหน้า" required />
                  <select className={inputClass(isFieldLocked('father_prename'))} disabled={isFieldLocked('father_prename')} value={draft.father_prename} onChange={(e) => setField('father_prename', e.target.value)}>
                    {PRENAME_ADULT_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel label="ชื่อ" required />
                  <input className={inputClass(isFieldLocked('father_name'))} disabled={isFieldLocked('father_name')} value={draft.father_name} onChange={(e) => setField('father_name', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="นามสกุล" required />
                  <input className={inputClass(isFieldLocked('father_surname'))} disabled={isFieldLocked('father_surname')} value={draft.father_surname} onChange={(e) => setField('father_surname', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="อายุ (ปี)" required />
                  <input type="number" className={`${inputClass(isFieldLocked('father_age'))} tabular-nums`} disabled={isFieldLocked('father_age')} value={draft.father_age} onChange={(e) => setField('father_age', e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="อาชีพ" required />
                  <input className={inputClass(isFieldLocked('father_occupation'))} disabled={isFieldLocked('father_occupation')} value={draft.father_occupation} onChange={(e) => setField('father_occupation', e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="รายได้ต่อเดือน (บาท)" />
                  <input type="number" className={`${inputClass(isFieldLocked('father_income'))} tabular-nums`} disabled={isFieldLocked('father_income')} value={draft.father_income} onChange={(e) => setField('father_income', e.target.value)} />
                </div>
              </div>
            </div>

            {/* Mother */}
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">7.2 ข้อมูลมารดา</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <FieldLabel label="สถานะข้อมูลมารดา" />
                  <select className={inputClass(isFieldLocked('mother_status'))} disabled={isFieldLocked('mother_status')} value={draft.mother_status} onChange={(e) => setField('mother_status', e.target.value)}>
                    {PARENT_SPECIAL_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel label="เลขบัตรประชาชนมารดา" />
                  <input maxLength={13} className={`${inputClass(isFieldLocked('mother_person_id'))} font-mono tabular-nums`} disabled={isFieldLocked('mother_person_id')} value={draft.mother_person_id} onChange={(e) => setField('mother_person_id', e.target.value.replace(/\D/g, ''))} />
                </div>
                <div>
                  <FieldLabel label="หมายเลขโทรศัพท์" />
                  <input className={`${inputClass(isFieldLocked('mother_phone'))} tabular-nums`} disabled={isFieldLocked('mother_phone')} value={draft.mother_phone} onChange={(e) => setField('mother_phone', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="สุขภาพ" required />
                  <select className={inputClass(isFieldLocked('mother_health'))} disabled={isFieldLocked('mother_health')} value={draft.mother_health} onChange={(e) => setField('mother_health', e.target.value)}>
                    {PARENT_HEALTH_OPTIONS.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel label="คำนำหน้า" required />
                  <select className={inputClass(isFieldLocked('mother_prename'))} disabled={isFieldLocked('mother_prename')} value={draft.mother_prename} onChange={(e) => setField('mother_prename', e.target.value)}>
                    {PRENAME_ADULT_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel label="ชื่อ" required />
                  <input className={inputClass(isFieldLocked('mother_name'))} disabled={isFieldLocked('mother_name')} value={draft.mother_name} onChange={(e) => setField('mother_name', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="นามสกุล" required />
                  <input className={inputClass(isFieldLocked('mother_surname'))} disabled={isFieldLocked('mother_surname')} value={draft.mother_surname} onChange={(e) => setField('mother_surname', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="อายุ (ปี)" required />
                  <input type="number" className={`${inputClass(isFieldLocked('mother_age'))} tabular-nums`} disabled={isFieldLocked('mother_age')} value={draft.mother_age} onChange={(e) => setField('mother_age', e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="อาชีพ" required />
                  <input className={inputClass(isFieldLocked('mother_occupation'))} disabled={isFieldLocked('mother_occupation')} value={draft.mother_occupation} onChange={(e) => setField('mother_occupation', e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="รายได้ต่อเดือน (บาท)" />
                  <input type="number" className={`${inputClass(isFieldLocked('mother_income'))} tabular-nums`} disabled={isFieldLocked('mother_income')} value={draft.mother_income} onChange={(e) => setField('mother_income', e.target.value)} />
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <div className="text-xs font-medium text-slate-700">
                  <span className="text-[#DC2626]">*</span> สถานภาพของพ่อแม่
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {PARENTS_MARITAL_OPTIONS.map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="radio"
                        name="parents_marital_status"
                        disabled={isFieldLocked('parents_marital_status')}
                        checked={draft.parents_marital_status === opt}
                        onChange={() => setField('parents_marital_status', opt)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                {draft.parents_marital_status === 'อื่น ๆ' && (
                  <input
                    className={`${inputClass(isFieldLocked('parents_marital_other'))} max-w-sm`}
                    disabled={isFieldLocked('parents_marital_other')}
                    placeholder="ระบุสถานภาพพ่อแม่"
                    value={draft.parents_marital_other}
                    onChange={(e) => setField('parents_marital_other', e.target.value)}
                  />
                )}
              </div>
            </div>

            {/* Guardian */}
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#0F172A]">8. ข้อมูลผู้ปกครอง</h2>
                {roleAllowsEdit && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => copyParentToGuardian('father')} className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer">
                      ดึงข้อมูลจากบิดา
                    </button>
                    <span className="text-slate-300">·</span>
                    <button type="button" onClick={() => copyParentToGuardian('mother')} className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer">
                      ดึงข้อมูลจากมารดา
                    </button>
                    <span className="text-slate-300">·</span>
                    <button type="button" onClick={copyStudentAddrToGuardian} className="text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer">
                      ดึงที่อยู่ปัจจุบันนักเรียน
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <FieldLabel label="ความสัมพันธ์กับนักเรียน" />
                  <select className={inputClass(isFieldLocked('guardian_relation'))} disabled={isFieldLocked('guardian_relation')} value={draft.guardian_relation} onChange={(e) => setField('guardian_relation', e.target.value)}>
                    <option value="บิดา">บิดา</option>
                    <option value="มารดา">มารดา</option>
                    <option value="อื่น ๆ">อื่น ๆ</option>
                  </select>
                </div>
                {draft.guardian_relation === 'อื่น ๆ' && (
                  <div>
                    <FieldLabel label="ระบุความสัมพันธ์" />
                    <input className={inputClass(isFieldLocked('guardian_relation_other'))} disabled={isFieldLocked('guardian_relation_other')} value={draft.guardian_relation_other} onChange={(e) => setField('guardian_relation_other', e.target.value)} />
                  </div>
                )}
                <div>
                  <FieldLabel label="เลขบัตรประชาชนผู้ปกครอง" />
                  <input maxLength={13} className={`${inputClass(isFieldLocked('guardian_person_id'))} font-mono tabular-nums`} disabled={isFieldLocked('guardian_person_id')} value={draft.guardian_person_id} onChange={(e) => setField('guardian_person_id', e.target.value.replace(/\D/g, ''))} />
                </div>
                <div>
                  <FieldLabel label="หมายเลขโทรศัพท์" />
                  <input className={`${inputClass(isFieldLocked('guardian_phone'))} tabular-nums`} disabled={isFieldLocked('guardian_phone')} value={draft.guardian_phone} onChange={(e) => setField('guardian_phone', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="คำนำหน้า" required />
                  <select className={inputClass(isFieldLocked('guardian_prename'))} disabled={isFieldLocked('guardian_prename')} value={draft.guardian_prename} onChange={(e) => setField('guardian_prename', e.target.value)}>
                    <option value="">เลือกคำนำหน้า</option>
                    {PRENAME_ADULT_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel label="ชื่อ" required />
                  <input className={inputClass(isFieldLocked('guardian_name'))} disabled={isFieldLocked('guardian_name')} value={draft.guardian_name} onChange={(e) => setField('guardian_name', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="นามสกุล" required />
                  <input className={inputClass(isFieldLocked('guardian_surname'))} disabled={isFieldLocked('guardian_surname')} value={draft.guardian_surname} onChange={(e) => setField('guardian_surname', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="อายุ (ปี)" required />
                  <input type="number" className={`${inputClass(isFieldLocked('guardian_age'))} tabular-nums`} disabled={isFieldLocked('guardian_age')} value={draft.guardian_age} onChange={(e) => setField('guardian_age', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="อาชีพ" required />
                  <input className={inputClass(isFieldLocked('guardian_occupation'))} disabled={isFieldLocked('guardian_occupation')} value={draft.guardian_occupation} onChange={(e) => setField('guardian_occupation', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="รายได้ต่อเดือน (บาท)" />
                  <input type="number" className={`${inputClass(isFieldLocked('guardian_income'))} tabular-nums`} disabled={isFieldLocked('guardian_income')} value={draft.guardian_income} onChange={(e) => setField('guardian_income', e.target.value)} />
                </div>
                <div>
                  <FieldLabel label="การศึกษาสูงสุด" />
                  <select className={inputClass(isFieldLocked('guardian_education'))} disabled={isFieldLocked('guardian_education')} value={draft.guardian_education} onChange={(e) => setField('guardian_education', e.target.value)}>
                    <option value="">เลือกระดับการศึกษา</option>
                    {EDUCATION_LEVELS.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel label="โรคประจำตัวผู้ปกครอง" />
                  <select className={inputClass(isFieldLocked('guardian_has_disease'))} disabled={isFieldLocked('guardian_has_disease')} value={draft.guardian_has_disease} onChange={(e) => setField('guardian_has_disease', e.target.value as StudentHomevisit['guardian_has_disease'])}>
                    <option value="ไม่มีโรคประจำตัว">ไม่มีโรคประจำตัว</option>
                    <option value="มีโรคประจำตัว">มีโรคประจำตัว</option>
                  </select>
                </div>
                {draft.guardian_has_disease === 'มีโรคประจำตัว' && (
                  <div className="sm:col-span-2">
                    <FieldLabel label="ระบุโรคประจำตัวผู้ปกครอง" />
                    <input className={inputClass(isFieldLocked('guardian_disease_detail'))} disabled={isFieldLocked('guardian_disease_detail')} value={draft.guardian_disease_detail} onChange={(e) => setField('guardian_disease_detail', e.target.value)} />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 pt-1">
                <div><FieldLabel label="เลขที่" /><input className={inputClass(isFieldLocked('guardian_addr_no'))} disabled={isFieldLocked('guardian_addr_no')} value={draft.guardian_addr_no} onChange={(e) => setField('guardian_addr_no', e.target.value)} /></div>
                <div className="col-span-1 sm:col-span-2"><FieldLabel label="หมู่บ้าน/อาคาร" /><input className={inputClass(isFieldLocked('guardian_addr_village'))} disabled={isFieldLocked('guardian_addr_village')} value={draft.guardian_addr_village} onChange={(e) => setField('guardian_addr_village', e.target.value)} /></div>
                <div><FieldLabel label="หมู่ที่" /><input className={inputClass(isFieldLocked('guardian_addr_moo'))} disabled={isFieldLocked('guardian_addr_moo')} value={draft.guardian_addr_moo} onChange={(e) => setField('guardian_addr_moo', e.target.value)} /></div>
                <div><FieldLabel label="ตำบล/แขวง" /><input className={inputClass(isFieldLocked('guardian_addr_subdistrict'))} disabled={isFieldLocked('guardian_addr_subdistrict')} value={draft.guardian_addr_subdistrict} onChange={(e) => setField('guardian_addr_subdistrict', e.target.value)} /></div>
                <div><FieldLabel label="อำเภอ/เขต" /><input className={inputClass(isFieldLocked('guardian_addr_district'))} disabled={isFieldLocked('guardian_addr_district')} value={draft.guardian_addr_district} onChange={(e) => setField('guardian_addr_district', e.target.value)} /></div>
                <div><FieldLabel label="จังหวัด" /><input className={inputClass(isFieldLocked('guardian_addr_province'))} disabled={isFieldLocked('guardian_addr_province')} value={draft.guardian_addr_province} onChange={(e) => setField('guardian_addr_province', e.target.value)} /></div>
                <div><FieldLabel label="รหัสไปรษณีย์" /><input className={`${inputClass(isFieldLocked('guardian_addr_zipcode'))} tabular-nums`} disabled={isFieldLocked('guardian_addr_zipcode')} value={draft.guardian_addr_zipcode} onChange={(e) => setField('guardian_addr_zipcode', e.target.value)} /></div>
              </div>
            </div>

            {/* Siblings */}
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">9. ข้อมูลพี่น้องที่อาศัยอยู่ในครัวเรือนเดียวกัน</h2>
              <div className="flex flex-wrap gap-5">
                {(['เป็นบุตรคนเดียว', 'เป็นบุตรคนที่'] as const).map((opt) => (
                  <label key={opt} className="inline-flex items-center gap-2 text-sm text-slate-800 cursor-pointer">
                    <input type="radio" name="sibling_type" disabled={isFieldLocked('sibling_type')} checked={draft.sibling_type === opt} onChange={() => setField('sibling_type', opt)} />
                    {opt}
                  </label>
                ))}
              </div>
              {draft.sibling_type === 'เป็นบุตรคนที่' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  <div><FieldLabel label="บุตรคนที่" /><input type="number" className={`${inputClass(isFieldLocked('birth_order'))} tabular-nums`} disabled={isFieldLocked('birth_order')} value={draft.birth_order} onChange={(e) => setField('birth_order', e.target.value)} /></div>
                  <div><FieldLabel label="จากจำนวน (คน)" /><input type="number" className={`${inputClass(isFieldLocked('total_siblings_same_parents'))} tabular-nums`} disabled={isFieldLocked('total_siblings_same_parents')} value={draft.total_siblings_same_parents} onChange={(e) => setField('total_siblings_same_parents', e.target.value)} /></div>
                  <div><FieldLabel label="พี่ชาย/น้องชาย" /><input type="number" className={`${inputClass(isFieldLocked('brother_count'))} tabular-nums`} disabled={isFieldLocked('brother_count')} value={draft.brother_count} onChange={(e) => setField('brother_count', e.target.value)} /></div>
                  <div><FieldLabel label="พี่สาว/น้องสาว" /><input type="number" className={`${inputClass(isFieldLocked('sister_count'))} tabular-nums`} disabled={isFieldLocked('sister_count')} value={draft.sister_count} onChange={(e) => setField('sister_count', e.target.value)} /></div>
                  <div><FieldLabel label="พี่ต่างบิดา-มารดา" /><input type="number" className={`${inputClass(isFieldLocked('half_older_sibling_count'))} tabular-nums`} disabled={isFieldLocked('half_older_sibling_count')} value={draft.half_older_sibling_count} onChange={(e) => setField('half_older_sibling_count', e.target.value)} /></div>
                  <div><FieldLabel label="น้องต่างบิดา-มารดา" /><input type="number" className={`${inputClass(isFieldLocked('half_younger_sibling_count'))} tabular-nums`} disabled={isFieldLocked('half_younger_sibling_count')} value={draft.half_younger_sibling_count} onChange={(e) => setField('half_younger_sibling_count', e.target.value)} /></div>
                  <div><FieldLabel label="กำลังศึกษา (คน)" /><input type="number" className={`${inputClass(isFieldLocked('studying_sibling_count'))} tabular-nums`} disabled={isFieldLocked('studying_sibling_count')} value={draft.studying_sibling_count} onChange={(e) => setField('studying_sibling_count', e.target.value)} /></div>
                </div>
              )}
            </div>

            {/* 10 & 11 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6 border-b border-slate-200">
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  <span className="text-[#DC2626]">*</span> 10. ในครอบครัวนักเรียนสนิทสนมกับใครมากที่สุด
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {CLOSEST_FAMILY_OPTIONS.map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input type="checkbox" disabled={isFieldLocked('closest_family_members')} checked={draft.closest_family_members.includes(opt)} onChange={() => toggleMulti('closest_family_members', opt)} />
                      {opt}
                    </label>
                  ))}
                </div>
                {draft.closest_family_members.includes('อื่น ๆ') && (
                  <input className={inputClass(isFieldLocked('closest_family_other'))} disabled={isFieldLocked('closest_family_other')} placeholder="ระบุบุคคลอื่น" value={draft.closest_family_other} onChange={(e) => setField('closest_family_other', e.target.value)} />
                )}
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  <span className="text-[#DC2626]">*</span> 11. เมื่อเวลาทุกข์ใจ/มีปัญหา ส่วนใหญ่นักเรียนปรึกษา
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {CONSULT_TARGET_OPTIONS.map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input type="checkbox" disabled={isFieldLocked('consult_targets')} checked={draft.consult_targets.includes(opt)} onChange={() => toggleMulti('consult_targets', opt)} />
                      {opt}
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {draft.consult_targets.includes('ญาติ') && (
                    <input className={inputClass(isFieldLocked('consult_relative_detail'))} disabled={isFieldLocked('consult_relative_detail')} placeholder="ระบุญาติ" value={draft.consult_relative_detail} onChange={(e) => setField('consult_relative_detail', e.target.value)} />
                  )}
                  {draft.consult_targets.includes('Hotline') && (
                    <input className={inputClass(isFieldLocked('consult_hotline_detail'))} disabled={isFieldLocked('consult_hotline_detail')} placeholder="ระบุสายด่วน Hotline" value={draft.consult_hotline_detail} onChange={(e) => setField('consult_hotline_detail', e.target.value)} />
                  )}
                  {draft.consult_targets.includes('อื่น ๆ') && (
                    <input className={inputClass(isFieldLocked('consult_other'))} disabled={isFieldLocked('consult_other')} placeholder="ระบุอื่น ๆ" value={draft.consult_other} onChange={(e) => setField('consult_other', e.target.value)} />
                  )}
                </div>
              </div>
            </div>

            {/* 12. ภาพประกอบการเยี่ยมบ้าน */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                <span className="text-[#DC2626]">*</span> 12. ภาพประกอบการเยี่ยมบ้านนักเรียน
              </h2>
              <p className="text-xs text-slate-500">
                กรณีที่พักอาศัยอยู่ต่างจังหวัด/ต่างประเทศ หรือไม่ได้รับอนุญาตให้ถ่ายภาพ อนุโลมให้ถ่ายภาพนักเรียนคู่กับป้ายสถานศึกษาแทน
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <PhotoSlot
                  label="รูปที่ 1 ภาพถ่ายภายนอกที่พักอาศัยนักเรียน"
                  helperText="กรุณาถ่ายให้เห็นหลังคา และฝาบ้าน"
                  variant="house-ext"
                  required
                  value={draft.house_photo_ext}
                  onChange={(url) => savePhotoImmediately('house_photo_ext', url)}
                  disabled={!roleAllowsEdit}
                  statusMessage={photoStatuses.house_photo_ext}
                />
                <PhotoSlot
                  label="รูปที่ 2 ภาพถ่ายภายในที่พักอาศัยนักเรียน"
                  helperText="กรุณาถ่ายให้เห็นพื้นบ้าน และภายในบริเวณบ้าน"
                  variant="house-int"
                  value={draft.house_photo_int}
                  onChange={(url) => savePhotoImmediately('house_photo_int', url)}
                  disabled={!roleAllowsEdit}
                  statusMessage={photoStatuses.house_photo_int}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= PART 3 ================= */}
        {activeTab === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6 border-b border-slate-200">
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  <span className="text-[#DC2626]">*</span> 13. สถานะที่อยู่อาศัย
                </h2>
                <div className="space-y-2">
                  {HOUSING_STATUS_OPTIONS.map((opt) => (
                    <label key={opt} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input type="radio" name="housing_status" disabled={isFieldLocked('housing_status')} checked={draft.housing_status === opt} onChange={() => setField('housing_status', opt)} />
                      {opt}
                    </label>
                  ))}
                </div>
                {draft.housing_status === 'บ้านเช่า' && (
                  <input type="number" className={`${inputClass(isFieldLocked('housing_rent_amount'))} max-w-xs tabular-nums`} disabled={isFieldLocked('housing_rent_amount')} placeholder="ค่าเช่าเดือนละ (บาท)" value={draft.housing_rent_amount} onChange={(e) => setField('housing_rent_amount', e.target.value)} />
                )}
                {draft.housing_status === 'อื่น ๆ' && (
                  <input className={`${inputClass(isFieldLocked('housing_status_other'))} max-w-xs`} disabled={isFieldLocked('housing_status_other')} placeholder="ระบุสถานะที่อยู่อาศัย" value={draft.housing_status_other} onChange={(e) => setField('housing_status_other', e.target.value)} />
                )}
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  <span className="text-[#DC2626]">*</span> 14. ลักษณะกายภาพของบ้าน
                </h2>
                <div className="space-y-2">
                  {HOUSE_TYPE_OPTIONS.map((opt) => (
                    <label key={opt} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input type="radio" name="house_type" disabled={isFieldLocked('house_type')} checked={draft.house_type === opt} onChange={() => setField('house_type', opt)} />
                      {opt}
                    </label>
                  ))}
                </div>
                {draft.house_type === 'อื่น ๆ' && (
                  <input className={`${inputClass(isFieldLocked('house_type_other'))} max-w-xs`} disabled={isFieldLocked('house_type_other')} placeholder="ระบุลักษณะบ้าน" value={draft.house_type_other} onChange={(e) => setField('house_type_other', e.target.value)} />
                )}
              </div>
            </div>

            <div className="space-y-3 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                <span className="text-[#DC2626]">*</span> 15. ครัวเรือนมีภาระพึ่งพิง
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {HOUSEHOLD_DEPENDENT_OPTIONS.map((opt) => (
                  <label key={opt} className="inline-flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                    <input type="checkbox" className="mt-1" disabled={isFieldLocked('household_dependents')} checked={draft.household_dependents.includes(opt)} onChange={() => toggleMulti('household_dependents', opt, 'ครัวเรือนไม่มีภาระพึ่งพิง')} />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                <span className="text-[#DC2626]">*</span> 16. ความปลอดภัยของที่อยู่อาศัยและสภาพแวดล้อมบริเวณบ้าน
              </h2>
              <div className="flex flex-wrap gap-6">
                {(['ดี/มั่นคง/ปลอดภัย/เป็นสัดส่วน', 'เสี่ยง'] as const).map((opt) => (
                  <label key={opt} className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input type="radio" name="home_safety" disabled={isFieldLocked('home_safety')} checked={draft.home_safety === opt} onChange={() => setField('home_safety', opt)} />
                    {opt}
                  </label>
                ))}
              </div>
              {draft.home_safety === 'เสี่ยง' && (
                <div className="pl-2 pt-2 space-y-2">
                  {HOME_SAFETY_RISK_OPTIONS.map((opt) => (
                    <label key={opt} className="flex items-start gap-2 text-sm text-slate-700 cursor-pointer">
                      <input type="checkbox" className="mt-1" disabled={isFieldLocked('home_safety_risks')} checked={draft.home_safety_risks.includes(opt)} onChange={() => toggleMulti('home_safety_risks', opt)} />
                      <span>{opt}</span>
                    </label>
                  ))}
                  <input className={`${inputClass(isFieldLocked('home_safety_other'))} max-w-md`} disabled={isFieldLocked('home_safety_other')} placeholder="ระบุรายละเอียดเพิ่มเติม (ถ้ามี)" value={draft.home_safety_other} onChange={(e) => setField('home_safety_other', e.target.value)} />
                </div>
              )}
            </div>

            <div className="space-y-3 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                <span className="text-[#DC2626]">*</span> 17. นักเรียนพักอาศัยอยู่กับ (ตอบเพียง 1 ข้อ)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {LIVING_WITH_OPTIONS.map((opt) => (
                  <label key={opt} className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input type="radio" name="living_with" disabled={isFieldLocked('living_with')} checked={draft.living_with === opt} onChange={() => setField('living_with', opt)} />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              {draft.living_with === 'ผู้ปกครองที่ไม่ใช่บิดา มารดา' && (
                <input className={`${inputClass(isFieldLocked('living_with_guardian_rel'))} max-w-sm`} disabled={isFieldLocked('living_with_guardian_rel')} placeholder="เกี่ยวข้องเป็น..." value={draft.living_with_guardian_rel} onChange={(e) => setField('living_with_guardian_rel', e.target.value)} />
              )}
              {draft.living_with === 'พักอยู่คนเดียว (เช่าหอพัก/บ้านเช่า)' && (
                <input className={`${inputClass(isFieldLocked('living_with_alone_detail'))} max-w-sm`} disabled={isFieldLocked('living_with_alone_detail')} placeholder="ระบุรายละเอียดหอพัก/บ้านเช่า" value={draft.living_with_alone_detail} onChange={(e) => setField('living_with_alone_detail', e.target.value)} />
              )}
              {draft.living_with === 'อื่น ๆ' && (
                <input className={`${inputClass(isFieldLocked('living_with_other'))} max-w-sm`} disabled={isFieldLocked('living_with_other')} placeholder="ระบุอื่น ๆ" value={draft.living_with_other} onChange={(e) => setField('living_with_other', e.target.value)} />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-6 border-b border-slate-200">
              <div>
                <FieldLabel label="18. การเดินทางมาโรงเรียนของนักเรียน" />
                <select className={inputClass(isFieldLocked('commute_method'))} disabled={isFieldLocked('commute_method')} value={draft.commute_method} onChange={(e) => setField('commute_method', e.target.value)}>
                  {COMMUTE_METHOD_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <FieldLabel label="19. ระยะทางจากบ้านถึงโรงเรียน" />
                <select className={inputClass(isFieldLocked('commute_distance'))} disabled={isFieldLocked('commute_distance')} value={draft.commute_distance} onChange={(e) => setField('commute_distance', e.target.value)}>
                  {COMMUTE_DISTANCE_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <FieldLabel label="20. ระยะเวลาในการเดินทาง" />
                <select className={inputClass(isFieldLocked('commute_duration'))} disabled={isFieldLocked('commute_duration')} value={draft.commute_duration} onChange={(e) => setField('commute_duration', e.target.value)}>
                  {COMMUTE_DURATION_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              {draft.commute_method === 'อื่น ๆ' && (
                <div className="sm:col-span-2 lg:col-span-3">
                  <input className={`${inputClass(isFieldLocked('commute_method_other'))} max-w-sm`} disabled={isFieldLocked('commute_method_other')} placeholder="ระบุวิธีเดินทางอื่น ๆ" value={draft.commute_method_other} onChange={(e) => setField('commute_method_other', e.target.value)} />
                </div>
              )}
              <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center gap-4 pt-1">
                <span className="text-xs font-medium text-slate-700">
                  <span className="text-[#DC2626]">*</span> 21. สภาพแวดล้อมระหว่างเดินทาง:
                </span>
                {(['ปลอดภัย', 'เสี่ยงอันตราย'] as const).map((opt) => (
                  <label key={opt} className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input type="radio" name="commute_safety" disabled={isFieldLocked('commute_safety')} checked={draft.commute_safety === opt} onChange={() => setField('commute_safety', opt)} />
                    {opt}
                  </label>
                ))}
                {draft.commute_safety === 'เสี่ยงอันตราย' && (
                  <input className={`${inputClass(isFieldLocked('commute_safety_risk'))} max-w-xs`} disabled={isFieldLocked('commute_safety_risk')} placeholder="ระบุความเสี่ยง" value={draft.commute_safety_risk} onChange={(e) => setField('commute_safety_risk', e.target.value)} />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6 border-b border-slate-200">
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  <span className="text-[#DC2626]">*</span> 22. แหล่งไฟฟ้าหลัก
                </h2>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input type="radio" name="electricity_source" disabled={isFieldLocked('electricity_source')} checked={draft.electricity_source === 'มีไฟฟ้า'} onChange={() => setField('electricity_source', 'มีไฟฟ้า')} />
                    มีไฟฟ้า
                  </label>
                  {draft.electricity_source === 'มีไฟฟ้า' && (
                    <div className="pl-6 space-y-1.5">
                      {ELECTRICITY_SUBTYPE_OPTIONS.map((sub) => (
                        <label key={sub} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                          <input type="checkbox" disabled={isFieldLocked('electricity_subtypes')} checked={draft.electricity_subtypes.includes(sub)} onChange={() => toggleMulti('electricity_subtypes', sub)} />
                          {sub}
                        </label>
                      ))}
                    </div>
                  )}
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input type="radio" name="electricity_source" disabled={isFieldLocked('electricity_source')} checked={draft.electricity_source === 'ไม่มีไฟฟ้า/ไม่มีเครื่องกำเนิดไฟฟ้าชนิดอื่น ๆ'} onChange={() => setField('electricity_source', 'ไม่มีไฟฟ้า/ไม่มีเครื่องกำเนิดไฟฟ้าชนิดอื่น ๆ')} />
                    ไม่มีไฟฟ้า/ไม่มีเครื่องกำเนิดไฟฟ้าชนิดอื่น ๆ
                  </label>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  <span className="text-[#DC2626]">*</span> 23. แหล่งน้ำดื่ม
                </h2>
                <div className="space-y-2">
                  {DRINKING_WATER_OPTIONS.map((w) => (
                    <label key={w} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input type="checkbox" disabled={isFieldLocked('drinking_water_sources')} checked={draft.drinking_water_sources.includes(w)} onChange={() => toggleMulti('drinking_water_sources', w)} />
                      {w}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                <span className="text-[#DC2626]">*</span> 24. สภาพที่พักอาศัยและความปลอดภัยด้านภัยพิบัติ
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {DISASTER_RISK_OPTIONS.map((opt) => (
                  <label key={opt} className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input type="checkbox" disabled={isFieldLocked('disaster_risks')} checked={draft.disaster_risks.includes(opt)} onChange={() => toggleMulti('disaster_risks', opt, 'ไม่มีความเสี่ยง')} />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= PART 4 ================= */}
        {activeTab === 4 && (
          <div className="space-y-6">
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-[#0F172A]">เพื่อนสนิทของนักเรียน — ภายในโรงเรียน</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div><FieldLabel label="คำนำหน้า" /><input className={inputClass(isFieldLocked('friend_in_prename'))} disabled={isFieldLocked('friend_in_prename')} value={draft.friend_in_prename} onChange={(e) => setField('friend_in_prename', e.target.value)} /></div>
                <div><FieldLabel label="ชื่อ" /><input className={inputClass(isFieldLocked('friend_in_name'))} disabled={isFieldLocked('friend_in_name')} value={draft.friend_in_name} onChange={(e) => setField('friend_in_name', e.target.value)} /></div>
                <div><FieldLabel label="นามสกุล" /><input className={inputClass(isFieldLocked('friend_in_surname'))} disabled={isFieldLocked('friend_in_surname')} value={draft.friend_in_surname} onChange={(e) => setField('friend_in_surname', e.target.value)} /></div>
                <div><FieldLabel label="ชื่อเล่น" /><input className={inputClass(isFieldLocked('friend_in_nickname'))} disabled={isFieldLocked('friend_in_nickname')} value={draft.friend_in_nickname} onChange={(e) => setField('friend_in_nickname', e.target.value)} /></div>
                <div><FieldLabel label="ชั้น" /><input className={inputClass(isFieldLocked('friend_in_class'))} disabled={isFieldLocked('friend_in_class')} value={draft.friend_in_class} onChange={(e) => setField('friend_in_class', e.target.value)} /></div>
                <div><FieldLabel label="ห้อง" /><input className={inputClass(isFieldLocked('friend_in_room'))} disabled={isFieldLocked('friend_in_room')} value={draft.friend_in_room} onChange={(e) => setField('friend_in_room', e.target.value)} /></div>
                <div className="sm:col-span-2"><FieldLabel label="หมายเลขโทรศัพท์" /><input className={`${inputClass(isFieldLocked('friend_in_phone'))} tabular-nums`} disabled={isFieldLocked('friend_in_phone')} value={draft.friend_in_phone} onChange={(e) => setField('friend_in_phone', e.target.value)} /></div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[#0F172A]">เพื่อนสนิทของนักเรียน — ภายนอกโรงเรียน</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div><FieldLabel label="คำนำหน้า" /><input className={inputClass(isFieldLocked('friend_out_prename'))} disabled={isFieldLocked('friend_out_prename')} value={draft.friend_out_prename} onChange={(e) => setField('friend_out_prename', e.target.value)} /></div>
                <div><FieldLabel label="ชื่อ" /><input className={inputClass(isFieldLocked('friend_out_name'))} disabled={isFieldLocked('friend_out_name')} value={draft.friend_out_name} onChange={(e) => setField('friend_out_name', e.target.value)} /></div>
                <div><FieldLabel label="นามสกุล" /><input className={inputClass(isFieldLocked('friend_out_surname'))} disabled={isFieldLocked('friend_out_surname')} value={draft.friend_out_surname} onChange={(e) => setField('friend_out_surname', e.target.value)} /></div>
                <div><FieldLabel label="ชื่อเล่น" /><input className={inputClass(isFieldLocked('friend_out_nickname'))} disabled={isFieldLocked('friend_out_nickname')} value={draft.friend_out_nickname} onChange={(e) => setField('friend_out_nickname', e.target.value)} /></div>
                <div className="sm:col-span-2"><FieldLabel label="หมายเลขโทรศัพท์" /><input className={`${inputClass(isFieldLocked('friend_out_phone'))} tabular-nums`} disabled={isFieldLocked('friend_out_phone')} value={draft.friend_out_phone} onChange={(e) => setField('friend_out_phone', e.target.value)} /></div>
              </div>
            </div>
          </div>
        )}

        {/* ================= PART 5 ================= */}
        {activeTab === 5 && (
          <div className="space-y-6">
            <div className="space-y-4 pb-6 border-b border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  <span className="text-[#DC2626]">*</span> 25. ข้อมูลครูประจำชั้น/ครูที่ปรึกษา
                </h2>
                {user.login_status !== 6 && roleAllowsEdit && (
                  <button
                    type="button"
                    onClick={fillAdvisorFromSession}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    ดึงข้อมูลจากครูผู้เข้าสู่ระบบ
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div><FieldLabel label="คำนำหน้า" required locked={isFieldLocked('advisor_prename')} /><input className={inputClass(isFieldLocked('advisor_prename'))} disabled={isFieldLocked('advisor_prename')} value={draft.advisor_prename} onChange={(e) => setField('advisor_prename', e.target.value)} /></div>
                <div><FieldLabel label="ชื่อ" required locked={isFieldLocked('advisor_name')} /><input className={inputClass(isFieldLocked('advisor_name'))} disabled={isFieldLocked('advisor_name')} value={draft.advisor_name} onChange={(e) => setField('advisor_name', e.target.value)} /></div>
                <div><FieldLabel label="นามสกุล" required locked={isFieldLocked('advisor_surname')} /><input className={inputClass(isFieldLocked('advisor_surname'))} disabled={isFieldLocked('advisor_surname')} value={draft.advisor_surname} onChange={(e) => setField('advisor_surname', e.target.value)} /></div>
                <div><FieldLabel label="ตำแหน่ง" required locked={isFieldLocked('advisor_position')} /><input className={inputClass(isFieldLocked('advisor_position'))} disabled={isFieldLocked('advisor_position')} value={draft.advisor_position} onChange={(e) => setField('advisor_position', e.target.value)} /></div>
                <div><FieldLabel label="หมายเลขโทรศัพท์" required locked={isFieldLocked('advisor_phone')} /><input className={`${inputClass(isFieldLocked('advisor_phone'))} tabular-nums`} disabled={isFieldLocked('advisor_phone')} value={draft.advisor_phone} onChange={(e) => setField('advisor_phone', e.target.value)} /></div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[#0F172A]">26. ข้อสรุปจากการเยี่ยมบ้าน <span className="text-xs font-normal text-red-600">(กรอกให้ครบทุกช่องก่อนบันทึก)</span></h2>
              <div>
                <FieldLabel label="สภาพที่น่าเป็นห่วงและความต้องการจำเป็น (การให้ความช่วยเหลือเบื้องต้น)" required locked={isFieldLocked('teacher_concern_notes')} />
                <textarea
                  rows={4}
                  className={inputClass(isFieldLocked('teacher_concern_notes'))}
                  disabled={isFieldLocked('teacher_concern_notes')}
                  value={draft.teacher_concern_notes}
                  onChange={(e) => setField('teacher_concern_notes', e.target.value)}
                />
              </div>
              <div>
                <FieldLabel label="ข้อสรุปจากการเยี่ยมบ้าน" required locked={isFieldLocked('teacher_summary_notes')} />
                <textarea
                  rows={4}
                  className={inputClass(isFieldLocked('teacher_summary_notes'))}
                  disabled={isFieldLocked('teacher_summary_notes')}
                  value={draft.teacher_summary_notes}
                  onChange={(e) => setField('teacher_summary_notes', e.target.value)}
                />
              </div>
              <label className="flex items-start gap-2.5 pt-2 text-sm text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1"
                  disabled={isFieldLocked('advisor_consent_notified')}
                  checked={draft.advisor_consent_notified}
                  onChange={(e) => setField('advisor_consent_notified', e.target.checked)}
                />
                <span>
                  <span className="text-[#DC2626] mr-0.5">*</span>
                  ได้มีการแจ้งวัตถุประสงค์การขอข้อมูลตามแบบเก็บข้อมูลเยี่ยมบ้านนักเรียนรายบุคคลแก่ผู้ให้ข้อมูลเรียบร้อยแล้ว
                </span>
              </label>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
                <span>นักเรียนบันทึกล่าสุด: {formatThaiDateTime(draft.student_saved_at)}</span>
                <span aria-hidden="true">·</span>
                <span>ครูบันทึกล่าสุด: {formatThaiDateTime(draft.teacher_saved_at)}</span>
                {draft.teacher_saved_by && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>รหัสผู้บันทึก: {draft.teacher_saved_by}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Save & Stepper */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {activeTab > 1 && (
            <button
              type="button"
              onClick={() => setActiveTab((activeTab - 1) as FormTab)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              ตอนก่อนหน้า
            </button>
          )}
          {activeTab < 5 && (
            <button
              type="button"
              onClick={() => setActiveTab((activeTab + 1) as FormTab)}
              className="px-4 py-2 text-sm font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              ตอนถัดไป
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={!roleAllowsEdit}
          className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" />
          บันทึกข้อมูลเยี่ยมบ้าน
        </button>
      </div>
    </form>
  );
};
