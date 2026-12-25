export interface PhpModuleFile {
  path: string;
  filename: string;
  language: 'sql' | 'php' | 'css' | 'markdown';
  title: string;
  description: string;
  content: string;
}

export const PHP_MODULE_FILES: PhpModuleFile[] = [
  {
    path: 'Homevisit/sql/homevisit_migration.sql',
    filename: 'homevisit_migration.sql',
    language: 'sql',
    title: 'สคริปต์ SQL เพิ่มฟิลด์ใน student_main และตารางตั้งค่า',
    description:
      'รันในฐานข้อมูล smss เพื่อเพิ่มคอลัมน์ข้อมูลเยี่ยมบ้านครบทั้ง 5 ตอน ตามแบบ สพฐ. 2565 และสร้างตาราง homevisit_settings สำหรับ Admin เปิด/ปิดการแก้ไข',
    content: `-- =====================================================================
-- ระบบเยี่ยมบ้านนักเรียน (Homevisit Module) สำหรับฐานข้อมูล smss
-- อ้างอิงแบบเก็บข้อมูลเยี่ยมบ้านนักเรียนรายบุคคล สพฐ. (2565)
-- หมายเหตุ: สำรองข้อมูลตาราง student_main ก่อนรันคำสั่งทุกครั้ง
-- =====================================================================

SET NAMES utf8;

-- 1) ตารางตั้งค่าการเปิด-ปิดการแก้ไข (สำหรับ Admin สถานะ 99)
CREATE TABLE IF NOT EXISTS \`homevisit_settings\` (
  \`id\` TINYINT(1) NOT NULL PRIMARY KEY DEFAULT 1,
  \`allow_student_edit\` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=เปิดให้นักเรียนแก้ไข, 0=ปิด',
  \`allow_teacher_edit\` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1=เปิดให้ครูแก้ไข, 0=ปิด',
  \`semester\` VARCHAR(10) NOT NULL DEFAULT '1',
  \`ed_year\` VARCHAR(10) NOT NULL DEFAULT '2569',
  \`school_affiliation\` VARCHAR(150) NOT NULL DEFAULT '',
  \`updated_by\` VARCHAR(13) DEFAULT NULL,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

INSERT IGNORE INTO \`homevisit_settings\` (\`id\`, \`allow_student_edit\`, \`allow_teacher_edit\`, \`semester\`, \`ed_year\`)
VALUES (1, 1, 1, '1', '2569');

-- 2) เพิ่มฟิลด์ข้อมูลเยี่ยมบ้านทั้งหมดในตาราง student_main
ALTER TABLE \`student_main\`
  -- หัวแบบฟอร์มและตอนที่ 1.1 ข้อมูลพื้นฐานนักเรียน
  ADD COLUMN \`hv_semester\` VARCHAR(10) NULL DEFAULT '1',
  ADD COLUMN \`hv_ed_year\` VARCHAR(10) NULL DEFAULT '2569',
  ADD COLUMN \`prename_en\` VARCHAR(30) NULL,
  ADD COLUMN \`name_en\` VARCHAR(80) NULL,
  ADD COLUMN \`surname_en\` VARCHAR(80) NULL,
  ADD COLUMN \`nickname\` VARCHAR(40) NULL,
  ADD COLUMN \`official_id_number\` VARCHAR(30) NULL,
  ADD COLUMN \`birth_date\` DATE NULL,
  ADD COLUMN \`nationality\` VARCHAR(40) NULL DEFAULT 'ไทย',
  ADD COLUMN \`ethnicity\` VARCHAR(40) NULL DEFAULT 'ไทย',
  ADD COLUMN \`religion\` VARCHAR(40) NULL DEFAULT 'พุทธ',
  ADD COLUMN \`student_phone\` VARCHAR(30) NULL,

  -- ตอนที่ 1.2 ประวัติการเรียน
  ADD COLUMN \`prev_edu_level\` VARCHAR(80) NULL,
  ADD COLUMN \`prev_gpa\` VARCHAR(10) NULL,
  ADD COLUMN \`prev_school_name\` VARCHAR(150) NULL,
  ADD COLUMN \`prev_school_affiliation\` VARCHAR(120) NULL,
  ADD COLUMN \`prev_school_subdistrict\` VARCHAR(80) NULL,
  ADD COLUMN \`prev_school_district\` VARCHAR(80) NULL,
  ADD COLUMN \`prev_school_province\` VARCHAR(80) NULL,
  ADD COLUMN \`prev_school_phone\` VARCHAR(30) NULL,

  -- ตอนที่ 1.3 ข้อมูลสุขภาพ
  ADD COLUMN \`weight_kg\` DECIMAL(5,2) NULL,
  ADD COLUMN \`height_cm\` DECIMAL(5,2) NULL,
  ADD COLUMN \`blood_group\` VARCHAR(10) NULL,
  ADD COLUMN \`has_chronic_disease\` VARCHAR(40) NULL,
  ADD COLUMN \`chronic_disease_detail\` VARCHAR(255) NULL,

  -- ตอนที่ 1.4 ที่อยู่ตามทะเบียนบ้าน
  ADD COLUMN \`reg_addr_no\` VARCHAR(40) NULL,
  ADD COLUMN \`reg_addr_village\` VARCHAR(100) NULL,
  ADD COLUMN \`reg_addr_moo\` VARCHAR(15) NULL,
  ADD COLUMN \`reg_addr_subdistrict\` VARCHAR(80) NULL,
  ADD COLUMN \`reg_addr_district\` VARCHAR(80) NULL,
  ADD COLUMN \`reg_addr_province\` VARCHAR(80) NULL,
  ADD COLUMN \`reg_addr_zipcode\` VARCHAR(10) NULL,

  -- ตอนที่ 1.4 ที่อยู่ปัจจุบัน
  ADD COLUMN \`cur_addr_no\` VARCHAR(40) NULL,
  ADD COLUMN \`cur_addr_village\` VARCHAR(100) NULL,
  ADD COLUMN \`cur_addr_moo\` VARCHAR(15) NULL,
  ADD COLUMN \`cur_addr_subdistrict\` VARCHAR(80) NULL,
  ADD COLUMN \`cur_addr_district\` VARCHAR(80) NULL,
  ADD COLUMN \`cur_addr_province\` VARCHAR(80) NULL,
  ADD COLUMN \`cur_addr_zipcode\` VARCHAR(10) NULL,

  -- ตอนที่ 1.5 - 1.6 ความด้อยโอกาส และความพิการ (เก็บเป็น JSON array)
  ADD COLUMN \`disadvantage_types\` TEXT NULL,
  ADD COLUMN \`disability_types\` TEXT NULL,

  -- ตอนที่ 2.7 ข้อมูลบิดา
  ADD COLUMN \`father_status\` VARCHAR(50) NULL,
  ADD COLUMN \`father_person_id\` VARCHAR(13) NULL,
  ADD COLUMN \`father_phone\` VARCHAR(30) NULL,
  ADD COLUMN \`father_prename\` VARCHAR(30) NULL,
  ADD COLUMN \`father_name\` VARCHAR(80) NULL,
  ADD COLUMN \`father_surname\` VARCHAR(80) NULL,
  ADD COLUMN \`father_age\` VARCHAR(5) NULL,
  ADD COLUMN \`father_occupation\` VARCHAR(100) NULL,
  ADD COLUMN \`father_income\` VARCHAR(20) NULL,
  ADD COLUMN \`father_health\` VARCHAR(40) NULL,

  -- ตอนที่ 2.7 ข้อมูลมารดา
  ADD COLUMN \`mother_status\` VARCHAR(50) NULL,
  ADD COLUMN \`mother_person_id\` VARCHAR(13) NULL,
  ADD COLUMN \`mother_phone\` VARCHAR(30) NULL,
  ADD COLUMN \`mother_prename\` VARCHAR(30) NULL,
  ADD COLUMN \`mother_name\` VARCHAR(80) NULL,
  ADD COLUMN \`mother_surname\` VARCHAR(80) NULL,
  ADD COLUMN \`mother_age\` VARCHAR(5) NULL,
  ADD COLUMN \`mother_occupation\` VARCHAR(100) NULL,
  ADD COLUMN \`mother_income\` VARCHAR(20) NULL,
  ADD COLUMN \`mother_health\` VARCHAR(40) NULL,

  -- สถานภาพพ่อแม่
  ADD COLUMN \`parents_marital_status\` VARCHAR(80) NULL,
  ADD COLUMN \`parents_marital_other\` VARCHAR(150) NULL,

  -- ตอนที่ 2.8 ข้อมูลผู้ปกครอง
  ADD COLUMN \`guardian_relation\` VARCHAR(50) NULL,
  ADD COLUMN \`guardian_relation_other\` VARCHAR(100) NULL,
  ADD COLUMN \`guardian_person_id\` VARCHAR(13) NULL,
  ADD COLUMN \`guardian_phone\` VARCHAR(30) NULL,
  ADD COLUMN \`guardian_prename\` VARCHAR(30) NULL,
  ADD COLUMN \`guardian_name\` VARCHAR(80) NULL,
  ADD COLUMN \`guardian_surname\` VARCHAR(80) NULL,
  ADD COLUMN \`guardian_age\` VARCHAR(5) NULL,
  ADD COLUMN \`guardian_occupation\` VARCHAR(100) NULL,
  ADD COLUMN \`guardian_income\` VARCHAR(20) NULL,
  ADD COLUMN \`guardian_education\` VARCHAR(80) NULL,
  ADD COLUMN \`guardian_has_disease\` VARCHAR(40) NULL,
  ADD COLUMN \`guardian_disease_detail\` VARCHAR(255) NULL,
  ADD COLUMN \`guardian_addr_no\` VARCHAR(40) NULL,
  ADD COLUMN \`guardian_addr_village\` VARCHAR(100) NULL,
  ADD COLUMN \`guardian_addr_moo\` VARCHAR(15) NULL,
  ADD COLUMN \`guardian_addr_subdistrict\` VARCHAR(80) NULL,
  ADD COLUMN \`guardian_addr_district\` VARCHAR(80) NULL,
  ADD COLUMN \`guardian_addr_province\` VARCHAR(80) NULL,
  ADD COLUMN \`guardian_addr_zipcode\` VARCHAR(10) NULL,

  -- ตอนที่ 2.9 ข้อมูลพี่น้อง
  ADD COLUMN \`sibling_type\` VARCHAR(40) NULL,
  ADD COLUMN \`birth_order\` VARCHAR(5) NULL,
  ADD COLUMN \`total_siblings_same_parents\` VARCHAR(5) NULL,
  ADD COLUMN \`brother_count\` VARCHAR(5) NULL,
  ADD COLUMN \`sister_count\` VARCHAR(5) NULL,
  ADD COLUMN \`half_older_sibling_count\` VARCHAR(5) NULL,
  ADD COLUMN \`half_younger_sibling_count\` VARCHAR(5) NULL,
  ADD COLUMN \`studying_sibling_count\` VARCHAR(5) NULL,

  -- ตอนที่ 2.10 - 2.11 ความใกล้ชิดและการปรึกษา (JSON array)
  ADD COLUMN \`closest_family_members\` TEXT NULL,
  ADD COLUMN \`closest_family_other\` VARCHAR(150) NULL,
  ADD COLUMN \`consult_targets\` TEXT NULL,
  ADD COLUMN \`consult_relative_detail\` VARCHAR(120) NULL,
  ADD COLUMN \`consult_hotline_detail\` VARCHAR(120) NULL,
  ADD COLUMN \`consult_other\` VARCHAR(150) NULL,

  -- ตอนที่ 2.12 ภาพถ่ายเยี่ยมบ้าน (ชื่อไฟล์ที่เก็บใน Homevisit/uploads/)
  ADD COLUMN \`student_photo\` VARCHAR(150) NULL,
  ADD COLUMN \`house_photo_ext\` VARCHAR(150) NULL,
  ADD COLUMN \`house_photo_int\` VARCHAR(150) NULL,

  -- ตอนที่ 3 ข้อมูลสถานะครัวเรือน (13 - 24)
  ADD COLUMN \`housing_status\` VARCHAR(80) NULL,
  ADD COLUMN \`housing_rent_amount\` VARCHAR(20) NULL,
  ADD COLUMN \`housing_status_other\` VARCHAR(150) NULL,
  ADD COLUMN \`house_type\` VARCHAR(60) NULL,
  ADD COLUMN \`house_type_other\` VARCHAR(150) NULL,
  ADD COLUMN \`household_dependents\` TEXT NULL,
  ADD COLUMN \`home_safety\` VARCHAR(80) NULL,
  ADD COLUMN \`home_safety_risks\` TEXT NULL,
  ADD COLUMN \`home_safety_other\` VARCHAR(200) NULL,
  ADD COLUMN \`living_with\` VARCHAR(100) NULL,
  ADD COLUMN \`living_with_guardian_rel\` VARCHAR(100) NULL,
  ADD COLUMN \`living_with_alone_detail\` VARCHAR(150) NULL,
  ADD COLUMN \`living_with_other\` VARCHAR(150) NULL,
  ADD COLUMN \`commute_method\` VARCHAR(80) NULL,
  ADD COLUMN \`commute_method_other\` VARCHAR(150) NULL,
  ADD COLUMN \`commute_distance\` VARCHAR(50) NULL,
  ADD COLUMN \`commute_duration\` VARCHAR(50) NULL,
  ADD COLUMN \`commute_safety\` VARCHAR(40) NULL,
  ADD COLUMN \`commute_safety_risk\` VARCHAR(200) NULL,
  ADD COLUMN \`electricity_source\` VARCHAR(80) NULL,
  ADD COLUMN \`electricity_subtypes\` TEXT NULL,
  ADD COLUMN \`drinking_water_sources\` TEXT NULL,
  ADD COLUMN \`disaster_risks\` TEXT NULL,

  -- ตอนที่ 4 ข้อมูลเชิงลึก (เพื่อนสนิท)
  ADD COLUMN \`friend_in_prename\` VARCHAR(30) NULL,
  ADD COLUMN \`friend_in_name\` VARCHAR(80) NULL,
  ADD COLUMN \`friend_in_surname\` VARCHAR(80) NULL,
  ADD COLUMN \`friend_in_nickname\` VARCHAR(40) NULL,
  ADD COLUMN \`friend_in_class\` VARCHAR(20) NULL,
  ADD COLUMN \`friend_in_room\` VARCHAR(10) NULL,
  ADD COLUMN \`friend_in_phone\` VARCHAR(30) NULL,
  ADD COLUMN \`friend_out_prename\` VARCHAR(30) NULL,
  ADD COLUMN \`friend_out_name\` VARCHAR(80) NULL,
  ADD COLUMN \`friend_out_surname\` VARCHAR(80) NULL,
  ADD COLUMN \`friend_out_nickname\` VARCHAR(40) NULL,
  ADD COLUMN \`friend_out_phone\` VARCHAR(30) NULL,

  -- ตอนที่ 5 ความคิดเห็นครู (25 - 26)
  ADD COLUMN \`advisor_prename\` VARCHAR(30) NULL,
  ADD COLUMN \`advisor_name\` VARCHAR(80) NULL,
  ADD COLUMN \`advisor_surname\` VARCHAR(80) NULL,
  ADD COLUMN \`advisor_position\` VARCHAR(80) NULL,
  ADD COLUMN \`advisor_phone\` VARCHAR(30) NULL,
  ADD COLUMN \`teacher_concern_notes\` TEXT NULL,
  ADD COLUMN \`teacher_summary_notes\` TEXT NULL,
  ADD COLUMN \`advisor_consent_notified\` TINYINT(1) NOT NULL DEFAULT 0,

  -- สถานะและการบันทึกวันเวลา
  ADD COLUMN \`homevisit_status\` ENUM('incomplete','student_done','visited') NOT NULL DEFAULT 'incomplete',
  ADD COLUMN \`student_saved_at\` DATETIME NULL,
  ADD COLUMN \`teacher_saved_at\` DATETIME NULL,
  ADD COLUMN \`teacher_saved_by\` VARCHAR(13) NULL;
`,
  },
  {
    path: 'Homevisit/config/auth.php',
    filename: 'auth.php',
    language: 'php',
    title: 'ตรวจสอบ SESSION, สิทธิ์ตามบทบาท และ CSRF (รองรับ PHP 5.4–8.4)',
    description:
      'เชื่อมต่อ ../smss_connect.php ตรวจสอบ login_status (99/4/6), ตรวจยืนยันครูผ่าน uid_rab & pwd_rab กับตาราง system_user และรองรับเซิร์ฟเวอร์ทุกเวอร์ชันทั้งมีและไม่มี mysqlnd',
    content: `<?php
// Homevisit/config/auth.php
if (!headers_sent()) {
    header('Content-Type: text/html; charset=utf-8');
}
if (session_id() === '') {
    @session_start();
}

if (function_exists('mysqli_report') && defined('MYSQLI_REPORT_OFF')) {
    @mysqli_report(MYSQLI_REPORT_OFF);
}

$hv_connect_path = dirname(dirname(__DIR__)) . '/smss_connect.php';
if (!file_exists($hv_connect_path)) {
    http_response_code(500);
    exit('ไม่พบไฟล์ smss_connect.php ที่ ' . htmlspecialchars($hv_connect_path, ENT_QUOTES, 'UTF-8') . ' — กรุณาวางโฟลเดอร์ Homevisit/ ไว้ระดับเดียวกับ smss_connect.php');
}
require_once $hv_connect_path;

if (!isset($connect) || !$connect) {
    http_response_code(500);
    exit('ไม่สามารถเชื่อมต่อฐานข้อมูลได้ กรุณาตรวจสอบไฟล์ smss_connect.php');
}
if (function_exists('mysqli_set_charset')) {
    @mysqli_set_charset($connect, 'utf8');
}

function hv_e($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

function hv_val($arr, $key, $default = '') {
    return (is_array($arr) && isset($arr[$key])) ? $arr[$key] : $default;
}

function hv_random_hex($bytes) {
    if (function_exists('random_bytes')) {
        return bin2hex(random_bytes($bytes));
    }
    if (function_exists('openssl_random_pseudo_bytes')) {
        $strong = false;
        $raw = openssl_random_pseudo_bytes($bytes, $strong);
        if ($raw !== false) {
            return bin2hex($raw);
        }
    }
    $out = '';
    while (strlen($out) < $bytes * 2) {
        $out .= md5(uniqid(mt_rand(), true));
    }
    return substr($out, 0, $bytes * 2);
}

function hv_hash_eq($known, $user) {
    if (function_exists('hash_equals')) {
        return hash_equals((string)$known, (string)$user);
    }
    $known = (string)$known;
    $user = (string)$user;
    if (strlen($known) !== strlen($user)) {
        return false;
    }
    $res = 0;
    $len = strlen($known);
    for ($i = 0; $i < $len; $i++) {
        $res |= ord($known[$i]) ^ ord($user[$i]);
    }
    return $res === 0;
}

function hv_csrf_token() {
    if (empty($_SESSION['hv_csrf_token'])) {
        $_SESSION['hv_csrf_token'] = hv_random_hex(32);
    }
    return $_SESSION['hv_csrf_token'];
}

function hv_verify_csrf($token) {
    if (empty($_SESSION['hv_csrf_token']) || !is_string($token) || !hv_hash_eq($_SESSION['hv_csrf_token'], $token)) {
        http_response_code(403);
        exit('คำขอไม่ถูกต้อง (CSRF token ไม่ตรงกัน) กรุณารีเฟรชหน้าเว็บแล้วลองใหม่');
    }
}

/**
 * Bind parameters dynamically (works on PHP 5.4 - 8.4)
 */
function hv_stmt_bind($stmt, $types, $params) {
    if ($types === '' || empty($params)) {
        return true;
    }
    $refs = array($stmt, $types);
    foreach ($params as $k => $v) {
        $refs[] = &$params[$k];
    }
    return call_user_func_array('mysqli_stmt_bind_param', $refs);
}

/**
 * Fetch all rows from a prepared statement (works WITH or WITHOUT mysqlnd)
 */
function hv_stmt_fetch_all($stmt) {
    $rows = array();
    if (function_exists('mysqli_stmt_get_result')) {
        $res = mysqli_stmt_get_result($stmt);
        if ($res) {
            while ($row = mysqli_fetch_assoc($res)) {
                $rows[] = $row;
            }
            mysqli_free_result($res);
        }
        return $rows;
    }

    mysqli_stmt_store_result($stmt);
    $meta = mysqli_stmt_result_metadata($stmt);
    if (!$meta) {
        return $rows;
    }
    $fields = array();
    $bind = array();
    $row = array();
    while ($field = mysqli_fetch_field($meta)) {
        $fields[] = $field->name;
        $row[$field->name] = null;
        $bind[] = &$row[$field->name];
    }
    mysqli_free_result($meta);
    array_unshift($bind, $stmt);
    call_user_func_array('mysqli_stmt_bind_result', $bind);
    while (mysqli_stmt_fetch($stmt)) {
        $copy = array();
        foreach ($fields as $name) {
            $copy[$name] = $row[$name];
        }
        $rows[] = $copy;
    }
    return $rows;
}

function hv_stmt_fetch_one($stmt) {
    $rows = hv_stmt_fetch_all($stmt);
    return isset($rows[0]) ? $rows[0] : null;
}

function hv_require_login($connect) {
    $status = isset($_SESSION['login_status']) ? (int)$_SESSION['login_status'] : 0;
    $userId = trim((string)hv_val($_SESSION, 'login_user_id', ''));

    if (!in_array($status, array(99, 4, 6), true) || $userId === '') {
        http_response_code(401);
        exit('กรุณาเข้าสู่ระบบจากหน้าหลักก่อนใช้งานระบบเยี่ยมบ้านนักเรียน');
    }

    // ตรวจสอบสิทธิ์ครู (สถานะ 4) ด้วย uid_rab และ pwd_rab จาก SESSION เดิม
    if ($status === 4) {
        $uidRab = trim((string)hv_val($_SESSION, 'uid_rab', ''));
        $pwdRab = (string)hv_val($_SESSION, 'pwd_rab', '');

        if ($uidRab === '' || $pwdRab === '') {
            http_response_code(403);
            exit('ไม่พบข้อมูลการยืนยันตัวตนครู (uid_rab / pwd_rab) ใน SESSION');
        }

        // รองรับรหัสผ่านรูปแบบ md5 ตามโครงสร้างตาราง system_user เดิม
        $md5Pwd = md5($pwdRab);
        $stmt = mysqli_prepare(
            $connect,
            "SELECT person_id, username, status FROM system_user WHERE person_id = ? AND userpass = ? AND status = 1 LIMIT 1"
        );
        if (!$stmt) {
            http_response_code(500);
            exit('เกิดข้อผิดพลาดในการตรวจสอบตาราง system_user: ' . hv_e(mysqli_error($connect)));
        }
        hv_stmt_bind($stmt, 'ss', array($uidRab, $md5Pwd));
        mysqli_stmt_execute($stmt);
        $teacherRow = hv_stmt_fetch_one($stmt);
        mysqli_stmt_close($stmt);

        if (!$teacherRow) {
            http_response_code(403);
            exit('ยืนยันตัวตนครูไม่ผ่าน กรุณาออกจากระบบและเข้าสู่ระบบใหม่อีกครั้ง');
        }
    }

    return array(
        'status'      => $status,
        'person_id'   => $userId,
        'uid_rab'     => trim((string)hv_val($_SESSION, 'uid_rab', '')),
        'prename'     => (string)hv_val($_SESSION, 'login_prename', ''),
        'name'        => (string)hv_val($_SESSION, 'login_name', ''),
        'surname'     => (string)hv_val($_SESSION, 'login_surname', ''),
        'school_name' => (string)hv_val($_SESSION, 'school_name', ''),
        'user_os'     => (string)hv_val($_SESSION, 'user_os', ''),
    );
}

function hv_get_settings($connect) {
    $res = @mysqli_query($connect, "SELECT * FROM homevisit_settings WHERE id = 1 LIMIT 1");
    $row = $res ? mysqli_fetch_assoc($res) : null;
    if ($row) {
        return $row;
    }
    return array(
        'allow_student_edit' => 1,
        'allow_teacher_edit' => 1,
        'semester'           => '1',
        'ed_year'            => '2569',
        'school_affiliation' => '',
    );
}

function hv_get_teacher_rooms($connect, $personId) {
    $stmt = mysqli_prepare(
        $connect,
        "SELECT class_now, room_now, student_check_year
         FROM student_check_permission
         WHERE person_id = ?
         ORDER BY student_check_year DESC, class_now ASC, room_now ASC"
    );
    if (!$stmt) {
        return array();
    }
    hv_stmt_bind($stmt, 's', array((string)$personId));
    mysqli_stmt_execute($stmt);
    $rooms = hv_stmt_fetch_all($stmt);
    mysqli_stmt_close($stmt);
    return $rooms;
}

function hv_normalize_digits($value) {
    return preg_replace('/\\D/', '', (string)$value);
}

function hv_student_lookup_candidates($user) {
    $rawList = array(
        hv_val($user, 'person_id', ''),
        hv_val($user, 'uid_rab', ''),
    );
    $candidates = array();
    foreach ($rawList as $raw) {
        $digits = hv_normalize_digits($raw);
        if ($digits !== '' && !in_array($digits, $candidates, true)) {
            $candidates[] = $digits;
        }
    }
    return $candidates;
}

function hv_student_matches_user($student, $user) {
    $stuPerson = ltrim(hv_normalize_digits(hv_val($student, 'person_id', '')), '0');
    $stuId     = ltrim(hv_normalize_digits(hv_val($student, 'student_id', '')), '0');
    foreach (hv_student_lookup_candidates($user) as $cid) {
        $cidNoZero = ltrim($cid, '0');
        if ($cidNoZero === '') {
            continue;
        }
        if ($stuPerson !== '' && $cidNoZero === $stuPerson) {
            return true;
        }
        if (strlen($cid) <= 9 && $stuId !== '' && $cidNoZero === $stuId) {
            return true;
        }
    }
    return false;
}

function hv_find_student_for_user($connect, $user) {
    $candidates = hv_student_lookup_candidates($user);
    $sqlError = '';
    $inactiveStatus = null;

    foreach ($candidates as $cid) {
        $cidNoZero = ltrim($cid, '0');
        if ($cidNoZero === '') {
            continue;
        }

        // 1) ค้นหาด้วย person_id (รองรับทั้ง BIGINT ที่ตัดเลข 0 นำหน้า และ VARCHAR)
        $stmt = mysqli_prepare(
            $connect,
            "SELECT * FROM student_main WHERE (person_id = ? OR TRIM(LEADING '0' FROM CAST(person_id AS CHAR)) = ?) AND status = 0 LIMIT 1"
        );
        if (!$stmt) {
            $sqlError = mysqli_error($connect);
            continue;
        }
        hv_stmt_bind($stmt, 'ss', array($cid, $cidNoZero));
        if (!mysqli_stmt_execute($stmt)) {
            $sqlError = mysqli_stmt_error($stmt);
            mysqli_stmt_close($stmt);
            continue;
        }
        $row = hv_stmt_fetch_one($stmt);
        mysqli_stmt_close($stmt);
        if ($row) {
            return array('row' => $row, 'inactive_status' => null, 'candidates' => $candidates, 'sql_error' => '');
        }

        // 2) หากค่าจาก SESSION เป็นเลขสั้น (<= 9 หลัก) ให้ลองค้นหาด้วย student_id (เลขประจำตัวนักเรียน)
        if (strlen($cid) <= 9) {
            $stmt = mysqli_prepare($connect, "SELECT * FROM student_main WHERE student_id = ? AND status = 0 LIMIT 1");
            if (!$stmt) {
                $sqlError = mysqli_error($connect);
                continue;
            }
            $stuIdInt = (int)$cid;
            hv_stmt_bind($stmt, 'i', array($stuIdInt));
            if (!mysqli_stmt_execute($stmt)) {
                $sqlError = mysqli_stmt_error($stmt);
                mysqli_stmt_close($stmt);
                continue;
            }
            $row = hv_stmt_fetch_one($stmt);
            mysqli_stmt_close($stmt);
            if ($row) {
                return array('row' => $row, 'inactive_status' => null, 'candidates' => $candidates, 'sql_error' => '');
            }
        }
    }

    // 3) ตรวจสอบว่ามีข้อมูลอยู่จริงแต่ status ไม่ใช่ 0 หรือไม่ (เพื่อแจ้งสาเหตุให้ชัดเจน)
    foreach ($candidates as $cid) {
        $cidNoZero = ltrim($cid, '0');
        if ($cidNoZero === '') {
            continue;
        }
        $stmt = mysqli_prepare(
            $connect,
            "SELECT id, status FROM student_main WHERE (person_id = ? OR TRIM(LEADING '0' FROM CAST(person_id AS CHAR)) = ?) LIMIT 1"
        );
        if ($stmt) {
            hv_stmt_bind($stmt, 'ss', array($cid, $cidNoZero));
            if (mysqli_stmt_execute($stmt)) {
                $check = hv_stmt_fetch_one($stmt);
                if ($check) {
                    $inactiveStatus = isset($check['status']) ? (string)$check['status'] : 'NULL';
                }
            }
            mysqli_stmt_close($stmt);
            if ($inactiveStatus !== null) {
                break;
            }
        }
        if (strlen($cid) <= 9) {
            $stmt = mysqli_prepare($connect, "SELECT id, status FROM student_main WHERE student_id = ? LIMIT 1");
            if ($stmt) {
                $stuIdInt = (int)$cid;
                hv_stmt_bind($stmt, 'i', array($stuIdInt));
                if (mysqli_stmt_execute($stmt)) {
                    $check = hv_stmt_fetch_one($stmt);
                    if ($check) {
                        $inactiveStatus = isset($check['status']) ? (string)$check['status'] : 'NULL';
                    }
                }
                mysqli_stmt_close($stmt);
                if ($inactiveStatus !== null) {
                    break;
                }
            }
        }
    }

    return array('row' => null, 'inactive_status' => $inactiveStatus, 'candidates' => $candidates, 'sql_error' => $sqlError);
}

function hv_render_student_not_found($user, $result) {
    $loginId = (string)hv_val($user, 'person_id', '');
    $uidRab  = (string)hv_val($user, 'uid_rab', '');
    $fullName = trim(hv_val($user, 'prename', '') . hv_val($user, 'name', '') . ' ' . hv_val($user, 'surname', ''));
    echo '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">';
    echo '<title>ไม่พบข้อมูลนักเรียน</title>';
    echo '<style>body{font-family:sans-serif;background:#f8fafc;color:#0f172a;padding:24px}.box{max-width:640px;margin:32px auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:24px}h2{margin:0 0 8px;color:#b91c1c;font-size:20px}p{margin:8px 0;line-height:1.6;font-size:14px}.meta{background:#f1f5f9;padding:12px;border-radius:8px;font-family:monospace;font-size:13px;margin-top:14px}</style></head><body><div class="box">';
    if ($result['sql_error'] !== '') {
        echo '<h2>เกิดข้อผิดพลาดในการค้นหาข้อมูลนักเรียน</h2>';
        echo '<p>' . hv_e($result['sql_error']) . '</p>';
    } elseif ($result['inactive_status'] !== null) {
        echo '<h2>พบข้อมูลนักเรียน แต่สถานะไม่ปกติ</h2>';
        echo '<p>พบรายการของคุณในตาราง <b>student_main</b> แต่ค่า <b>status</b> เป็น <b>' . hv_e($result['inactive_status']) . '</b> (ระบบแสดงเฉพาะ status = 0) กรุณาติดต่อผู้ดูแลระบบโรงเรียน</p>';
    } else {
        echo '<h2>ไม่พบข้อมูลนักเรียนของคุณในตาราง student_main</h2>';
        echo '<p>กรุณาตรวจสอบว่าค่า <b>login_user_id</b> จากระบบหลักตรงกับคอลัมน์ <b>person_id</b> หรือ <b>student_id</b> ในตาราง <b>student_main</b> (status = 0)</p>';
    }
    echo '<div class="meta">';
    echo 'ชื่อใน SESSION: ' . hv_e($fullName !== '' ? $fullName : '-') . '<br>';
    echo 'login_status: ' . hv_e(hv_val($user, 'status', '')) . '<br>';
    echo 'login_user_id: ' . hv_e($loginId !== '' ? $loginId : '(ว่าง)') . ' (ความยาว ' . strlen($loginId) . ' ตัวอักษร)<br>';
    echo 'uid_rab: ' . hv_e($uidRab !== '' ? $uidRab : '(ว่าง)') . ' (ความยาว ' . strlen($uidRab) . ' ตัวอักษร)';
    echo '</div></div></body></html>';
    exit;
}

function hv_can_access_student($connect, $user, $student) {
    if ($user['status'] === 99) {
        return true;
    }
    if ($user['status'] === 6) {
        return hv_student_matches_user($student, $user);
    }
    if ($user['status'] === 4) {
        $rooms = hv_get_teacher_rooms($connect, $user['person_id']);
        foreach ($rooms as $r) {
            if ((int)$r['class_now'] === (int)$student['class_now'] && (int)$r['room_now'] === (int)$student['room']) {
                return true;
            }
        }
    }
    return false;
}

function hv_class_label($classNow) {
    $c = (int)$classNow;
    return ($c >= 10 && $c <= 15) ? 'ม.' . ($c - 9) : 'ชั้น ' . $c;
}

function hv_can_view_student($connect, $user, $student) {
    if ($user['status'] === 99) {
        return true;
    }
    if ($user['status'] === 4) {
        return true;
    }
    if ($user['status'] === 6) {
        return hv_student_matches_user($student, $user);
    }
    return false;
}

function hv_has_val($s, $key) {
    return trim((string)hv_val($s, $key, '')) !== '';
}

function hv_has_arr($s, $key) {
    $raw = hv_val($s, $key, '');
    if (is_array($raw)) return count($raw) > 0;
    $dec = json_decode((string)$raw, true);
    return is_array($dec) && count($dec) > 0;
}

function hv_calc_progress($s) {
    $fStatus = trim((string)hv_val($s, 'father_status', ''));
    $mStatus = trim((string)hv_val($s, 'mother_status', ''));

    $checks = array(
        hv_has_val($s, 'birth_date'),
        hv_has_val($s, 'nickname') || hv_has_val($s, 'student_phone'),
        hv_has_val($s, 'prev_school_name'),
        hv_has_val($s, 'weight_kg') && hv_has_val($s, 'height_cm'),
        hv_has_val($s, 'blood_group'),
        hv_has_val($s, 'has_chronic_disease'),
        hv_has_val($s, 'cur_addr_no') && hv_has_val($s, 'cur_addr_subdistrict') && hv_has_val($s, 'cur_addr_province'),
        hv_has_arr($s, 'disadvantage_types'),
        hv_has_arr($s, 'disability_types'),
        hv_has_val($s, 'father_name') || ($fStatus !== '' && $fStatus !== 'มีข้อมูลปกติ'),
        hv_has_val($s, 'mother_name') || ($mStatus !== '' && $mStatus !== 'มีข้อมูลปกติ'),
        hv_has_val($s, 'parents_marital_status'),
        hv_has_val($s, 'guardian_name') && hv_has_val($s, 'guardian_phone'),
        hv_has_val($s, 'sibling_type'),
        hv_has_arr($s, 'closest_family_members'),
        hv_has_arr($s, 'consult_targets'),
        hv_has_val($s, 'house_photo_ext'),
        hv_has_val($s, 'housing_status') && hv_has_val($s, 'house_type'),
        hv_has_arr($s, 'household_dependents'),
        hv_has_val($s, 'home_safety') && hv_has_val($s, 'living_with'),
        hv_has_val($s, 'commute_method') && hv_has_val($s, 'commute_distance') && hv_has_val($s, 'commute_duration') && hv_has_val($s, 'commute_safety'),
        hv_has_val($s, 'electricity_source') && hv_has_arr($s, 'drinking_water_sources') && hv_has_arr($s, 'disaster_risks'),
        hv_has_val($s, 'friend_in_name') || hv_has_val($s, 'friend_out_name'),
        hv_has_val($s, 'advisor_prename') && hv_has_val($s, 'advisor_name') && hv_has_val($s, 'advisor_surname') && hv_has_val($s, 'advisor_position') && hv_has_val($s, 'advisor_phone'),
        hv_has_val($s, 'teacher_concern_notes') && hv_has_val($s, 'teacher_summary_notes') && !empty($s['advisor_consent_notified']),
    );

    $total = count($checks);
    $done = 0;
    foreach ($checks as $ok) {
        if ($ok) $done++;
    }
    $photoCount = 0;
    if (hv_has_val($s, 'student_photo')) $photoCount++;
    if (hv_has_val($s, 'house_photo_ext')) $photoCount++;
    if (hv_has_val($s, 'house_photo_int')) $photoCount++;
    $hasAllPhotos = ($photoCount === 3);

    $percent = (int)round(($done / $total) * 100);
    $note = '';
    if ($percent < 50) {
        $fg = '#dc2626';
        $bar = '#ef4444';
    } elseif ($percent < 75) {
        $fg = '#ea580c';
        $bar = '#f97316';
    } elseif ($percent <= 92) {
        $fg = '#a16207';
        $bar = '#eab308';
    } elseif ($hasAllPhotos) {
        $fg = '#15803d';
        $bar = '#16a34a';
        $note = 'ครบสมบูรณ์ (รูปครบ 3/3)';
    } else {
        $fg = '#7e22ce';
        $bar = '#9333ea';
        $note = 'ยังไม่แนบรูปครบ (' . $photoCount . '/3)';
    }

    $isGreen = ($percent > 92 && $hasAllPhotos);

    return array(
        'done' => $done,
        'total' => $total,
        'percent' => $percent,
        'photo_count' => $photoCount,
        'has_all_photos' => $hasAllPhotos,
        'is_green' => $isGreen,
        'note' => $note,
        'fg' => $fg,
        'bar' => $bar,
    );
}

function hv_display_status($s, $prog = null) {
    if ($prog === null) {
        $prog = hv_calc_progress($s);
    }
    $raw = hv_val($s, 'homevisit_status', 'incomplete');
    if ($raw === 'visited' && !empty($prog['is_green'])) {
        return array('key' => 'visited', 'text' => 'ครูเยี่ยมบ้านแล้ว', 'bg' => '#ecfdf5', 'fg' => '#065f46', 'bd' => '#a7f3d0');
    }
    if ((int)$prog['percent'] < 10) {
        return array('key' => 'incomplete', 'text' => 'ยังไม่กรอก', 'bg' => '#f8fafc', 'fg' => '#475569', 'bd' => '#cbd5e1');
    }
    return array('key' => 'in_progress', 'text' => 'กำลังดำเนินการ', 'bg' => '#fffbeb', 'fg' => '#b45309', 'bd' => '#fde68a');
}

function hv_part5_missing($data) {
    $missing = array();
    if (trim((string)hv_val($data, 'advisor_prename', '')) === '') $missing[] = 'คำนำหน้าครูที่ปรึกษา';
    if (trim((string)hv_val($data, 'advisor_name', '')) === '') $missing[] = 'ชื่อครูที่ปรึกษา';
    if (trim((string)hv_val($data, 'advisor_surname', '')) === '') $missing[] = 'นามสกุลครูที่ปรึกษา';
    if (trim((string)hv_val($data, 'advisor_position', '')) === '') $missing[] = 'ตำแหน่งครูที่ปรึกษา';
    if (trim((string)hv_val($data, 'advisor_phone', '')) === '') $missing[] = 'หมายเลขโทรศัพท์ครูที่ปรึกษา';
    if (trim((string)hv_val($data, 'teacher_concern_notes', '')) === '') $missing[] = 'สภาพที่น่าเป็นห่วงและความต้องการจำเป็น';
    if (trim((string)hv_val($data, 'teacher_summary_notes', '')) === '') $missing[] = 'ข้อสรุปจากการเยี่ยมบ้าน';
    if (empty($data['advisor_consent_notified'])) $missing[] = 'เครื่องหมายยืนยันการแจ้งวัตถุประสงค์การขอข้อมูล';
    return $missing;
}

function hv_can_edit($user, $settings) {
    if ($user['status'] === 99) return true;
    if ($user['status'] === 4) return (int)$settings['allow_teacher_edit'] === 1;
    if ($user['status'] === 6) return (int)$settings['allow_student_edit'] === 1;
    return false;
}
`,
  },
  {
    path: 'Homevisit/save.php',
    filename: 'save.php',
    language: 'php',
    title: 'บันทึกข้อมูลแบบปลอดภัย (Whitelist + Prepared Statements)',
    description:
      'บังคับสิทธิ์แก้ไขฟิลด์จากฝั่งเซิร์ฟเวอร์ อัปโหลดไฟล์ภาพอย่างปลอดภัย และรองรับ PHP 5.4–8.4',
    content: `<?php
// Homevisit/save.php
require_once __DIR__ . '/config/auth.php';

$user = hv_require_login($connect);
$settings = hv_get_settings($connect);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.php');
    exit;
}

hv_verify_csrf(hv_val($_POST, 'csrf_token', ''));

if (!hv_can_edit($user, $settings)) {
    http_response_code(403);
    exit('ขณะนี้ผู้ดูแลระบบปิดการแก้ไขข้อมูลสำหรับสิทธิ์ของคุณแล้ว');
}

$studentRowId = isset($_POST['id']) ? (int)$_POST['id'] : 0;
if ($studentRowId <= 0) {
    http_response_code(400);
    exit('ไม่พบรหัสรายการนักเรียน');
}

$stmt = mysqli_prepare($connect, "SELECT * FROM student_main WHERE id = ? LIMIT 1");
if (!$stmt) {
    http_response_code(500);
    exit('ไม่สามารถเตรียมคำสั่ง SQL ได้: ' . hv_e(mysqli_error($connect)));
}
hv_stmt_bind($stmt, 'i', array($studentRowId));
mysqli_stmt_execute($stmt);
$student = hv_stmt_fetch_one($stmt);
mysqli_stmt_close($stmt);

if (!$student || !hv_can_access_student($connect, $user, $student)) {
    http_response_code(403);
    exit('คุณไม่มีสิทธิ์แก้ไขข้อมูลนักเรียนรายนี้');
}

$studentLocked = array('id','student_id','student_number','person_id','prename','name','surname','sex','class_now','room','status','hv_semester','hv_ed_year');
$teacherLocked = array('id','student_id','person_id','prename','name','surname','sex','class_now','room','status','hv_semester','hv_ed_year');

$textFields = array(
    'student_number','person_id','prename','name','surname','class_now','room','sex','student_id','status',
    'hv_semester','hv_ed_year','prename_en','name_en','surname_en','nickname','official_id_number',
    'birth_date','nationality','ethnicity','religion','student_phone',
    'prev_edu_level','prev_gpa','prev_school_name','prev_school_affiliation',
    'prev_school_subdistrict','prev_school_district','prev_school_province','prev_school_phone',
    'weight_kg','height_cm','blood_group','has_chronic_disease','chronic_disease_detail',
    'reg_addr_no','reg_addr_village','reg_addr_moo','reg_addr_subdistrict','reg_addr_district','reg_addr_province','reg_addr_zipcode',
    'cur_addr_no','cur_addr_village','cur_addr_moo','cur_addr_subdistrict','cur_addr_district','cur_addr_province','cur_addr_zipcode',
    'father_status','father_person_id','father_phone','father_prename','father_name','father_surname','father_age','father_occupation','father_income','father_health',
    'mother_status','mother_person_id','mother_phone','mother_prename','mother_name','mother_surname','mother_age','mother_occupation','mother_income','mother_health',
    'parents_marital_status','parents_marital_other',
    'guardian_relation','guardian_relation_other','guardian_person_id','guardian_phone','guardian_prename','guardian_name','guardian_surname',
    'guardian_age','guardian_occupation','guardian_income','guardian_education','guardian_has_disease','guardian_disease_detail',
    'guardian_addr_no','guardian_addr_village','guardian_addr_moo','guardian_addr_subdistrict','guardian_addr_district','guardian_addr_province','guardian_addr_zipcode',
    'sibling_type','birth_order','total_siblings_same_parents','brother_count','sister_count',
    'half_older_sibling_count','half_younger_sibling_count','studying_sibling_count',
    'closest_family_other','consult_relative_detail','consult_hotline_detail','consult_other',
    'housing_status','housing_rent_amount','housing_status_other','house_type','house_type_other',
    'home_safety','home_safety_other','living_with','living_with_guardian_rel','living_with_alone_detail','living_with_other',
    'commute_method','commute_method_other','commute_distance','commute_duration','commute_safety','commute_safety_risk',
    'electricity_source',
    'friend_in_prename','friend_in_name','friend_in_surname','friend_in_nickname','friend_in_class','friend_in_room','friend_in_phone',
    'friend_out_prename','friend_out_name','friend_out_surname','friend_out_nickname','friend_out_phone',
    'advisor_prename','advisor_name','advisor_surname','advisor_position','advisor_phone',
    'teacher_concern_notes','teacher_summary_notes'
);

$teacherOnlyFields = array('teacher_concern_notes','teacher_summary_notes','advisor_prename','advisor_name','advisor_surname','advisor_position','advisor_phone');

$jsonArrayFields = array(
    'disadvantage_types','disability_types','closest_family_members','consult_targets',
    'household_dependents','home_safety_risks','electricity_subtypes','drinking_water_sources','disaster_risks'
);

$updates = array();
$types = '';
$params = array();

foreach ($textFields as $field) {
    if ($user['status'] === 6 && in_array($field, $studentLocked, true)) continue;
    if ($user['status'] === 4 && in_array($field, $teacherLocked, true)) continue;
    if ($user['status'] === 6 && in_array($field, $teacherOnlyFields, true)) continue;
    if (array_key_exists($field, $_POST)) {
        $val = trim((string)$_POST[$field]);
        if (in_array($field, array('birth_date','weight_kg','height_cm'), true) && $val === '') {
            $val = null;
        }
        $updates[] = "\`{$field}\` = ?";
        $types .= 's';
        $params[] = $val;
    }
}

$presentCheckboxes = (isset($_POST['hv_checkbox_present']) && is_array($_POST['hv_checkbox_present']))
    ? array_map('strval', $_POST['hv_checkbox_present'])
    : array();

foreach ($jsonArrayFields as $field) {
    if (array_key_exists($field, $_POST) && is_array($_POST[$field])) {
        $arr = array_values(array_map('strval', $_POST[$field]));
        $updates[] = "\`{$field}\` = ?";
        $types .= 's';
        $params[] = json_encode($arr, JSON_UNESCAPED_UNICODE);
    } elseif (in_array($field, $presentCheckboxes, true)) {
        $updates[] = "\`{$field}\` = ?";
        $types .= 's';
        $params[] = '[]';
    }
}

function hv_handle_image_upload($inputName, $prefix) {
    if (empty($_FILES[$inputName]) || $_FILES[$inputName]['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }
    if ($_FILES[$inputName]['error'] !== UPLOAD_ERR_OK) {
        return null;
    }
    if ($_FILES[$inputName]['size'] > 5 * 1024 * 1024) {
        exit('ขนาดไฟล์รูปภาพต้องไม่เกิน 5 MB');
    }

    $mime = '';
    if (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime = finfo_file($finfo, $_FILES[$inputName]['tmp_name']);
        finfo_close($finfo);
    } elseif (function_exists('getimagesize')) {
        $info = @getimagesize($_FILES[$inputName]['tmp_name']);
        $mime = ($info && isset($info['mime'])) ? $info['mime'] : '';
    }

    $allowed = array(
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    );
    if (!isset($allowed[$mime])) {
        exit('รองรับเฉพาะไฟล์รูปภาพ JPG, PNG หรือ WebP เท่านั้น');
    }

    $uploadDir = __DIR__ . '/uploads';
    if (!is_dir($uploadDir)) {
        @mkdir($uploadDir, 0755, true);
    }

    $filename = $prefix . '_' . date('Ymd_His') . '_' . hv_random_hex(6) . '.' . $allowed[$mime];
    $dest = $uploadDir . '/' . $filename;
    if (!move_uploaded_file($_FILES[$inputName]['tmp_name'], $dest)) {
        exit('ไม่สามารถบันทึกไฟล์รูปภาพได้ กรุณาตรวจสอบสิทธิ์โฟลเดอร์ uploads/');
    }
    return $filename;
}

$photoMap = array('student_photo' => 'stu', 'house_photo_ext' => 'ext', 'house_photo_int' => 'int');
foreach ($photoMap as $photoField => $prefix) {
    $newFile = hv_handle_image_upload($photoField, $prefix . '_' . $studentRowId);
    if ($newFile !== null) {
        $updates[] = "\`{$photoField}\` = ?";
        $types .= 's';
        $params[] = $newFile;
    }
}

if ($user['status'] === 6) {
    $updates[] = "\`student_saved_at\` = NOW()";
    if (hv_val($student, 'homevisit_status', 'incomplete') === 'incomplete') {
        $updates[] = "\`homevisit_status\` = 'student_done'";
    }
} else {
    $missingPart5 = hv_part5_missing($_POST);
    if (!empty($missingPart5)) {
        http_response_code(400);
        echo '<!doctype html><html lang="th"><head><meta charset="UTF-8"><title>กรอกข้อมูลตอนที่ 5 ไม่ครบ</title></head>';
        echo '<body style="font-family:sans-serif;background:#f1f5f9;padding:30px;color:#0f172a;">';
        echo '<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #fecaca;border-radius:10px;padding:20px;">';
        echo '<h3 style="margin-top:0;color:#b91c1c;">ไม่สามารถบันทึกได้: กรุณากรอกข้อมูลตอนที่ 5 ให้ครบทุกช่อง</h3>';
        echo '<ul style="line-height:1.8;">';
        foreach ($missingPart5 as $mLabel) {
            echo '<li>' . hv_e($mLabel) . '</li>';
        }
        echo '</ul>';
        echo '<a href="javascript:history.back()" style="display:inline-block;margin-top:10px;padding:8px 16px;background:#1e3a5f;color:#fff;text-decoration:none;border-radius:6px;">ย้อนกลับไปแก้ไข</a>';
        echo '</div></body></html>';
        exit;
    }

    $consent = isset($_POST['advisor_consent_notified']) ? 1 : 0;
    $updates[] = "\`advisor_consent_notified\` = ?";
    $types .= 'i';
    $params[] = $consent;

    $updates[] = "\`teacher_saved_at\` = NOW()";
    $updates[] = "\`teacher_saved_by\` = ?";
    $types .= 's';
    $params[] = $user['person_id'];
    $updates[] = "\`homevisit_status\` = 'visited'";
}

if (!empty($updates)) {
    $sql = "UPDATE student_main SET " . implode(', ', $updates) . " WHERE id = ? LIMIT 1";
    $types .= 'i';
    $params[] = $studentRowId;

    $stmt = mysqli_prepare($connect, $sql);
    if (!$stmt) {
        http_response_code(500);
        exit('บันทึกข้อมูลไม่สำเร็จ (กรุณาตรวจสอบว่าได้รันไฟล์ homevisit_migration.sql แล้ว): ' . hv_e(mysqli_error($connect)));
    }
    hv_stmt_bind($stmt, $types, $params);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
}

header('Location: form.php?id=' . $studentRowId . '&saved=1');
exit;
`,
  },
  {
    path: 'Homevisit/admin_actions.php',
    filename: 'admin_actions.php',
    language: 'php',
    title: 'คำสั่งจัดการสำหรับ Admin (เปิด/ปิดการแก้ไข เพิ่ม ลบ)',
    description:
      'เปิด-ปิดสิทธิ์การแก้ไขข้อมูลของนักเรียน/ครู เพิ่มนักเรียนใหม่ และลบข้อมูล จำกัดเฉพาะสถานะ 99 (รองรับ PHP 5.4–8.4)',
    content: `<?php
// Homevisit/admin_actions.php
require_once __DIR__ . '/config/auth.php';

$user = hv_require_login($connect);
if ($user['status'] !== 99) {
    http_response_code(403);
    exit('สงวนสิทธิ์เฉพาะผู้ดูแลระบบ (สถานะ 99) เท่านั้น');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.php');
    exit;
}

hv_verify_csrf(hv_val($_POST, 'csrf_token', ''));
$action = (string)hv_val($_POST, 'action', '');

if ($action === 'update_settings') {
    $allowStudent = isset($_POST['allow_student_edit']) ? 1 : 0;
    $allowTeacher = isset($_POST['allow_teacher_edit']) ? 1 : 0;
    $semester = trim((string)hv_val($_POST, 'semester', '1'));
    $edYear = trim((string)hv_val($_POST, 'ed_year', '2569'));
    $affiliation = trim((string)hv_val($_POST, 'school_affiliation', ''));

    $stmt = mysqli_prepare(
        $connect,
        "UPDATE homevisit_settings
         SET allow_student_edit = ?, allow_teacher_edit = ?, semester = ?, ed_year = ?, school_affiliation = ?, updated_by = ?, updated_at = NOW()
         WHERE id = 1"
    );
    if (!$stmt) {
        http_response_code(500);
        exit('เกิดข้อผิดพลาดในการบันทึกตั้งค่า: ' . hv_e(mysqli_error($connect)));
    }
    hv_stmt_bind($stmt, 'iissss', array($allowStudent, $allowTeacher, $semester, $edYear, $affiliation, $user['person_id']));
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
    header('Location: index.php?tab=settings&saved=1');
    exit;
}

if ($action === 'apply_term_all') {
    $semester = trim((string)hv_val($_POST, 'semester', ''));
    $edYear = trim((string)hv_val($_POST, 'ed_year', ''));
    if ($semester === '' || $edYear === '') {
        http_response_code(400);
        exit('กรุณาระบุภาคเรียนและปีการศึกษาให้ครบถ้วน');
    }

    $stmt1 = mysqli_prepare(
        $connect,
        "UPDATE homevisit_settings SET semester = ?, ed_year = ?, updated_by = ?, updated_at = NOW() WHERE id = 1"
    );
    if ($stmt1) {
        hv_stmt_bind($stmt1, 'sss', array($semester, $edYear, $user['person_id']));
        mysqli_stmt_execute($stmt1);
        mysqli_stmt_close($stmt1);
    }

    $stmt2 = mysqli_prepare(
        $connect,
        "UPDATE student_main SET hv_semester = ?, hv_ed_year = ?"
    );
    if (!$stmt2) {
        http_response_code(500);
        exit('ไม่สามารถอัปเดตภาคเรียน/ปีการศึกษาให้นักเรียนทั้งหมดได้: ' . hv_e(mysqli_error($connect)));
    }
    hv_stmt_bind($stmt2, 'ss', array($semester, $edYear));
    mysqli_stmt_execute($stmt2);
    $affected = mysqli_stmt_affected_rows($stmt2);
    mysqli_stmt_close($stmt2);

    header('Location: index.php?tab=settings&term_updated=1&cnt=' . (int)max(0, $affected));
    exit;
}

if ($action === 'add_student') {
    $studentId = trim((string)hv_val($_POST, 'student_id', ''));
    $studentNo = (int)hv_val($_POST, 'student_number', 1);
    $prename = trim((string)hv_val($_POST, 'prename', 'เด็กชาย'));
    $name = trim((string)hv_val($_POST, 'name', ''));
    $surname = trim((string)hv_val($_POST, 'surname', ''));
    $personId = preg_replace('/\\D/', '', (string)hv_val($_POST, 'person_id', ''));
    $sex = (int)hv_val($_POST, 'sex', 1);
    $classNow = (int)hv_val($_POST, 'class_now', 10);
    $room = (int)hv_val($_POST, 'room', 1);

    $stmt = mysqli_prepare(
        $connect,
        "INSERT INTO student_main (student_id, student_number, prename, name, surname, person_id, sex, class_now, room, status, officer, rec_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, CURDATE())"
    );
    if (!$stmt) {
        http_response_code(500);
        exit('ไม่สามารถเพิ่มนักเรียนได้: ' . hv_e(mysqli_error($connect)));
    }
    hv_stmt_bind($stmt, 'sissssiiis', array($studentId, $studentNo, $prename, $name, $surname, $personId, $sex, $classNow, $room, $user['person_id']));
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);
    header('Location: index.php?added=1');
    exit;
}

if ($action === 'delete_student') {
    $id = (int)hv_val($_POST, 'id', 0);
    if ($id > 0) {
        $stmt = mysqli_prepare($connect, "DELETE FROM student_main WHERE id = ? LIMIT 1");
        if ($stmt) {
            hv_stmt_bind($stmt, 'i', array($id));
            mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
        }
    }
    header('Location: index.php?deleted=1');
    exit;
}

header('Location: index.php');
exit;
`,
  },
  {
    path: 'Homevisit/index.php',
    filename: 'index.php',
    language: 'php',
    title: 'หน้าหลักโมดูล Homevisit (ครบสำหรับ Admin 99 / ครู 4 / นักเรียน 6)',
    description:
      'นักเรียน (6) เข้าแบบฟอร์มตนเองทันที ครู (4) เห็นเฉพาะห้องที่ปรึกษาตาม student_check_permission พร้อมค้นหา/พิมพ์ทั้งห้อง และ Admin (99) ตั้งค่า เพิ่ม/ลบ และจัดการข้อมูลได้ทั้งหมด (รองรับ PHP 5.4–8.4)',
    content: `<?php
// Homevisit/index.php
require_once __DIR__ . '/config/auth.php';

$user = hv_require_login($connect);
$settings = hv_get_settings($connect);

// นักเรียน (6) เปิดเฉพาะข้อมูลตนเอง
if ($user['status'] === 6) {
    $found = hv_find_student_for_user($connect, $user);
    if (!$found['row']) {
        http_response_code(404);
        hv_render_student_not_found($user, $found);
    }
    header('Location: form.php?id=' . (int)$found['row']['id']);
    exit;
}

$searchQ = trim((string)hv_val($_GET, 'q', ''));
$filterClass = (isset($_GET['class_now']) && $_GET['class_now'] !== '') ? (int)$_GET['class_now'] : 0;
$filterRoom = (isset($_GET['room']) && $_GET['room'] !== '') ? (int)$_GET['room'] : 0;
$filterStatus = trim((string)hv_val($_GET, 'hv_status', ''));

$teacherRooms = array();
$where = array('status = 0');
$types = '';
$params = array();

if ($user['status'] === 4) {
    $teacherRooms = hv_get_teacher_rooms($connect, $user['person_id']);
    if (empty($teacherRooms)) {
        $where[] = '1 = 0';
    } else {
        $roomConds = array();
        foreach ($teacherRooms as $r) {
            $roomConds[] = '(class_now = ? AND room = ?)';
            $types .= 'ii';
            $params[] = (int)$r['class_now'];
            $params[] = (int)$r['room_now'];
        }
        $where[] = '(' . implode(' OR ', $roomConds) . ')';
    }
}

if ($filterClass > 0) {
    $where[] = 'class_now = ?';
    $types .= 'i';
    $params[] = $filterClass;
}
if ($filterRoom > 0) {
    $where[] = 'room = ?';
    $types .= 'i';
    $params[] = $filterRoom;
}
if ($filterStatus === 'student_done') {
    $filterStatus = 'in_progress';
}
if ($searchQ !== '') {
    $like = '%' . $searchQ . '%';
    $where[] = '(student_id LIKE ? OR name LIKE ? OR surname LIKE ? OR person_id LIKE ?)';
    $types .= 'ssss';
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
}

$sql = "SELECT *
        FROM student_main
        WHERE " . implode(' AND ', $where) . "
        ORDER BY class_now ASC, room ASC, student_number ASC";

$stmt = mysqli_prepare($connect, $sql);
if (!$stmt) {
    http_response_code(500);
    exit('เกิดข้อผิดพลาดในการดึงข้อมูล (กรุณาตรวจสอบว่าได้รัน homevisit_migration.sql ในฐานข้อมูล smss แล้ว): ' . hv_e(mysqli_error($connect)));
}
if ($types !== '') {
    hv_stmt_bind($stmt, $types, $params);
}
mysqli_stmt_execute($stmt);
$allMatchedStudents = hv_stmt_fetch_all($stmt);
mysqli_stmt_close($stmt);

$statTotal = 0;
$statVisited = 0;
$statInProgress = 0;
$statIncomplete = 0;
$sumPercent = 0;
$progressMap = array();
$statusMap = array();
$students = array();
foreach ($allMatchedStudents as $st) {
    $prog = hv_calc_progress($st);
    $disp = hv_display_status($st, $prog);
    $progressMap[(int)$st['id']] = $prog;
    $statusMap[(int)$st['id']] = $disp;

    if (in_array($filterStatus, array('visited','in_progress','incomplete'), true) && $disp['key'] !== $filterStatus) {
        continue;
    }
    $students[] = $st;
    $statTotal++;
    $sumPercent += $prog['percent'];
    if ($disp['key'] === 'visited') { $statVisited++; }
    elseif ($disp['key'] === 'in_progress') { $statInProgress++; }
    else { $statIncomplete++; }
}
$statAvgPercent = $statTotal > 0 ? (int)round($sumPercent / $statTotal) : 0;

$roleLabel = ($user['status'] === 99) ? 'ผู้ดูแลระบบ (Admin)' : 'ครูที่ปรึกษา';
$csrf = hv_csrf_token();
?>
<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ระบบเยี่ยมบ้านนักเรียน — <?= hv_e($user['school_name']) ?></title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Sarabun', sans-serif; background:#f1f5f9; color:#0f172a; margin:0; padding:18px; }
    .container { max-width:1200px; margin:0 auto; }
    .card { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:18px; margin-bottom:14px; }
    .row { display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between; }
    .stats { display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:12px; margin-bottom:14px; }
    .stat { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:14px 16px; }
    .stat .lbl { font-size:13px; color:#64748b; }
    .stat .num { font-size:26px; font-weight:700; margin-top:2px; }
    .filter-grid { display:grid; grid-template-columns:2fr 1fr 1fr 1fr auto; gap:10px; align-items:end; }
    @media (max-width:860px) { .filter-grid { grid-template-columns:1fr 1fr; } }
    label { display:block; font-size:13px; font-weight:600; color:#334155; margin-bottom:4px; }
    input[type=text], input[type=number], select { width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:6px; font-family:inherit; font-size:14px; }
    .btn { display:inline-block; padding:7px 14px; border-radius:6px; text-decoration:none; font-size:14px; font-weight:600; background:#1e3a5f; color:#fff; border:1px solid #1e3a5f; cursor:pointer; font-family:inherit; }
    .btn-outline { background:#fff; color:#1e3a5f; border:1px solid #cbd5e1; }
    .btn-danger { background:#fff; color:#b91c1c; border:1px solid #fecaca; }
    .btn-sm { padding:5px 10px; font-size:13px; }
    .notice { padding:10px 14px; border-radius:8px; margin-bottom:14px; font-size:14px; }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; font-size:14px; min-width:860px; }
    th, td { border-bottom:1px solid #e2e8f0; padding:9px 8px; text-align:left; vertical-align:middle; }
    th { background:#f8fafc; font-weight:700; color:#334155; white-space:nowrap; }
    .badge { display:inline-block; padding:2px 9px; border-radius:999px; font-size:12px; font-weight:600; border:1px solid; white-space:nowrap; }
    .prog-wrap { min-width:96px; }
    .prog-top { display:flex; justify-content:space-between; font-size:12px; font-weight:700; margin-bottom:3px; }
    .prog-bar { width:100%; height:7px; background:#e2e8f0; border-radius:999px; overflow:hidden; }
    .prog-fill { height:100%; border-radius:999px; }
    .modal-bg { display:none; position:fixed; inset:0; background:rgba(15,23,42,.5); z-index:50; align-items:center; justify-content:center; padding:16px; }
    .modal-bg.open { display:flex; }
    .modal { background:#fff; border-radius:12px; max-width:560px; width:100%; padding:20px; border:1px solid #e2e8f0; }
    .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  </style>
</head>
<body>
<div class="container">
  <div class="card row">
    <div>
      <h2 style="margin:0;color:#0f172a;">ระบบเยี่ยมบ้านนักเรียน (Homevisit)</h2>
      <div style="font-size:14px;color:#475569;margin-top:2px;">
        <?= hv_e($user['prename'] . $user['name'] . ' ' . $user['surname']) ?> · <b><?= hv_e($roleLabel) ?></b> · <?= hv_e($user['school_name']) ?>
      </div>
      <?php if ($user['status'] === 4): ?>
        <div style="font-size:13px;color:#0369a1;margin-top:4px;">
          <?php if (empty($teacherRooms)): ?>
            ยังไม่ได้รับสิทธิ์ห้องที่ปรึกษาในตาราง student_check_permission
          <?php else: ?>
            ห้องที่ปรึกษาที่ดูแล:
            <?php
            $roomLabels = array();
            foreach ($teacherRooms as $tr) {
                $roomLabels[] = hv_class_label((int)$tr['class_now']) . '/' . (int)$tr['room_now'];
            }
            echo hv_e(implode(', ', array_unique($roomLabels)));
            ?>
          <?php endif; ?>
        </div>
      <?php endif; ?>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <a class="btn btn-outline" href="school_report.php">ภาพรวมทั้งโรงเรียน</a>
      <a class="btn btn-outline" href="special_report.php">รายงานเงื่อนไขพิเศษ</a>
      <?php if ($user['status'] === 99): ?>
        <a class="btn btn-outline" style="color:#15803d;border-color:#86efac;" href="export_all_csv.php">ส่งออก CSV ข้อมูลทั้งหมด (Admin)</a>
        <button type="button" class="btn" onclick="openModal('addModal')">+ เพิ่มนักเรียน</button>
      <?php endif; ?>
      <a class="btn btn-outline" href="print_pdf.php?class_now=<?= (int)$filterClass ?>&room=<?= (int)$filterRoom ?>" target="_blank">พิมพ์รายงานที่กรอง (A4)</a>
      <a class="btn btn-outline" href="../">Back</a>
      <a class="btn btn-danger" href="logout.php">Logout</a>
    </div>
  </div>

  <?php if (!empty($_GET['saved'])): ?>
    <div class="notice" style="background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;">บันทึกการตั้งค่าระบบเรียบร้อยแล้ว</div>
  <?php elseif (!empty($_GET['term_updated'])): ?>
    <div class="notice" style="background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;">อัปเดตภาคเรียนและปีการศึกษาให้นักเรียนทั้งหมดพร้อมกันเรียบร้อยแล้ว</div>
  <?php elseif (!empty($_GET['added'])): ?>
    <div class="notice" style="background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;">เพิ่มข้อมูลนักเรียนใหม่เรียบร้อยแล้ว</div>
  <?php elseif (!empty($_GET['deleted'])): ?>
    <div class="notice" style="background:#fffbeb;border:1px solid #fde68a;color:#92400e;">ลบข้อมูลนักเรียนเรียบร้อยแล้ว</div>
  <?php endif; ?>

  <div class="stats">
    <div class="stat"><div class="lbl">นักเรียนทั้งหมด (ตามตัวกรอง)</div><div class="num"><?= $statTotal ?></div></div>
    <div class="stat"><div class="lbl">ครูเยี่ยมบ้านแล้ว</div><div class="num" style="color:#059669;"><?= $statVisited ?></div></div>
    <div class="stat"><div class="lbl">กำลังดำเนินการ</div><div class="num" style="color:#b45309;"><?= $statInProgress ?></div></div>
    <div class="stat"><div class="lbl">ยังไม่กรอก</div><div class="num" style="color:#64748b;"><?= $statIncomplete ?></div></div>
    <div class="stat"><div class="lbl">ความคืบหน้าเฉลี่ย</div><div class="num" style="color:#1e3a5f;"><?= $statAvgPercent ?>%</div></div>
  </div>

  <?php if ($user['status'] === 99): ?>
  <div class="card">
    <form method="post" action="admin_actions.php">
      <input type="hidden" name="csrf_token" value="<?= hv_e($csrf) ?>">
      <input type="hidden" name="action" value="update_settings">
      <div style="font-weight:700;margin-bottom:10px;color:#1e3a5f;">ตั้งค่าระบบและสิทธิ์การแก้ไข (Admin)</div>
      <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:end;">
        <label style="display:flex;gap:6px;align-items:center;font-weight:600;margin:0;cursor:pointer;">
          <input type="checkbox" name="allow_student_edit" value="1" <?= (int)$settings['allow_student_edit'] === 1 ? 'checked' : '' ?>> เปิดให้นักเรียนแก้ไข
        </label>
        <label style="display:flex;gap:6px;align-items:center;font-weight:600;margin:0;cursor:pointer;">
          <input type="checkbox" name="allow_teacher_edit" value="1" <?= (int)$settings['allow_teacher_edit'] === 1 ? 'checked' : '' ?>> เปิดให้ครูแก้ไข
        </label>
        <div style="width:90px;"><label>ภาคเรียน</label><input type="text" name="semester" value="<?= hv_e(hv_val($settings,'semester','1')) ?>"></div>
        <div style="width:100px;"><label>ปีการศึกษา</label><input type="text" name="ed_year" value="<?= hv_e(hv_val($settings,'ed_year','2569')) ?>"></div>
        <div style="min-width:220px;flex:1;"><label>สังกัดโรงเรียน (หัวรายงาน PDF)</label><input type="text" name="school_affiliation" value="<?= hv_e(hv_val($settings,'school_affiliation','')) ?>" placeholder="เช่น สพม. ..."></div>
        <button type="submit" class="btn">บันทึกการตั้งค่า</button>
      </div>
    </form>
    <hr style="border:0;border-top:1px solid #e2e8f0;margin:14px 0;">
    <form method="post" action="admin_actions.php">
      <input type="hidden" name="csrf_token" value="<?= hv_e($csrf) ?>">
      <input type="hidden" name="action" value="apply_term_all">
      <div style="font-weight:700;margin-bottom:6px;color:#0f172a;">แก้ไขภาคเรียนและปีการศึกษาให้นักเรียนทั้งหมดพร้อมกัน (เฉพาะ Admin)</div>
      <div style="font-size:13px;color:#64748b;margin-bottom:10px;">นักเรียนและครูไม่สามารถแก้ไขภาคเรียน/ปีการศึกษาเองได้ เมื่อกดปุ่มนี้ระบบจะอัปเดตให้ข้อมูลนักเรียนทุกคนในตาราง student_main ทันที</div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:end;">
        <div style="width:100px;"><label>ภาคเรียนใหม่</label><input type="text" name="semester" value="<?= hv_e(hv_val($settings,'semester','1')) ?>" required></div>
        <div style="width:120px;"><label>ปีการศึกษาใหม่</label><input type="text" name="ed_year" value="<?= hv_e(hv_val($settings,'ed_year','2569')) ?>" required></div>
        <button type="submit" class="btn" style="background:#0f766e;border-color:#0f766e;">อัปเดตให้นักเรียนทั้งหมดพร้อมกัน</button>
      </div>
    </form>
  </div>
  <?php endif; ?>

  <form class="card" method="get" action="index.php">
    <div class="filter-grid">
      <div>
        <label>ค้นหา (ชื่อ / นามสกุล / รหัสนักเรียน / เลข 13 หลัก)</label>
        <input type="text" name="q" value="<?= hv_e($searchQ) ?>" placeholder="พิมพ์คำค้น...">
      </div>
      <div>
        <label>ระดับชั้น</label>
        <select name="class_now">
          <option value="">ทั้งหมด</option>
          <?php for ($c = 10; $c <= 15; $c++): ?>
            <option value="<?= $c ?>" <?= $filterClass === $c ? 'selected' : '' ?>><?= hv_e(hv_class_label($c)) ?></option>
          <?php endfor; ?>
        </select>
      </div>
      <div>
        <label>ห้อง</label>
        <input type="number" name="room" min="1" max="30" value="<?= $filterRoom > 0 ? $filterRoom : '' ?>" placeholder="ทุกห้อง">
      </div>
      <div>
        <label>สถานะ</label>
        <select name="hv_status">
          <option value="">ทุกสถานะ</option>
          <option value="visited" <?= $filterStatus === 'visited' ? 'selected' : '' ?>>ครูเยี่ยมบ้านแล้ว</option>
          <option value="in_progress" <?= $filterStatus === 'in_progress' ? 'selected' : '' ?>>กำลังดำเนินการ</option>
          <option value="incomplete" <?= $filterStatus === 'incomplete' ? 'selected' : '' ?>>ยังไม่กรอก</option>
        </select>
      </div>
      <div style="display:flex;gap:6px;">
        <button type="submit" class="btn">ค้นหา</button>
        <a class="btn btn-outline" href="index.php">ล้าง</a>
      </div>
    </div>
  </form>

  <div class="card">
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ชั้น/ห้อง</th>
            <th>เลขที่</th>
            <th>รหัส</th>
            <th>เลข 13 หลัก</th>
            <th>ชื่อ-สกุล</th>
            <th>สถานะ</th>
            <th>ความคืบหน้า</th>
            <th>ครูล่าสุด</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          <?php if (empty($students)): ?>
            <tr><td colspan="9" style="text-align:center;color:#64748b;padding:24px;">ไม่พบข้อมูลนักเรียนตามเงื่อนไขที่เลือก</td></tr>
          <?php endif; ?>
          <?php foreach ($students as $s):
            $prog = isset($progressMap[(int)$s['id']]) ? $progressMap[(int)$s['id']] : hv_calc_progress($s);
            $bd = isset($statusMap[(int)$s['id']]) ? $statusMap[(int)$s['id']] : hv_display_status($s, $prog);
          ?>
          <tr>
            <td><b><?= hv_e(hv_class_label((int)$s['class_now']) . '/' . $s['room']) ?></b></td>
            <td><?= (int)$s['student_number'] ?></td>
            <td><?= hv_e($s['student_id']) ?></td>
            <td style="font-family:monospace;font-size:13px;"><?= hv_e(hv_val($s,'person_id')) ?></td>
            <td><?= hv_e($s['prename'] . $s['name'] . ' ' . $s['surname']) ?></td>
            <td><span class="badge" style="background:<?= $bd['bg'] ?>;color:<?= $bd['fg'] ?>;border-color:<?= $bd['bd'] ?>;"><?= hv_e($bd['text']) ?></span></td>
            <td class="prog-wrap" title="<?= hv_e($prog['note'] !== '' ? $prog['note'] : 'รูปภาพ ' . $prog['photo_count'] . '/3') ?>">
              <div class="prog-top" style="color:<?= $prog['fg'] ?>;"><span><?= $prog['percent'] ?>%</span><span style="color:#64748b;font-weight:400;"><?= $prog['done'] ?>/<?= $prog['total'] ?></span></div>
              <div class="prog-bar"><div class="prog-fill" style="width:<?= $prog['percent'] ?>%;background:<?= $prog['bar'] ?>;"></div></div>
              <?php if ($prog['percent'] > 92 && !$prog['has_all_photos']): ?>
                <div style="font-size:11px;color:#7e22ce;margin-top:2px;">รูป <?= (int)$prog['photo_count'] ?>/3</div>
              <?php endif; ?>
            </td>
            <td style="font-size:12px;color:#475569;white-space:nowrap;"><?= hv_e(!empty($s['teacher_saved_at']) ? $s['teacher_saved_at'] : '-') ?></td>
            <td style="white-space:nowrap;">
              <a class="btn btn-outline btn-sm" href="form.php?id=<?= (int)$s['id'] ?>">แก้ไข/ดู</a>
              <a class="btn btn-sm" href="print_pdf.php?id=<?= (int)$s['id'] ?>" target="_blank">PDF A4</a>
              <?php if ($user['status'] === 99): ?>
                <button type="button" class="btn btn-danger btn-sm" data-id="<?= (int)$s['id'] ?>" data-name="<?= hv_e($s['prename'] . $s['name'] . ' ' . $s['surname']) ?>" onclick="askDelete(this)">ลบ</button>
              <?php endif; ?>
            </td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>

<?php if ($user['status'] === 99): ?>
<div id="addModal" class="modal-bg">
  <form class="modal" method="post" action="admin_actions.php">
    <input type="hidden" name="csrf_token" value="<?= hv_e($csrf) ?>">
    <input type="hidden" name="action" value="add_student">
    <h3 style="margin:0 0 12px;">เพิ่มนักเรียนใหม่</h3>
    <div class="form-grid">
      <div><label>เลขประจำตัวนักเรียน *</label><input type="text" name="student_id" required></div>
      <div><label>เลขประชาชน 13 หลัก *</label><input type="text" name="person_id" maxlength="13" required></div>
      <div>
        <label>คำนำหน้า</label>
        <select name="prename"><option>เด็กชาย</option><option>เด็กหญิง</option><option>นาย</option><option>นางสาว</option></select>
      </div>
      <div>
        <label>เพศ</label>
        <select name="sex"><option value="1">ชาย</option><option value="2">หญิง</option></select>
      </div>
      <div><label>ชื่อ *</label><input type="text" name="name" required></div>
      <div><label>นามสกุล *</label><input type="text" name="surname" required></div>
      <div>
        <label>ระดับชั้น</label>
        <select name="class_now">
          <?php for ($c = 10; $c <= 15; $c++): ?><option value="<?= $c ?>"><?= hv_e(hv_class_label($c)) ?></option><?php endfor; ?>
        </select>
      </div>
      <div><label>ห้อง / เลขที่</label><div style="display:flex;gap:6px;"><input type="number" name="room" min="1" value="1" required><input type="number" name="student_number" min="1" value="1" required></div></div>
    </div>
    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">
      <button type="button" class="btn btn-outline" onclick="closeModal('addModal')">ยกเลิก</button>
      <button type="submit" class="btn">บันทึกนักเรียนใหม่</button>
    </div>
  </form>
</div>

<div id="delModal" class="modal-bg">
  <form class="modal" method="post" action="admin_actions.php" style="max-width:420px;">
    <input type="hidden" name="csrf_token" value="<?= hv_e($csrf) ?>">
    <input type="hidden" name="action" value="delete_student">
    <input type="hidden" name="id" id="delId" value="0">
    <h3 style="margin:0 0 8px;color:#b91c1c;">ยืนยันการลบข้อมูลนักเรียน</h3>
    <p id="delText" style="font-size:14px;color:#334155;margin:0 0 16px;"></p>
    <div style="display:flex;justify-content:flex-end;gap:8px;">
      <button type="button" class="btn btn-outline" onclick="closeModal('delModal')">ยกเลิก</button>
      <button type="submit" class="btn" style="background:#b91c1c;border-color:#b91c1c;">ยืนยันลบ</button>
    </div>
  </form>
</div>
<?php endif; ?>

<script>
function openModal(id) { var el = document.getElementById(id); if (el) el.className = 'modal-bg open'; }
function closeModal(id) { var el = document.getElementById(id); if (el) el.className = 'modal-bg'; }
function askDelete(btn) {
  document.getElementById('delId').value = btn.getAttribute('data-id');
  document.getElementById('delText').innerText = 'ต้องการลบข้อมูลของ "' + btn.getAttribute('data-name') + '" ออกจากตาราง student_main ใช่หรือไม่?';
  openModal('delModal');
}
</script>
</body>
</html>
`,
  },
  {
    path: 'Homevisit/school_report.php',
    filename: 'school_report.php',
    language: 'php',
    title: 'รายงานภาพรวมทั้งโรงเรียน (ครูและ Admin ดูได้ทั้งโรงเรียน)',
    description:
      'แสดงสรุปสถิติทั้งโรงเรียน รายงานแยกตามระดับชั้น/ห้องเรียน สืบค้นรายบุคคลตามเลขประจำตัว ระดับชั้น ห้องเรียน สถานะ และแสดง % ความคืบหน้า โดยครูดูได้อย่างเดียวสำหรับห้องที่ไม่ได้เป็นที่ปรึกษา (รองรับ PHP 5.4–8.4)',
    content: `<?php
// Homevisit/school_report.php
require_once __DIR__ . '/config/auth.php';

$user = hv_require_login($connect);
if ($user['status'] === 6) {
    http_response_code(403);
    exit('นักเรียนไม่สามารถเข้าถึงหน้ารายงานภาพรวมทั้งโรงเรียนได้');
}

$settings = hv_get_settings($connect);
$teacherRooms = ($user['status'] === 4) ? hv_get_teacher_rooms($connect, $user['person_id']) : array();
$advisoryMap = array();
foreach ($teacherRooms as $tr) {
    $advisoryMap[(int)$tr['class_now'] . '-' . (int)$tr['room_now']] = true;
}

$searchQ = trim((string)hv_val($_GET, 'q', ''));
$filterClass = (isset($_GET['class_now']) && $_GET['class_now'] !== '') ? (int)$_GET['class_now'] : 0;
$filterRoom = (isset($_GET['room']) && $_GET['room'] !== '') ? (int)$_GET['room'] : 0;
$filterStatus = trim((string)hv_val($_GET, 'hv_status', ''));

// ดึงภาพรวมทั้งโรงเรียนสำหรับสรุป KPI และแยกตามห้อง
$allRes = mysqli_query($connect, "SELECT * FROM student_main WHERE status = 0 ORDER BY class_now ASC, room ASC, student_number ASC");
$allStudents = array();
if ($allRes) {
    while ($row = mysqli_fetch_assoc($allRes)) {
        $allStudents[] = $row;
    }
    mysqli_free_result($allRes);
}

if ($filterStatus === 'student_done') {
    $filterStatus = 'in_progress';
}
$schoolTotal = count($allStudents);
$schoolVisited = 0;
$schoolInProgress = 0;
$schoolIncomplete = 0;
$schoolSumPct = 0;
$roomStats = array();
$progressMap = array();
$statusMap = array();

foreach ($allStudents as $st) {
    $prog = hv_calc_progress($st);
    $disp = hv_display_status($st, $prog);
    $progressMap[(int)$st['id']] = $prog;
    $statusMap[(int)$st['id']] = $disp;
    $schoolSumPct += $prog['percent'];

    if ($disp['key'] === 'visited') { $schoolVisited++; }
    elseif ($disp['key'] === 'in_progress') { $schoolInProgress++; }
    else { $schoolIncomplete++; }

    $rk = (int)$st['class_now'] . '-' . (int)$st['room'];
    if (!isset($roomStats[$rk])) {
        $roomStats[$rk] = array(
            'class_now' => (int)$st['class_now'],
            'room' => (int)$st['room'],
            'total' => 0,
            'visited' => 0,
            'in_progress' => 0,
            'incomplete' => 0,
            'sum_pct' => 0,
            'all_photos' => 0,
        );
    }
    $roomStats[$rk]['total']++;
    $roomStats[$rk]['sum_pct'] += $prog['percent'];
    if ($prog['has_all_photos']) { $roomStats[$rk]['all_photos']++; }
    if ($disp['key'] === 'visited') { $roomStats[$rk]['visited']++; }
    elseif ($disp['key'] === 'in_progress') { $roomStats[$rk]['in_progress']++; }
    else { $roomStats[$rk]['incomplete']++; }
}
$schoolAvgPct = $schoolTotal > 0 ? (int)round($schoolSumPct / $schoolTotal) : 0;

// กรองรายการตามคำค้นหา
$filtered = array();
$qLower = function_exists('mb_strtolower') ? mb_strtolower($searchQ, 'UTF-8') : strtolower($searchQ);
foreach ($allStudents as $st) {
    if ($filterClass > 0 && (int)$st['class_now'] !== $filterClass) continue;
    if ($filterRoom > 0 && (int)$st['room'] !== $filterRoom) continue;
    $disp = $statusMap[(int)$st['id']];
    if (in_array($filterStatus, array('visited','in_progress','incomplete'), true) && $disp['key'] !== $filterStatus) continue;
    if ($qLower !== '') {
        $hay = hv_val($st,'student_id') . ' ' . hv_val($st,'person_id') . ' ' . hv_val($st,'prename') . hv_val($st,'name') . ' ' . hv_val($st,'surname');
        $hayLower = function_exists('mb_strtolower') ? mb_strtolower($hay, 'UTF-8') : strtolower($hay);
        $pos = function_exists('mb_strpos') ? mb_strpos($hayLower, $qLower, 0, 'UTF-8') : strpos($hayLower, $qLower);
        if ($pos === false) continue;
    }
    $filtered[] = $st;
}

$roleLabel = ($user['status'] === 99) ? 'ผู้ดูแลระบบ (Admin)' : 'ครู (ดูรายงานทั้งโรงเรียน · แก้ไขได้เฉพาะห้องที่ปรึกษา)';
?>
<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>รายงานภาพรวมทั้งโรงเรียน — <?= hv_e($user['school_name']) ?></title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { font-family:'Sarabun',sans-serif; background:#f1f5f9; color:#0f172a; margin:0; padding:18px; }
    .container { max-width:1240px; margin:0 auto; }
    .card { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:18px; margin-bottom:14px; }
    .row { display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between; }
    .stats { display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:12px; margin-bottom:14px; }
    .stat { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:14px 16px; }
    .stat .lbl { font-size:13px; color:#64748b; }
    .stat .num { font-size:26px; font-weight:700; margin-top:2px; }
    .room-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:10px; }
    .room-card { border:1px solid #e2e8f0; border-radius:8px; padding:11px 12px; background:#f8fafc; text-decoration:none; color:inherit; display:block; }
    .room-card:hover { border-color:#1e3a5f; background:#fff; }
    .filter-grid { display:grid; grid-template-columns:2fr 1fr 1fr 1fr auto; gap:10px; align-items:end; }
    @media (max-width:860px) { .filter-grid { grid-template-columns:1fr 1fr; } }
    label { display:block; font-size:13px; font-weight:600; color:#334155; margin-bottom:4px; }
    input[type=text], input[type=number], select { width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:6px; font-family:inherit; font-size:14px; }
    .btn { display:inline-block; padding:7px 14px; border-radius:6px; text-decoration:none; font-size:14px; font-weight:600; background:#1e3a5f; color:#fff; border:1px solid #1e3a5f; cursor:pointer; font-family:inherit; }
    .btn-outline { background:#fff; color:#1e3a5f; border:1px solid #cbd5e1; }
    .btn-danger { background:#fff; color:#b91c1c; border:1px solid #fecaca; }
    .btn-sm { padding:5px 10px; font-size:13px; }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; font-size:14px; min-width:860px; }
    th, td { border-bottom:1px solid #e2e8f0; padding:9px 8px; text-align:left; vertical-align:middle; }
    th { background:#f8fafc; font-weight:700; color:#334155; white-space:nowrap; }
    .badge { display:inline-block; padding:2px 9px; border-radius:999px; font-size:12px; font-weight:600; border:1px solid; white-space:nowrap; }
    .prog-wrap { min-width:96px; }
    .prog-top { display:flex; justify-content:space-between; font-size:12px; font-weight:700; margin-bottom:3px; }
    .prog-bar { width:100%; height:7px; background:#e2e8f0; border-radius:999px; overflow:hidden; }
    .prog-fill { height:100%; border-radius:999px; }
  </style>
</head>
<body>
<div class="container">
  <div class="card row">
    <div>
      <h2 style="margin:0;color:#0f172a;">รายงานภาพรวมทั้งโรงเรียน</h2>
      <div style="font-size:14px;color:#475569;margin-top:2px;">
        โรงเรียน<?= hv_e($user['school_name']) ?> · ภาคเรียนที่ <?= hv_e(hv_val($settings,'semester','1')) ?> ปีการศึกษา <?= hv_e(hv_val($settings,'ed_year','2569')) ?> · <b><?= hv_e($roleLabel) ?></b>
      </div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      <a class="btn btn-outline" href="special_report.php">รายงานเงื่อนไขพิเศษ</a>
      <?php if ($user['status'] === 99): ?>
        <a class="btn btn-outline" style="color:#15803d;border-color:#86efac;" href="export_all_csv.php">ส่งออก CSV ทั้งหมด (Admin)</a>
      <?php endif; ?>
      <a class="btn btn-outline" href="index.php">Back</a>
      <a class="btn btn-outline" href="print_pdf.php?class_now=<?= (int)$filterClass ?>&room=<?= (int)$filterRoom ?>" target="_blank">พิมพ์รายงานที่กรอง (A4)</a>
      <a class="btn btn-danger" href="logout.php">Logout</a>
    </div>
  </div>

  <div class="stats">
    <div class="stat"><div class="lbl">นักเรียนทั้งโรงเรียน</div><div class="num"><?= $schoolTotal ?></div></div>
    <div class="stat"><div class="lbl">ครูเยี่ยมบ้านแล้ว</div><div class="num" style="color:#059669;"><?= $schoolVisited ?></div></div>
    <div class="stat"><div class="lbl">กำลังดำเนินการ</div><div class="num" style="color:#b45309;"><?= $schoolInProgress ?></div></div>
    <div class="stat"><div class="lbl">ยังไม่กรอก</div><div class="num" style="color:#64748b;"><?= $schoolIncomplete ?></div></div>
    <div class="stat"><div class="lbl">ความคืบหน้าเฉลี่ยทั้งโรงเรียน</div><div class="num" style="color:#1e3a5f;"><?= $schoolAvgPct ?>%</div></div>
  </div>

  <div class="card">
    <div style="font-weight:700;margin-bottom:10px;color:#1e3a5f;">สรุปความคืบหน้าแยกตามระดับชั้น / ห้องเรียน (คลิกเพื่อกรอง)</div>
    <div class="room-grid">
      <?php foreach ($roomStats as $rs):
        $rAvg = $rs['total'] > 0 ? (int)round($rs['sum_pct'] / $rs['total']) : 0;
        $rAllOk = ($rs['total'] > 0 && $rs['all_photos'] === $rs['total']);
        if ($rAvg < 50) { $rFg = '#dc2626'; $rBar = '#ef4444'; }
        elseif ($rAvg < 75) { $rFg = '#ea580c'; $rBar = '#f97316'; }
        elseif ($rAvg <= 92) { $rFg = '#a16207'; $rBar = '#eab308'; }
        elseif ($rAllOk) { $rFg = '#15803d'; $rBar = '#16a34a'; }
        else { $rFg = '#7e22ce'; $rBar = '#9333ea'; }
      ?>
      <a class="room-card" href="school_report.php?class_now=<?= (int)$rs['class_now'] ?>&room=<?= (int)$rs['room'] ?>">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <b><?= hv_e(hv_class_label($rs['class_now']) . '/' . $rs['room']) ?></b>
          <span style="font-size:13px;font-weight:700;color:<?= $rFg ?>;"><?= $rAvg ?>%</span>
        </div>
        <div class="prog-bar" style="margin-bottom:5px;"><div class="prog-fill" style="width:<?= $rAvg ?>%;background:<?= $rBar ?>;"></div></div>
        <div style="font-size:12px;color:#475569;">ทั้งหมด <?= (int)$rs['total'] ?> · เยี่ยมแล้ว <?= (int)$rs['visited'] ?> · รูปครบ <?= (int)$rs['all_photos'] ?>/<?= (int)$rs['total'] ?></div>
      </a>
      <?php endforeach; ?>
    </div>
  </div>

  <form class="card" method="get" action="school_report.php">
    <div class="filter-grid">
      <div>
        <label>สืบค้นรายบุคคล (เลขประจำตัวนักเรียน / ชื่อ-สกุล / เลข 13 หลัก)</label>
        <input type="text" name="q" value="<?= hv_e($searchQ) ?>" placeholder="พิมพ์เลขประจำตัวนักเรียนหรือชื่อ...">
      </div>
      <div>
        <label>ระดับชั้น</label>
        <select name="class_now">
          <option value="">ทั้งหมด</option>
          <?php for ($c = 10; $c <= 15; $c++): ?>
            <option value="<?= $c ?>" <?= $filterClass === $c ? 'selected' : '' ?>><?= hv_e(hv_class_label($c)) ?></option>
          <?php endfor; ?>
        </select>
      </div>
      <div>
        <label>ห้องเรียน</label>
        <input type="number" name="room" min="1" max="30" value="<?= $filterRoom > 0 ? $filterRoom : '' ?>" placeholder="ทุกห้อง">
      </div>
      <div>
        <label>สถานะกรอกข้อมูล</label>
        <select name="hv_status">
          <option value="">ทุกสถานะ</option>
          <option value="visited" <?= $filterStatus === 'visited' ? 'selected' : '' ?>>ครูเยี่ยมบ้านแล้ว</option>
          <option value="in_progress" <?= $filterStatus === 'in_progress' ? 'selected' : '' ?>>กำลังดำเนินการ</option>
          <option value="incomplete" <?= $filterStatus === 'incomplete' ? 'selected' : '' ?>>ยังไม่กรอก</option>
        </select>
      </div>
      <div style="display:flex;gap:6px;">
        <button type="submit" class="btn">ค้นหา</button>
        <a class="btn btn-outline" href="school_report.php">ล้าง</a>
      </div>
    </div>
  </form>

  <div class="card">
    <div style="font-size:13px;color:#475569;margin-bottom:8px;">พบข้อมูลทั้งหมด <b><?= count($filtered) ?></b> รายการ</div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ชั้น/ห้อง</th>
            <th>เลขที่</th>
            <th>เลขประจำตัว</th>
            <th>ชื่อ-สกุล</th>
            <th>สถานะ</th>
            <th>ความคืบหน้า</th>
            <th>สิทธิ์</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          <?php if (empty($filtered)): ?>
            <tr><td colspan="8" style="text-align:center;color:#64748b;padding:24px;">ไม่พบข้อมูลนักเรียนตามเงื่อนไขที่ค้นหา</td></tr>
          <?php endif; ?>
          <?php foreach ($filtered as $s):
            $prog = $progressMap[(int)$s['id']];
            $bd = $statusMap[(int)$s['id']];
            $rk = (int)$s['class_now'] . '-' . (int)$s['room'];
            $canEditRow = ($user['status'] === 99) || ($user['status'] === 4 && isset($advisoryMap[$rk]));
          ?>
          <tr>
            <td><b><?= hv_e(hv_class_label((int)$s['class_now']) . '/' . $s['room']) ?></b></td>
            <td><?= (int)$s['student_number'] ?></td>
            <td><?= hv_e($s['student_id']) ?></td>
            <td><?= hv_e($s['prename'] . $s['name'] . ' ' . $s['surname']) ?></td>
            <td><span class="badge" style="background:<?= $bd['bg'] ?>;color:<?= $bd['fg'] ?>;border-color:<?= $bd['bd'] ?>;"><?= hv_e($bd['text']) ?></span></td>
            <td class="prog-wrap" title="<?= hv_e($prog['note'] !== '' ? $prog['note'] : 'รูปภาพ ' . $prog['photo_count'] . '/3') ?>">
              <div class="prog-top" style="color:<?= $prog['fg'] ?>;"><span><?= $prog['percent'] ?>%</span><span style="color:#64748b;font-weight:400;"><?= $prog['done'] ?>/<?= $prog['total'] ?></span></div>
              <div class="prog-bar"><div class="prog-fill" style="width:<?= $prog['percent'] ?>%;background:<?= $prog['bar'] ?>;"></div></div>
              <?php if ($prog['percent'] > 92 && !$prog['has_all_photos']): ?>
                <div style="font-size:11px;color:#7e22ce;margin-top:2px;">รูป <?= (int)$prog['photo_count'] ?>/3</div>
              <?php endif; ?>
            </td>
            <td style="font-size:12px;white-space:nowrap;">
              <?php if ($canEditRow): ?>
                <span style="color:#065f46;font-weight:600;">แก้ไขได้</span>
              <?php else: ?>
                <span style="color:#0369a1;font-weight:600;">ดูอย่างเดียว</span>
              <?php endif; ?>
            </td>
            <td style="white-space:nowrap;">
              <a class="btn btn-outline btn-sm" href="form.php?id=<?= (int)$s['id'] ?>&from=school_report"><?= $canEditRow ? 'แก้ไข/ดู' : 'ดูอย่างเดียว' ?></a>
              <a class="btn btn-sm" href="print_pdf.php?id=<?= (int)$s['id'] ?>" target="_blank">PDF A4</a>
            </td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
</body>
</html>
`,
  },
  {
    path: 'Homevisit/special_report.php',
    filename: 'special_report.php',
    language: 'php',
    title: 'รายงานเงื่อนไขพิเศษ (กรองนักเรียนทั้งโรงเรียน 16 เงื่อนไข)',
    description:
      'ครู (4) และ Admin (99) กรองดูรายชื่อนักเรียนทั้งโรงเรียนตามเงื่อนไขพิเศษครบ 16 รายการ พร้อมตัวกรองรายได้บิดา-มารดาแบบมากกว่า/น้อยกว่า ส่งออก CSV (Excel) และพิมพ์รายงานได้ (รองรับ PHP 5.4–8.4)',
    content: `<?php
// Homevisit/special_report.php
ob_start();
require_once __DIR__ . '/config/auth.php';

$user = hv_require_login($connect);
if ($user['status'] === 6) {
    http_response_code(403);
    exit('หน้ารายงานเงื่อนไขพิเศษสงวนสิทธิ์สำหรับครูและผู้ดูแลระบบเท่านั้น');
}

$settings = hv_get_settings($connect);
$teacherRooms = ($user['status'] === 4) ? hv_get_teacher_rooms($connect, $user['person_id']) : array();
$advisoryMap = array();
foreach ($teacherRooms as $tr) {
    $advisoryMap[(int)$tr['class_now'] . '-' . (int)$tr['room_now']] = true;
}

$optDisadv = array('ไม่ด้อยโอกาส','ถูกบังคับให้ขายแรงงาน','เด็กอยู่ในธุรกิจทางเพศ','เด็กถูกทอดทิ้ง','เด็กในสถานพินิจและคุ้มครองเด็กเยาวชน','เด็กเร่ร่อน','ผลกระทบจากเอดส์','ชนกลุ่มน้อย','เด็กที่ถูกทำร้ายทารุณ','เด็กยากจน','เด็กที่มีปัญหาเกี่ยวกับยาเสพติด','กำพร้า','ทำงานรับผิดชอบตนเองและครอบครัว');
$optDisab = array('ไม่พิการ','บกพร่องทางการมองเห็น','บกพร่องทางการได้ยิน','ความพิการซ้อน','บกพร่องทางสติปัญญา','บกพร่องทางร่างกายหรือสุขภาพ','บกพร่องทางการเรียนรู้','บกพร่องทางการพูดและภาษา','บกพร่องทางพฤติกรรมหรืออารมณ์','ออทิสติก');
$optParentHealth = array('ปกติ','พิการ','เจ็บป่วยเรื้อรัง','ทุพพลภาพ');
$optMarital = array('อยู่ด้วยกัน','แยกกันอยู่','หย่าร้าง','บิดา-มารดาเสียชีวิต/สาบสูญ','มารดาเสียชีวิต/สาบสูญ','มารดาสมรสใหม่','บิดาเสียชีวิต/สาบสูญ','บิดาสมรสใหม่','บิดามารดาทอดทิ้ง','อื่น ๆ');
$optGuardianRel = array('บิดา','มารดา','อื่น ๆ');
$optHousing = array('บ้านของตนเอง/เจ้าของบ้าน','บ้านเช่า','อาศัยอยู่กับผู้อื่น/อยู่ฟรี','บ้านพัก/หอพัก','อื่น ๆ');
$optSafety = array('ดี/มั่นคง/ปลอดภัย/เป็นสัดส่วน','เสี่ยง');
$optLiving = array('บิดาและมารดา','บิดา','มารดา','พี่/น้อง (ไม่ได้อยู่กับบิดา มารดา)','เพื่อน/คนรู้จัก','ผู้ปกครองที่ไม่ใช่บิดา มารดา','พักอยู่ที่โรงเรียน (นักเรียนประจำ)','พักอยู่คนเดียว (เช่าหอพัก/บ้านเช่า)','พักอยู่กับมูลนิธิ/วัด/นายจ้าง','อื่น ๆ');
$optCommute = array('เดิน','จักรยาน','รถโรงเรียน','จักรยานยนต์ส่วนตัว','รถส่วนตัว','เรือส่วนตัว','จักรยานยนต์รับจ้าง','รถโดยสารประจำทาง/รับจ้าง','เรือโดยสารประจำทาง/รับจ้าง','เดินทางโดยรถไฟ','เดินทางโดยรถไฟฟ้า','อื่น ๆ');
$optDist = array('0-5 กิโลเมตร','6-10 กิโลเมตร','11-15 กิโลเมตร','16-20 กิโลเมตร','21-40 กิโลเมตร','40 กิโลเมตรขึ้นไป');
$optElec = array('มีไฟฟ้า','ไม่มีไฟฟ้า/ไม่มีเครื่องกำเนิดไฟฟ้าชนิดอื่น ๆ');
$optWater = array('น้ำดื่มบรรจุขวด/ตู้หยอดน้ำ','น้ำประปา','น้ำบ่อ/น้ำบาดาล','น้ำฝน/น้ำประปาภูเขา/ลำธาร');
$optDisaster = array('ไม่มีความเสี่ยง','อาศัยอยู่ในพื้นที่วาตภัย','อาศัยอยู่ในพื้นที่มลพิษทางอากาศ','อาศัยอยู่ในพื้นที่มลพิษทางเสียง','อาศัยอยู่ในพื้นที่แผ่นดินไหว/ดินถล่ม','อาศัยอยู่ในพื้นที่อุทกภัย','อาศัยอยู่ในพื้นที่โรคระบาด');

$searchQ = trim((string)hv_val($_GET, 'q', ''));
$filterClass = isset($_GET['class_now']) && $_GET['class_now'] !== '' ? (int)$_GET['class_now'] : 0;
$filterRoom = isset($_GET['room']) && $_GET['room'] !== '' ? (int)$_GET['room'] : 0;
$fDisadv = trim((string)hv_val($_GET, 'disadv', ''));
$fDisab = trim((string)hv_val($_GET, 'disab', ''));
$fFatherHealth = trim((string)hv_val($_GET, 'father_health', ''));
$fMotherHealth = trim((string)hv_val($_GET, 'mother_health', ''));
$fMarital = trim((string)hv_val($_GET, 'parents_marital', ''));
$fGuardRel = trim((string)hv_val($_GET, 'guardian_relation', ''));
$fFatherIncOp = (hv_val($_GET, 'father_income_op', 'lt') === 'gt') ? 'gt' : 'lt';
$fFatherIncVal = trim((string)hv_val($_GET, 'father_income_val', ''));
$fMotherIncOp = (hv_val($_GET, 'mother_income_op', 'lt') === 'gt') ? 'gt' : 'lt';
$fMotherIncVal = trim((string)hv_val($_GET, 'mother_income_val', ''));
$fHousing = trim((string)hv_val($_GET, 'housing_status', ''));
$fSafety = trim((string)hv_val($_GET, 'home_safety', ''));
$fLiving = trim((string)hv_val($_GET, 'living_with', ''));
$fCommute = trim((string)hv_val($_GET, 'commute_method', ''));
$fDist = trim((string)hv_val($_GET, 'commute_distance', ''));
$fElec = trim((string)hv_val($_GET, 'electricity_source', ''));
$fWater = trim((string)hv_val($_GET, 'drinking_water', ''));
$fDisaster = trim((string)hv_val($_GET, 'disaster_risk', ''));

function hv_sp_arr($raw) {
    if (is_array($raw)) return $raw;
    $dec = json_decode((string)$raw, true);
    return is_array($dec) ? $dec : array();
}

function hv_sp_num($raw) {
    $clean = str_replace(array(',', ' '), '', trim((string)$raw));
    if ($clean === '' || !is_numeric($clean)) return null;
    return (float)$clean;
}

function hv_sp_csv_cell($val) {
    $s = (string)$val;
    if ($s !== '' && preg_match('/^[=+\\-@\\t\\r]/', $s)) {
        $s = "'" . $s;
    }
    return $s;
}

$allStudents = array();
$allRes = mysqli_query($connect, "SELECT * FROM student_main WHERE status = 0 ORDER BY class_now ASC, room ASC, student_number ASC");
if ($allRes) {
    while ($row = mysqli_fetch_assoc($allRes)) {
        $allStudents[] = $row;
    }
    mysqli_free_result($allRes);
}

$fIncTarget = hv_sp_num($fFatherIncVal);
$mIncTarget = hv_sp_num($fMotherIncVal);
$qLower = function_exists('mb_strtolower') ? mb_strtolower($searchQ, 'UTF-8') : strtolower($searchQ);

$filtered = array();
$progressMap = array();
$statusMap = array();
foreach ($allStudents as $st) {
    if ($filterClass > 0 && (int)$st['class_now'] !== $filterClass) continue;
    if ($filterRoom > 0 && (int)$st['room'] !== $filterRoom) continue;
    if ($qLower !== '') {
        $hay = hv_val($st,'student_id') . ' ' . hv_val($st,'person_id') . ' ' . hv_val($st,'prename') . hv_val($st,'name') . ' ' . hv_val($st,'surname');
        $hayLower = function_exists('mb_strtolower') ? mb_strtolower($hay, 'UTF-8') : strtolower($hay);
        $pos = function_exists('mb_strpos') ? mb_strpos($hayLower, $qLower, 0, 'UTF-8') : strpos($hayLower, $qLower);
        if ($pos === false) continue;
    }
    if ($fDisadv !== '' && !in_array($fDisadv, hv_sp_arr(hv_val($st, 'disadvantage_types', '')), true)) continue;
    if ($fDisab !== '' && !in_array($fDisab, hv_sp_arr(hv_val($st, 'disability_types', '')), true)) continue;
    if ($fFatherHealth !== '' && trim((string)hv_val($st, 'father_health', '')) !== $fFatherHealth) continue;
    if ($fMotherHealth !== '' && trim((string)hv_val($st, 'mother_health', '')) !== $fMotherHealth) continue;
    if ($fMarital !== '' && trim((string)hv_val($st, 'parents_marital_status', '')) !== $fMarital) continue;
    if ($fGuardRel !== '') {
        $gRel = trim((string)hv_val($st, 'guardian_relation', ''));
        if ($fGuardRel === 'อื่น ๆ') {
            if ($gRel === '' || $gRel === 'บิดา' || $gRel === 'มารดา') continue;
        } elseif ($gRel !== $fGuardRel) {
            continue;
        }
    }
    if ($fIncTarget !== null) {
        $inc = hv_sp_num(hv_val($st, 'father_income', ''));
        if ($inc === null) continue;
        if ($fFatherIncOp === 'gt' ? !($inc > $fIncTarget) : !($inc < $fIncTarget)) continue;
    }
    if ($mIncTarget !== null) {
        $inc = hv_sp_num(hv_val($st, 'mother_income', ''));
        if ($inc === null) continue;
        if ($fMotherIncOp === 'gt' ? !($inc > $mIncTarget) : !($inc < $mIncTarget)) continue;
    }
    if ($fHousing !== '' && trim((string)hv_val($st, 'housing_status', '')) !== $fHousing) continue;
    if ($fSafety !== '' && trim((string)hv_val($st, 'home_safety', '')) !== $fSafety) continue;
    if ($fLiving !== '' && trim((string)hv_val($st, 'living_with', '')) !== $fLiving) continue;
    if ($fCommute !== '' && trim((string)hv_val($st, 'commute_method', '')) !== $fCommute) continue;
    if ($fDist !== '' && trim((string)hv_val($st, 'commute_distance', '')) !== $fDist) continue;
    if ($fElec !== '' && trim((string)hv_val($st, 'electricity_source', '')) !== $fElec) continue;
    if ($fWater !== '' && !in_array($fWater, hv_sp_arr(hv_val($st, 'drinking_water_sources', '')), true)) continue;
    if ($fDisaster !== '' && !in_array($fDisaster, hv_sp_arr(hv_val($st, 'disaster_risks', '')), true)) continue;

    $prog = hv_calc_progress($st);
    $progressMap[(int)$st['id']] = $prog;
    $statusMap[(int)$st['id']] = hv_display_status($st, $prog);
    $filtered[] = $st;
}

function hv_sp_csv_line($row) {
    $cells = array();
    foreach ($row as $cell) {
        $s = hv_sp_csv_cell($cell);
        $s = str_replace('"', '""', $s);
        $cells[] = '"' . $s . '"';
    }
    return implode(',', $cells) . "\\r\\n";
}

$exportMode = hv_val($_GET, 'export', '');
if ($exportMode === 'csv' || $exportMode === 'xls') {
    while (ob_get_level() > 0) {
        @ob_end_clean();
    }
    $headers = array('ชั้น/ห้อง','เลขที่','เลขประจำตัว','ชื่อ-สกุล','ความด้อยโอกาส','ความพิการ','สุขภาพบิดา','รายได้บิดา','สุขภาพมารดา','รายได้มารดา','สถานภาพพ่อแม่','ผู้ปกครองเกี่ยวข้องเป็น','สถานะที่อยู่อาศัย','ความปลอดภัยที่อยู่','พักอาศัยอยู่กับ','วิธีการเดินทาง','ระยะทาง','แหล่งไฟฟ้าหลัก','แหล่งน้ำดื่ม','ความเสี่ยงภัยพิบัติ','ความคืบหน้า(%)','สถานะ');

    if ($exportMode === 'csv') {
        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="homevisit_special_report.csv"');
        header('Cache-Control: no-store, no-cache, must-revalidate');
        header('Pragma: no-cache');
        header('Expires: 0');
        echo pack('CCC', 0xEF, 0xBB, 0xBF);
        echo hv_sp_csv_line($headers);
        foreach ($filtered as $s) {
            $prog = $progressMap[(int)$s['id']];
            $bd = $statusMap[(int)$s['id']];
            $row = array(
                hv_class_label((int)$s['class_now']) . '/' . $s['room'],
                (int)$s['student_number'],
                hv_val($s,'student_id'),
                hv_val($s,'prename') . hv_val($s,'name') . ' ' . hv_val($s,'surname'),
                implode(', ', hv_sp_arr(hv_val($s,'disadvantage_types',''))),
                implode(', ', hv_sp_arr(hv_val($s,'disability_types',''))),
                hv_val($s,'father_health'),
                hv_val($s,'father_income'),
                hv_val($s,'mother_health'),
                hv_val($s,'mother_income'),
                hv_val($s,'parents_marital_status'),
                hv_val($s,'guardian_relation'),
                hv_val($s,'housing_status'),
                hv_val($s,'home_safety'),
                hv_val($s,'living_with'),
                hv_val($s,'commute_method'),
                hv_val($s,'commute_distance'),
                hv_val($s,'electricity_source'),
                implode(', ', hv_sp_arr(hv_val($s,'drinking_water_sources',''))),
                implode(', ', hv_sp_arr(hv_val($s,'disaster_risks',''))),
                $prog['percent'],
                $bd['text'],
            );
            echo hv_sp_csv_line($row);
        }
        exit;
    }

    // export=xls (เปิดใน Microsoft Excel ทุกเวอร์ชันเป็นภาษาไทยสมบูรณ์)
    header('Content-Type: application/vnd.ms-excel; charset=UTF-8');
    header('Content-Disposition: attachment; filename="homevisit_special_report.xls"');
    header('Cache-Control: no-store, no-cache, must-revalidate');
    header('Pragma: no-cache');
    header('Expires: 0');
    echo pack('CCC', 0xEF, 0xBB, 0xBF);
    echo '<html><head><meta http-equiv="Content-Type" content="text/html; charset=UTF-8"></head><body>';
    echo '<table border="1" style="border-collapse:collapse;font-family:Sarabun,Tahoma,sans-serif;">';
    echo '<tr>';
    foreach ($headers as $h) {
        echo '<th style="background:#f1f5f9;font-weight:bold;">' . hv_e($h) . '</th>';
    }
    echo '</tr>';
    foreach ($filtered as $s) {
        $prog = $progressMap[(int)$s['id']];
        $bd = $statusMap[(int)$s['id']];
        $row = array(
            hv_class_label((int)$s['class_now']) . '/' . $s['room'],
            (int)$s['student_number'],
            hv_val($s,'student_id'),
            hv_val($s,'prename') . hv_val($s,'name') . ' ' . hv_val($s,'surname'),
            implode(', ', hv_sp_arr(hv_val($s,'disadvantage_types',''))),
            implode(', ', hv_sp_arr(hv_val($s,'disability_types',''))),
            hv_val($s,'father_health'),
            hv_val($s,'father_income'),
            hv_val($s,'mother_health'),
            hv_val($s,'mother_income'),
            hv_val($s,'parents_marital_status'),
            hv_val($s,'guardian_relation'),
            hv_val($s,'housing_status'),
            hv_val($s,'home_safety'),
            hv_val($s,'living_with'),
            hv_val($s,'commute_method'),
            hv_val($s,'commute_distance'),
            hv_val($s,'electricity_source'),
            implode(', ', hv_sp_arr(hv_val($s,'drinking_water_sources',''))),
            implode(', ', hv_sp_arr(hv_val($s,'disaster_risks',''))),
            $prog['percent'],
            $bd['text'],
        );
        echo '<tr>';
        foreach ($row as $cell) {
            echo '<td>' . hv_e(hv_sp_csv_cell($cell)) . '</td>';
        }
        echo '</tr>';
    }
    echo '</table></body></html>';
    exit;
}

$activeCount = 0;
foreach (array($fDisadv,$fDisab,$fFatherHealth,$fMotherHealth,$fMarital,$fGuardRel,$fFatherIncVal,$fMotherIncVal,$fHousing,$fSafety,$fLiving,$fCommute,$fDist,$fElec,$fWater,$fDisaster) as $fv) {
    if ($fv !== '') $activeCount++;
}
$totalAll = count($allStudents);
$totalMatch = count($filtered);
$matchPct = $totalAll > 0 ? number_format(($totalMatch / $totalAll) * 100, 1) : '0.0';
$csvQs = $_GET;
$csvQs['export'] = 'csv';
$csvUrl = 'special_report.php?' . http_build_query($csvQs);
$xlsQs = $_GET;
$xlsQs['export'] = 'xls';
$xlsUrl = 'special_report.php?' . http_build_query($xlsQs);
$roleLabel = ($user['status'] === 99) ? 'ผู้ดูแลระบบ (Admin)' : 'ครู (ดูรายงานทั้งโรงเรียน · แก้ไขได้เฉพาะห้องที่ปรึกษา)';

function hv_sp_opts($opts, $current) {
    echo '<option value="">ทั้งหมด</option>';
    foreach ($opts as $o) {
        $sel = ((string)$current === (string)$o) ? 'selected' : '';
        echo '<option value="' . hv_e($o) . '" ' . $sel . '>' . hv_e($o) . '</option>';
    }
}
?>
<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>รายงานเงื่อนไขพิเศษ — <?= hv_e($user['school_name']) ?></title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { font-family:'Sarabun',sans-serif; background:#f1f5f9; color:#0f172a; margin:0; padding:18px; }
    .container { max-width:1320px; margin:0 auto; }
    .card { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:18px; margin-bottom:14px; }
    .row { display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between; }
    .stats { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:12px; margin-bottom:14px; }
    .stat { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:14px 16px; }
    .stat .lbl { font-size:13px; color:#64748b; }
    .stat .num { font-size:26px; font-weight:700; margin-top:2px; }
    .filter-grid { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:10px; }
    @media (max-width:980px) { .filter-grid { grid-template-columns:repeat(2, minmax(0, 1fr)); } }
    @media (max-width:560px) { .filter-grid, .stats { grid-template-columns:1fr; } }
    label { display:block; font-size:12.5px; font-weight:600; color:#334155; margin-bottom:3px; }
    input[type=text], input[type=number], select { width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:6px; font-size:13.5px; font-family:inherit; background:#fff; }
    .inc-row { display:flex; gap:6px; }
    .inc-row select { width:92px; flex-shrink:0; font-size:12.5px; padding:6px; }
    .btn { display:inline-block; padding:7px 14px; border-radius:6px; text-decoration:none; font-size:13.5px; font-weight:600; background:#1e3a5f; color:#fff; border:1px solid #1e3a5f; cursor:pointer; font-family:inherit; }
    .btn-outline { background:#fff; color:#1e3a5f; border:1px solid #cbd5e1; }
    .btn-danger { background:#fff; color:#b91c1c; border:1px solid #fecaca; }
    .btn-sm { padding:4px 9px; font-size:12.5px; }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; font-size:13px; min-width:1040px; }
    th, td { border-bottom:1px solid #e2e8f0; padding:8px 7px; text-align:left; vertical-align:top; }
    th { background:#f8fafc; font-weight:700; color:#334155; white-space:nowrap; }
    .badge { display:inline-block; padding:2px 8px; border-radius:999px; font-size:11.5px; font-weight:600; border:1px solid; white-space:nowrap; }
    @media print { .no-print { display:none !important; } body { background:#fff; padding:4px; } .card { border:none; padding:6px 0; } table { min-width:0; font-size:10.5px; } }
  </style>
</head>
<body>
<div class="container">
  <div class="card row">
    <div>
      <h2 style="margin:0;color:#0f172a;">รายงานเงื่อนไขพิเศษ (ทั้งโรงเรียน)</h2>
      <div style="font-size:14px;color:#475569;margin-top:2px;">
        โรงเรียน<?= hv_e($user['school_name']) ?> · ภาคเรียนที่ <?= hv_e(hv_val($settings,'semester','1')) ?> ปีการศึกษา <?= hv_e(hv_val($settings,'ed_year','2569')) ?> · <b><?= hv_e($roleLabel) ?></b>
      </div>
    </div>
    <div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px;">
      <a class="btn btn-outline" style="color:#15803d;border-color:#86efac;" href="<?= hv_e($xlsUrl) ?>">ส่งออก Excel (.xls)</a>
      <a class="btn btn-outline" href="<?= hv_e($csvUrl) ?>">ส่งออก CSV</a>
      <button type="button" class="btn" onclick="window.print()">พิมพ์รายงาน</button>
      <a class="btn btn-outline" href="school_report.php">ภาพรวมทั้งโรงเรียน</a>
      <a class="btn btn-outline" href="index.php">Back</a>
      <a class="btn btn-danger" href="logout.php">Logout</a>
    </div>
  </div>

  <div class="stats">
    <div class="stat"><div class="lbl">นักเรียนทั้งโรงเรียน</div><div class="num"><?= $totalAll ?></div></div>
    <div class="stat"><div class="lbl">ตรงตามเงื่อนไขที่กรอง</div><div class="num" style="color:#1e3a5f;"><?= $totalMatch ?></div></div>
    <div class="stat"><div class="lbl">คิดเป็นร้อยละ</div><div class="num" style="color:#15803d;"><?= $matchPct ?>%</div></div>
  </div>

  <form class="card no-print" method="get" action="special_report.php">
    <div class="row" style="margin-bottom:10px;">
      <div style="font-weight:700;color:#1e3a5f;">ตัวกรองเงื่อนไขพิเศษ (ใช้งานอยู่ <?= $activeCount ?> เงื่อนไข)</div>
      <div style="display:flex;gap:8px;">
        <button type="submit" class="btn">ค้นหา / กรองข้อมูล</button>
        <a class="btn btn-outline" href="special_report.php">ล้างเงื่อนไขทั้งหมด</a>
      </div>
    </div>

    <div class="filter-grid" style="margin-bottom:10px;">
      <div style="grid-column:span 2;">
        <label>ค้นหารายบุคคล (เลขประจำตัว / ชื่อ-สกุล / เลข 13 หลัก)</label>
        <input type="text" name="q" value="<?= hv_e($searchQ) ?>" placeholder="พิมพ์คำค้น...">
      </div>
      <div>
        <label>ระดับชั้น</label>
        <select name="class_now">
          <option value="">ทุกระดับชั้น</option>
          <?php for ($c = 10; $c <= 15; $c++): ?>
            <option value="<?= $c ?>" <?= $filterClass === $c ? 'selected' : '' ?>><?= hv_e(hv_class_label($c)) ?></option>
          <?php endfor; ?>
        </select>
      </div>
      <div>
        <label>ห้องเรียน</label>
        <input type="number" name="room" min="1" max="30" value="<?= $filterRoom > 0 ? $filterRoom : '' ?>" placeholder="ทุกห้อง">
      </div>
    </div>

    <div class="filter-grid">
      <div><label>1. ประเภทความด้อยโอกาส</label><select name="disadv"><?php hv_sp_opts($optDisadv, $fDisadv); ?></select></div>
      <div><label>2. ประเภทความพิการ</label><select name="disab"><?php hv_sp_opts($optDisab, $fDisab); ?></select></div>
      <div><label>3. ข้อมูลบิดา (สุขภาพ)</label><select name="father_health"><?php hv_sp_opts($optParentHealth, $fFatherHealth); ?></select></div>
      <div><label>4. ข้อมูลมารดา (สุขภาพ)</label><select name="mother_health"><?php hv_sp_opts($optParentHealth, $fMotherHealth); ?></select></div>
      <div><label>5. สถานภาพของพ่อแม่</label><select name="parents_marital"><?php hv_sp_opts($optMarital, $fMarital); ?></select></div>
      <div><label>6. ข้อมูลผู้ปกครอง (เกี่ยวข้องเป็น)</label><select name="guardian_relation"><?php hv_sp_opts($optGuardianRel, $fGuardRel); ?></select></div>
      <div>
        <label>7. รายได้ต่อเดือน (บิดา)</label>
        <div class="inc-row">
          <select name="father_income_op">
            <option value="gt" <?= $fFatherIncOp === 'gt' ? 'selected' : '' ?>>มากกว่า</option>
            <option value="lt" <?= $fFatherIncOp === 'lt' ? 'selected' : '' ?>>น้อยกว่า</option>
          </select>
          <input type="number" min="0" step="any" name="father_income_val" value="<?= hv_e($fFatherIncVal) ?>" placeholder="บาท/เดือน">
        </div>
      </div>
      <div>
        <label>8. รายได้ต่อเดือน (มารดา)</label>
        <div class="inc-row">
          <select name="mother_income_op">
            <option value="gt" <?= $fMotherIncOp === 'gt' ? 'selected' : '' ?>>มากกว่า</option>
            <option value="lt" <?= $fMotherIncOp === 'lt' ? 'selected' : '' ?>>น้อยกว่า</option>
          </select>
          <input type="number" min="0" step="any" name="mother_income_val" value="<?= hv_e($fMotherIncVal) ?>" placeholder="บาท/เดือน">
        </div>
      </div>
      <div><label>9. สถานะที่อยู่อาศัย (สถานะ)</label><select name="housing_status"><?php hv_sp_opts($optHousing, $fHousing); ?></select></div>
      <div><label>10. ความปลอดภัยของที่อยู่อาศัย</label><select name="home_safety"><?php hv_sp_opts($optSafety, $fSafety); ?></select></div>
      <div><label>11. นักเรียนพักอาศัยอยู่กับ</label><select name="living_with"><?php hv_sp_opts($optLiving, $fLiving); ?></select></div>
      <div><label>12. วิธีการเดินทางมาโรงเรียน</label><select name="commute_method"><?php hv_sp_opts($optCommute, $fCommute); ?></select></div>
      <div><label>13. ระยะทางจากบ้านถึงโรงเรียน</label><select name="commute_distance"><?php hv_sp_opts($optDist, $fDist); ?></select></div>
      <div><label>14. แหล่งไฟฟ้าหลัก</label><select name="electricity_source"><?php hv_sp_opts($optElec, $fElec); ?></select></div>
      <div><label>15. แหล่งน้ำดื่ม</label><select name="drinking_water"><?php hv_sp_opts($optWater, $fWater); ?></select></div>
      <div><label>16. ความปลอดภัยด้านภัยพิบัติ</label><select name="disaster_risk"><?php hv_sp_opts($optDisaster, $fDisaster); ?></select></div>
    </div>
  </form>

  <div class="card">
    <div style="font-size:13px;color:#475569;margin-bottom:8px;">พบข้อมูลทั้งหมด <b><?= $totalMatch ?></b> รายการ (จากทั้งหมด <?= $totalAll ?> คน)</div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ชั้น/ห้อง</th>
            <th>รหัส</th>
            <th>ชื่อ-สกุล</th>
            <th>ความด้อยโอกาส / พิการ</th>
            <th>ครอบครัว / รายได้บิดา-มารดา</th>
            <th>ที่อยู่ / ความปลอดภัย / อาศัยอยู่กับ</th>
            <th>การเดินทาง / สาธารณูปโภค</th>
            <th>สถานะ</th>
            <th class="no-print">จัดการ</th>
          </tr>
        </thead>
        <tbody>
          <?php if (empty($filtered)): ?>
            <tr><td colspan="9" style="text-align:center;color:#64748b;padding:24px;">ไม่พบข้อมูลนักเรียนที่ตรงตามเงื่อนไขพิเศษที่เลือก</td></tr>
          <?php endif; ?>
          <?php foreach ($filtered as $s):
            $prog = $progressMap[(int)$s['id']];
            $bd = $statusMap[(int)$s['id']];
            $rk = (int)$s['class_now'] . '-' . (int)$s['room'];
            $canEditRow = ($user['status'] === 99) || ($user['status'] === 4 && isset($advisoryMap[$rk]));
            $dAdv = implode(', ', hv_sp_arr(hv_val($s,'disadvantage_types','')));
            $dAb = implode(', ', hv_sp_arr(hv_val($s,'disability_types','')));
            $wList = implode(', ', hv_sp_arr(hv_val($s,'drinking_water_sources','')));
            $disList = implode(', ', hv_sp_arr(hv_val($s,'disaster_risks','')));
          ?>
          <tr>
            <td style="white-space:nowrap;"><b><?= hv_e(hv_class_label((int)$s['class_now']) . '/' . $s['room']) ?></b><br><span style="font-size:11px;color:#64748b;">เลขที่ <?= (int)$s['student_number'] ?></span></td>
            <td style="font-family:monospace;white-space:nowrap;"><?= hv_e(hv_val($s,'student_id')) ?></td>
            <td style="white-space:nowrap;"><b><?= hv_e($s['prename'] . $s['name'] . ' ' . $s['surname']) ?></b></td>
            <td style="font-size:12px;">
              <div><span style="color:#64748b;">ด้อยโอกาส:</span> <?= hv_e($dAdv !== '' ? $dAdv : '-') ?></div>
              <div><span style="color:#64748b;">พิการ:</span> <?= hv_e($dAb !== '' ? $dAb : '-') ?></div>
            </td>
            <td style="font-size:12px;">
              <div><span style="color:#64748b;">พ่อแม่:</span> <?= hv_e(hv_val($s,'parents_marital_status','-')) ?> · <span style="color:#64748b;">ผู้ปกครอง:</span> <?= hv_e(hv_val($s,'guardian_relation','-')) ?></div>
              <div><span style="color:#64748b;">บิดา:</span> <?= hv_e(hv_val($s,'father_health','-')) ?> (<?= hv_e(hv_val($s,'father_income','-')) ?>)</div>
              <div><span style="color:#64748b;">มารดา:</span> <?= hv_e(hv_val($s,'mother_health','-')) ?> (<?= hv_e(hv_val($s,'mother_income','-')) ?>)</div>
            </td>
            <td style="font-size:12px;">
              <div><span style="color:#64748b;">บ้าน:</span> <?= hv_e(hv_val($s,'housing_status','-')) ?></div>
              <div><span style="color:#64748b;">ปลอดภัย:</span> <?= hv_e(hv_val($s,'home_safety','-')) ?></div>
              <div><span style="color:#64748b;">อยู่กับ:</span> <?= hv_e(hv_val($s,'living_with','-')) ?></div>
            </td>
            <td style="font-size:12px;">
              <div><?= hv_e(hv_val($s,'commute_method','-')) ?> (<?= hv_e(hv_val($s,'commute_distance','-')) ?>)</div>
              <div><span style="color:#64748b;">ไฟ:</span> <?= hv_e(hv_val($s,'electricity_source','-')) ?> · <span style="color:#64748b;">น้ำ:</span> <?= hv_e($wList !== '' ? $wList : '-') ?></div>
              <div><span style="color:#64748b;">ภัยพิบัติ:</span> <?= hv_e($disList !== '' ? $disList : '-') ?></div>
            </td>
            <td style="white-space:nowrap;">
              <span class="badge" style="background:<?= $bd['bg'] ?>;color:<?= $bd['fg'] ?>;border-color:<?= $bd['bd'] ?>;"><?= hv_e($bd['text']) ?></span>
              <div style="font-size:12px;font-weight:700;color:<?= $prog['fg'] ?>;margin-top:2px;"><?= (int)$prog['percent'] ?>%</div>
            </td>
            <td class="no-print" style="white-space:nowrap;">
              <a class="btn btn-outline btn-sm" href="form.php?id=<?= (int)$s['id'] ?>&from=special_report"><?= $canEditRow ? 'แก้ไข/ดู' : 'ดูอย่างเดียว' ?></a>
              <a class="btn btn-sm" href="print_pdf.php?id=<?= (int)$s['id'] ?>" target="_blank">PDF</a>
            </td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
</body>
</html>
`,
  },
  {
    path: 'Homevisit/export_all_csv.php',
    filename: 'export_all_csv.php',
    language: 'php',
    title: 'ส่งออก CSV ข้อมูลนักเรียนทั้งหมด (เฉพาะ Admin)',
    description:
      'ส่งออกข้อมูลเยี่ยมบ้านนักเรียนทุกคนครบทั้ง 5 ตอนเป็นไฟล์ CSV (UTF-8 BOM เปิดภาษาไทยใน Excel ได้สมบูรณ์) จำกัดสิทธิ์เฉพาะผู้ดูแลระบบ (login_status = 99) เท่านั้น (รองรับ PHP 5.4–8.4)',
    content: `<?php
// Homevisit/export_all_csv.php
ob_start();
require_once __DIR__ . '/config/auth.php';

$user = hv_require_login($connect);
if ((int)$user['status'] !== 99) {
    http_response_code(403);
    exit('ไม่อนุญาต: ฟีเจอร์ส่งออก CSV ข้อมูลนักเรียนทั้งหมดสงวนสิทธิ์เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น');
}

$settings = hv_get_settings($connect);

function hv_exp_arr($raw) {
    if (is_array($raw)) return implode(', ', $raw);
    $dec = json_decode((string)$raw, true);
    return is_array($dec) ? implode(', ', $dec) : '';
}

function hv_exp_csv_line($row) {
    $cells = array();
    foreach ($row as $cell) {
        $s = (string)$cell;
        if ($s !== '' && preg_match('/^[=+\\-@\\t\\r]/', $s)) {
            $s = "'" . $s;
        }
        $s = str_replace('"', '""', $s);
        $cells[] = '"' . $s . '"';
    }
    return implode(',', $cells) . "\\r\\n";
}

$sql = "SELECT * FROM student_main WHERE status = 0 ORDER BY class_now ASC, room ASC, student_number ASC";
$res = mysqli_query($connect, $sql);
if (!$res) {
    http_response_code(500);
    exit('ไม่สามารถดึงข้อมูลนักเรียนได้: ' . hv_e(mysqli_error($connect)));
}

$edYear = preg_replace('/[^0-9A-Za-z_-]/', '', (string)hv_val($settings, 'ed_year', '2569'));
if ($edYear === '') $edYear = 'all';

while (ob_get_level() > 0) {
    @ob_end_clean();
}
header('Content-Type: text/csv; charset=UTF-8');
header('Content-Disposition: attachment; filename="homevisit_all_students_' . $edYear . '.csv"');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('Pragma: no-cache');
header('Expires: 0');
echo pack('CCC', 0xEF, 0xBB, 0xBF);

$headers = array(
    'id','ชั้น/ห้อง','class_now','room','เลขที่','เลขประจำตัวนักเรียน','เลขประชาชน 13 หลัก','เลขที่ราชการออกให้',
    'ภาคเรียน','ปีการศึกษา','คำนำหน้า','ชื่อ','นามสกุล','ชื่อเล่น',
    'คำนำหน้า(EN)','ชื่อ(EN)','นามสกุล(EN)','เพศ','วันเกิด','สัญชาติ','เชื้อชาติ','ศาสนา','เบอร์โทรนักเรียน',
    'จบการศึกษาระดับ','GPA','จากโรงเรียน','สังกัดโรงเรียนเดิม','ตำบล รร.เดิม','อำเภอ รร.เดิม','จังหวัด รร.เดิม','โทร รร.เดิม',
    'น้ำหนัก(กก.)','ส่วนสูง(ซม.)','หมู่เลือด','โรคประจำตัว','รายละเอียดโรคประจำตัว',
    'ทะเบียนบ้าน เลขที่','ทะเบียนบ้าน หมู่บ้าน','ทะเบียนบ้าน หมู่','ทะเบียนบ้าน ตำบล','ทะเบียนบ้าน อำเภอ','ทะเบียนบ้าน จังหวัด','ทะเบียนบ้าน ไปรษณีย์',
    'ปัจจุบัน เลขที่','ปัจจุบัน หมู่บ้าน','ปัจจุบัน หมู่','ปัจจุบัน ตำบล','ปัจจุบัน อำเภอ','ปัจจุบัน จังหวัด','ปัจจุบัน ไปรษณีย์',
    'ประเภทความด้อยโอกาส','ประเภทความพิการ',
    'สถานะบิดา','เลขประชาชนบิดา','โทรบิดา','คำนำหน้าบิดา','ชื่อบิดา','นามสกุลบิดา','อายุบิดา','อาชีพบิดา','รายได้บิดา/เดือน','สุขภาพบิดา',
    'สถานะมารดา','เลขประชาชนมารดา','โทรมารดา','คำนำหน้ามารดา','ชื่อมารดา','นามสกุลมารดา','อายุมารดา','อาชีพมารดา','รายได้มารดา/เดือน','สุขภาพมารดา',
    'สถานภาพพ่อแม่','สถานภาพพ่อแม่(อื่น ๆ)',
    'ผู้ปกครองเกี่ยวข้องเป็น','ผู้ปกครองเกี่ยวข้อง(อื่น ๆ)','เลขประชาชนผู้ปกครอง','โทรผู้ปกครอง',
    'คำนำหน้าผู้ปกครอง','ชื่อผู้ปกครอง','นามสกุลผู้ปกครอง','อายุผู้ปกครอง','อาชีพผู้ปกครอง','รายได้ผู้ปกครอง/เดือน','การศึกษาผู้ปกครอง',
    'โรคประจำตัวผู้ปกครอง','รายละเอียดโรคผู้ปกครอง',
    'ผู้ปกครอง เลขที่','ผู้ปกครอง หมู่บ้าน','ผู้ปกครอง หมู่','ผู้ปกครอง ตำบล','ผู้ปกครอง อำเภอ','ผู้ปกครอง จังหวัด','ผู้ปกครอง ไปรษณีย์',
    'ข้อมูลพี่น้อง','เป็นบุตรคนที่','จำนวนพี่น้องพ่อแม่เดียวกัน','พี่ชาย/น้องชาย','พี่สาว/น้องสาว','พี่ต่างบิดา-มารดา','น้องต่างบิดา-มารดา','พี่น้องกำลังศึกษา',
    'สนิทสนมกับใครมากที่สุด','สนิทสนม(อื่น ๆ)','เวลาทุกข์ใจปรึกษา','ปรึกษาญาติ','ปรึกษา Hotline','ปรึกษา(อื่น ๆ)',
    'รูปถ่ายนักเรียน','รูปภายนอกบ้าน','รูปภายในบ้าน',
    'สถานะที่อยู่อาศัย','ค่าเช่า/เดือน','สถานะที่อยู่อาศัย(อื่น ๆ)','ลักษณะกายภาพบ้าน','ลักษณะบ้าน(อื่น ๆ)',
    'ภาระพึ่งพิงครัวเรือน','ความปลอดภัยที่อยู่อาศัย','ความเสี่ยงที่อยู่','ความปลอดภัยที่อยู่(อื่น ๆ)',
    'พักอาศัยอยู่กับ','ผู้ปกครองที่อยู่ด้วยเกี่ยวข้องเป็น','พักอยู่คนเดียวระบุ','พักอาศัยอยู่กับ(อื่น ๆ)',
    'วิธีการเดินทาง','การเดินทาง(อื่น ๆ)','ระยะทาง','ระยะเวลา','สภาพแวดล้อมระหว่างเดินทาง','ความเสี่ยงระหว่างเดินทาง',
    'แหล่งไฟฟ้าหลัก','แหล่งไฟฟ้าย่อย','แหล่งน้ำดื่ม','ความเสี่ยงภัยพิบัติ',
    'เพื่อนสนิทใน รร. คำนำหน้า','ชื่อ','นามสกุล','ชื่อเล่น','ชั้น','ห้อง','โทร',
    'เพื่อนสนิทนอก รร. คำนำหน้า','ชื่อ','นามสกุล','ชื่อเล่น','โทร',
    'ครูที่ปรึกษา คำนำหน้า','ชื่อ','นามสกุล','ตำแหน่ง','โทร',
    'สภาพที่น่าเป็นห่วงและความต้องการจำเป็น','ข้อสรุปจากการเยี่ยมบ้าน','แจ้งวัตถุประสงค์แล้ว',
    'ความคืบหน้า(%)','จำนวนรูป(เต็ม3)','สถานะการเยี่ยมบ้าน','วันเวลาบันทึกนักเรียน','วันเวลาบันทึกครู','ครูผู้บันทึก(เลข13หลัก)'
);
echo hv_exp_csv_line($headers);

while ($s = mysqli_fetch_assoc($res)) {
    $prog = hv_calc_progress($s);
    $disp = hv_display_status($s, $prog);
    $sexTxt = ((int)hv_val($s, 'sex', 0) === 1) ? 'ชาย' : (((int)hv_val($s, 'sex', 0) === 2) ? 'หญิง' : '-');
    $sem = hv_val($s, 'hv_semester', '') !== '' ? $s['hv_semester'] : hv_val($settings, 'semester', '1');
    $yr = hv_val($s, 'hv_ed_year', '') !== '' ? $s['hv_ed_year'] : hv_val($settings, 'ed_year', '2569');

    $row = array(
        hv_val($s,'id'), hv_class_label((int)$s['class_now']) . '/' . hv_val($s,'room'), hv_val($s,'class_now'), hv_val($s,'room'), hv_val($s,'student_number'),
        hv_val($s,'student_id'), hv_val($s,'person_id'), hv_val($s,'official_id_number'),
        $sem, $yr, hv_val($s,'prename'), hv_val($s,'name'), hv_val($s,'surname'), hv_val($s,'nickname'),
        hv_val($s,'prename_en'), hv_val($s,'name_en'), hv_val($s,'surname_en'), $sexTxt, hv_val($s,'birth_date'),
        hv_val($s,'nationality'), hv_val($s,'ethnicity'), hv_val($s,'religion'), hv_val($s,'student_phone'),
        hv_val($s,'prev_edu_level'), hv_val($s,'prev_gpa'), hv_val($s,'prev_school_name'), hv_val($s,'prev_school_affiliation'),
        hv_val($s,'prev_school_subdistrict'), hv_val($s,'prev_school_district'), hv_val($s,'prev_school_province'), hv_val($s,'prev_school_phone'),
        hv_val($s,'weight_kg'), hv_val($s,'height_cm'), hv_val($s,'blood_group'), hv_val($s,'has_chronic_disease'), hv_val($s,'chronic_disease_detail'),
        hv_val($s,'reg_addr_no'), hv_val($s,'reg_addr_village'), hv_val($s,'reg_addr_moo'), hv_val($s,'reg_addr_subdistrict'), hv_val($s,'reg_addr_district'), hv_val($s,'reg_addr_province'), hv_val($s,'reg_addr_zipcode'),
        hv_val($s,'cur_addr_no'), hv_val($s,'cur_addr_village'), hv_val($s,'cur_addr_moo'), hv_val($s,'cur_addr_subdistrict'), hv_val($s,'cur_addr_district'), hv_val($s,'cur_addr_province'), hv_val($s,'cur_addr_zipcode'),
        hv_exp_arr(hv_val($s,'disadvantage_types')), hv_exp_arr(hv_val($s,'disability_types')),
        hv_val($s,'father_status'), hv_val($s,'father_person_id'), hv_val($s,'father_phone'), hv_val($s,'father_prename'), hv_val($s,'father_name'), hv_val($s,'father_surname'), hv_val($s,'father_age'), hv_val($s,'father_occupation'), hv_val($s,'father_income'), hv_val($s,'father_health'),
        hv_val($s,'mother_status'), hv_val($s,'mother_person_id'), hv_val($s,'mother_phone'), hv_val($s,'mother_prename'), hv_val($s,'mother_name'), hv_val($s,'mother_surname'), hv_val($s,'mother_age'), hv_val($s,'mother_occupation'), hv_val($s,'mother_income'), hv_val($s,'mother_health'),
        hv_val($s,'parents_marital_status'), hv_val($s,'parents_marital_other'),
        hv_val($s,'guardian_relation'), hv_val($s,'guardian_relation_other'), hv_val($s,'guardian_person_id'), hv_val($s,'guardian_phone'),
        hv_val($s,'guardian_prename'), hv_val($s,'guardian_name'), hv_val($s,'guardian_surname'), hv_val($s,'guardian_age'), hv_val($s,'guardian_occupation'), hv_val($s,'guardian_income'), hv_val($s,'guardian_education'),
        hv_val($s,'guardian_has_disease'), hv_val($s,'guardian_disease_detail'),
        hv_val($s,'guardian_addr_no'), hv_val($s,'guardian_addr_village'), hv_val($s,'guardian_addr_moo'), hv_val($s,'guardian_addr_subdistrict'), hv_val($s,'guardian_addr_district'), hv_val($s,'guardian_addr_province'), hv_val($s,'guardian_addr_zipcode'),
        hv_val($s,'sibling_type'), hv_val($s,'birth_order'), hv_val($s,'total_siblings_same_parents'), hv_val($s,'brother_count'), hv_val($s,'sister_count'), hv_val($s,'half_older_sibling_count'), hv_val($s,'half_younger_sibling_count'), hv_val($s,'studying_sibling_count'),
        hv_exp_arr(hv_val($s,'closest_family_members')), hv_val($s,'closest_family_other'), hv_exp_arr(hv_val($s,'consult_targets')), hv_val($s,'consult_relative_detail'), hv_val($s,'consult_hotline_detail'), hv_val($s,'consult_other'),
        hv_val($s,'student_photo'), hv_val($s,'house_photo_ext'), hv_val($s,'house_photo_int'),
        hv_val($s,'housing_status'), hv_val($s,'housing_rent_amount'), hv_val($s,'housing_status_other'), hv_val($s,'house_type'), hv_val($s,'house_type_other'),
        hv_exp_arr(hv_val($s,'household_dependents')), hv_val($s,'home_safety'), hv_exp_arr(hv_val($s,'home_safety_risks')), hv_val($s,'home_safety_other'),
        hv_val($s,'living_with'), hv_val($s,'living_with_guardian_rel'), hv_val($s,'living_with_alone_detail'), hv_val($s,'living_with_other'),
        hv_val($s,'commute_method'), hv_val($s,'commute_method_other'), hv_val($s,'commute_distance'), hv_val($s,'commute_duration'), hv_val($s,'commute_safety'), hv_val($s,'commute_safety_risk'),
        hv_val($s,'electricity_source'), hv_exp_arr(hv_val($s,'electricity_subtypes')), hv_exp_arr(hv_val($s,'drinking_water_sources')), hv_exp_arr(hv_val($s,'disaster_risks')),
        hv_val($s,'friend_in_prename'), hv_val($s,'friend_in_name'), hv_val($s,'friend_in_surname'), hv_val($s,'friend_in_nickname'), hv_val($s,'friend_in_class'), hv_val($s,'friend_in_room'), hv_val($s,'friend_in_phone'),
        hv_val($s,'friend_out_prename'), hv_val($s,'friend_out_name'), hv_val($s,'friend_out_surname'), hv_val($s,'friend_out_nickname'), hv_val($s,'friend_out_phone'),
        hv_val($s,'advisor_prename'), hv_val($s,'advisor_name'), hv_val($s,'advisor_surname'), hv_val($s,'advisor_position'), hv_val($s,'advisor_phone'),
        hv_val($s,'teacher_concern_notes'), hv_val($s,'teacher_summary_notes'), !empty($s['advisor_consent_notified']) ? 'ใช่' : 'ไม่ใช่',
        $prog['percent'], $prog['photo_count'] . '/3', $disp['text'], hv_val($s,'student_saved_at'), hv_val($s,'teacher_saved_at'), hv_val($s,'teacher_saved_by'),
    );
    echo hv_exp_csv_line($row);
}
mysqli_free_result($res);
exit;
`,
  },
  {
    path: 'Homevisit/logout.php',
    filename: 'logout.php',
    language: 'php',
    title: 'ออกจากระบบ (Logout)',
    description: 'ล้างค่า SESSION ของระบบและนำผู้ใช้กลับไปยังหน้าหลักของระบบโรงเรียน (../)',
    content: `<?php
// Homevisit/logout.php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$_SESSION = array();

if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params['path'],
        $params['domain'],
        $params['secure'],
        $params['httponly']
    );
}

session_destroy();
header('Location: ../');
exit;
`,
  },
  {
    path: 'Homevisit/upload_photo.php',
    filename: 'upload_photo.php',
    language: 'php',
    title: 'อัปโหลดและบันทึกรูปภาพทันที (AJAX)',
    description: 'บันทึกรูปถ่ายนักเรียน/ภายนอกบ้าน/ภายในบ้านทันทีที่เลือกไฟล์ พร้อมตรวจสอบสิทธิ์ CSRF MIME และคืนค่าความคืบหน้าล่าสุด (รองรับ PHP 5.4–8.4)',
    content: `<?php
// Homevisit/upload_photo.php
require_once __DIR__ . '/config/auth.php';
header('Content-Type: application/json; charset=utf-8');

$user = hv_require_login($connect);
$settings = hv_get_settings($connect);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array('ok' => false, 'message' => 'Method not allowed'), JSON_UNESCAPED_UNICODE);
    exit;
}

if (!hv_can_edit($user, $settings)) {
    http_response_code(403);
    echo json_encode(array('ok' => false, 'message' => 'ขณะนี้ปิดการแก้ไขข้อมูลสำหรับสิทธิ์ของคุณ'), JSON_UNESCAPED_UNICODE);
    exit;
}

$token = (string)hv_val($_POST, 'csrf_token', '');
$sessToken = isset($_SESSION['hv_csrf_token']) ? (string)$_SESSION['hv_csrf_token'] : '';
if ($token === '' || $sessToken === '' || !hv_hash_eq($sessToken, $token)) {
    http_response_code(403);
    echo json_encode(array('ok' => false, 'message' => 'CSRF token ไม่ถูกต้อง กรุณารีเฟรชหน้าเว็บ'), JSON_UNESCAPED_UNICODE);
    exit;
}

$studentRowId = isset($_POST['id']) ? (int)$_POST['id'] : 0;
$field = trim((string)hv_val($_POST, 'field', ''));
$fieldPrefixes = array(
    'student_photo' => 'stu',
    'house_photo_ext' => 'ext',
    'house_photo_int' => 'int',
);
if ($studentRowId <= 0 || !isset($fieldPrefixes[$field])) {
    http_response_code(400);
    echo json_encode(array('ok' => false, 'message' => 'ข้อมูลคำขอไม่ถูกต้อง'), JSON_UNESCAPED_UNICODE);
    exit;
}

$stmt = mysqli_prepare($connect, "SELECT * FROM student_main WHERE id = ? LIMIT 1");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(array('ok' => false, 'message' => 'ไม่สามารถเชื่อมต่อฐานข้อมูลได้'), JSON_UNESCAPED_UNICODE);
    exit;
}
hv_stmt_bind($stmt, 'i', array($studentRowId));
mysqli_stmt_execute($stmt);
$student = hv_stmt_fetch_one($stmt);
mysqli_stmt_close($stmt);

if (!$student || !hv_can_access_student($connect, $user, $student)) {
    http_response_code(403);
    echo json_encode(array('ok' => false, 'message' => 'คุณไม่มีสิทธิ์แก้ไขรูปภาพนักเรียนรายนี้'), JSON_UNESCAPED_UNICODE);
    exit;
}

if (empty($_FILES['photo']) || $_FILES['photo']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(array('ok' => false, 'message' => 'ไม่พบไฟล์รูปภาพหรืออัปโหลดไม่สำเร็จ'), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_FILES['photo']['size'] > 5 * 1024 * 1024) {
    http_response_code(400);
    echo json_encode(array('ok' => false, 'message' => 'ขนาดไฟล์รูปภาพต้องไม่เกิน 5 MB'), JSON_UNESCAPED_UNICODE);
    exit;
}

$mime = '';
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $_FILES['photo']['tmp_name']);
    finfo_close($finfo);
} elseif (function_exists('getimagesize')) {
    $info = @getimagesize($_FILES['photo']['tmp_name']);
    $mime = ($info && isset($info['mime'])) ? $info['mime'] : '';
}

$allowed = array(
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
);
if (!isset($allowed[$mime])) {
    http_response_code(400);
    echo json_encode(array('ok' => false, 'message' => 'รองรับเฉพาะไฟล์ JPG, PNG หรือ WebP เท่านั้น'), JSON_UNESCAPED_UNICODE);
    exit;
}

$uploadDir = __DIR__ . '/uploads';
if (!is_dir($uploadDir)) {
    @mkdir($uploadDir, 0755, true);
}

$filename = $fieldPrefixes[$field] . '_' . $studentRowId . '_' . date('Ymd_His') . '_' . hv_random_hex(6) . '.' . $allowed[$mime];
$dest = $uploadDir . '/' . $filename;
if (!move_uploaded_file($_FILES['photo']['tmp_name'], $dest)) {
    http_response_code(500);
    echo json_encode(array('ok' => false, 'message' => 'ไม่สามารถบันทึกไฟล์ในโฟลเดอร์ uploads/ ได้'), JSON_UNESCAPED_UNICODE);
    exit;
}

$upSql = "UPDATE student_main SET \`" . $field . "\` = ? WHERE id = ? LIMIT 1";
$upStmt = mysqli_prepare($connect, $upSql);
if (!$upStmt) {
    http_response_code(500);
    echo json_encode(array('ok' => false, 'message' => 'บันทึกชื่อไฟล์ลงฐานข้อมูลไม่สำเร็จ'), JSON_UNESCAPED_UNICODE);
    exit;
}
hv_stmt_bind($upStmt, 'si', array($filename, $studentRowId));
mysqli_stmt_execute($upStmt);
mysqli_stmt_close($upStmt);

$student[$field] = $filename;
$progress = hv_calc_progress($student);
$dispStatus = hv_display_status($student, $progress);

echo json_encode(array(
    'ok' => true,
    'filename' => $filename,
    'url' => 'uploads/' . $filename,
    'progress' => $progress,
    'status' => $dispStatus,
), JSON_UNESCAPED_UNICODE);
exit;
`,
  },
  {
    path: 'Homevisit/print_pdf.php',
    filename: 'print_pdf.php',
    language: 'php',
    title: 'ออกรายงาน PDF (A4) ครบทั้ง 5 ตอน กระชับ 2 หน้าต่อคน',
    description:
      'พิมพ์รายบุคคล (?id=...) หรือทั้งห้อง (?class_now=10&room=1) ครบทั้งข้อ 1–26 และภาพถ่าย 3 รูป จัดรูปแบบทางการด้วยฟอนต์ Sarabun ห้ามนักเรียน (6) เข้าถึง (รองรับ PHP 5.4–8.4)',
    content: `<?php
// Homevisit/print_pdf.php
require_once __DIR__ . '/config/auth.php';

$user = hv_require_login($connect);

if ($user['status'] === 6) {
    http_response_code(403);
    exit('นักเรียนไม่สามารถเข้าถึงหน้ารายงานได้');
}

$settings = hv_get_settings($connect);
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$classNow = isset($_GET['class_now']) ? (int)$_GET['class_now'] : 0;
$room = isset($_GET['room']) ? (int)$_GET['room'] : 0;

$students = array();
if ($id > 0) {
    $stmt = mysqli_prepare($connect, "SELECT * FROM student_main WHERE id = ? LIMIT 1");
    if (!$stmt) {
        http_response_code(500);
        exit('เกิดข้อผิดพลาด SQL: ' . hv_e(mysqli_error($connect)));
    }
    hv_stmt_bind($stmt, 'i', array($id));
    mysqli_stmt_execute($stmt);
    $row = hv_stmt_fetch_one($stmt);
    mysqli_stmt_close($stmt);
    if ($row && hv_can_view_student($connect, $user, $row)) {
        $students[] = $row;
    } else {
        http_response_code(403);
        exit('คุณไม่มีสิทธิ์ออกรายงานนักเรียนรายนี้');
    }
} else {
    $where = array('status = 0');
    $types = '';
    $params = array();
    if ($classNow > 0) { $where[] = 'class_now = ?'; $types .= 'i'; $params[] = $classNow; }
    if ($room > 0) { $where[] = 'room = ?'; $types .= 'i'; $params[] = $room; }

    $sql = "SELECT * FROM student_main WHERE " . implode(' AND ', $where) . " ORDER BY class_now, room, student_number";
    $stmt = mysqli_prepare($connect, $sql);
    if (!$stmt) {
        http_response_code(500);
        exit('เกิดข้อผิดพลาด SQL: ' . hv_e(mysqli_error($connect)));
    }
    if ($types !== '') {
        hv_stmt_bind($stmt, $types, $params);
    }
    mysqli_stmt_execute($stmt);
    $students = hv_stmt_fetch_all($stmt);
    mysqli_stmt_close($stmt);
}

function hv_json_list($raw) {
    $arr = json_decode((string)$raw, true);
    return (is_array($arr) && count($arr)) ? implode(', ', $arr) : '-';
}

function hv_v($s, $key, $fallback = '-') {
    $val = trim((string)hv_val($s, $key, ''));
    return $val !== '' ? $val : $fallback;
}

function hv_addr($s, $prefix) {
    $parts = array();
    $no = hv_v($s, $prefix . '_no', '');
    $vil = hv_v($s, $prefix . '_village', '');
    $moo = hv_v($s, $prefix . '_moo', '');
    $sub = hv_v($s, $prefix . '_subdistrict', '');
    $dis = hv_v($s, $prefix . '_district', '');
    $pro = hv_v($s, $prefix . '_province', '');
    $zip = hv_v($s, $prefix . '_zipcode', '');
    if ($no !== '') $parts[] = 'เลขที่ ' . $no;
    if ($vil !== '' && $vil !== '-') $parts[] = 'หมู่บ้าน/อาคาร ' . $vil;
    if ($moo !== '' && $moo !== '-') $parts[] = 'หมู่ ' . $moo;
    if ($sub !== '') $parts[] = 'ต./แขวง ' . $sub;
    if ($dis !== '') $parts[] = 'อ./เขต ' . $dis;
    if ($pro !== '') $parts[] = 'จ.' . $pro;
    if ($zip !== '') $parts[] = $zip;
    return !empty($parts) ? implode(' ', $parts) : '-';
}

function hv_age_text($birthDate) {
    if (!$birthDate || $birthDate === '0000-00-00') return '-';
    $ts = strtotime($birthDate);
    if (!$ts) return '-';
    $y = (int)date('Y') - (int)date('Y', $ts);
    $m = (int)date('n') - (int)date('n', $ts);
    if ((int)date('j') < (int)date('j', $ts)) $m--;
    if ($m < 0) { $y--; $m += 12; }
    if ($y < 0) return '-';
    return $y . ' ปี ' . $m . ' เดือน';
}

function hv_bmi_text($w, $h) {
    $wf = (float)$w;
    $hf = (float)$h;
    if ($wf <= 0 || $hf <= 0) return '-';
    $hm = $hf / 100.0;
    $bmi = $wf / ($hm * $hm);
    $shape = ($bmi < 18.5) ? 'ผอม' : (($bmi < 23) ? 'สมส่วน' : (($bmi < 25) ? 'ท้วม' : (($bmi < 30) ? 'น้ำหนักเกิน' : 'อ้วน')));
    return number_format($bmi, 1) . ' (' . $shape . ')';
}

function hv_safe_photo($filename) {
    $base = basename(trim((string)$filename));
    return $base !== '' ? 'uploads/' . $base : '';
}
?>
<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <title>รายงานเยี่ยมบ้านนักเรียน (A4)</title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    @page { size: A4 portrait; margin: 5mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Sarabun', sans-serif; font-size: 11.5px; line-height: 1.36; color: #0f172a; margin: 0; background: #cbd5e1; }
    .toolbar { padding: 10px 16px; background: #1e3a5f; color: #fff; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 10; }
    .sheet { width: 210mm; min-height: 287mm; background: #fff; margin: 10px auto; padding: 6.5mm 8.5mm; page-break-after: always; }
    .sheet:last-child { page-break-after: auto; }
    h1 { font-size: 15.5px; text-align: center; margin: 0 0 2px; }
    .subhead { text-align: center; font-size: 11.5px; margin-bottom: 6px; color: #334155; }
    h2 { font-size: 12px; background: #f1f5f9; border: 1px solid #94a3b8; padding: 3px 7px; margin: 7px 0 3px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 3px; }
    td, th { border: 1px solid #cbd5e1; padding: 3px 5px; vertical-align: top; }
    .stu-photo { width: 88px; height: 110px; border: 1px solid #64748b; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #64748b; overflow: hidden; text-align: center; }
    .stu-photo img { width: 100%; height: 100%; object-fit: cover; }
    .photo-box { width: 100%; height: 198px; border: 1px solid #64748b; display: flex; align-items: center; justify-content: center; overflow: hidden; font-size: 10.5px; color: #64748b; }
    .photo-box img { max-width: 100%; max-height: 100%; object-fit: cover; }
    .sig-box { margin-top: 10px; margin-left: auto; width: 315px; border: 1px solid #334155; padding: 8px 12px; text-align: center; font-size: 11px; }
    @media print { .toolbar { display: none; } body { background: #fff; } .sheet { margin: 0; width: 100%; min-height: auto; padding: 1mm 2mm; } }
  </style>
</head>
<body>
<div class="toolbar">
  <span>จำนวนรายงานทั้งหมด <?= count($students) ?> คน (2 หน้า A4 / คน)</span>
  <button onclick="window.print()" style="padding:6px 14px;cursor:pointer;font-weight:bold;border-radius:5px;border:0;background:#fff;color:#1e3a5f;">พิมพ์ / บันทึกเป็น PDF</button>
</div>
<?php foreach ($students as $s):
  $stuPhoto = hv_safe_photo(hv_val($s, 'student_photo', ''));
  $extPhoto = hv_safe_photo(hv_val($s, 'house_photo_ext', ''));
  $intPhoto = hv_safe_photo(hv_val($s, 'house_photo_int', ''));
  $sexText = ((int)hv_val($s, 'sex', 1) === 2) ? 'หญิง' : 'ชาย';
  $sem = !empty($s['hv_semester']) ? $s['hv_semester'] : hv_val($settings, 'semester', '1');
  $ey = !empty($s['hv_ed_year']) ? $s['hv_ed_year'] : hv_val($settings, 'ed_year', '2569');
?>
<!-- หน้าที่ 1 -->
<div class="sheet">
  <h1>แบบเก็บข้อมูลเยี่ยมบ้านนักเรียนรายบุคคล ภาคเรียนที่ <?= hv_e($sem) ?> ปีการศึกษา <?= hv_e($ey) ?></h1>
  <div class="subhead">
    โรงเรียน<?= hv_e($user['school_name']) ?>
    <?php if (!empty($settings['school_affiliation'])): ?> · สังกัด <?= hv_e($settings['school_affiliation']) ?><?php endif; ?>
    · ชั้น <?= hv_e(hv_class_label((int)$s['class_now']) . '/' . $s['room']) ?> เลขที่ <?= (int)$s['student_number'] ?>
  </div>

  <h2>ตอนที่ 1 ข้อมูลพื้นฐานนักเรียน ประวัติการเรียน สุขภาพ ที่อยู่ และสถานะความด้อยโอกาส/พิการ</h2>
  <table>
    <tr>
      <td style="width:88%;padding:0;border:0;">
        <table>
          <tr>
            <td width="40%"><b>1. ชื่อ-สกุล (ไทย):</b> <?= hv_e(hv_val($s,'prename') . hv_val($s,'name') . ' ' . hv_val($s,'surname')) ?></td>
            <td width="35%"><b>ชื่อ-สกุล (อังกฤษ):</b> <?= hv_e(trim(hv_val($s,'prename_en') . ' ' . hv_val($s,'name_en') . ' ' . hv_val($s,'surname_en')) ?: '-') ?></td>
            <td width="25%"><b>ชื่อเล่น:</b> <?= hv_e(hv_v($s,'nickname')) ?> · <b>เพศ:</b> <?= $sexText ?></td>
          </tr>
          <tr>
            <td><b>รหัสนักเรียน:</b> <?= hv_e(hv_v($s,'student_id')) ?> · <b>ชั้น/ห้อง/เลขที่:</b> <?= hv_e(hv_class_label((int)$s['class_now']) . '/' . $s['room'] . ' #' . (int)$s['student_number']) ?></td>
            <td><b>เลขประชาชน:</b> <?= hv_e(hv_v($s,'person_id')) ?></td>
            <td><b>เลขทางราชการ:</b> <?= hv_e(hv_v($s,'official_id_number')) ?></td>
          </tr>
          <tr>
            <td><b>วันเกิด:</b> <?= hv_e(hv_v($s,'birth_date')) ?> (อายุ <?= hv_e(hv_age_text(hv_val($s,'birth_date',''))) ?>)</td>
            <td><b>สัญชาติ:</b> <?= hv_e(hv_v($s,'nationality')) ?> · <b>เชื้อชาติ:</b> <?= hv_e(hv_v($s,'ethnicity')) ?> · <b>ศาสนา:</b> <?= hv_e(hv_v($s,'religion')) ?></td>
            <td><b>โทร:</b> <?= hv_e(hv_v($s,'student_phone')) ?></td>
          </tr>
          <tr>
            <td colspan="3">
              <b>2. ประวัติการเรียน:</b> จบระดับ <?= hv_e(hv_v($s,'prev_edu_level')) ?> · GPA <?= hv_e(hv_v($s,'prev_gpa')) ?>
              · จากโรงเรียน <?= hv_e(hv_v($s,'prev_school_name')) ?> · สังกัด <?= hv_e(hv_v($s,'prev_school_affiliation')) ?>
              · ต.<?= hv_e(hv_v($s,'prev_school_subdistrict')) ?> อ.<?= hv_e(hv_v($s,'prev_school_district')) ?> จ.<?= hv_e(hv_v($s,'prev_school_province')) ?>
              · โทร <?= hv_e(hv_v($s,'prev_school_phone')) ?>
            </td>
          </tr>
          <tr>
            <td colspan="3">
              <b>3. สุขภาพ:</b> น้ำหนัก <?= hv_e(hv_v($s,'weight_kg')) ?> กก. · ส่วนสูง <?= hv_e(hv_v($s,'height_cm')) ?> ซม.
              · BMI/รูปร่าง: <?= hv_e(hv_bmi_text(hv_val($s,'weight_kg',''), hv_val($s,'height_cm',''))) ?>
              · หมู่เลือด: <?= hv_e(hv_v($s,'blood_group')) ?>
              · โรคประจำตัว: <?= hv_e(hv_v($s,'has_chronic_disease') . (hv_val($s,'chronic_disease_detail','') !== '' ? ' (' . $s['chronic_disease_detail'] . ')' : '')) ?>
            </td>
          </tr>
        </table>
      </td>
      <td style="width:12%;text-align:center;vertical-align:middle;">
        <div class="stu-photo" style="margin:0 auto;">
          <?php if ($stuPhoto !== ''): ?><img src="<?= hv_e($stuPhoto) ?>"><?php else: ?>รูปถ่าย<br>นักเรียน<?php endif; ?>
        </div>
      </td>
    </tr>
  </table>
  <table>
    <tr><td><b>4. ที่อยู่ตามทะเบียนบ้าน:</b> <?= hv_e(hv_addr($s, 'reg_addr')) ?></td></tr>
    <tr><td><b>ที่อยู่ปัจจุบัน:</b> <?= hv_e(hv_addr($s, 'cur_addr')) ?></td></tr>
    <tr><td><b>5. ความด้อยโอกาส:</b> <?= hv_e(hv_json_list(hv_val($s,'disadvantage_types'))) ?></td></tr>
    <tr><td><b>6. ความพิการ:</b> <?= hv_e(hv_json_list(hv_val($s,'disability_types'))) ?></td></tr>
  </table>

  <h2>ตอนที่ 2 ข้อมูลครอบครัว ผู้ปกครอง พี่น้อง และความสัมพันธ์ (ข้อ 7–11)</h2>
  <table>
    <tr>
      <td width="50%">
        <b>7. บิดา (<?= hv_e(hv_v($s,'father_status','มีข้อมูลปกติ')) ?>):</b>
        <?= hv_e(trim(hv_val($s,'father_prename') . hv_val($s,'father_name') . ' ' . hv_val($s,'father_surname')) ?: '-') ?><br>
        เลขประชาชน: <?= hv_e(hv_v($s,'father_person_id')) ?> · โทร: <?= hv_e(hv_v($s,'father_phone')) ?><br>
        อายุ: <?= hv_e(hv_v($s,'father_age')) ?> ปี · อาชีพ: <?= hv_e(hv_v($s,'father_occupation')) ?> · รายได้: <?= hv_e(hv_v($s,'father_income')) ?> บาท/เดือน<br>
        สุขภาพ: <?= hv_e(hv_v($s,'father_health')) ?>
      </td>
      <td width="50%">
        <b>มารดา (<?= hv_e(hv_v($s,'mother_status','มีข้อมูลปกติ')) ?>):</b>
        <?= hv_e(trim(hv_val($s,'mother_prename') . hv_val($s,'mother_name') . ' ' . hv_val($s,'mother_surname')) ?: '-') ?><br>
        เลขประชาชน: <?= hv_e(hv_v($s,'mother_person_id')) ?> · โทร: <?= hv_e(hv_v($s,'mother_phone')) ?><br>
        อายุ: <?= hv_e(hv_v($s,'mother_age')) ?> ปี · อาชีพ: <?= hv_e(hv_v($s,'mother_occupation')) ?> · รายได้: <?= hv_e(hv_v($s,'mother_income')) ?> บาท/เดือน<br>
        สุขภาพ: <?= hv_e(hv_v($s,'mother_health')) ?>
      </td>
    </tr>
    <tr>
      <td colspan="2"><b>สถานภาพพ่อแม่:</b> <?= hv_e(hv_v($s,'parents_marital_status') . (hv_val($s,'parents_marital_other','') !== '' ? ' (' . $s['parents_marital_other'] . ')' : '')) ?></td>
    </tr>
    <tr>
      <td colspan="2">
        <b>8. ผู้ปกครอง (ความสัมพันธ์: <?= hv_e(hv_v($s,'guardian_relation') . (hv_val($s,'guardian_relation_other','') !== '' ? ' - ' . $s['guardian_relation_other'] : '')) ?>):</b>
        <?= hv_e(trim(hv_val($s,'guardian_prename') . hv_val($s,'guardian_name') . ' ' . hv_val($s,'guardian_surname')) ?: '-') ?>
        · เลขประชาชน: <?= hv_e(hv_v($s,'guardian_person_id')) ?> · โทร: <?= hv_e(hv_v($s,'guardian_phone')) ?><br>
        อายุ: <?= hv_e(hv_v($s,'guardian_age')) ?> ปี · อาชีพ: <?= hv_e(hv_v($s,'guardian_occupation')) ?> · รายได้: <?= hv_e(hv_v($s,'guardian_income')) ?> บาท/เดือน
        · การศึกษาสูงสุด: <?= hv_e(hv_v($s,'guardian_education')) ?>
        · โรคประจำตัว: <?= hv_e(hv_v($s,'guardian_has_disease') . (hv_val($s,'guardian_disease_detail','') !== '' ? ' (' . $s['guardian_disease_detail'] . ')' : '')) ?><br>
        ที่อยู่ผู้ปกครอง: <?= hv_e(hv_addr($s, 'guardian_addr')) ?>
      </td>
    </tr>
    <tr>
      <td colspan="2">
        <b>9. พี่น้อง:</b> <?= hv_e(hv_v($s,'sibling_type')) ?>
        <?php if (hv_val($s,'sibling_type','') !== 'เป็นบุตรคนเดียว'): ?>
          · เป็นบุตรคนที่ <?= hv_e(hv_v($s,'birth_order')) ?> จาก <?= hv_e(hv_v($s,'total_siblings_same_parents')) ?> คน
          · ชาย <?= hv_e(hv_v($s,'brother_count','0')) ?> คน · หญิง <?= hv_e(hv_v($s,'sister_count','0')) ?> คน
          · ต่างบิดามารดา (พี่ <?= hv_e(hv_v($s,'half_older_sibling_count','0')) ?> / น้อง <?= hv_e(hv_v($s,'half_younger_sibling_count','0')) ?>)
          · กำลังศึกษา <?= hv_e(hv_v($s,'studying_sibling_count','0')) ?> คน
        <?php endif; ?>
      </td>
    </tr>
    <tr>
      <td colspan="2">
        <b>10. สนิทสนมกับใครมากที่สุด:</b> <?= hv_e(hv_json_list(hv_val($s,'closest_family_members')) . (hv_val($s,'closest_family_other','') !== '' ? ' (' . $s['closest_family_other'] . ')' : '')) ?>
      </td>
    </tr>
    <tr>
      <td colspan="2">
        <b>11. เวลาทุกข์ใจปรึกษาใคร:</b> <?= hv_e(hv_json_list(hv_val($s,'consult_targets'))) ?>
        <?php if (hv_val($s,'consult_relative_detail','') !== ''): ?> · ญาติ: <?= hv_e($s['consult_relative_detail']) ?><?php endif; ?>
        <?php if (hv_val($s,'consult_hotline_detail','') !== ''): ?> · Hotline: <?= hv_e($s['consult_hotline_detail']) ?><?php endif; ?>
        <?php if (hv_val($s,'consult_other','') !== ''): ?> · อื่นๆ: <?= hv_e($s['consult_other']) ?><?php endif; ?>
      </td>
    </tr>
  </table>
  <div style="text-align:right;font-size:10px;color:#64748b;margin-top:5px;">หน้า 1 / 2 · นักเรียนบันทึกล่าสุด: <?= hv_e(!empty($s['student_saved_at']) ? $s['student_saved_at'] : '-') ?></div>
</div>

<!-- หน้าที่ 2 -->
<div class="sheet">
  <h2>12. ภาพประกอบการเยี่ยมบ้านนักเรียน</h2>
  <table>
    <tr>
      <th width="50%">รูปที่ 1 ภาพถ่ายภายนอกที่พักอาศัยนักเรียน</th>
      <th width="50%">รูปที่ 2 ภาพถ่ายภายในที่พักอาศัยนักเรียน</th>
    </tr>
    <tr>
      <td><div class="photo-box"><?php if ($extPhoto !== ''): ?><img src="<?= hv_e($extPhoto) ?>"><?php else: ?>ไม่มีรูปภาพภายนอกบ้าน<?php endif; ?></div></td>
      <td><div class="photo-box"><?php if ($intPhoto !== ''): ?><img src="<?= hv_e($intPhoto) ?>"><?php else: ?>ไม่มีรูปภาพภายในบ้าน<?php endif; ?></div></td>
    </tr>
  </table>

  <h2>ตอนที่ 3 ข้อมูลสถานะครัวเรือน และการเดินทาง (ข้อ 13–24)</h2>
  <table>
    <tr>
      <td width="50%"><b>13. สถานะที่อยู่อาศัย:</b> <?= hv_e(hv_v($s,'housing_status') . (hv_val($s,'housing_rent_amount','') !== '' ? ' (ค่าเช่า ' . $s['housing_rent_amount'] . ' บาท/เดือน)' : '') . (hv_val($s,'housing_status_other','') !== '' ? ' (' . $s['housing_status_other'] . ')' : '')) ?></td>
      <td width="50%"><b>14. ลักษณะกายภาพของบ้าน:</b> <?= hv_e(hv_v($s,'house_type') . (hv_val($s,'house_type_other','') !== '' ? ' (' . $s['house_type_other'] . ')' : '')) ?></td>
    </tr>
    <tr>
      <td colspan="2"><b>15. ภาระพึ่งพิงในครัวเรือน:</b> <?= hv_e(hv_json_list(hv_val($s,'household_dependents'))) ?></td>
    </tr>
    <tr>
      <td colspan="2"><b>16. ความปลอดภัยของที่อยู่อาศัย:</b> <?= hv_e(hv_v($s,'home_safety')) ?>
        <?php if (hv_json_list(hv_val($s,'home_safety_risks')) !== '-'): ?> — ความเสี่ยง: <?= hv_e(hv_json_list(hv_val($s,'home_safety_risks'))) ?><?php endif; ?>
        <?php if (hv_val($s,'home_safety_other','') !== ''): ?> (<?= hv_e($s['home_safety_other']) ?>)<?php endif; ?>
      </td>
    </tr>
    <tr>
      <td colspan="2"><b>17. นักเรียนพักอาศัยอยู่กับ:</b> <?= hv_e(hv_v($s,'living_with')) ?>
        <?php if (hv_val($s,'living_with_guardian_rel','') !== ''): ?> (<?= hv_e($s['living_with_guardian_rel']) ?>)<?php endif; ?>
        <?php if (hv_val($s,'living_with_alone_detail','') !== ''): ?> (<?= hv_e($s['living_with_alone_detail']) ?>)<?php endif; ?>
        <?php if (hv_val($s,'living_with_other','') !== ''): ?> (<?= hv_e($s['living_with_other']) ?>)<?php endif; ?>
      </td>
    </tr>
    <tr>
      <td><b>18. การเดินทางมาโรงเรียน:</b> <?= hv_e(hv_v($s,'commute_method') . (hv_val($s,'commute_method_other','') !== '' ? ' (' . $s['commute_method_other'] . ')' : '')) ?></td>
      <td><b>19. ระยะทาง:</b> <?= hv_e(hv_v($s,'commute_distance')) ?> · <b>20. ระยะเวลา:</b> <?= hv_e(hv_v($s,'commute_duration')) ?></td>
    </tr>
    <tr>
      <td colspan="2"><b>21. สภาพแวดล้อมระหว่างเดินทาง:</b> <?= hv_e(hv_v($s,'commute_safety') . (hv_val($s,'commute_safety_risk','') !== '' ? ' — ' . $s['commute_safety_risk'] : '')) ?></td>
    </tr>
    <tr>
      <td><b>22. แหล่งไฟฟ้าหลัก:</b> <?= hv_e(hv_v($s,'electricity_source')) ?> <?= hv_json_list(hv_val($s,'electricity_subtypes')) !== '-' ? '(' . hv_e(hv_json_list(hv_val($s,'electricity_subtypes'))) . ')' : '' ?></td>
      <td><b>23. แหล่งน้ำดื่ม:</b> <?= hv_e(hv_json_list(hv_val($s,'drinking_water_sources'))) ?></td>
    </tr>
    <tr>
      <td colspan="2"><b>24. สภาพที่พักอาศัยและความปลอดภัยด้านภัยพิบัติ:</b> <?= hv_e(hv_json_list(hv_val($s,'disaster_risks'))) ?></td>
    </tr>
  </table>

  <h2>ตอนที่ 4 ข้อมูลเชิงลึก (เพื่อนสนิทของนักเรียน)</h2>
  <table>
    <tr>
      <td width="55%"><b>ภายในโรงเรียน:</b> <?= hv_e(trim(hv_val($s,'friend_in_prename') . hv_val($s,'friend_in_name') . ' ' . hv_val($s,'friend_in_surname')) ?: '-') ?> (ชื่อเล่น <?= hv_e(hv_v($s,'friend_in_nickname')) ?>) · ชั้น <?= hv_e(hv_v($s,'friend_in_class')) ?>/<?= hv_e(hv_v($s,'friend_in_room')) ?> · โทร <?= hv_e(hv_v($s,'friend_in_phone')) ?></td>
      <td width="45%"><b>ภายนอกโรงเรียน:</b> <?= hv_e(trim(hv_val($s,'friend_out_prename') . hv_val($s,'friend_out_name') . ' ' . hv_val($s,'friend_out_surname')) ?: '-') ?> (ชื่อเล่น <?= hv_e(hv_v($s,'friend_out_nickname')) ?>) · โทร <?= hv_e(hv_v($s,'friend_out_phone')) ?></td>
    </tr>
  </table>

  <h2>ตอนที่ 5 ความคิดเห็นครูประจำชั้น/ครูที่ปรึกษา (ข้อ 25–26)</h2>
  <table>
    <tr>
      <td><b>25. ครูประจำชั้น/ครูที่ปรึกษา:</b> <?= hv_e(trim(hv_val($s,'advisor_prename') . hv_val($s,'advisor_name') . ' ' . hv_val($s,'advisor_surname')) ?: '-') ?> · ตำแหน่ง: <?= hv_e(hv_v($s,'advisor_position')) ?> · โทร: <?= hv_e(hv_v($s,'advisor_phone')) ?></td>
    </tr>
    <tr>
      <td style="min-height:50px;height:60px;"><b>26. สภาพที่น่าเป็นห่วงและความต้องการจำเป็น (การให้ความช่วยเหลือเบื้องต้น):</b><br><?= nl2br(hv_e(hv_v($s,'teacher_concern_notes'))) ?></td>
    </tr>
    <tr>
      <td style="min-height:50px;height:60px;"><b>ข้อสรุปจากการเยี่ยมบ้าน:</b><br><?= nl2br(hv_e(hv_v($s,'teacher_summary_notes'))) ?></td>
    </tr>
  </table>

  <div class="sig-box">
    <div><b>ครูประจำชั้น/ครูที่ปรึกษา</b></div>
    <div style="margin:5px 0;font-size:10.5px;"><?= !empty($s['advisor_consent_notified']) ? '☑' : '☐' ?> ได้มีการแจ้งวัตถุประสงค์การขอข้อมูลตามแบบเก็บข้อมูลเยี่ยมบ้านนักเรียนรายบุคคลเรียบร้อยแล้ว</div>
    <div style="margin-top:24px;">ลงชื่อ..........................................................</div>
    <div>( <?= hv_e(trim(hv_val($s,'advisor_prename') . hv_val($s,'advisor_name') . ' ' . hv_val($s,'advisor_surname')) ?: '................................................') ?> )</div>
    <div style="margin-top:4px;color:#475569;">บันทึกเมื่อ: <?= hv_e(!empty($s['teacher_saved_at']) ? $s['teacher_saved_at'] : '....................') ?></div>
  </div>
  <div style="text-align:right;font-size:10px;color:#64748b;margin-top:6px;">หน้า 2 / 2</div>
</div>
<?php endforeach; ?>
</body>
</html>
`,
  },
  {
    path: 'Homevisit/form.php',
    filename: 'form.php',
    language: 'php',
    title: 'แบบฟอร์มเยี่ยมบ้านนักเรียนครบทั้ง 5 ตอน (ข้อ 1–26 ตามแบบ สพฐ. 2565)',
    description:
      'แบบฟอร์มฉบับเต็มทุกตอน (ตอนที่ 1–5) พร้อมล็อกฟิลด์ตามสิทธิ์ (6/4/99) คำนวณอายุ/BMI อัตโนมัติ ปุ่มคัดลอกข้อมูล และพรีวิวภาพถ่าย 3 รูป (รองรับ PHP 5.4–8.4)',
    content: `<?php
// Homevisit/form.php
require_once __DIR__ . '/config/auth.php';

$user = hv_require_login($connect);
$settings = hv_get_settings($connect);
$canEdit = hv_can_edit($user, $settings);

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($user['status'] === 6) {
    $found = hv_find_student_for_user($connect, $user);
    if (!$found['row']) {
        http_response_code(404);
        hv_render_student_not_found($user, $found);
    }
    $s = $found['row'];
} else {
    $stmt = mysqli_prepare($connect, "SELECT * FROM student_main WHERE id = ? LIMIT 1");
    if (!$stmt) { http_response_code(500); exit('เกิดข้อผิดพลาด SQL: ' . hv_e(mysqli_error($connect))); }
    hv_stmt_bind($stmt, 'i', array($id));
    mysqli_stmt_execute($stmt);
    $s = hv_stmt_fetch_one($stmt);
    mysqli_stmt_close($stmt);
}

if (!$s || !hv_can_view_student($connect, $user, $s)) {
    http_response_code(403);
    exit('ไม่พบข้อมูลหรือคุณไม่มีสิทธิ์เข้าถึงรายการนี้');
}

$readOnly = ($user['status'] === 4 && !hv_can_access_student($connect, $user, $s));
$canEdit = $canEdit && !$readOnly;

$studentLocked = array('id','student_id','student_number','person_id','prename','name','surname','sex','class_now','room','status','hv_semester','hv_ed_year');
$teacherLocked = array('id','student_id','person_id','prename','name','surname','sex','class_now','room','status','hv_semester','hv_ed_year');

function hv_is_locked($field, $user, $canEdit, $studentLocked, $teacherLocked) {
    if (!$canEdit) return true;
    if ($user['status'] === 99) return false;
    if ($user['status'] === 6) return in_array($field, $studentLocked, true);
    if ($user['status'] === 4) return in_array($field, $teacherLocked, true);
    return true;
}

function hv_lk($locked) {
    return $locked ? 'readonly disabled class="locked"' : '';
}

function hv_lk_sel($locked) {
    return $locked ? 'disabled class="locked"' : '';
}

function hv_arr($s, $field) {
    $raw = hv_val($s, $field, '');
    if (is_array($raw)) return $raw;
    $dec = json_decode((string)$raw, true);
    return is_array($dec) ? $dec : array();
}

function hv_render_checks($name, $options, $selected, $disabled) {
    echo '<input type="hidden" name="hv_checkbox_present[]" value="' . hv_e($name) . '">';
    echo '<div class="check-grid">';
    foreach ($options as $opt) {
        $chk = in_array($opt, $selected, true) ? 'checked' : '';
        $dis = $disabled ? 'disabled' : '';
        echo '<label class="check-item"><input type="checkbox" name="' . hv_e($name) . '[]" value="' . hv_e($opt) . '" ' . $chk . ' ' . $dis . '> <span>' . hv_e($opt) . '</span></label>';
    }
    echo '</div>';
}

function hv_render_radios($name, $options, $current, $disabled) {
    echo '<div class="check-grid">';
    foreach ($options as $opt) {
        $chk = ((string)$current === (string)$opt) ? 'checked' : '';
        $dis = $disabled ? 'disabled' : '';
        echo '<label class="check-item"><input type="radio" name="' . hv_e($name) . '" value="' . hv_e($opt) . '" ' . $chk . ' ' . $dis . '> <span>' . hv_e($opt) . '</span></label>';
    }
    echo '</div>';
}

function hv_render_select($name, $options, $current, $locked, $emptyLabel = '-- เลือก --') {
    echo '<select name="' . hv_e($name) . '" id="f_' . hv_e($name) . '" ' . hv_lk_sel($locked) . '>';
    if ($emptyLabel !== null) {
        echo '<option value="">' . hv_e($emptyLabel) . '</option>';
    }
    foreach ($options as $opt) {
        $sel = ((string)$current === (string)$opt) ? 'selected' : '';
        echo '<option value="' . hv_e($opt) . '" ' . $sel . '>' . hv_e($opt) . '</option>';
    }
    echo '</select>';
}

function hv_input($name, $s, $locked, $type = 'text', $placeholder = '', $extra = '') {
    $val = hv_val($s, $name, '');
    echo '<input type="' . hv_e($type) . '" name="' . hv_e($name) . '" id="f_' . hv_e($name) . '" value="' . hv_e($val) . '" placeholder="' . hv_e($placeholder) . '" ' . hv_lk($locked) . ' ' . $extra . '>';
}

function hv_photo_preview($filename, $placeholderText) {
    $base = basename(trim((string)$filename));
    if ($base !== '') {
        return '<img src="uploads/' . hv_e($base) . '" alt="">';
    }
    return '<span>' . hv_e($placeholderText) . '</span>';
}

$optBlood = array('A','B','AB','O','ไม่ทราบ');
$optPreStu = array('เด็กชาย','เด็กหญิง','นาย','นางสาว');
$optPreAdult = array('นาย','นาง','นางสาว','ว่าที่ร้อยตรี','ดร.','อื่น ๆ');
$optEdu = array('ไม่ได้ศึกษา','ประถมศึกษา','มัธยมศึกษาตอนต้น','มัธยมศึกษาตอนปลาย/ปวช.','อนุปริญญา/ปวส.','ปริญญาตรี','สูงกว่าปริญญาตรี');
$optDisadv = array('ไม่ด้อยโอกาส','ถูกบังคับให้ขายแรงงาน','เด็กอยู่ในธุรกิจทางเพศ','เด็กถูกทอดทิ้ง','เด็กในสถานพินิจและคุ้มครองเด็กเยาวชน','เด็กเร่ร่อน','ผลกระทบจากเอดส์','ชนกลุ่มน้อย','เด็กที่ถูกทำร้ายทารุณ','เด็กยากจน','เด็กที่มีปัญหาเกี่ยวกับยาเสพติด','กำพร้า','ทำงานรับผิดชอบตนเองและครอบครัว');
$optDisab = array('ไม่พิการ','บกพร่องทางการมองเห็น','บกพร่องทางการได้ยิน','ความพิการซ้อน','บกพร่องทางสติปัญญา','บกพร่องทางร่างกายหรือสุขภาพ','บกพร่องทางการเรียนรู้','บกพร่องทางการพูดและภาษา','บกพร่องทางพฤติกรรมหรืออารมณ์','ออทิสติก');
$optParentStatus = array('มีข้อมูลปกติ','ไม่ปรากฏบิดา/มารดา','เสียชีวิต','ไม่มีเลขประจำตัวประชาชน');
$optParentHealth = array('ปกติ','พิการ','เจ็บป่วยเรื้อรัง','ทุพพลภาพ');
$optMarital = array('อยู่ด้วยกัน','แยกกันอยู่','หย่าร้าง','บิดา-มารดาเสียชีวิต/สาบสูญ','มารดาเสียชีวิต/สาบสูญ','มารดาสมรสใหม่','บิดาเสียชีวิต/สาบสูญ','บิดาสมรสใหม่','บิดามารดาทอดทิ้ง','อื่น ๆ');
$optClosest = array('บิดา','มารดา','พี่สาว','น้องสาว','พี่ชาย','น้องชาย','ผู้ปกครอง','อื่น ๆ');
$optConsult = array('บิดา','มารดา','ผู้ปกครอง','พี่น้อง','ญาติ','เพื่อน','ครู','เพื่อนในโลกออนไลน์','เก็บไว้ในใจ ไม่เล่าให้ใครฟัง','Hotline','อื่น ๆ');
$optHousing = array('บ้านของตนเอง/เจ้าของบ้าน','บ้านเช่า','อาศัยอยู่กับผู้อื่น/อยู่ฟรี','บ้านพัก/หอพัก','อื่น ๆ');
$optHouseType = array('บ้านชั้นเดียว','บ้านสองชั้น','ทาวน์เฮ้าส์','อื่น ๆ');
$optDependent = array('ครัวเรือนไม่มีภาระพึ่งพิง','มีคนพิการ/เจ็บป่วยเรื้อรัง','มีผู้สูงอายุ (มากกว่า 60 ปี)','เป็นบิดา/มารดาเลี้ยงเดี่ยว','มีคนอายุ 15-60 ปีที่ว่างงาน (ไม่ใช่โรงเรียน/นักศึกษา)');
$optSafetyRisk = array('มีสภาพทรุดโทรม/ไม่ปลอดภัย/ทำจากวัสดุท้องถิ่น (ไม้ไผ่ ใบจากหรือวัสดุเหลือใช้)','ไม่มีห้องส้วมในที่อยู่อาศัยและบริเวณบ้าน','สภาพแวดล้อมบริเวณบ้าน','อื่น ๆ');
$optLiving = array('บิดาและมารดา','บิดา','มารดา','พี่/น้อง (ไม่ได้อยู่กับบิดา มารดา)','เพื่อน/คนรู้จัก','ผู้ปกครองที่ไม่ใช่บิดา มารดา','พักอยู่ที่โรงเรียน (นักเรียนประจำ)','พักอยู่คนเดียว (เช่าหอพัก/บ้านเช่า)','พักอยู่กับมูลนิธิ/วัด/นายจ้าง','อื่น ๆ');
$optCommute = array('เดิน','จักรยาน','รถโรงเรียน','จักรยานยนต์ส่วนตัว','รถส่วนตัว','เรือส่วนตัว','จักรยานยนต์รับจ้าง','รถโดยสารประจำทาง/รับจ้าง','เรือโดยสารประจำทาง/รับจ้าง','เดินทางโดยรถไฟ','เดินทางโดยรถไฟฟ้า','อื่น ๆ');
$optDist = array('0-5 กิโลเมตร','6-10 กิโลเมตร','11-15 กิโลเมตร','16-20 กิโลเมตร','21-40 กิโลเมตร','40 กิโลเมตรขึ้นไป');
$optDur = array('น้อยกว่า 30 นาที','30-50 นาที','1-3 ชั่วโมง','มากกว่า 3 ชั่วโมง');
$optElecSub = array('เครื่องปั่นไฟ/โซลาเซลล์','ไฟต่อพ่วง/แบตเตอรี่','ไฟบ้านหรือมิเตอร์');
$optWater = array('น้ำดื่มบรรจุขวด/ตู้หยอดน้ำ','น้ำประปา','น้ำบ่อ/น้ำบาดาล','น้ำฝน/น้ำประปาภูเขา/ลำธาร');
$optDisaster = array('ไม่มีความเสี่ยง','อาศัยอยู่ในพื้นที่วาตภัย','อาศัยอยู่ในพื้นที่มลพิษทางอากาศ','อาศัยอยู่ในพื้นที่มลพิษทางเสียง','อาศัยอยู่ในพื้นที่แผ่นดินไหว/ดินถล่ม','อาศัยอยู่ในพื้นที่อุทกภัย','อาศัยอยู่ในพื้นที่โรคระบาด');

$roleName = ($user['status'] === 99) ? 'ผู้ดูแลระบบ (Admin)' : (($user['status'] === 4) ? 'ครูที่ปรึกษา' : 'นักเรียน');
$disAll = !$canEdit;
$hvSemVal = hv_val($s, 'hv_semester', '') !== '' ? $s['hv_semester'] : hv_val($settings, 'semester', '1');
$hvYearVal = hv_val($s, 'hv_ed_year', '') !== '' ? $s['hv_ed_year'] : hv_val($settings, 'ed_year', '2569');
$hvProgress = hv_calc_progress($s);
$hvDispStatus = hv_display_status($s, $hvProgress);
$fromPage = hv_val($_GET, 'from', '');
$backHref = ($user['status'] === 6) ? '../' : (($fromPage === 'school_report') ? 'school_report.php' : (($fromPage === 'special_report') ? 'special_report.php' : 'index.php'));
?>
<!doctype html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>แบบฟอร์มเยี่ยมบ้าน — <?= hv_e(hv_val($s,'prename') . hv_val($s,'name') . ' ' . hv_val($s,'surname')) ?></title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { font-family:'Sarabun',sans-serif; background:#f1f5f9; color:#0f172a; margin:0; padding:16px 16px 80px; }
    .container { max-width:1080px; margin:0 auto; }
    .card { background:#fff; border:1px solid #e2e8f0; border-radius:10px; padding:18px; margin-bottom:14px; }
    .header-card { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; }
    .grid { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:11px; }
    .grid-3 { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:11px; }
    .grid-2 { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:11px; }
    @media (max-width:860px) { .grid, .grid-3 { grid-template-columns:repeat(2, minmax(0, 1fr)); } }
    @media (max-width:560px) { .grid, .grid-3, .grid-2 { grid-template-columns:1fr; } }
    label { display:block; font-size:13px; color:#334155; margin-bottom:3px; font-weight:600; }
    input[type=text], input[type=number], input[type=date], input[type=tel], select, textarea {
      width:100%; padding:7px 10px; border:1px solid #cbd5e1; border-radius:6px; font-family:inherit; font-size:14px; background:#fff; color:#0f172a;
    }
    input.locked, select.locked, textarea.locked { background:#f1f5f9; color:#475569; cursor:not-allowed; }
    h3 { margin:0 0 12px; font-size:16px; color:#1e3a5f; border-bottom:1px solid #e2e8f0; padding-bottom:6px; }
    h4 { margin:14px 0 8px; font-size:14.5px; color:#0f172a; }
    .sub-card { background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:14px; margin-top:10px; }
    .tabs { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:14px; }
    .tab-btn { padding:8px 13px; border:1px solid #cbd5e1; background:#fff; color:#334155; border-radius:7px; font-family:inherit; font-size:13.5px; font-weight:600; cursor:pointer; }
    .tab-btn.active { background:#1e3a5f; color:#fff; border-color:#1e3a5f; }
    .section-pane { display:none; }
    .section-pane.active { display:block; }
    .check-grid { display:flex; flex-wrap:wrap; gap:8px 14px; margin-top:4px; }
    .check-item { display:inline-flex; align-items:center; gap:5px; font-weight:400; font-size:13.5px; margin:0; cursor:pointer; }
    .check-item input { width:auto; margin:0; }
    .btn { padding:8px 16px; border-radius:6px; background:#1e3a5f; color:#fff; border:1px solid #1e3a5f; cursor:pointer; font-size:14px; font-weight:600; text-decoration:none; font-family:inherit; display:inline-block; }
    .btn-outline { background:#fff; color:#1e3a5f; border:1px solid #cbd5e1; }
    .btn-sm { padding:5px 10px; font-size:12.5px; }
    .notice { padding:10px 14px; border-radius:8px; margin-bottom:14px; font-size:14px; }
    .calc-pill { display:inline-block; background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; padding:3px 9px; border-radius:6px; font-size:12.5px; font-weight:600; margin-top:5px; }
    .photo-slot { border:1px dashed #94a3b8; border-radius:8px; padding:10px; text-align:center; background:#f8fafc; }
    .photo-preview { width:100%; height:170px; border-radius:6px; background:#e2e8f0; display:flex; align-items:center; justify-content:center; overflow:hidden; margin-bottom:8px; color:#475569; font-size:13px; }
    .photo-preview img { width:100%; height:100%; object-fit:cover; }
    .sticky-bar { position:fixed; bottom:0; left:0; right:0; background:rgba(255,255,255,.96); border-top:1px solid #cbd5e1; padding:10px 16px; z-index:40; }
    .sticky-inner { max-width:1080px; margin:0 auto; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; }
    .sec-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin:12px 0 6px; }
    .sec-head h4 { margin:0; }
    .badge-role { display:inline-block; background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; font-size:12px; font-weight:600; padding:1px 8px; border-radius:999px; margin-left:6px; }
  </style>
</head>
<body>
<div class="container">
  <div class="card header-card">
    <div>
      <h2 style="margin:0;font-size:21px;">
        <?= hv_e(hv_val($s,'prename') . hv_val($s,'name') . ' ' . hv_val($s,'surname')) ?>
        <span class="badge-role"><?= hv_e($roleName) ?></span>
        <span id="hvStatusBadge" style="display:inline-block;font-size:12px;font-weight:700;padding:1px 9px;border-radius:999px;margin-left:6px;border:1px solid <?= $hvDispStatus['bd'] ?>;background:<?= $hvDispStatus['bg'] ?>;color:<?= $hvDispStatus['fg'] ?>;"><?= hv_e($hvDispStatus['text']) ?></span>
      </h2>
      <div style="font-size:13.5px;color:#475569;margin-top:3px;">
        ชั้น <?= hv_e(hv_class_label((int)$s['class_now']) . '/' . $s['room']) ?> · เลขที่ <?= (int)$s['student_number'] ?> · รหัส <?= hv_e(hv_val($s,'student_id')) ?> · เลข 13 หลัก <?= hv_e(hv_val($s,'person_id')) ?>
      </div>
      <div style="font-size:12px;color:#64748b;margin-top:2px;">
        นักเรียนบันทึกล่าสุด: <?= hv_e(!empty($s['student_saved_at']) ? $s['student_saved_at'] : '-') ?>
        · ครูบันทึกล่าสุด: <?= hv_e(!empty($s['teacher_saved_at']) ? $s['teacher_saved_at'] : '-') ?>
      </div>
      <div style="margin-top:8px;max-width:440px;">
        <div id="hvProgText" style="display:flex;justify-content:space-between;gap:10px;font-size:12.5px;font-weight:700;margin-bottom:3px;color:<?= $hvProgress['fg'] ?>;">
          <span>ความคืบหน้า · รูป <?= (int)$hvProgress['photo_count'] ?>/3</span>
          <span><?= $hvProgress['percent'] ?>% (<?= $hvProgress['done'] ?>/<?= $hvProgress['total'] ?> หัวข้อ)<?= $hvProgress['note'] !== '' ? ' · ' . hv_e($hvProgress['note']) : '' ?></span>
        </div>
        <div style="width:100%;height:9px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
          <div id="hvProgBar" style="width:<?= $hvProgress['percent'] ?>%;height:100%;background:<?= $hvProgress['bar'] ?>;border-radius:999px;"></div>
        </div>
        <div style="font-size:11px;color:#64748b;margin-top:4px;display:flex;flex-wrap:wrap;gap:8px;">
          <span>● <span style="color:#dc2626;">&lt;50% แดง</span></span>
          <span>● <span style="color:#ea580c;">50-74% ส้ม</span></span>
          <span>● <span style="color:#a16207;">75-92% เหลือง</span></span>
          <span>● <span style="color:#7e22ce;">&gt;92% รูปไม่ครบ ม่วง</span></span>
          <span>● <span style="color:#15803d;">&gt;92% รูปครบ เขียว</span></span>
        </div>
      </div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn btn-outline" href="<?= hv_e($backHref) ?>">Back</a>
      <?php if ($user['status'] !== 6): ?>
        <a class="btn btn-outline" href="print_pdf.php?id=<?= (int)$s['id'] ?>" target="_blank">พิมพ์รายงาน A4</a>
      <?php endif; ?>
      <a class="btn btn-outline" style="color:#b91c1c;border-color:#fecaca;" href="logout.php">Logout</a>
    </div>
  </div>

  <?php if (!empty($_GET['saved'])): ?>
    <div class="notice" style="background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;">บันทึกข้อมูลเยี่ยมบ้านเรียบร้อยแล้ว</div>
  <?php endif; ?>
  <?php if ($readOnly): ?>
    <div class="notice" style="background:#f0f9ff;border:1px solid #bae6fd;color:#0369a1;">โหมดดูข้อมูลอย่างเดียว — นักเรียนรายนี้ไม่ได้อยู่ในห้องที่ปรึกษาของคุณ จึงไม่สามารถแก้ไขหรือบันทึกข้อมูลได้</div>
  <?php elseif (!$canEdit): ?>
    <div class="notice" style="background:#fffbeb;border:1px solid #fde68a;color:#92400e;">ขณะนี้ผู้ดูแลระบบปิดการแก้ไขข้อมูลสำหรับสิทธิ์ของคุณ (สามารถดูข้อมูลได้อย่างเดียว)</div>
  <?php endif; ?>

  <div class="tabs" id="hvTabs">
    <button type="button" class="tab-btn active" data-tab="p1">ตอนที่ 1 ข้อมูลพื้นฐาน (1–6)</button>
    <button type="button" class="tab-btn" data-tab="p2">ตอนที่ 2 ครอบครัว & ภาพถ่าย (7–12)</button>
    <button type="button" class="tab-btn" data-tab="p3">ตอนที่ 3 สถานะครัวเรือน (13–24)</button>
    <button type="button" class="tab-btn" data-tab="p4">ตอนที่ 4 ข้อมูลเชิงลึก</button>
    <?php if ($user['status'] !== 6): ?>
      <button type="button" class="tab-btn" data-tab="p5">ตอนที่ 5 ความคิดเห็นครู (25–26)</button>
    <?php endif; ?>
    <button type="button" class="tab-btn" data-tab="all">แสดงทุกตอน</button>
  </div>

  <form method="post" action="save.php" enctype="multipart/form-data" id="hvForm">
    <input type="hidden" name="csrf_token" value="<?= hv_e(hv_csrf_token()) ?>">
    <input type="hidden" name="id" value="<?= (int)$s['id'] ?>">

    <!-- ตอนที่ 1 -->
    <div class="section-pane active" id="pane-p1">
      <div class="card">
        <h3>ตอนที่ 1 ข้อมูลพื้นฐาน ประวัติการเรียน สุขภาพ และที่อยู่</h3>
        <div class="grid" style="margin-bottom:10px;">
          <div><label>ภาคเรียน (Admin แก้ไขได้เท่านั้น)</label><input type="text" name="hv_semester" value="<?= hv_e($hvSemVal) ?>" <?= hv_lk(hv_is_locked('hv_semester',$user,$canEdit,$studentLocked,$teacherLocked)) ?>></div>
          <div><label>ปีการศึกษา (Admin แก้ไขได้เท่านั้น)</label><input type="text" name="hv_ed_year" value="<?= hv_e($hvYearVal) ?>" <?= hv_lk(hv_is_locked('hv_ed_year',$user,$canEdit,$studentLocked,$teacherLocked)) ?>></div>
        </div>

        <h4>1. ข้อมูลพื้นฐานนักเรียน</h4>
        <div class="grid">
          <div><label>คำนำหน้า (ไทย)</label><?php hv_render_select('prename', $optPreStu, hv_val($s,'prename'), hv_is_locked('prename',$user,$canEdit,$studentLocked,$teacherLocked), null); ?></div>
          <div><label>ชื่อ (ไทย)</label><?php hv_input('name', $s, hv_is_locked('name',$user,$canEdit,$studentLocked,$teacherLocked)); ?></div>
          <div><label>นามสกุล (ไทย)</label><?php hv_input('surname', $s, hv_is_locked('surname',$user,$canEdit,$studentLocked,$teacherLocked)); ?></div>
          <div><label>ชื่อเล่น</label><?php hv_input('nickname', $s, $disAll); ?></div>

          <div><label>คำนำหน้า (อังกฤษ)</label><?php hv_input('prename_en', $s, $disAll, 'text', 'Mr./Miss'); ?></div>
          <div><label>ชื่อ (อังกฤษ)</label><?php hv_input('name_en', $s, $disAll); ?></div>
          <div><label>นามสกุล (อังกฤษ)</label><?php hv_input('surname_en', $s, $disAll); ?></div>
          <div>
            <label>เพศ</label>
            <select name="sex" <?= hv_lk_sel(hv_is_locked('sex',$user,$canEdit,$studentLocked,$teacherLocked)) ?>>
              <option value="1" <?= (int)hv_val($s,'sex',1) === 1 ? 'selected' : '' ?>>ชาย</option>
              <option value="2" <?= (int)hv_val($s,'sex',1) === 2 ? 'selected' : '' ?>>หญิง</option>
            </select>
          </div>

          <div><label>เลขประจำตัวนักเรียน</label><?php hv_input('student_id', $s, hv_is_locked('student_id',$user,$canEdit,$studentLocked,$teacherLocked)); ?></div>
          <div>
            <label>ชั้นเรียน</label>
            <select name="class_now" <?= hv_lk_sel(hv_is_locked('class_now',$user,$canEdit,$studentLocked,$teacherLocked)) ?>>
              <?php for ($c=10; $c<=15; $c++): ?><option value="<?= $c ?>" <?= (int)hv_val($s,'class_now',10) === $c ? 'selected' : '' ?>><?= hv_e(hv_class_label($c)) ?></option><?php endfor; ?>
            </select>
          </div>
          <div><label>ห้อง</label><?php hv_input('room', $s, hv_is_locked('room',$user,$canEdit,$studentLocked,$teacherLocked), 'number'); ?></div>
          <div><label>เลขที่</label><?php hv_input('student_number', $s, hv_is_locked('student_number',$user,$canEdit,$studentLocked,$teacherLocked), 'number'); ?></div>

          <div><label>เลขประจำตัวประชาชน</label><?php hv_input('person_id', $s, hv_is_locked('person_id',$user,$canEdit,$studentLocked,$teacherLocked), 'text', '', 'maxlength="13"'); ?></div>
          <div><label>เลขที่ทางราชการออกให้ (กรณีต่างด้าว)</label><?php hv_input('official_id_number', $s, $disAll); ?></div>
          <div>
            <label>วัน/เดือน/ปีเกิด *</label>
            <?php hv_input('birth_date', $s, $disAll, 'date'); ?>
            <div id="agePreview" class="calc-pill">อายุ: -</div>
          </div>
          <div><label>เบอร์โทรนักเรียน</label><?php hv_input('student_phone', $s, $disAll, 'tel'); ?></div>

          <div><label>สัญชาติ</label><?php hv_input('nationality', $s, $disAll); ?></div>
          <div><label>เชื้อชาติ</label><?php hv_input('ethnicity', $s, $disAll); ?></div>
          <div><label>ศาสนา</label><?php hv_input('religion', $s, $disAll); ?></div>
        </div>

        <h4>2. ประวัติการเรียน</h4>
        <div class="grid">
          <div><label>จบการศึกษาระดับ *</label><?php hv_input('prev_edu_level', $s, $disAll, 'text', 'เช่น ป.6 / ม.3'); ?></div>
          <div><label>ผลการเรียนรวมเฉลี่ย (GPA)</label><?php hv_input('prev_gpa', $s, $disAll, 'text', 'เช่น 3.25'); ?></div>
          <div><label>จากโรงเรียน *</label><?php hv_input('prev_school_name', $s, $disAll); ?></div>
          <div><label>สังกัด *</label><?php hv_input('prev_school_affiliation', $s, $disAll, 'text', 'สพป./สพม./เอกชน'); ?></div>
          <div><label>ตำบล/แขวง</label><?php hv_input('prev_school_subdistrict', $s, $disAll); ?></div>
          <div><label>อำเภอ/เขต</label><?php hv_input('prev_school_district', $s, $disAll); ?></div>
          <div><label>จังหวัด</label><?php hv_input('prev_school_province', $s, $disAll); ?></div>
          <div><label>หมายเลขโทรศัพท์โรงเรียนเดิม</label><?php hv_input('prev_school_phone', $s, $disAll, 'tel'); ?></div>
        </div>

        <h4>3. ข้อมูลสุขภาพ</h4>
        <div class="grid">
          <div><label>น้ำหนัก (กก.)</label><?php hv_input('weight_kg', $s, $disAll, 'number', '', 'step="0.1"'); ?></div>
          <div>
            <label>ส่วนสูง (ซม.)</label>
            <?php hv_input('height_cm', $s, $disAll, 'number', '', 'step="0.1"'); ?>
            <div id="bmiPreview" class="calc-pill">BMI / รูปร่าง: -</div>
          </div>
          <div><label>หมู่โลหิต</label><?php hv_render_select('blood_group', $optBlood, hv_val($s,'blood_group'), $disAll); ?></div>
          <div><label>โรคประจำตัวของนักเรียน *</label><?php hv_render_select('has_chronic_disease', array('ไม่มีโรคประจำตัว','มีโรคประจำตัว'), hv_val($s,'has_chronic_disease'), $disAll); ?></div>
          <div style="grid-column:1 / -1;"><label>ระบุรายละเอียดโรคประจำตัว (ถ้ามี)</label><?php hv_input('chronic_disease_detail', $s, $disAll); ?></div>
        </div>

        <h4>4. ที่อยู่ตามทะเบียนบ้าน</h4>
        <div class="grid">
          <div><label>เลขที่</label><?php hv_input('reg_addr_no', $s, $disAll); ?></div>
          <div><label>หมู่บ้าน/อาคาร (ไม่มีใส่ -)</label><?php hv_input('reg_addr_village', $s, $disAll); ?></div>
          <div><label>หมู่ที่ (ไม่มีใส่ -)</label><?php hv_input('reg_addr_moo', $s, $disAll); ?></div>
          <div><label>ตำบล/แขวง</label><?php hv_input('reg_addr_subdistrict', $s, $disAll); ?></div>
          <div><label>อำเภอ/เขต</label><?php hv_input('reg_addr_district', $s, $disAll); ?></div>
          <div><label>จังหวัด</label><?php hv_input('reg_addr_province', $s, $disAll); ?></div>
          <div><label>รหัสไปรษณีย์</label><?php hv_input('reg_addr_zipcode', $s, $disAll, 'text', '', 'maxlength="5"'); ?></div>
        </div>

        <div class="sec-head">
          <h4>ที่อยู่ปัจจุบันของนักเรียน</h4>
          <?php if ($canEdit): ?><button type="button" class="btn btn-outline btn-sm" onclick="copyAddr('reg_addr','cur_addr')">คัดลอกจากทะเบียนบ้าน</button><?php endif; ?>
        </div>
        <div class="grid">
          <div><label>เลขที่</label><?php hv_input('cur_addr_no', $s, $disAll); ?></div>
          <div><label>หมู่บ้าน/อาคาร (ไม่มีใส่ -)</label><?php hv_input('cur_addr_village', $s, $disAll); ?></div>
          <div><label>หมู่ที่ (ไม่มีใส่ -)</label><?php hv_input('cur_addr_moo', $s, $disAll); ?></div>
          <div><label>ตำบล/แขวง</label><?php hv_input('cur_addr_subdistrict', $s, $disAll); ?></div>
          <div><label>อำเภอ/เขต</label><?php hv_input('cur_addr_district', $s, $disAll); ?></div>
          <div><label>จังหวัด</label><?php hv_input('cur_addr_province', $s, $disAll); ?></div>
          <div><label>รหัสไปรษณีย์</label><?php hv_input('cur_addr_zipcode', $s, $disAll, 'text', '', 'maxlength="5"'); ?></div>
        </div>

        <h4>5. ประเภทความด้อยโอกาส * (เลือกได้มากกว่า 1 ข้อ)</h4>
        <?php hv_render_checks('disadvantage_types', $optDisadv, hv_arr($s,'disadvantage_types'), $disAll); ?>

        <h4>6. ประเภทความพิการ * (เลือกได้มากกว่า 1 ข้อ)</h4>
        <?php hv_render_checks('disability_types', $optDisab, hv_arr($s,'disability_types'), $disAll); ?>
      </div>
    </div>

    <!-- ตอนที่ 2 -->
    <div class="section-pane" id="pane-p2">
      <div class="card">
        <h3>ตอนที่ 2 ข้อมูลครอบครัว ผู้ปกครอง พี่น้อง และภาพประกอบการเยี่ยมบ้าน</h3>

        <div class="sub-card">
          <h4 style="margin-top:0;">7. ข้อมูลบิดา *</h4>
          <div class="grid">
            <div><label>สถานะข้อมูลบิดา</label><?php hv_render_select('father_status', $optParentStatus, hv_val($s,'father_status'), $disAll, null); ?></div>
            <div><label>เลขบัตรประชาชนบิดา</label><?php hv_input('father_person_id', $s, $disAll, 'text', '', 'maxlength="13"'); ?></div>
            <div><label>เบอร์โทรศัพท์</label><?php hv_input('father_phone', $s, $disAll, 'tel'); ?></div>
            <div><label>คำนำหน้า *</label><?php hv_render_select('father_prename', $optPreAdult, hv_val($s,'father_prename'), $disAll); ?></div>
            <div><label>ชื่อ *</label><?php hv_input('father_name', $s, $disAll); ?></div>
            <div><label>นามสกุล *</label><?php hv_input('father_surname', $s, $disAll); ?></div>
            <div><label>อายุ (ปี) *</label><?php hv_input('father_age', $s, $disAll, 'number'); ?></div>
            <div><label>อาชีพ *</label><?php hv_input('father_occupation', $s, $disAll); ?></div>
            <div><label>รายได้ต่อเดือน (บาท)</label><?php hv_input('father_income', $s, $disAll, 'number'); ?></div>
            <div><label>สุขภาพ *</label><?php hv_render_select('father_health', $optParentHealth, hv_val($s,'father_health'), $disAll); ?></div>
          </div>
        </div>

        <div class="sub-card">
          <h4 style="margin-top:0;">ข้อมูลมารดา *</h4>
          <div class="grid">
            <div><label>สถานะข้อมูลมารดา</label><?php hv_render_select('mother_status', $optParentStatus, hv_val($s,'mother_status'), $disAll, null); ?></div>
            <div><label>เลขบัตรประชาชนมารดา</label><?php hv_input('mother_person_id', $s, $disAll, 'text', '', 'maxlength="13"'); ?></div>
            <div><label>เบอร์โทรศัพท์</label><?php hv_input('mother_phone', $s, $disAll, 'tel'); ?></div>
            <div><label>คำนำหน้า *</label><?php hv_render_select('mother_prename', $optPreAdult, hv_val($s,'mother_prename'), $disAll); ?></div>
            <div><label>ชื่อ *</label><?php hv_input('mother_name', $s, $disAll); ?></div>
            <div><label>นามสกุล *</label><?php hv_input('mother_surname', $s, $disAll); ?></div>
            <div><label>อายุ (ปี) *</label><?php hv_input('mother_age', $s, $disAll, 'number'); ?></div>
            <div><label>อาชีพ *</label><?php hv_input('mother_occupation', $s, $disAll); ?></div>
            <div><label>รายได้ต่อเดือน (บาท)</label><?php hv_input('mother_income', $s, $disAll, 'number'); ?></div>
            <div><label>สุขภาพ *</label><?php hv_render_select('mother_health', $optParentHealth, hv_val($s,'mother_health'), $disAll); ?></div>
          </div>
        </div>

        <h4>สถานภาพของพ่อแม่ *</h4>
        <div class="grid-2">
          <div><?php hv_render_select('parents_marital_status', $optMarital, hv_val($s,'parents_marital_status'), $disAll); ?></div>
          <div><?php hv_input('parents_marital_other', $s, $disAll, 'text', 'อื่น ๆ โปรดระบุ'); ?></div>
        </div>

        <div class="sub-card">
          <div class="sec-head" style="margin-top:0;">
            <h4>8. ข้อมูลผู้ปกครอง</h4>
            <?php if ($canEdit): ?>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" onclick="copyParent('father')">ดึงจากบิดา</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="copyParent('mother')">ดึงจากมารดา</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="copyAddr('cur_addr','guardian_addr')">ใช้ที่อยู่ปัจจุบันนักเรียน</button>
              </div>
            <?php endif; ?>
          </div>
          <div class="grid">
            <div><label>เกี่ยวข้องเป็น</label><?php hv_render_select('guardian_relation', array('บิดา','มารดา','อื่น ๆ'), hv_val($s,'guardian_relation'), $disAll); ?></div>
            <div><label>อื่น ๆ โปรดระบุ</label><?php hv_input('guardian_relation_other', $s, $disAll); ?></div>
            <div><label>เลขบัตรประชาชนผู้ปกครอง</label><?php hv_input('guardian_person_id', $s, $disAll, 'text', '', 'maxlength="13"'); ?></div>
            <div><label>เบอร์โทรศัพท์</label><?php hv_input('guardian_phone', $s, $disAll, 'tel'); ?></div>
            <div><label>คำนำหน้า *</label><?php hv_render_select('guardian_prename', $optPreAdult, hv_val($s,'guardian_prename'), $disAll); ?></div>
            <div><label>ชื่อ *</label><?php hv_input('guardian_name', $s, $disAll); ?></div>
            <div><label>นามสกุล *</label><?php hv_input('guardian_surname', $s, $disAll); ?></div>
            <div><label>อายุ (ปี) *</label><?php hv_input('guardian_age', $s, $disAll, 'number'); ?></div>
            <div><label>อาชีพ *</label><?php hv_input('guardian_occupation', $s, $disAll); ?></div>
            <div><label>รายได้ต่อเดือน (บาท)</label><?php hv_input('guardian_income', $s, $disAll, 'number'); ?></div>
            <div><label>การศึกษาสูงสุด</label><?php hv_render_select('guardian_education', $optEdu, hv_val($s,'guardian_education'), $disAll); ?></div>
            <div><label>โรคประจำตัวผู้ปกครอง</label><?php hv_render_select('guardian_has_disease', array('ไม่มีโรคประจำตัว','มีโรคประจำตัว'), hv_val($s,'guardian_has_disease'), $disAll); ?></div>
            <div style="grid-column:1 / -1;"><label>ระบุโรคประจำตัวผู้ปกครอง (ถ้ามี)</label><?php hv_input('guardian_disease_detail', $s, $disAll); ?></div>
            <div><label>บ้านเลขที่</label><?php hv_input('guardian_addr_no', $s, $disAll); ?></div>
            <div><label>หมู่บ้าน/อาคาร</label><?php hv_input('guardian_addr_village', $s, $disAll); ?></div>
            <div><label>หมู่ที่</label><?php hv_input('guardian_addr_moo', $s, $disAll); ?></div>
            <div><label>ตำบล/แขวง</label><?php hv_input('guardian_addr_subdistrict', $s, $disAll); ?></div>
            <div><label>อำเภอ/เขต</label><?php hv_input('guardian_addr_district', $s, $disAll); ?></div>
            <div><label>จังหวัด</label><?php hv_input('guardian_addr_province', $s, $disAll); ?></div>
            <div><label>รหัสไปรษณีย์</label><?php hv_input('guardian_addr_zipcode', $s, $disAll, 'text', '', 'maxlength="5"'); ?></div>
          </div>
        </div>

        <h4>9. ข้อมูลพี่น้องที่อาศัยอยู่ในครัวเรือนเดียวกัน/อยู่ร่วมกัน</h4>
        <div class="grid">
          <div><label>ลักษณะบุตร</label><?php hv_render_select('sibling_type', array('เป็นบุตรคนเดียว','มีพี่น้อง'), hv_val($s,'sibling_type'), $disAll); ?></div>
          <div><label>เป็นบุตรคนที่</label><?php hv_input('birth_order', $s, $disAll, 'number'); ?></div>
          <div><label>จากจำนวน (บิดา-มารดาเดียวกัน)</label><?php hv_input('total_siblings_same_parents', $s, $disAll, 'number'); ?></div>
          <div><label>พี่น้องกำลังศึกษา (ไม่นับตัวเอง)</label><?php hv_input('studying_sibling_count', $s, $disAll, 'number'); ?></div>
          <div><label>พี่ชาย/น้องชาย (คน)</label><?php hv_input('brother_count', $s, $disAll, 'number'); ?></div>
          <div><label>พี่สาว/น้องสาว (คน)</label><?php hv_input('sister_count', $s, $disAll, 'number'); ?></div>
          <div><label>พี่ต่างบิดา-มารดา (คน)</label><?php hv_input('half_older_sibling_count', $s, $disAll, 'number'); ?></div>
          <div><label>น้องต่างบิดา-มารดา (คน)</label><?php hv_input('half_younger_sibling_count', $s, $disAll, 'number'); ?></div>
        </div>

        <h4>10. ในครอบครัวนักเรียนสนิทสนมกับใครมากที่สุด * (เลือกได้มากกว่า 1 ข้อ)</h4>
        <?php hv_render_checks('closest_family_members', $optClosest, hv_arr($s,'closest_family_members'), $disAll); ?>
        <div style="max-width:340px;margin-top:6px;"><?php hv_input('closest_family_other', $s, $disAll, 'text', 'อื่น ๆ โปรดระบุ'); ?></div>

        <h4>11. เวลาทุกข์ใจ/มีปัญหา ส่วนใหญ่นักเรียนปรึกษาใคร * (เลือกได้มากกว่า 1 ข้อ)</h4>
        <?php hv_render_checks('consult_targets', $optConsult, hv_arr($s,'consult_targets'), $disAll); ?>
        <div class="grid-3" style="margin-top:8px;">
          <div><label>ญาติ (ระบุ)</label><?php hv_input('consult_relative_detail', $s, $disAll); ?></div>
          <div><label>Hotline (ระบุ)</label><?php hv_input('consult_hotline_detail', $s, $disAll); ?></div>
          <div><label>อื่น ๆ (ระบุ)</label><?php hv_input('consult_other', $s, $disAll); ?></div>
        </div>

        <h4>12. ภาพประกอบการเยี่ยมบ้านนักเรียน * (เลือกรูปแล้วระบบจะบันทึกให้อัตโนมัติทันที · JPG / PNG / WebP ไม่เกิน 5MB)</h4>
        <div class="grid-3">
          <div class="photo-slot">
            <label>รูปถ่ายนักเรียน</label>
            <div class="photo-preview" id="prev_student_photo"><?= hv_photo_preview(hv_val($s,'student_photo',''), 'ยังไม่มีรูปนักเรียน') ?></div>
            <input type="file" name="student_photo" accept="image/jpeg,image/png,image/webp" <?= $disAll ? 'disabled' : '' ?> onchange="previewImg(this,'prev_student_photo','student_photo')">
            <div id="stat_student_photo" style="font-size:12px;margin-top:5px;font-weight:600;color:#475569;"></div>
          </div>
          <div class="photo-slot">
            <label>รูปที่ 1 ภายนอกที่พักอาศัย *</label>
            <div class="photo-preview" id="prev_house_photo_ext"><?= hv_photo_preview(hv_val($s,'house_photo_ext',''), 'เห็นหลังคาและฝาบ้าน') ?></div>
            <input type="file" name="house_photo_ext" accept="image/jpeg,image/png,image/webp" <?= $disAll ? 'disabled' : '' ?> onchange="previewImg(this,'prev_house_photo_ext','house_photo_ext')">
            <div id="stat_house_photo_ext" style="font-size:12px;margin-top:5px;font-weight:600;color:#475569;"></div>
          </div>
          <div class="photo-slot">
            <label>รูปที่ 2 ภายในที่พักอาศัย</label>
            <div class="photo-preview" id="prev_house_photo_int"><?= hv_photo_preview(hv_val($s,'house_photo_int',''), 'เห็นพื้นบ้านและภายใน') ?></div>
            <input type="file" name="house_photo_int" accept="image/jpeg,image/png,image/webp" <?= $disAll ? 'disabled' : '' ?> onchange="previewImg(this,'prev_house_photo_int','house_photo_int')">
            <div id="stat_house_photo_int" style="font-size:12px;margin-top:5px;font-weight:600;color:#475569;"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- ตอนที่ 3 -->
    <div class="section-pane" id="pane-p3">
      <div class="card">
        <h3>ตอนที่ 3 ข้อมูลสถานะครัวเรือน และการเดินทาง (ข้อ 13–24)</h3>

        <h4>13. สถานะที่อยู่อาศัย *</h4>
        <div class="grid-3">
          <div><label>สถานะ</label><?php hv_render_select('housing_status', $optHousing, hv_val($s,'housing_status'), $disAll); ?></div>
          <div><label>ค่าเช่าต่อเดือน (บาท กรณีบ้านเช่า)</label><?php hv_input('housing_rent_amount', $s, $disAll, 'number'); ?></div>
          <div><label>อื่น ๆ โปรดระบุ</label><?php hv_input('housing_status_other', $s, $disAll); ?></div>
        </div>

        <h4>14. ลักษณะกายภาพของบ้าน *</h4>
        <div class="grid-2">
          <div><?php hv_render_select('house_type', $optHouseType, hv_val($s,'house_type'), $disAll); ?></div>
          <div><?php hv_input('house_type_other', $s, $disAll, 'text', 'อื่น ๆ โปรดระบุ'); ?></div>
        </div>

        <h4>15. ครัวเรือนมีภาระพึ่งพิง * (เลือกได้มากกว่า 1 ข้อ)</h4>
        <?php hv_render_checks('household_dependents', $optDependent, hv_arr($s,'household_dependents'), $disAll); ?>

        <h4>16. ความปลอดภัยของที่อยู่อาศัยและสภาพแวดล้อมบริเวณบ้าน *</h4>
        <?php hv_render_radios('home_safety', array('ดี/มั่นคง/ปลอดภัย/เป็นสัดส่วน','เสี่ยง'), hv_val($s,'home_safety'), $disAll); ?>
        <div style="margin-top:6px;">
          <label style="font-weight:400;color:#475569;">กรณีเสี่ยง (เลือกได้มากกว่า 1 ข้อ):</label>
          <?php hv_render_checks('home_safety_risks', $optSafetyRisk, hv_arr($s,'home_safety_risks'), $disAll); ?>
          <div style="max-width:420px;margin-top:6px;"><?php hv_input('home_safety_other', $s, $disAll, 'text', 'อื่น ๆ โปรดระบุ'); ?></div>
        </div>

        <h4>17. นักเรียนพักอาศัยอยู่กับ * (ตอบเพียง 1 ข้อ)</h4>
        <div class="grid">
          <div style="grid-column:span 2;"><label>พักอาศัยอยู่กับ</label><?php hv_render_select('living_with', $optLiving, hv_val($s,'living_with'), $disAll); ?></div>
          <div><label>กรณีผู้ปกครองที่ไม่ใช่บิดา-มารดา (เกี่ยวข้องเป็น)</label><?php hv_input('living_with_guardian_rel', $s, $disAll); ?></div>
          <div><label>กรณีพักอยู่คนเดียว (ระบุหอพัก/บ้านเช่า)</label><?php hv_input('living_with_alone_detail', $s, $disAll); ?></div>
          <div style="grid-column:1 / -1;"><label>อื่น ๆ โปรดระบุ</label><?php hv_input('living_with_other', $s, $disAll); ?></div>
        </div>

        <h4>18–21. การเดินทางมาโรงเรียน</h4>
        <div class="grid">
          <div><label>18. วิธีการเดินทาง</label><?php hv_render_select('commute_method', $optCommute, hv_val($s,'commute_method'), $disAll); ?></div>
          <div><label>อื่น ๆ โปรดระบุ</label><?php hv_input('commute_method_other', $s, $disAll); ?></div>
          <div><label>19. ระยะทางจากบ้านถึงโรงเรียน</label><?php hv_render_select('commute_distance', $optDist, hv_val($s,'commute_distance'), $disAll); ?></div>
          <div><label>20. ระยะเวลาเดินทาง</label><?php hv_render_select('commute_duration', $optDur, hv_val($s,'commute_duration'), $disAll); ?></div>
          <div><label>21. สภาพแวดล้อมระหว่างเดินทาง *</label><?php hv_render_select('commute_safety', array('ปลอดภัย','เสี่ยงอันตราย'), hv_val($s,'commute_safety'), $disAll); ?></div>
          <div style="grid-column:span 3;"><label>กรณีเสี่ยงอันตราย ระบุ</label><?php hv_input('commute_safety_risk', $s, $disAll); ?></div>
        </div>

        <h4>22. แหล่งไฟฟ้าหลัก *</h4>
        <?php hv_render_radios('electricity_source', array('มีไฟฟ้า','ไม่มีไฟฟ้า/ไม่มีเครื่องกำเนิดไฟฟ้าชนิดอื่น ๆ'), hv_val($s,'electricity_source'), $disAll); ?>
        <div style="margin-top:6px;">
          <label style="font-weight:400;color:#475569;">กรณีมีไฟฟ้า:</label>
          <?php hv_render_checks('electricity_subtypes', $optElecSub, hv_arr($s,'electricity_subtypes'), $disAll); ?>
        </div>

        <h4>23. แหล่งน้ำดื่ม * (เลือกได้มากกว่า 1 ข้อ)</h4>
        <?php hv_render_checks('drinking_water_sources', $optWater, hv_arr($s,'drinking_water_sources'), $disAll); ?>

        <h4>24. สภาพที่พักอาศัยและความปลอดภัยด้านภัยพิบัติ * (เลือกได้มากกว่า 1 ข้อ)</h4>
        <?php hv_render_checks('disaster_risks', $optDisaster, hv_arr($s,'disaster_risks'), $disAll); ?>
      </div>
    </div>

    <!-- ตอนที่ 4 -->
    <div class="section-pane" id="pane-p4">
      <div class="card">
        <h3>ตอนที่ 4 ข้อมูลเชิงลึก (เพื่อนสนิทของนักเรียน)</h3>
        <div class="sub-card">
          <h4 style="margin-top:0;">เพื่อนสนิทภายในโรงเรียน</h4>
          <div class="grid">
            <div><label>คำนำหน้า</label><?php hv_render_select('friend_in_prename', $optPreStu, hv_val($s,'friend_in_prename'), $disAll); ?></div>
            <div><label>ชื่อ</label><?php hv_input('friend_in_name', $s, $disAll); ?></div>
            <div><label>นามสกุล</label><?php hv_input('friend_in_surname', $s, $disAll); ?></div>
            <div><label>ชื่อเล่น</label><?php hv_input('friend_in_nickname', $s, $disAll); ?></div>
            <div><label>ชั้น</label><?php hv_input('friend_in_class', $s, $disAll, 'text', 'เช่น ม.4'); ?></div>
            <div><label>ห้อง</label><?php hv_input('friend_in_room', $s, $disAll); ?></div>
            <div><label>หมายเลขโทรศัพท์</label><?php hv_input('friend_in_phone', $s, $disAll, 'tel'); ?></div>
          </div>
        </div>
        <div class="sub-card">
          <h4 style="margin-top:0;">เพื่อนสนิทภายนอกโรงเรียน</h4>
          <div class="grid">
            <div><label>คำนำหน้า</label><?php hv_render_select('friend_out_prename', $optPreStu, hv_val($s,'friend_out_prename'), $disAll); ?></div>
            <div><label>ชื่อ</label><?php hv_input('friend_out_name', $s, $disAll); ?></div>
            <div><label>นามสกุล</label><?php hv_input('friend_out_surname', $s, $disAll); ?></div>
            <div><label>ชื่อเล่น</label><?php hv_input('friend_out_nickname', $s, $disAll); ?></div>
            <div><label>หมายเลขโทรศัพท์</label><?php hv_input('friend_out_phone', $s, $disAll, 'tel'); ?></div>
          </div>
        </div>
      </div>
    </div>

    <!-- ตอนที่ 5 -->
    <?php if ($user['status'] !== 6): ?>
    <div class="section-pane" id="pane-p5">
      <div class="card">
        <h3>ตอนที่ 5 ความคิดเห็นครูประจำชั้น/ครูที่ปรึกษา (ข้อ 25–26) *</h3>
        <div id="part5ErrorBox" class="notice" style="display:none;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;"></div>
        <div style="font-size:13px;color:#b45309;background:#fffbeb;border:1px solid #fde68a;padding:8px 12px;border-radius:6px;margin-bottom:12px;">
          ต้องกรอกข้อมูลในตอนที่ 5 ให้ครบทุกช่องและติ๊กยืนยันการแจ้งวัตถุประสงค์ จึงจะสามารถบันทึกข้อมูลได้
        </div>
        <div class="sec-head" style="margin-top:0;">
          <h4>25. ข้อมูลครูประจำชั้น/ครูที่ปรึกษา *</h4>
          <?php if ($canEdit): ?>
            <button type="button" class="btn btn-outline btn-sm" onclick="fillAdvisor()">ดึงชื่อครูจากผู้เข้าสู่ระบบ</button>
          <?php endif; ?>
        </div>
        <div class="grid">
          <div><label>คำนำหน้า *</label><?php hv_input('advisor_prename', $s, $disAll); ?></div>
          <div><label>ชื่อ *</label><?php hv_input('advisor_name', $s, $disAll); ?></div>
          <div><label>นามสกุล *</label><?php hv_input('advisor_surname', $s, $disAll); ?></div>
          <div><label>ตำแหน่ง *</label><?php hv_input('advisor_position', $s, $disAll, 'text', 'เช่น ครูชำนาญการ'); ?></div>
          <div><label>หมายเลขโทรศัพท์ *</label><?php hv_input('advisor_phone', $s, $disAll, 'tel'); ?></div>
        </div>

        <h4>26. ข้อสรุปจากการเยี่ยมบ้าน *</h4>
        <div style="margin-bottom:12px;">
          <label>สภาพที่น่าเป็นห่วงและความต้องการจำเป็น (การให้ความช่วยเหลือเบื้องต้น) *</label>
          <textarea name="teacher_concern_notes" id="f_teacher_concern_notes" rows="4" <?= hv_lk($disAll) ?>><?= hv_e(hv_val($s,'teacher_concern_notes')) ?></textarea>
        </div>
        <div style="margin-bottom:12px;">
          <label>ข้อสรุปจากการเยี่ยมบ้าน *</label>
          <textarea name="teacher_summary_notes" id="f_teacher_summary_notes" rows="4" <?= hv_lk($disAll) ?>><?= hv_e(hv_val($s,'teacher_summary_notes')) ?></textarea>
        </div>
        <label class="check-item" style="background:#f8fafc;border:1px solid #cbd5e1;padding:10px 12px;border-radius:8px;width:100%;">
          <input type="checkbox" name="advisor_consent_notified" id="f_advisor_consent_notified" value="1" <?= !empty($s['advisor_consent_notified']) ? 'checked' : '' ?> <?= $disAll ? 'disabled' : '' ?>>
          <span>ได้มีการแจ้งวัตถุประสงค์การขอข้อมูลตามแบบเก็บข้อมูลเยี่ยมบ้านนักเรียนรายบุคคลแก่ผู้ให้ข้อมูลเรียบร้อยแล้ว *</span>
        </label>
      </div>
    </div>
    <?php endif; ?>

    <?php if ($canEdit): ?>
    <div class="sticky-bar">
      <div class="sticky-inner">
        <div style="font-size:13px;color:#475569;">แก้ไขข้อมูลครบทั้ง 5 ตอนแล้วกดบันทึก (ระบบจะบันทึกทุกตอนพร้อมกัน)</div>
        <button type="submit" class="btn">บันทึกข้อมูลเยี่ยมบ้าน</button>
      </div>
    </div>
    <?php endif; ?>
  </form>
</div>

<script>
(function() {
  var btns = document.querySelectorAll('.tab-btn');
  var panes = document.querySelectorAll('.section-pane');
  for (var i = 0; i < btns.length; i++) {
    btns[i].onclick = function() {
      var target = this.getAttribute('data-tab');
      for (var j = 0; j < btns.length; j++) btns[j].classList.remove('active');
      this.classList.add('active');
      for (var k = 0; k < panes.length; k++) {
        if (target === 'all' || panes[k].id === 'pane-' + target) {
          panes[k].classList.add('active');
        } else {
          panes[k].classList.remove('active');
        }
      }
    };
  }

  function updateAge() {
    var el = document.getElementById('f_birth_date');
    var out = document.getElementById('agePreview');
    if (!el || !out || !el.value) { if (out) out.innerText = 'อายุ: -'; return; }
    var d = new Date(el.value);
    if (isNaN(d.getTime())) { out.innerText = 'อายุ: -'; return; }
    var now = new Date();
    var y = now.getFullYear() - d.getFullYear();
    var m = now.getMonth() - d.getMonth();
    if (now.getDate() < d.getDate()) m--;
    if (m < 0) { y--; m += 12; }
    out.innerText = (y >= 0) ? ('อายุ: ' + y + ' ปี ' + m + ' เดือน') : 'อายุ: -';
  }

  function updateBmi() {
    var wEl = document.getElementById('f_weight_kg');
    var hEl = document.getElementById('f_height_cm');
    var out = document.getElementById('bmiPreview');
    if (!wEl || !hEl || !out) return;
    var w = parseFloat(wEl.value);
    var h = parseFloat(hEl.value);
    if (!w || !h || w <= 0 || h <= 0) { out.innerText = 'BMI / รูปร่าง: -'; return; }
    var hm = h / 100;
    var bmi = w / (hm * hm);
    var shape = (bmi < 18.5) ? 'ผอม' : (bmi < 23) ? 'สมส่วน' : (bmi < 25) ? 'ท้วม' : (bmi < 30) ? 'น้ำหนักเกิน' : 'อ้วน';
    out.innerText = 'BMI: ' + bmi.toFixed(1) + ' (' + shape + ')';
  }

  var bd = document.getElementById('f_birth_date');
  var wk = document.getElementById('f_weight_kg');
  var hc = document.getElementById('f_height_cm');
  if (bd) bd.onchange = updateAge;
  if (wk) wk.oninput = updateBmi;
  if (hc) hc.oninput = updateBmi;
  updateAge();
  updateBmi();

  var hvForm = document.getElementById('hvForm');
  var isTeacherOrAdmin = <?= ($user['status'] !== 6 && $canEdit) ? 'true' : 'false' ?>;
  if (hvForm && isTeacherOrAdmin) {
    hvForm.onsubmit = function(e) {
      var missing = [];
      var req = [
        ['f_advisor_prename', 'คำนำหน้าครูที่ปรึกษา'],
        ['f_advisor_name', 'ชื่อครูที่ปรึกษา'],
        ['f_advisor_surname', 'นามสกุลครูที่ปรึกษา'],
        ['f_advisor_position', 'ตำแหน่งครูที่ปรึกษา'],
        ['f_advisor_phone', 'หมายเลขโทรศัพท์ครูที่ปรึกษา'],
        ['f_teacher_concern_notes', 'สภาพที่น่าเป็นห่วงและความต้องการจำเป็น'],
        ['f_teacher_summary_notes', 'ข้อสรุปจากการเยี่ยมบ้าน']
      ];
      for (var r = 0; r < req.length; r++) {
        var el = document.getElementById(req[r][0]);
        if (!el || String(el.value || '').replace(/^\\s+|\\s+$/g, '') === '') {
          missing.push(req[r][1]);
        }
      }
      var chk = document.getElementById('f_advisor_consent_notified');
      if (!chk || !chk.checked) {
        missing.push('เครื่องหมายยืนยันการแจ้งวัตถุประสงค์การขอข้อมูล');
      }
      if (missing.length > 0) {
        e.preventDefault();
        for (var j = 0; j < btns.length; j++) {
          if (btns[j].getAttribute('data-tab') === 'p5') btns[j].classList.add('active');
          else btns[j].classList.remove('active');
        }
        for (var k = 0; k < panes.length; k++) {
          if (panes[k].id === 'pane-p5') panes[k].classList.add('active');
          else panes[k].classList.remove('active');
        }
        var errBox = document.getElementById('part5ErrorBox');
        if (errBox) {
          errBox.innerText = 'ไม่สามารถบันทึกได้ กรุณากรอกข้อมูลตอนที่ 5 ให้ครบทุกช่อง: ' + missing.join(', ');
          errBox.style.display = 'block';
        }
        window.scrollTo(0, 0);
        return false;
      }
      return true;
    };
  }
})();

function setVal(id, v) { var el = document.getElementById('f_' + id); if (el && !el.disabled) el.value = v; }
function getVal(id) { var el = document.getElementById('f_' + id); return el ? el.value : ''; }

function copyAddr(src, dst) {
  var keys = ['no','village','moo','subdistrict','district','province','zipcode'];
  for (var i = 0; i < keys.length; i++) {
    setVal(dst + '_' + keys[i], getVal(src + '_' + keys[i]));
  }
}

function copyParent(who) {
  setVal('guardian_relation', who === 'father' ? 'บิดา' : 'มารดา');
  setVal('guardian_relation_other', '');
  var keys = ['person_id','phone','prename','name','surname','age','occupation','income'];
  for (var i = 0; i < keys.length; i++) {
    setVal('guardian_' + keys[i], getVal(who + '_' + keys[i]));
  }
}

function fillAdvisor() {
  setVal('advisor_prename', <?= json_encode($user['prename'], JSON_UNESCAPED_UNICODE) ?>);
  setVal('advisor_name', <?= json_encode($user['name'], JSON_UNESCAPED_UNICODE) ?>);
  setVal('advisor_surname', <?= json_encode($user['surname'], JSON_UNESCAPED_UNICODE) ?>);
}

function previewImg(input, boxId, fieldName) {
  var box = document.getElementById(boxId);
  if (!box || !input.files || !input.files[0]) return;
  var file = input.files[0];
  var reader = new FileReader();
  reader.onload = function(e) {
    box.innerHTML = '';
    var img = document.createElement('img');
    img.src = e.target.result;
    box.appendChild(img);
  };
  reader.readAsDataURL(file);

  if (!fieldName) return;
  var stEl = document.getElementById('stat_' + fieldName);
  if (stEl) {
    stEl.style.color = '#1d4ed8';
    stEl.innerText = 'กำลังบันทึกรูปภาพ...';
  }

  var formEl = document.getElementById('hvForm');
  var csrfInput = formEl ? formEl.querySelector('input[name="csrf_token"]') : null;
  var idInput = formEl ? formEl.querySelector('input[name="id"]') : null;
  if (!csrfInput || !idInput) return;

  var fd = new FormData();
  fd.append('csrf_token', csrfInput.value);
  fd.append('id', idInput.value);
  fd.append('field', fieldName);
  fd.append('photo', file);

  var xhr = new XMLHttpRequest();
  xhr.open('POST', 'upload_photo.php', true);
  xhr.onreadystatechange = function() {
    if (xhr.readyState !== 4) return;
    var res = null;
    try { res = JSON.parse(xhr.responseText); } catch (err) { res = null; }
    if (xhr.status === 200 && res && res.ok) {
      if (stEl) {
        stEl.style.color = '#15803d';
        stEl.innerText = 'บันทึกรูปภาพเรียบร้อยแล้ว';
      }
      input.value = '';
      if (res.progress) {
        var pt = document.getElementById('hvProgText');
        var pb = document.getElementById('hvProgBar');
        if (pt) {
          pt.style.color = res.progress.fg;
          var extra = res.progress.note ? (' · ' + res.progress.note) : '';
          pt.innerHTML = '<span>ความคืบหน้า · รูป ' + res.progress.photo_count + '/3</span><span>' + res.progress.percent + '% (' + res.progress.done + '/' + res.progress.total + ' หัวข้อ)' + extra + '</span>';
        }
        if (pb) {
          pb.style.width = res.progress.percent + '%';
          pb.style.background = res.progress.bar;
        }
      }
      if (res.status) {
        var sb = document.getElementById('hvStatusBadge');
        if (sb) {
          sb.innerText = res.status.text;
          sb.style.color = res.status.fg;
          sb.style.background = res.status.bg;
          sb.style.borderColor = res.status.bd;
        }
      }
    } else {
      if (stEl) {
        stEl.style.color = '#dc2626';
        stEl.innerText = (res && res.message) ? res.message : 'บันทึกรูปภาพไม่สำเร็จ กรุณาลองใหม่';
      }
    }
  };
  xhr.send(fd);
}
</script>
</body>
</html>
`,
  },
  {
    path: 'Homevisit/README.md',
    filename: 'README.md',
    language: 'markdown',
    title: 'คู่มือการติดตั้งในระบบเดิม (smss)',
    description: 'ขั้นตอนการวางโฟลเดอร์ Homevisit/ การรัน SQL และการเชื่อมโยงสิทธิ์เข้ากับเมนูโปรแกรมเดิม',
    content: `# คู่มือการติดตั้งโมดูล Homevisit

## โครงสร้างโฟลเดอร์
วางโฟลเดอร์ \`Homevisit/\` ไว้ระดับเดียวกับไฟล์ \`smss_connect.php\` ของระบบเดิม:

\`\`\`
smss_root/
├── smss_connect.php
└── Homevisit/
    ├── config/
    │   └── auth.php
    ├── sql/
    │   └── homevisit_migration.sql
    ├── uploads/          (chmod 755 สำหรับเก็บภาพถ่ายเยี่ยมบ้าน)
    ├── index.php
    ├── school_report.php (รายงานภาพรวมทั้งโรงเรียนสำหรับครูและ Admin)
    ├── special_report.php (รายงานเงื่อนไขพิเศษ กรองนักเรียนทั้งโรงเรียน 16 เงื่อนไข + ส่งออก CSV/Excel)
    ├── export_all_csv.php (ส่งออก CSV ข้อมูลนักเรียนทั้งหมด เฉพาะ Admin)
    ├── form.php
    ├── save.php
    ├── upload_photo.php  (อัปโหลดและบันทึกรูปภาพทันทีที่เลือกไฟล์)
    ├── admin_actions.php
    ├── logout.php
    └── print_pdf.php
\`\`\`

## ขั้นตอนการติดตั้ง
1. สำรองฐานข้อมูล \`smss\` ก่อนทุกครั้ง
2. นำเข้าไฟล์ \`Homevisit/sql/homevisit_migration.sql\` ผ่าน phpMyAdmin หรือ MySQL CLI
3. สร้างโฟลเดอร์ \`Homevisit/uploads/\` และตั้งสิทธิ์ให้ PHP เขียนไฟล์ได้
4. เพิ่มลิงก์เมนูในระบบเดิมชี้ไปที่ \`Homevisit/index.php\`
5. ระบบจะตรวจจับ \`$_SESSION['login_status']\` อัตโนมัติ (99 = Admin, 4 = ครูที่ปรึกษา, 6 = นักเรียน)

## มาตรการความปลอดภัยที่จัดเตรียมไว้
- ใช้ Prepared Statements ทุกคำสั่ง SQL
- ตรวจสอบ \`uid_rab\` และ \`pwd_rab\` ของครูเทียบกับตาราง \`system_user\`
- บังคับ Allowlist ฟิลด์ที่อนุญาตให้แก้ไขตามบทบาทในฝั่งเซิร์ฟเวอร์ (\`save.php\`)
- ป้องกัน CSRF ทุกคำสั่งบันทึก/เพิ่ม/ลบ/ตั้งค่า
- ตรวจสอบ MIME type และสุ่มชื่อไฟล์รูปภาพใหม่ทุกครั้งที่อัปโหลด
- Escaping ข้อความขาออกทุกจุดด้วย \`htmlspecialchars\`
- เพิ่มไฟล์ \`.htaccess\` ใน \`uploads/\` เพื่อปิดการรันสคริปต์ PHP

## คำแนะนำไฟล์ uploads/.htaccess
\`\`\`apache
php_flag engine off
RemoveHandler .php .phtml .php5
Options -ExecCGI -Indexes
\`\`\`
`,
  },
];
