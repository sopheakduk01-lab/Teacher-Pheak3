const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const targetPath = path.join(__dirname, "..", "public", "assets", "index-BwPwHqBe.js");
let code = fs.readFileSync(targetPath, "utf8");
const originalLen = code.length;

function replaceExact(label, target, replacement) {
  const idx = code.indexOf(target);
  if (idx === -1) {
    throw new Error(`Target not found for [${label}]: ${target.slice(0, 120)}`);
  }
  const second = code.indexOf(target, idx + 1);
  if (second !== -1) {
    throw new Error(`Multiple matches found for [${label}] at ${idx} and ${second}`);
  }
  code = code.slice(0, idx) + replacement + code.slice(idx + target.length);
  console.log(`[OK] Patched ${label} (@${idx})`);
}

// 1. Oi: Extend 1-page fit to (seating_chart || sanitation_committee), add committee_booklet page breaks,
//    harden Pe() print fallback, and add HTML backup download button in Oi header.
replaceExact(
  "Oi seatingMaxMm -> one-page mode",
  'let seatingMaxMm="195mm";if(s==="seating_chart"){',
  'const isOnePageDoc=s==="seating_chart"||s==="sanitation_committee";let seatingMaxMm="195mm";if(isOnePageDoc){'
);

replaceExact(
  "Oi seating_chart CSS -> isOnePageDoc + committee_booklet CSS",
  '${s==="seating_chart"?`\n            .pdf-main-content table.sp-sum-tbl { margin-top: 4px !important; margin-bottom: 4px !important; font-size: 8.5px !important; }',
  '${s==="committee_booklet"?`.committee-pdf-page{background:#fff;padding:2mm 1mm;page-break-after:always;break-after:page;page-break-inside:avoid;break-inside:avoid;}.committee-pdf-page:last-child{page-break-after:auto;break-after:auto;}.pdf-main-content .committee-pdf-page table{margin-bottom:6px;}`:""}${isOnePageDoc?`\n            .pdf-main-content table.sp-sum-tbl { margin-top: 4px !important; margin-bottom: 4px !important; font-size: 8.5px !important; }'
);

// Replace remaining s==="seating_chart" inside Oi (lines inside Ut) cleanly
{
  const oiStart = code.indexOf("isOnePageDoc=s===\"seating_chart\"");
  const oiEnd = code.indexOf("Pe=()=>{const ne=Ut();", oiStart);
  if (oiStart === -1 || oiEnd === -1) throw new Error("Cannot locate Oi Ut() range");
  let oiChunk = code.slice(oiStart, oiEnd);
  oiChunk = oiChunk
    .split('${s==="seating_chart"?`').join('${isOnePageDoc?`')
    .split('${s==="seating_chart"?\'').join('${isOnePageDoc?\'')
    .split('${s==="seating_chart"?"').join('${isOnePageDoc?"')
    .split('(s==="seating_chart"?').join('(isOnePageDoc?')
    .split('${V.showHeaderTopBar!==!1?').join('${s!=="committee_booklet"&&V.showHeaderTopBar!==!1?')
    .split('${V.showKingdomHeader?').join('${s==="committee_booklet"?"":V.showKingdomHeader?')
    .split('${O.docTitle||O.docSubtitle?').join('${s!=="committee_booklet"&&(O.docTitle||O.docSubtitle)?')
    .split('${V.showSignatures?').join('${s!=="committee_booklet"&&V.showSignatures?');
  code = code.slice(0, oiStart) + oiChunk + code.slice(oiEnd);
  console.log("[OK] Updated Oi Ut() for one-page & committee_booklet modes");
}

replaceExact(
  "Oi Pe() print fallback + direct HTML download helper",
  'Pe=()=>{const ne=Ut();let _e=null;try{_e=window.open("","_blank","width=1000,height=1100")}catch{}if(!_e){let iframe=document.getElementById("pdf-print-hidden-iframe");if(!iframe){iframe=document.createElement("iframe");iframe.id="pdf-print-hidden-iframe";iframe.style.cssText="position:fixed;width:0;height:0;top:0;left:0;border:none;opacity:0;pointer-events:none;";document.body.appendChild(iframe);}const idoc=iframe.contentWindow.document;idoc.open();idoc.write(ne);idoc.close();setTimeout(()=>{try{iframe.contentWindow.__fitOiOnePage&&iframe.contentWindow.__fitOiOnePage()}catch{}iframe.contentWindow.focus();iframe.contentWindow.print();},600);u&&u("បានបើកផ្ទាំងបោះពុម្ព និងទាញយកជា PDF រួចរាល់!");return;}_e.document.open();_e.document.write(ne);_e.document.close();setTimeout(()=>{try{_e.__fitOiOnePage&&_e.__fitOiOnePage()}catch{}_e.focus(),_e.print()},550);u&&u("បានបើកផ្ទាំងបោះពុម្ព និងទាញយកជា PDF រួចរាល់!")}',
  'Pe=()=>{const ne=Ut();const runIframePrint=()=>{try{let iframe=document.getElementById("pdf-print-hidden-iframe");if(!iframe){iframe=document.createElement("iframe");iframe.id="pdf-print-hidden-iframe";iframe.style.cssText="position:fixed;width:1px;height:1px;right:0;bottom:0;border:none;opacity:0.01;pointer-events:none;";document.body.appendChild(iframe);}const idoc=(iframe.contentWindow&&iframe.contentWindow.document)||iframe.contentDocument;if(!idoc){const b=new Blob([ne],{type:"text/html;charset=utf-8"});const a2=document.createElement("a");a2.href=URL.createObjectURL(b);a2.download=(O.docTitle||"document")+".html";a2.click();u&&u("បានទាញយកឯកសារបោះពុម្ព (.html) រួចរាល់!");return;}idoc.open();idoc.write(ne);idoc.close();let printed=!1;const fire=()=>{if(printed)return;printed=!0;try{iframe.contentWindow.__fitOiOnePage&&iframe.contentWindow.__fitOiOnePage()}catch{}try{iframe.contentWindow.focus();iframe.contentWindow.print()}catch{}};try{const f=idoc.fonts;if(f&&f.ready){Promise.race([f.ready,new Promise(r2=>setTimeout(r2,900))]).then(()=>setTimeout(fire,180))}else{setTimeout(fire,650)}}catch{setTimeout(fire,650)}setTimeout(fire,1300);u&&u("បានបើកផ្ទាំងបោះពុម្ព និងទាញយកជា PDF រួចរាល់!")}catch{u&&u("សូមចុចប៊ូតុង ទាញយក HTML ដើម្បីបើកបោះពុម្ព PDF!")}};let _e=null;try{_e=window.open("","_blank","width=1000,height=1100")}catch{}if(!_e){runIframePrint();return;}try{_e.document.open();_e.document.write(ne);_e.document.close();setTimeout(()=>{try{_e.__fitOiOnePage&&_e.__fitOiOnePage()}catch{}try{_e.focus();_e.print()}catch{runIframePrint()}},550);u&&u("បានបើកផ្ទាំងបោះពុម្ព និងទាញយកជា PDF រួចរាល់!")}catch{try{_e.close()}catch{}runIframePrint()}},DlHtml=()=>{try{const ne=Ut();const b=new Blob([ne],{type:"text/html;charset=utf-8"});const url=URL.createObjectURL(b);const a2=document.createElement("a");a2.href=url;a2.download=`${(O.docTitle||"MoEYS_PDF").replace(/[\\/:*?"<>|]+/g,"_")}.html`;document.body.appendChild(a2);a2.click();a2.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);u&&u("📥 បានទាញយកឯកសារបោះពុម្ព (.html) រួចរាល់! បើកក្នុង Chrome ហើយចុច Print -> Save as PDF។")}catch{}}'
);

