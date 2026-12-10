const fs = require('fs');
const path = require('path');

const bundlePath = path.resolve(__dirname, '../public/assets/index-BwPwHqBe.js');
console.log('Reading bundle:', bundlePath);
let code = fs.readFileSync(bundlePath, 'utf8');

function replaceExact(findStr, replStr, label) {
  const count = code.split(findStr).length - 1;
  if (count === 0) {
    console.error(`[ERROR] Not found: ${label}`);
    process.exit(1);
  }
  if (count > 1) {
    console.error(`[ERROR] Multiple matches (${count}) for: ${label}`);
    process.exit(1);
  }
  code = code.replace(findStr, replStr);
  console.log(`[OK] Replaced: ${label}`);
}

// 1. Fix Zl migration overwrite bug so custom school is NEVER reverted back to default
const t1_find = 'if(!a.school||a.school==="សាលាបឋមសិក្សា ហ៊ុន សែន"||a.grade==="ថ្នាក់ទី ៤A"||!a.school.includes("ហ៊ុនសែនអូរឫស្សីកណ្តាល")){a.school="សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល";a.grade="6-ក";Gr(r,"teacher",a);try{localStorage.setItem("primary_teacher_admin_v2_teacher",JSON.stringify(a));}catch{}}';
const t1_repl = 'const _migTKey="migrated_teacher_6k_v103";if(!localStorage.getItem(_migTKey)){if(!a.school||a.school==="សាលាបឋមសិក្សា ហ៊ុន សែន"||a.grade==="ថ្នាក់ទី ៤A"){a.school=a.school||"សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល";a.grade=a.grade||"6-ក";Gr(r,"teacher",a);try{localStorage.setItem("primary_teacher_admin_v2_teacher",JSON.stringify(a));}catch{}}try{localStorage.setItem(_migTKey,"1");}catch{}}';
replaceExact(t1_find, t1_repl, '1. Fix Zl overwrite bug');

