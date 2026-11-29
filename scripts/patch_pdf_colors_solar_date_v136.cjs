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

// 1. Oi zz default locationAndDate -> combined_multiline (Lunar + Solar on 2 lines)
let p = replaceExact(
  'Oi zz locationAndDate combined_multiline',
  'locationAndDate:kf(new Date,{format:"chhankatei_only"})',
  'locationAndDate:kf(new Date,{format:"combined_multiline"})',
  5260000
);

// 2. Oi O state init: upgrade stale lunar-only cached locationAndDate to Lunar + Solar
p = replaceExact(
  'Oi O state init upgrade locationAndDate to Lunar + Solar',
  'if(_e&&_e.locationAndDate&&_e.locationAndDate.includes("សៀមបូក")&&_e.locationAndDate.includes("ត្រូវនឹងថ្ងៃ")){_e.locationAndDate=kf(new Date,{format:"chhankatei_only"})}',
  'if(_e&&_e.locationAndDate&&(!_e.locationAndDate.includes("ថ្ងៃទី")||(_e.locationAndDate.includes("សៀមបូក")&&_e.locationAndDate.includes("ត្រូវនឹងថ្ងៃ")))){_e.locationAndDate=kf(new Date,{format:"combined_multiline"})}',
  p
);

// 3. Oi Gt helper: default location="" so combined preset produces clean Lunar + Solar without hardcoded district
p = replaceExact(
  'Oi Gt default clean combined_multiline',
  'Gt=(ne="combined",_e="កំពង់ឆ្នាំង")=>{',
  'Gt=(ne="combined",_e="")=>{',
  p
);

// 4. Oi rt() default moeys_blue richer royal navy palette
replaceExact(
  'Oi rt() moeys_blue palette polish',
  'case"moeys_blue":default:ne="#1e3a8a",_e="#1d4ed8",ut="#2563eb",wr="#eff6ff",Rt="#ffffff",Tr="#f8fafc",Lr="#fef3c7";break',
  'case"moeys_blue":default:ne="#0a1b4d",_e="#1d4ed8",ut="#2563eb",wr="#eff6ff",Rt="#ffffff",Tr="#f8fafc",Lr="#fffbeb";break',
  p
);

// 5. Beautify .stamp-box CSS
p = replaceExact(
  'Oi stamp-box ornate amber gradient CSS',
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
  [
    '          .stamp-box {',
    '            border: 1.5px dashed #d97706;',
    '            background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);',
    '            box-shadow: inset 0 0 0 1px rgba(217, 119, 6, 0.16);',
    '            border-radius: 8px;',
    '            padding: 10px;',
    '            width: 128px;',
    '            margin: 8px auto;',
    '            color: #92400e;',
    '            font-weight: 700;',
    '            font-size: 0.8em;',
    '          }'
  ].join('\n'),
  p
);

// 6. Upgrade Oi Ut() Top Bar + Kingdom Header + 3-line Left Admin Stack + Document Title Banner
p = replaceExact(
  'Oi Ut top ribbon gradient',
  '${s!=="committee_booklet"&&V.showHeaderTopBar!==!1?`<div style="height: 4px; background: linear-gradient(90deg, ${_e}, ${ut}, ${_e}); border-radius: 2px; margin-bottom: ${isOnePageDoc?"4px":"10px"};"></div>`:""}',
  '${s!=="committee_booklet"&&V.showHeaderTopBar!==!1?`<div style="height: 5px; background: ${V.colorTheme==="bw"?"#000000":`linear-gradient(90deg, #0a1b4d 0%, ${_e} 28%, #d97706 50%, #059669 72%, #0a1b4d 100%)`}; border-radius: 4px; margin-bottom: ${isOnePageDoc?"4px":"10px"};"></div>`:""}',
  p
);

