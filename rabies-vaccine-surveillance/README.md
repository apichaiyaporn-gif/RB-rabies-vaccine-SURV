# RABIES VACCINE SURVEILLANCE SYSTEM

ระบบรายงานผู้สัมผัสมารับวัคซีนป้องกันโรคพิษสุนัขบ้า — อำเภอรัตนบุรี จังหวัดสุรินทร์

## ขอบเขต Prototype
- Dashboard สถานะรายงาน 16 หน่วยบริการ
- บันทึกฉบับร่าง / ยืนยันรายงาน พร้อมตรวจสอบสมการยอดรวม
- ทะเบียนรายงานและส่งออก CSV ภาษาไทย UTF-8 BOM
- LocalStorage แยกตามปีงบประมาณและเดือน
- รองรับ Google Apps Script API สำหรับซิงค์ข้อมูลสรุปกับ Google Sheets

## ข้อมูลที่ยังต้องยืนยัน
1. รายชื่อจริงและรหัสหน่วยบริการทั้ง 16 แห่ง (ปัจจุบันใช้ชื่อชั่วคราว “หน่วยบริการ 01–16” เพื่อไม่สร้างชื่อขึ้นเอง)
2. การอนุมัติสิทธิ์เข้าถึง Google Apps Script Web App และนโยบายผู้เข้าถึง
3. การทดสอบอ่าน/เขียนกับ Spreadsheet จริงหลัง Deploy Apps Script

## ติดตั้ง Google Sheets API
1. เปิด [Google Sheet เป้าหมาย](https://docs.google.com/spreadsheets/d/1Qqq51xcNZJEtCCB4Frehp93-uReX1gU9/edit)
2. ไปที่ Extensions → Apps Script
3. คัดลอกไฟล์ `gas/Code.gs` ไปใส่ในโปรเจกต์ Apps Script
4. บันทึก เลือกฟังก์ชัน `setupRabiesSurveillance` แล้วกด Run เพื่อสร้างแท็บทะเบียนรายงาน
5. Deploy → New deployment → Web app และกำหนดผู้เข้าถึงตามที่หน่วยงานอนุมัติ
6. คัดลอก URL ที่ลงท้ายด้วย `/exec` ไปวางในเมนูตั้งค่าการเชื่อมต่อ

> การเชื่อมต่อยังไม่ถือว่าสำเร็จจนกว่าจะ Deploy Apps Script และทดสอบอ่าน/เขียนกับชีตจริง การส่งข้อมูลแบบ no-cors จะอ่านผลตอบกลับโดยตรงไม่ได้ ให้ดึงข้อมูลกลับมาตรวจสอบหลังซิงค์

## ความปลอดภัย
- เก็บเฉพาะข้อมูลสรุประดับหน่วยบริการ ไม่เก็บชื่อหรือข้อมูลระบุตัวบุคคล
- จำกัดสิทธิ์ Spreadsheet และ Apps Script ตามนโยบายหน่วยงาน
- ไม่ใส่ API key หรือรหัสผ่านใน repository
- LocalStorage เป็นข้อมูลเฉพาะ Browser/อุปกรณ์ ไม่ใช่ฐานข้อมูลกลาง

เว็บไซต์นี้เป็น static web app ในโฟลเดอร์นี้ มี GitHub Actions workflow สำหรับเผยแพร่ GitHub Pages เมื่อเปิดใช้ Pages แบบ GitHub Actions ใน repository แล้ว