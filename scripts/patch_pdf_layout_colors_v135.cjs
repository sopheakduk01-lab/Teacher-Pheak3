const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const filePath = path.join(__dirname, '..', 'public', 'assets', 'index-BwPwHqBe.js');
let src = fs.readFileSync(filePath, 'utf8');

function replaceBetween(label, startMarker, endMarker, replacement, fromIdx = 0) {
  const start = src.indexOf(startMarker, fromIdx);
  if (start === -1) throw new Error('Start marker not found for ' + label + ': ' + startMarker);
  const end = src.indexOf(endMarker, start + startMarker.length);
  if (end === -1) throw new Error('End marker not found for ' + label + ': ' + endMarker);
  src = src.slice(0, start) + replacement + src.slice(end);
  console.log('[OK] ' + label + ' (' + start + '..' + end + ')');
  return start + replacement.length;
}

function replaceExact(label, target, replacement, fromIdx = 0) {
  const idx = src.indexOf(target, fromIdx);
  if (idx === -1) throw new Error('Exact target not found for ' + label + ': ' + target.slice(0, 120));
  src = src.slice(0, idx) + replacement + src.slice(idx + target.length);
  console.log('[OK] ' + label + ' @ ' + idx);
  return idx + replacement.length;
}

// 1. Update zz defaults in Oi
replaceBetween(
  'Oi zz defaults',
  'zz={kingdomTitle:"ព្រះរាជាណាចក្រកម្ពុជា"',
  ',Xz=()=>{',
  [
    'zz={kingdomTitle:"ព្រះរាជាណាចក្រកម្ពុជា",',
    'kingdomMotto:"ជាតិ សាសនា ព្រះមហាក្សត្រ",',
    'officeInfo:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត",',
    'departmentInfo:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ",',
    'schoolName:"សាលាបឋមសិក្សាអូរឫស្សីកណ្តាល",',
    'teacherName:"ឌុក សុភ័ក្ត្រ",',
    'academicYear:"២០២៥ - ២០២៦",',
    'gradeLevel:"ថ្នាក់ទី ៦",',
    'docTitle:"បំណែងចែកកម្មវិធីសិក្សាលម្អិត",',
    'docSubtitle:"អនុវត្តតាមស្តង់ដារកម្មវិធីសិក្សាក្រសួងអប់រំ យុវជន និងកីឡា",',
    'locationAndDate:kf(new Date,{format:"chhankatei_only"}),',
    'leftSignatureTitle:`បានឃើញ និងឯកភាព\\nនាយកសាលា`,',
    'leftSignatureName:"",',
    'rightSignatureTitle:"គ្រូបន្ទុកថ្នាក់",',
    'rightSignatureName:"ឌុក សុភ័ក្ត្រ",',
    'footerNote:"ឯកសាររៀបចំ និងត្រួតពិនិត្យផ្លូវការតាមប្រព័ន្ធគ្រប់គ្រងសាលារៀន"}'
  ].join(''),
  5260000
);

// 2. Update Oi O state initializer so 3-line left office/department/school & lunar date normalize cleanly
replaceExact(
  'Oi O state init',
  'const ne=localStorage.getItem(`pdf_custom_header_${s}`);let _e={};if(ne)try{_e=JSON.parse(ne)}catch{}return{...zz,..._e,...n}})',
  'const ne=localStorage.getItem(`pdf_custom_header_${s}`);let _e={};if(ne)try{_e=JSON.parse(ne)}catch{}if(_e&&_e.officeInfo==="ការិយាល័យអប់រំ យុវជន និងកីឡានៃរដ្ឋបាលស្រុកសៀមបូក"){_e.departmentInfo=_e.officeInfo,_e.officeInfo=zz.officeInfo}if(_e&&_e.departmentInfo&&_e.schoolName&&_e.departmentInfo===_e.schoolName){_e.departmentInfo=zz.departmentInfo}if(_e&&_e.locationAndDate&&_e.locationAndDate.includes("សៀមបូក")&&_e.locationAndDate.includes("ត្រូវនឹងថ្ងៃ")){_e.locationAndDate=kf(new Date,{format:"chhankatei_only"})}const _m={...zz,..._e,...n};if(n&&n.officeInfo&&!n.departmentInfo&&String(n.officeInfo).startsWith("ការិយាល័យអប់រំ")){_m.departmentInfo=n.officeInfo,_m.officeInfo=_e.officeInfo||zz.officeInfo}return _m})',
  5264500
);

// 3. Default Oi Gt("combined") -> also provide lunar default cleanly, and beautify .stamp-box CSS
replaceExact(
  'Oi stamp-box CSS',
  [
    '          .stamp-box {',
    '            border: 2px dashed #cbd5e1;',
    '            border-radius: 8px;',
    '            padding: 12px;',
    '            width: 130px;',
    '            margin: 10px auto;',
    '            color: #94a3b8;',
    '            font-size: 0.8em;',
    '          }'
  ].join('\n'),
  [
    '          .stamp-box {',
    '            border: 1.5px dashed #d97706;',
    '            background: #fffbeb;',
    '            border-radius: 8px;',
    '            padding: 10px;',
    '            width: 126px;',
    '            margin: 8px auto;',
    '            color: #b45309;',
    '            font-weight: 700;',
    '            font-size: 0.8em;',
    '          }'
  ].join('\n'),
  5295000
);

