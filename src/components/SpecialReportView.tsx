import React, { useMemo, useState } from 'react';
import {
  Search,
  RotateCcw,
  Download,
  Printer,
  Eye,
  Pencil,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CLASS_OPTIONS,
  COMMUTE_DISTANCE_OPTIONS,
  COMMUTE_METHOD_OPTIONS,
  DISABILITY_OPTIONS,
  DISADVANTAGE_OPTIONS,
  DISASTER_RISK_OPTIONS,
  DRINKING_WATER_OPTIONS,
  HOUSING_STATUS_OPTIONS,
  LIVING_WITH_OPTIONS,
  PARENT_HEALTH_OPTIONS,
  PARENTS_MARITAL_OPTIONS,
} from '../data/options';
import { HomevisitSettings, StudentHomevisit } from '../types/homevisit';
import {
  calculateCompletionProgress,
  formatCurrency,
  getClassRoomLabel,
  getHomevisitDisplayStatus,
} from '../utils/formatters';

const GUARDIAN_RELATION_OPTIONS = ['บิดา', 'มารดา', 'อื่น ๆ'];
const HOME_SAFETY_OPTIONS = ['ดี/มั่นคง/ปลอดภัย/เป็นสัดส่วน', 'เสี่ยง'];
const ELECTRICITY_OPTIONS = ['มีไฟฟ้า', 'ไม่มีไฟฟ้า/ไม่มีเครื่องกำเนิดไฟฟ้าชนิดอื่น ๆ'];

type IncomeOp = 'gt' | 'lt';

interface SpecialFilters {
  q: string;
  classNow: string;
  room: string;
  disadvantage: string;
  disability: string;
  fatherHealth: string;
  motherHealth: string;
  parentsMarital: string;
  guardianRelation: string;
  fatherIncomeOp: IncomeOp;
  fatherIncomeVal: string;
  motherIncomeOp: IncomeOp;
  motherIncomeVal: string;
  housingStatus: string;
  homeSafety: string;
  livingWith: string;
  commuteMethod: string;
  commuteDistance: string;
  electricitySource: string;
  drinkingWater: string;
  disasterRisk: string;
}

const EMPTY_FILTERS: SpecialFilters = {
  q: '',
  classNow: '',
  room: '',
  disadvantage: '',
  disability: '',
  fatherHealth: '',
  motherHealth: '',
  parentsMarital: '',
  guardianRelation: '',
  fatherIncomeOp: 'lt',
  fatherIncomeVal: '',
  motherIncomeOp: 'lt',
  motherIncomeVal: '',
  housingStatus: '',
  homeSafety: '',
  livingWith: '',
  commuteMethod: '',
  commuteDistance: '',
  electricitySource: '',
  drinkingWater: '',
  disasterRisk: '',
};