const richUtHeader = [
  '${s==="committee_booklet"?"":(()=>{const isBw=V.colorTheme==="bw",kNavy=isBw?"#000000":"#0a1b4d",kBlue=isBw?"#111827":"#1e40af",kTeal=isBw?"#111827":"#047857",kGold=isBw?"#374151":"#b45309",kDivider=isBw?"#000000":"#d97706",kTopBg=isBw?"transparent":"linear-gradient(180deg, #fffbeb 0%, rgba(254,249,195,0.28) 55%, #ffffff 100%)",kCardBg=isBw?"#f8fafc":"linear-gradient(135deg, #eff6ff 0%, #fffbeb 100%)",kCardBd=isBw?"#cbd5e1":"#bfdbfe";return`',
  '          ${V.showKingdomHeader?`',
  '            <div style="text-align: center; background: ${kTopBg}; border-radius: 8px 8px 0 0; margin-bottom: ${isOnePageDoc?"4px":"10px"}; padding: ${isOnePageDoc?"3px 6px 4px":"6px 10px 8px"}; border-bottom: 2px solid ${kDivider}; ${Re("kingdom_header")}">',
  '              <div class="moul-title" style="font-size: 1.15em; color: ${kNavy}; letter-spacing: 0.8px;">${O.kingdomTitle||"ព្រះរាជាណាចក្រកម្ពុជា"}</div>',
  '              <div class="moul-title" style="font-size: 0.96em; color: ${kBlue}; margin-top: 2px;">${O.kingdomMotto||"ជាតិ សាសនា ព្រះមហាក្សត្រ"}</div>',
  '              <div style="font-size: 0.86em; letter-spacing: 3px; margin-top: 2px; font-weight: bold; color: ${kGold};">${O.headerEmblemText||"— ༺ ៚ ༻ —"}</div>',
  '            </div>',
  '          `:""}',
  '          <table style="width: 100%; margin-bottom: ${isOnePageDoc?"4px":"12px"}; border-collapse: collapse;">',
  '            <tr>',
  '              <td style="width: 62%; text-align: left; vertical-align: top; border-left: 3.5px solid ${kDivider}; padding-left: 9px; ${Re("school_info")}">',
  '                <div style="font-size: 0.9em; font-weight: 700; color: ${kTeal};">${O.officeInfo}</div>',
  '                <div class="moul-title" style="font-size: 0.94em; margin-top: 2px; color: ${kBlue};">${O.departmentInfo}</div>',
  '                <div class="moul-title" style="font-size: 0.96em; margin-top: 2px; color: ${kNavy};">${O.schoolName}</div>',
  '              </td>',
  '              <td style="width: 38%; text-align: right; vertical-align: top; ${Re("teacher_info")}">',
  '                <div style="display: inline-block; text-align: right; background: ${kCardBg}; border: 1px solid ${kCardBd}; border-radius: 8px; padding: ${isOnePageDoc?"3px 8px":"6px 10px"}; font-size: 0.84em; color: #475569;">',
  '                  <div style="font-weight: 800; color: ${kNavy}; font-size: 0.95em;">${O.teacherName?`គ្រូបង្រៀន៖ ${O.teacherName}`:""}</div>',
  '                  <div style="margin-top: 2px;">កម្រិតថ្នាក់៖ <strong style="color: ${kBlue};">${O.gradeLevel}</strong></div>',
  '                  <div style="margin-top: 2px;">ឆ្នាំសិក្សា៖ <strong style="color: ${kTeal};">${O.academicYear}</strong></div>',
  '                </div>',
  '              </td>',
  '            </tr>',
  '          </table>',
  '        `})()}'
].join('');

p = replaceBetween(
  'Oi Ut rich Kingdom + 3-line left + class pill card',
  '${s==="committee_booklet"?"":(()=>{const isBw=V.colorTheme==="bw"',
  '\n\n        <!-- DOCUMENT TITLE & SUBTITLE SECTION -->',
  richUtHeader,
  p
);

// 7. Upgrade Oi Ut Document Title Banner
p = replaceBetween(
  'Oi Ut gradient Document Title Banner',
  '        <!-- DOCUMENT TITLE & SUBTITLE SECTION -->',
  '        <!-- MAIN BODY CONTENT -->',
  [
    '        <!-- DOCUMENT TITLE & SUBTITLE SECTION -->',
    '        ${s!=="committee_booklet"&&(O.docTitle||O.docSubtitle)?(()=>{const isBw=V.colorTheme==="bw",tBg=isBw?"#f8fafc":"linear-gradient(90deg, #eff6ff 0%, #fffbeb 50%, #ecfdf5 100%)",tTop=isBw?"#000000":"#d97706",tBot=isBw?"#000000":_e;return`',
    '        <div style="text-align: center; background: ${tBg}; border-radius: 8px; margin: ${isOnePageDoc?"3px 0 5px 0":"10px 0 14px 0"}; border-top: 2px solid ${tTop}; border-bottom: 2px solid ${tBot}; padding: ${isOnePageDoc?"4px 8px":"8px 12px"}; ${Re("doc_title")}">',
    '          ${O.docTitle?`<h1 class="moul-title" style="font-size: 1.25em; margin: 0 0 3px 0; color: ${isBw?"#000000":"#0a1b4d"};">${O.docTitle}</h1>`:""}',
    '          ${O.docSubtitle?`<div style="font-size: 0.89em; font-weight: bold; color: ${isBw?"#334155":"#0f766e"}; margin-top: 2px; ${Re("doc_subtitle")}">${O.docSubtitle}</div>`:""}',
    '          ${!O.docSubtitle&&!d&&(O.teacherName||O.gradeLevel||O.academicYear)?`<div style="font-size: 0.85em; color: #475569; margin-top: 4px;">${O.teacherName?`គ្រូបង្រៀន៖ <strong style="color:#0a1b4d;">${O.teacherName}</strong> | `:""}កម្រិត៖ <strong>${O.gradeLevel}</strong> | ឆ្នាំសិក្សា៖ <strong>${O.academicYear}</strong></div>`:""}',
    '        </div>',
    '        `})():""}\n'
  ].join('\n'),
  p
);

