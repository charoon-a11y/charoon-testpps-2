import React, { useState } from 'react';
import { X } from 'lucide-react';
import { CLASS_OPTIONS, PRENAME_STUDENT_OPTIONS } from '../data/options';
import { StudentHomevisit } from '../types/homevisit';
import { createEmptyStudent } from '../utils/formatters';

interface AddStudentModalProps {
  nextId: number;
  semester: string;
  edYear: string;
  onAdd: (student: StudentHomevisit) => void;
  onClose: () => void;
}

export const AddStudentModal: React.FC<AddStudentModalProps> = ({
  nextId,
  semester,
  edYear,
  onAdd,
  onClose,
}) => {
  const [studentId, setStudentId] = useState('');
  const [studentNumber, setStudentNumber] = useState('1');
  const [personId, setPersonId] = useState('');
  const [prename, setPrename] = useState('เด็กชาย');
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [sex, setSex] = useState<1 | 2>(1);
  const [classNow, setClassNow] = useState(10);
  const [room, setRoom] = useState(1);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim() || !name.trim() || !surname.trim()) {
      setError('กรุณากรอกเลขประจำตัวนักเรียน ชื่อ และนามสกุล');
      return;
    }
    const newStudent = createEmptyStudent(nextId, {
      student_id: studentId.trim(),
      student_number: studentNumber.trim() || '1',
      person_id: personId.replace(/\D/g, ''),
      prename,
      name: name.trim(),
      surname: surname.trim(),
      sex,
      class_now: classNow,
      room,
      semester,
      ed_year: edYear,
    });
    onAdd(newStudent);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="bg-white border border-slate-200 rounded-lg w-full max-w-lg overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <h2 className="text-base font-semibold text-[#0F172A]">เพิ่มรายชื่อนักเรียนใหม่</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-md flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                เลขประจำตัวนักเรียน *
              </label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="เช่น 45199"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">เลขที่</label>
              <input
                type="number"
                min={1}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums"
                value={studentNumber}
                onChange={(e) => setStudentNumber(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              เลขประจำตัวประชาชน (13 หลัก)
            </label>
            <input
              maxLength={13}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              value={personId}
              onChange={(e) => setPersonId(e.target.value.replace(/\D/g, ''))}
              placeholder="กรอกตัวเลข 13 หลัก"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">คำนำหน้า</label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                value={prename}
                onChange={(e) => setPrename(e.target.value)}
              >
                {PRENAME_STUDENT_OPTIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">ชื่อ *</label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">นามสกุล *</label>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">เพศ</label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                value={sex}
                onChange={(e) => setSex(Number(e.target.value) as 1 | 2)}
              >
                <option value={1}>ชาย</option>
                <option value={2}>หญิง</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">ระดับชั้น</label>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                value={classNow}
                onChange={(e) => setClassNow(Number(e.target.value))}
              >
                {CLASS_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">ห้อง</label>
              <input
                type="number"
                min={1}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm tabular-nums"
                value={room}
                onChange={(e) => setRoom(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md cursor-pointer"
            >
              เพิ่มนักเรียน
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