// 4. Replace Oi Ut() Kingdom Header & 3-line left school info (always centered Kingdom at very top, 3 lines left)
const utHeaderReplacement = [
  '        ${s==="committee_booklet"?"":(()=>{const isBw=V.colorTheme==="bw",kNavy=isBw?"#000000":"#0a1b4d",kBlue=isBw?"#111827":"#1e3a8a",kTeal=isBw?"#111827":"#0f766e",kGold=isBw?"#374151":"#b45309",kDivider=isBw?"#000000":"#d97706";return`',
  '          ${V.showKingdomHeader?`',
  '            <div style="text-align: center; margin-bottom: ${isOnePageDoc?"4px":"10px"}; padding-bottom: ${isOnePageDoc?"4px":"8px"}; border-bottom: 1.5px solid ${kDivider}; ${Re("kingdom_header")}">',
  '              <div class="moul-title" style="font-size: 1.12em; color: ${kNavy}; letter-spacing: 0.8px;">${O.kingdomTitle||"ព្រះរាជាណាចក្រកម្ពុជា"}</div>',
  '              <div class="moul-title" style="font-size: 0.96em; color: ${kBlue}; margin-top: 2px;">${O.kingdomMotto||"ជាតិ សាសនា ព្រះមហាក្សត្រ"}</div>',
  '              <div style="font-size: 0.85em; letter-spacing: 2.5px; margin-top: 2px; font-weight: bold; color: ${kGold};">${O.headerEmblemText||"— ༺ ៚ ༻ —"}</div>',
  '            </div>',
  '          `:""}',
  '          <table style="width: 100%; margin-bottom: ${isOnePageDoc?"4px":"12px"}; border-collapse: collapse;">',
  '            <tr>',
  '              <td style="width: 62%; text-align: left; vertical-align: top; ${Re("school_info")}">',
  '                <div style="font-size: 0.9em; font-weight: 700; color: ${kTeal};">${O.officeInfo}</div>',
  '                <div class="moul-title" style="font-size: 0.94em; margin-top: 2px; color: ${kBlue};">${O.departmentInfo}</div>',
  '                <div class="moul-title" style="font-size: 0.96em; margin-top: 2px; color: ${kNavy};">${O.schoolName}</div>',
  '              </td>',
  '              <td style="width: 38%; text-align: right; vertical-align: top; font-size: 0.85em; color: #475569; ${Re("teacher_info")}">',
  '                <div style="font-weight: bold; color: #0f172a; font-size: 0.95em;">${O.teacherName?`គ្រូបង្រៀន៖ ${O.teacherName}`:""}</div>',
  '                <div style="margin-top: 2px;">កម្រិតថ្នាក់៖ <strong style="color: ${kNavy};">${O.gradeLevel}</strong></div>',
  '                <div style="margin-top: 2px;">ឆ្នាំសិក្សា៖ <strong style="color: ${kNavy};">${O.academicYear}</strong></div>',
  '              </td>',
  '            </tr>',
  '          </table>',
  '        `})()}'
].join('');

let p = replaceBetween(
  'Oi Ut top header (always centered Kingdom + 3 lines left)',
  '${s==="committee_booklet"?"":V.showKingdomHeader?',
  '        <!-- DOCUMENT TITLE & SUBTITLE SECTION -->',
  utHeaderReplacement + '\n\n',
  5305000
);

// 5. Replace Oi Ut() signatures (Teacher top-right with lunar date only; Principal slightly below on left with NO date)
const utSigsReplacement = [
  '${s!=="committee_booklet"&&V.showSignatures?(()=>{const isBw=V.colorTheme==="bw",kNavy=isBw?"#000000":"#0a1b4d",kGold=isBw?"#374151":"#b45309",kTeal=isBw?"#111827":"#0f766e",lParts=String(O.leftSignatureTitle||"បានឃើញ និងឯកភាព\\nនាយកសាលា").split(/\\r?\\n/).filter(Boolean),lHead=lParts.length>1?lParts[0]:"បានឃើញ និងឯកភាព",lRole=lParts.length>1?lParts.slice(1).join(" "):lParts[0].replace(/^បានឃើញ\\s*និង(?:ឯកភាព|ពិនិត្យត្រឹមត្រូវ)\\s*/,"")||"នាយកសាលា";return`',
  '          <div style="margin-top: ${isOnePageDoc?"8px":"20px"}; page-break-inside: avoid;">',
  '            <div style="display: flex; justify-content: flex-end; margin-bottom: ${isOnePageDoc?"4px":"10px"};">',
  '              <div style="text-align: center; min-width: 260px; ${Re("right_signature")}">',
  '                <div style="font-size: 0.88em; font-weight: 600; color: ${kTeal}; margin-bottom: ${isOnePageDoc?"2px":"4px"}; white-space: pre-line; ${Re("location_date")}">${O.locationAndDate}</div>',
  '                <div class="moul-title" style="font-size: 0.94em; color: ${kNavy};">${O.rightSignatureTitle}</div>',
  '                <div style="height: ${isOnePageDoc?"22px":"44px"};"></div>',
  '                <div style="font-weight: 800; font-size: 0.95em; color: #0f172a;">${O.rightSignatureName}</div>',
  '              </div>',
  '            </div>',
  '            <div style="display: flex; justify-content: flex-start; margin-top: ${isOnePageDoc?"2px":"6px"}; padding-left: 12px;">',
  '              <div style="text-align: center; min-width: 230px; ${Re("left_signature")}">',
  '                <div style="font-weight: 700; font-size: 0.9em; color: ${kGold};">${lHead}</div>',
  '                <div class="moul-title" style="font-size: 0.94em; color: ${kNavy}; margin-top: 2px;">${lRole}</div>',
  '                ${V.showStampBox?(isOnePageDoc?`<div class="stamp-box" style="padding: 5px; margin: 4px auto;">ទីតាំងប្រោះត្រា</div>`:`<div class="stamp-box" style="margin: 6px auto;">ទីតាំងប្រោះត្រា</div>`):`<div style="height: ${isOnePageDoc?"22px":"44px"};"></div>`}',
  '                <div style="font-weight: 800; font-size: 0.95em; color: #0f172a;">${O.leftSignatureName||"..........................................."}</div>',
  '              </div>',
  '            </div>',
  '          </div>',
  '        `})():""}'
].join('');

