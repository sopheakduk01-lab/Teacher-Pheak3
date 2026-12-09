const fs = require("fs");
const path = require("path");

const targetPath = path.join(__dirname, "../public/assets/index-BwPwHqBe.js");
let s = fs.readFileSync(targetPath, "utf8");

function replaceExact(name, search, replace) {
  const idx = s.indexOf(search);
  if (idx === -1) {
    throw new Error(`Anchor not found for [${name}]: ${search.slice(0, 140)}`);
  }
  const second = s.indexOf(search, idx + search.length);
  if (second !== -1) {
    throw new Error(`Multiple matches for [${name}]!`);
  }
  s = s.slice(0, idx) + replace + s.slice(idx + search.length);
  process.stdout.write(`[OK] ${name}\n`);
}

// 1. Default Gz options in PDF Editor
replaceExact(
  "Gz_defaults",
  `Gz={showMonthColumn:!0,showWeekColumn:!0,showHoursColumn:!0,showObjectiveColumn:!0,showTopicsList:!0,showBookPages:!0,showCompetencies:!0,showNotesSection:!0,showAnswerKey:!0,showCoverPage:!0,showStudentBox:!0,studentBoxStyle:"compact_grid"}`,
  `Gz={showMonthColumn:!0,showWeekColumn:!0,showHoursColumn:!0,showObjectiveColumn:!0,showTopicsList:!0,showBookPages:!0,showCompetencies:!0,showNotesSection:!0,showAnswerKey:!0,showProblemHints:!1,showCoverPage:!0,showStudentBox:!0,studentBoxStyle:"compact_grid"}`
);

// 2. Sync showAnswerKey and showProblemHints from worksheetOptions when opening PDF Editor for a quiz
replaceExact(
  "PdfEditor_sync_quiz_opts",
  `if(r&&s==="quiz"){const _isEx=_khmIsPeriodExam(c,a);setCoverTheme("auto_subject"),De(ne=>({...ne,showCoverPage:!_isEx,showStudentBox:_isEx?!0:c&&c.worksheetOptions&&c.worksheetOptions.showStudentBox!==void 0?c.worksheetOptions.showStudentBox:!0,studentBoxStyle:(c&&c.worksheetOptions&&c.worksheetOptions.studentBoxStyle)||ne.studentBoxStyle||"compact_grid"}))}`,
  `if(r&&s==="quiz"){const _isEx=_khmIsPeriodExam(c,a);setCoverTheme("auto_subject"),De(ne=>({...ne,showAnswerKey:!!(c&&c.worksheetOptions&&c.worksheetOptions.showAnswerKey),showProblemHints:!!(c&&c.worksheetOptions&&c.worksheetOptions.showProblemHints),showCoverPage:!_isEx,showStudentBox:_isEx?!0:c&&c.worksheetOptions&&c.worksheetOptions.showStudentBox!==void 0?c.worksheetOptions.showStudentBox:!0,studentBoxStyle:(c&&c.worksheetOptions&&c.worksheetOptions.studentBoxStyle)||ne.studentBoxStyle||"compact_grid"}))}`
);

// 3. Pass showProblemHints into _pOpts in PDF HTML & React
replaceExact(
  "PdfEditor_pOpts_html",
  `examSession:(_r.worksheetOptions&&_r.worksheetOptions.examSession)||(_r.worksheetOptions&&_r.worksheetOptions.customDate)||"",showAnswerKey:!!Ie.showAnswerKey,showStudentBox:Ie.showStudentBox!==!1,showPoints:!0`,
  `examSession:(_r.worksheetOptions&&_r.worksheetOptions.examSession)||(_r.worksheetOptions&&_r.worksheetOptions.customDate)||"",showAnswerKey:!!Ie.showAnswerKey,showProblemHints:!!Ie.showProblemHints,showStudentBox:Ie.showStudentBox!==!1,showPoints:!0`
);

replaceExact(
  "PdfEditor_pOpts_react",
  `examSession:(c.worksheetOptions&&c.worksheetOptions.examSession)||(c.worksheetOptions&&c.worksheetOptions.customDate)||"",showAnswerKey:!!Ie.showAnswerKey,showStudentBox:Ie.showStudentBox!==!1,showPoints:!0`,
  `examSession:(c.worksheetOptions&&c.worksheetOptions.examSession)||(c.worksheetOptions&&c.worksheetOptions.customDate)||"",showAnswerKey:!!Ie.showAnswerKey,showProblemHints:!!Ie.showProblemHints,showStudentBox:Ie.showStudentBox!==!1,showPoints:!0`
);