replaceExact(
  "Oi header bar backup HTML download button",
  'e.jsxs("button",{onClick:Pe,className:"px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold text-xs shadow-lg transition flex items-center gap-1.5 active:scale-95 border border-red-400/40",children:[e.jsx(ts,{className:"w-4 h-4"}),e.jsx("span",{className:"hidden sm:inline",children:"ទាញយក / បោះពុម្ព PDF"}),e.jsx("span",{className:"sm:hidden",children:"PDF"})]})',
  'e.jsxs("button",{onClick:Pe,className:"px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold text-xs shadow-lg transition flex items-center gap-1.5 active:scale-95 border border-red-400/40",children:[e.jsx(ts,{className:"w-4 h-4"}),e.jsx("span",{className:"hidden sm:inline",children:"ទាញយក / បោះពុម្ព PDF"}),e.jsx("span",{className:"sm:hidden",children:"PDF"})]}),e.jsxs("button",{type:"button",onClick:DlHtml,className:"px-2.5 sm:px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-xs transition flex items-center gap-1 border border-slate-700",title:"ទាញយកឯកសារ HTML ទុកបើកព្រីន PDF លើទូរស័ព្ទ ឬកុំព្យូទ័រ",children:[e.jsx(wi,{className:"w-3.5 h-3.5"}),e.jsx("span",{className:"hidden md:inline",children:"ទាញយកឯកសារ"})]})'
);

// 2. MCe: Fix sanitation_committee back to 1 clean single page (Turn 4) & standardize PDF Editor labels
replaceExact(
  "MCe committeeHtml single-page compact layout (no forced page break)",
  '    <div style="margin-bottom:6px;padding:5px 10px;border-radius:7px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:8.5pt;font-weight:700;color:#065f46;text-align:center;">\n      📅 វេនប្រចាំខែទី ${fr(mShift+1)} · អនុសាខានីមួយៗដឹកនាំតាមសកម្មភាពប្រចាំថ្ងៃថេរពេញ ១ ខែ (ចន្ទ–សៅរ៍) ដោយមួយខែទើបដូរសកម្មភាពគ្នាម្តង\n    </div>\n    <!-- PAGE BREAK: Separate Page 2 for Sanitation & Weekly Rotation Table -->\n    <div style="page-break-before:always;break-before:page;height:1px;"></div>\n    <div style="font-family:moul,serif;font-size:11pt;font-weight:bold;color:#047857;text-align:center;margin-bottom:8px;padding-bottom:5px;border-bottom:2px solid #059669;">📅 តារាងវេនអនាម័យ និងសកម្មភាពប្រចាំសប្តាហ៍ (ខែទី ${fr(mShift+1)})</div>',
  '    <div style="margin:4px 0;padding:4px 8px;border-radius:6px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:8pt;font-weight:700;color:#065f46;text-align:center;">\n      📅 តារាងវេនអនាម័យ និងសកម្មភាពប្រចាំសប្តាហ៍ (ខែទី ${fr(mShift+1)} · មួយខែដូរសកម្មភាពម្តង)\n    </div>'
);

replaceExact(
  "MCe seating button -> ទាញយក / កែសម្រួល PDF",
  'title:"បើកផ្ទាំងកែសម្រួល និងទាញយក PDF ដូចទម្រង់បង្ហាញ",children:[\n            e.jsx(Vs,{className:"w-3.5 h-3.5"}),\n            e.jsx("span",{children:"ទាញយក PDF"})\n          ]}),\n          e.jsxs("button",{type:"button",onClick:()=>E(!0)',
  'title:"បើកផ្ទាំងកែសម្រួល និងទាញយក PDF ដូចទម្រង់បង្ហាញ",children:[\n            e.jsx(Vs,{className:"w-3.5 h-3.5"}),\n            e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})\n          ]}),\n          e.jsxs("button",{type:"button",onClick:()=>E(!0)'
);