p = replaceBetween(
  'Oi Ut signatures (Teacher top-right lunar only + Principal staggered below left no date)',
  '${s!=="committee_booklet"&&V.showSignatures?',
  '\n\n        ${O.footerNote?`',
  utSigsReplacement,
  p
);

// 6. Update Oi Live Visual Preview Header: force centered_top branch & prettier colors
p = replaceExact(
  'Oi Live Visual Header force centered_top',
  'V.showKingdomHeader&&V.headerLayout==="side_by_side"?e.jsxs("div"',
  '(!1)&&V.headerLayout==="side_by_side"?e.jsxs("div"',
  p
);

p = replaceBetween(
  'Oi Live Visual centered_top colors & 3-line left school_info',
  'V.showKingdomHeader&&e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("kingdom_header")}',
  ',e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("teacher_info")}',
  [
    'V.showKingdomHeader&&e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("kingdom_header")},style:he("kingdom_header"),className:`relative group rounded-xl p-2 mb-3 pb-2.5 border-b-2 border-amber-500/80 transition cursor-pointer ${Y==="kingdom_header"?"border-purple-500 bg-purple-50/30 ring-2 ring-purple-400/50":"hover:bg-amber-50/20"}`,children:[e.jsxs("div",{className:`absolute -top-3 left-3 z-30 flex items-center gap-1 bg-purple-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md transition ${Y==="kingdom_header"?"opacity-100 scale-100":"opacity-0 group-hover:opacity-100 scale-95"}`,children:[e.jsx("span",{children:"👑 ក្បាលសំបុត្រជាតិ"}),e.jsxs("div",{className:"flex items-center gap-0.5 ml-1 pl-1 border-l border-purple-400",children:[e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("kingdom_header","left")},className:"hover:text-amber-300",children:"◀"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("kingdom_header","right")},className:"hover:text-amber-300",children:"▶"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("kingdom_header","up")},className:"hover:text-amber-300",children:"▲"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("kingdom_header","down")},className:"hover:text-amber-300",children:"▼"})]})]}),e.jsx("input",{type:"text",value:O.kingdomTitle,onChange:ne=>pe("kingdomTitle",ne.target.value),className:"text-center font-bold text-base text-[#0a1b4d] tracking-wider w-full bg-transparent hover:bg-purple-50 focus:bg-purple-50 focus:ring-1 focus:ring-purple-400 rounded transition outline-none p-1",style:{fontFamily:Xt(V.headingFontFamily)}}),e.jsx("input",{type:"text",value:O.kingdomMotto,onChange:ne=>pe("kingdomMotto",ne.target.value),className:"text-center font-bold text-xs text-[#1e3a8a] tracking-wide w-full bg-transparent hover:bg-purple-50 focus:bg-purple-50 focus:ring-1 focus:ring-purple-400 rounded transition outline-none p-0.5 mt-0.5",style:{fontFamily:Xt(V.headingFontFamily)}}),e.jsx("div",{className:"text-center text-amber-700 text-xs font-bold my-1 tracking-wider",children:O.headerEmblemText||"— ༺ ៚ ༻ —"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-4 mb-4 items-start",children:[e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("school_info")},style:he("school_info"),className:`relative group rounded-xl p-1.5 border transition cursor-pointer ${Y==="school_info"?"border-purple-500 bg-purple-50/30 ring-2 ring-purple-400/50":"border-transparent hover:border-purple-200"}`,children:[e.jsxs("div",{className:`absolute -top-3 left-2 z-30 flex items-center gap-1 bg-purple-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md transition ${Y==="school_info"?"opacity-100 scale-100":"opacity-0 group-hover:opacity-100 scale-95"}`,children:[e.jsx("span",{children:"🏢 សាលារៀន"}),e.jsxs("div",{className:"flex items-center gap-0.5 ml-1 pl-1 border-l border-purple-400",children:[e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("school_info","left")},className:"hover:text-amber-300",children:"◀"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("school_info","right")},className:"hover:text-amber-300",children:"▶"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("school_info","up")},className:"hover:text-amber-300",children:"▲"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("school_info","down")},className:"hover:text-amber-300",children:"▼"})]})]}),e.jsx("input",{type:"text",value:O.officeInfo,onChange:ne=>pe("officeInfo",ne.target.value),className:"w-full font-bold text-xs text-teal-800 bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none px-1.5 py-0.5 border border-transparent hover:border-purple-200"}),e.jsx("input",{type:"text",value:O.departmentInfo,onChange:ne=>pe("departmentInfo",ne.target.value),className:"w-full font-bold text-xs text-[#1e3a8a] bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none px-1.5 py-0.5 border border-transparent hover:border-purple-200"}),e.jsx("input",{type:"text",value:O.schoolName,onChange:ne=>pe("schoolName",ne.target.value),className:"w-full font-extrabold text-sm text-[#0a1b4d] bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none px-1.5 py-0.5 border border-transparent hover:border-purple-200"})]})'
  ].join(''),
  p
);

