import { HomevisitSettings, StudentHomevisit } from '../types/homevisit';
import {
  calculateCompletionProgress,
  getClassRoomLabel,
  getHomevisitDisplayStatus,
  getSexLabel,
} from './formatters';

function csvSafeCell(val: unknown): string {
  const s = String(val ?? '');
  const guarded = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${guarded.replace(/"/g, '""')}"`;
}

function joinList(arr?: string[] | null): string {
  return Array.isArray(arr) ? arr.join(', ') : '';
}

export function exportAllStudentsCsv(
  students: StudentHomevisit[],
  settings: HomevisitSettings
): void {
  const sorted = [...students].sort((a, b) => {
    if (a.class_now !== b.class_now) return a.class_now - b.class_now;
    if (a.room !== b.room) return a.room - b.room;
    return Number(a.student_number) - Number(b.student_number);
  });

  const headers = [
    'id', 'ชั้น/ห้อง', 'class_now', 'room', 'เลขที่', 'เลขประจำตัวนักเรียน', 'เลขประชาชน 13 หลัก', 'เลขที่ราชการออกให้',
    'ภาคเรียน', 'ปีการศึกษา', 'คำนำหน้า', 'ชื่อ', 'นามสกุล', 'ชื่อเล่น',
    'คำนำหน้า(EN)', 'ชื่อ(EN)', 'นามสกุล(EN)', 'เพศ', 'วันเกิด', 'สัญชาติ', 'เชื้อชาติ', 'ศาสนา', 'เบอร์โทรนักเรียน',
    'จบการศึกษาระดับ', 'GPA', 'จากโรงเรียน', 'สังกัดโรงเรียนเดิม', 'ตำบล รร.เดิม', 'อำเภอ รร.เดิม', 'จังหวัด รร.เดิม', 'โทร รร.เดิม',
    'น้ำหนัก(กก.)', 'ส่วนสูง(ซม.)', 'หมู่เลือด', 'โรคประจำตัว', 'รายละเอียดโรคประจำตัว',
    'ทะเบียนบ้าน เลขที่', 'ทะเบียนบ้าน หมู่บ้าน', 'ทะเบียนบ้าน หมู่', 'ทะเบียนบ้าน ตำบล', 'ทะเบียนบ้าน อำเภอ', 'ทะเบียนบ้าน จังหวัด', 'ทะเบียนบ้าน ไปรษณีย์',
    'ปัจจุบัน เลขที่', 'ปัจจุบัน หมู่บ้าน', 'ปัจจุบัน หมู่', 'ปัจจุบัน ตำบล', 'ปัจจุบัน อำเภอ', 'ปัจจุบัน จังหวัด', 'ปัจจุบัน ไปรษณีย์',
    'ประเภทความด้อยโอกาส', 'ประเภทความพิการ',
    'สถานะบิดา', 'เลขประชาชนบิดา', 'โทรบิดา', 'คำนำหน้าบิดา', 'ชื่อบิดา', 'นามสกุลบิดา', 'อายุบิดา', 'อาชีพบิดา', 'รายได้บิดา/เดือน', 'สุขภาพบิดา',
    'สถานะมารดา', 'เลขประชาชนมารดา', 'โทรมารดา', 'คำนำหน้ามารดา', 'ชื่อมารดา', 'นามสกุลมารดา', 'อายุมารดา', 'อาชีพมารดา', 'รายได้มารดา/เดือน', 'สุขภาพมารดา',
    'สถานภาพพ่อแม่', 'สถานภาพพ่อแม่(อื่น ๆ)',
    'ผู้ปกครองเกี่ยวข้องเป็น', 'ผู้ปกครองเกี่ยวข้อง(อื่น ๆ)', 'เลขประชาชนผู้ปกครอง', 'โทรผู้ปกครอง',
    'คำนำหน้าผู้ปกครอง', 'ชื่อผู้ปกครอง', 'นามสกุลผู้ปกครอง', 'อายุผู้ปกครอง', 'อาชีพผู้ปกครอง', 'รายได้ผู้ปกครอง/เดือน', 'การศึกษาผู้ปกครอง',
    'โรคประจำตัวผู้ปกครอง', 'รายละเอียดโรคผู้ปกครอง',
    'ผู้ปกครอง เลขที่', 'ผู้ปกครอง หมู่บ้าน', 'ผู้ปกครอง หมู่', 'ผู้ปกครอง ตำบล', 'ผู้ปกครอง อำเภอ', 'ผู้ปกครอง จังหวัด', 'ผู้ปกครอง ไปรษณีย์',
    'ข้อมูลพี่น้อง', 'เป็นบุตรคนที่', 'จำนวนพี่น้องพ่อแม่เดียวกัน', 'พี่ชาย/น้องชาย', 'พี่สาว/น้องสาว', 'พี่ต่างบิดา-มารดา', 'น้องต่างบิดา-มารดา', 'พี่น้องกำลังศึกษา',
    'สนิทสนมกับใครมากที่สุด', 'สนิทสนม(อื่น ๆ)', 'เวลาทุกข์ใจปรึกษา', 'ปรึกษาญาติ', 'ปรึกษา Hotline', 'ปรึกษา(อื่น ๆ)',
    'มีรูปถ่ายนักเรียน', 'มีรูปภายนอกบ้าน', 'มีรูปภายในบ้าน',
    'สถานะที่อยู่อาศัย', 'ค่าเช่า/เดือน', 'สถานะที่อยู่อาศัย(อื่น ๆ)', 'ลักษณะกายภาพบ้าน', 'ลักษณะบ้าน(อื่น ๆ)',
    'ภาระพึ่งพิงครัวเรือน', 'ความปลอดภัยที่อยู่อาศัย', 'ความเสี่ยงที่อยู่', 'ความปลอดภัยที่อยู่(อื่น ๆ)',
    'พักอาศัยอยู่กับ', 'ผู้ปกครองที่อยู่ด้วยเกี่ยวข้องเป็น', 'พักอยู่คนเดียวระบุ', 'พักอาศัยอยู่กับ(อื่น ๆ)',
    'วิธีการเดินทาง', 'การเดินทาง(อื่น ๆ)', 'ระยะทาง', 'ระยะเวลา', 'สภาพแวดล้อมระหว่างเดินทาง', 'ความเสี่ยงระหว่างเดินทาง',
    'แหล่งไฟฟ้าหลัก', 'แหล่งไฟฟ้าย่อย', 'แหล่งน้ำดื่ม', 'ความเสี่ยงภัยพิบัติ',
    'เพื่อนสนิทใน รร. คำนำหน้า', 'ชื่อ', 'นามสกุล', 'ชื่อเล่น', 'ชั้น', 'ห้อง', 'โทร',
    'เพื่อนสนิทนอก รร. คำนำหน้า', 'ชื่อ', 'นามสกุล', 'ชื่อเล่น', 'โทร',
    'ครูที่ปรึกษา คำนำหน้า', 'ชื่อ', 'นามสกุล', 'ตำแหน่ง', 'โทร',
    'สภาพที่น่าเป็นห่วงและความต้องการจำเป็น', 'ข้อสรุปจากการเยี่ยมบ้าน', 'แจ้งวัตถุประสงค์แล้ว',
    'ความคืบหน้า(%)', 'จำนวนรูป(เต็ม3)', 'สถานะการเยี่ยมบ้าน', 'วันเวลาบันทึกนักเรียน', 'วันเวลาบันทึกครู', 'ครูผู้บันทึก(เลข13หลัก)',
  ];

  const rows = sorted.map((s) => {
    const prog = calculateCompletionProgress(s);
    const disp = getHomevisitDisplayStatus(s, prog);
    return [
      s.id, getClassRoomLabel(s.class_now, s.room), s.class_now, s.room, s.student_number, s.student_id, s.person_id, s.official_id_number,
      s.semester || settings.semester, s.ed_year || settings.ed_year, s.prename, s.name, s.surname, s.nickname,
      s.prename_en, s.name_en, s.surname_en, getSexLabel(s.sex), s.birth_date, s.nationality, s.ethnicity, s.religion, s.student_phone,
      s.prev_edu_level, s.prev_gpa, s.prev_school_name, s.prev_school_affiliation, s.prev_school_subdistrict, s.prev_school_district, s.prev_school_province, s.prev_school_phone,
      s.weight_kg, s.height_cm, s.blood_group, s.has_chronic_disease, s.chronic_disease_detail,
      s.reg_addr_no, s.reg_addr_village, s.reg_addr_moo, s.reg_addr_subdistrict, s.reg_addr_district, s.reg_addr_province, s.reg_addr_zipcode,
      s.cur_addr_no, s.cur_addr_village, s.cur_addr_moo, s.cur_addr_subdistrict, s.cur_addr_district, s.cur_addr_province, s.cur_addr_zipcode,
      joinList(s.disadvantage_types), joinList(s.disability_types),
      s.father_status, s.father_person_id, s.father_phone, s.father_prename, s.father_name, s.father_surname, s.father_age, s.father_occupation, s.father_income, s.father_health,
      s.mother_status, s.mother_person_id, s.mother_phone, s.mother_prename, s.mother_name, s.mother_surname, s.mother_age, s.mother_occupation, s.mother_income, s.mother_health,
      s.parents_marital_status, s.parents_marital_other,
      s.guardian_relation, s.guardian_relation_other, s.guardian_person_id, s.guardian_phone,
      s.guardian_prename, s.guardian_name, s.guardian_surname, s.guardian_age, s.guardian_occupation, s.guardian_income, s.guardian_education,
      s.guardian_has_disease, s.guardian_disease_detail,
      s.guardian_addr_no, s.guardian_addr_village, s.guardian_addr_moo, s.guardian_addr_subdistrict, s.guardian_addr_district, s.guardian_addr_province, s.guardian_addr_zipcode,
      s.sibling_type, s.birth_order, s.total_siblings_same_parents, s.brother_count, s.sister_count, s.half_older_sibling_count, s.half_younger_sibling_count, s.studying_sibling_count,
      joinList(s.closest_family_members), s.closest_family_other, joinList(s.consult_targets), s.consult_relative_detail, s.consult_hotline_detail, s.consult_other,
      s.pic ? 'มี' : 'ไม่มี', s.house_photo_ext ? 'มี' : 'ไม่มี', s.house_photo_int ? 'มี' : 'ไม่มี',
      s.housing_status, s.housing_rent_amount, s.housing_status_other, s.house_type, s.house_type_other,
      joinList(s.household_dependents), s.home_safety, joinList(s.home_safety_risks), s.home_safety_other,
      s.living_with, s.living_with_guardian_rel, s.living_with_alone_detail, s.living_with_other,
      s.commute_method, s.commute_method_other, s.commute_distance, s.commute_duration, s.commute_safety, s.commute_safety_risk,
      s.electricity_source, joinList(s.electricity_subtypes), joinList(s.drinking_water_sources), joinList(s.disaster_risks),
      s.friend_in_prename, s.friend_in_name, s.friend_in_surname, s.friend_in_nickname, s.friend_in_class, s.friend_in_room, s.friend_in_phone,
      s.friend_out_prename, s.friend_out_name, s.friend_out_surname, s.friend_out_nickname, s.friend_out_phone,
      s.advisor_prename, s.advisor_name, s.advisor_surname, s.advisor_position, s.advisor_phone,
      s.teacher_concern_notes, s.teacher_summary_notes, s.advisor_consent_notified ? 'ใช่' : 'ไม่ใช่',
      prog.percent, `${prog.photoCount}/3`, disp.label, s.student_saved_at, s.teacher_saved_at, s.teacher_saved_by,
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
  a.download = `homevisit_all_students_${settings.ed_year}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
