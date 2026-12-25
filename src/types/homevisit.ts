export type UserRole = 99 | 4 | 6;

export interface SessionUser {
  login_status: UserRole;
  login_user_id: string;
  login_prename: string;
  login_name: string;
  login_surname: string;
  school_name: string;
  user_os: string;
  uid_rab: string;
  role_label: string;
  position_name?: string;
  phone?: string;
}

export interface StudentCheckPermission {
  class_now: number; // 10 = ม.1 ... 15 = ม.6
  room_now: number;
  person_id: string;
  student_check_year: number;
}

export interface HomevisitSettings {
  allow_student_edit: boolean;
  allow_teacher_edit: boolean;
  semester: string;
  ed_year: string;
  school_name: string;
  school_affiliation: string;
  updated_at: string;
}

export interface StudentHomevisit {
  // Original student_main fields
  id: number;
  iddd?: number | null;
  student_id: string;
  student_number: string;
  prename: string;
  name: string;
  surname: string;
  person_id: string;
  sex: 1 | 2; // 1 = ชาย, 2 = หญิง
  pic: string; // Data URL or path for student portrait
  class_now: number; // 10..15
  room: number;
  status: number; // 0 = ปกติ
  out_edyear?: string;
  officer?: string;
  rec_date?: string;

  // Part 1.1 ข้อมูลพื้นฐานนักเรียน (เพิ่มเติม)
  semester: string;
  ed_year: string;
  prename_en: string;
  name_en: string;
  surname_en: string;
  nickname: string;
  official_id_number: string;
  birth_date: string; // YYYY-MM-DD
  nationality: string;
  ethnicity: string;
  religion: string;
  student_phone: string;

  // Part 1.2 ประวัติการเรียน
  prev_edu_level: string;
  prev_gpa: string;
  prev_school_name: string;
  prev_school_affiliation: string;
  prev_school_subdistrict: string;
  prev_school_district: string;
  prev_school_province: string;
  prev_school_phone: string;

  // Part 1.3 ข้อมูลสุขภาพ
  weight_kg: string;
  height_cm: string;
  blood_group: string;
  has_chronic_disease: 'ไม่มีโรคประจำตัว' | 'มีโรคประจำตัว' | '';
  chronic_disease_detail: string;

  // Part 1.4 ที่อยู่ตามทะเบียนบ้าน
  reg_addr_no: string;
  reg_addr_village: string;
  reg_addr_moo: string;
  reg_addr_subdistrict: string;
  reg_addr_district: string;
  reg_addr_province: string;
  reg_addr_zipcode: string;

  // Part 1.4 ที่อยู่ปัจจุบัน
  cur_addr_no: string;
  cur_addr_village: string;
  cur_addr_moo: string;
  cur_addr_subdistrict: string;
  cur_addr_district: string;
  cur_addr_province: string;
  cur_addr_zipcode: string;

  // Part 1.5 - 1.6 ความด้อยโอกาส / ความพิการ
  disadvantage_types: string[];
  disability_types: string[];

  // Part 2.7 ข้อมูลบิดา
  father_status: string;
  father_person_id: string;
  father_phone: string;
  father_prename: string;
  father_name: string;
  father_surname: string;
  father_age: string;
  father_occupation: string;
  father_income: string;
  father_health: string;

  // Part 2.7 ข้อมูลมารดา
  mother_status: string;
  mother_person_id: string;
  mother_phone: string;
  mother_prename: string;
  mother_name: string;
  mother_surname: string;
  mother_age: string;
  mother_occupation: string;
  mother_income: string;
  mother_health: string;

  // สถานภาพพ่อแม่
  parents_marital_status: string;
  parents_marital_other: string;