// 7. Update Oi Live Visual Preview Signatures: Teacher top-right with lunar date only, Principal below-left slightly lower with NO date
p = replaceBetween(
  'Oi Live Visual Signatures staggered',
  'V.showSignatures&&e.jsxs("div",{className:"mt-8 pt-4 border-t border-slate-200"',
  ',O.footerNote&&e.jsx("div"',
  [
    'V.showSignatures&&e.jsxs("div",{className:"mt-8 pt-4 border-t border-amber-200/80 space-y-2",children:[',
    'e.jsx("div",{className:"flex justify-end",children:e.jsxs("div",{className:"w-80 text-center space-y-1",children:[',
    'e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("location_date")},style:he("location_date"),className:`relative group rounded-xl p-1 transition cursor-pointer ${Y==="location_date"?"ring-2 ring-purple-500 bg-purple-50/40":"hover:ring-1 hover:ring-purple-200"}`,children:[e.jsxs("div",{className:`absolute -top-3 right-3 z-30 flex items-center gap-1 bg-purple-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md transition ${Y==="location_date"?"opacity-100 scale-100":"opacity-0 group-hover:opacity-100 scale-95"}`,children:[e.jsx("span",{children:"📅 ចន្ទគតិ (គ្រូ)"}),e.jsxs("div",{className:"flex items-center gap-0.5 ml-1 pl-1 border-l border-purple-400",children:[e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("location_date","left")},className:"hover:text-amber-300",children:"◀"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("location_date","right")},className:"hover:text-amber-300",children:"▶"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("location_date","up")},className:"hover:text-amber-300",children:"▲"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("location_date","down")},className:"hover:text-amber-300",children:"▼"})]})]}),e.jsx("textarea",{rows:2,value:O.locationAndDate,onChange:ne=>pe("locationAndDate",ne.target.value),className:"w-full text-center bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none p-1 font-bold text-xs text-teal-800 leading-relaxed border border-transparent hover:border-purple-200"})]}),',
    'e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("right_signature")},style:he("right_signature"),className:`relative group rounded-xl p-2 border transition cursor-pointer ${Y==="right_signature"?"border-purple-500 bg-purple-50/40 ring-2 ring-purple-400/50":"border-transparent hover:border-purple-200"}`,children:[e.jsxs("div",{className:`absolute -top-3 right-3 z-30 flex items-center gap-1 bg-purple-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md transition ${Y==="right_signature"?"opacity-100 scale-100":"opacity-0 group-hover:opacity-100 scale-95"}`,children:[e.jsx("span",{children:"✍️ គ្រូបន្ទុកថ្នាក់"}),e.jsxs("div",{className:"flex items-center gap-0.5 ml-1 pl-1 border-l border-purple-400",children:[e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("right_signature","left")},className:"hover:text-amber-300",children:"◀"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("right_signature","right")},className:"hover:text-amber-300",children:"▶"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("right_signature","up")},className:"hover:text-amber-300",children:"▲"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("right_signature","down")},className:"hover:text-amber-300",children:"▼"})]})]}),e.jsx("input",{type:"text",value:O.rightSignatureTitle,onChange:ne=>pe("rightSignatureTitle",ne.target.value),className:"w-full text-center font-extrabold text-xs text-[#0a1b4d] bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none p-1"}),e.jsx("div",{className:"h-12 flex items-center justify-center",children:e.jsx("span",{className:"text-[10px] text-slate-300",children:"ហត្ថលេខាគ្រូ"})}),e.jsx("input",{type:"text",value:O.rightSignatureName,onChange:ne=>pe("rightSignatureName",ne.target.value),placeholder:"(ហត្ថលេខា និងឈ្មោះ)",className:"w-full text-center font-bold text-xs text-slate-900 bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none p-1"})]})',
    ']})}),',
    'e.jsx("div",{className:"flex justify-start pt-2 pl-3",children:e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("left_signature")},style:he("left_signature"),className:`w-72 text-center relative group rounded-xl p-2 border transition cursor-pointer ${Y==="left_signature"?"border-purple-500 bg-purple-50/40 ring-2 ring-purple-400/50":"border-transparent hover:border-purple-200"}`,children:[e.jsxs("div",{className:`absolute -top-3 left-3 z-30 flex items-center gap-1 bg-purple-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md transition ${Y==="left_signature"?"opacity-100 scale-100":"opacity-0 group-hover:opacity-100 scale-95"}`,children:[e.jsx("span",{children:"✍️ នាយកសាលា / ត្រា"}),e.jsxs("div",{className:"flex items-center gap-0.5 ml-1 pl-1 border-l border-purple-400",children:[e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("left_signature","left")},className:"hover:text-amber-300",children:"◀"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("left_signature","right")},className:"hover:text-amber-300",children:"▶"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("left_signature","up")},className:"hover:text-amber-300",children:"▲"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("left_signature","down")},className:"hover:text-amber-300",children:"▼"})]})]}),e.jsx("textarea",{rows:2,value:O.leftSignatureTitle,onChange:ne=>pe("leftSignatureTitle",ne.target.value),className:"w-full text-center font-extrabold text-xs text-amber-800 bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none p-1 leading-snug resize-none"}),e.jsx("div",{className:"h-14 flex items-center justify-center",children:V.showStampBox&&e.jsx("div",{className:"border border-dashed border-amber-500 bg-amber-50/60 text-[10px] text-amber-700 p-2 rounded w-28 text-center font-bold",children:"ទីតាំងប្រោះត្រា"})}),e.jsx("input",{type:"text",value:O.leftSignatureName,onChange:ne=>pe("leftSignatureName",ne.target.value),placeholder:"(ហត្ថលេខា និងឈ្មោះ)",className:"w-full text-center font-bold text-xs text-[#0a1b4d] bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none p-1"})]})})]})'
  ].join(''),
  p
);

// 8. Update Timetable defaults & Timetable PDF renderer (Mz, 4297344, 6071800..6074500)
replaceExact(
  'Timetable default issuedDate (chhankatei only)',
  'issuedDate:"ថ្ងៃទី......... ខែ......... ឆ្នាំ២០២៦ (ត្រូវនឹងថ្ងៃ... ទី... ខែ... ឆ្នាំ២០២៦ ព.ស. ២៥៧០)"',
  'issuedDate:kf(new Date,{format:"chhankatei_only"})',
  4290000
);

