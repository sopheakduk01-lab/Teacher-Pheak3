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
  if (idx === -1) throw new Error('Exact target not found for ' + label + ': ' + target.slice(0, 140));
  src = src.slice(0, idx) + replacement + src.slice(idx + target.length);
  console.log('[OK] ' + label + ' @ ' + idx);
  return idx + replacement.length;
}

// =========================================================================
// PART 1: Upgrade Oi PDF Editor to fully support interactive editing,
//         page selection, live preview, and saving for committee_booklet!
// =========================================================================
let p = src.indexOf('Oi=({isOpen:');
if (p === -1) throw new Error('Oi not found');

p = replaceExact(
  'Oi add committee props',
  'customTableHtml:d,onShowToast:u})=>{',
  'customTableHtml:d,renderCustomHtml:rch,committeeScope:cSc="all",onChangeCommitteeScope:onCSc,onSaveCommitteeData:onSCm,onShowToast:u})=>{',
  p
);

p = replaceExact(
  'Oi default print_preview for committee_booklet + cmScope state',
  ',[X,H]=y.useState(()=>s==="quiz"?"print_preview":"visual_edit"),',
  ',[cmScope,setCmScope]=y.useState(cSc||"all"),[X,H]=y.useState(()=>s==="quiz"||s==="committee_booklet"?"print_preview":"visual_edit"),',
  p
);

p = replaceExact(
  'Oi sync cmScope with cSc prop',
  'y.useEffect(()=>{Z(V.orientation)},[V.orientation]);',
  'y.useEffect(()=>{Z(V.orientation)},[V.orientation]);y.useEffect(()=>{cSc&&setCmScope(cSc)},[cSc]);',
  p
);

p = replaceExact(
  'Oi Wt save syncs committee booklet data + liveCustomHtml memo',
  'Wt=()=>{try{localStorage.setItem(`pdf_custom_header_${s}`,JSON.stringify(O)),localStorage.setItem(`pdf_custom_styles_${s}`,JSON.stringify(V)),u&&u("បានរក្សាទុកការកំណត់ទម្រង់ PDF ជាលំនាំដើមជោគជ័យ!")}catch(ne){console.error(ne)}}',
  'Wt=()=>{try{localStorage.setItem(`pdf_custom_header_${s}`,JSON.stringify(O)),localStorage.setItem(`pdf_custom_styles_${s}`,JSON.stringify(V)),onSCm&&onSCm(O),u&&u("បានរក្សាទុកការកំណត់ទម្រង់ និងព័ត៌មានសៀវភៅ PDF ជោគជ័យ!")}catch(ne){console.error(ne)}},liveCustomHtml=y.useMemo(()=>rch?rch({header:O,styles:V,committeeScope:cmScope}):d,[rch,O,V,cmScope,d])',
  p
);

p = replaceExact(
  'Oi Ut() uses liveCustomHtml',
  ':d?Pt=d:Pt=',
  ':liveCustomHtml?Pt=liveCustomHtml:Pt=',
  p
);

p = replaceExact(
  'Oi Pe waits for fonts and images cleanly before printing',
  'try{_e.document.open();_e.document.write(ne);_e.document.close();setTimeout(()=>{try{_e.__fitOiOnePage&&_e.__fitOiOnePage()}catch{}try{_e.focus();_e.print()}catch{runIframePrint()}},550);u&&u("បានបើកផ្ទាំងបោះពុម្ព និងទាញយកជា PDF រួចរាល់!")}catch{try{_e.close()}catch{}runIframePrint()}',
  'try{_e.document.open();_e.document.write(ne);_e.document.close();let pFired=!1;const fireP=()=>{if(pFired)return;pFired=!0;try{_e.__fitOiOnePage&&_e.__fitOiOnePage()}catch{}try{_e.focus();_e.print()}catch{try{_e.close()}catch{}runIframePrint()}};try{const f=_e.document.fonts;if(f&&f.ready){Promise.race([f.ready,new Promise(r2=>setTimeout(r2,950))]).then(()=>setTimeout(fireP,220))}else{setTimeout(fireP,650)}}catch{setTimeout(fireP,650)}setTimeout(fireP,1350);u&&u("បានបើកផ្ទាំងបោះពុម្ព និងទាញយកជា PDF រួចរាល់!")}catch{try{_e.close()}catch{}runIframePrint()}',
  p
);

// Add SMC Chair & Mandate Number fields + Save to Booklet button inside Oi Tab 1 (header) when s === "committee_booklet"
p = replaceExact(
  'Oi Tab 1 add smcChairName & mandateNumber for committee_booklet',
  'onChange:ne=>pe("docSubtitle",ne.target.value),className:"w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"})]})]}),h==="style"&&',
  'onChange:ne=>pe("docSubtitle",ne.target.value),className:"w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"})]}),s==="committee_booklet"&&e.jsxs("div",{className:"p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-3",children:[e.jsx("div",{className:"font-bold text-amber-900 dark:text-amber-300 text-xs",children:"📜 ព័ត៌មានលិខិតបង្គាប់ការ គ.គ.ស. (ចេញដោយប្រធាន គ.គ.ស.)"}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-2 gap-2.5",children:[e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 dark:text-slate-300 mb-1",children:"ឈ្មោះប្រធាន គ.គ.ស."}),e.jsx("input",{type:"text",value:O.smcChairName||"",onChange:ne=>pe("smcChairName",ne.target.value),placeholder:"បញ្ចូលឈ្មោះប្រធាន គ.គ.ស. ...",className:"w-full p-2 rounded-xl border border-amber-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold text-slate-700 dark:text-slate-300 mb-1",children:"លេខលិខិតបង្គាប់ការ (គ.គ.ស.)"}),e.jsx("input",{type:"text",value:O.mandateNumber||"",onChange:ne=>pe("mandateNumber",ne.target.value),placeholder:"ឧ. ០១/២០២៦",className:"w-full p-2 rounded-xl border border-amber-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"})]})]}),onSCm&&e.jsx("button",{type:"button",onClick:()=>{onSCm(O),u&&u("💾 បានរក្សាទុកព័ត៌មានទៅក្នុងសៀវភៅ គ.គ.ថ. រួចរាល់!")},className:"w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition shadow-sm",children:"💾 រក្សាទុកការកែប្រែនេះចូលសៀវភៅ គ.គ.ថ."})]})]}),h==="style"&&',
  p
);

