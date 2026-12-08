/**
 * RABIES VACCINE SURVEILLANCE SYSTEM
 * Aggregate monthly reporting API.
 * Spreadsheet ID: 1Qqq51xcNZJEtCCB4Frehp93-uReX1gU9
 * Never store patient-identifiable data in this workbook.
 */
const SPREADSHEET_ID = '1Qqq51xcNZJEtCCB4Frehp93-uReX1gU9';
const MASTER_SHEET = 'ทะเบียนรายงาน';
const HEADERS = ['ปีงบประมาณ','เดือน','รหัสหน่วยบริการ','หน่วยบริการ','ผู้สัมผัสทั้งหมด','ครบชุด','ระหว่างฉีดให้ครบชุด','ไม่ครบชุด','ได้รับวัคซีนรวม','ติดตามผู้รับวัคซีนไม่ครบชุด','ยังไม่ได้รับวัคซีน','ติดตามผู้ยังไม่ได้รับวัคซีน','สถานะ','หมายเหตุ','วันที่บันทึก','Report ID'];

function setupRabiesSurveillance() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(MASTER_SHEET);
  if (!sh) sh = ss.insertSheet(MASTER_SHEET);
  if (sh.getLastRow() === 0) {
    sh.getRange(1,1,1,HEADERS.length).setValues([HEADERS]);
    sh.setFrozenRows(1);
    sh.getRange(1,1,1,HEADERS.length).setFontWeight('bold').setBackground('#071d3b').setFontColor('#ffffff').setWrap(true);
    sh.autoResizeColumns(1, HEADERS.length);
  }
  return {ok:true,spreadsheet:ss.getUrl(),sheet:MASTER_SHEET};
}
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'health';
  let result;
  try {
    if (action === 'health') result = {ok:true,service:'Rabies Vaccine Surveillance API',version:'1.0'};
    else if (action === 'list') result = listReports_(e.parameter.period || '');
    else result = {ok:false,error:'Unknown action'};
  } catch (err) { result = {ok:false,error:String(err)}; }
  const callback = e && e.parameter && e.parameter.callback;
  return callback
    ? ContentService.createTextOutput(callback + '(' + JSON.stringify(result) + ');').setMimeType(ContentService.MimeType.JAVASCRIPT)
    : ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.action === 'upsertMany' && Array.isArray(body.reports)) {
      const result = upsertReports_(body.reports);
      return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({ok:false,error:'Unknown action'})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok:false,error:String(err)})).setMimeType(ContentService.MimeType.JSON);
  }
}
function listReports_(period) {
  const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(MASTER_SHEET);
  if (!sh || sh.getLastRow() < 2) return {ok:true,reports:[]};
  const values = sh.getRange(2,1,sh.getLastRow()-1,HEADERS.length).getValues();
  const reports = values.filter(r => !period || String(r[0]) + '-' + String(r[1]) === period).map(r => ({
    year:String(r[0]),month:String(r[1]),period:String(r[0])+'-'+String(r[1]),
    facilityId:String(r[2]),facility:String(r[3]),contacts:Number(r[4]),complete:Number(r[5]),
    inProgress:Number(r[6]),incomplete:Number(r[7]),vaccinated:Number(r[8]),
    followIncomplete:Number(r[9]),notVaccinated:Number(r[10]),followNotVaccinated:Number(r[11]),
    status:String(r[12]),notes:String(r[13]),updatedAt:r[14] instanceof Date?r[14].toISOString():String(r[14]),id:String(r[15])
  }));
  return {ok:true,reports:reports};
}
function upsertReports_(reports) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sh = ss.getSheetByName(MASTER_SHEET);
    if (!sh) { setupRabiesSurveillance(); sh = ss.getSheetByName(MASTER_SHEET); }
    const last = sh.getLastRow();
    const existing = last > 1 ? sh.getRange(2,1,last-1,HEADERS.length).getValues() : [];
    const index = {};
    existing.forEach((r,i) => { index[String(r[0])+'|'+String(r[1])+'|'+String(r[2])] = i+2; });
    let inserted=0,updated=0;
    reports.forEach(r => {
      const vaccinated = Number(r.complete||0)+Number(r.inProgress||0)+Number(r.incomplete||0);
      const valid = Number(r.contacts||0) === vaccinated + Number(r.notVaccinated||0)
        && Number(r.followIncomplete||0) <= Number(r.incomplete||0)
        && Number(r.followNotVaccinated||0) <= Number(r.notVaccinated||0);
      if (!r.facilityId || !r.period || !valid) throw new Error('Invalid report: ' + (r.facilityId||'unknown facility'));
      const row = [r.year,r.month,r.facilityId,r.facility,Number(r.contacts||0),Number(r.complete||0),Number(r.inProgress||0),Number(r.incomplete||0),vaccinated,Number(r.followIncomplete||0),Number(r.notVaccinated||0),Number(r.followNotVaccinated||0),r.status,r.notes||'',r.updatedAt||new Date(),r.id||Utilities.getUuid()];
      const key=String(r.year)+'|'+String(r.month)+'|'+String(r.facilityId);
      if (index[key]) { sh.getRange(index[key],1,1,HEADERS.length).setValues([row]); updated++; }
      else { sh.appendRow(row); inserted++; }
    });
    return {ok:true,inserted:inserted,updated:updated};
  } finally { lock.releaseLock(); }
}