replaceExact(
  "MCe sanitation_committee button -> ទាញយក / កែសម្រួល PDF",
  'from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white transition flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap shrink-0",children:[\n            e.jsx(Vs,{className:"w-3.5 h-3.5"}),\n            e.jsx("span",{children:"ទាញយក PDF"})\n          ]})\n        ]})',
  'from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white transition flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap shrink-0",children:[\n            e.jsx(Vs,{className:"w-3.5 h-3.5"}),\n            e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})\n          ]})\n        ]})'
);

// 3. Harden wO() iframe printing helper used by met/xet/uet
replaceExact(
  "wO() reliable iframe print trigger",
  'let s=document.getElementById("committee-isolated-print-frame");s||(s=document.createElement("iframe"),s.id="committee-isolated-print-frame",s.style.position="fixed",s.style.right="0",s.style.bottom="0",s.style.width="0",s.style.height="0",s.style.border="0",document.body.appendChild(s));const a=((l=s.contentWindow)==null?void 0:l.document)||s.contentDocument;if(!a){window.print();return}',
  'let s=document.getElementById("committee-isolated-print-frame");s||(s=document.createElement("iframe"),s.id="committee-isolated-print-frame",s.style.cssText="position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0.01;pointer-events:none;",document.body.appendChild(s));const a=((l=s.contentWindow)==null?void 0:l.document)||s.contentDocument;if(!a){window.print();return}'
);

replaceExact(
  "wO() parent-driven font/print trigger",
  '  ${n}\n  <script>\n    window.onload = function() {\n      setTimeout(function() {\n        window.focus();\n        window.print();\n      }, 500);\n    };\n  <\\/script>\n</body>\n</html>`),a.close()}',
  '  ${n}\n</body>\n</html>`),a.close();let wFired=!1;const fireW=()=>{if(wFired)return;wFired=!0;try{s.contentWindow&&s.contentWindow.focus(),s.contentWindow&&s.contentWindow.print()}catch{try{window.print()}catch{}}};try{const ff=a.fonts;if(ff&&ff.ready){Promise.race([ff.ready,new Promise(r2=>setTimeout(r2,950))]).then(()=>setTimeout(fireW,260))}else{setTimeout(fireW,700)}}catch{setTimeout(fireW,700)}setTimeout(fireW,1400)}'
);

// 4. Upgrade met (គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន គ. គ. ថ.):
//    - Beautify hero card + member/plan badges + add "ទាញយក / កែសម្រួល PDF" button
//    - Wire Oi modal with separated multi-page A4 HTML (Cover + 7 sections each on its own page!)
replaceExact(
  "met state hooks + buildCommitteePdfHtml",
  ',[o,c]=y.useState("chart"),[d,u]=y.useState("all"),[h,m]=y.useState(null),[w,j]=y.useState(!1),N=y.useRef(null),',
  ',[o,c]=y.useState("chart"),[d,u]=y.useState("all"),[h,m]=y.useState(null),[w,j]=y.useState(!1),[pdfOpen,setPdfOpen]=y.useState(!1),[pdfScope,setPdfScope]=y.useState("all"),N=y.useRef(null),'
);