// 4. Add sidebar toggle in PDF Editor for showing problem hints & step rubric on student PDF
replaceExact(
  "PdfEditor_sidebar_toggle",
  `children:[e.jsx(hs,{className:"w-3.5 h-3.5 text-emerald-600"}),"បង្ហាញចម្លើយ"]}),e.jsx("input",{type:"checkbox",checked:!!Ie.showAnswerKey,onChange:ne=>Fe("showAnswerKey",ne.target.checked),className:"w-4 h-4 accent-purple-700 rounded"})]})]})`,
  `children:[e.jsx(hs,{className:"w-3.5 h-3.5 text-emerald-600"}),"បង្ហាញចម្លើយ"]}),e.jsx("input",{type:"checkbox",checked:!!Ie.showAnswerKey,onChange:ne=>Fe("showAnswerKey",ne.target.checked),className:"w-4 h-4 accent-purple-700 rounded"})]}),e.jsxs("label",{className:"col-span-2 flex items-center justify-between p-2 rounded-xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 cursor-pointer text-xs",children:[e.jsx("span",{className:"font-medium text-sky-900 dark:text-sky-200",children:"បង្ហាញទិន្នន័យប្រធាន & ជំហានចំណោទ (សិស្ស)"}),e.jsx("input",{type:"checkbox",checked:!!Ie.showProblemHints,onChange:ne=>Fe("showProblemHints",ne.target.checked),className:"w-4 h-4 accent-sky-700 rounded"})]})]})`
);

