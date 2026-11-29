const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const filePath = path.join(__dirname, '..', 'public', 'assets', 'index-BwPwHqBe.js');
let src = fs.readFileSync(filePath, 'utf8');

function replaceExact(label, target, replacement, fromIdx = 0) {
  const idx = src.indexOf(target, fromIdx);
  if (idx === -1) throw new Error('Exact target not found for ' + label + ': ' + target.slice(0, 120));
  src = src.slice(0, idx) + replacement + src.slice(idx + target.length);
  console.log('[OK] ' + label + ' @ ' + idx);
  return idx + replacement.length;
}

// 1. kf default location="អូរឫស្សីកណ្តាល"
replaceExact(
  'kf default location អូរឫស្សីកណ្តាល',
  'function kf(r=new Date,t={}){const{location:s="",format:a="combined_multiline"}=t',
  'function kf(r=new Date,t={}){const{location:s="អូរឫស្សីកណ្តាល",format:a="combined_multiline"}=t',
  2553000
);

// 2. Oi zz default locationAndDate explicit location អូរឫស្សីកណ្តាល
let p = replaceExact(
  'Oi zz locationAndDate with អូរឫស្សីកណ្តាល',
  'locationAndDate:kf(new Date,{format:"combined_multiline"})',
  'locationAndDate:kf(new Date,{location:"អូរឫស្សីកណ្តាល",format:"combined_multiline"})',
  5260000
);

// 3. Oi O init + real-time refresh effect when modal opens
p = replaceExact(
  'Oi O state init live current date with អូរឫស្សីកណ្តាល',
  'if(_e&&_e.locationAndDate&&(!_e.locationAndDate.includes("ថ្ងៃទី")||(_e.locationAndDate.includes("សៀមបូក")&&_e.locationAndDate.includes("ត្រូវនឹងថ្ងៃ")))){_e.locationAndDate=kf(new Date,{format:"combined_multiline"})}const _m={...zz,..._e,...n};if(n&&n.officeInfo&&!n.departmentInfo&&String(n.officeInfo).startsWith("ការិយាល័យអប់រំ")){_m.departmentInfo=n.officeInfo,_m.officeInfo=_e.officeInfo||zz.officeInfo}return _m})',
  'const _liveD=kf(new Date,{location:"អូរឫស្សីកណ្តាល",format:"combined_multiline"});const _m={...zz,..._e,...n};_m.locationAndDate=(n&&n.locationAndDate&&!String(n.locationAndDate).includes("..."))?(String(n.locationAndDate).includes("អូរឫស្សីកណ្តាល")?n.locationAndDate:_liveD):_liveD;_m._manualDate=!1;if(n&&n.officeInfo&&!n.departmentInfo&&String(n.officeInfo).startsWith("ការិយាល័យអប់រំ")){_m.departmentInfo=n.officeInfo,_m.officeInfo=_e.officeInfo||zz.officeInfo}return _m})',
  p
);

p = replaceExact(
  'Oi auto-refresh current date when modal opens',
  'y.useEffect(()=>{Z(V.orientation)},[V.orientation]);',
  'y.useEffect(()=>{Z(V.orientation)},[V.orientation]);y.useEffect(()=>{r&&!O._manualDate&&z(ne=>({...ne,locationAndDate:kf(new Date,{location:"អូរឫស្សីកណ្តាល",format:"combined_multiline"})}))},[r]);',
  p
);

// 4. pe() tracks manual locationAndDate edit; Gt() defaults to អូរឫស្សីកណ្តាល
p = replaceExact(
  'Oi pe tracks manual date override',
  'const pe=(ne,_e)=>{vt(),z(ut=>({...ut,[ne]:_e}))}',
  'const pe=(ne,_e)=>{vt(),z(ut=>({...ut,[ne]:_e,...(ne==="locationAndDate"?{_manualDate:!0}:{})}))}',
  p
);

p = replaceExact(
  'Oi Gt default location អូរឫស្សីកណ្តាល',
  'Gt=(ne="combined",_e="")=>{vt();const ut=new Date;let wr="";ne==="combined"?wr=kf(ut,{location:_e,format:"combined_multiline"}):ne==="souriyatei"?wr=P0(ut,_e):ne==="chhankatei"&&(wr=dp(ut).fullChhankatei),z(Rt=>({...Rt,locationAndDate:wr})),u&&u("បានប្តូរកាលបរិច្ឆេទចន្ទគតិ និងសូរិយគតិជោគជ័យ!")}',
  'Gt=(ne="combined",_e="អូរឫស្សីកណ្តាល")=>{vt();const ut=new Date;let wr="";ne==="combined"?wr=kf(ut,{location:_e,format:"combined_multiline"}):ne==="souriyatei"?wr=P0(ut,_e):ne==="chhankatei"&&(wr=dp(ut).fullChhankatei),z(Rt=>({...Rt,locationAndDate:wr,_manualDate:ne!=="combined"})),u&&u("បានប្តូរកាលបរិច្ឆេទចន្ទគតិ និងសូរិយគតិជោគជ័យ!")}',
  p
);