// Add Page Scope selector inside Tab 4 (content) when s === "committee_booklet"
p = replaceExact(
  'Oi Tab 4 add committee_booklet page selector',
  'children:"ជម្រើសនៃការបង្ហាញព័ត៌មាន និងតារាង (Display & Content Toggles)"})]})}),',
  'children:"ជម្រើសនៃការបង្ហាញព័ត៌មាន និងតារាង (Display & Content Toggles)"})]})}),s==="committee_booklet"&&e.jsxs("div",{className:"p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2",children:[e.jsx("h5",{className:"font-extrabold text-amber-900 dark:text-amber-300 text-xs",children:"📑 ជ្រើសរើសទំព័រសៀវភៅ គ.គ.ថ. សម្រាប់បង្ហាញ & ទាញយក PDF"}),e.jsx("div",{className:"grid grid-cols-2 sm:grid-cols-3 gap-1.5",children:[{id:"all",label:"ទាំងអស់ (៨ ទំព័រ)"},{id:"cover",label:"ទំព័រគម្រប (១/៨)"},{id:"chart",label:"១. រចនាសម្ព័ន្ធ (២/៨)"},{id:"members",label:"២. បំណែងចែកភារកិច្ច (៣/៨)"},{id:"mandate",label:"៣. លិខិតបង្គាប់ការ គ.គ.ស. (៤/៨)"},{id:"minutes",label:"៤. កំណត់ហេតុប្រជុំ (៥/៨)"},{id:"annual",label:"៥. ផែនការឆ្នាំ (៦/៨)"},{id:"quarterly",label:"៦. ផែនការត្រីមាស (៧/៨)"},{id:"monthly",label:"៧. ផែនការខែ (៨/៨)"}].map(pg=>e.jsx("button",{type:"button",onClick:()=>{setCmScope(pg.id),onCSc&&onCSc(pg.id)},className:`px-2.5 py-2 rounded-xl text-[11px] font-bold text-left transition border ${cmScope===pg.id?"bg-amber-600 text-white border-amber-600 shadow-sm":"bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-amber-100"}`,children:pg.label},pg.id))})]}),',
  p
);

// Add quick page scope dropdown inside Preview Header Bar when s === "committee_booklet"
p = replaceExact(
  'Oi preview bar add committee_booklet page selector',
  'e.jsx("span",{children:"📄 មើលគំរូ PDF ពិត"})]})]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 sm:gap-2 text-xs",children:[s==="timetable"&&',
  'e.jsx("span",{children:"📄 មើលគំរូ PDF ពិត"})]})]}),s==="committee_booklet"&&e.jsxs("select",{value:cmScope,onChange:ne=>{const val=ne.target.value;setCmScope(val),onCSc&&onCSc(val)},className:"px-2.5 py-1 rounded-xl border border-amber-400 bg-amber-50 text-amber-950 font-bold text-xs outline-none",children:[{id:"all",label:"📑 ទាំងអស់ (៨ ទំព័រ)"},{id:"cover",label:"ទំព័រគម្រប (១/៨)"},{id:"chart",label:"១. រចនាសម្ព័ន្ធ (២/៨)"},{id:"members",label:"២. បំណែងចែកភារកិច្ច (៣/៨)"},{id:"mandate",label:"៣. លិខិតបង្គាប់ការ គ.គ.ស. (៤/៨)"},{id:"minutes",label:"៤. កំណត់ហេតុប្រជុំ (៥/៨)"},{id:"annual",label:"៥. ផែនការឆ្នាំ (៦/៨)"},{id:"quarterly",label:"៦. ផែនការត្រីមាស (៧/៨)"},{id:"monthly",label:"៧. ផែនការខែ (៨/៨)"}].map(pg=>e.jsx("option",{value:pg.id,children:pg.label},pg.id))})]}),e.jsxs("div",{className:"flex items-center gap-1.5 sm:gap-2 text-xs",children:[s==="timetable"&&',
  p
);

// Use liveCustomHtml in visual_edit preview too
replaceExact(
  'Oi visual_edit uses liveCustomHtml',
  'd&&s!=="timetable"&&s!=="syllabus"&&e.jsxs("div",{className:"my-4 pdf-custom-table-container select-text space-y-3",children:[e.jsx("div",{className:"w-full overflow-x-auto text-xs",dangerouslySetInnerHTML:{__html:d}})',
  'liveCustomHtml&&s!=="timetable"&&s!=="syllabus"&&e.jsxs("div",{className:"my-4 pdf-custom-table-container select-text space-y-3",children:[e.jsx("div",{className:"w-full overflow-x-auto text-xs",dangerouslySetInnerHTML:{__html:liveCustomHtml}})',
  p
);

