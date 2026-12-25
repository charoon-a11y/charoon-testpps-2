import { StudentHomevisit } from '../types/homevisit';

export function getClassLabel(classNow: number): string {
  const num = Number(classNow);
  if (num >= 10 && num <= 15) {
    return `ม.${num - 9}`;
  }
  return `ชั้น ${num}`;
}

export function getClassRoomLabel(classNow: number, room: number): string {
  return `${getClassLabel(classNow)}/${room}`;
}

export function getSexLabel(sex: number): string {
  return sex === 1 ? 'ชาย' : sex === 2 ? 'หญิง' : '-';
}

export function calculateAge(birthDateStr: string): { years: number; months: number; text: string } {
  if (!birthDateStr) return { years: 0, months: 0, text: '-' };
  const dob = new Date(birthDateStr);
  if (Number.isNaN(dob.getTime())) return { years: 0, months: 0, text: '-' };
  const now = new Date();
  let years = now.getFullYear() - dob.getFullYear();
  let months = now.getMonth() - dob.getMonth();
  if (now.getDate() < dob.getDate()) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) return { years: 0, months: 0, text: '-' };
  return { years, months, text: `${years} ปี ${months} เดือน` };
}

export function calculateBodyShape(weightKg: string, heightCm: string): { bmi: string; label: string } {
  const w = parseFloat(weightKg);
  const h = parseFloat(heightCm) / 100;
  if (!w || !h || w <= 0 || h <= 0) {
    return { bmi: '-', label: '-' };
  }
  const bmiVal = w / (h * h);
  const bmi = bmiVal.toFixed(1);
  if (bmiVal < 18.5) return { bmi, label: 'ผอม / น้ำหนักน้อย' };
  if (bmiVal < 23.0) return { bmi, label: 'สมส่วน / ปกติ' };
  if (bmiVal < 25.0) return { bmi, label: 'ท้วม / น้ำหนักเกิน' };
  if (bmiVal < 30.0) return { bmi, label: 'อ้วนระดับ 1' };
  return { bmi, label: 'อ้วนระดับ 2' };
}

export function formatThaiDate(dateStr?: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const thaiMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ];
  return `${d.getDate()} ${thaiMonths[d.getMonth()]} ${d.getFullYear() + 543}`;
}