// 5. Oi Ut() evaluates new Date() AT PRINT TIME with "អូរឫស្សីកណ្តាល, " prefix on Solar date
p = replaceExact(
  'Oi Ut() real-time date at print click',
  'rawDate=String(O.locationAndDate||"").trim(),dLines=rawDate?rawDate.split(/\\r?\\n/).filter(Boolean):[],lunarLine=dLines[0]||"",solarLine=dLines.slice(1).join(" ");',
  'liveNow=new Date,liveComb=kf(liveNow,{location:"អូរឫស្សីកណ្តាល",format:"combined_multiline"}),rawDate=O._manualDate&&O.locationAndDate?String(O.locationAndDate).trim():liveComb,dLines=rawDate?rawDate.split(/\\r?\\n/).filter(Boolean):[],lunarLine=dLines[0]||dp(liveNow).fullChhankatei,_rawSol=dLines.slice(1).join(" "),solarLine=_rawSol?(_rawSol.includes("អូរឫស្សីកណ្តាល")||O._manualDate?_rawSol:`អូរឫស្សីកណ្តាល, ${_rawSol}`):P0(liveNow,"អូរឫស្សីកណ្តាល");',
  p
);

// 6. Update Oi preset buttons to អូរឫស្សីកណ្តាល
p = replaceExact(
  'Oi quick date buttons អូរឫស្សីកណ្តាល',
  'onClick:()=>Gt("combined","កំពង់ឆ្នាំង"),className:"text-[10px] bg-purple-100 dark:bg-purple-900/60 text-purple-900 dark:text-purple-200 hover:bg-purple-200 px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 border border-purple-300 dark:border-purple-700",title:"ដាក់ចន្ទគតិ + សូរិយគតិ (កំពង់ឆ្នាំង)",children:[e.jsx(Fi,{className:"w-3 h-3 text-purple-600"}),e.jsx("span",{children:"🌙☀️ ចន្ទគតិ+សូរិយគតិ (កំពង់ឆ្នាំង)"})]}),e.jsxs("button",{type:"button",onClick:()=>Gt("combined","រាជធានីភ្នំពេញ"),className:"text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 border border-slate-300 dark:border-slate-700",children:[e.jsx(VP,{className:"w-3 h-3 text-red-500"}),e.jsx("span",{children:"ភ្នំពេញ"})]}),e.jsx("button",{type:"button",onClick:()=>Gt("souriyatei","កំពង់ឆ្នាំង")',
  'onClick:()=>Gt("combined","អូរឫស្សីកណ្តាល"),className:"text-[10px] bg-purple-100 dark:bg-purple-900/60 text-purple-900 dark:text-purple-200 hover:bg-purple-200 px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 border border-purple-300 dark:border-purple-700",title:"ដាក់ចន្ទគតិ + សូរិយគតិ (អូរឫស្សីកណ្តាល)",children:[e.jsx(Fi,{className:"w-3 h-3 text-purple-600"}),e.jsx("span",{children:"🌙☀️ ចន្ទគតិ+សូរិយគតិ (អូរឫស្សីកណ្តាល)"})]}),e.jsxs("button",{type:"button",onClick:()=>Gt("combined","រាជធានីភ្នំពេញ"),className:"text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 border border-slate-300 dark:border-slate-700",children:[e.jsx(VP,{className:"w-3 h-3 text-red-500"}),e.jsx("span",{children:"ភ្នំពេញ"})]}),e.jsx("button",{type:"button",onClick:()=>Gt("souriyatei","អូរឫស្សីកណ្តាល")',
  p
);

// 7. Timetable default + live print date with អូរឫស្សីកណ្តាល
replaceExact(
  'Timetable default issuedDate with អូរឫស្សីកណ្តាល',
  'issuedDate:kf(new Date,{format:"combined_multiline"})',
  'issuedDate:kf(new Date,{location:"អូរឫស្សីកណ្តាល",format:"combined_multiline"})',
  4290000
);

replaceExact(
  'Timetable PDF live date at print time',
  '<div style="font-size: 8.8pt; font-weight: 700; color: ${t?"#000":"#047857"}; white-space: pre-line; line-height: 1.45;">${r.issuedDate}</div>',
  '<div style="font-size: 8.8pt; font-weight: 700; color: ${t?"#000":"#047857"}; white-space: pre-line; line-height: 1.45;">${kf(new Date,{location:"អូរឫស្សីកណ្តាល",format:"combined_multiline"})}</div>',
  6065000
);