// 2. Add global helper functions __khmGetTeacherSync, __khmSyncTeacherCaches, and enrich E3 default
const t2_find = 'E3={name:"លោកគ្រូ ឌុក សុភ័ក្រ",school:"សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល",grade:"6-ក",phone:"012 345 678",email:"duk.sopheak@moeys.gov.kh",degree:"បរិញ្ញាបត្រអប់រំ (គរុកោសល្យបឋមសិក្សា)",avatar:"👨‍🏫",academicYear:"២០២៥ - ២០២៦",adminPin:"8888"},';
const t2_repl = `window._khmFmtProvinceOffice=function(p){if(!p)return"មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្តស្ទឹងត្រែង";p=String(p).trim();if(p.startsWith("មន្ទីរអប់រំ"))return p;const clean=p.replace(/^(ខេត្ត|រាជធានី)\\s*/,"");return\`មន្ទីរអប់រំ យុវជន និងកីឡា \${p.startsWith("រាជធានី")?"រាជធានី":"ខេត្ត"}\${clean}\`};window._khmFmtDistrictOffice=function(d){if(!d)return"ការិយាល័យអប់រំ យុវជន និងកីឡា នៃរដ្ឋបាលស្រុកសៀមបូក";d=String(d).trim();if(d.startsWith("ការិយាល័យអប់រំ"))return d;const clean=d.replace(/^(ស្រុក|ក្រុង|ខណ្ឌ)\\s*/,"");const pref=d.startsWith("ក្រុង")?"ក្រុង":d.startsWith("ខណ្ឌ")?"ខណ្ឌ":"ស្រុក";return\`ការិយាល័យអប់រំ យុវជន និងកីឡា នៃរដ្ឋបាល\${pref}\${clean}\`};window.__khmGetTeacherSync=function(t){const r=t||{};const sName=r.school||"សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល";const tName=r.name||"លោកគ្រូ ឌុក សុភ័ក្រ";const gName=r.grade||"6-ក";const yName=r.academicYear||"២០២៥ - ២០២៦";const pName=r.principalName||"នាយកសាលា";const prov=r.province||"ស្ទឹងត្រែង";const dist=r.district||"សៀមបូក";const loc=r.location||sName.replace(/^(សាលាបឋមសិក្សា|បឋមសិក្សា|សាលា)\\s*/i,"").trim()||"អូរឫស្សីកណ្តាល";const clust=r.cluster||(\`កម្រង\`+loc);return{schoolName:sName,teacherName:tName,gradeLevel:gName,academicYear:yName,principalName:pName,province:prov,district:dist,location:loc,cluster:clust,provinceOffice:window._khmFmtProvinceOffice(prov),districtOffice:window._khmFmtDistrictOffice(dist)}};window.__khmSyncTeacherCaches=function(t,notify){if(!t)return;const sy=window.__khmGetTeacherSync(t);try{localStorage.setItem("primary_teacher_admin_v2_teacher",JSON.stringify(t));const exH=localStorage.getItem("primaryExamHeader");if(exH){try{const h=JSON.parse(exH);h.school=sy.schoolName;h.province=sy.provinceOffice;h.district=sy.districtOffice;h.principalName=sy.principalName;h.teacherName=sy.teacherName;h.academicYear=\`ឆ្នាំសិក្សា៖ \${sy.academicYear}\`;localStorage.setItem("primaryExamHeader",JSON.stringify(h))}catch{}}const exN=localStorage.getItem("primaryExamNotice");if(exN){try{const n=JSON.parse(exN);if(n.solarDate&&!String(n.solarDate).includes(sy.location)){n.solarDate=\`ធ្វើនៅ\${sy.location} \${String(n.solarDate).replace(/^ធ្វើនៅ[^\\s]+\\s*/,"")}\`}localStorage.setItem("primaryExamNotice",JSON.stringify(n))}catch{}}const ttH=localStorage.getItem("primary_school_timetable_custom_v2");if(ttH){try{const h=JSON.parse(ttH);h.schoolName=sy.schoolName;h.academicYear=sy.academicYear;h.provinceName=sy.provinceOffice;h.officeName=sy.districtOffice;localStorage.setItem("primary_school_timetable_custom_v2",JSON.stringify(h))}catch{}}const cmD=localStorage.getItem("classroom_committee_official_data");if(cmD){try{const c=JSON.parse(cmD);c.schoolName=sy.schoolName;c.gradeName=sy.gradeLevel;c.teacherName=sy.teacherName;c.provinceName=sy.provinceOffice;c.districtName=sy.districtOffice;localStorage.setItem("classroom_committee_official_data",JSON.stringify(c))}catch{}}const pri=localStorage.getItem("moeys_pri_form");if(pri){try{const p=JSON.parse(pri);p.schoolName=sy.schoolName;p.teacherName=sy.teacherName;p.gradeLevel=sy.gradeLevel;p.provinceName=sy.provinceOffice;p.districtName=sy.districtOffice;localStorage.setItem("moeys_pri_form",JSON.stringify(p))}catch{}}const monD=localStorage.getItem("monitoring_district_office");if(monD!==sy.districtOffice){localStorage.setItem("monitoring_district_office",sy.districtOffice)}const pdfKeys=["timetable","quiz","syllabus","lessonplan","seating_chart","sanitation_committee","general","committee_booklet","monitoring_book","exam_schedule","honor_roll"];pdfKeys.forEach(k=>{const raw=localStorage.getItem(\`pdf_custom_header_\${k}\`);if(raw){try{const d=JSON.parse(raw);d.schoolName=sy.schoolName;d.teacherName=sy.teacherName;d.gradeLevel=sy.gradeLevel;d.academicYear=sy.academicYear;d.principalName=sy.principalName;d.departmentInfo=sy.provinceOffice;d.officeInfo=sy.districtOffice;localStorage.setItem(\`pdf_custom_header_\${k}\`,JSON.stringify(d))}catch{}}});}catch(err){console.warn("Cache sync error:",err)}if(notify&&typeof window!=="undefined"){try{window.dispatchEvent(new CustomEvent("khm-teacher-updated",{detail:t}))}catch{}}};E3={name:"លោកគ្រូ ឌុក សុភ័ក្រ",school:"សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល",grade:"6-ក",province:"ស្ទឹងត្រែង",district:"សៀមបូក",principalName:"នាយកសាលា",cluster:"កម្រងអូរឫស្សីកណ្តាល",location:"អូរឫស្សីកណ្តាល",phone:"012 345 678",email:"duk.sopheak@moeys.gov.kh",degree:"បរិញ្ញាបត្រអប់រំ (គរុកោសល្យបឋមសិក្សា)",avatar:"👨‍🏫",academicYear:"២០២៥ - ២០២៦",adminPin:"8888"},`;
replaceExact(t2_find, t2_repl, '2. E3 and sync functions');