// 5. Upgrade non-period PDF HTML export renderer (writingLines, writingLineHeight, 2-col problem solving, guard givenInfo & step rubric)
replaceExact(
  "PdfEditor_html_nonperiod_render",
  `Ue.type==="short_answer"||Ue.type==="essay"?ks=\`
                  \${Ue.type==="essay"&&Ue.essayRubric?\`<div style="margin-top: 10px; margin-left: 25px; padding: 6px 10px; background-color: #f8fafc; border-left: 3px solid \${_e}; font-size: 0.85em; color: #334155;"><strong>លក្ខណៈវិនិច្ឆ័យ ៖</strong> \${Ue.essayRubric}</div>\`:""}
                  \${Array.from({length:Ue.type==="essay"?Math.max(3,Math.min(12,Number(Ue.writingLines)||5)):2}).map(()=>\`<div style="margin-top: 10px; border-bottom: 1.5px dotted #cbd5e1; height: 30px; margin-left: 25px;"></div>\`).join("")}
                \`:Ue.type==="problem_solving"?ks=\`
                  \${Ue.givenInfo?\`<div style="margin-top: 10px; margin-left: 25px; padding: 8px 12px; background-color: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; font-size: 0.9em; color: #0c4a6e;"><strong>ទិន្នន័យប្រធាន ៖</strong> \${Ue.givenInfo}</div>\`:""}
                  <div style="margin-top: 8px; margin-left: 25px; font-size: 0.85em; color: #334155; display: flex; flex-wrap: wrap; gap: 6px;">
                    <strong style="color:#0369a1;">ពិន្ទុតាមជំហាន ៖</strong>
                    \${(Ue.problemSteps||[]).map((Xs,xn)=>\`<span style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:5px;padding:1px 6px;">\${xn+1}. \${Xs.label||""} (\${Xs.pts??.5}ព.)</span>\`).join("")}
                  </div>
                  <div style="margin-top: 10px; margin-left: 25px; padding: 10px; border: 1px dashed #94a3b8; border-radius: 8px;">
                    <div style="border-bottom: 1.5px dotted #cbd5e1; height: 28px;"></div>
                    <div style="border-bottom: 1.5px dotted #cbd5e1; height: 28px; margin-top: 6px;"></div>
                    <div style="border-bottom: 1.5px dotted #cbd5e1; height: 28px; margin-top: 6px;"></div>
                    <div style="margin-top: 10px; font-weight: bold; font-size: 0.9em;">ឆ្លើយថា ៖ ..................................................... (កុំភ្លេចខ្នាត)</div>
                  </div>
                \`:Ue.type==="pisa"?ks=\`
                  <div style="margin-top: 12px; padding: 15px; background-color: #f1f5f9; border-left: 4px solid \${_e}; border-radius: 0 10px 10px 0; font-size: 0.95em; line-height: 1.7; margin-left: 25px;">
                    \${Ue.pisaContext}
                  </div>
                  <div style="margin-top: 15px; margin-left: 25px; display: flex; flex-direction: column; gap: 15px;">
                    \${(ja=Ue.pisaParts)==null?void 0:ja.map((Xs,xn)=>\`
                      <div style="padding: 10px; background-color: white; border: 1px dashed #e2e8f0; border-radius: 8px;">
                        <strong style="color: \${_e};">សំណួរទី \${Ir+1}.\${xn+1}៖</strong> \${Xs.prompt}
                        <div style="margin-top: 10px; border-bottom: 1px dotted #cbd5e1; height: 30px;"></div>
                      </div>
                    \`).join("")}
                  </div>
                \`:Ue.type==="reading_comprehension"&&(ks=\`
                  <div style="margin-top: 12px; padding: 15px; border: 1.5px solid \${_e}30; border-radius: 12px; background-color: #fff; margin-left: 25px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
                    <div style="font-family: \${He}; font-weight: bold; text-align: center; margin-bottom: 12px; color: \${_e}; text-decoration: underline;">\${Ue.passageTitle}</div>
                    <div style="font-size: 0.95em; line-height: 1.8; white-space: pre-line; color: #334155;">\${Ue.passageText}</div>
                  </div>
                  <div style="margin-top: 20px; margin-left: 25px; display: flex; flex-direction: column; gap: 15px;">
                    \${(ns=Ue.passageQuestions)==null?void 0:ns.map((Xs,xn)=>\`
                      <div style="padding: 10px; background-color: #f8fafc; border-radius: 8px; border: 1px solid #f1f5f9;">
                        <strong style="color: \${_e};">សំណួរទី \${Ir+1}.\${xn+1}៖</strong> \${Xs.question}\${Xs.level?\` <span style="font-size:0.78em;background:#eef2ff;color:#3730a3;padding:1px 6px;border-radius:4px;">\${Xs.level==="literal"?"កម្រិតងាយ":Xs.level==="inferential"?"កម្រិតវិភាគ":"សីលធម៌"}</span>\`:""}
                        <div style="margin-top: 10px; border-bottom: 1.5px dotted #cbd5e1; height: 30px;"></div>
                      </div>
                    \`).join("")}
                  </div>
                \`)`,
  `(()=>{const _wL=d=>Math.max(1,Math.min(30,Number(Ue.writingLines)||d)),_wH=Math.max(20,Math.min(56,Number(Ue.writingLineHeight)||28)),_mkL=cnt=>Array.from({length:cnt}).map(()=>\`<div style="border-bottom: 1.5px dotted #94a3b8; height: \${_wH}px;"></div>\`).join(""),_showProb=!!(Ie.showAnswerKey||Ie.showProblemHints||Ue.showHintsOnSheet),_ps=Array.isArray(Ue.problemSteps)&&Ue.problemSteps.length?Ue.problemSteps:[{label:"សរសេរប្រមាណវិធី / គំនិតដោះស្រាយ",pts:.5},{label:"គណនា និងលទ្ធផលចុងក្រោយ + ខ្នាត",pts:.5}];if(Ue.type==="reorder_words"){ks=\`<div style="margin-top:10px;margin-left:25px;"><div style="font-size:0.9em;color:#334155;margin-bottom:4px;">ពាក្យរាយប៉ាយ ៖ \${(Ue.words||[]).join(" / ")}</div>\${Ie.showAnswerKey?\`<div style="color:#065f46;font-weight:bold;">✔ \${Ue.correctSentence||""}</div>\`:_mkL(_wL(2))}</div>\`}else if(Ue.type==="short_answer"||Ue.type==="essay"){ks=\`\${Ue.type==="essay"&&Ue.essayOutline&&Ue.includeOutlineOnSheet!==!1?\`<div style="margin-top:8px;margin-left:25px;padding:8px 10px;background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;font-size:0.88em;color:#1e293b;white-space:pre-line;line-height:1.55;"><strong>គម្រោងតែង ៖</strong><br/>\${Ue.essayOutline}</div>\`:""}\${Ue.type==="essay"&&Ue.essayRubric?\`<div style="margin-top: 8px; margin-left: 25px; padding: 6px 10px; background-color: #f8fafc; border-left: 3px solid \${_e}; font-size: 0.85em; color: #334155;"><strong>លក្ខណៈវិនិច្ឆ័យ ៖</strong> \${Ue.essayRubric}</div>\`:""}\${Ie.showAnswerKey&&Ue.correctAnswer?\`<div style="margin-top:8px;margin-left:25px;padding:8px 10px;background-color:#ecfdf5;border:1px solid #10b981;border-radius:8px;font-size:0.9em;color:#065f46;"><strong>គន្លឹះចម្លើយ ៖</strong> \${Ue.correctAnswer}</div>\`:\`<div style="margin-top:8px;margin-left:25px;">\${_mkL(_wL(Ue.type==="essay"?6:2))}</div>\`}\`}else if(Ue.type==="problem_solving"){ks=\`\${_showProb&&Ue.givenInfo?\`<div style="margin-top: 8px; margin-left: 25px; padding: 6px 10px; background-color: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; font-size: 0.9em; color: #0c4a6e;"><strong>ទិន្នន័យប្រធាន ៖</strong> \${Ue.givenInfo}</div>\`:""}\${_showProb?\`<div style="margin-top: 6px; margin-left: 25px; font-size: 0.85em; color: #334155; display: flex; flex-wrap: wrap; gap: 6px;"><strong style="color:#0369a1;">ពិន្ទុតាមជំហាន ៖</strong>\${_ps.map((Xs,xn)=>\`<span style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:5px;padding:1px 6px;">\${xn+1}. \${Xs.label||""} (\${Xs.pts??.5}ព.)</span>\`).join("")}</div>\`:""}\${Ie.showAnswerKey?\`<table style="width:calc(100% - 25px);margin-left:25px;margin-top:8px;border-collapse:collapse;table-layout:fixed;border:1.5px solid #10b981;background-color:#ecfdf5;font-size:0.9em;color:#065f46;"><colgroup><col style="width:42%"/><col style="width:58%"/></colgroup><thead><tr style="background-color:#d1fae5;"><th style="border-right:1.5px solid #10b981;border-bottom:1.5px solid #10b981;padding:4px 8px;text-align:center;">ប្រមាណវិធី</th><th style="border-bottom:1.5px solid #10b981;padding:4px 8px;text-align:center;">របៀបឆ្លើយ</th></tr></thead><tbody><tr><td style="border-right:1.5px solid #10b981;padding:6px 8px;vertical-align:top;font-family:monospace;">\${_ps.map((Xs,xn)=>\`<div style="margin-bottom:4px;">\${xn+1}. \${Xs.formula||"—"}</div>\`).join("")}</td><td style="padding:6px 8px;vertical-align:top;">\${_ps.map((Xs,xn)=>\`<div style="margin-bottom:3px;"><strong>ជំហាន \${xn+1} (\${Math.round(Number(Xs.pts??.5)*100)/100}ព.) ៖</strong> \${Xs.label||""}\${Xs.unit?\` (\${Xs.unit})\`:""}</div>\`).join("")}\${Ue.correctAnswer?\`<div style="margin-top:5px;border-top:1px dashed #34d399;padding-top:4px;font-weight:bold;">✔ ឆ្លើយថា ៖ \${Ue.correctAnswer}</div>\`:""}</td></tr></tbody></table>\`:\`<table style="width:calc(100% - 25px);margin-left:25px;margin-top:8px;border-collapse:collapse;table-layout:fixed;border:1.5px solid #334155;background-color:#ffffff;font-size:0.9em;color:#0f172a;"><colgroup><col style="width:42%"/><col style="width:58%"/></colgroup><thead><tr style="background-color:#f1f5f9;"><th style="border-right:1.5px solid #334155;border-bottom:1.5px solid #334155;padding:4px 8px;text-align:center;color:#1e293b;">ប្រមាណវិធី</th><th style="border-bottom:1.5px solid #334155;padding:4px 8px;text-align:center;color:#1e293b;">របៀបឆ្លើយ</th></tr></thead><tbody><tr><td style="border-right:1.5px solid #334155;padding:8px;vertical-align:top;">\${_mkL(_wL(4))}</td><td style="padding:8px;vertical-align:top;">\${_mkL(_wL(4))}<div style="margin-top:10px;font-weight:bold;font-size:0.95em;">ឆ្លើយថា ៖ .............................................. (កុំភ្លេចខ្នាត)</div></td></tr></tbody></table>\`}\`}else if(Ue.type==="pisa"){ks=\`<div style="margin-top: 12px; padding: 15px; background-color: #f1f5f9; border-left: 4px solid \${_e}; border-radius: 0 10px 10px 0; font-size: 0.95em; line-height: 1.7; margin-left: 25px;">\${Ue.pisaContext}</div><div style="margin-top: 15px; margin-left: 25px; display: flex; flex-direction: column; gap: 15px;">\${((ja=Ue.pisaParts)==null?void 0:ja.map((Xs,xn)=>\`<div style="padding: 10px; background-color: white; border: 1px dashed #e2e8f0; border-radius: 8px;"><strong style="color: \${_e};">សំណួរទី \${Ir+1}.\${xn+1}៖</strong> \${Xs.prompt}\${Ie.showAnswerKey&&Xs.sampleAnswer?\`<div style="margin-top:6px;color:#065f46;font-weight:bold;">✔ \${Xs.sampleAnswer}</div>\`:_mkL(_wL(2))}</div>\`).join(""))||_mkL(_wL(3))}</div>\`}else if(Ue.type==="reading_comprehension"){ks=\`<div style="margin-top: 12px; padding: 15px; border: 1.5px solid \${_e}30; border-radius: 12px; background-color: #fff; margin-left: 25px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);"><div style="font-family: \${He}; font-weight: bold; text-align: center; margin-bottom: 12px; color: \${_e}; text-decoration: underline;">\${Ue.passageTitle||""}</div><div style="font-size: 0.95em; line-height: 1.8; white-space: pre-line; color: #334155;">\${Ue.passageText||""}</div></div><div style="margin-top: 20px; margin-left: 25px; display: flex; flex-direction: column; gap: 15px;">\${((ns=Ue.passageQuestions)==null?void 0:ns.map((Xs,xn)=>\`<div style="padding: 10px; background-color: #f8fafc; border-radius: 8px; border: 1px solid #f1f5f9;"><strong style="color: \${_e};">សំណួរទី \${Ir+1}.\${xn+1}៖</strong> \${Xs.question}\${Xs.level?\` <span style="font-size:0.78em;background:#eef2ff;color:#3730a3;padding:1px 6px;border-radius:4px;">\${Xs.level==="literal"?"កម្រិតងាយ":Xs.level==="inferential"?"កម្រិតវិភាគ":"សីលធម៌"}</span>\`:""}\${Ie.showAnswerKey&&Xs.answer?\`<div style="margin-top:6px;color:#065f46;font-weight:bold;">✔ \${Xs.answer}</div>\`:_mkL(_wL(2))}</div>\`).join(""))||_mkL(_wL(2))}</div>\`}})()`
);

