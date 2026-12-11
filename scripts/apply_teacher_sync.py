import os
import sys

bundle_path = os.path.join(os.getcwd(), 'public', 'assets', 'index-BwPwHqBe.js')
print('Reading bundle:', bundle_path)
with open(bundle_path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update E3 default
e3_old = 'E3={name:"លោកគ្រូ ឌុក សុភ័ក្រ",school:"សាលាបឋមសិក្សា ហ៊ុន សែន",grade:"ថ្នាក់ទី ៤A",phone:"012 345 678",email:"duk.sopheak@moeys.gov.kh",degree:"បរិញ្ញាបត្រអប់រំ (គរុកោសល្យបឋមសិក្សា)",avatar:"👨‍🏫",academicYear:"២០២៥ - ២០២៦",adminPin:"8888"},'
e3_new = 'E3={name:"លោកគ្រូ ឌុក សុភ័ក្រ",school:"សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល",grade:"6-ក",province:"ស្ទឹងត្រែង",district:"សៀមបូក",principalName:"នាយកសាលា",cluster:"កម្រងអូរឫស្សីកណ្តាល",location:"អូរឫស្សីកណ្តាល",phone:"012 345 678",email:"duk.sopheak@moeys.gov.kh",degree:"បរិញ្ញាបត្រអប់រំ (គរុកោសល្យបឋមសិក្សា)",avatar:"👨‍🏫",academicYear:"២០២៥ - ២០២៦",adminPin:"8888"},'
if e3_old in text:
    text = text.replace(e3_old, e3_new, 1)
    print('[OK] 1. E3 default updated')
else:
    print('[WARN] 1. e3_old not found')

# 2. Update Zl teacher merge
zl_old = 'const s=t?{...t,academicYear:r}:{...E3,academicYear:r},a=$r(r,"teacher",s);a.academicYear=r;'
zl_new = 'const s=t?{...t,academicYear:r}:{...E3,academicYear:r},a=$r(r,"teacher",s);a.academicYear=r;a.province=a.province||E3.province;a.district=a.district||E3.district;a.principalName=a.principalName||E3.principalName;a.cluster=a.cluster||E3.cluster;a.location=a.location||E3.location;'
if zl_old in text:
    text = text.replace(zl_old, zl_new, 1)
    print('[OK] 2. Zl teacher merge updated')
else:
    print('[WARN] 2. zl_old not found')

# 3. Add _khmInit before _tt
tt_marker = ']深受},_tt=({isOpen:r,onClose:t,profile:s,onSave:a,onOpenCustomize:n})=>' # placeholder to avoid match
tt_marker_exact = ']})},_tt=({isOpen:r,onClose:t,profile:s,onSave:a,onOpenCustomize:n})=>'
khm_init_code = (
    'window._khmFmtProvinceOffice=function(p){if(!p)return"មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្តស្ទឹងត្រែង";p=String(p).trim();if(p.startsWith("មន្ទីរអប់រំ"))return p;const clean=p.replace(/^(ខេត្ត|រាជធានី)\\s*/,"");return`មន្ទីរអប់រំ យុវជន និងកីឡា ${p.startsWith("រាជធានី")?"រាជធានី":"ខេត្ត"}${clean}`};'
    'window._khmFmtDistrictOffice=function(d){if(!d)return"ការិយាល័យអប់រំ យុវជន និងកីឡា នៃរដ្ឋបាលស្រុកសៀមបូក";d=String(d).trim();if(d.startsWith("ការិយាល័យអប់រំ"))return d;const clean=d.replace(/^(ស្រុក|ក្រុង|ខណ្ឌ)\\s*/,"");const pref=d.startsWith("ក្រុង")?"ក្រុង":d.startsWith("ខណ្ឌ")?"ខណ្ឌ":"ស្រុក";return`ការិយាល័យអប់រំ យុវជន និងកីឡា នៃរដ្ឋបាល${pref}${clean}`};'
    'window.__khmGetTeacherSync=function(t){const r=t||{};const sName=r.school||"សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល";const tName=r.name||"លោកគ្រូ ឌុក សុភ័ក្រ";const gName=r.grade||"6-ក";const yName=r.academicYear||"២០២៥ - ២០២៦";const pName=r.principalName||"នាយកសាលា";const prov=r.province||"ស្ទឹងត្រែង";const dist=r.district||"សៀមបូក";const loc=r.location||sName.replace(/^(សាលាបឋមសិក្សា|បឋមសិក្សា|សាលា)\\s*/i,"").trim()||"អូរឫស្សីកណ្តាល";const clust=r.cluster||(`កម្រង`+loc);return{schoolName:sName,teacherName:tName,gradeLevel:gName,academicYear:yName,principalName:pName,province:prov,district:dist,location:loc,cluster:clust,provinceOffice:window._khmFmtProvinceOffice(prov),districtOffice:window._khmFmtDistrictOffice(dist)}};'
    'window.__khmSyncTeacherCaches=function(t,notify){if(!t)return;const sy=window.__khmGetTeacherSync(t);try{localStorage.setItem("primary_teacher_admin_v2_teacher",JSON.stringify(t));const exH=localStorage.getItem("primaryExamHeader");if(exH){try{const h=JSON.parse(exH);h.school=sy.schoolName;h.province=sy.provinceOffice;h.district=sy.districtOffice;h.principalName=sy.principalName;h.teacherName=sy.teacherName;h.academicYear=`ឆ្នាំសិក្សា៖ ${sy.academicYear}`;localStorage.setItem("primaryExamHeader",JSON.stringify(h))}catch{}}const exN=localStorage.getItem("primaryExamNotice");if(exN){try{const n=JSON.parse(exN);if(n.solarDate&&!String(n.solarDate).includes(sy.location)){n.solarDate=`ធ្វើនៅ${sy.location} ${String(n.solarDate).replace(/^ធ្វើនៅ[^\\s]+\\s*/,"")}`}localStorage.setItem("primaryExamNotice",JSON.stringify(n))}catch{}}const ttH=localStorage.getItem("primary_school_timetable_custom_v2");if(ttH){try{const h=JSON.parse(ttH);h.schoolName=sy.schoolName;h.academicYear=sy.academicYear;h.provinceName=sy.provinceOffice;h.officeName=sy.districtOffice;localStorage.setItem("primary_school_timetable_custom_v2",JSON.stringify(h))}catch{}}const cmD=localStorage.getItem("classroom_committee_official_data");if(cmD){try{const c=JSON.parse(cmD);c.schoolName=sy.schoolName;c.gradeName=sy.gradeLevel;c.teacherName=sy.teacherName;c.provinceName=sy.provinceOffice;c.districtName=sy.districtOffice;localStorage.setItem("classroom_committee_official_data",JSON.stringify(c))}catch{}}const pri=localStorage.getItem("moeys_pri_form");if(pri){try{const p=JSON.parse(pri);p.schoolName=sy.schoolName;p.teacherName=sy.teacherName;p.gradeLevel=sy.gradeLevel;p.provinceName=sy.provinceOffice;p.districtName=sy.districtOffice;localStorage.setItem("moeys_pri_form",JSON.stringify(p))}catch{}}const monD=localStorage.getItem("monitoring_district_office");if(monD!==sy.districtOffice){localStorage.setItem("monitoring_district_office",sy.districtOffice)}const pdfKeys=["timetable","quiz","syllabus","lessonplan","seating_chart","sanitation_committee","general","committee_booklet","monitoring_book","exam_schedule","honor_roll"];pdfKeys.forEach(k=>{const raw=localStorage.getItem(`pdf_custom_header_${k}`);if(raw){try{const d=JSON.parse(raw);d.schoolName=sy.schoolName;d.teacherName=sy.teacherName;d.gradeLevel=sy.gradeLevel;d.academicYear=sy.academicYear;d.principalName=sy.principalName;d.departmentInfo=sy.provinceOffice;d.officeInfo=sy.districtOffice;localStorage.setItem(`pdf_custom_header_${k}`,JSON.stringify(d))}catch{}}});}catch(err){console.warn("Cache sync error:",err)}if(notify&&typeof window!=="undefined"){try{window.dispatchEvent(new CustomEvent("khm-teacher-updated",{detail:t}))}catch{}}};'
)
tt_new = f'])}},_khmInit=(()=>{{if(typeof window!=="undefined"){{{khm_init_code}}}return 1;}})(),_tt=({{isOpen:r,onClose:t,profile:s,onSave:a,onOpenCustomize:n}})=>'
if tt_marker_exact in text:
    text = text.replace(tt_marker_exact, tt_new, 1)
    print('[OK] 3. _khmInit added before _tt')
else:
    print('[WARN] 3. tt_marker_exact not found')

# 4. _tt hook before if(!r)return null;
tt_hook_old = 'O("")};if(!r)return null;'
tt_hook_new = 'O("")};y.useEffect(()=>{if(r&&s)l(prev=>({...E3,...prev,...s}))},[r,s]);if(!r)return null;'
if tt_hook_old in text:
    text = text.replace(tt_hook_old, tt_hook_new, 1)
    print('[OK] 4. _tt useEffect hook added')
else:
    print('[WARN] 4. tt_hook_old not found')

# 5. _tt admin input fields
fld_old = 'placeholder:"ឧ. សាលាបឋមសិក្សា..."})]}),'
fld_new = (
    'placeholder:"ឧ. សាលាបឋមសិក្សា..."})]}),'
    'e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-3.5",children:['
    'e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"ខេត្ត / រាជធានី (Province)"}),'
    'e.jsx("input",{type:"text",value:i.province||"",onChange:ie=>l({...i,province:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. ស្ទឹងត្រែង ឬ រាជធានីភ្នំពេញ"})]}),'
    'e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"ស្រុក / ក្រុង / ខណ្ឌ (District)"}),'
    'e.jsx("input",{type:"text",value:i.district||"",onChange:ie=>l({...i,district:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. សៀមបូក ឬ ចំការមន"})]})'
    ']}),'
    'e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-3",children:['
    'e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"ឈ្មោះនាយកសាលា (Principal Name)"}),'
    'e.jsx("input",{type:"text",value:i.principalName||"",onChange:ie=>l({...i,principalName:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. ហាស់ សាវ៉ានី"})]}),'
    'e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"កម្រងសាលា (Cluster)"}),'
    'e.jsx("input",{type:"text",value:i.cluster||"",onChange:ie=>l({...i,cluster:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. កម្រងអូរឫស្សីកណ្តាល"})]}),'
    'e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 mb-1",children:"ទីតាំងធ្វើលិខិត (Location)"}),'
    'e.jsx("input",{type:"text",value:i.location||"",onChange:ie=>l({...i,location:ie.target.value}),className:"w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-medium focus:ring-2 focus:ring-purple-600 focus:outline-none bg-white",placeholder:"ឧ. អូរឫស្សីកណ្តាល"})]})'
    ']}),'
)
if fld_old in text:
    text = text.replace(fld_old, fld_new, 1)
    print('[OK] 5. _tt admin input fields added')
else:
    print('[WARN] 5. fld_old not found')

# 6. App onSave
save_old = 'onSave:ke=>{ke.academicYear&&ke.academicYear!==n&&V(ke.academicYear),d(ke),Re("បានកែប្រែប្រវត្តិរូបគ្រូដោយជោគជ័យ!")}'
save_new = 'onSave:ke=>{ke.academicYear&&ke.academicYear!==n&&V(ke.academicYear),d(ke),window.__khmSyncTeacherCaches&&window.__khmSyncTeacherCaches(ke,!0),Re("បានកែប្រែប្រវត្តិរូបគ្រូ និងធ្វើសមកាលកម្មគ្រប់ផ្នែករដ្ឋបាលជោគជ័យ!")}'
if save_old in text:
    text = text.replace(save_old, save_new, 1)
    print('[OK] 6. App onSave updated')
else:
    print('[WARN] 6. save_old not found')

# 7. Committee met props
met_old = 'return i?{...V,schoolName:i.schoolName||V.schoolName,gradeName:i.className||V.gradeName,teacherName:i.name||V.teacherName,provinceName:i.province||V.provinceName,districtName:i.district||V.districtName}:V'
met_new = 'return i?{...V,schoolName:i.school||i.schoolName||V.schoolName,gradeName:i.grade||i.className||V.gradeName,teacherName:i.name||V.teacherName,provinceName:i.province||V.provinceName,districtName:i.district||V.districtName}:V'
if met_old in text:
    text = text.replace(met_old, met_new, 1)
    print('[OK] 7. Committee met props updated')
else:
    print('[WARN] 7. met_old not found')

# 8. UOe props
uoe_old = 'schoolName:r.school||"សាលាបឋមសិក្សាអូរឫស្សីកណ្តាល",teacherVillage:"អូរឫស្សីកណ្តាល",teacherCommune:"អូរឫស្សីកណ្តាល",teacherDistrict:"សៀមបូក",teacherProvince:"ស្ទឹងត្រែង",principalName:"ហាស់ សាវ៉ានី",principalGender:"ប្រុស",principalRole:"នាយកសាលាបឋមសិក្សាអូរឫស្សីកណ្តាល",schoolVillage:"អូរឫស្សីកណ្តាល",schoolCommune:"អូរឫស្សីកណ្តាល",schoolDistrict:"សៀមបូក",'
uoe_new = 'schoolName:r.school||"សាលាបឋមសិក្សាអូរឫស្សីកណ្តាល",teacherVillage:r.location||"អូរឫស្សីកណ្តាល",teacherCommune:r.location||"អូរឫស្សីកណ្តាល",teacherDistrict:r.district||"សៀមបូក",teacherProvince:r.province||"ស្ទឹងត្រែង",principalName:r.principalName||"ហាស់ សាវ៉ានី",principalGender:"ប្រុស",principalRole:`នាយក${r.school||"សាលាបឋមសិក្សាអូរឫស្សីកណ្តាល"}`,schoolVillage:r.location||"អូរឫស្សីកណ្តាល",schoolCommune:r.location||"អូរឫស្សីកណ្តាល",schoolDistrict:r.district||"សៀមបូក",'
if uoe_old in text:
    text = text.replace(uoe_old, uoe_new, 1)
    print('[OK] 8. UOe props updated')
else:
    print('[WARN] 8. uoe_old not found')

# 9. _Oe props
oe_old = 'province:"ស្ទឹងត្រែង",fatherName:"សី កៀត",motherName:"យាយ សានីហាស់",parentPhone:U.parentPhone||"0883592346",teacherName:r.name||"ឌុក សុភ័ក្ត្រ",teacherPhone:r.phone||"0718036272",'
oe_new = 'province:r.province||"ស្ទឹងត្រែង",fatherName:"សី កៀត",motherName:"យាយ សានីហាស់",parentPhone:U.parentPhone||"0883592346",teacherName:r.name||"ឌុក សុភ័ក្ត្រ",teacherPhone:r.phone||"0718036272",'
if oe_old in text:
    text = text.replace(oe_old, oe_new, 1)
    print('[OK] 9. _Oe props updated')
else:
    print('[WARN] 9. oe_old not found')

# 10. _Oe location
loc_old = 'location:r.school?r.school.replace(/^(សាលាបឋមសិក្សា|បឋមសិក្សា|សាលា)\\s*/i,"").trim():"អូរឫស្សីកណ្តាល"'
loc_new = 'location:r.location||(r.school?r.school.replace(/^(សាលាបឋមសិក្សា|បឋមសិក្សា|សាលា)\\s*/i,"").trim():"អូរឫស្សីកណ្តាល")'
if loc_old in text:
    text = text.replace(loc_old, loc_new)
    print('[OK] 10. _Oe location updated')
else:
    print('[WARN] 10. loc_old not found')

with open(bundle_path, 'w', encoding='utf-8') as f:
    f.write(text)

print('Finished writing bundle!')