p = replaceBetween(
  'Timetable PDF Header (Kingdom centered top, 3 lines left, prettier colors)',
  '    <!-- Header: ១ ព្រះរាជាណាចក្រកម្ពុជា នៅលើគេបង្អស់ -->',
  '    <!-- Title -->',
  [
    '    <div style="text-align: center; margin-bottom: 5px; padding-bottom: 4px; border-bottom: 1.5px solid ${t?"#000":"#d97706"};">',
    '      <div class="moul" style="font-size: 11.5pt; color: ${t?"#000":"#0a1b4d"}; margin: 0; padding: 0; line-height: 1.15;">${r.countryHeader}</div>',
    '      <div class="moul" style="font-size: 10pt; color: ${t?"#000":"#1e3a8a"}; margin-top: 1px; line-height: 1.15;">${r.motto}</div>',
    '      <div style="font-size: 8.5pt; color: ${t?"#000":"#b45309"}; font-weight: bold; margin-top: 1px;">— ༺ ៚ ༻ —</div>',
    '    </div>',
    '    <table class="header-table" style="margin-bottom: 4px;">',
    '      <tr>',
    '        <td style="width: 62%; text-align: left; vertical-align: top;">',
    '          <div style="font-size: 9pt; font-weight: bold; color: ${t?"#000":"#0f766e"};">មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត</div>',
    '          <div style="font-size: 9.5pt; font-weight: bold; color: ${t?"#000":"#1e3a8a"}; margin-top: 1px;">${r.office}</div>',
    '          <div class="moul" style="font-size: 9.8pt; color: ${t?"#000":"#0a1b4d"}; margin-top: 1px;">${r.schoolName}</div>',
    '        </td>',
    '        <td style="width: 38%; text-align: right; vertical-align: top;">',
    '          <div style="font-size: 9.5pt;">ឆ្នាំសិក្សា៖ <strong style="color: ${t?"#000":"#0a1b4d"};">${r.academicYear}</strong></div>',
    '        </td>',
    '      </tr>',
    '    </table>',
    '    '
  ].join('\n'),
  6065000
);

replaceBetween(
  'Timetable PDF Signatures (Teacher top-right lunar only, Principal staggered below left no date)',
  '  <!-- Signatures: ២ ហត្ថលេខាគ្រូនៅលើនាយកសាលា -->',
  '</div>\n\n  <script>',
  [
    '  <div style="margin-top: 12px; page-break-inside: avoid;">',
    '    <div style="display: flex; justify-content: flex-end; margin-bottom: 6px;">',
    '      <div style="text-align: center; min-width: 240px; padding-right: 12px;">',
    '        <div style="font-size: 9pt; font-weight: 600; color: ${t?"#000":"#0f766e"};">${r.issuedDate}</div>',
    '        <div class="moul" style="font-size: 9.8pt; color: ${t?"#000":"#0a1b4d"}; margin-top: 2px;">${r.teacherTitle}</div>',
    '        <div style="height: 28px;"></div>',
    '        <div style="color: #475569; font-size: 8.5pt;">(ហត្ថលេខា)</div>',
    '      </div>',
    '    </div>',
    '    <div style="display: flex; justify-content: flex-start; padding-left: 16px; margin-top: 4px;">',
    '      <div style="text-align: center; min-width: 220px;">',
    '        <div style="font-weight: bold; font-size: 9pt; color: ${t?"#000":"#b45309"};">បានឃើញ និងឯកភាព</div>',
    '        <div class="moul" style="font-size: 9.8pt; color: ${t?"#000":"#0a1b4d"}; margin-top: 1px;">នាយកសាលា</div>',
    '        <div style="height: 28px;"></div>',
    '        <div style="color: #475569; font-size: 8.5pt;">(ហត្ថលេខា និងត្រា)</div>',
    '      </div>',
    '    </div>',
    '  </div>\n'
  ].join('\n'),
  p
);

// 9. Update lessons (6716816) and MCe (sanitation_committee & seating_chart) callers
replaceExact(
  'Lessons caller officeInfo + departmentInfo',
  'officeInfo:"ការិយាល័យអប់រំ យុវជន និងកីឡា",academicYear:"២០២៥ - ២០២៦"',
  'officeInfo:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត",departmentInfo:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ",academicYear:"២០២៥ - ២០២៦"',
  6710000
);

replaceExact(
  'MCe sanitation_committee initialHeader officeInfo + departmentInfo',
  '          academicYear:Ze,\n          officeInfo:"ការិយាល័យអប់រំ យុវជន និងកីឡា"\n        },\n        customTableHtml:committeeHtml,',
  '          academicYear:Ze,\n          officeInfo:r.province?`មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត${r.province}`:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត",\n          departmentInfo:r.district?`ការិយាល័យអប់រំ យុវជន និងកីឡា ${r.district}`:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ"\n        },\n        customTableHtml:committeeHtml,',
  6990000
);

p = replaceExact(
  'MCe seating_chart initialStyles + initialHeader',
  'initialStyles:{orientation:"landscape",marginSize:"tight",fontSize:"small",headerLayout:"side_by_side",signaturesLayout:"side_by_side"},',
  'initialStyles:{orientation:"landscape",marginSize:"tight",fontSize:"small",headerLayout:"centered_top",signaturesLayout:"teacher_above_principal"},',
  7005000
);

replaceExact(
  'MCe seating_chart officeInfo + departmentInfo',
  '          academicYear:Ze,\n          officeInfo:"ការិយាល័យអប់រំ យុវជន និងកីឡា"\n        },\n        customTableHtml:pdfVisualHtml,',
  '          academicYear:Ze,\n          officeInfo:r.province?`មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត${r.province}`:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត",\n          departmentInfo:r.district?`ការិយាល័យអប់រំ យុវជន និងកីឡា ${r.district}`:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ"\n        },\n        customTableHtml:pdfVisualHtml,',
  p
);