// 6. Upgrade non-period PDF React Preview renderer
replaceExact(
  "PdfEditor_react_nonperiod_render",
  `ne.type==="problem_solving"?e.jsxs("div",{className:"pl-8 pt-1 space-y-1.5 text-xs",children:[ne.givenInfo&&e.jsxs("div",{className:"p-2 bg-sky-50 border border-sky-200 rounded-lg text-sky-950",children:[e.jsx("strong",{children:"ទិន្នន័យប្រធាន ៖ "}),ne.givenInfo]}),e.jsx("div",{className:"flex flex-wrap gap-1.5",children:(ne.problemSteps||[]).map((_st,_si)=>e.jsxs("span",{className:"px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px]",children:[_si+1,". ",_st.label," (",_st.pts??.5,"ព.)"]},_si))}),e.jsxs("div",{className:"border border-dashed border-slate-300 rounded-lg p-2 space-y-2",children:[e.jsx("div",{className:"border-b border-dotted border-slate-300 h-4"}),e.jsx("div",{className:"border-b border-dotted border-slate-300 h-4"}),e.jsx("div",{className:"font-bold text-slate-700 text-[11px]",children:"ឆ្លើយថា ៖ ........................................ (ខ្នាត)"})]})]}):ne.type==="reading_comprehension"?e.jsxs("div",{className:"pl-8 pt-1 space-y-2 text-xs",children:[ne.passageText&&e.jsxs("div",{className:"p-2.5 bg-indigo-50/60 border border-indigo-200 rounded-lg text-slate-800",children:[ne.passageTitle&&e.jsx("div",{className:"font-bold text-indigo-950 mb-1",children:ne.passageTitle}),e.jsx("p",{className:"leading-relaxed",children:ne.passageText})]}),(ne.passageQuestions||[]).map((_pq,_pi)=>e.jsxs("div",{className:"space-y-1",children:[e.jsxs("div",{className:"font-semibold text-slate-800",children:[_pi+1,". ",_pq.question,_pq.level&&e.jsx("span",{className:"ml-1.5 px-1.5 py-0.5 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded text-[10px]",children:_pq.level==="literal"?"កម្រិតងាយ":_pq.level==="inferential"?"កម្រិតវិភាគ":"សីលធម៌"})]}),e.jsx("div",{className:"border-b border-dotted border-slate-300 h-4"})]},_pi))]}):ne.type==="essay"?e.jsxs("div",{className:"pl-8 pt-1 space-y-1.5 text-xs",children:[ne.essayRubric&&e.jsxs("div",{className:"p-2 bg-slate-50 border-l-3 border-emerald-600 text-[11px] text-slate-700",children:[e.jsx("strong",{children:"លក្ខណៈវិនិច្ឆ័យ ៖ "}),ne.essayRubric]}),Array.from({length:Math.max(3,Math.min(12,Number(ne.writingLines)||4))}).map((_u,_li)=>e.jsx("div",{className:"border-b border-dotted border-slate-300 h-4"},_li))]})`,
  `["problem_solving","reading_comprehension","essay","short_answer","reorder_words","pisa"].includes(ne.type)?(()=>{const _wL=d=>Math.max(1,Math.min(30,Number(ne.writingLines)||d)),_wH=Math.max(20,Math.min(56,Number(ne.writingLineHeight)||28)),_mkR=cnt=>Array.from({length:cnt}).map((_u,_li)=>e.jsx("div",{className:"border-b border-dotted border-slate-400",style:{height:_wH+"px"}},_li)),_showProb=!!(Ie.showAnswerKey||Ie.showProblemHints||ne.showHintsOnSheet),_ps=Array.isArray(ne.problemSteps)&&ne.problemSteps.length?ne.problemSteps:[{label:"សរសេរប្រមាណវិធី / គំនិតដោះស្រាយ",pts:.5},{label:"គណនា និងលទ្ធផលចុងក្រោយ + ខ្នាត",pts:.5}];return ne.type==="problem_solving"?e.jsxs("div",{className:"pl-8 pt-1 space-y-2 text-xs",children:[_showProb&&ne.givenInfo&&e.jsxs("div",{className:"p-2 bg-sky-50 border border-sky-200 rounded-lg text-sky-950",children:[e.jsx("strong",{children:"ទិន្នន័យប្រធាន ៖ "}),ne.givenInfo]}),_showProb&&e.jsxs("div",{className:"flex flex-wrap gap-1.5",children:[e.jsx("span",{className:"font-bold text-sky-800",children:"ពិន្ទុតាមជំហាន ៖"}),_ps.map((_st,_si)=>e.jsxs("span",{className:"px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px]",children:[_si+1,". ",_st.label," (",_st.pts??.5,"ព.)"]},_si))]}),Ie.showAnswerKey?e.jsxs("div",{className:"border-2 border-emerald-500 rounded-xl overflow-hidden bg-emerald-50/40",children:[e.jsxs("div",{className:"grid grid-cols-12 bg-emerald-100/80 border-b border-emerald-400 font-bold text-emerald-950 text-[11px]",children:[e.jsx("div",{className:"col-span-5 px-2.5 py-1.5 border-r border-emerald-400 text-center",children:"ប្រមាណវិធី"}),e.jsx("div",{className:"col-span-7 px-2.5 py-1.5 text-center",children:"របៀបឆ្លើយ"})]}),e.jsxs("div",{className:"grid grid-cols-12",children:[e.jsx("div",{className:"col-span-5 p-2.5 border-r border-emerald-300 font-mono text-[11px] text-emerald-900 space-y-1",children:_ps.map((_st,_si)=>e.jsxs("div",{children:[_si+1,". ",_st.formula||"—"]},_si))}),e.jsxs("div",{className:"col-span-7 p-2.5 text-[11px] text-emerald-950 space-y-1",children:[_ps.map((_st,_si)=>e.jsxs("div",{children:[e.jsxs("strong",{children:["ជំហាន ",_si+1," (",Math.round(Number(_st.pts??.5)*100)/100,"ព.) ៖ "]}),_st.label,_st.unit?" ("+_st.unit+")":""]},_si)),ne.correctAnswer&&e.jsxs("div",{className:"pt-1 mt-1 border-t border-dashed border-emerald-400 font-bold text-emerald-900",children:["✔ ឆ្លើយថា ៖ ",ne.correctAnswer]})]})]})]}):e.jsxs("div",{className:"border-2 border-slate-700 rounded-xl overflow-hidden bg-white",children:[e.jsxs("div",{className:"grid grid-cols-12 bg-slate-100 border-b border-slate-700 font-bold text-slate-800 text-[11px]",children:[e.jsx("div",{className:"col-span-5 px-2.5 py-1.5 border-r border-slate-700 text-center",children:"ប្រមាណវិធី"}),e.jsx("div",{className:"col-span-7 px-2.5 py-1.5 text-center",children:"របៀបឆ្លើយ"})]}),e.jsxs("div",{className:"grid grid-cols-12",children:[e.jsx("div",{className:"col-span-5 p-2.5 border-r border-slate-700",children:_mkR(_wL(4))}),e.jsxs("div",{className:"col-span-7 p-2.5",children:[_mkR(_wL(4)),e.jsx("div",{className:"font-bold text-slate-800 text-[11px] pt-2",children:"ឆ្លើយថា ៖ ........................................ (កុំភ្លេចខ្នាត)"})]})]})]})]}):ne.type==="reading_comprehension"?e.jsxs("div",{className:"pl-8 pt-1 space-y-2 text-xs",children:[ne.passageText&&e.jsxs("div",{className:"p-2.5 bg-indigo-50/60 border border-indigo-200 rounded-lg text-slate-800",children:[ne.passageTitle&&e.jsx("div",{className:"font-bold text-indigo-950 mb-1",children:ne.passageTitle}),e.jsx("p",{className:"leading-relaxed",children:ne.passageText})]}),(ne.passageQuestions||[]).map((_pq,_pi)=>e.jsxs("div",{className:"space-y-1",children:[e.jsxs("div",{className:"font-semibold text-slate-800",children:[_pi+1,". ",_pq.question,_pq.level&&e.jsx("span",{className:"ml-1.5 px-1.5 py-0.5 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded text-[10px]",children:_pq.level==="literal"?"កម្រិតងាយ":_pq.level==="inferential"?"កម្រិតវិភាគ":"សីលធម៌"})]}),Ie.showAnswerKey&&_pq.answer?e.jsxs("div",{className:"text-emerald-800 font-bold",children:["✔ ",_pq.answer]}):e.jsx("div",{children:_mkR(_wL(2))})]},_pi))]}):ne.type==="essay"?e.jsxs("div",{className:"pl-8 pt-1 space-y-1.5 text-xs",children:[ne.essayOutline&&ne.includeOutlineOnSheet!==!1&&e.jsxs("div",{className:"p-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-800 whitespace-pre-line",children:[e.jsx("div",{className:"font-bold mb-0.5",children:"គម្រោងតែង ៖"}),ne.essayOutline]}),ne.essayRubric&&e.jsxs("div",{className:"p-2 bg-slate-50 border-l-3 border-emerald-600 text-[11px] text-slate-700",children:[e.jsx("strong",{children:"លក្ខណៈវិនិច្ឆ័យ ៖ "}),ne.essayRubric]}),Ie.showAnswerKey&&ne.correctAnswer?e.jsxs("div",{className:"p-2 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-900 font-bold",children:["គន្លឹះចម្លើយ ៖ ",ne.correctAnswer]}):e.jsx("div",{children:_mkR(_wL(6))})]}):ne.type==="short_answer"?e.jsx("div",{className:"pl-8 pt-1 text-xs",children:Ie.showAnswerKey&&ne.correctAnswer?e.jsxs("div",{className:"text-emerald-800 font-bold",children:["✔ ",ne.correctAnswer]}):_mkR(_wL(2))}):ne.type==="reorder_words"?e.jsxs("div",{className:"pl-8 pt-1 space-y-1 text-xs",children:[e.jsxs("div",{className:"text-slate-600",children:["ពាក្យរាយប៉ាយ ៖ ",(ne.words||[]).join(" / ")]}),Ie.showAnswerKey&&ne.correctSentence?e.jsxs("div",{className:"text-emerald-800 font-bold",children:["✔ ",ne.correctSentence]}):_mkR(_wL(2))]}):ne.type==="pisa"?e.jsxs("div",{className:"pl-8 pt-1 space-y-2 text-xs",children:[ne.pisaContext&&e.jsx("div",{className:"p-2 bg-slate-50 border-l-4 border-indigo-800",children:ne.pisaContext}),(ne.pisaParts||[]).map((_pp,_pi)=>e.jsxs("div",{className:"space-y-1",children:[e.jsxs("div",{className:"font-semibold",children:[_pi+1,". ",_pp.prompt]}),Ie.showAnswerKey&&_pp.sampleAnswer?e.jsxs("div",{className:"text-emerald-800 font-bold",children:["✔ ",_pp.sampleAnswer]}):e.jsx("div",{children:_mkR(_wL(2))})]},_pi))]}):null})()`
);

