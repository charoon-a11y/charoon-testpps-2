import React from 'react';
import { Printer, ArrowLeft } from 'lucide-react';
import { HomevisitSettings, StudentHomevisit } from '../types/homevisit';
import {
  calculateAge,
  calculateBodyShape,
  formatAddress,
  formatCurrency,
  formatNationalId,
  formatThaiDate,
  formatThaiDateTime,
  getClassRoomLabel,
  getSexLabel,
} from '../utils/formatters';

interface PrintReportViewProps {
  students: StudentHomevisit[];
  settings: HomevisitSettings;
  title: string;
  onBack: () => void;
}

const CheckText: React.FC<{ checked: boolean; label: string }> = ({ checked, label }) => (
  <span className="inline-flex items-center gap-1 mr-2">
    <span className="inline-block w-3 h-3 border border-slate-700 text-[9px] leading-[10px] text-center font-bold shrink-0">
      {checked ? '✓' : ''}
    </span>
    <span>{label}</span>
  </span>
);

const StudentA4Pages: React.FC<{ s: StudentHomevisit; settings: HomevisitSettings }> = ({
  s,
  settings,
}) => {
  const age = calculateAge(s.birth_date);
  const body = calculateBodyShape(s.weight_kg, s.height_cm);
  const regAddr = formatAddress(
    s.reg_addr_no,
    s.reg_addr_village,
    s.reg_addr_moo,
    s.reg_addr_subdistrict,
    s.reg_addr_district,
    s.reg_addr_province,
    s.reg_addr_zipcode
  );
  const curAddr = formatAddress(
    s.cur_addr_no,
    s.cur_addr_village,
    s.cur_addr_moo,
    s.cur_addr_subdistrict,
    s.cur_addr_district,
    s.cur_addr_province,
    s.cur_addr_zipcode
  );
  const gdnAddr = formatAddress(
    s.guardian_addr_no,
    s.guardian_addr_village,
    s.guardian_addr_moo,
    s.guardian_addr_subdistrict,
    s.guardian_addr_district,
    s.guardian_addr_province,
    s.guardian_addr_zipcode
  );

  return (
    <>
      {/* PAGE 1: Header + Part 1 + Part 2 (7-9) */}
      <section className="a4-sheet text-[11.5px]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3.5 pb-2 border-b border-slate-800">
          <div className="flex-1 text-center pl-14">
            <div className="text-[16px] font-bold text-slate-900">
              แบบเก็บข้อมูลเยี่ยมบ้านนักเรียนรายบุคคล
            </div>
            <div className="text-[12.5px] font-semibold text-slate-800 mt-0.5">
              ภาคเรียนที่ {s.semester || settings.semester} ปีการศึกษา {s.ed_year || settings.ed_year}
            </div>
            <div className="text-[11.5px] text-slate-700 mt-0.5">
              {settings.school_name} · สังกัด {settings.school_affiliation}
            </div>
          </div>
          <div className="w-[24mm] h-[30mm] border border-slate-700 shrink-0 flex items-center justify-center overflow-hidden bg-slate-50 text-[10px] text-slate-500 text-center">
            {s.pic ? (
              <img src={s.pic} alt="รูปถ่ายนักเรียน" className="w-full h-full object-cover" />
            ) : (
              <span>รูปถ่าย<br />นักเรียน</span>
            )}
          </div>
        </div>

        {/* Part 1 */}
        <div className="mt-2.5">
          <div className="bg-slate-100 border border-slate-500 px-2 py-0.5 font-bold text-[12px]">
            ตอนที่ 1 ข้อมูลพื้นฐาน ประวัติการเรียน สุขภาพ และที่อยู่
          </div>
          <table className="w-full border-collapse mt-1 text-[11px]">
            <tbody>
              <tr>
                <td className="border border-slate-400 px-2 py-1 w-[44%]">
                  <b>ชื่อ-สกุล (ไทย):</b> {s.prename}
                  {s.name} {s.surname} {s.nickname ? `(${s.nickname})` : ''}
                </td>
                <td className="border border-slate-400 px-2 py-1 w-[30%]">
                  <b>รหัสนักเรียน:</b> <span className="tabular-nums">{s.student_id || '-'}</span> · <b>เพศ:</b> {getSexLabel(s.sex)}
                </td>
                <td className="border border-slate-400 px-2 py-1 w-[26%]">
                  <b>ชั้น/ห้อง:</b> {getClassRoomLabel(s.class_now, s.room)} · <b>เลขที่:</b>{' '}
                  <span className="tabular-nums">{s.student_number}</span>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1">
                  <b>ชื่อ-สกุล (อังกฤษ):</b> {[s.prename_en, s.name_en, s.surname_en].filter(Boolean).join(' ') || '-'}
                </td>
                <td className="border border-slate-400 px-2 py-1" colSpan={2}>
                  <b>เลขประจำตัวประชาชน:</b>{' '}
                  <span className="font-mono tabular-nums">{formatNationalId(s.person_id)}</span>
                  {s.official_id_number && s.official_id_number !== '-' && (
                    <span className="ml-2">
                      <b>เลขที่ราชการออกให้:</b> {s.official_id_number}
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1">
                  <b>วัน/เดือน/ปีเกิด:</b> {formatThaiDate(s.birth_date)} ({age.text})
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <b>สัญชาติ/เชื้อชาติ/ศาสนา:</b> {s.nationality || '-'}/{s.ethnicity || '-'}/{s.religion || '-'}
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <b>โทร.นักเรียน:</b> <span className="tabular-nums">{s.student_phone || '-'}</span>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={2}>
                  <b>ประวัติการเรียน:</b> จบ {s.prev_edu_level || '-'} · GPA{' '}
                  <span className="tabular-nums">{s.prev_gpa || '-'}</span> · จาก {s.prev_school_name || '-'} ({s.prev_school_affiliation || '-'})
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <b>โทร.รร.เดิม:</b> {s.prev_school_phone || '-'}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={3}>
                  <b>ที่ตั้ง รร.เดิม:</b>{' '}
                  {[
                    s.prev_school_subdistrict && `ต.${s.prev_school_subdistrict}`,
                    s.prev_school_district && `อ.${s.prev_school_district}`,
                    s.prev_school_province && `จ.${s.prev_school_province}`,
                  ]
                    .filter(Boolean)
                    .join(' ') || '-'}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1">
                  <b>น้ำหนัก/ส่วนสูง:</b>{' '}
                  <span className="tabular-nums">{s.weight_kg || '-'}</span> กก. /{' '}
                  <span className="tabular-nums">{s.height_cm || '-'}</span> ซม.
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <b>รูปร่าง (BMI):</b> {body.label} {body.bmi !== '-' ? `(${body.bmi})` : ''} · <b>หมู่เลือด:</b> {s.blood_group || '-'}
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <b>โรคประจำตัว:</b> {s.has_chronic_disease || '-'}
                  {s.has_chronic_disease === 'มีโรคประจำตัว' && s.chronic_disease_detail ? ` (${s.chronic_disease_detail})` : ''}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={3}>
                  <b>ที่อยู่ตามทะเบียนบ้าน:</b> {regAddr}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={3}>
                  <b>ที่อยู่ปัจจุบัน:</b> {curAddr}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={3}>
                  <b>ประเภทความด้อยโอกาส:</b> {s.disadvantage_types.length > 0 ? s.disadvantage_types.join(', ') : '-'}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={3}>
                  <b>ประเภทความพิการ:</b> {s.disability_types.length > 0 ? s.disability_types.join(', ') : '-'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Part 2 */}
        <div className="mt-2.5">
          <div className="bg-slate-100 border border-slate-500 px-2 py-0.5 font-bold text-[12px]">
            ตอนที่ 2 ข้อมูลครอบครัว บิดา-มารดา ผู้ปกครอง และพี่น้อง
          </div>
          <table className="w-full border-collapse mt-1 text-[11px]">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-400 px-2 py-1 text-left w-[50%]">ข้อมูลบิดา ({s.father_status || '-'})</th>
                <th className="border border-slate-400 px-2 py-1 text-left w-[50%]">ข้อมูลมารดา ({s.mother_status || '-'})</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-400 px-2 py-1">
                  <div><b>ชื่อ-สกุล:</b> {s.father_prename}{s.father_name} {s.father_surname || '-'} · <b>อายุ:</b> {s.father_age || '-'} ปี</div>
                  <div><b>เลขประชาชน:</b> <span className="font-mono tabular-nums">{formatNationalId(s.father_person_id)}</span></div>
                  <div><b>อาชีพ:</b> {s.father_occupation || '-'} · <b>รายได้/เดือน:</b> {formatCurrency(s.father_income)}</div>
                  <div><b>สุขภาพ:</b> {s.father_health || '-'} · <b>โทร:</b> <span className="tabular-nums">{s.father_phone || '-'}</span></div>
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <div><b>ชื่อ-สกุล:</b> {s.mother_prename}{s.mother_name} {s.mother_surname || '-'} · <b>อายุ:</b> {s.mother_age || '-'} ปี</div>
                  <div><b>เลขประชาชน:</b> <span className="font-mono tabular-nums">{formatNationalId(s.mother_person_id)}</span></div>
                  <div><b>อาชีพ:</b> {s.mother_occupation || '-'} · <b>รายได้/เดือน:</b> {formatCurrency(s.mother_income)}</div>
                  <div><b>สุขภาพ:</b> {s.mother_health || '-'} · <b>โทร:</b> <span className="tabular-nums">{s.mother_phone || '-'}</span></div>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={2}>
                  <b>สถานภาพของพ่อแม่:</b> {s.parents_marital_status || '-'}
                  {s.parents_marital_other ? ` (${s.parents_marital_other})` : ''}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={2}>
                  <div className="font-bold">ข้อมูลผู้ปกครอง</div>
                  <div>
                    <b>ชื่อ-สกุล:</b> {s.guardian_prename}{s.guardian_name} {s.guardian_surname || '-'} ·{' '}
                    <b>เกี่ยวข้องเป็น:</b> {s.guardian_relation || '-'}{s.guardian_relation_other ? ` (${s.guardian_relation_other})` : ''} ·{' '}
                    <b>อายุ:</b> {s.guardian_age || '-'} ปี · <b>โทร:</b> <span className="tabular-nums">{s.guardian_phone || '-'}</span>
                  </div>
                  <div>
                    <b>เลขประชาชน:</b> <span className="font-mono tabular-nums">{formatNationalId(s.guardian_person_id)}</span> ·{' '}
                    <b>อาชีพ:</b> {s.guardian_occupation || '-'} · <b>รายได้:</b> {formatCurrency(s.guardian_income)} ·{' '}
                    <b>การศึกษา:</b> {s.guardian_education || '-'}
                  </div>
                  <div>
                    <b>โรคประจำตัว:</b> {s.guardian_has_disease || '-'}
                    {s.guardian_has_disease === 'มีโรคประจำตัว' && s.guardian_disease_detail ? ` (${s.guardian_disease_detail})` : ''} ·{' '}
                    <b>ที่อยู่:</b> {gdnAddr}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={2}>
                  <b>ข้อมูลพี่น้อง:</b>{' '}
                  {s.sibling_type === 'เป็นบุตรคนเดียว'
                    ? 'เป็นบุตรคนเดียว'
                    : `เป็นบุตรคนที่ ${s.birth_order || '-'} จาก ${s.total_siblings_same_parents || '-'} คน · ชาย ${s.brother_count || 0} หญิง ${s.sister_count || 0} · พี่ต่างบิดา-มารดา ${s.half_older_sibling_count || 0} น้องต่างบิดา-มารดา ${s.half_younger_sibling_count || 0} · กำลังศึกษา ${s.studying_sibling_count || 0} คน`}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1">
                  <b>สนิทสนมกับใครมากที่สุด:</b>{' '}
                  {s.closest_family_members.length ? s.closest_family_members.join(', ') : '-'}
                  {s.closest_family_other ? ` (${s.closest_family_other})` : ''}
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <b>เวลาทุกข์ใจปรึกษา:</b>{' '}
                  {s.consult_targets.length ? s.consult_targets.join(', ') : '-'}
                  {s.consult_relative_detail ? ` (ญาติ: ${s.consult_relative_detail})` : ''}
                  {s.consult_hotline_detail ? ` (Hotline: ${s.consult_hotline_detail})` : ''}
                  {s.consult_other ? ` (${s.consult_other})` : ''}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer Page 1 */}
        <div className="mt-3 pt-1.5 border-t border-slate-300 flex items-center justify-between text-[10px] text-slate-500">
          <span>{settings.school_name} · แบบเยี่ยมบ้านนักเรียนรายบุคคล ({s.student_id})</span>
          <span className="tabular-nums">หน้าที่ 1 / 2</span>
        </div>
      </section>

      {/* PAGE 2: Photos + Part 3 + Part 4 + Part 5 */}
      <section className="a4-sheet text-[11.5px]">
        {/* Photos */}
        <div className="bg-slate-100 border border-slate-500 px-2 py-0.5 font-bold text-[12px]">
          12. ภาพประกอบการเยี่ยมบ้านนักเรียน
        </div>
        <div className="grid grid-cols-2 gap-3 mt-1.5">
          <div className="border border-slate-400 p-1.5">
            <div className="text-[11px] font-semibold text-center mb-1">
              รูปที่ 1 ภาพถ่ายภายนอกที่พักอาศัยนักเรียน
            </div>
            <div className="h-[56mm] bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden text-[10.5px] text-slate-500">
              {s.house_photo_ext ? (
                <img src={s.house_photo_ext} alt="ภายนอกบ้าน" className="w-full h-full object-cover" />
              ) : (
                <span>กรุณาถ่ายให้เห็นหลังคาและฝาบ้าน</span>
              )}
            </div>
          </div>
          <div className="border border-slate-400 p-1.5">
            <div className="text-[11px] font-semibold text-center mb-1">
              รูปที่ 2 ภาพถ่ายภายในที่พักอาศัยนักเรียน
            </div>
            <div className="h-[56mm] bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden text-[10.5px] text-slate-500">
              {s.house_photo_int ? (
                <img src={s.house_photo_int} alt="ภายในบ้าน" className="w-full h-full object-cover" />
              ) : (
                <span>กรุณาถ่ายให้เห็นพื้นบ้านและภายในบริเวณบ้าน</span>
              )}
            </div>
          </div>
        </div>

        {/* Part 3 */}
        <div className="mt-2.5">
          <div className="bg-slate-100 border border-slate-500 px-2 py-0.5 font-bold text-[12px]">
            ตอนที่ 3 ข้อมูลสถานะครัวเรือน และการเดินทาง
          </div>
          <table className="w-full border-collapse mt-1 text-[11px]">
            <tbody>
              <tr>
                <td className="border border-slate-400 px-2 py-1 w-[50%]">
                  <b>13. สถานะที่อยู่อาศัย:</b> {s.housing_status || '-'}
                  {s.housing_status === 'บ้านเช่า' && s.housing_rent_amount ? ` (${formatCurrency(s.housing_rent_amount)}/เดือน)` : ''}
                  {s.housing_status_other ? ` (${s.housing_status_other})` : ''}
                </td>
                <td className="border border-slate-400 px-2 py-1 w-[50%]">
                  <b>14. ลักษณะกายภาพบ้าน:</b> {s.house_type || '-'}
                  {s.house_type_other ? ` (${s.house_type_other})` : ''}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={2}>
                  <b>15. ภาระพึ่งพิงครัวเรือน:</b> {s.household_dependents.length ? s.household_dependents.join(', ') : '-'}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={2}>
                  <b>16. ความปลอดภัยที่อยู่อาศัย:</b> {s.home_safety || '-'}
                  {s.home_safety === 'เสี่ยง' && s.home_safety_risks.length > 0 ? ` — ${s.home_safety_risks.join(', ')}` : ''}
                  {s.home_safety_other ? ` (${s.home_safety_other})` : ''}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1" colSpan={2}>
                  <b>17. นักเรียนพักอาศัยอยู่กับ:</b> {s.living_with || '-'}
                  {s.living_with_guardian_rel ? ` (${s.living_with_guardian_rel})` : ''}
                  {s.living_with_alone_detail ? ` (${s.living_with_alone_detail})` : ''}
                  {s.living_with_other ? ` (${s.living_with_other})` : ''}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1">
                  <b>18. การเดินทาง:</b> {s.commute_method || '-'}
                  {s.commute_method_other ? ` (${s.commute_method_other})` : ''}
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <b>19-20. ระยะทาง/เวลา:</b> {s.commute_distance || '-'} · {s.commute_duration || '-'}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1">
                  <b>21. สภาพแวดล้อมระหว่างเดินทาง:</b> {s.commute_safety || '-'}
                  {s.commute_safety_risk ? ` (${s.commute_safety_risk})` : ''}
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <b>22. แหล่งไฟฟ้าหลัก:</b> {s.electricity_source || '-'}
                  {s.electricity_source === 'มีไฟฟ้า' && s.electricity_subtypes.length > 0 ? ` (${s.electricity_subtypes.join(', ')})` : ''}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1">
                  <b>23. แหล่งน้ำดื่ม:</b> {s.drinking_water_sources.length ? s.drinking_water_sources.join(', ') : '-'}
                </td>
                <td className="border border-slate-400 px-2 py-1">
                  <b>24. ความเสี่ยงภัยพิบัติ:</b> {s.disaster_risks.length ? s.disaster_risks.join(', ') : '-'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Part 4 */}
        <div className="mt-2.5">
          <div className="bg-slate-100 border border-slate-500 px-2 py-0.5 font-bold text-[12px]">
            ตอนที่ 4 ข้อมูลเชิงลึก (เพื่อนสนิทของนักเรียน)
          </div>
          <table className="w-full border-collapse mt-1 text-[11px]">
            <tbody>
              <tr>
                <td className="border border-slate-400 px-2 py-1 w-[50%]">
                  <b>ภายในโรงเรียน:</b> {[s.friend_in_prename + s.friend_in_name, s.friend_in_surname].filter(Boolean).join(' ') || '-'}{' '}
                  {s.friend_in_nickname ? `(${s.friend_in_nickname})` : ''} · ชั้น {s.friend_in_class || '-'}/{s.friend_in_room || '-'} · โทร {s.friend_in_phone || '-'}
                </td>
                <td className="border border-slate-400 px-2 py-1 w-[50%]">
                  <b>ภายนอกโรงเรียน:</b> {[s.friend_out_prename + s.friend_out_name, s.friend_out_surname].filter(Boolean).join(' ') || '-'}{' '}
                  {s.friend_out_nickname ? `(${s.friend_out_nickname})` : ''} · โทร {s.friend_out_phone || '-'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Part 5 */}
        <div className="mt-2.5">
          <div className="bg-slate-100 border border-slate-500 px-2 py-0.5 font-bold text-[12px]">
            ตอนที่ 5 ความคิดเห็นครูประจำชั้น/ครูที่ปรึกษา
          </div>
          <table className="w-full border-collapse mt-1 text-[11px]">
            <tbody>
              <tr>
                <td className="border border-slate-400 px-2 py-1">
                  <b>25. ครูประจำชั้น/ครูที่ปรึกษา:</b> {s.advisor_prename}{s.advisor_name} {s.advisor_surname || '-'} ·{' '}
                  <b>ตำแหน่ง:</b> {s.advisor_position || '-'} · <b>โทร:</b> {s.advisor_phone || '-'}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1.5 min-h-[22mm]">
                  <div className="font-bold">26. สภาพที่น่าเป็นห่วงและความต้องการจำเป็น (การให้ความช่วยเหลือเบื้องต้น)</div>
                  <div className="mt-1 whitespace-pre-wrap text-[11px] min-h-[16mm]">
                    {s.teacher_concern_notes || '-'}
                  </div>
                </td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-2 py-1.5">
                  <div className="font-bold">ข้อสรุปจากการเยี่ยมบ้าน</div>
                  <div className="mt-1 whitespace-pre-wrap text-[11px] min-h-[16mm]">
                    {s.teacher_summary_notes || '-'}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Signature Block */}
        <div className="mt-3.5 flex justify-end">
          <div className="w-[90mm] border border-slate-700 p-2.5 text-center text-[11px]">
            <div className="font-bold">ครูประจำชั้น/ครูที่ปรึกษา</div>
            <div className="mt-1 text-[10.5px] text-left">
              <CheckText
                checked={s.advisor_consent_notified}
                label="ได้มีการแจ้งวัตถุประสงค์การขอข้อมูลตามแบบเยี่ยมบ้านเรียบร้อยแล้ว"
              />
            </div>
            <div className="mt-6">ลงชื่อ...........................................................</div>
            <div className="mt-1">
              ( {s.advisor_prename}{s.advisor_name} {s.advisor_surname || '................................'} )
            </div>
            <div className="mt-1 text-[10.5px] text-slate-600 tabular-nums">
              วันที่บันทึก: {s.teacher_saved_at ? formatThaiDateTime(s.teacher_saved_at) : '........ / ........ / ........'}
            </div>
          </div>
        </div>

        {/* Footer Page 2 */}
        <div className="mt-3 pt-1.5 border-t border-slate-300 flex items-center justify-between text-[10px] text-slate-500">
          <span>{settings.school_name} · {s.prename}{s.name} {s.surname} ({getClassRoomLabel(s.class_now, s.room)})</span>
          <span className="tabular-nums">หน้าที่ 2 / 2</span>
        </div>
      </section>
    </>
  );
};

export const PrintReportView: React.FC<PrintReportViewProps> = ({
  students,
  settings,
  title,
  onBack,
}) => {
  return (
    <div className="space-y-4">
      <div className="no-print bg-white border border-slate-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            ย้อนกลับ
          </button>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#0F172A] truncate">{title}</div>
            <div className="text-xs text-slate-500 tabular-nums">
              จำนวน {students.length} คน · รวม {students.length * 2} หน้า A4 (2 หน้าต่อคน แบบกระชับทางการ)
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          พิมพ์ / ดาวน์โหลด PDF (A4)
        </button>
      </div>

      <div className="print-container overflow-x-auto pb-8">
        {students.map((student) => (
          <StudentA4Pages key={student.id} s={student} settings={settings} />
        ))}
      </div>
    </div>
  );
};