const buildCommitteePdfSnippet = `
escC=v=>String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),
buildCommitteePdfHtml=(scope="all")=>{
  const mems=B.members||[];
  const pres=mems.find(x=>x.roleTitle&&x.roleTitle.includes("ប្រធាន")&&!x.roleTitle.includes("អនុ")&&!x.roleTitle.includes("ថ្នាក់"))||mems[0];
  const vp1=mems.find(x=>(x.roleTitle&&x.roleTitle.includes("អនុប្រធានទី១"))||x.id==="mem_2")||mems[1];
  const vp2=mems.find(x=>(x.roleTitle&&x.roleTitle.includes("អនុប្រធានទី២"))||x.id==="mem_3")||mems[2];
  const tch=mems.find(x=>x.category==="teacher"||x.id==="mem_4")||mems[3];
  const others=mems.filter(x=>x.id!==(pres&&pres.id)&&x.id!==(vp1&&vp1.id)&&x.id!==(vp2&&vp2.id)&&x.id!==(tch&&tch.id));
  const refs=(B.mandateReferences&&B.mandateReferences.length)?B.mandateReferences:["សេចក្តីណែនាំលេខ ៥៤ អយក.សណន ចុះថ្ងៃទី១៧ ខែតុលា ឆ្នាំ២០២៤ របស់ក្រសួងអប់រំ យុវជន និងកីឡា។","ស្មារតីអង្គប្រជុំស្តីពីការបោះឆ្នោតជ្រើសរើសគណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (គ. គ. ថ.)។"];
  const duties=(B.mandateDuties&&B.mandateDuties.length)?B.mandateDuties:[];
  const agendas=(B.meetingAgendas&&B.meetingAgendas.length)?B.meetingAgendas:[];
  const annMonths=[{k:"m11",l:"វិច្ឆិកា"},{k:"m12",l:"ធ្នូ"},{k:"m01",l:"មករា"},{k:"m02",l:"កុម្ភៈ"},{k:"m03",l:"មីនា"},{k:"m04",l:"មេសា"},{k:"m05",l:"ឧសភា"},{k:"m06",l:"មិថុនា"},{k:"m07",l:"កក្កដា"},{k:"m08",l:"សីហា"}];
  const khHeader=\`<table style="width:100%;border-collapse:collapse;margin-bottom:8px;"><tr><td style="width:55%;vertical-align:top;text-align:left;font-size:9pt;line-height:1.45;"><div style="font-weight:700;color:#0f172a;">មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្ត \${escC(B.provinceName||"")}</div><div style="font-weight:700;color:#1e293b;">ការិយាល័យអប់រំ យុវជន និងកីឡា ស្រុក \${escC(B.districtName||"")}</div><div style="font-weight:800;color:#0a1b4d;">\${escC(B.schoolName||"")}</div></td><td style="width:45%;vertical-align:top;text-align:center;line-height:1.45;"><div style="font-family:'Moul',serif;font-size:10.5pt;color:#0a1b4d;">ព្រះរាជាណាចក្រកម្ពុជា</div><div style="font-family:'Moul',serif;font-size:9.5pt;color:#0a1b4d;">ជាតិ សាសនា ព្រះមហាក្សត្រ</div><div style="font-size:8.5pt;color:#b45309;font-weight:700;">— ༺ ៚ ༻ —</div></td></tr></table>\`;
  const sigBlock=\`<table style="width:100%;border-collapse:collapse;margin-top:12px;page-break-inside:avoid;"><tr><td style="width:50%;text-align:center;vertical-align:top;font-size:9pt;"><div style="color:#475569;">\${escC(B.approvalDateKhmer||"")}</div><div style="font-weight:700;margin-top:2px;">បានឃើញ និងឯកភាព</div><div style="font-family:'Moul',serif;font-size:9pt;color:#0a1b4d;margin-top:2px;">នាយកសាលា</div><div style="height:36px;"></div><div style="font-weight:800;color:#0f172a;">\${escC(B.principalName||"")}</div></td><td style="width:50%;text-align:center;vertical-align:top;font-size:9pt;"><div style="color:#475569;">\${escC(B.mandateDateKhmer||"")}</div><div style="font-weight:700;margin-top:2px;">ធ្វើនៅ\${escC(B.schoolName||"សាលាបឋមសិក្សា")}</div><div style="font-family:'Moul',serif;font-size:9pt;color:#0a1b4d;margin-top:2px;">គ្រូបន្ទុក\${escC(B.gradeName||"ថ្នាក់")}</div><div style="height:36px;"></div><div style="font-weight:800;color:#0f172a;">\${escC(B.teacherName||"")}</div></td></tr></table>\`;
  const want=k=>scope==="all"||scope===k;
  const pages=[];
  if(want("cover")){
    pages.push(\`<div class="committee-pdf-page" style="border:3px double #0a1b4d;border-radius:12px;padding:14mm 10mm;text-align:center;background:linear-gradient(180deg,#fffbeb 0%,#ffffff 35%,#ffffff 85%,#eff6ff 100%);">\${khHeader}<div style="margin:18mm 0 10mm 0;"><div style="display:inline-block;padding:4px 16px;border-radius:999px;background:#fef3c7;border:1px solid #f59e0b;color:#92400e;font-weight:800;font-size:9pt;margin-bottom:10px;">ឯកសារផ្លូវការក្រសួងអប់រំ យុវជន និងកីឡា</div><h1 style="font-family:'Moul',serif;font-size:18pt;color:#0a1b4d;margin:8px 0;">សៀវភៅគណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន</h1><div style="font-family:'Moul',serif;font-size:14pt;color:#b45309;margin-bottom:14px;">( គ. គ. ថ. )</div>\${B.coverPhotoUrl?\`<div style="margin:10px auto;max-width:95mm;border:3px solid #f59e0b;border-radius:12px;overflow:hidden;"><img src="\${B.coverPhotoUrl}" style="width:100%;max-height:55mm;object-fit:cover;display:block;"/></div>\`:""}<div style="margin:14px auto;max-width:130mm;padding:12px 16px;border:1.5px solid #cbd5e1;border-radius:10px;background:#ffffff;text-align:left;font-size:10pt;line-height:1.8;"><div>🏫 សាលារៀន៖ <strong>\${escC(B.schoolName)}</strong></div><div>📚 កម្រិតថ្នាក់៖ <strong>\${escC(B.gradeName)}</strong></div><div>👨‍🏫 គ្រូបន្ទុកថ្នាក់៖ <strong>\${escC(B.teacherName)}</strong></div><div>👤 ប្រធាន គ.គ.ថ.៖ <strong>\${escC((pres&&pres.name)||"—")}</strong></div><div>📅 ឆ្នាំសិក្សា៖ <strong>\${escC(B.academicYear)}</strong></div></div></div><div style="margin-top:16mm;font-weight:700;font-size:9.5pt;color:#334155;">ស្រុក \${escC(B.districtName)} • ខេត្ត \${escC(B.provinceName)} • ឆ្នាំសិក្សា \${escC(B.academicYear)}</div></div>\`);
  }
  if(want("chart")){
    const box=(m,bg,bd,lbl)=>\`<div style="border:1.5px solid \${bd};background:\${bg};border-radius:8px;padding:6px 8px;text-align:center;"><div style="font-size:8pt;font-weight:800;color:\${bd};">\${escC(lbl)}</div><div style="font-size:9.5pt;font-weight:800;color:#0f172a;margin-top:2px;">\${escC((m&&m.name)||"មិនទាន់កំណត់")}</div><div style="font-size:7.5pt;color:#475569;">\${escC((m&&m.dutySummary)||"")}</div></div>\`;
    pages.push(\`<div class="committee-pdf-page">\${khHeader}<h2 style="font-family:'Moul',serif;font-size:12pt;text-align:center;color:#0a1b4d;margin:6px 0 8px 0;border-bottom:2px solid #f59e0b;padding-bottom:4px;">១. រចនាសម្ព័ន្ធគណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (\${escC(B.gradeName)})</h2><p style="font-size:9pt;line-height:1.65;text-align:justify;background:#f8fafc;padding:8px 10px;border-left:3px solid #0a1b4d;border-radius:4px;margin-bottom:10px;">\${escC(B.introDescription||"")}</p><div style="max-width:75mm;margin:0 auto 10px auto;">\${box(pres,"#fffbeb","#d97706","👑 ប្រធាន គ.គ.ថ.")}</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;">\${box(vp1,"#eff6ff","#2563eb","🎖️ អនុប្រធានទី១")}\${box(vp2,"#f0fdfa","#0d9488","🎖️ អនុប្រធានទី២")}\${box(tch,"#faf5ff","#7c3aed","👨‍🏫 គ្រូបន្ទុកថ្នាក់")}</div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">\${others.map((m,ix)=>box(m,"#f8fafc","#475569",(m.roleTitle||("សមាជិកទី "+(ix+1))))).join("")}</div>\${sigBlock}</div>\`);
  }
  if(want("members")){
    pages.push(\`<div class="committee-pdf-page">\${khHeader}<h2 style="font-family:'Moul',serif;font-size:12pt;text-align:center;color:#0a1b4d;margin:6px 0 10px 0;border-bottom:2px solid #2563eb;padding-bottom:4px;">២. តារាងបំណែងចែកតួនាទី និងភារកិច្ចសមាជិក គ. គ. ថ.</h2><table style="width:100%;border-collapse:collapse;font-size:8.5pt;"><thead><tr style="background:#0a1b4d;color:#fff;"><th style="border:1px solid #cbd5e1;padding:5px;text-align:center;width:6%;">ល.រ</th><th style="border:1px solid #cbd5e1;padding:5px;text-align:left;width:22%;">គោត្តនាម និងនាម</th><th style="border:1px solid #cbd5e1;padding:5px;text-align:left;width:20%;">តួនាទី</th><th style="border:1px solid #cbd5e1;padding:5px;text-align:left;width:20%;">តំណាងឱ្យ</th><th style="border:1px solid #cbd5e1;padding:5px;text-align:left;">ភារកិច្ចសង្ខេប</th></tr></thead><tbody>\${mems.map((m,i2)=>\`<tr style="background:\${i2%2===0?"#fff":"#f8fafc"};"><td style="border:1px solid #cbd5e1;padding:5px;text-align:center;font-weight:700;">\${i2+1}</td><td style="border:1px solid #cbd5e1;padding:5px;font-weight:700;">\${escC(m.name)}</td><td style="border:1px solid #cbd5e1;padding:5px;font-weight:700;color:#1e40af;">\${escC(m.roleTitle)}</td><td style="border:1px solid #cbd5e1;padding:5px;">\${escC(m.representation)}</td><td style="border:1px solid #cbd5e1;padding:5px;">\${escC(m.dutySummary)}</td></tr>\`).join("")}</tbody></table>\${sigBlock}</div>\`);
  }
  if(want("mandate")){
    pages.push(\`<div class="committee-pdf-page">\${khHeader}<h2 style="font-family:'Moul',serif;font-size:12pt;text-align:center;color:#0a1b4d;margin:6px 0 4px 0;">៣. លិខិតបង្គាប់ការស្តីពីការបង្កើតគណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន</h2><div style="text-align:center;font-size:9pt;font-weight:700;color:#475569;margin-bottom:8px;">លេខ៖ \${escC(B.mandateNumber||"......../គ.គ.ថ.")} • \${escC(B.gradeName)}</div><div style="font-size:8.8pt;line-height:1.55;margin-bottom:8px;"><strong>យោង៖</strong>\${refs.map(x=>\`<div>• \${escC(x)}</div>\`).join("")}</div><div style="font-family:'Moul',serif;text-align:center;font-size:10pt;color:#0a1b4d;margin:6px 0;">សម្រេច</div><div style="font-size:8.6pt;line-height:1.5;margin-bottom:8px;"><strong>ប្រការ ១៖</strong> ត្រូវបានបង្កើតគណៈកម្មការគ្រប់គ្រង \${escC(B.gradeName)} នៃ \${escC(B.schoolName)} ចំនួន \${mems.length} នាក់។<br/><strong>ប្រការ ២ (តួនាទី និងភារកិច្ច)៖</strong><ol style="margin:4px 0 0 18px;padding:0;">\${duties.map(d2=>\`<li>\${escC(d2)}</li>\`).join("")}</ol></div>\${sigBlock}</div>\`);
  }
  if(want("minutes")){
    pages.push(\`<div class="committee-pdf-page">\${khHeader}<h2 style="font-family:'Moul',serif;font-size:12pt;text-align:center;color:#0a1b4d;margin:6px 0 6px 0;border-bottom:2px solid #059669;padding-bottom:4px;">៤. កំណត់ហេតុប្រជុំបោះឆ្នោតជ្រើសរើស គ. គ. ថ.</h2><div style="font-size:9pt;line-height:1.65;margin-bottom:8px;"><div>📅 កាលបរិច្ឆេទ៖ <strong>\${escC(B.meetingDateKhmer||"")}</strong> (\${escC(B.meetingDateSolar||"")}) \${escC(B.meetingTime||"")}</div><div>📍 ទីកន្លែង៖ <strong>\${escC(B.meetingLocation||B.schoolName)}</strong></div><div>👥 សមាសភាពចូលរួម៖ \${escC(B.meetingAttendeesSummary||"")}</div></div><div style="font-size:9pt;margin-bottom:8px;"><strong>របៀបវារៈអង្គប្រជុំ៖</strong><ol style="margin:4px 0 0 18px;padding:0;">\${agendas.map(a2=>\`<li>\${escC(a2)}</li>\`).join("")}</ol></div><div style="font-size:9pt;margin-bottom:6px;"><strong>លទ្ធផលបោះឆ្នោតជ្រើសរើសប្រធាន និងសមាជិក៖</strong></div><table style="width:100%;border-collapse:collapse;font-size:8.5pt;"><thead><tr style="background:#059669;color:#fff;"><th style="border:1px solid #cbd5e1;padding:4px;text-align:center;">ល.រ</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;">ឈ្មោះបេក្ខជន</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:left;">តួនាទី</th><th style="border:1px solid #cbd5e1;padding:4px;text-align:center;">សំឡេងឆ្នោត</th></tr></thead><tbody>\${mems.map((m,i2)=>\`<tr><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;">\${i2+1}</td><td style="border:1px solid #cbd5e1;padding:4px;font-weight:700;">\${escC(m.name)}</td><td style="border:1px solid #cbd5e1;padding:4px;">\${escC(m.roleTitle)}</td><td style="border:1px solid #cbd5e1;padding:4px;text-align:center;font-weight:800;">\${m.votesCount!=null?m.votesCount:"—"}</td></tr>\`).join("")}</tbody></table>\${sigBlock}</div>\`);
  }
  if(want("annual")){
    pages.push(\`<div class="committee-pdf-page">\${khHeader}<h2 style="font-family:'Moul',serif;font-size:12pt;text-align:center;color:#0a1b4d;margin:6px 0 10px 0;border-bottom:2px solid #4f46e5;padding-bottom:4px;">៥. ផែនការសកម្មភាពប្រចាំឆ្នាំ របស់ គ. គ. ថ. (\${escC(B.academicYear)})</h2><table style="width:100%;border-collapse:collapse;font-size:8pt;"><thead><tr style="background:#312e81;color:#fff;"><th style="border:1px solid #cbd5e1;padding:5px;text-align:left;">សកម្មភាពការងារ</th>\${annMonths.map(mm=>\`<th style="border:1px solid #cbd5e1;padding:4px;text-align:center;width:6%;">\${mm.l}</th>\`).join("")}</tr></thead><tbody>\${(B.annualActivities||[]).map((act,i2)=>\`<tr style="background:\${i2%2===0?"#fff":"#f8fafc"};"><td style="border:1px solid #cbd5e1;padding:5px;font-weight:700;">\${escC(act.title)}</td>\${annMonths.map(mm=>\`<td style="border:1px solid #cbd5e1;padding:4px;text-align:center;font-weight:800;color:\${act.months&&act.months[mm.k]?"#059669":"#cbd5e1"};">\${act.months&&act.months[mm.k]?"✓":"—"}</td>\`).join("")}</tr>\`).join("")}</tbody></table>\${sigBlock}</div>\`);
  }
  if(want("quarterly")){
    pages.push(\`<div class="committee-pdf-page">\${khHeader}<h2 style="font-family:'Moul',serif;font-size:12pt;text-align:center;color:#0a1b4d;margin:6px 0 10px 0;border-bottom:2px solid #0284c7;padding-bottom:4px;">៦. ផែនការសកម្មភាពប្រចាំត្រីមាស របស់ គ. គ. ថ.</h2><table style="width:100%;border-collapse:collapse;font-size:8.8pt;"><thead><tr style="background:#0369a1;color:#fff;"><th style="border:1px solid #cbd5e1;padding:6px;text-align:left;">សកម្មភាពការងារប្រចាំត្រីមាស</th><th style="border:1px solid #cbd5e1;padding:6px;text-align:center;width:14%;">ត្រីមាសទី១ (ធ្នូ)</th><th style="border:1px solid #cbd5e1;padding:6px;text-align:center;width:14%;">ត្រីមាសទី២ (មីនា)</th><th style="border:1px solid #cbd5e1;padding:6px;text-align:center;width:14%;">ត្រីមាសទី៣ (មិថុនា)</th></tr></thead><tbody>\${(B.quarterlyActivities||[]).map((act,i2)=>\`<tr style="background:\${i2%2===0?"#fff":"#f8fafc"};"><td style="border:1px solid #cbd5e1;padding:6px;font-weight:700;">\${escC(act.title)}</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:800;color:#059669;">\${act.months&&act.months.m12?"✓":"—"}</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:800;color:#059669;">\${act.months&&act.months.m03?"✓":"—"}</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:800;color:#059669;">\${act.months&&act.months.m06?"✓":"—"}</td></tr>\`).join("")}</tbody></table>\${sigBlock}</div>\`);
  }
  if(want("monthly")){
    pages.push(\`<div class="committee-pdf-page">\${khHeader}<h2 style="font-family:'Moul',serif;font-size:12pt;text-align:center;color:#0a1b4d;margin:6px 0 10px 0;border-bottom:2px solid #9333ea;padding-bottom:4px;">៧. ផែនការសកម្មភាពប្រចាំខែ របស់ គ. គ. ថ.</h2><table style="width:100%;border-collapse:collapse;font-size:8.6pt;"><thead><tr style="background:#7e22ce;color:#fff;"><th style="border:1px solid #cbd5e1;padding:6px;text-align:center;width:7%;">ល.រ</th><th style="border:1px solid #cbd5e1;padding:6px;text-align:left;">សកម្មភាពសំខាន់ៗ</th><th style="border:1px solid #cbd5e1;padding:6px;text-align:center;width:18%;">កាលបរិច្ឆេទ</th><th style="border:1px solid #cbd5e1;padding:6px;text-align:left;width:20%;">អ្នកចូលរួម</th><th style="border:1px solid #cbd5e1;padding:6px;text-align:left;width:16%;">អ្នករៀបចំ</th></tr></thead><tbody>\${(B.monthlyActivities||[]).map((act,i2)=>\`<tr style="background:\${i2%2===0?"#fff":"#f8fafc"};"><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;font-weight:700;">\${escC(act.num||(i2+1))}</td><td style="border:1px solid #cbd5e1;padding:6px;font-weight:700;">\${escC(act.title)}</td><td style="border:1px solid #cbd5e1;padding:6px;text-align:center;">\${escC(act.dateStr)}</td><td style="border:1px solid #cbd5e1;padding:6px;">\${escC(act.participants)}</td><td style="border:1px solid #cbd5e1;padding:6px;">\${escC(act.organizer)}</td></tr>\`).join("")}</tbody></table>\${sigBlock}</div>\`);
  }
  return pages.join("");
},
`;