// 3. _tt: add useEffect hook to reset state when opened with latest teacher profile
const t3_find = '_tt=({isOpen:r,onClose:t,profile:s,onSave:a,onOpenCustomize:n})=>{const[i,l]=y.useState({...s}),[o,c]=y.useState(!1),[d,u]=y.useState(null),[h,m]=y.useState(!1),w=y.useRef(null),[j,N]=y.useState(()=>D3()),[B,A]=y.useState(""),[D,T]=y.useState("khmer"),[E,X]=y.useState(null),[H,O]=y.useState(""),';
const t3_repl = '_tt=({isOpen:r,onClose:t,profile:s,onSave:a,onOpenCustomize:n})=>{const[i,l]=y.useState({...s}),[o,c]=y.useState(!1),[d,u]=y.useState(null),[h,m]=y.useState(!1),w=y.useRef(null),[j,N]=y.useState(()=>D3()),[B,A]=y.useState(""),[D,T]=y.useState("khmer"),[E,X]=y.useState(null),[H,O]=y.useState(""),_khmReset=y.useEffect(()=>{if(r&&s)l(prev=>({...E3,...prev,...s}))},[r,s]),';
replaceExact(t3_find, t3_repl, '3. _tt useEffect hook on open');

// 4. _tt: add Province, District, Principal Name, Cluster, and Location inputs right after School Name
const t4_find = 'placeholder:"ឧ. សាលាបឋមសិក្សា..."})]}),';
const t4_repl = `placeholder:"ឧ. សាលាបឋមសិក្សា..."})]}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3.5",children:[e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"ខេត្ត / រាជធានី (Province)"}),e.jsx("input",{type:"text",value:i.province||"",onChange:ie=>l({...i,province:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. ស្ទឹងត្រែង ឬ រាជធានីភ្នំពេញ"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"ស្រុក / ក្រុង / ខណ្ឌ (District)"}),e.jsx("input",{type:"text",value:i.district||"",onChange:ie=>l({...i,district:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. សៀមបូក ឬ ចំការមន"})]})]}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-3",children:[e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"ឈ្មោះនាយកសាលា (Principal Name)"}),e.jsx("input",{type:"text",value:i.principalName||"",onChange:ie=>l({...i,principalName:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. ហាស់ សាវ៉ានី"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"កម្រងសាលា (Cluster)"}),e.jsx("input",{type:"text",value:i.cluster||"",onChange:ie=>l({...i,cluster:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. កម្រងអូរឫស្សីកណ្តាល"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"ទីតាំងធ្វើលិខិត (Location)"}),e.jsx("input",{type:"text",value:i.location||"",onChange:ie=>l({...i,location:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. អូរឫស្សីកណ្តាល"})]})]}),`;
replaceExact(t4_find, t4_repl, '4. _tt admin fields');

// 5. App onSave: call __khmSyncTeacherCaches with true to notify all components
const t5_find = 'onSave:ke=>{ke.academicYear&&ke.academicYear!==n&&V(ke.academicYear),d(ke),Re("បានកែប្រែប្រវត្តិរូបគ្រូដោយជោគជ័យ!")}';
const t5_repl = 'onSave:ke=>{ke.academicYear&&ke.academicYear!==n&&V(ke.academicYear),d(ke),window.__khmSyncTeacherCaches&&window.__khmSyncTeacherCaches(ke,!0),Re("បានកែប្រែប្រវត្តិរូបគ្រូ និងធ្វើសមកាលកម្មគ្រប់ផ្នែករដ្ឋបាលជោគជ័យ!")}';
replaceExact(t5_find, t5_repl, '5. App onSave sync caches');