// 7. Guard J6 problem_solving givenInfo & rubric
replaceExact(
  "J6_problem_hints_guard",
  `G.givenInfo&&e.jsxs("div",{className:"p-2 bg-sky-50 border border-sky-200 rounded-lg text-[11px] text-sky-950",children:[e.jsx("strong",{children:"ទិន្នន័យប្រធាន ៖ "}),G.givenInfo]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-1.5 text-[10.5px]",children:[e.jsx("span",{className:"font-bold text-sky-800",children:"ពិន្ទុតាមជំហាន ៖"}),_pSteps.map((_st,_si)=>e.jsxs("span",{className:"px-2 py-0.5 bg-slate-100 border border-slate-300 rounded text-slate-700 font-medium",children:[_si+1,". ",_st.label," (",_st.pts??.5,"ព.)"]},_si))]})`,
  `(l.showAnswerKey||l.showProblemHints||G.showHintsOnSheet)&&G.givenInfo&&e.jsxs("div",{className:"p-2 bg-sky-50 border border-sky-200 rounded-lg text-[11px] text-sky-950",children:[e.jsx("strong",{children:"ទិន្នន័យប្រធាន ៖ "}),G.givenInfo]}),(l.showAnswerKey||l.showProblemHints||G.showHintsOnSheet)&&e.jsxs("div",{className:"flex flex-wrap items-center gap-1.5 text-[10.5px]",children:[e.jsx("span",{className:"font-bold text-sky-800",children:"ពិន្ទុតាមជំហាន ៖"}),_pSteps.map((_st,_si)=>e.jsxs("span",{className:"px-2 py-0.5 bg-slate-100 border border-slate-300 rounded text-slate-700 font-medium",children:[_si+1,". ",_st.label," (",_st.pts??.5,"ព.)"]},_si))]})`
);