replaceExact(
  'Timetable Oi caller live date',
  'locationAndDate:n.issuedDate,',
  'locationAndDate:kf(new Date,{location:"អូរឫស្សីកណ្តាល",format:"combined_multiline"}),',
  6098000
);

// 8. met committee defaults (8497824) + B loader (8624567) + buildCommitteePdfHtml live print date (8628800)
p = replaceExact(
  'met oet default mandate dates live + អូរឫស្សីកណ្តាល',
  'mandateDateKhmer:"ថ្ងៃសៅរ៍ ១៣រោច ខែមិគសិរ ឆ្នាំរោង ឆស័ក ព.ស. ២៥៦៨",mandateDateSolar:"ថ្ងៃទី២៨ ខែធ្នូ ឆ្នាំ២០២៤"',
  'mandateDateKhmer:dp(new Date).fullChhankatei,mandateDateSolar:P0(new Date,"អូរឫស្សីកណ្តាល")',
  8496000
);

p = replaceExact(
  'met B loader auto-sync current date + អូរឫស្សីកណ្តាល',
  'const V=$r("classroom_committee_official_data",l,V6);return i?{...V,schoolName:i.schoolName||V.schoolName,gradeName:i.className||V.gradeName,teacherName:i.name||V.teacherName,provinceName:i.province||V.provinceName,districtName:i.district||V.districtName}:V});y.useEffect(()=>{const V=$r("classroom_committee_official_data",l,V6);A(V)},[l])',
  'const _fixDate=D2=>{const _nw=new Date,_lk=dp(_nw).fullChhankatei,_ls=P0(_nw,"អូរឫស្សីកណ្តាល"),stale=!D2.mandateDateKhmer||String(D2.mandateDateKhmer).includes("២៥៦៨")||!D2.mandateDateSolar||String(D2.mandateDateSolar).includes("២០២៤");return{...D2,mandateDateKhmer:stale?_lk:D2.mandateDateKhmer,mandateDateSolar:stale?_ls:(String(D2.mandateDateSolar).includes("អូរឫស្សីកណ្តាល")?D2.mandateDateSolar:`អូរឫស្សីកណ្តាល, ${D2.mandateDateSolar}`)}};const V=_fixDate($r("classroom_committee_official_data",l,V6));return i?{...V,schoolName:i.schoolName||V.schoolName,gradeName:i.className||V.gradeName,teacherName:i.name||V.teacherName,provinceName:i.province||V.provinceName,districtName:i.district||V.districtName}:V});y.useEffect(()=>{const _nw=new Date,_lk=dp(_nw).fullChhankatei,_ls=P0(_nw,"អូរឫស្សីកណ្តាល"),V=$r("classroom_committee_official_data",l,V6),stale=!V.mandateDateKhmer||String(V.mandateDateKhmer).includes("២៥៦៨")||!V.mandateDateSolar||String(V.mandateDateSolar).includes("២០២៤");A({...V,mandateDateKhmer:stale?_lk:V.mandateDateKhmer,mandateDateSolar:stale?_ls:(String(V.mandateDateSolar).includes("អូរឫស្សីកណ្តាល")?V.mandateDateSolar:`អូរឫស្សីកណ្តាល, ${V.mandateDateSolar}`)})},[l])',
  p
);

replaceExact(
  'buildCommitteePdfHtml live current Lunar & Solar at print time with អូរឫស្សីកណ្តាល',
  '${escC(B.mandateDateKhmer||kf(new Date,{format:"chhankatei_only"}))}</div><div style="color:#1d4ed8;font-weight:600;font-size:8.4pt;margin-top:1px;">${escC(B.mandateDateSolar||P0(new Date))}</div>',
  '${escC(dp(new Date).fullChhankatei)}</div><div style="color:#1d4ed8;font-weight:600;font-size:8.4pt;margin-top:1px;">${escC(P0(new Date,"អូរឫស្សីកណ្តាល"))}</div>',
  p
);

// TypeScript AST parse check before saving
const sf = ts.createSourceFile('index.js', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const diags = sf.parseDiagnostics || [];
if (diags.length > 0) {
  console.error('TS Parse diagnostics found:', diags.slice(0, 5).map(d => ({ pos: d.start, msg: d.messageText })));
  process.exit(1);
}
console.log('[OK] Zero TypeScript/JS parse errors!');

fs.writeFileSync(filePath, src, 'utf8');
console.log('[DONE] Wrote v137 bundle (' + src.length + ' bytes)');