// 6. Fix Committee met component using undefined schoolName/className instead of school/grade
const t6_find = 'return i?{...V,schoolName:i.schoolName||V.schoolName,gradeName:i.className||V.gradeName,teacherName:i.name||V.teacherName,provinceName:i.province||V.provinceName,districtName:i.district||V.districtName}:V';
const t6_repl = 'return i?{...V,schoolName:i.school||i.schoolName||V.schoolName,gradeName:i.grade||i.className||V.gradeName,teacherName:i.name||V.teacherName,provinceName:i.province||V.provinceName,districtName:i.district||V.districtName}:V';
replaceExact(t6_find, t6_repl, '6. Committee met teacher props');

// 7. UOe Principal Agreement: use teacher props for principal, district, province, location
const t7_find = 'schoolName:r.school||"សាលាបឋមសិក្សាអូរឫស្សីកណ្តាល",teacherVillage:"អូរឫស្សីកណ្តាល",teacherCommune:"អូរឫស្សីកណ្តាល",teacherDistrict:"សៀមបូក",teacherProvince:"ស្ទឹងត្រែង",principalName:"ហាស់ សាវ៉ានី",principalGender:"ប្រុស",principalRole:"នាយកសាលាបឋមសិក្សាអូរឫស្សីកណ្តាល",schoolVillage:"អូរឫស្សីកណ្តាល",schoolCommune:"អូរឫស្សីកណ្តាល",schoolDistrict:"សៀមបូក",';
const t7_repl = 'schoolName:r.school||"សាលាបឋមសិក្សាអូរឫស្សីកណ្តាល",teacherVillage:r.location||"អូរឫស្សីកណ្តាល",teacherCommune:r.location||"អូរឫស្សីកណ្តាល",teacherDistrict:r.district||"សៀមបូក",teacherProvince:r.province||"ស្ទឹងត្រែង",principalName:r.principalName||"ហាស់ សាវ៉ានី",principalGender:"ប្រុស",principalRole:`នាយក${r.school||"សាលាបឋមសិក្សាអូរឫស្សីកណ្តាល"}`,schoolVillage:r.location||"អូរឫស្សីកណ្តាល",schoolCommune:r.location||"អូរឫស្សីកណ្តាល",schoolDistrict:r.district||"សៀមបូក",';
replaceExact(t7_find, t7_repl, '7. UOe Principal Agreement');

// 8. _Oe Parent Agreement: use teacher props for province & location
const t8_find = 'province:"ស្ទឹងត្រែង",fatherName:"សី កៀត",motherName:"យាយ សានីហាស់",parentPhone:U.parentPhone||"0883592346",teacherName:r.name||"ឌុក សុភ័ក្ត្រ",teacherPhone:r.phone||"0718036272",';
const t8_repl = 'province:r.province||"ស្ទឹងត្រែង",fatherName:"សី កៀត",motherName:"យាយ សានីហាស់",parentPhone:U.parentPhone||"0883592346",teacherName:r.name||"ឌុក សុភ័ក្ត្រ",teacherPhone:r.phone||"0718036272",';
replaceExact(t8_find, t8_repl, '8. _Oe Parent Agreement province');

const t8b_find = 'location:r.school?r.school.replace(/^(សាលាបឋមសិក្សា|បឋមសិក្សា|សាលា)\\s*/i,"").trim():"អូរឫស្សីកណ្តាល"';
const t8b_repl = 'location:r.location||(r.school?r.school.replace(/^(សាលាបឋមសិក្សា|បឋមសិក្សា|សាលា)\\s*/i,"").trim():"អូរឫស្សីកណ្តាល")';
code = code.split(t8b_find).join(t8b_repl);
console.log('[OK] Replaced all occurrences of: 8b. _Oe Parent Agreement location');

fs.writeFileSync(bundlePath, code, 'utf8');
console.log('Successfully written updated bundle to:', bundlePath);