// =========================================================================
// PART 2: Upgrade buildCommitteePdfHtml & <Oi /> in met so EVERY edit in Oi
//         updates the 8-page booklet live & syncs back to B!
// =========================================================================
const newBuildCommitteePdfHtml = `buildCommitteePdfHtml=(scope="all",ed=null)=>{
  const cd=(ed&&ed.data)||B;
  const hdr=(ed&&ed.header)||{};
  const sty=(ed&&ed.styles)||{};
  const isBw=sty.colorTheme==="bw";
  const cNavy=isBw?"#000000":"#0a1b4d";
  const cBlue=isBw?"#111827":"#1e40af";
  const cTeal=isBw?"#111827":"#047857";
  const cGold=isBw?"#334155":"#b45309";
  const cAmberDark=isBw?"#000000":"#92400e";
  const cAmberBg=isBw?"#f8fafc":"#fffbeb";
  const cAmberBd=isBw?"#94a3b8":"#d97706";
  const cRed=isBw?"#000000":"#b91c1c";
  const cTopBg=isBw?"#ffffff":"linear-gradient(180deg,#fffbeb 0%,#ffffff 100%)";
  const showTopBar=sty.showHeaderTopBar!==!1;
  const showKingdom=sty.showKingdomHeader!==!1;
  const showSigs=sty.showSignatures!==!1;
  const showStamp=sty.showStampBox!==!1;
  const showFoot=sty.showFooterPageNum!==!1;
  const mems=cd.members||[];
  const pres=mems.find(x=>x.roleTitle&&x.roleTitle.includes("ប្រធាន")&&!x.roleTitle.includes("អនុ")&&!x.roleTitle.includes("ថ្នាក់"))||mems[0];
  const vp1=mems.find(x=>(x.roleTitle&&x.roleTitle.includes("អនុប្រធានទី១"))||x.id==="mem_2")||mems[1];
  const vp2=mems.find(x=>(x.roleTitle&&x.roleTitle.includes("អនុប្រធានទី២"))||x.id==="mem_3")||mems[2];
  const tch=mems.find(x=>x.category==="teacher"||x.id==="mem_4")||mems[3];
  const others=mems.filter(x=>x.id!==(pres&&pres.id)&&x.id!==(vp1&&vp1.id)&&x.id!==(vp2&&vp2.id)&&x.id!==(tch&&tch.id));
  const refs=(cd.mandateReferences&&cd.mandateReferences.length)?cd.mandateReferences:["សេចក្តីណែនាំលេខ ៥៤ អយក.សណន ចុះថ្ងៃទី១៧ ខែតុលា ឆ្នាំ២០២៤ របស់ក្រសួងអប់រំ យុវជន និងកីឡា។","ស្មារតីអង្គប្រជុំស្តីពីការបោះឆ្នោតជ្រើសរើសគណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (គ. គ. ថ.)។"];
  const duties=(cd.mandateDuties&&cd.mandateDuties.length)?cd.mandateDuties:[];
  const agendas=(cd.meetingAgendas&&cd.meetingAgendas.length)?cd.meetingAgendas:[];
  const annMonths=w0.map(x=>({k:x.key,l:x.label}));
  const liveNow=new Date;
  let liveKh=dp(liveNow).fullChhankatei;
  let liveSol=P0(liveNow,"អូរឫស្សីកណ្តាល");
  if(hdr._manualDate&&hdr.locationAndDate){
    const dL=String(hdr.locationAndDate).split(/\\r?\\n/).filter(Boolean);
    if(dL.length>=2){liveKh=dL[0];liveSol=dL.slice(1).join(" ");}
    else if(dL.length===1){liveKh=dL[0];liveSol="";}
  }
  const provRaw=hdr.officeInfo||(cd.provinceName?\`មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត\${cd.provinceName}\`:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត");
  const distRaw=hdr.departmentInfo||(cd.districtName?\`ការិយាល័យអប់រំ យុវជន និងកីឡា \${cd.districtName}\`:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ");
  const provLine=escC(provRaw);
  const distLine=escC(distRaw);
  const schoolLine=escC(hdr.schoolName||cd.schoolName||"ឈ្មោះសាលាបឋមសិក្សា");
  const gradeStr=escC(hdr.gradeLevel||cd.gradeName||"");
  const yearStr=escC(hdr.academicYear||cd.academicYear||"");
  const teacherStr=escC(hdr.rightSignatureName||hdr.teacherName||cd.teacherName||"");
  const principalStr=escC(hdr.leftSignatureName||cd.principalName||"");
  const smcChairStr=escC(hdr.smcChairName!==void 0?hdr.smcChairName:(cd.smcChairName||""));
  const mandateNumStr=escC(hdr.mandateNumber!==void 0?hdr.mandateNumber:(cd.mandateNumber||""));
  const rightRoleTitle=escC(hdr.rightSignatureTitle||"គ្រូបន្ទុកថ្នាក់");
  const lParts=String(hdr.leftSignatureTitle||"បានឃើញ និងឯកភាព\\nនាយកសាលា").split(/\\r?\\n/).filter(Boolean);
  const lHead=escC(lParts.length>1?lParts[0]:"បានឃើញ និងឯកភាព");
  const lRole=escC(lParts.length>1?lParts.slice(1).join(" "):lParts[0]);
  const topBarHtml=showTopBar?\`<div style="height:4px;background:\${isBw?"#000000":"linear-gradient(90deg,#0a1b4d 0%,#2563eb 28%,#d97706 50%,#059669 72%,#0a1b4d 100%)"};border-radius:3px;margin-bottom:6px;"></div>\`:"";
  const kingdomBlock=showKingdom?\`<div style="text-align:center;background:\${cTopBg};border-radius:6px 6px 0 0;margin-bottom:8px;padding:4px 8px 6px;border-bottom:2px solid \${cAmberBd};"><div style="font-family:'Moul',serif;font-size:11.5pt;color:\${cNavy};letter-spacing:0.6px;">\${escC(hdr.kingdomTitle||"ព្រះរាជាណាចក្រកម្ពុជា")}</div><div style="font-family:'Moul',serif;font-size:10pt;color:\${cBlue};margin-top:2px;">\${escC(hdr.kingdomMotto||"ជាតិ សាសនា ព្រះមហាក្សត្រ")}</div><div style="font-size:8.5pt;letter-spacing:2.5px;font-weight:bold;color:\${cGold};margin-top:2px;">\${escC(hdr.headerEmblemText||"— ༺ ៚ ༻ —")}</div></div>\`:"";
  const khHeader=\`\${topBarHtml}\${kingdomBlock}<div style="text-align:left;margin-bottom:8px;line-height:1.45;border-left:3.5px solid \${cAmberBd};padding-left:9px;"><div style="font-size:8.6pt;font-weight:700;color:\${cTeal};">\${provLine}</div><div style="font-family:'Moul',serif;font-size:8.8pt;color:\${cBlue};margin-top:1px;">\${distLine}</div><div style="font-family:'Moul',serif;font-size:9.2pt;color:\${cNavy};margin-top:1px;">\${schoolLine}</div></div>\`;
  const secBanner=(partLbl,title)=>\`<div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid \${cAmberBd};padding-bottom:4px;margin-bottom:8px;"><div><div style="font-size:8pt;font-weight:800;color:\${cGold};">\${partLbl}</div><h2 style="font-family:'Moul',serif;font-size:11.5pt;color:\${cNavy};margin:2px 0 0 0;">\${title}</h2></div><div style="text-align:right;font-size:8pt;font-weight:700;color:#475569;"><div>\${schoolLine}</div><div>\${gradeStr} • ឆ្នាំសិក្សា \${yearStr}</div></div></div>\`;
  const mkSig=(teacherTitle,includeChair)=>{
    if(!showSigs)return "";
    const dateHtml=\`\${liveKh?\`<div style="color:\${cTeal};font-weight:700;font-size:8.3pt;">\${escC(liveKh)}</div>\`:""}\${liveSol?\`<div style="color:\${cBlue};font-weight:600;font-size:8.2pt;margin-top:1px;">\${escC(liveSol)}</div>\`:""}\`;
    const topRow=includeChair
      ?\`<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;"><div style="text-align:center;min-width:190px;"><div style="font-family:'Moul',serif;font-size:9pt;color:\${cBlue};margin-top:18px;">ប្រធាន គ. គ. ថ.</div><div style="height:26px;"></div><div style="display:inline-block;min-width:130px;border-top:1px dotted #94a3b8;padding-top:2px;font-weight:800;font-size:9pt;color:\${cNavy};">\${escC((pres&&pres.name)||"ប្រធានគណៈកម្មការ")}</div></div><div style="text-align:center;min-width:255px;">\${dateHtml}<div style="font-family:'Moul',serif;font-size:9pt;color:\${cNavy};margin-top:3px;">\${teacherTitle}</div><div style="height:26px;"></div><div style="display:inline-block;min-width:130px;border-top:1px dotted #94a3b8;padding-top:2px;font-weight:800;font-size:9pt;color:\${cNavy};">\${teacherStr}</div></div></div>\`
      :\`<div style="display:flex;justify-content:flex-end;margin-bottom:6px;"><div style="text-align:center;min-width:255px;">\${dateHtml}<div style="font-family:'Moul',serif;font-size:9pt;color:\${cNavy};margin-top:3px;">\${teacherTitle}</div><div style="height:26px;"></div><div style="display:inline-block;min-width:130px;border-top:1px dotted #94a3b8;padding-top:2px;font-weight:800;font-size:9pt;color:\${cNavy};">\${teacherStr}</div></div></div>\`;
    const stHtml=showStamp?\`<div style="border:1.5px dashed \${cAmberBd};background:\${cAmberBg};border-radius:6px;padding:3px;width:94px;margin:5px auto;color:\${cAmberDark};font-weight:700;font-size:7pt;">ទីតាំងប្រោះត្រា</div>\`:\`<div style="height:24px;"></div>\`;
    return \`<div style="margin-top:10px;padding-top:6px;border-top:1.5px solid \${isBw?"#cbd5e1":"#fde68a"};page-break-inside:avoid;">\${topRow}<div style="display:flex;justify-content:flex-start;margin-top:4px;padding-left:10px;"><div style="text-align:center;min-width:215px;"><div style="display:inline-block;background:\${isBw?"#f1f5f9":"#fef3c7"};border:1px solid \${isBw?"#94a3b8":"#fcd34d"};border-radius:6px;padding:1px 10px;font-weight:800;font-size:8.3pt;color:\${cAmberDark};">\${lHead}</div><div style="font-family:'Moul',serif;font-size:9pt;color:\${cNavy};margin-top:3px;">\${lRole}</div>\${stHtml}<div style="display:inline-block;min-width:130px;border-top:1px dotted #94a3b8;padding-top:2px;font-weight:800;font-size:9pt;color:\${cNavy};">\${principalStr}</div></div></div></div>\`;
  };
  const sigBlock=mkSig(rightRoleTitle,false);
  const sigBlockMinutes=mkSig(\`\${rightRoleTitle} / អ្នកធ្វើកំណត់ហេតុ\`,false);
  const sigBlockTriple=mkSig(rightRoleTitle,true);
  const pageFoot=(lbl)=>showFoot?\`<div style="border-top:1px solid #cbd5e1;padding-top:4px;margin-top:8px;font-size:7.8pt;color:#64748b;display:flex;justify-content:space-between;align-items:center;"><span>ឯកសារផ្លូវការ គ. គ. ថ. • \${schoolLine}</span><span style="font-weight:800;color:#334155;">\${lbl}</span></div>\`:"";
  const want=s=>scope==="all"||scope===s;
  const pages=[];
  if(want("cover")){
    pages.push(\`<div class="committee-pdf-page" style="display:flex;flex-direction:column;justify-content:space-between;min-height:252mm;border:3px double \${cAmberBd};padding:10mm 10mm;background:\${isBw?"#ffffff":"linear-gradient(180deg,#fffdf7 0%,#ffffff 35%,#fffbeb 100%)"};border-radius:6px;"><div>\${topBarHtml}\${kingdomBlock}<div style="text-align:left;padding:6px 10px;border-left:4px solid \${cAmberBd};background:\${cAmberBg};border-radius:0 6px 6px 0;line-height:1.55;"><div style="font-size:9pt;font-weight:700;color:\${cTeal};">\${provLine}</div><div style="font-family:'Moul',serif;font-size:9.2pt;color:\${cBlue};">\${distLine}</div><div style="font-family:'Moul',serif;font-size:10pt;color:\${cNavy};">\${schoolLine}</div></div></div><div style="text-align:center;margin:auto 0;padding:8px 0;"><div style="display:inline-block;border-top:4px solid \${cAmberBd};border-bottom:4px solid \${cAmberBd};padding:14px 28px;background:#ffffff;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,0.04);"><div style="font-size:8.5pt;font-weight:800;color:\${cAmberDark};letter-spacing:1.2px;margin-bottom:4px;">ឯកសាររដ្ឋបាល និងផែនការសកម្មភាព</div><h1 style="font-family:'Moul',serif;font-size:18pt;color:\${cRed};margin:4px 0;">\${escC(hdr.docTitle||"គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន")}</h1><div style="font-family:'Moul',serif;font-size:15pt;color:#0f172a;margin-top:4px;">( គ. គ. ថ. )</div>\${hdr.docSubtitle?\`<div style="font-size:9.5pt;font-weight:700;color:\${cTeal};margin-top:4px;">\${escC(hdr.docSubtitle)}</div>\`:""}</div><div style="margin-top:12px;"><div style="font-family:'Moul',serif;font-size:13pt;color:#1e293b;">\${gradeStr}</div><div style="font-size:10.5pt;font-weight:800;color:#334155;margin-top:2px;">ឆ្នាំសិក្សា \${yearStr}</div></div>\${cd.coverPhotoUrl?\`<div style="margin:12px auto 0;max-width:72mm;border:2px solid \${cAmberBd};border-radius:10px;overflow:hidden;"><img src="\${cd.coverPhotoUrl}" style="width:100%;max-height:42mm;object-fit:cover;display:block;"/></div>\`:""}<div style="margin:14px auto 0;max-width:132mm;background:#f8fafc;border:1px solid \${isBw?"#cbd5e1":"#fde68a"};border-radius:10px;padding:10px 14px;text-align:left;font-size:8.5pt;color:#334155;"><div style="font-family:'Moul',serif;font-size:8.5pt;color:\${cAmberDark};text-align:center;border-bottom:1px solid \${isBw?"#cbd5e1":"#fde68a"};padding-bottom:4px;margin-bottom:6px;">មាតិកាឯកសារ ៧ ផ្នែកផ្លូវការ ៖</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 12px;font-weight:600;"><div>១. រចនាសម្ព័ន្ធ (គំនូសបំព្រួញ)</div><div>២. បំណែងចែកភារកិច្ច & រូបថត</div><div>៣. លិខិតបង្គាប់ការផ្លូវការ</div><div>៤. កំណត់ហេតុប្រជុំបោះឆ្នោត</div><div>៥. ផែនការសកម្មភាពប្រចាំឆ្នាំ</div><div>៦. ផែនការប្រចាំត្រីមាស</div><div style="grid-column:1 / -1;">៧. ផែនការប្រចាំខែ</div></div></div></div><div><div style="border-top:1px solid #cbd5e1;padding-top:8px;display:flex;justify-content:space-between;align-items:flex-end;font-size:8.8pt;font-weight:700;color:#334155;"><div><div>គ្រូបន្ទុកថ្នាក់ ៖ <span style="font-family:'Moul',serif;color:#0f172a;">\${teacherStr}</span></div><div>នាយកសាលា ៖ <span style="font-family:'Moul',serif;color:#0f172a;">\${principalStr}</span></div></div><div style="text-align:right;font-size:8.2pt;">\${liveKh?\`<div style="color:\${cTeal};font-weight:700;">\${escC(liveKh)}</div>\`:""}\${liveSol?\`<div style="color:\${cBlue};font-weight:600;">\${escC(liveSol)}</div>\`:""}<div style="color:\${cAmberDark};font-weight:800;">MoEYS Guidelines No. 54</div></div></div>\${pageFoot("ទំព័រគម្រប (១/៨)")}</div></div>\`);
  }
  if(want("chart")){
    const box=(m,bg,bd,lblColor,lbl)=>\`<div style="border:1.5px solid \${isBw?"#475569":bd};background:\${isBw?"#ffffff":bg};border-radius:8px;padding:6px 8px;text-align:center;"><div style="font-family:'Moul',serif;font-size:8pt;color:\${isBw?"#000000":lblColor};">\${escC(lbl)}</div><div style="font-family:'Moul',serif;font-size:9pt;color:#0f172a;margin-top:2px;">\${escC((m&&m.name)||"មិនទាន់កំណត់")}</div><div style="font-size:7.3pt;color:#64748b;">\${escC((m&&m.representation)||"")}</div><div style="font-size:7.5pt;color:#334155;background:#ffffff;border:1px solid #e2e8f0;border-radius:4px;padding:2px 4px;margin-top:3px;">\${escC((m&&m.dutySummary)||"")}</div></div>\`;
    pages.push(\`<div class="committee-pdf-page">\${khHeader}\${secBanner("ផ្នែកទី ១ • គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (គ. គ. ថ.)","១. រចនាសម្ព័ន្ធ (គំនូសបំព្រួញ)")}<div style="font-size:8.6pt;line-height:1.55;background:\${cAmberBg};padding:7px 10px;border:1px solid \${isBw?"#cbd5e1":"#fde68a"};border-radius:8px;margin-bottom:8px;"><div style="font-family:'Moul',serif;font-size:8.5pt;color:\${cAmberDark};margin-bottom:2px;">សេចក្តីផ្តើម និងនិយមន័យរចនាសម្ព័ន្ធ ៖</div><div>\${escC(cd.introDescription||"")}</div></div><div style="max-width:78mm;margin:0 auto;">\${box(pres,"#fef2f2","#dc2626","#b91c1c",(pres&&pres.roleTitle)||"ប្រធាន គ.គ.ថ.")}</div><div style="width:2px;height:10px;background:\${cAmberBd};margin:0 auto;"></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:8px;">\${box(vp1,"#ffffff","#f87171","#b91c1c",(vp1&&vp1.roleTitle)||"អនុប្រធានទី១")}\${box(tch,"#eff6ff","#2563eb","#1e40af",(tch&&tch.roleTitle)||"គ្រូបន្ទុកថ្នាក់")}\${box(vp2,"#ffffff","#f87171","#b91c1c",(vp2&&vp2.roleTitle)||"អនុប្រធានទី២")}</div><div style="text-align:center;margin:4px 0 6px;"><span style="display:inline-block;font-family:'Moul',serif;font-size:8.5pt;color:#1e293b;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:999px;padding:2px 14px;">សមាជិក គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន</span></div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;">\${others.map((m,ix)=>\`<div style="border:1px solid #cbd5e1;border-radius:6px;padding:5px 7px;background:#f8fafc;font-size:8pt;"><div style="font-family:'Moul',serif;font-size:8.3pt;color:#0f172a;">\${ix+1}. \${escC(m.name)} <span style="color:\${cRed};">(\${escC(m.roleTitle)})</span></div><div style="font-size:7.2pt;color:#64748b;">\${escC(m.representation||"")}</div><div style="font-size:7.4pt;color:#334155;background:#fff;border:1px solid #e2e8f0;border-radius:4px;padding:2px 4px;margin-top:2px;">\${escC(m.dutySummary||"")}</div></div>\`).join("")}</div>\${sigBlock}\${pageFoot("ទំព័រទី ២/៨")}</div>\`);
  }
  if(want("members")){
    const memCards=mems.map((m,i2)=>{
      const ico=m.category==="teacher"?"👨‍🏫":m.category==="student"?"👧":"👤";
      const avatar=m.photoUrl?\`<img src="\${m.photoUrl}" style="width:100%;height:100%;object-fit:cover;display:block;"/>\`:\`<span style="font-size:15pt;">\${ico}</span>\`;
      const votes=(m.votesCount!==void 0&&m.votesCount>0)?\`<span style="display:inline-block;background:\${isBw?"#f1f5f9":"#fef3c7"};color:\${cAmberDark};font-size:6.8pt;font-weight:800;padding:1px 4px;border-radius:4px;margin-top:1px;">🗳️ \${m.votesCount} សំឡេង</span>\`:"";
      const dets=(m.dutyDetails&&m.dutyDetails.length>0)?\`<ul style="margin:2px 0 0 14px;padding:0;font-size:7.1pt;color:#334155;line-height:1.3;">\${m.dutyDetails.slice(0,2).map(t=>\`<li>\${escC(t)}</li>\`).join("")}</ul>\`:"";
      return \`<div style="border:1px solid #cbd5e1;border-radius:8px;padding:6px 7px;background:#ffffff;display:flex;flex-direction:column;justify-content:space-between;page-break-inside:avoid;"><div style="display:flex;align-items:center;gap:6px;"><div style="width:30px;height:36px;border-radius:6px;background:#f1f5f9;border:1px solid #cbd5e1;overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;">\${avatar}</div><div style="min-width:0;"><div style="font-family:'Moul',serif;font-size:7.8pt;color:\${cRed};">\${i2+1}- \${escC(m.roleTitle)}</div><div style="font-family:'Moul',serif;font-size:8.6pt;color:#0f172a;">\${escC(m.name)}</div><div style="font-size:7.2pt;color:#64748b;">\${escC(m.representation||"")}</div>\${votes}</div></div><div style="background:\${cAmberBg};border:1px solid \${isBw?"#cbd5e1":"#fde68a"};border-radius:4px;padding:3px 5px;font-size:7.4pt;color:#1e293b;margin-top:4px;"><strong style="color:\${cAmberDark};">ភារកិច្ច ៖</strong> \${escC(m.dutySummary||"")}</div>\${dets}</div>\`;
    }).join("");
    pages.push(\`<div class="committee-pdf-page">\${khHeader}\${secBanner("ផ្នែកទី ២ • គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (គ. គ. ថ.)","២. បំណែងចែកភារកិច្ច & រូបថតសមាជិក")}<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">\${memCards}</div>\${sigBlock}\${pageFoot("ទំព័រទី ៣/៨")}</div>\`);
  }
  if(want("mandate")){
    const mandateKhHeader=\`\${topBarHtml}\${kingdomBlock}<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;border-bottom:1px solid #e2e8f0;padding-bottom:6px;"><div style="text-align:left;line-height:1.45;border-left:3.5px solid \${cAmberBd};padding-left:9px;"><div style="font-size:8.5pt;font-weight:700;color:\${cTeal};">\${provLine}</div><div style="font-family:'Moul',serif;font-size:8.7pt;color:\${cBlue};margin-top:1px;">\${distLine}</div><div style="font-family:'Moul',serif;font-size:9.1pt;color:\${cNavy};margin-top:1px;">\${schoolLine}</div><div style="font-family:'Moul',serif;font-size:8.6pt;color:\${cAmberDark};margin-top:1px;">គណៈកម្មការគ្រប់គ្រងសាលា (គ.គ.ស.)</div></div><div style="text-align:right;font-size:8.5pt;font-weight:700;color:#334155;">លេខ៖ \${mandateNumStr||"...................."} / គ.គ.ស.</div></div>\`;
    const mStHtml=showStamp?\`<div style="border:1.5px dashed \${cAmberBd};background:\${cAmberBg};border-radius:6px;padding:4px;width:118px;margin:6px auto;color:\${cAmberDark};font-weight:700;font-size:7.5pt;">ទីតាំងប្រោះត្រា គ.គ.ស.</div>\`:\`<div style="height:28px;"></div>\`;
    const mandateSigBlock=showSigs?\`<div style="margin-top:12px;padding-top:8px;border-top:1.5px solid \${isBw?"#cbd5e1":"#fde68a"};page-break-inside:avoid;"><div style="display:flex;justify-content:flex-end;"><div style="text-align:center;min-width:265px;">\${liveKh?\`<div style="color:\${cTeal};font-weight:700;font-size:8.5pt;">\${escC(liveKh)}</div>\`:""}\${liveSol?\`<div style="color:\${cBlue};font-weight:600;font-size:8.4pt;margin-top:1px;">\${escC(liveSol)}</div>\`:""}<div style="font-family:'Moul',serif;font-size:9.2pt;color:\${cNavy};margin-top:3px;">ប្រធានគណៈកម្មការគ្រប់គ្រងសាលា (គ.គ.ស.)</div>\${mStHtml}<div style="display:inline-block;min-width:140px;border-top:1px dotted #94a3b8;padding-top:2px;font-weight:800;font-size:9.5pt;color:\${cNavy};">\${smcChairStr||"..........................................."}</div></div></div></div>\`:"";
    pages.push(\`<div class="committee-pdf-page">\${mandateKhHeader}<h2 style="font-family:'Moul',serif;font-size:12pt;text-align:center;color:\${cNavy};margin:4px 0 2px 0;">៣. លិខិតបង្គាប់ការផ្លូវការ</h2><div style="text-align:center;font-size:9pt;font-weight:700;font-style:italic;color:#334155;margin-bottom:8px;">ស្តីពីការចាត់តាំងគណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន \${gradeStr} ឆ្នាំសិក្សា \${yearStr}</div><div style="font-size:8.4pt;line-height:1.5;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px;margin-bottom:8px;"><div><strong>យោង ៖</strong> \${escC(refs[0]||"")}</div>\${refs.slice(1).map(x=>\`<div style="padding-left:14px;">- \${escC(x)}</div>\`).join("")}</div><div style="font-family:'Moul',serif;font-size:9pt;color:\${cAmberDark};border-bottom:1.5px solid \${cAmberBd};padding-bottom:2px;margin-bottom:5px;">I. សមាសភាពគណៈកម្មការ</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:3px 10px;font-size:8.2pt;margin-bottom:8px;">\${mems.map((m,i2)=>\`<div style="border-bottom:1px solid #e2e8f0;padding:2px 0;">\${i2+1}. <strong style="font-family:'Moul',serif;">\${escC(m.name)}</strong> (\${escC(m.roleTitle)})</div>\`).join("")}</div><div style="font-family:'Moul',serif;font-size:9pt;color:\${cAmberDark};border-bottom:1.5px solid \${cAmberBd};padding-bottom:2px;margin-bottom:5px;">II. តួនាទី និងភារកិច្ច (\${duties.length} ចំណុច)</div><ul style="margin:0 0 8px 18px;padding:0;font-size:8pt;line-height:1.45;">\${duties.map(d2=>\`<li>\${escC(d2)}</li>\`).join("")}</ul><div style="text-align:center;font-size:8.2pt;font-weight:700;font-style:italic;color:#475569;margin-top:4px;">លិខិតបង្គាប់ការនេះមានប្រសិទ្ធភាពចាប់ពីថ្ងៃចុះហត្ថលេខាតទៅ។</div>\${mandateSigBlock}\${pageFoot("ទំព័រទី ៤/៨")}</div>\`);
  }
  if(want("minutes")){
    const attSum=cd.meetingAttendeesSummary||\`១. លោក \${principalStr} នាយកសាលា | ២. លោក \${escC(cd.vicePrincipalName||"")} នាយករង | ៣. លោកគ្រូអ្នកគ្រូ | ៤. សិស្សានុសិស្ស | ៥. អាណាព្យាបាលសិស្សទាំងអស់\`;
    pages.push(\`<div class="committee-pdf-page">\${khHeader}<h2 style="font-family:'Moul',serif;font-size:11.8pt;text-align:center;color:\${cNavy};margin:4px 0 2px 0;">៤. កំណត់ហេតុប្រជុំបោះឆ្នោតជ្រើសរើស គ. គ. ថ.</h2><div style="text-align:center;font-size:8.8pt;font-weight:700;font-style:italic;color:#334155;margin-bottom:7px;">\${schoolLine} • \${gradeStr} ឆ្នាំសិក្សា \${yearStr}</div><div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:7px 9px;font-size:8.3pt;line-height:1.5;margin-bottom:7px;"><div>នៅ<strong>\${escC(cd.meetingDateKhmer||"")}</strong> ត្រូវនឹង<strong>\${escC(cd.meetingDateSolar||"")}</strong> \${escC(cd.meetingTime||"វេលាម៉ោង ៧:៣០ នាទីព្រឹក")} បានដំណើរការប្រជុំនៅ<strong>\${escC(cd.meetingLocation||hdr.schoolName||cd.schoolName)}</strong> ដឹកនាំដោយលោក <strong>\${principalStr}</strong>។</div><div style="font-family:'Moul',serif;font-size:8.3pt;color:\${cAmberDark};margin:5px 0 3px;">➤ របៀបវារៈនៃអង្គប្រជុំ (\${agendas.length} ចំណុច) ៖</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;font-size:7.9pt;">\${agendas.map((a2,i2)=>\`<div><strong>\${i2+1}.</strong> \${escC(a2)}</div>\`).join("")}</div></div><div style="margin-bottom:7px;"><div style="font-family:'Moul',serif;font-size:8.3pt;color:\${cAmberDark};margin-bottom:2px;">➤ សមាសភាពចូលរួម ៖</div><div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:5px 8px;font-size:7.9pt;color:#1e293b;">\${escC(attSum)}</div></div><div style="font-family:'Moul',serif;font-size:8.3pt;color:\${cAmberDark};margin-bottom:3px;">➤ លទ្ធផលបោះឆ្នោតជាសម្ងាត់ និងស្ម័គ្រចិត្ត ៖</div><table style="width:100%;border-collapse:collapse;font-size:8pt;"><thead><tr style="background:#f1f5f9;color:#0f172a;"><th style="border:1px solid #cbd5e1;padding:4px;text-align:center;width:6%;">ល.រ</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;">ឈ្មោះបេក្ខជន</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;">តួនាទីជាប់ឆ្នោត</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;">ការតំណាង</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:center;width:16%;">សំឡេងឆ្នោត</th></tr></thead><tbody>\${mems.map((m,i2)=>\`<tr><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;font-weight:700;">\${i2+1}</td><td style="border:1px solid #cbd5e1;padding:4px;font-family:'Moul',serif;font-weight:700;">\${escC(m.name)}</td><td style="border:1px solid #cbd5e1;padding:4px;color:\${cRed};font-weight:700;">\${escC(m.roleTitle)}</td><td style="border:1px solid #cbd5e1;padding:4px;color:#475569;">\${escC(m.representation||"")}</td><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;font-weight:800;color:\${cAmberDark};background:\${cAmberBg};">\${m.votesCount!==void 0?\`\${m.votesCount} សំឡេង\`:"-"}</td></tr>\`).join("")}</tbody></table>\${sigBlockMinutes}\${pageFoot("ទំព័រទី ៥/៨")}</div>\`);
  }
  if(want("annual")){
    pages.push(\`<div class="committee-pdf-page">\${khHeader}\${secBanner("ផ្នែកទី ៥ • គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (គ. គ. ថ.)","៥. ផែនការសកម្មភាពប្រចាំឆ្នាំ (Annual Action Plan)")}<table style="width:100%;border-collapse:collapse;font-size:7.8pt;"><thead><tr style="background:#f1f5f9;color:#0f172a;"><th style="border:1px solid #cbd5e1;padding:4px;text-align:center;width:5%;">ល.រ</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;">សកម្មភាពការងារប្រចាំឆ្នាំ</th>\${annMonths.map(mm=>\`<th style="border:1px solid #cbd5e1;padding:3px;text-align:center;width:5.5%;">\${mm.l}</th>\`).join("")}</tr></thead><tbody>\${(cd.annualActivities||[]).map((act,i2)=>\`<tr style="background:\${i2%2===0?"#fff":"#f8fafc"};"><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;font-weight:700;">\${i2+1}</td><td style="border:1px solid #cbd5e1;padding:4px;font-weight:600;">\${escC(act.title)}</td>\${annMonths.map(mm=>\`<td style="border:1px solid #cbd5e1;padding:3px;text-align:center;font-weight:900;color:\${cAmberDark};font-size:9pt;">\${act.months&&act.months[mm.k]?"✔":""}</td>\`).join("")}</tr>\`).join("")}</tbody></table>\${sigBlockTriple}\${pageFoot("ទំព័រទី ៦/៨")}</div>\`);
  }
  if(want("quarterly")){
    const qCards=[
      {t:"ត្រីមាសទី១",m:"(វិច្ឆិកា - មករា)",d:"បោះឆ្នោត គ. គ. ថ., រៀបចំថ្នាក់រៀន, តាមដានវត្តមាន",bg:isBw?"#f8fafc":"#fffbeb",bd:isBw?"#94a3b8":"#fcd34d",tc:isBw?"#000000":"#78350f"},
      {t:"ត្រីមាសទី២",m:"(កុម្ភៈ - មេសា)",d:"គាំទ្រការរៀន, ជួយសិស្សរៀនយឺត, ប្រឡងឆមាសទី១",bg:isBw?"#f8fafc":"#eff6ff",bd:isBw?"#94a3b8":"#93c5fd",tc:isBw?"#000000":"#1e3a8a"},
      {t:"ត្រីមាសទី៣",m:"(ឧសភា - មិថុនា)",d:"វាយតម្លៃពាក់កណ្តាលឆ្នាំ, យុទ្ធនាការបរិស្ថាន",bg:isBw?"#f8fafc":"#ecfdf5",bd:isBw?"#94a3b8":"#6ee7b7",tc:isBw?"#000000":"#065f46"},
      {t:"ត្រីមាសទី៤",m:"(កក្កដា - សីហា)",d:"ប្រឡងឆមាសទី២, បូកសរុប និងលើកទឹកចិត្ត",bg:isBw?"#f8fafc":"#faf5ff",bd:isBw?"#94a3b8":"#d8b4fe",tc:isBw?"#000000":"#581c87"}
    ];
    pages.push(\`<div class="committee-pdf-page">\${khHeader}\${secBanner("ផ្នែកទី ៦ • គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (គ. គ. ថ.)","៦. ផែនការសកម្មភាពប្រចាំត្រីមាស (Quarterly Action Plan)")}<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;text-align:center;">\${qCards.map(qc=>\`<div style="border:1px solid \${qc.bd};background:\${qc.bg};border-radius:7px;padding:5px 6px;"><div style="font-family:'Moul',serif;font-size:8pt;color:\${qc.tc};">\${qc.t}</div><div style="font-size:7.3pt;font-weight:800;color:\${qc.tc};">\${qc.m}</div><div style="font-size:7pt;color:#334155;margin-top:2px;line-height:1.3;">\${qc.d}</div></div>\`).join("")}</div><table style="width:100%;border-collapse:collapse;font-size:7.7pt;"><thead><tr style="background:#f1f5f9;color:#0f172a;"><th style="border:1px solid #cbd5e1;padding:4px;text-align:center;width:5%;">ល.រ</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;">សកម្មភាពការងារប្រចាំត្រីមាស</th>\${annMonths.map(mm=>\`<th style="border:1px solid #cbd5e1;padding:3px;text-align:center;width:5.5%;">\${mm.l}</th>\`).join("")}</tr></thead><tbody>\${(cd.quarterlyActivities||[]).map((act,i2)=>\`<tr style="background:\${i2%2===0?"#fff":"#f8fafc"};"><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;font-weight:700;">\${i2+1}</td><td style="border:1px solid #cbd5e1;padding:4px;font-weight:600;">\${escC(act.title)}</td>\${annMonths.map(mm=>\`<td style="border:1px solid #cbd5e1;padding:3px;text-align:center;font-weight:900;color:\${cAmberDark};font-size:9pt;">\${act.months&&act.months[mm.k]?"✔":""}</td>\`).join("")}</tr>\`).join("")}</tbody></table>\${sigBlockTriple}\${pageFoot("ទំព័រទី ៧/៨")}</div>\`);
  }
  if(want("monthly")){
    pages.push(\`<div class="committee-pdf-page">\${khHeader}\${secBanner("ផ្នែកទី ៧ • គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (គ. គ. ថ.)","៧. ផែនការសកម្មភាពប្រចាំខែ (Monthly Action Plan)")}<div style="background:\${cAmberBg};border:1px solid \${isBw?"#cbd5e1":"#fde68a"};border-radius:7px;padding:6px 9px;margin-bottom:8px;font-size:8pt;color:#1e293b;"><div style="font-family:'Moul',serif;font-size:8.3pt;color:\${cAmberDark};margin-bottom:2px;">គោលការណ៍អនុវត្តន៍ និងតាមដានប្រចាំខែ ៖</div><div style="line-height:1.45;">គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀនត្រូវបើកកិច្ចប្រជុំពិនិត្យការងារជាប្រចាំរៀងរាល់ចុងខែ តាមដានវត្តមាននិងលទ្ធផលសិក្សារបស់សិស្ស ព្រមទាំងចុះជួយសិស្សដែលជួបការលំបាកឱ្យបានទាន់ពេលវេលា។</div></div><table style="width:100%;border-collapse:collapse;font-size:8pt;"><thead><tr style="background:#f1f5f9;color:#0f172a;"><th style="border:1px solid #cbd5e1;padding:4px;text-align:center;width:5%;">ល.រ</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;">សកម្មភាពការងារ</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:center;width:14%;">កាលបរិច្ឆេទ</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;width:18%;">អ្នកចូលរួម</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;width:15%;">អ្នករៀបចំ</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;">ផ្សេងៗ/លទ្ធផលរំពឹងទុក</th></tr></thead><tbody>\${(cd.monthlyActivities||[]).map((act,i2)=>\`<tr style="background:\${i2%2===0?"#fff":"#f8fafc"};"><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;font-weight:700;">\${escC(act.num||(i2+1))}</td><td style="border:1px solid #cbd5e1;padding:4px;font-weight:600;">\${escC(act.title)}</td><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">\${escC(act.dateStr)}</td><td style="border:1px solid #cbd5e1;padding:4px;">\${escC(act.participants)}</td><td style="border:1px solid #cbd5e1;padding:4px;font-weight:700;color:\${cBlue};">\${escC(act.organizer)}</td><td style="border:1px solid #cbd5e1;padding:4px;font-style:italic;color:#64748b;">\${escC(act.note||"-")}</td></tr>\`).join("")}</tbody></table>\${sigBlock}\${pageFoot("ទំព័រទី ៨/៨ (ចប់)")}</div>\`);
  }
  return pages.join("");
}`;