replaceExact(
  "met add buildCommitteePdfHtml + hero UI polish & PDF editor button",
  'O=(V=d)=>{u(V),D("🖨️ កំពុងរៀបចំផ្ទាំងបោះពុម្ព A4 ស្អាតឥតខ្ចោះ..."),setTimeout(()=>{wO("official-committee-print-content")},250)},',
  'O=(V=d)=>{u(V),D("🖨️ កំពុងរៀបចំផ្ទាំងបោះពុម្ព A4 ស្អាតឥតខ្ចោះ..."),setTimeout(()=>{wO("official-committee-print-content")},250)},openCommPdf=(sc="all")=>{setPdfScope(sc);setPdfOpen(!0)},' + buildCommitteePdfSnippet
);

replaceExact(
  "met hero header beautify + add ទាញយក / កែសម្រួល PDF button",
  'e.jsxs("div",{className:"flex items-center gap-2 flex-wrap shrink-0",children:[e.jsxs("button",{onClick:()=>O("all"),className:"px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-lg shadow-amber-500/20 active:scale-95",title:"បោះពុម្ពសៀវភៅ គ. គ. ថ. ពេញលេញ ១០០%",children:[e.jsx(ts,{className:"w-4 h-4"}),e.jsx("span",{children:"បោះពុម្ពសៀវភៅ គ. គ. ថ. (A4)"})]}),e.jsxs("button",{onClick:()=>c("booklet"),className:"p-2.5 bg-white/10 hover:bg-white/20 text-amber-300 rounded-xl text-xs font-bold transition border border-white/15 flex items-center gap-1",title:"មើលទម្រង់សៀវភៅ A4 & PDF",children:[e.jsx(ha,{className:"w-4 h-4"}),e.jsx("span",{className:"hidden sm:inline",children:"មើលសៀវភៅ"})]}),',
  'e.jsxs("div",{className:"flex items-center gap-2 flex-wrap shrink-0",children:[e.jsxs("button",{type:"button",onClick:()=>openCommPdf(o==="booklet"?d:"all"),className:"px-4 py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-lg shadow-rose-500/30 active:scale-95 cursor-pointer",title:"បើកផ្ទាំងកែសម្រួល ញែកទំព័រ A4 និងទាញយក PDF",children:[e.jsx(Vs,{className:"w-4 h-4"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]}),e.jsxs("button",{type:"button",onClick:()=>O("all"),className:"px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-lg shadow-amber-500/20 active:scale-95",title:"បោះពុម្ពសៀវភៅ គ. គ. ថ. ពេញលេញ ១០០%",children:[e.jsx(ts,{className:"w-4 h-4"}),e.jsx("span",{children:"បោះពុម្ពសៀវភៅ (A4)"})]}),e.jsxs("button",{type:"button",onClick:()=>c("booklet"),className:"p-2.5 bg-white/10 hover:bg-white/20 text-amber-300 rounded-xl text-xs font-bold transition border border-white/15 flex items-center gap-1",title:"មើលទម្រង់សៀវភៅ A4 & PDF",children:[e.jsx(ha,{className:"w-4 h-4"}),e.jsx("span",{className:"hidden sm:inline",children:"មើលសៀវភៅ"})]}),'
);