// 10. Update met C_ booklet React UI (headers, colors, 3-line left office/school, signatures: Teacher top-right lunar only, Principal staggered below left no date)
// 10a. C_ cover header & footer
p = replaceExact(
  'C_ cover header (Kingdom centered top, 3 lines left, rich navy/teal/amber)',
  'e.jsxs("div",{className:"space-y-1",children:[e.jsx("h2",{className:"text-xl sm:text-2xl font-black font-moul text-amber-800",children:"ព្រះរាជាណាចក្រកម្ពុជា"}),e.jsx("h3",{className:"text-sm sm:text-base font-bold font-moul text-slate-900 tracking-wide",children:"ជាតិ សាសនា ព្រះមហាក្សត្រ"}),e.jsx("div",{className:"w-28 h-0.5 bg-amber-600 mx-auto mt-2"})]}),e.jsxs("div",{className:"space-y-1.5 py-4",children:[e.jsxs("p",{className:"text-xs sm:text-sm font-bold text-slate-700 uppercase",children:["រដ្ឋបាល",r.districtName," • ",r.provinceName]}),e.jsx("p",{className:"text-xs sm:text-sm font-bold text-slate-700",children:"ការិយាល័យអប់រំ យុវជន និងកីឡា"}),e.jsx("h1",{className:"text-xl sm:text-2xl font-black font-moul text-blue-900 pt-1",children:r.schoolName})]})',
  'e.jsxs("div",{className:"space-y-1 pb-2 border-b-2 border-amber-500/80",children:[e.jsx("h2",{className:"text-xl sm:text-2xl font-black font-moul text-[#0a1b4d]",children:"ព្រះរាជាណាចក្រកម្ពុជា"}),e.jsx("h3",{className:"text-sm sm:text-base font-bold font-moul text-[#1e3a8a] tracking-wide",children:"ជាតិ សាសនា ព្រះមហាក្សត្រ"}),e.jsx("div",{className:"text-xs font-bold text-amber-700 tracking-widest",children:"— ༺ ៚ ༻ —"})]}),e.jsxs("div",{className:"w-full text-left space-y-1 py-3 px-2",children:[e.jsxs("p",{className:"text-xs sm:text-sm font-bold text-teal-800",children:[r.provinceName?`មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត${r.provinceName}`:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត"]}),e.jsxs("p",{className:"text-xs sm:text-sm font-bold font-moul text-[#1e3a8a]",children:[r.districtName?`ការិយាល័យអប់រំ យុវជន និងកីឡា ${r.districtName}`:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ"]}),e.jsx("h1",{className:"text-sm sm:text-base font-black font-moul text-[#0a1b4d] pt-0.5",children:r.schoolName})]})',
  8578000
);

p = replaceExact(
  'C_ cover date lunar',
  'e.jsxs("p",{children:["កាលបរិច្ឆេទ ៖ ",r.mandateDateSolar]})',
  'e.jsxs("p",{className:"text-teal-800 font-semibold",children:[r.mandateDateKhmer||r.mandateDateSolar]})',
  p
);

// Helper to build staggered 2-row JSX signature (Teacher top-right with lunar date only; Principal staggered below left with NO date)
function cSigTwoCols(teacherRole) {
  return [
    'e.jsxs("div",{className:"space-y-3 text-xs text-center font-bold",children:[',
    'e.jsx("div",{className:"flex justify-end",children:e.jsxs("div",{className:"space-y-6 min-w-[210px]",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px] font-semibold text-teal-800",children:r.mandateDateKhmer}),e.jsx("p",{className:"font-moul text-[10.5px] text-[#0a1b4d] mt-0.5",children:"' + teacherRole + '"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:' + (teacherRole.includes('អ្នកធ្វើកំណត់ហេតុ') ? 'r.teacherName||r.recorderName' : 'r.teacherName') + '})]})}),',
    'e.jsx("div",{className:"flex justify-start pl-3 pt-2",children:e.jsxs("div",{className:"space-y-6 min-w-[200px]",children:[e.jsxs("p",{className:"font-moul text-[10.5px] text-[#0a1b4d]",children:[e.jsx("span",{className:"text-amber-700 font-sans font-bold block text-[10px]",children:"បានឃើញ និងឯកភាព"}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]})})]})'
  ].join('');
}

function cSigThreeCols() {
  return [
    'e.jsxs("div",{className:"space-y-3 text-xs text-center font-bold",children:[',
    'e.jsxs("div",{className:"flex justify-between items-start",children:[',
    'e.jsxs("div",{className:"space-y-6 flex-1",children:[e.jsx("p",{className:"font-moul text-[10.5px] text-[#1e3a8a]",children:"ប្រធាន គ. គ. ថ."}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:(a==null?void 0:a.name)||"ប្រធានគណៈកម្មការ"})]}),',
    'e.jsxs("div",{className:"space-y-6 flex-1",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px] font-semibold text-teal-800",children:r.mandateDateKhmer}),e.jsx("p",{className:"font-moul text-[10.5px] text-[#0a1b4d] mt-0.5",children:"គ្រូបន្ទុកថ្នាក់"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.teacherName})]})]}),',
    'e.jsx("div",{className:"flex justify-start pl-3 pt-2",children:e.jsxs("div",{className:"space-y-6 min-w-[200px]",children:[e.jsxs("p",{className:"font-moul text-[10.5px] text-[#0a1b4d]",children:[e.jsx("span",{className:"text-amber-700 font-sans font-bold block text-[10px]",children:"បានឃើញ និងឯកភាព"}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]})})]})'
  ].join('');
}

const oldTwoCol = 'e.jsxs("div",{className:"flex justify-between items-end text-xs text-center font-bold",children:[e.jsxs("div",{className:"space-y-6",children:[e.jsxs("p",{className:"font-moul text-[10.5px]",children:["បានឃើញ និងឯកភាព",e.jsx("br",{}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]}),e.jsxs("div",{className:"space-y-6",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px]",children:r.mandateDateKhmer}),e.jsx("p",{className:"text-[9.5px]",children:r.mandateDateSolar}),e.jsx("p",{className:"font-moul text-[10.5px] mt-0.5",children:"គ្រូបន្ទុកថ្នាក់"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.teacherName})]})]})';