// 8. Guard F_ problem_solving givenInfo & rubric
replaceExact(
  "F_problem_hints_guard",
  `\${r.givenInfo?\`<div style="background-color: #f0f9ff; border: 1px solid #bae6fd; border-radius: 6px; padding: 4px 8px; font-size: 9pt; color: #0c4a6e; margin-bottom: 5px;"><strong>ទិន្នន័យប្រធាន ៖</strong> \${r.givenInfo}</div>\`:""}
        <div style="font-size: 8pt; color: #334155; margin-bottom: 5px;"><strong style="color: #0369a1;">ពិន្ទុតាមជំហាន ៖</strong> \${_rub}</div>`,
  `\${(s.showAnswerKey||s.showProblemHints||r.showHintsOnSheet)&&r.givenInfo?\`<div style="background-color: #f0f9ff; border: 1px solid #bae6fd; border-radius: 6px; padding: 4px 8px; font-size: 9pt; color: #0c4a6e; margin-bottom: 5px;"><strong>ទិន្នន័យប្រធាន ៖</strong> \${r.givenInfo}</div>\`:""}
        \${(s.showAnswerKey||s.showProblemHints||r.showHintsOnSheet)?\`<div style="font-size: 8pt; color: #334155; margin-bottom: 5px;"><strong style="color: #0369a1;">ពិន្ទុតាមជំហាន ៖</strong> \${_rub}</div>\`:""}`
);