replaceExact(
  "met booklet action bar add ទាញយក / កែសម្រួល PDF button",
  'e.jsxs("button",{onClick:()=>O(d),className:"px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-xl text-xs transition flex items-center gap-2 shadow-lg shadow-amber-500/25 active:scale-95",title:"បោះពុម្ពតាម Iframe ឯករាជ្យ ធានាពេញលេញ ១០០% មិនកាត់ទំព័រ",children:[e.jsx(ts,{className:"w-4 h-4"}),e.jsx("span",{children:"បោះពុម្ពផ្ទាល់ (A4 ស្អាតពេញលេញ)"})]}),',
  'e.jsxs("button",{type:"button",onClick:()=>openCommPdf(d),className:"px-5 py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-black rounded-xl text-xs transition flex items-center gap-2 shadow-lg shadow-rose-500/25 active:scale-95 cursor-pointer",title:"បើកផ្ទាំងកែសម្រួល និងទាញយក PDF (ញែកទំព័រនីមួយៗ)",children:[e.jsx(Vs,{className:"w-4 h-4"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]}),e.jsxs("button",{type:"button",onClick:()=>O(d),className:"px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-xl text-xs transition flex items-center gap-2 shadow-lg shadow-amber-500/25 active:scale-95",title:"បោះពុម្ពតាម Iframe ឯករាជ្យ ធានាពេញលេញ ១០០% មិនកាត់ទំព័រ",children:[e.jsx(ts,{className:"w-4 h-4"}),e.jsx("span",{children:"បោះពុម្ពផ្ទាល់ (A4 ស្អាតពេញលេញ)"})]}),'
);