// 8. Upgrade Oi Ut Signatures (Lunar + Solar colored nicely on Teacher ONLY; gold badge on Principal with NO date)
p = replaceBetween(
  'Oi Ut Signatures rich colors + Lunar/Solar Teacher date',
  '${s!=="committee_booklet"&&V.showSignatures?',
  '\n\n        ${O.footerNote?`',
  [
    '${s!=="committee_booklet"&&V.showSignatures?(()=>{const isBw=V.colorTheme==="bw",kNavy=isBw?"#000000":"#0a1b4d",kBlue=isBw?"#111827":"#1d4ed8",kGold=isBw?"#374151":"#92400e",kGoldBg=isBw?"#f1f5f9":"#fef3c7",kTeal=isBw?"#111827":"#047857",lParts=String(O.leftSignatureTitle||"បានឃើញ និងឯកភាព\\nនាយកសាលា").split(/\\r?\\n/).filter(Boolean),lHead=lParts.length>1?lParts[0]:"បានឃើញ និងឯកភាព",lRole=lParts.length>1?lParts.slice(1).join(" "):lParts[0].replace(/^បានឃើញ\\s*និង(?:ឯកភាព|ពិនិត្យត្រឹមត្រូវ)\\s*/,"")||"នាយកសាលា",rawDate=String(O.locationAndDate||"").trim(),dLines=rawDate?rawDate.split(/\\r?\\n/).filter(Boolean):[],lunarLine=dLines[0]||"",solarLine=dLines.slice(1).join(" ");return`',
    '          <div style="margin-top: ${isOnePageDoc?"8px":"20px"}; padding-top: ${isOnePageDoc?"4px":"10px"}; border-top: 1.5px solid ${isBw?"#cbd5e1":"#fde68a"}; page-break-inside: avoid;">',
    '            <div style="display: flex; justify-content: flex-end; margin-bottom: ${isOnePageDoc?"4px":"10px"};">',
    '              <div style="text-align: center; min-width: 270px; ${Re("right_signature")}">',
    '                <div style="margin-bottom: ${isOnePageDoc?"2px":"4px"}; line-height: 1.45; ${Re("location_date")}">',
    '                  ${lunarLine?`<div style="font-size: 0.87em; font-weight: 700; color: ${kTeal};">${lunarLine}</div>`:""}',
    '                  ${solarLine?`<div style="font-size: 0.86em; font-weight: 600; color: ${kBlue};">${solarLine}</div>`:""}',
    '                </div>',
    '                <div class="moul-title" style="font-size: 0.95em; color: ${kNavy};">${O.rightSignatureTitle}</div>',
    '                <div style="height: ${isOnePageDoc?"22px":"42px"};"></div>',
    '                <div style="display: inline-block; min-width: 140px; border-top: 1px dotted #94a3b8; padding-top: 3px; font-weight: 800; font-size: 0.95em; color: ${kNavy};">${O.rightSignatureName}</div>',
    '              </div>',
    '            </div>',
    '            <div style="display: flex; justify-content: flex-start; margin-top: ${isOnePageDoc?"2px":"6px"}; padding-left: 14px;">',
    '              <div style="text-align: center; min-width: 235px; ${Re("left_signature")}">',
    '                <div style="display: inline-block; background: ${kGoldBg}; border: 1px solid ${isBw?"#cbd5e1":"#fcd34d"}; border-radius: 6px; padding: 1px 10px; font-weight: 800; font-size: 0.88em; color: ${kGold};">${lHead}</div>',
    '                <div class="moul-title" style="font-size: 0.95em; color: ${kNavy}; margin-top: 3px;">${lRole}</div>',
    '                ${V.showStampBox?(isOnePageDoc?`<div class="stamp-box" style="padding: 5px; margin: 4px auto;">ទីតាំងប្រោះត្រា</div>`:`<div class="stamp-box" style="margin: 6px auto;">ទីតាំងប្រោះត្រា</div>`):`<div style="height: ${isOnePageDoc?"22px":"42px"};"></div>`}',
    '                <div style="display: inline-block; min-width: 140px; border-top: 1px dotted #94a3b8; padding-top: 3px; font-weight: 800; font-size: 0.95em; color: ${kNavy};">${O.leftSignatureName||"..........................................."}</div>',
    '              </div>',
    '            </div>',
    '          </div>',
    '        `})():""}'
  ].join(''),
  p
);