// 9. Ntt default options R: add showProblemHints: false
replaceExact(
  "Ntt_R_defaults",
  `totalScore:"១០ ពិន្ទុ",showAnswerKey:!1,showStudentBox:!0`,
  `totalScore:"១០ ពិន្ទុ",showAnswerKey:!1,showProblemHints:!1,showStudentBox:!0`
);

// 10. Ntt helper toggleProbHintsSheet
replaceExact(
  "Ntt_helper_toggleProbHintsSheet",
  `setProbGiven=(Pe,ot)=>{const ce=[...de];ce[Pe].givenInfo=ot,Ce(ce)}`,
  `setProbGiven=(Pe,ot)=>{const ce=[...de];ce[Pe].givenInfo=ot,Ce(ce)},toggleProbHintsSheet=Pe=>{const ce=[...de];ce[Pe].showHintsOnSheet=!ce[Pe].showHintsOnSheet,Ce(ce)}`
);

// 11. Ntt problem_solving editor checkbox for showing hints on student sheet
replaceExact(
  "Ntt_prob_editor_toggle",
  `children:[e.jsx("label",{className:"block font-bold text-slate-800 text-xs mb-1",children:"ទិន្នន័យប្រធានចំណោទ (Given Data)៖"}),e.jsx("input",{type:"text",value:Pe.givenInfo||"",onChange:Rt=>setProbGiven(ot,Rt.target.value),placeholder:"ឧ. បណ្តោយ L = ៣០ ម., ទទឹង W = ១៨ ម.",className:"w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs font-medium text-sky-950 focus:ring-1 focus:ring-sky-500 focus:outline-none"})]})`,
  `children:[e.jsx("label",{className:"block font-bold text-slate-800 text-xs mb-1",children:"ទិន្នន័យប្រធានចំណោទ (Given Data — សម្រាប់គ្រូ និងកំណែ)៖"}),e.jsx("input",{type:"text",value:Pe.givenInfo||"",onChange:Rt=>setProbGiven(ot,Rt.target.value),placeholder:"ឧ. បណ្តោយ L = ៣០ ម., ទទឹង W = ១៨ ម.",className:"w-full bg-white border border-sky-200 rounded-xl px-3 py-2 text-xs font-medium text-sky-950 focus:ring-1 focus:ring-sky-500 focus:outline-none"}),e.jsxs("label",{className:"inline-flex items-center gap-2 mt-2 text-[11px] font-bold text-sky-900 cursor-pointer select-none bg-white border border-sky-200 rounded-lg px-2.5 py-1.5",children:[e.jsx("input",{type:"checkbox",checked:!!Pe.showHintsOnSheet,onChange:()=>toggleProbHintsSheet(ot),className:"rounded text-sky-700 focus:ring-sky-500"}),e.jsx("span",{children:"បង្ហាញ «ទិន្នន័យប្រធាន & ពិន្ទុតាមជំហាន» លើក្រដាសសិស្ស (បើមិនគូស = បង្ហាញតែលើសន្លឹកកំណែគ្រូ)"})]})]})`
);