// chart, members, mandate (3 occurrences of oldTwoCol)
p = replaceExact('C_ chart sig', oldTwoCol, cSigTwoCols('គ្រូបន្ទុកថ្នាក់'), p);
p = replaceExact('C_ members sig', oldTwoCol, cSigTwoCols('គ្រូបន្ទុកថ្នាក់'), p);

// mandate Kingdom & 3-line left school header
p = replaceExact(
  'C_ mandate header',
  'e.jsxs("div",{className:"text-center space-y-0.5",children:[e.jsx("h3",{className:"font-moul text-sm text-amber-800",children:"ព្រះរាជាណាចក្រកម្ពុជា"}),e.jsx("h4",{className:"font-moul text-xs text-slate-900",children:"ជាតិ សាសនា ព្រះមហាក្សត្រ"}),e.jsx("div",{className:"w-20 h-0.5 bg-amber-600 mx-auto mt-0.5"})]}),e.jsxs("div",{className:"flex justify-between items-start text-xs font-bold text-slate-700 border-b border-slate-200 pb-1.5",children:[e.jsxs("div",{children:[e.jsxs("p",{children:["រដ្ឋបាល",r.districtName]}),e.jsx("p",{children:"ការិយាល័យអប់រំ យុវជន និងកីឡា"}),e.jsx("p",{className:"font-moul text-slate-900",children:r.schoolName})]}),e.jsx("div",{className:"text-right text-[10px]",children:e.jsx("p",{children:"លេខ៖ .................... អយក"})})]})',
  'e.jsxs("div",{className:"text-center space-y-0.5 pb-1.5 border-b border-amber-500/80",children:[e.jsx("h3",{className:"font-moul text-sm text-[#0a1b4d]",children:"ព្រះរាជាណាចក្រកម្ពុជា"}),e.jsx("h4",{className:"font-moul text-xs text-[#1e3a8a]",children:"ជាតិ សាសនា ព្រះមហាក្សត្រ"}),e.jsx("div",{className:"text-[10px] font-bold text-amber-700 tracking-wider",children:"— ༺ ៚ ༻ —"})]}),e.jsxs("div",{className:"flex justify-between items-start text-xs font-bold border-b border-slate-200 pb-1.5",children:[e.jsxs("div",{className:"text-left space-y-0.5",children:[e.jsxs("p",{className:"text-teal-800",children:[r.provinceName?`មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត${r.provinceName}`:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត"]}),e.jsxs("p",{className:"text-[#1e3a8a]",children:[r.districtName?`ការិយាល័យអប់រំ យុវជន និងកីឡា ${r.districtName}`:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ"]}),e.jsx("p",{className:"font-moul text-[#0a1b4d]",children:r.schoolName})]}),e.jsx("div",{className:"text-right text-[10px] text-slate-600",children:e.jsx("p",{children:"លេខ៖ .................... អយក"})})]})',
  p
);
p = replaceExact('C_ mandate sig', oldTwoCol, cSigTwoCols('គ្រូបន្ទុកថ្នាក់'), p);

// minutes header & sig
p = replaceExact(
  'C_ minutes Kingdom header',
  'e.jsxs("div",{className:"text-center space-y-0.5",children:[e.jsx("h3",{className:"font-moul text-sm text-amber-800",children:"ព្រះរាជាណាចក្រកម្ពុជា"}),e.jsx("h4",{className:"font-moul text-xs text-slate-900",children:"ជាតិ សាសនា ព្រះមហាក្សត្រ"}),e.jsx("div",{className:"w-20 h-0.5 bg-amber-600 mx-auto mt-0.5"})]})',
  'e.jsxs("div",{className:"text-center space-y-0.5 pb-1.5 border-b border-amber-500/80",children:[e.jsx("h3",{className:"font-moul text-sm text-[#0a1b4d]",children:"ព្រះរាជាណាចក្រកម្ពុជា"}),e.jsx("h4",{className:"font-moul text-xs text-[#1e3a8a]",children:"ជាតិ សាសនា ព្រះមហាក្សត្រ"}),e.jsx("div",{className:"text-[10px] font-bold text-amber-700 tracking-wider",children:"— ༺ ៚ ༻ —"})]}),e.jsxs("div",{className:"text-left text-[10.5px] font-bold space-y-0.5",children:[e.jsxs("p",{className:"text-teal-800",children:[r.provinceName?`មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត${r.provinceName}`:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត"]}),e.jsxs("p",{className:"text-[#1e3a8a]",children:[r.districtName?`ការិយាល័យអប់រំ យុវជន និងកីឡា ${r.districtName}`:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ"]}),e.jsx("p",{className:"font-moul text-[#0a1b4d]",children:r.schoolName})]})',
  p
);

p = replaceExact(
  'C_ minutes sig',
  'e.jsxs("div",{className:"flex justify-between items-end text-xs text-center font-bold",children:[e.jsxs("div",{className:"space-y-6",children:[e.jsxs("p",{className:"font-moul text-[10.5px]",children:["បានឃើញ និងឯកភាព",e.jsx("br",{}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]}),e.jsxs("div",{className:"space-y-6",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px]",children:r.mandateDateKhmer}),e.jsx("p",{className:"text-[9.5px]",children:r.mandateDateSolar}),e.jsx("p",{className:"font-moul text-[10.5px] mt-0.5",children:"គ្រូបន្ទុកថ្នាក់ / អ្នកធ្វើកំណត់ហេតុ"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.teacherName||r.recorderName})]})]})',
  cSigTwoCols('គ្រូបន្ទុកថ្នាក់ / អ្នកធ្វើកំណត់ហេតុ'),
  p
);