// 9. Upgrade Oi Live Visual Preview (Kingdom backdrop, 3-line left border, class pill card, doc_title gradient card, Lunar+Solar Teacher date, gold Principal badge)
p = replaceBetween(
  'Oi Live Visual centered_top rich colors',
  'V.showKingdomHeader&&e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("kingdom_header")}',
  ',e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("teacher_info")}',
  [
    'V.showKingdomHeader&&e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("kingdom_header")},style:he("kingdom_header"),className:`relative group rounded-t-xl p-2.5 mb-3 border-b-2 border-amber-500 bg-gradient-to-b from-amber-50/80 via-amber-50/30 to-white transition cursor-pointer ${Y==="kingdom_header"?"ring-2 ring-purple-400/50 bg-purple-50/30":"hover:from-amber-100/60"}`,children:[e.jsxs("div",{className:`absolute -top-3 left-3 z-30 flex items-center gap-1 bg-purple-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md transition ${Y==="kingdom_header"?"opacity-100 scale-100":"opacity-0 group-hover:opacity-100 scale-95"}`,children:[e.jsx("span",{children:"👑 ក្បាលសំបុត្រជាតិ"}),e.jsxs("div",{className:"flex items-center gap-0.5 ml-1 pl-1 border-l border-purple-400",children:[e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("kingdom_header","left")},className:"hover:text-amber-300",children:"◀"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("kingdom_header","right")},className:"hover:text-amber-300",children:"▶"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("kingdom_header","up")},className:"hover:text-amber-300",children:"▲"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("kingdom_header","down")},className:"hover:text-amber-300",children:"▼"})]})]}),e.jsx("input",{type:"text",value:O.kingdomTitle,onChange:ne=>pe("kingdomTitle",ne.target.value),className:"text-center font-bold text-base text-[#0a1b4d] tracking-wider w-full bg-transparent hover:bg-purple-50 focus:bg-purple-50 focus:ring-1 focus:ring-purple-400 rounded transition outline-none p-1",style:{fontFamily:Xt(V.headingFontFamily)}}),e.jsx("input",{type:"text",value:O.kingdomMotto,onChange:ne=>pe("kingdomMotto",ne.target.value),className:"text-center font-bold text-xs text-blue-800 tracking-wide w-full bg-transparent hover:bg-purple-50 focus:bg-purple-50 focus:ring-1 focus:ring-purple-400 rounded transition outline-none p-0.5 mt-0.5",style:{fontFamily:Xt(V.headingFontFamily)}}),e.jsx("div",{className:"text-center text-amber-700 text-xs font-bold my-1 tracking-widest",children:O.headerEmblemText||"— ༺ ៚ ༻ —"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-4 mb-4 items-start",children:[e.jsxs("div",{onClick:ne=>{ne.stopPropagation(),U("school_info")},style:he("school_info"),className:`relative group rounded-r-xl p-1.5 pl-3 border-l-4 border-amber-500 bg-gradient-to-r from-amber-50/40 to-transparent transition cursor-pointer ${Y==="school_info"?"ring-2 ring-purple-400/50 bg-purple-50/30":"hover:bg-amber-50/40"}`,children:[e.jsxs("div",{className:`absolute -top-3 left-2 z-30 flex items-center gap-1 bg-purple-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md transition ${Y==="school_info"?"opacity-100 scale-100":"opacity-0 group-hover:opacity-100 scale-95"}`,children:[e.jsx("span",{children:"🏢 សាលារៀន"}),e.jsxs("div",{className:"flex items-center gap-0.5 ml-1 pl-1 border-l border-purple-400",children:[e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("school_info","left")},className:"hover:text-amber-300",children:"◀"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("school_info","right")},className:"hover:text-amber-300",children:"▶"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("school_info","up")},className:"hover:text-amber-300",children:"▲"}),e.jsx("button",{type:"button",onClick:ne=>{ne.stopPropagation(),Ze("school_info","down")},className:"hover:text-amber-300",children:"▼"})]})]}),e.jsx("input",{type:"text",value:O.officeInfo,onChange:ne=>pe("officeInfo",ne.target.value),className:"w-full font-bold text-xs text-emerald-700 bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none px-1.5 py-0.5 border border-transparent hover:border-purple-200"}),e.jsx("input",{type:"text",value:O.departmentInfo,onChange:ne=>pe("departmentInfo",ne.target.value),className:"w-full font-bold text-xs text-blue-800 bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none px-1.5 py-0.5 border border-transparent hover:border-purple-200"}),e.jsx("input",{type:"text",value:O.schoolName,onChange:ne=>pe("schoolName",ne.target.value),className:"w-full font-extrabold text-sm text-[#0a1b4d] bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none px-1.5 py-0.5 border border-transparent hover:border-purple-200"})]})'
  ].join(''),
  p
);

// Also color the Live Visual doc_title card + Teacher Lunar/Solar signature + Principal gold stamp
p = replaceExact(
  'Oi Live Visual doc_title gradient card',
  'className:`relative group rounded-xl p-2 my-4 border transition cursor-pointer ${Y==="doc_title"?"border-purple-500 bg-purple-50/30 ring-2 ring-purple-400/50":"border-y-slate-200 hover:border-purple-200 hover:bg-purple-50/10"}`',
  'className:`relative group rounded-xl p-2.5 my-4 border-y-2 border-amber-500 bg-gradient-to-r from-blue-50/80 via-amber-50/70 to-emerald-50/80 transition cursor-pointer ${Y==="doc_title"?"ring-2 ring-purple-400/50":"hover:border-blue-600"}`',
  p
);

p = replaceExact(
  'Oi Live Visual docTitle royal navy + docSubtitle teal',
  'O.docTitle&&e.jsx("input",{type:"text",value:O.docTitle,onChange:ne=>pe("docTitle",ne.target.value),className:"text-center font-extrabold text-lg sm:text-xl text-blue-900 w-full bg-transparent hover:bg-purple-50 focus:bg-purple-50 focus:ring-1 focus:ring-purple-400 rounded outline-none p-1",style:{fontFamily:Xt(V.headingFontFamily)}}),O.docSubtitle&&e.jsx("input",{type:"text",value:O.docSubtitle,onChange:ne=>pe("docSubtitle",ne.target.value),className:"text-center font-bold text-xs text-slate-600 w-full bg-transparent hover:bg-purple-50 focus:bg-purple-50 rounded outline-none p-0.5 mt-1"})',
  'O.docTitle&&e.jsx("input",{type:"text",value:O.docTitle,onChange:ne=>pe("docTitle",ne.target.value),className:"text-center font-extrabold text-lg sm:text-xl text-[#0a1b4d] w-full bg-transparent hover:bg-white/60 focus:bg-white/80 focus:ring-1 focus:ring-purple-400 rounded outline-none p-1",style:{fontFamily:Xt(V.headingFontFamily)}}),O.docSubtitle&&e.jsx("input",{type:"text",value:O.docSubtitle,onChange:ne=>pe("docSubtitle",ne.target.value),className:"text-center font-bold text-xs text-teal-800 w-full bg-transparent hover:bg-white/60 focus:bg-white/80 rounded outline-none p-0.5 mt-1"})',
  p
);

