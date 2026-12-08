const $=id=>document.getElementById(id);
const FACILITIES=[
 {id:"01",name:"รพ.สต.ธาตุ"},
 {id:"02",name:"รพ.สต.แก"},
 {id:"03",name:"รพ.สต.บ้านบึง"},
 {id:"04",name:"รพ.สต.บ้านดอนแรด"},
 {id:"05",name:"รพ.สต.หนองบัวทอง"},
 {id:"06",name:"รพ.สต.บ้านดินแดง"},
 {id:"07",name:"รพ.สต.หนองบัวบาน"},
 {id:"08",name:"รพ.สต.บ้านคอนสวรรค์"},
 {id:"09",name:"รพ.สต.ไผ่"},
 {id:"10",name:"รพ.สต.บ้านหนองกระทุง"},
 {id:"11",name:"รพ.สต.เบิด"},
 {id:"12",name:"รพ.สต.น้ำเขียว"},
 {id:"13",name:"รพ.สต.กุดขาคีม"},
 {id:"14",name:"รพ.สต.ยางสว่าง"},
 {id:"15",name:"รพ.สต.ทับใหญ่"},
 {id:"16",name:"รพ.รัตนบุรี"}
];
const MONTHS=["ตุลาคม","พฤศจิกายน","ธันวาคม","มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน"];
const KEY="rabiesSurveillance.v1",URLKEY="rabiesSurveillance.scriptUrl";
const DEFAULT_SCRIPT_URL="https://script.google.com/macros/s/AKfycbzWAmj9Oj0yERZrHcGq9T4MTkLaMVwIlVwSFIObJeXO-NSnrhzgWnu6dWkH4eBnMIqejQ/exec";
let reports=JSON.parse(localStorage.getItem(KEY)||"[]"),activeTab="dashboard",dashboardLevel="district";
const normalizeFacilityNames=()=>{
 let changed=false;
 reports.forEach(r=>{
  const facility=FACILITIES.find(f=>f.id===String(r.facilityId||"").padStart(2,"0"));
  if(facility&&r.facility!==facility.name){r.facility=facility.name;changed=true;}
 });
 if(changed)localStorage.setItem(KEY,JSON.stringify(reports));
};
normalizeFacilityNames();
MONTHS.forEach(m=>$("month").add(new Option(m,m)));
$("month").value="พฤศจิกายน";
const period=()=>({year:$("year").value,month:$("month").value});
const periodKey=()=>period().year+"-"+period().month;
const current=()=>reports.filter(r=>r.period===periodKey());
const save=()=>{normalizeFacilityNames();localStorage.setItem(KEY,JSON.stringify(reports));};
const num=id=>Math.max(0,Number($(id).value)||0);
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function closeSidebar(){$("appSidebar").classList.remove("open");$("sidebarBackdrop").classList.remove("open");$("appSidebar").setAttribute("aria-hidden","true");$("sidebarToggle").setAttribute("aria-expanded","false");}
function openSidebar(){$("appSidebar").classList.add("open");$("sidebarBackdrop").classList.add("open");$("appSidebar").setAttribute("aria-hidden","false");$("sidebarToggle").setAttribute("aria-expanded","true");}
function setDashboardLevel(level){dashboardLevel=level;document.querySelectorAll("[data-level-view]").forEach(b=>{const active=b.dataset.levelView===level;b.classList.toggle("active",active);b.setAttribute("aria-selected",String(active));});document.querySelectorAll("[data-level-panel]").forEach(p=>{const active=p.dataset.levelPanel===level;p.hidden=!active;p.classList.toggle("active",active);});document.querySelectorAll(".sidebar-link").forEach(b=>b.classList.toggle("active",b.dataset.sideTab===activeTab&&(activeTab!=="dashboard"||b.dataset.level===level)));}
function setTab(tab){activeTab=tab;document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id===tab));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));document.querySelectorAll(".sidebar-link").forEach(b=>b.classList.toggle("active",b.dataset.sideTab===tab&&(tab!=="dashboard"||b.dataset.level===dashboardLevel)));if(tab==="dashboard")renderDashboard();if(tab==="register")renderRegister();window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.goto)));
$("sidebarToggle").addEventListener("click",openSidebar);$("sidebarClose").addEventListener("click",closeSidebar);$("sidebarBackdrop").addEventListener("click",closeSidebar);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSidebar();});
document.querySelectorAll("[data-side-tab]").forEach(b=>b.addEventListener("click",()=>{const tab=b.dataset.sideTab;setTab(tab);if(tab==="dashboard")setDashboardLevel(b.dataset.level||"district");closeSidebar();}));
document.querySelectorAll("[data-level-view]").forEach(b=>b.addEventListener("click",()=>setDashboardLevel(b.dataset.levelView)));
function fillFacilities(){$("facility").innerHTML='<option value="">เลือกหน่วยบริการ</option>'+FACILITIES.map(f=>'<option value="'+f.id+'">'+f.id+" • "+f.name+"</option>").join("");}
fillFacilities();
function validate(){
 const contacts=num("contacts"),complete=num("complete"),progress=num("inProgress"),incomplete=num("incomplete"),vacc=complete+progress+incomplete,not=num("notVaccinated"),followInc=num("followIncomplete"),followNot=num("followNotVaccinated");
 $("vaccinated").value=vacc;$("equation").textContent="ได้รับวัคซีน "+vacc+" + ยังไม่ได้รับ "+not+" = ผู้สัมผัสทั้งหมด "+contacts;
 const errors=[];if(!$("facility").value)errors.push("กรุณาเลือกหน่วยบริการ");if(vacc+not!==contacts)errors.push("ยอดได้รับวัคซีนรวมกับยังไม่ได้รับ ต้องเท่ากับผู้สัมผัสทั้งหมด");if(followInc>incomplete)errors.push("ติดตามผู้รับวัคซีนไม่ครบชุดต้องไม่มากกว่ากลุ่มไม่ครบชุด");if(followNot>not)errors.push("ติดตามผู้ยังไม่ได้รับวัคซีนต้องไม่มากกว่ายอดที่ยังไม่ได้รับ");if([contacts,complete,progress,incomplete,not,followInc,followNot].some(v=>!Number.isInteger(v)))errors.push("จำนวนคนต้องเป็นจำนวนเต็ม");
 $("validation").classList.toggle("invalid",errors.length>0);$("validation").querySelector("strong").textContent=errors.length?"พบข้อผิดพลาด":"✓ ข้อมูลถูกต้อง";$("validationMsg").textContent=errors.join(" • ")||"ผ่านเงื่อนไขการตรวจสอบ";return errors;
}
["contacts","complete","inProgress","incomplete","notVaccinated","followIncomplete","followNotVaccinated","facility"].forEach(id=>$(id).addEventListener("input",validate));
function formData(status){const f=FACILITIES.find(x=>x.id===$("facility").value);return {id:$("editId").value||crypto.randomUUID(),period:periodKey(),year:period().year,month:period().month,facilityId:f?.id||"",facility:f?.name||"",contacts:num("contacts"),complete:num("complete"),inProgress:num("inProgress"),incomplete:num("incomplete"),vaccinated:num("vaccinated"),followIncomplete:num("followIncomplete"),notVaccinated:num("notVaccinated"),followNotVaccinated:num("followNotVaccinated"),notes:$("notes").value.trim(),status:status,updatedAt:new Date().toISOString()};}
function resetForm(){$("reportForm").reset();$("editId").value="";$("contacts").value=0;["complete","inProgress","incomplete","followIncomplete","notVaccinated","followNotVaccinated"].forEach(id=>$(id).value=0);validate();}
function loadReport(id){const r=reports.find(x=>x.id===id);if(!r)return;setTab("entry");$("editId").value=r.id;$("facility").value=r.facilityId;$("contacts").value=r.contacts;$("complete").value=r.complete;$("inProgress").value=r.inProgress;$("incomplete").value=r.incomplete;$("followIncomplete").value=r.followIncomplete;$("notVaccinated").value=r.notVaccinated;$("followNotVaccinated").value=r.followNotVaccinated;$("notes").value=r.notes||"";validate();}
function upsert(status){const errors=validate();if(status==="confirmed"&&errors.length){alert("ไม่สามารถยืนยันรายงานได้:\n"+errors.join("\n"));return;}const r=formData(status);const ix=reports.findIndex(x=>x.id===r.id||(x.period===r.period&&x.facilityId===r.facilityId));if(ix>=0)reports[ix]=r;else reports.push(r);save();alert(status==="confirmed"?"ยืนยันรายงานเรียบร้อย":"บันทึกฉบับร่างเรียบร้อย");resetForm();renderDashboard();if(activeTab==="register")renderRegister();}
$("saveDraft").onclick=()=>upsert("draft");$("reportForm").onsubmit=e=>{e.preventDefault();upsert("confirmed");};$("clearForm").onclick=resetForm;
function sums(rows){return rows.reduce((a,r)=>{["contacts","complete","inProgress","incomplete","vaccinated","followIncomplete","notVaccinated","followNotVaccinated"].forEach(k=>a[k]+=Number(r[k]||0));return a;},{contacts:0,complete:0,inProgress:0,incomplete:0,vaccinated:0,followIncomplete:0,notVaccinated:0,followNotVaccinated:0});}
function levelProgress(label,value,total,color){
 const pct=total?Math.round(value/total*100):0;
 return '<div class="level-progress-row"><span>'+label+'</span><div class="level-progress-track"><div class="level-progress-fill '+color+'" style="width:'+pct+'%"></div></div><strong>'+Number(value||0).toLocaleString("th-TH")+' ('+pct+'%)</strong></div>';
}
function renderLevelDashboard(rows,confirmedRows,summary){
 const contacts=summary.contacts,vaccinated=summary.vaccinated,followTarget=summary.incomplete+summary.notVaccinated,followDone=summary.followIncomplete+summary.followNotVaccinated;
 const coverage=confirmedRows.length,rate=contacts?Math.round(vaccinated/contacts*100):0,followRate=followTarget?Math.round(followDone/followTarget*100):null;
 $("levelDistrictContacts").textContent=contacts.toLocaleString("th-TH");
 $("levelDistrictVaccinated").textContent=vaccinated.toLocaleString("th-TH");
 $("levelDistrictVaccinatedRate").textContent=rate+"% ของผู้สัมผัส";
 $("levelDistrictFollowupRate").textContent=followRate===null?"—":followRate+"%";
 $("levelDistrictFollowupCount").textContent=followTarget?followDone.toLocaleString("th-TH")+" / "+followTarget.toLocaleString("th-TH")+" คน":"ยังไม่มีจำนวนกลุ่มที่ต้องติดตาม";
 $("levelDistrictCoverage").textContent=coverage+" / 16";
 $("districtComposition").innerHTML=[
   levelProgress("ครบชุด",summary.complete,vaccinated,"green"),
   levelProgress("ระหว่างฉีด",summary.inProgress,vaccinated,"blue"),
   levelProgress("ไม่ครบชุด",summary.incomplete,vaccinated,"")
 ].join("");
 $("districtFollowup").innerHTML=[
   levelProgress("ติดตามกลุ่มไม่ครบชุด",summary.followIncomplete,summary.incomplete,"green"),
   levelProgress("ติดตามกลุ่มยังไม่ได้รับ",summary.followNotVaccinated,summary.notVaccinated,"blue")
 ].join("");
 const draftRows=rows.filter(r=>r.status==="draft");
 $("facilityLevelSummary").textContent=coverage+" แห่งยืนยัน • "+draftRows.length+" ฉบับร่าง • "+Math.max(0,16-coverage-draftRows.length)+" ยังไม่รายงาน";
 $("facilityLevelRows").innerHTML=FACILITIES.map(f=>{
   const r=confirmedRows.find(x=>x.facilityId===f.id),draft=draftRows.some(x=>x.facilityId===f.id);
   const status=r?'<span class="status confirmed">รายงานแล้ว</span>':draft?'<span class="status draft">ฉบับร่าง</span>':'<span class="status missing">ยังไม่รายงาน</span>';
   const n=r?Number(r.contacts||0):null,v=r?Number(r.vaccinated||0):null,u=r?Number(r.notVaccinated||0):null,pct=r?(n?Math.round(v/n*100):0):null;
   return '<tr><td>'+f.id+' • '+f.name+'</td><td>'+status+'</td><td>'+(n===null?"—":n.toLocaleString("th-TH"))+'</td><td>'+(v===null?"—":v.toLocaleString("th-TH"))+'</td><td>'+(u===null?"—":u.toLocaleString("th-TH"))+'</td><td class="level-rate">'+(pct===null?"—":pct+"%")+'</td></tr>';
 }).join("");
 const selectedYear=String(period().year),yearRows=reports.filter(r=>r.status==="confirmed"&&(String(r.year||"")===selectedYear||String(r.period||"").startsWith(selectedYear+"-")));
 $("monthlyTrendYear").textContent=selectedYear;
 const monthly=MONTHS.map(month=>{const group=yearRows.filter(r=>r.month===month),s=sums(group);return {month,rows:group,contacts:s.contacts,facilities:new Set(group.map(r=>r.facilityId)).size};});
 const maxContacts=Math.max(1,...monthly.map(m=>m.contacts));
 $("monthlyTrend").innerHTML=monthly.map(m=>{
   const width=m.contacts?Math.max(1,m.contacts/maxContacts*100):0;
   return '<div class="trend-row"><span class="trend-month">'+m.month+'</span><div class="trend-track"><div class="trend-fill" style="width:'+width+'%"></div></div><span class="trend-meta">'+m.contacts.toLocaleString("th-TH")+' คน • '+m.facilities+'/16 แห่ง</span></div>';
 }).join("");
}
function renderDashboard(){
 const rows=current(),ok=rows.filter(r=>r.status==="confirmed"),draft=rows.filter(r=>r.status==="draft"),s=sums(ok),confirmed=ok.length;
 $("periodLabel").textContent="รอบรายงาน: "+period().month+" • ปีงบประมาณ "+period().year+" • หน่วยบริการเป้าหมาย 16 แห่ง";$("coverage").textContent=Math.round(confirmed/16*100)+"%";$("coverageSub").textContent="ยืนยันแล้ว "+confirmed+" / 16 แห่ง";$("confirmed").textContent=confirmed;$("pending").textContent=draft.length;const reportedIds=new Set(ok.map(r=>r.facilityId));$("missing").textContent=Math.max(0,16-reportedIds.size);
 $("vaccinatedTotal").textContent=s.vaccinated.toLocaleString("th-TH");$("notVaccinatedTotal").textContent=s.notVaccinated.toLocaleString("th-TH");$("contactTotal").textContent="ผู้สัมผัสทั้งหมด "+s.contacts.toLocaleString("th-TH")+" คน";
 const pct=s.contacts?Math.round(s.vaccinated/s.contacts*100):0;$("vaccinePct").textContent=s.contacts?pct+"%":"—";$("vaccineDonut").style.background="conic-gradient(var(--green) "+(pct*3.6)+"deg,#e8edf2 0deg)";
 const categories=[["ครบชุด",s.complete],["ระหว่างฉีด",s.inProgress],["ไม่ครบชุด",s.incomplete]],max=Math.max(1,...categories.map(x=>x[1]));
 $("vaccineBars").classList.toggle("empty",!s.vaccinated);$("vaccineBars").innerHTML=s.vaccinated?categories.map(x=>'<div class="bar-row"><span>'+x[0]+'</span><div class="bar-track"><div class="bar-fill" style="width:'+(x[1]/max*100)+'%"></div></div><b>'+x[1].toLocaleString("th-TH")+'</b></div>').join(""):"ยังไม่มีข้อมูลผู้ได้รับวัคซีน";
 $("facilityCards").innerHTML=FACILITIES.map(f=>{const r=rows.find(x=>x.facilityId===f.id),status=r?.status||"missing",label=status==="confirmed"?"รายงานแล้ว":status==="draft"?"รอตรวจสอบ / ฉบับร่าง":"ยังไม่รายงาน";return '<button class="facility" data-facility="'+f.id+'" data-state="'+status+'"><strong>'+f.id+" • "+f.name+'</strong><small>'+(r?"ผู้สัมผัส "+r.contacts+" คน • รับวัคซีน "+r.vaccinated+" คน":"ยังไม่มีข้อมูลรายงาน")+'</small><span class="status '+status+'">'+label+'</span></button>';}).join("");
 document.querySelectorAll("[data-facility]").forEach(b=>b.onclick=()=>{const id=b.dataset.facility,r=rows.find(x=>x.facilityId===id);if(r)loadReport(r.id);else{resetForm();$("facility").value=id;setTab("entry");validate();}});
 renderLevelDashboard(rows,ok,s);
}
function renderRegister(){
 let rows=current();const filter=$("statusFilter").value;if(filter==="confirmed")rows=rows.filter(r=>r.status==="confirmed");if(filter==="draft")rows=rows.filter(r=>r.status==="draft");const sort=$("sortBy").value;
 rows.sort((a,b)=>sort==="contacts"?b.contacts-a.contacts:sort==="vaccinated"?b.vaccinated-a.vaccinated:a.facilityId.localeCompare(b.facilityId));
 $("reportRows").innerHTML=rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+escapeHtml(r.facility)+'</td><td>'+r.contacts+'</td><td>'+r.complete+'</td><td>'+r.inProgress+'</td><td>'+r.incomplete+'</td><td>'+r.vaccinated+'</td><td>'+r.notVaccinated+'</td><td>'+r.followNotVaccinated+'</td><td><span class="status '+r.status+'">'+(r.status==="confirmed"?"รายงานแล้ว":"รอตรวจสอบ")+'</span></td><td><button class="table-action" data-edit="'+r.id+'">แก้ไข</button> <button class="table-action" data-delete="'+r.id+'">ลบ</button></td></tr>').join("")||'<tr><td colspan="11" style="text-align:center;padding:35px;color:#718096">ยังไม่มีรายการในรอบรายงานนี้</td></tr>';
 $("rowCount").textContent="แสดง "+rows.length+" รายการ";document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>loadReport(b.dataset.edit));document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("ยืนยันลบรายการนี้?")){reports=reports.filter(x=>x.id!==b.dataset.delete);save();renderRegister();renderDashboard();}});
}
function exportCsv(){const rows=current(),header=["ปีงบประมาณ","เดือน","รหัสหน่วยบริการ","หน่วยบริการ","ผู้สัมผัสทั้งหมด","ครบชุด","ระหว่างฉีด","ไม่ครบชุด","ได้รับวัคซีนรวม","ติดตามผู้ไม่ครบชุด","ยังไม่ได้รับวัคซีน","ติดตามแล้ว","สถานะ","หมายเหตุ","วันที่บันทึก"],data=rows.map(r=>[r.year,r.month,r.facilityId,r.facility,r.contacts,r.complete,r.inProgress,r.incomplete,r.vaccinated,r.followIncomplete,r.notVaccinated,r.followNotVaccinated,r.status,r.notes,r.updatedAt]),esc=v=>'"'+String(v??"").replace(/"/g,'""')+'"',blob=new Blob(["\ufeff"+[header,...data].map(row=>row.map(esc).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8;"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="rabies-"+periodKey()+".csv";a.click();URL.revokeObjectURL(a.href);}
$("exportCsv").onclick=exportCsv;
function updatePeriod(){$("periodLabel").textContent="รอบรายงาน: "+period().month+" • ปีงบประมาณ "+period().year;renderDashboard();if(activeTab==="register")renderRegister();}
$("year").onchange=updatePeriod;$("month").onchange=updatePeriod;$("statusFilter").onchange=renderRegister;$("sortBy").onchange=renderRegister;$("refresh").onclick=()=>{reports=JSON.parse(localStorage.getItem(KEY)||"[]");renderDashboard();};
$("scriptUrl").value=localStorage.getItem(URLKEY)||DEFAULT_SCRIPT_URL;
function setConnection(ok){$("connectionDot").classList.toggle("connected",ok);$("connectionText").textContent=ok?"กำหนด URL แล้ว • รอทดสอบการเชื่อมต่อ":"ยังไม่ได้เชื่อมต่อ";}
setConnection(!!$("scriptUrl").value);
if(!localStorage.getItem(URLKEY)){localStorage.setItem(URLKEY,DEFAULT_SCRIPT_URL);}
$("saveUrl").onclick=()=>{const v=$("scriptUrl").value.trim();if(v&&!/^https:\/\/script\.google\.com\/macros\/s\//.test(v)){alert("กรุณาใช้ URL ของ Google Apps Script Web App ที่ลงท้ายด้วย /exec");return;}localStorage.setItem(URLKEY,v);setConnection(!!v);alert("บันทึก URL ไว้ในเครื่องนี้แล้ว");};
$("testConnection").onclick=async()=>{try{const data=await jsonp("health");if(!data.ok)throw new Error(data.error||"API error");$("connectionDot").classList.add("connected");$("connectionText").textContent="เชื่อมต่อ API ได้ • "+(data.service||"Google Apps Script");alert("เชื่อมต่อ Google Apps Script สำเร็จ");}catch(e){$("connectionDot").classList.remove("connected");$("connectionText").textContent="ทดสอบไม่สำเร็จ";alert("ทดสอบการเชื่อมต่อไม่สำเร็จ: "+e.message);}};
function jsonp(action){return new Promise((resolve,reject)=>{const cb="rabiesCb"+Date.now(),script=document.createElement("script"),timer=setTimeout(()=>{cleanup();reject(new Error("หมดเวลารอข้อมูลจาก Google Sheets"));},15000);function cleanup(){clearTimeout(timer);delete window[cb];script.remove();}window[cb]=data=>{cleanup();resolve(data);};script.src=$("scriptUrl").value.trim()+"?action="+encodeURIComponent(action)+"&callback="+cb+"&period="+encodeURIComponent(periodKey());script.onerror=()=>{cleanup();reject(new Error("เชื่อมต่อ Google Sheets ไม่สำเร็จ"));};document.body.appendChild(script);});}
$("syncDown").onclick=async()=>{try{const data=await jsonp("list");if(!data.ok)throw new Error(data.error||"API error");const incoming=data.reports||[];incoming.forEach(r=>{const i=reports.findIndex(x=>x.period===r.period&&x.facilityId===r.facilityId);if(i>=0)reports[i]=r;else reports.push(r);});save();renderDashboard();alert("ดึงข้อมูล "+incoming.length+" รายการแล้ว");}catch(e){alert(e.message);}};
$("syncUp").onclick=async()=>{const url=$("scriptUrl").value.trim();if(!url){alert("กรุณาบันทึก Google Apps Script URL ก่อน");return;}const payload={action:"upsertMany",reports:current()};try{await fetch(url,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});alert("ส่งคำขอซิงค์แล้ว โปรดกด 'ดึงข้อมูลจาก Sheet' เพื่อตรวจสอบรายการที่บันทึก");}catch(e){alert("ส่งข้อมูลไม่สำเร็จ: "+e.message);}};
validate();renderDashboard();