export function formatThaiDateTime(dateStr?: string): string {
  if (!dateStr) return 'ยังไม่เคยบันทึก';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const time = d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${formatThaiDate(dateStr)} ${time} น.`;
}

export function formatNationalId(id?: string): string {
  if (!id) return '-';
  const digits = id.replace(/\D/g, '');
  if (digits.length !== 13) return id;
  return `${digits[0]}-${digits.slice(1, 5)}-${digits.slice(5, 10)}-${digits.slice(10, 12)}-${digits[12]}`;
}

export function formatAddress(
  no: string,
  village: string,
  moo: string,
  subdistrict: string,
  district: string,
  province: string,
  zipcode: string
): string {
  const parts: string[] = [];
  if (no) parts.push(`เลขที่ ${no}`);
  if (village && village !== '-') parts.push(`หมู่บ้าน/อาคาร ${village}`);
  if (moo && moo !== '-') parts.push(`หมู่ ${moo}`);
  if (subdistrict) parts.push(`ต.${subdistrict}`);
  if (district) parts.push(`อ.${district}`);
  if (province) parts.push(`จ.${province}`);
  if (zipcode) parts.push(zipcode);
  return parts.length > 0 ? parts.join(' ') : '-';
}

export type DerivedHomevisitStatusKey = 'visited' | 'in_progress' | 'incomplete';

export function getHomevisitStatusText(status: StudentHomevisit['homevisit_status']): {
  label: string;
  colorClass: string;
} {
  switch (status) {
    case 'visited':
      return { label: 'ครูเยี่ยมบ้านแล้ว', colorClass: 'text-[#15803D]' };
    case 'student_done':
      return { label: 'กำลังดำเนินการ', colorClass: 'text-[#B45309]' };
    default:
      return { label: 'ยังไม่กรอก', colorClass: 'text-[#64748B]' };
  }
}

export function getHomevisitDisplayStatus(
  s: StudentHomevisit,
  precomputedProg?: ReturnType<typeof calculateCompletionProgress>
): {
  key: DerivedHomevisitStatusKey;
  label: string;
  colorClass: string;
} {
  const prog = precomputedProg ?? calculateCompletionProgress(s);
  if (s.homevisit_status === 'visited' && prog.isGreen) {
    return { key: 'visited', label: 'ครูเยี่ยมบ้านแล้ว', colorClass: 'text-[#15803D]' };
  }
  if (prog.percent < 10) {
    return { key: 'incomplete', label: 'ยังไม่กรอก', colorClass: 'text-[#64748B]' };
  }
  return { key: 'in_progress', label: 'กำลังดำเนินการ', colorClass: 'text-[#B45309]' };
}

export function formatCurrency(value?: string): string {
  if (!value) return '-';
  const num = Number(String(value).replace(/,/g, ''));
  if (Number.isNaN(num)) return value;
  return `${num.toLocaleString('th-TH')} บาท`;
}

export function calculateCompletionProgress(s: StudentHomevisit): {
  done: number;
  total: number;
  percent: number;
  photoCount: number;
  hasAllPhotos: boolean;
  isGreen: boolean;
  statusNote: string;
  textColor: string;
  barColor: string;
} {
  const has = (v?: string | null) => Boolean(v && String(v).trim() !== '');
  const hasArr = (v?: string[] | null) => Array.isArray(v) && v.length > 0;

  const photoCount = [s.pic, s.house_photo_ext, s.house_photo_int].filter(has).length;
  const hasAllPhotos = photoCount === 3;

  const checks: boolean[] = [
    has(s.birth_date),
    has(s.nickname) || has(s.student_phone),
    has(s.prev_school_name),
    has(s.weight_kg) && has(s.height_cm),
    has(s.blood_group),
    has(s.has_chronic_disease),
    has(s.cur_addr_no) && has(s.cur_addr_subdistrict) && has(s.cur_addr_province),
    hasArr(s.disadvantage_types),
    hasArr(s.disability_types),
    has(s.father_name) || (has(s.father_status) && s.father_status !== 'มีข้อมูลปกติ'),
    has(s.mother_name) || (has(s.mother_status) && s.mother_status !== 'มีข้อมูลปกติ'),
    has(s.parents_marital_status),
    has(s.guardian_name) && has(s.guardian_phone),
    has(s.sibling_type),
    hasArr(s.closest_family_members),
    hasArr(s.consult_targets),
    has(s.house_photo_ext),
    has(s.housing_status) && has(s.house_type),
    hasArr(s.household_dependents),
    has(s.home_safety) && has(s.living_with),
    has(s.commute_method) && has(s.commute_distance) && has(s.commute_duration) && has(s.commute_safety),
    has(s.electricity_source) && hasArr(s.drinking_water_sources) && hasArr(s.disaster_risks),
    has(s.friend_in_name) || has(s.friend_out_name),
    has(s.advisor_prename) && has(s.advisor_name) && has(s.advisor_surname) && has(s.advisor_position) && has(s.advisor_phone),
    has(s.teacher_concern_notes) && has(s.teacher_summary_notes) && Boolean(s.advisor_consent_notified),
  ];

  const total = checks.length;
  const done = checks.filter(Boolean).length;
  const percent = Math.round((done / total) * 100);
  const isGreen = percent > 92 && hasAllPhotos;

  let textColor = 'text-[#DC2626]';
  let barColor = 'bg-[#EF4444]';
  let statusNote = '';

  if (percent < 50) {
    textColor = 'text-[#DC2626]';
    barColor = 'bg-[#EF4444]';
  } else if (percent < 75) {
    textColor = 'text-[#EA580C]';
    barColor = 'bg-[#F97316]';
  } else if (percent <= 92) {
    textColor = 'text-[#A16207]';
    barColor = 'bg-[#EAB308]';
  } else if (hasAllPhotos) {
    textColor = 'text-[#15803D]';
    barColor = 'bg-[#16A34A]';
    statusNote = 'ครบสมบูรณ์ (รูปครบ 3/3)';
  } else {
    textColor = 'text-[#7E22CE]';
    barColor = 'bg-[#9333EA]';
    statusNote = `ยังไม่แนบรูปครบ (${photoCount}/3)`;
  }

  return { done, total, percent, photoCount, hasAllPhotos, isGreen, statusNote, textColor, barColor };
}

export function getPart5MissingFields(s: StudentHomevisit): string[] {
  const missing: string[] = [];
  if (!String(s.advisor_prename || '').trim()) missing.push('คำนำหน้าครูที่ปรึกษา');
  if (!String(s.advisor_name || '').trim()) missing.push('ชื่อครูที่ปรึกษา');
  if (!String(s.advisor_surname || '').trim()) missing.push('นามสกุลครูที่ปรึกษา');
  if (!String(s.advisor_position || '').trim()) missing.push('ตำแหน่งครูที่ปรึกษา');
  if (!String(s.advisor_phone || '').trim()) missing.push('หมายเลขโทรศัพท์ครูที่ปรึกษา');
  if (!String(s.teacher_concern_notes || '').trim()) missing.push('สภาพที่น่าเป็นห่วงและความต้องการจำเป็น');
  if (!String(s.teacher_summary_notes || '').trim()) missing.push('ข้อสรุปจากการเยี่ยมบ้าน');
  if (!s.advisor_consent_notified) missing.push('เครื่องหมายยืนยันการแจ้งวัตถุประสงค์การขอข้อมูล');
  return missing;
}

export function createEmptyStudent(id: number, overrides: Partial<StudentHomevisit> = {}): StudentHomevisit {
  return {
    id,
    student_id: '',
    student_number: '1',
    prename: 'เด็กชาย',
    name: '',
    surname: '',
    person_id: '',
    sex: 1,
    pic: '',
    class_now: 10,
    room: 1,
    status: 0,
    rec_date: new Date().toISOString().slice(0, 10),
    semester: '1',
    ed_year: '2569',
    prename_en: '',
    name_en: '',
    surname_en: '',
    nickname: '',
    official_id_number: '-',
    birth_date: '',
    nationality: 'ไทย',
    ethnicity: 'ไทย',
    religion: 'พุทธ',
    student_phone: '',
    prev_edu_level: 'ประถมศึกษาปีที่ 6',
    prev_gpa: '',
    prev_school_name: '',
    prev_school_affiliation: 'สพฐ.',
    prev_school_subdistrict: '',
    prev_school_district: '',
    prev_school_province: '',
    prev_school_phone: '',
    weight_kg: '',
    height_cm: '',
    blood_group: 'O',
    has_chronic_disease: 'ไม่มีโรคประจำตัว',
    chronic_disease_detail: '',
    reg_addr_no: '',
    reg_addr_village: '-',
    reg_addr_moo: '-',
    reg_addr_subdistrict: '',
    reg_addr_district: '',
    reg_addr_province: '',
    reg_addr_zipcode: '',
    cur_addr_no: '',
    cur_addr_village: '-',
    cur_addr_moo: '-',
    cur_addr_subdistrict: '',
    cur_addr_district: '',
    cur_addr_province: '',
    cur_addr_zipcode: '',
    disadvantage_types: ['ไม่ด้อยโอกาส'],
    disability_types: ['ไม่พิการ'],
    father_status: 'มีข้อมูลปกติ',
    father_person_id: '',
    father_phone: '',
    father_prename: 'นาย',
    father_name: '',
    father_surname: '',
    father_age: '',
    father_occupation: '',
    father_income: '',
    father_health: 'ปกติ',
    mother_status: 'มีข้อมูลปกติ',
    mother_person_id: '',
    mother_phone: '',
    mother_prename: 'นาง',
    mother_name: '',
    mother_surname: '',
    mother_age: '',
    mother_occupation: '',
    mother_income: '',
    mother_health: 'ปกติ',
    parents_marital_status: 'อยู่ด้วยกัน',
    parents_marital_other: '',
    guardian_relation: 'บิดา',
    guardian_relation_other: '',
    guardian_person_id: '',
    guardian_phone: '',
    guardian_prename: '',
    guardian_name: '',
    guardian_surname: '',
    guardian_age: '',
    guardian_occupation: '',
    guardian_income: '',
    guardian_education: '',
    guardian_has_disease: 'ไม่มีโรคประจำตัว',
    guardian_disease_detail: '',
    guardian_addr_no: '',
    guardian_addr_village: '-',
    guardian_addr_moo: '-',
    guardian_addr_subdistrict: '',
    guardian_addr_district: '',
    guardian_addr_province: '',
    guardian_addr_zipcode: '',
    sibling_type: 'เป็นบุตรคนเดียว',
    birth_order: '1',
    total_siblings_same_parents: '1',
    brother_count: '0',
    sister_count: '0',
    half_older_sibling_count: '0',
    half_younger_sibling_count: '0',
    studying_sibling_count: '0',
    closest_family_members: ['มารดา'],
    closest_family_other: '',
    consult_targets: ['มารดา'],
    consult_relative_detail: '',
    consult_hotline_detail: '',
    consult_other: '',
    house_photo_ext: '',
    house_photo_int: '',
    housing_status: 'บ้านของตนเอง/เจ้าของบ้าน',
    housing_rent_amount: '',
    housing_status_other: '',
    house_type: 'บ้านชั้นเดียว',
    house_type_other: '',
    household_dependents: ['ครัวเรือนไม่มีภาระพึ่งพิง'],
    home_safety: 'ดี/มั่นคง/ปลอดภัย/เป็นสัดส่วน',
    home_safety_risks: [],
    home_safety_other: '',
    living_with: 'บิดาและมารดา',
    living_with_guardian_rel: '',
    living_with_alone_detail: '',
    living_with_other: '',
    commute_method: 'รถโรงเรียน',
    commute_method_other: '',
    commute_distance: '0-5 กิโลเมตร',
    commute_duration: 'น้อยกว่า 30 นาที',
    commute_safety: 'ปลอดภัย',
    commute_safety_risk: '',
    electricity_source: 'มีไฟฟ้า',
    electricity_subtypes: ['ไฟบ้านหรือมิเตอร์'],
    drinking_water_sources: ['น้ำดื่มบรรจุขวด/ตู้หยอดน้ำ'],
    disaster_risks: ['ไม่มีความเสี่ยง'],
    friend_in_prename: '',
    friend_in_name: '',
    friend_in_surname: '',
    friend_in_nickname: '',
    friend_in_class: '',
    friend_in_room: '',
    friend_in_phone: '',
    friend_out_prename: '',
    friend_out_name: '',
    friend_out_surname: '',
    friend_out_nickname: '',
    friend_out_phone: '',
    advisor_prename: '',
    advisor_name: '',
    advisor_surname: '',
    advisor_position: 'ครู',
    advisor_phone: '',
    teacher_concern_notes: '',
    teacher_summary_notes: '',
    advisor_consent_notified: false,
    homevisit_status: 'incomplete',
    student_saved_at: '',
    teacher_saved_at: '',
    teacher_saved_by: '',
    ...overrides,
  };
}