// 12. Ntt worksheet preview toolbar checkbox for R.showProblemHints
replaceExact(
  "Ntt_worksheet_toolbar_toggle",
  `children:[e.jsx("input",{type:"checkbox",checked:R.showPoints,onChange:Pe=>J({...R,showPoints:Pe.target.checked}),className:"rounded text-purple-600 focus:ring-purple-500"}),e.jsx("span",{children:"បង្ហាញពិន្ទុលើសំណួរ"})]})`,
  `children:[e.jsx("input",{type:"checkbox",checked:R.showPoints,onChange:Pe=>J({...R,showPoints:Pe.target.checked}),className:"rounded text-purple-600 focus:ring-purple-500"}),e.jsx("span",{children:"បង្ហាញពិន្ទុលើសំណួរ"})]}),e.jsxs("label",{className:"flex items-center gap-1.5 cursor-pointer select-none",children:[e.jsx("input",{type:"checkbox",checked:!!R.showProblemHints,onChange:Pe=>J({...R,showProblemHints:Pe.target.checked}),className:"rounded text-sky-600 focus:ring-sky-500"}),e.jsx("span",{children:"បង្ហាញទិន្នន័យ & ជំហានចំណោទ (សិស្ស)"})]})`
);

fs.writeFileSync(targetPath, s, "utf8");
console.log("Successfully patched PDF Editor & problem hints visibility! Size:", (s.length / 1024).toFixed(1), "KB");