function parseIncome(raw?: string): number | null {
  if (raw === undefined || raw === null) return null;
  const cleaned = String(raw).replace(/,/g, '').trim();
  if (cleaned === '') return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function csvSafeCell(val: unknown): string {
  const s = String(val ?? '');
  const guarded = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${guarded.replace(/"/g, '""')}"`;
}

interface SpecialReportViewProps {
  students: StudentHomevisit[];
  settings: HomevisitSettings;
  canEditStudent: (s: StudentHomevisit) => boolean;
  onOpenStudent: (s: StudentHomevisit) => void;
  onPrintSingle: (s: StudentHomevisit) => void;
  onPrintBatch: (list: StudentHomevisit[], title: string) => void;
}

export const SpecialReportView: React.FC<SpecialReportViewProps> = ({
  students,
  settings,
  canEditStudent,
  onOpenStudent,
  onPrintSingle,
  onPrintBatch,
}) => {
  const [f, setF] = useState<SpecialFilters>(EMPTY_FILTERS);

  const setField = <K extends keyof SpecialFilters>(key: K, value: SpecialFilters[K]) => {
    setF((prev) => ({ ...prev, [key]: value }));
  };

  const availableRooms = useMemo(() => {
    const rooms = new Set<number>();
    students.forEach((s) => {
      if (!f.classNow || String(s.class_now) === f.classNow) rooms.add(s.room);
    });
    return Array.from(rooms).sort((a, b) => a - b);
  }, [students, f.classNow]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (f.disadvantage) count++;
    if (f.disability) count++;
    if (f.fatherHealth) count++;
    if (f.motherHealth) count++;
    if (f.parentsMarital) count++;
    if (f.guardianRelation) count++;
    if (f.fatherIncomeVal.trim() !== '') count++;
    if (f.motherIncomeVal.trim() !== '') count++;
    if (f.housingStatus) count++;
    if (f.homeSafety) count++;
    if (f.livingWith) count++;
    if (f.commuteMethod) count++;
    if (f.commuteDistance) count++;
    if (f.electricitySource) count++;
    if (f.drinkingWater) count++;
    if (f.disasterRisk) count++;
    return count;
  }, [f]);

  const filtered = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const fIncTarget = parseIncome(f.fatherIncomeVal);
    const mIncTarget = parseIncome(f.motherIncomeVal);

    return students
      .filter((s) => {
        if (f.classNow && String(s.class_now) !== f.classNow) return false;
        if (f.room && String(s.room) !== f.room) return false;
        if (q) {
          const hay = `${s.student_id} ${s.person_id} ${s.prename}${s.name} ${s.surname} ${s.nickname}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (f.disadvantage && !s.disadvantage_types.includes(f.disadvantage)) return false;
        if (f.disability && !s.disability_types.includes(f.disability)) return false;
        if (f.fatherHealth && s.father_health !== f.fatherHealth) return false;
        if (f.motherHealth && s.mother_health !== f.motherHealth) return false;
        if (f.parentsMarital && s.parents_marital_status !== f.parentsMarital) return false;
        if (f.guardianRelation) {
          if (f.guardianRelation === 'อื่น ๆ') {
            const rel = (s.guardian_relation || '').trim();
            if (rel === '' || rel === 'บิดา' || rel === 'มารดา') return false;
          } else if (s.guardian_relation !== f.guardianRelation) {
            return false;
          }
        }
        if (fIncTarget !== null) {
          const inc = parseIncome(s.father_income);
          if (inc === null) return false;
          if (f.fatherIncomeOp === 'gt' ? !(inc > fIncTarget) : !(inc < fIncTarget)) return false;
        }
        if (mIncTarget !== null) {
          const inc = parseIncome(s.mother_income);
          if (inc === null) return false;
          if (f.motherIncomeOp === 'gt' ? !(inc > mIncTarget) : !(inc < mIncTarget)) return false;
        }
        if (f.housingStatus && s.housing_status !== f.housingStatus) return false;
        if (f.homeSafety && s.home_safety !== f.homeSafety) return false;
        if (f.livingWith && s.living_with !== f.livingWith) return false;
        if (f.commuteMethod && s.commute_method !== f.commuteMethod) return false;
        if (f.commuteDistance && s.commute_distance !== f.commuteDistance) return false;
        if (f.electricitySource && s.electricity_source !== f.electricitySource) return false;
        if (f.drinkingWater && !s.drinking_water_sources.includes(f.drinkingWater)) return false;
        if (f.disasterRisk && !s.disaster_risks.includes(f.disasterRisk)) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.class_now !== b.class_now) return a.class_now - b.class_now;
        if (a.room !== b.room) return a.room - b.room;
        return Number(a.student_number) - Number(b.student_number);
      });
  }, [students, f]);

  const handleExportCsv = () => {
    const headers = [
      'ชั้น/ห้อง',
      'เลขที่',
      'เลขประจำตัว',
      'ชื่อ-สกุล',
      'ความด้อยโอกาส',
      'ความพิการ',
      'สุขภาพบิดา',
      'รายได้บิดา',
      'สุขภาพมารดา',
      'รายได้มารดา',
      'สถานภาพพ่อแม่',
      'ผู้ปกครองเกี่ยวข้องเป็น',
      'สถานะที่อยู่อาศัย',
      'ความปลอดภัยที่อยู่',
      'พักอาศัยอยู่กับ',
      'วิธีการเดินทาง',
      'ระยะทาง',
      'แหล่งไฟฟ้าหลัก',
      'แหล่งน้ำดื่ม',
      'ความเสี่ยงภัยพิบัติ',
      'ความคืบหน้า (%)',
      'สถานะ',
    ];
    const rows = filtered.map((s) => {
      const prog = calculateCompletionProgress(s);
      const disp = getHomevisitDisplayStatus(s, prog);
      return [
        getClassRoomLabel(s.class_now, s.room),
        s.student_number,
        s.student_id,
        `${s.prename}${s.name} ${s.surname}`,
        s.disadvantage_types.join(', '),
        s.disability_types.join(', '),
        s.father_health,
        s.father_income,
        s.mother_health,
        s.mother_income,
        s.parents_marital_status,
        s.guardian_relation === 'อื่น ๆ' && s.guardian_relation_other
          ? `${s.guardian_relation} (${s.guardian_relation_other})`
          : s.guardian_relation,
        s.housing_status,
        s.home_safety,
        s.living_with,
        s.commute_method,
        s.commute_distance,
        s.electricity_source,
        s.drinking_water_sources.join(', '),
        s.disaster_risks.join(', '),
        prog.percent,
        disp.label,
      ]
        .map(csvSafeCell)
        .join(',');
    });
    const csv = [headers.map(csvSafeCell).join(','), ...rows].join('\r\n');
    const bom = new Uint8Array([0xef, 0xbb, 0xbf]);
    const blob = new Blob([bom, csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `homevisit_special_report_${settings.ed_year}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportExcel = () => {
    const escHtml = (v: unknown) => {
      const s = String(v ?? '');
      const guarded = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return guarded
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    };
    const headers = [
      'ชั้น/ห้อง', 'เลขที่', 'เลขประจำตัว', 'ชื่อ-สกุล', 'ความด้อยโอกาส', 'ความพิการ',
      'สุขภาพบิดา', 'รายได้บิดา', 'สุขภาพมารดา', 'รายได้มารดา', 'สถานภาพพ่อแม่',
      'ผู้ปกครองเกี่ยวข้องเป็น', 'สถานะที่อยู่อาศัย', 'ความปลอดภัยที่อยู่',
      'พักอาศัยอยู่กับ', 'วิธีการเดินทาง', 'ระยะทาง', 'แหล่งไฟฟ้าหลัก',
      'แหล่งน้ำดื่ม', 'ความเสี่ยงภัยพิบัติ', 'ความคืบหน้า (%)', 'สถานะ',
    ];
    const headHtml = `<tr>${headers.map((h) => `<th style="background:#f1f5f9;font-weight:bold;">${escHtml(h)}</th>`).join('')}</tr>`;
    const bodyHtml = filtered
      .map((s) => {
        const prog = calculateCompletionProgress(s);
        const disp = getHomevisitDisplayStatus(s, prog);
        const cells = [
          getClassRoomLabel(s.class_now, s.room),
          s.student_number,
          s.student_id,
          `${s.prename}${s.name} ${s.surname}`,
          s.disadvantage_types.join(', '),
          s.disability_types.join(', '),
          s.father_health,
          s.father_income,
          s.mother_health,
          s.mother_income,
          s.parents_marital_status,
          s.guardian_relation === 'อื่น ๆ' && s.guardian_relation_other
            ? `${s.guardian_relation} (${s.guardian_relation_other})`
            : s.guardian_relation,
          s.housing_status,
          s.home_safety,
          s.living_with,
          s.commute_method,
          s.commute_distance,
          s.electricity_source,
          s.drinking_water_sources.join(', '),
          s.disaster_risks.join(', '),
          prog.percent,
          disp.label,
        ];
        return `<tr>${cells.map((c) => `<td>${escHtml(c)}</td>`).join('')}</tr>`;
      })
      .join('');
    const html = `<html><head><meta http-equiv="Content-Type" content="text/html; charset=UTF-8"></head><body><table border="1" style="border-collapse:collapse;font-family:Sarabun,Tahoma,sans-serif;">${headHtml}${bodyHtml}</table></body></html>`;
    const bom = new Uint8Array([0xef, 0xbb, 0xbf]);
    const blob = new Blob([bom, html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `homevisit_special_report_${settings.ed_year}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const matchPct = students.length > 0 ? ((filtered.length / students.length) * 100).toFixed(1) : '0.0';

  const selectClass =
    'w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-[#0F172A]';
  const labelClass = 'block text-xs font-medium text-slate-700 mb-1';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight">
            รายงานเงื่อนไขพิเศษ
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {settings.school_name} · ภาคเรียนที่ {settings.semester} ปีการศึกษา {settings.ed_year} — กรองนักเรียนทั้งโรงเรียนตามเงื่อนไขความด้อยโอกาส ครอบครัว รายได้ ที่อยู่อาศัย การเดินทาง และภัยพิบัติ
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#15803D] bg-white border border-emerald-300 rounded-md hover:bg-emerald-50 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            ส่งออก Excel (.xls)
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            ส่งออก CSV
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() =>
              onPrintBatch(filtered, `รายงานเยี่ยมบ้านตามเงื่อนไขพิเศษ (${filtered.length} คน)`)
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#1E3A5F] rounded-md hover:bg-[#162C49] cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" />
            พิมพ์ PDF รายการที่กรอง
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 bg-white border border-slate-200 rounded-lg divide-x divide-slate-200">
        <div className="p-4">
          <div className="text-xs text-slate-500">นักเรียนทั้งโรงเรียน</div>
          <div className="text-2xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
            {students.length} <span className="text-xs font-normal text-slate-500">คน</span>
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">ตรงตามเงื่อนไขที่กรอง</div>
          <div className="text-2xl font-semibold text-[#1E3A5F] tabular-nums mt-0.5">
            {filtered.length} <span className="text-xs font-normal text-slate-500">คน</span>
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">คิดเป็นร้อยละ</div>
          <div className="text-2xl font-semibold text-[#15803D] tabular-nums mt-0.5">
            {matchPct}%
          </div>
        </div>
      </div>

      {/* Filter Panel — All 16 Special Conditions + Search/Class/Room */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <SlidersHorizontal className="w-4 h-4 text-[#1E3A5F]" />
            <span>ตัวกรองเงื่อนไขพิเศษ ({activeFilterCount} เงื่อนไขที่ใช้งาน)</span>
          </div>
          <button
            type="button"
            onClick={() => setF(EMPTY_FILTERS)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            ล้างเงื่อนไขทั้งหมด
          </button>
        </div>

        {/* Basic Search & Class/Room */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <label className={labelClass}>ค้นหารายบุคคล (เลขประจำตัว / ชื่อ-สกุล / เลข 13 หลัก)</label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={f.q}
                onChange={(e) => setField('q', e.target.value)}
                placeholder="พิมพ์คำค้น..."
                className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>ระดับชั้น</label>
            <select
              value={f.classNow}
              onChange={(e) => {
                setField('classNow', e.target.value);
                setField('room', '');
              }}
              className={selectClass}
            >
              <option value="">ทุกระดับชั้น</option>
              {CLASS_OPTIONS.map((c) => (
                <option key={c.value} value={String(c.value)}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>ห้องเรียน</label>
            <select value={f.room} onChange={(e) => setField('room', e.target.value)} className={selectClass}>
              <option value="">ทุกห้อง</option>
              {availableRooms.map((r) => (
                <option key={r} value={String(r)}>ห้อง {r}</option>
              ))}
            </select>
          </div>
        </div>

        {/* 16 Special Condition Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {/* 1. Disadvantage */}
          <div>
            <label className={labelClass}>1. ประเภทความด้อยโอกาส</label>
            <select value={f.disadvantage} onChange={(e) => setField('disadvantage', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {DISADVANTAGE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 2. Disability */}
          <div>
            <label className={labelClass}>2. ประเภทความพิการ</label>
            <select value={f.disability} onChange={(e) => setField('disability', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {DISABILITY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 3. Father Health */}
          <div>
            <label className={labelClass}>3. ข้อมูลบิดา (สุขภาพ)</label>
            <select value={f.fatherHealth} onChange={(e) => setField('fatherHealth', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {PARENT_HEALTH_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 4. Mother Health */}
          <div>
            <label className={labelClass}>4. ข้อมูลมารดา (สุขภาพ)</label>
            <select value={f.motherHealth} onChange={(e) => setField('motherHealth', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {PARENT_HEALTH_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 5. Parents Marital Status */}
          <div>
            <label className={labelClass}>5. สถานภาพของพ่อแม่</label>
            <select value={f.parentsMarital} onChange={(e) => setField('parentsMarital', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {PARENTS_MARITAL_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 6. Guardian Relation */}
          <div>
            <label className={labelClass}>6. ข้อมูลผู้ปกครอง (เกี่ยวข้องเป็น)</label>
            <select value={f.guardianRelation} onChange={(e) => setField('guardianRelation', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {GUARDIAN_RELATION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 7. Father Income */}
          <div>
            <label className={labelClass}>7. รายได้ต่อเดือน (บิดา)</label>
            <div className="flex gap-1.5">
              <select
                value={f.fatherIncomeOp}
                onChange={(e) => setField('fatherIncomeOp', e.target.value as IncomeOp)}
                className="rounded-md border border-slate-300 bg-white px-2 py-2 text-xs text-[#0F172A] shrink-0"
              >
                <option value="gt">มากกว่า</option>
                <option value="lt">น้อยกว่า</option>
              </select>
              <input
                type="number"
                min="0"
                step="any"
                value={f.fatherIncomeVal}
                onChange={(e) => setField('fatherIncomeVal', e.target.value)}
                placeholder="บาท/เดือน"
                className="w-full min-w-0 rounded-md border border-slate-300 px-2.5 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          {/* 8. Mother Income */}
          <div>
            <label className={labelClass}>8. รายได้ต่อเดือน (มารดา)</label>
            <div className="flex gap-1.5">
              <select
                value={f.motherIncomeOp}
                onChange={(e) => setField('motherIncomeOp', e.target.value as IncomeOp)}
                className="rounded-md border border-slate-300 bg-white px-2 py-2 text-xs text-[#0F172A] shrink-0"
              >
                <option value="gt">มากกว่า</option>
                <option value="lt">น้อยกว่า</option>
              </select>
              <input
                type="number"
                min="0"
                step="any"
                value={f.motherIncomeVal}
                onChange={(e) => setField('motherIncomeVal', e.target.value)}
                placeholder="บาท/เดือน"
                className="w-full min-w-0 rounded-md border border-slate-300 px-2.5 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          {/* 9. Housing Status */}
          <div>
            <label className={labelClass}>9. สถานะที่อยู่อาศัย (สถานะ)</label>
            <select value={f.housingStatus} onChange={(e) => setField('housingStatus', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {HOUSING_STATUS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 10. Home Safety */}
          <div>
            <label className={labelClass}>10. ความปลอดภัยของที่อยู่อาศัย</label>
            <select value={f.homeSafety} onChange={(e) => setField('homeSafety', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {HOME_SAFETY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 11. Living With */}
          <div>
            <label className={labelClass}>11. นักเรียนพักอาศัยอยู่กับ</label>
            <select value={f.livingWith} onChange={(e) => setField('livingWith', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {LIVING_WITH_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 12. Commute Method */}
          <div>
            <label className={labelClass}>12. วิธีการเดินทางมาโรงเรียน</label>
            <select value={f.commuteMethod} onChange={(e) => setField('commuteMethod', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {COMMUTE_METHOD_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 13. Commute Distance */}
          <div>
            <label className={labelClass}>13. ระยะทางจากบ้านถึงโรงเรียน</label>
            <select value={f.commuteDistance} onChange={(e) => setField('commuteDistance', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {COMMUTE_DISTANCE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 14. Electricity Source */}
          <div>
            <label className={labelClass}>14. แหล่งไฟฟ้าหลัก</label>
            <select value={f.electricitySource} onChange={(e) => setField('electricitySource', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {ELECTRICITY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 15. Drinking Water */}
          <div>
            <label className={labelClass}>15. แหล่งน้ำดื่ม</label>
            <select value={f.drinkingWater} onChange={(e) => setField('drinkingWater', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {DRINKING_WATER_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {/* 16. Disaster Risk */}
          <div>
            <label className={labelClass}>16. ความปลอดภัยด้านภัยพิบัติ</label>
            <select value={f.disasterRisk} onChange={(e) => setField('disasterRisk', e.target.value)} className={selectClass}>
              <option value="">ทั้งหมด</option>
              {DISASTER_RISK_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[980px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-3 text-left whitespace-nowrap">ชั้น/ห้อง</th>
                <th className="py-2.5 px-3 text-left whitespace-nowrap">รหัส</th>
                <th className="py-2.5 px-3 text-left whitespace-nowrap">ชื่อ - นามสกุล</th>
                <th className="py-2.5 px-3 text-left">ความด้อยโอกาส / พิการ</th>
                <th className="py-2.5 px-3 text-left">ครอบครัว / รายได้บิดา-มารดา</th>
                <th className="py-2.5 px-3 text-left">ที่อยู่ / ความปลอดภัย / อาศัยอยู่กับ</th>
                <th className="py-2.5 px-3 text-left">การเดินทาง / สาธารณูปโภค</th>
                <th className="py-2.5 px-3 text-left whitespace-nowrap">สถานะ</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-slate-500">
                    ไม่พบข้อมูลนักเรียนที่ตรงตามเงื่อนไขพิเศษที่เลือก
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const prog = calculateCompletionProgress(s);
                  const disp = getHomevisitDisplayStatus(s, prog);
                  const canEditRow = canEditStudent(s);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/80 align-top">
                      <td className="py-2.5 px-3 whitespace-nowrap tabular-nums">
                        <div className="font-semibold text-[#0F172A]">{getClassRoomLabel(s.class_now, s.room)}</div>
                        <div className="text-[11px] text-slate-500">เลขที่ {s.student_number}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-xs whitespace-nowrap text-slate-700">{s.student_id}</td>
                      <td className="py-2.5 px-3 whitespace-nowrap font-medium text-[#0F172A]">
                        {s.prename}{s.name} {s.surname}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-700 max-w-[180px]">
                        <div><span className="text-slate-500">ด้อยโอกาส:</span> {s.disadvantage_types.join(', ') || '-'}</div>
                        <div className="mt-0.5"><span className="text-slate-500">พิการ:</span> {s.disability_types.join(', ') || '-'}</div>
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-700 max-w-[210px]">
                        <div><span className="text-slate-500">พ่อแม่:</span> {s.parents_marital_status || '-'} · <span className="text-slate-500">ผู้ปกครอง:</span> {s.guardian_relation || '-'}</div>
                        <div className="mt-0.5"><span className="text-slate-500">บิดา:</span> {s.father_health || '-'} ({formatCurrency(s.father_income)})</div>
                        <div className="mt-0.5"><span className="text-slate-500">มารดา:</span> {s.mother_health || '-'} ({formatCurrency(s.mother_income)})</div>
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-700 max-w-[200px]">
                        <div><span className="text-slate-500">บ้าน:</span> {s.housing_status || '-'}</div>
                        <div className="mt-0.5"><span className="text-slate-500">ปลอดภัย:</span> {s.home_safety || '-'}</div>
                        <div className="mt-0.5"><span className="text-slate-500">อยู่กับ:</span> {s.living_with || '-'}</div>
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-700 max-w-[200px]">
                        <div>{s.commute_method || '-'} ({s.commute_distance || '-'})</div>
                        <div className="mt-0.5"><span className="text-slate-500">ไฟ:</span> {s.electricity_source || '-'} · <span className="text-slate-500">น้ำ:</span> {s.drinking_water_sources.join(', ') || '-'}</div>
                        <div className="mt-0.5"><span className="text-slate-500">ภัยพิบัติ:</span> {s.disaster_risks.join(', ') || '-'}</div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap text-xs">
                        <div className={`font-semibold ${disp.colorClass}`}>{disp.label}</div>
                        <div className={`font-semibold tabular-nums mt-0.5 ${prog.textColor}`}>{prog.percent}%</div>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenStudent(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                          >
                            {canEditRow ? <Pencil className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            {canEditRow ? 'แก้ไข/ดู' : 'ดู'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onPrintSingle(s)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-[#1E3A5F] rounded hover:bg-[#162C49] cursor-pointer"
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
  );
};