p = replaceExact(
  'Oi Live Visual Signatures Solar+Lunar label & gold stamp card',
  'children:"📅 ចន្ទគតិ (គ្រូ)"',
  'children:"📅 ចន្ទគតិ និង សូរិយគតិ (គ្រូ)"',
  p
);

p = replaceExact(
  'Oi Live Visual Stamp Box gold gradient',
  'border border-dashed border-amber-500 bg-amber-50/60 text-[10px] text-amber-700 p-2 rounded w-28 text-center font-bold',
  'border-2 border-dashed border-amber-500 bg-gradient-to-br from-amber-50 to-amber-100/80 text-[10px] text-amber-900 p-2 rounded-lg w-28 text-center font-bold shadow-2xs',
  p
);

// 10. Timetable default issuedDate (combined_multiline: Lunar + Solar) & Timetable PDF rich colors
replaceExact(
  'Timetable default issuedDate (Lunar + Solar)',
  'issuedDate:kf(new Date,{format:"chhankatei_only"})',
  'issuedDate:kf(new Date,{format:"combined_multiline"})',
  4290000
);

p = replaceBetween(
  'Timetable PDF Header rich ivory-gold Kingdom + left accent bar',
  '    <div style="text-align: center; margin-bottom: 5px; padding-bottom: 4px; border-bottom: 1.5px solid ${t?"#000":"#d97706"};">',
  '    <!-- Title -->',
  [
    '    <div style="height: 4px; background: ${t?"#000":"linear-gradient(90deg, #0a1b4d 0%, #2563eb 30%, #d97706 50%, #059669 75%, #0a1b4d 100%)"}; border-radius: 3px; margin-bottom: 4px;"></div>',
    '    <div style="text-align: center; background: ${t?"#fff":"linear-gradient(180deg, #fffbeb 0%, #ffffff 100%)"}; border-radius: 6px 6px 0 0; margin-bottom: 5px; padding: 3px 6px 4px; border-bottom: 2px solid ${t?"#000":"#d97706"};">',
    '      <div class="moul" style="font-size: 11.5pt; color: ${t?"#000":"#0a1b4d"}; margin: 0; padding: 0; line-height: 1.15;">${r.countryHeader}</div>',
    '      <div class="moul" style="font-size: 10pt; color: ${t?"#000":"#1e40af"}; margin-top: 1px; line-height: 1.15;">${r.motto}</div>',
    '      <div style="font-size: 8.5pt; color: ${t?"#000":"#b45309"}; font-weight: bold; margin-top: 1px;">— ༺ ៚ ༻ —</div>',
    '    </div>',
    '    <table class="header-table" style="margin-bottom: 4px;">',
    '      <tr>',
    '        <td style="width: 62%; text-align: left; vertical-align: top; border-left: 3.5px solid ${t?"#000":"#d97706"}; padding-left: 8px;">',
    '          <div style="font-size: 9pt; font-weight: bold; color: ${t?"#000":"#047857"};">មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត</div>',
    '          <div style="font-size: 9.5pt; font-weight: bold; color: ${t?"#000":"#1e40af"}; margin-top: 1px;">${r.office}</div>',
    '          <div class="moul" style="font-size: 9.8pt; color: ${t?"#000":"#0a1b4d"}; margin-top: 1px;">${r.schoolName}</div>',
    '        </td>',
    '        <td style="width: 38%; text-align: right; vertical-align: top;">',
    '          <div style="display: inline-block; background: ${t?"#fff":"linear-gradient(135deg, #eff6ff 0%, #fffbeb 100%)"}; border: 1px solid ${t?"#000":"#bfdbfe"}; border-radius: 6px; padding: 4px 10px; font-size: 9.2pt;">ឆ្នាំសិក្សា៖ <strong style="color: ${t?"#000":"#0a1b4d"};">${r.academicYear}</strong></div>',
    '        </td>',
    '      </tr>',
    '    </table>',
    '    '
  ].join('\n'),
  6065000
);