  // Part 2.8 ข้อมูลผู้ปกครอง
  guardian_relation: string;
  guardian_relation_other: string;
  guardian_person_id: string;
  guardian_phone: string;
  guardian_prename: string;
  guardian_name: string;
  guardian_surname: string;
  guardian_age: string;
  guardian_occupation: string;
  guardian_income: string;
  guardian_education: string;
  guardian_has_disease: 'ไม่มีโรคประจำตัว' | 'มีโรคประจำตัว' | '';
  guardian_disease_detail: string;
  guardian_addr_no: string;
  guardian_addr_village: string;
  guardian_addr_moo: string;
  guardian_addr_subdistrict: string;
  guardian_addr_district: string;
  guardian_addr_province: string;
  guardian_addr_zipcode: string;

  // Part 2.9 ข้อมูลพี่น้อง
  sibling_type: 'เป็นบุตรคนเดียว' | 'เป็นบุตรคนที่' | '';
  birth_order: string;
  total_siblings_same_parents: string;
  brother_count: string;
  sister_count: string;
  half_older_sibling_count: string;
  half_younger_sibling_count: string;
  studying_sibling_count: string;

  // Part 2.10 - 2.11
  closest_family_members: string[];
  closest_family_other: string;
  consult_targets: string[];
  consult_relative_detail: string;
  consult_hotline_detail: string;
  consult_other: string;

  // Part 2.12 ภาพประกอบการเยี่ยมบ้าน
  house_photo_ext: string;
  house_photo_int: string;

  // Part 3 สถานะครัวเรือน (13 - 24)
  housing_status: string;
  housing_rent_amount: string;
  housing_status_other: string;
  house_type: string;
  house_type_other: string;
  household_dependents: string[];
  home_safety: 'ดี/มั่นคง/ปลอดภัย/เป็นสัดส่วน' | 'เสี่ยง' | '';
  home_safety_risks: string[];
  home_safety_other: string;
  living_with: string;
  living_with_guardian_rel: string;
  living_with_alone_detail: string;
  living_with_other: string;
  commute_method: string;
  commute_method_other: string;
  commute_distance: string;
  commute_duration: string;
  commute_safety: 'ปลอดภัย' | 'เสี่ยงอันตราย' | '';
  commute_safety_risk: string;
  electricity_source: 'มีไฟฟ้า' | 'ไม่มีไฟฟ้า/ไม่มีเครื่องกำเนิดไฟฟ้าชนิดอื่น ๆ' | '';
  electricity_subtypes: string[];
  drinking_water_sources: string[];
  disaster_risks: string[];

  // Part 4 ข้อมูลเชิงลึก (เพื่อนสนิท)
  friend_in_prename: string;
  friend_in_name: string;
  friend_in_surname: string;
  friend_in_nickname: string;
  friend_in_class: string;
  friend_in_room: string;
  friend_in_phone: string;
  friend_out_prename: string;
  friend_out_name: string;
  friend_out_surname: string;
  friend_out_nickname: string;
  friend_out_phone: string;

  // Part 5 ความคิดเห็นครู (25 - 26)
  advisor_prename: string;
  advisor_name: string;
  advisor_surname: string;
  advisor_position: string;
  advisor_phone: string;
  teacher_concern_notes: string;
  teacher_summary_notes: string;
  advisor_consent_notified: boolean;

  // Audit & Timestamps
  homevisit_status: 'incomplete' | 'student_done' | 'visited';
  student_saved_at: string;
  teacher_saved_at: string;
  teacher_saved_by: string;
}

export const STUDENT_LOCKED_FIELDS = new Set<keyof StudentHomevisit>([
  'id',
  'student_id',
  'student_number',
  'person_id',
  'prename',
  'name',
  'surname',
  'sex',
  'class_now',
  'room',
  'status',
  'semester',
  'ed_year',
]);

export const TEACHER_LOCKED_FIELDS = new Set<keyof StudentHomevisit>([
  'id',
  'student_id',
  'person_id',
  'prename',
  'name',
  'surname',
  'sex',
  'class_now',
  'room',
  'status',
  'semester',
  'ed_year',
]);