replaceExact(
  "met render Oi modal at end of met",
  'e.jsx(C_,{data:B,printScope:d})]})},PS=[',
  'e.jsx(C_,{data:B,printScope:d}),pdfOpen&&e.jsx(Oi,{isOpen:pdfOpen,onClose:()=>setPdfOpen(!1),documentType:"committee_booklet",title:"កំណត់ទម្រង់ & ទាញយក PDF គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (ញែកទំព័រ A4)",initialStyles:{paperSize:"A4",orientation:"portrait",marginSize:"tight",fontSize:"small",showKingdomHeader:!1,showSignatures:!1,showHeaderTopBar:!1},initialHeader:{docTitle:`គណៈកម្មការគ្រប់គ្រងថ្នាក់រៀន (${B.gradeName||""})`,docSubtitle:`ឆ្នាំសិក្សា ${B.academicYear||""}`,schoolName:B.schoolName||"",teacherName:B.teacherName||"",gradeLevel:B.gradeName||"",academicYear:B.academicYear||""},customTableHtml:buildCommitteePdfHtml(pdfScope),onShowToast:D})]})},PS=['
);

// 5. Standardize PDF button labels across all remaining tabs in ytt & attendance
replaceExact(
  "students PDF label -> ទាញយក / កែសម្រួល PDF",
  'onClick:()=>t5(!0),className:"bg-white/10 hover:bg-white/20 text-white border border-white/10 px-3 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer min-h-[36px]",title:"ទាញយកជា PDF",children:[e.jsx(Vs,{className:"w-3.5 h-3.5 text-amber-300 shrink-0"}),e.jsx("span",{children:"PDF"})]})',
  'onClick:()=>t5(!0),className:"bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white border border-rose-400/40 px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition flex items-center gap-1.5 shadow-sm cursor-pointer min-h-[36px]",title:"កំណត់ទម្រង់ និងទាញយកជា PDF",children:[e.jsx(Vs,{className:"w-3.5 h-3.5 text-white shrink-0"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]})'
);