p = replaceBetween(
  'Timetable PDF Signatures rich colors + Lunar & Solar on Teacher ONLY',
  '  <div style="margin-top: 12px; page-break-inside: avoid;">',
  '</div>\n\n  <script>',
  [
    '  <div style="margin-top: 12px; page-break-inside: avoid;">',
    '    <div style="display: flex; justify-content: flex-end; margin-bottom: 6px;">',
    '      <div style="text-align: center; min-width: 260px; padding-right: 12px;">',
    '        <div style="font-size: 8.8pt; font-weight: 700; color: ${t?"#000":"#047857"}; white-space: pre-line; line-height: 1.45;">${r.issuedDate}</div>',
    '        <div class="moul" style="font-size: 9.8pt; color: ${t?"#000":"#0a1b4d"}; margin-top: 2px;">${r.teacherTitle}</div>',
    '        <div style="height: 26px;"></div>',
    '        <div style="color: #475569; font-size: 8.5pt;">(ហត្ថលេខា)</div>',
    '      </div>',
    '    </div>',
    '    <div style="display: flex; justify-content: flex-start; padding-left: 16px; margin-top: 4px;">',
    '      <div style="text-align: center; min-width: 220px;">',
    '        <div style="display: inline-block; background: ${t?"#fff":"#fef3c7"}; border: 1px solid ${t?"#000":"#fcd34d"}; border-radius: 6px; padding: 1px 10px; font-weight: bold; font-size: 8.8pt; color: ${t?"#000":"#92400e"};">បានឃើញ និងឯកភាព</div>',
    '        <div class="moul" style="font-size: 9.8pt; color: ${t?"#000":"#0a1b4d"}; margin-top: 2px;">នាយកសាលា</div>',
    '        <div style="height: 26px;"></div>',
    '        <div style="color: #475569; font-size: 8.5pt;">(ហត្ថលេខា និងត្រា)</div>',
    '      </div>',
    '    </div>',
    '  </div>\n'
  ].join('\n'),
  p
);

// 11. Update met C_ booklet UI: add Solar date alongside Lunar on Teacher ONLY + rich colors
p = replaceExact(
  'C_ cover header richer gold-ivory gradient card',
  'e.jsxs("div",{className:"space-y-1 pb-2 border-b-2 border-amber-500/80",children:[e.jsx("h2",{className:"text-xl sm:text-2xl font-black font-moul text-[#0a1b4d]",children:"ព្រះរាជាណាចក្រកម្ពុជា"}),e.jsx("h3",{className:"text-sm sm:text-base font-bold font-moul text-[#1e3a8a] tracking-wide",children:"ជាតិ សាសនា ព្រះមហាក្សត្រ"}),e.jsx("div",{className:"text-xs font-bold text-amber-700 tracking-widest",children:"— ༺ ៚ ༻ —"})]}),e.jsxs("div",{className:"w-full text-left space-y-1 py-3 px-2"',
  'e.jsxs("div",{className:"space-y-1 p-2.5 rounded-t-xl bg-gradient-to-b from-amber-50/90 to-white border-b-2 border-amber-500",children:[e.jsx("h2",{className:"text-xl sm:text-2xl font-black font-moul text-[#0a1b4d]",children:"ព្រះរាជាណាចក្រកម្ពុជា"}),e.jsx("h3",{className:"text-sm sm:text-base font-bold font-moul text-blue-800 tracking-wide",children:"ជាតិ សាសនា ព្រះមហាក្សត្រ"}),e.jsx("div",{className:"text-xs font-bold text-amber-700 tracking-widest",children:"— ༺ ៚ ༻ —"})]}),e.jsxs("div",{className:"w-full text-left space-y-1 py-2.5 pl-3 border-l-4 border-amber-500 bg-gradient-to-r from-amber-50/40 to-transparent rounded-r-lg"',
  8578000
);

p = replaceExact(
  'C_ cover footer Lunar + Solar',
  'e.jsxs("p",{className:"text-teal-800 font-semibold",children:[r.mandateDateKhmer||r.mandateDateSolar]})',
  'e.jsxs(e.Fragment,{children:[e.jsx("p",{className:"text-emerald-700 font-bold",children:r.mandateDateKhmer}),e.jsx("p",{className:"text-blue-700 font-semibold",children:r.mandateDateSolar})]})',
  p
);

function cSigTwoColsSolar(teacherRole) {
  return [
    'e.jsxs("div",{className:"space-y-3 text-xs text-center font-bold",children:[',
    'e.jsx("div",{className:"flex justify-end",children:e.jsxs("div",{className:"space-y-6 min-w-[230px]",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px] font-bold text-emerald-700",children:r.mandateDateKhmer}),e.jsx("p",{className:"text-[9.5px] font-semibold text-blue-700",children:r.mandateDateSolar}),e.jsx("p",{className:"font-moul text-[10.5px] text-[#0a1b4d] mt-0.5",children:"' + teacherRole + '"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:' + (teacherRole.includes('អ្នកធ្វើកំណត់ហេតុ') ? 'r.teacherName||r.recorderName' : 'r.teacherName') + '})]})}),',
    'e.jsx("div",{className:"flex justify-start pl-3 pt-2",children:e.jsxs("div",{className:"space-y-6 min-w-[205px]",children:[e.jsxs("p",{className:"font-moul text-[10.5px] text-[#0a1b4d]",children:[e.jsx("span",{className:"inline-block bg-amber-50 border border-amber-300 rounded px-2 py-0.5 text-amber-800 font-sans font-bold text-[10px] mb-1",children:"បានឃើញ និងឯកភាព"}),e.jsx("br",{}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]})})]})'
  ].join('');
}

