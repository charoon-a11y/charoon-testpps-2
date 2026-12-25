import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { HomevisitSettings } from '../types/homevisit';
import { formatThaiDateTime } from '../utils/formatters';

interface AdminSettingsPanelProps {
  settings: HomevisitSettings;
  studentCount: number;
  onUpdate: (next: HomevisitSettings) => void;
  onApplyTermToAll: (semester: string, edYear: string) => void;
}

export const AdminSettingsPanel: React.FC<AdminSettingsPanelProps> = ({
  settings,
  studentCount,
  onUpdate,
  onApplyTermToAll,
}) => {
  const [savedFlag, setSavedFlag] = React.useState('');

  const toggle = (key: 'allow_student_edit' | 'allow_teacher_edit') => {
    onUpdate({
      ...settings,
      [key]: !settings[key],
      updated_at: new Date().toISOString(),
    });
    setSavedFlag('อัปเดตสิทธิ์การแก้ไขเรียบร้อยแล้ว');
    setTimeout(() => setSavedFlag(''), 2200);
  };

  const applyTermAll = () => {
    const sem = settings.semester.trim();
    const yr = settings.ed_year.trim();
    if (!sem || !yr) return;
    onApplyTermToAll(sem, yr);
    setSavedFlag(`อัปเดตภาคเรียนที่ ${sem} ปีการศึกษา ${yr} ให้นักเรียนทั้งหมด ${studentCount} คนเรียบร้อยแล้ว`);
    setTimeout(() => setSavedFlag(''), 3000);
  };

  const setField = (key: 'semester' | 'ed_year' | 'school_name' | 'school_affiliation', val: string) => {
    onUpdate({
      ...settings,
      [key]: val,
      updated_at: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight">
          ตั้งค่าระบบและสิทธิ์การแก้ไขข้อมูล
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          ผู้ดูแลระบบ (สถานะ 99) สามารถเปิดหรือปิดการแก้ไขข้อมูลของนักเรียน ครูที่ปรึกษา หรือทั้งสองกลุ่มได้ทันที
        </p>
      </div>

      {savedFlag && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-sm text-emerald-900">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          {savedFlag}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-[#0F172A]">
              อนุญาตให้นักเรียนแก้ไขข้อมูล (สถานะ 6)
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              นักเรียนแก้ไขข้อมูลตนเองและแนบภาพถ่ายได้ (ยกเว้นฟิลด์ที่ระบบล็อกไว้)
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggle('allow_student_edit')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              settings.allow_student_edit
                ? 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
          >
            {settings.allow_student_edit ? 'เปิดใช้งานอยู่' : 'ปิดการแก้ไข'}
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-[#0F172A]">
              อนุญาตให้ครูที่ปรึกษาแก้ไขข้อมูล (สถานะ 4)
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              ครูบันทึกข้อมูลเยี่ยมบ้านและข้อสรุปของนักเรียนในห้องที่ตนเองเป็นที่ปรึกษา
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggle('allow_teacher_edit')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              settings.allow_teacher_edit
                ? 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
            }`}
          >
            {settings.allow_teacher_edit ? 'เปิดใช้งานอยู่' : 'ปิดการแก้ไข'}
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="text-sm font-semibold text-[#0F172A]">
          ข้อมูลหัวแบบฟอร์มและรายงาน PDF (A4)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ภาคเรียนที่</label>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums"
              value={settings.semester}
              onChange={(e) => setField('semester', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ปีการศึกษา</label>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums"
              value={settings.ed_year}
              onChange={(e) => setField('ed_year', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ชื่อโรงเรียน</label>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              value={settings.school_name}
              onChange={(e) => setField('school_name', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">สังกัด</label>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              value={settings.school_affiliation}
              onChange={(e) => setField('school_affiliation', e.target.value)}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-md">
          <div className="text-xs text-slate-600">
            นักเรียนและครูไม่สามารถแก้ไขภาคเรียน/ปีการศึกษาได้เอง — ผู้ดูแลระบบสามารถอัปเดตให้นักเรียนทุกคนพร้อมกันได้ที่นี่
          </div>
          <button
            type="button"
            onClick={applyTermAll}
            className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          >
            อัปเดตให้นักเรียนทั้งหมด ({studentCount} คน)
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdate({
                  ...settings,
                  allow_student_edit: true,
                  allow_teacher_edit: true,
                  updated_at: new Date().toISOString(),
                })
              }
              className="px-3 py-1.5 text-xs font-medium text-[#1E3A5F] border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              เปิดทั้งครูและนักเรียน
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdate({
                  ...settings,
                  allow_student_edit: false,
                  allow_teacher_edit: false,
                  updated_at: new Date().toISOString(),
                })
              }
              className="px-3 py-1.5 text-xs font-medium text-[#DC2626] border border-red-200 rounded-md hover:bg-red-50 cursor-pointer"
            >
              ปิดแก้ไขทั้งคู่
            </button>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            อัปเดตล่าสุด: {formatThaiDateTime(settings.updated_at)}
          </span>
        </div>
      </div>
    </div>
  );
};