// annual & quarterly 3-col sigs
const oldThreeCol = 'e.jsxs("div",{className:"flex justify-between items-end text-xs text-center font-bold",children:[e.jsxs("div",{className:"space-y-6",children:[e.jsxs("p",{className:"font-moul text-[10.5px]",children:["បានឃើញ និងឯកភាព",e.jsx("br",{}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]}),e.jsxs("div",{className:"space-y-6",children:[e.jsx("p",{className:"font-moul text-[10.5px]",children:"ប្រធាន គ. គ. ថ."}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:(a==null?void 0:a.name)||"ប្រធានគណៈកម្មការ"})]}),e.jsxs("div",{className:"space-y-6",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px]",children:r.mandateDateSolar}),e.jsx("p",{className:"font-moul text-[10.5px] mt-0.5",children:"គ្រូបន្ទុកថ្នាក់"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.teacherName})]})]})';
p = replaceExact('C_ annual sig', oldThreeCol, cSigThreeCols(), p);
p = replaceExact('C_ quarterly sig', oldThreeCol, cSigThreeCols(), p);

// monthly sig
p = replaceExact(
  'C_ monthly sig',
  'e.jsxs("div",{className:"flex justify-between items-end text-xs text-center font-bold",children:[e.jsxs("div",{className:"space-y-7",children:[e.jsxs("p",{className:"font-moul text-[10.5px]",children:["បានឃើញ និងឯកភាព",e.jsx("br",{}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]}),e.jsxs("div",{className:"space-y-7",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px]",children:r.mandateDateSolar}),e.jsx("p",{className:"font-moul text-[10.5px] mt-0.5",children:"គ្រូបន្ទុកថ្នាក់"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.teacherName})]})]})',
  cSigTwoCols('គ្រូបន្ទុកថ្នាក់'),
  p
);

// 11. Update buildCommitteePdfHtml khHeader & sigBlock
replaceBetween(
  'buildCommitteePdfHtml khHeader + sigBlock',
  '  const khHeader=`',
  '  const want=k=>scope==="all"||scope===k;',
  [
    '  const khHeader=`',
    '<div style="text-align:center;margin-bottom:8px;padding-bottom:6px;border-bottom:2px solid #d97706;">',
    '<div style="font-family:\'Moul\',serif;font-size:11.5pt;color:#0a1b4d;letter-spacing:0.6px;">ព្រះរាជាណាចក្រកម្ពុជា</div>',
    '<div style="font-family:\'Moul\',serif;font-size:10pt;color:#1e3a8a;margin-top:2px;">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>',
    '<div style="font-size:8.5pt;letter-spacing:2.5px;font-weight:bold;color:#b45309;margin-top:2px;">— ༺ ៚ ༻ —</div>',
    '</div>',
    '<div style="text-align:left;margin-bottom:10px;line-height:1.5;">',
    '<div style="font-size:8.8pt;font-weight:700;color:#0f766e;">${B.provinceName?`មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត${escC(B.provinceName)}`:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត"}</div>',
    '<div style="font-family:\'Moul\',serif;font-size:9pt;color:#1e3a8a;margin-top:1px;">${B.districtName?`ការិយាល័យអប់រំ យុវជន និងកីឡា ${escC(B.districtName)}`:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ"}</div>',
    '<div style="font-family:\'Moul\',serif;font-size:9.3pt;color:#0a1b4d;margin-top:1px;">${escC(B.schoolName||"ឈ្មោះសាលាបឋមសិក្សា")}</div>',
    '</div>`;\n',
    '  const sigBlock=`',
    '<div style="margin-top:14px;page-break-inside:avoid;">',
    '<div style="display:flex;justify-content:flex-end;margin-bottom:8px;">',
    '<div style="text-align:center;min-width:250px;">',
    '<div style="color:#0f766e;font-weight:600;font-size:8.5pt;">${escC(B.mandateDateKhmer||kf(new Date,{format:"chhankatei_only"}))}</div>',
    '<div style="font-family:\'Moul\',serif;font-size:9pt;color:#0a1b4d;margin-top:2px;">គ្រូបន្ទុក${escC(B.gradeName||"ថ្នាក់")}</div>',
    '<div style="height:30px;"></div>',
    '<div style="font-weight:800;font-size:9.5pt;color:#0f172a;">${escC(B.teacherName||"")}</div>',
    '</div></div>',
    '<div style="display:flex;justify-content:flex-start;margin-top:6px;padding-left:10px;">',
    '<div style="text-align:center;min-width:220px;">',
    '<div style="font-weight:700;font-size:9pt;color:#b45309;">បានឃើញ និងឯកភាព</div>',
    '<div style="font-family:\'Moul\',serif;font-size:9pt;color:#0a1b4d;margin-top:2px;">នាយកសាលា</div>',
    '<div style="border:1.5px dashed #d97706;background:#fffbeb;border-radius:6px;padding:4px;width:104px;margin:4px auto;color:#b45309;font-weight:700;font-size:7.5pt;">ទីតាំងប្រោះត្រា</div>',
    '<div style="font-weight:800;font-size:9.5pt;color:#0f172a;">${escC(B.principalName||"")}</div>',
    '</div></div>',
    '</div>`;\n'
  ].join(''),
  p
);

// TypeScript AST check before saving
const sf = ts.createSourceFile('index.js', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const diags = sf.parseDiagnostics || [];
if (diags.length > 0) {
  console.error('TS Parse diagnostics found:', diags.slice(0, 5).map(d => ({ pos: d.start, msg: d.messageText })));
  process.exit(1);
}
console.log('[OK] Zero TypeScript/JS parse errors!');

fs.writeFileSync(filePath, src, 'utf8');
console.log('[DONE] Wrote patched bundle (' + src.length + ' bytes)');