function cSigThreeColsSolar() {
  return [
    'e.jsxs("div",{className:"space-y-3 text-xs text-center font-bold",children:[',
    'e.jsxs("div",{className:"flex justify-between items-start",children:[',
    'e.jsxs("div",{className:"space-y-6 flex-1",children:[e.jsx("p",{className:"font-moul text-[10.5px] text-blue-800",children:"ប្រធាន គ. គ. ថ."}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:(a==null?void 0:a.name)||"ប្រធានគណៈកម្មការ"})]}),',
    'e.jsxs("div",{className:"space-y-6 flex-1",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px] font-bold text-emerald-700",children:r.mandateDateKhmer}),e.jsx("p",{className:"text-[9.5px] font-semibold text-blue-700",children:r.mandateDateSolar}),e.jsx("p",{className:"font-moul text-[10.5px] text-[#0a1b4d] mt-0.5",children:"គ្រូបន្ទុកថ្នាក់"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.teacherName})]})]}),',
    'e.jsx("div",{className:"flex justify-start pl-3 pt-2",children:e.jsxs("div",{className:"space-y-6 min-w-[205px]",children:[e.jsxs("p",{className:"font-moul text-[10.5px] text-[#0a1b4d]",children:[e.jsx("span",{className:"inline-block bg-amber-50 border border-amber-300 rounded px-2 py-0.5 text-amber-800 font-sans font-bold text-[10px] mb-1",children:"បានឃើញ និងឯកភាព"}),e.jsx("br",{}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]})})]})'
  ].join('');
}

const v135TwoColTeacher = 'e.jsxs("div",{className:"space-y-3 text-xs text-center font-bold",children:[e.jsx("div",{className:"flex justify-end",children:e.jsxs("div",{className:"space-y-6 min-w-[210px]",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px] font-semibold text-teal-800",children:r.mandateDateKhmer}),e.jsx("p",{className:"font-moul text-[10.5px] text-[#0a1b4d] mt-0.5",children:"គ្រូបន្ទុកថ្នាក់"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.teacherName})]})}),e.jsx("div",{className:"flex justify-start pl-3 pt-2",children:e.jsxs("div",{className:"space-y-6 min-w-[200px]",children:[e.jsxs("p",{className:"font-moul text-[10.5px] text-[#0a1b4d]",children:[e.jsx("span",{className:"text-amber-700 font-sans font-bold block text-[10px]",children:"បានឃើញ និងឯកភាព"}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]})})]})';

const v135TwoColRec = 'e.jsxs("div",{className:"space-y-3 text-xs text-center font-bold",children:[e.jsx("div",{className:"flex justify-end",children:e.jsxs("div",{className:"space-y-6 min-w-[210px]",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px] font-semibold text-teal-800",children:r.mandateDateKhmer}),e.jsx("p",{className:"font-moul text-[10.5px] text-[#0a1b4d] mt-0.5",children:"គ្រូបន្ទុកថ្នាក់ / អ្នកធ្វើកំណត់ហេតុ"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.teacherName||r.recorderName})]})}),e.jsx("div",{className:"flex justify-start pl-3 pt-2",children:e.jsxs("div",{className:"space-y-6 min-w-[200px]",children:[e.jsxs("p",{className:"font-moul text-[10.5px] text-[#0a1b4d]",children:[e.jsx("span",{className:"text-amber-700 font-sans font-bold block text-[10px]",children:"បានឃើញ និងឯកភាព"}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]})})]})';

const v135ThreeCol = 'e.jsxs("div",{className:"space-y-3 text-xs text-center font-bold",children:[e.jsxs("div",{className:"flex justify-between items-start",children:[e.jsxs("div",{className:"space-y-6 flex-1",children:[e.jsx("p",{className:"font-moul text-[10.5px] text-[#1e3a8a]",children:"ប្រធាន គ. គ. ថ."}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:(a==null?void 0:a.name)||"ប្រធានគណៈកម្មការ"})]}),e.jsxs("div",{className:"space-y-6 flex-1",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[9.5px] font-semibold text-teal-800",children:r.mandateDateKhmer}),e.jsx("p",{className:"font-moul text-[10.5px] text-[#0a1b4d] mt-0.5",children:"គ្រូបន្ទុកថ្នាក់"})]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.teacherName})]})]}),e.jsx("div",{className:"flex justify-start pl-3 pt-2",children:e.jsxs("div",{className:"space-y-6 min-w-[200px]",children:[e.jsxs("p",{className:"font-moul text-[10.5px] text-[#0a1b4d]",children:[e.jsx("span",{className:"text-amber-700 font-sans font-bold block text-[10px]",children:"បានឃើញ និងឯកភាព"}),"នាយកសាលា"]}),e.jsx("p",{className:"font-moul text-xs text-slate-900",children:r.principalName})]})})]})';

p = replaceExact('C_ chart sig Solar+Lunar', v135TwoColTeacher, cSigTwoColsSolar('គ្រូបន្ទុកថ្នាក់'), p);
p = replaceExact('C_ members sig Solar+Lunar', v135TwoColTeacher, cSigTwoColsSolar('គ្រូបន្ទុកថ្នាក់'), p);
p = replaceExact('C_ mandate sig Solar+Lunar', v135TwoColTeacher, cSigTwoColsSolar('គ្រូបន្ទុកថ្នាក់'), p);
p = replaceExact('C_ minutes sig Solar+Lunar', v135TwoColRec, cSigTwoColsSolar('គ្រូបន្ទុកថ្នាក់ / អ្នកធ្វើកំណត់ហេតុ'), p);
p = replaceExact('C_ annual sig Solar+Lunar', v135ThreeCol, cSigThreeColsSolar(), p);
p = replaceExact('C_ quarterly sig Solar+Lunar', v135ThreeCol, cSigThreeColsSolar(), p);
p = replaceExact('C_ monthly sig Solar+Lunar', v135TwoColTeacher, cSigTwoColsSolar('គ្រូបន្ទុកថ្នាក់'), p);