replaceExact(
  "attendance PDF label -> ទាញយក / កែសម្រួល PDF",
  'children:[e.jsx(Vs,{className:"w-4 h-4 text-purple-950"}),e.jsx("span",{children:"📄 កំណត់ទម្រង់ & ទាញយក PDF"})]})',
  'children:[e.jsx(Vs,{className:"w-4 h-4 text-purple-950"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]})'
);

replaceExact(
  "grades PDF label -> ទាញយក / កែសម្រួល PDF",
  'children:[e.jsx(Vs,{className:"w-4 h-4 text-amber-300"}),e.jsx("span",{children:"📄 ទាញយក PDF"})]})',
  'children:[e.jsx(Vs,{className:"w-4 h-4 text-amber-300"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]})'
);

replaceExact(
  "stats PDF label -> ទាញយក / កែសម្រួល PDF",
  'និងទាញយកជា PDF ស្ថិតិ & ចាត់ថ្នាក់សិស្ស A4 Landscape",children:[e.jsx(Vs,{className:"w-4 h-4 text-amber-300"}),e.jsx("span",{children:"📄 កំណត់ទម្រង់ & ទាញយក PDF"})]})',
  'និងទាញយកជា PDF ស្ថិតិ & ចាត់ថ្នាក់សិស្ស A4 Landscape",children:[e.jsx(Vs,{className:"w-4 h-4 text-amber-300"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]})'
);

replaceExact(
  "behavior PDF label -> ទាញយក / កែសម្រួល PDF",
  'និងទាញយកជា PDF ការតាមដានវិន័យសិស្ស A4 Landscape",children:[e.jsx(Vs,{className:"w-4 h-4 text-amber-300"}),e.jsx("span",{children:"📄 កំណត់ទម្រង់ & ទាញយក PDF"})]})',
  'និងទាញយកជា PDF ការតាមដានវិន័យសិស្ស A4 Landscape",children:[e.jsx(Vs,{className:"w-4 h-4 text-amber-300"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]})'
);

replaceExact(
  "plp PDF label -> ទាញយក / កែសម្រួល PDF",
  'និងទាញយកជា PDF របាយការណ៍ PLP MoEYS A4 Landscape",children:[e.jsx(Vs,{className:"w-4 h-4 text-amber-300"}),e.jsx("span",{children:"📄 កំណត់ទម្រង់ & ទាញយក PDF"})]})',
  'និងទាញយកជា PDF របាយការណ៍ PLP MoEYS A4 Landscape",children:[e.jsx(Vs,{className:"w-4 h-4 text-amber-300"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]})'
);

replaceExact(
  "plc header PDF label -> ទាញយក / កែសម្រួល PDF",
  'children:[e.jsx(Vs,{className:"w-4 h-4 text-red-200"}),e.jsx("span",{children:"កំណត់ទម្រង់ & ទាញយក PDF"})]})',
  'children:[e.jsx(Vs,{className:"w-4 h-4 text-red-200"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]})'
);

replaceExact(
  "plc card PDF label -> ទាញយក / កែសម្រួល PDF",
  'children:[e.jsx(Vs,{className:"w-3.5 h-3.5 text-red-200"}),e.jsx("span",{children:"កំណត់ទម្រង់ & ទាញយក PDF"})]})',
  'children:[e.jsx(Vs,{className:"w-3.5 h-3.5 text-red-200"}),e.jsx("span",{children:"ទាញយក / កែសម្រួល PDF"})]})'
);

// TypeScript AST parse check before writing
const sf = ts.createSourceFile("index-BwPwHqBe.js", code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
if (sf.parseDiagnostics && sf.parseDiagnostics.length > 0) {
  const first = sf.parseDiagnostics[0];
  const lc = sf.getLineAndCharacterOfPosition(first.start);
  console.error("TS Parse Error:", first.messageText, "at line", lc.line + 1, "col", lc.character + 1);
  process.exit(1);
}

fs.writeFileSync(targetPath, code, "utf8");
console.log(`[DONE] Patched ${targetPath} (${originalLen} -> ${code.length} bytes), 0 AST diagnostics.`);