replaceBetween(
  'buildCommitteePdfHtml live editor overrides support',
  'buildCommitteePdfHtml=(scope="all")=>{',
  ',\nz=V=>{var Z;',
  newBuildCommitteePdfHtml,
  8625000
);

replaceBetween(
  'met Oi invocation pass live renderCustomHtml, scope, full header & save callback',
  'pdfOpen&&e.jsx(Oi,{isOpen:pdfOpen,',
  '})]})}',
  'pdfOpen&&e.jsx(Oi,{isOpen:pdfOpen,onClose:()=>setPdfOpen(!1),documentType:"committee_booklet",title:"កំណត់ទម្រង់ & ទាញយក PDF គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (ញែកទំព័រ A4)",initialStyles:{paperSize:"A4",orientation:"portrait",marginSize:"tight",fontSize:"small",showKingdomHeader:!0,showSignatures:!0,showHeaderTopBar:!0,showStampBox:!0,showFooterPageNum:!0},initialHeader:{officeInfo:B.provinceName?`មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត${B.provinceName}`:"មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី-ខេត្ត",departmentInfo:B.districtName?`ការិយាល័យអប់រំ យុវជន និងកីឡា ${B.districtName}`:"ការិយាល័យអប់រំ យុវជន និងកីឡា ក្រុង/ស្រុក/ខណ្ឌ",docTitle:"គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន",docSubtitle:`ឆ្នាំសិក្សា ${B.academicYear||""}`,schoolName:B.schoolName||"",teacherName:B.teacherName||"",gradeLevel:B.gradeName||"",academicYear:B.academicYear||"",leftSignatureTitle:"បានឃើញ និងឯកភាព\\nនាយកសាលា",leftSignatureName:B.principalName||"",rightSignatureTitle:"គ្រូបន្ទុកថ្នាក់",rightSignatureName:B.teacherName||"",smcChairName:B.smcChairName||"",mandateNumber:B.mandateNumber||""},customTableHtml:buildCommitteePdfHtml(pdfScope),renderCustomHtml:opts=>buildCommitteePdfHtml((opts&&opts.committeeScope)||pdfScope,opts),committeeScope:pdfScope,onChangeCommitteeScope:sc=>setPdfScope(sc),onSaveCommitteeData:hdr=>{const next={...B};hdr.schoolName!==void 0&&(next.schoolName=hdr.schoolName);hdr.gradeLevel!==void 0&&(next.gradeName=hdr.gradeLevel);hdr.academicYear!==void 0&&(next.academicYear=hdr.academicYear);(hdr.rightSignatureName!==void 0||hdr.teacherName!==void 0)&&(next.teacherName=hdr.rightSignatureName||hdr.teacherName);hdr.leftSignatureName!==void 0&&(next.principalName=hdr.leftSignatureName);hdr.smcChairName!==void 0&&(next.smcChairName=hdr.smcChairName);hdr.mandateNumber!==void 0&&(next.mandateNumber=hdr.mandateNumber);if(hdr.officeInfo){const pv=String(hdr.officeInfo).replace(/^មន្ទីរអប់រំ យុវជន និងកីឡា\\s*(ខេត្ត)?/,"").trim();pv&&!pv.includes("រាជធានី-ខេត្ត")&&(next.provinceName=pv)}if(hdr.departmentInfo){const dt=String(hdr.departmentInfo).replace(/^ការិយាល័យអប់រំ យុវជន និងកីឡា\\s*/,"").trim();dt&&!dt.includes("ក្រុង/ស្រុក/ខណ្ឌ")&&(next.districtName=dt)}T(next)},onShowToast:D',
  8665000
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
console.log('[DONE] Wrote v140 bundle (' + src.length + ' bytes)');