// 12. Upgrade buildCommitteePdfHtml khHeader & sigBlock (tri-color gradient bar, ivory-gold backdrop, left accent stripe, Lunar + Solar on Teacher ONLY)
replaceBetween(
  'buildCommitteePdfHtml rich khHeader + Lunar/Solar sigBlock',
  '  const khHeader=`',
  '  const want=k=>scope==="all"||scope===k;',
  [
    '  const khHeader=`',
    '<div style="height:4px;background:linear-gradient(90deg,#0a1b4d 0%,#2563eb 28%,#d97706 50%,#059669 72%,#0a1b4d 100%);border-radius:3px;margin-bottom:6px;"></div>',
    '<div style="text-align:center;background:linear-gradient(180deg,#fffbeb 0%,#ffffff 100%);border-radius:6px 6px 0 0;margin-bottom:8px;padding:4px 8px 6px;border-bottom:2px solid #d97706;">',
    '<div style="font-family:\'Moul\',serif;font-size:11.5pt;color:#0a1b4d;letter-spacing:0.6px;">ព្រះរាជាណាចក្រកម្ពុជា</div>',
    '<div style="font-family:\'Moul\',serif;font-size:10pt;color:#1e40af;margin-top:2px;">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>',
    '<div style="font-size:8.5pt;letter-spacing:2.5px;font-weight:bold;color:#b45309;margin-top:2px;">— ༺ ៚ ༻ —</div>',
    '</div>',
    '<div style="text-align:left;margin-bottom:10px;line-height:1.5;border-left:3.5px solid #d97706;padding-left:9px;">',
    '<div style="font-size:8.8pt;font-weight:700;color:#047857;">${B.provinceName?`មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត${escC(B.provinceName)}`:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត"}</div>',
    '<div style="font-family:\'Moul\',serif;font-size:9pt;color:#1e40af;margin-top:1px;">${B.districtName?`ការិយាល័យអប់រំ យុវជន និងកីឡា ${escC(B.districtName)}`:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ"}</div>',
    '<div style="font-family:\'Moul\',serif;font-size:9.3pt;color:#0a1b4d;margin-top:1px;">${escC(B.schoolName||"ឈ្មោះសាលាបឋមសិក្សា")}</div>',
    '</div>`;\n',
    '  const sigBlock=`',
    '<div style="margin-top:14px;padding-top:8px;border-top:1.5px solid #fde68a;page-break-inside:avoid;">',
    '<div style="display:flex;justify-content:flex-end;margin-bottom:8px;">',
    '<div style="text-align:center;min-width:265px;">',
    '<div style="color:#047857;font-weight:700;font-size:8.5pt;">${escC(B.mandateDateKhmer||kf(new Date,{format:"chhankatei_only"}))}</div>',
    '<div style="color:#1d4ed8;font-weight:600;font-size:8.4pt;margin-top:1px;">${escC(B.mandateDateSolar||P0(new Date))}</div>',
    '<div style="font-family:\'Moul\',serif;font-size:9.2pt;color:#0a1b4d;margin-top:3px;">គ្រូបន្ទុក${escC(B.gradeName||"ថ្នាក់")}</div>',
    '<div style="height:28px;"></div>',
    '<div style="display:inline-block;min-width:130px;border-top:1px dotted #94a3b8;padding-top:2px;font-weight:800;font-size:9.5pt;color:#0a1b4d;">${escC(B.teacherName||"")}</div>',
    '</div></div>',
    '<div style="display:flex;justify-content:flex-start;margin-top:6px;padding-left:12px;">',
    '<div style="text-align:center;min-width:225px;">',
    '<div style="display:inline-block;background:#fef3c7;border:1px solid #fcd34d;border-radius:6px;padding:1px 10px;font-weight:800;font-size:8.6pt;color:#92400e;">បានឃើញ និងឯកភាព</div>',
    '<div style="font-family:\'Moul\',serif;font-size:9.2pt;color:#0a1b4d;margin-top:3px;">នាយកសាលា</div>',
    '<div style="border:1.5px dashed #d97706;background:linear-gradient(135deg,#fffbeb 0%,#fef3c7 100%);border-radius:6px;padding:4px;width:106px;margin:4px auto;color:#92400e;font-weight:700;font-size:7.5pt;">ទីតាំងប្រោះត្រា</div>',
    '<div style="display:inline-block;min-width:130px;border-top:1px dotted #94a3b8;padding-top:2px;font-weight:800;font-size:9.5pt;color:#0a1b4d;">${escC(B.principalName||"")}</div>',
    '</div></div>',
    '</div>`;\n'
  ].join(''),
  p
);

// TypeScript AST parse check before writing
const sf = ts.createSourceFile('index.js', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const diags = sf.parseDiagnostics || [];
if (diags.length > 0) {
  console.error('TS Parse diagnostics found:', diags.slice(0, 5).map(d => ({ pos: d.start, msg: d.messageText })));
  process.exit(1);
}
console.log('[OK] Zero TypeScript/JS parse errors!');

fs.writeFileSync(filePath, src, 'utf8');
console.log('[DONE] Wrote v136 bundle (' + src.length + ' bytes)');
