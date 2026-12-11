const fs = require("fs");
const ts = require("typescript");

const targetPath = "public/assets/index-BwPwHqBe.js";
let code = fs.readFileSync(targetPath, "utf8");
const originalLen = code.length;

function replaceExact(needle, replacement, label) {
  const idx = code.indexOf(needle);
  if (idx === -1) {
    throw new Error(`Could not find needle for: ${label}`);
  }
  if (code.indexOf(needle, idx + 1) !== -1) {
    throw new Error(`Multiple occurrences found for: ${label}`);
  }
  code = code.slice(0, idx) + replacement + code.slice(idx + needle.length);
  console.log(`✓ Patched: ${label} (at ${idx})`);
}

// 1) Upgrade $r and Gr with in-memory JSON mirror + IndexedDB fallback for large quizzes/datasets
replaceExact(
  `function $r(r,t,s){try{const a=qw(r,t),n=localStorage.getItem(a);if(n!==null)return JSON.parse(n);if(r===am||r==="២០២៥ - ២០២៦"||r==="២០២៥-២០២៦"){const i=\`\${Ede}_\${t}\`,l=localStorage.getItem(i);if(l!==null)try{const o=JSON.parse(l);try{localStorage.setItem(a,l)}catch{}return o}catch{}}}catch(a){console.warn(\`Notice loading year data for \${r}/\${t}:\`,a)}return s}`,
  `const __memYearData=(typeof window<"u"&&(window.__MEM_YEAR_DATA__=window.__MEM_YEAR_DATA__||{}))||{};async function __idbSetYearKey(k,jsonStr){try{const db=await xU();await new Promise(res=>{try{const tx=db.transaction(p1,"readwrite");tx.objectStore(p1).put({data:jsonStr,updatedAt:Date.now()},"idb_yr_"+k);tx.oncomplete=()=>res(!0);tx.onerror=()=>res(!1)}catch{res(!1)}})}catch{}}async function __idbGetYearKey(k){try{const db=await xU();return await new Promise(res=>{try{const req=db.transaction(p1,"readonly").objectStore(p1).get("idb_yr_"+k);req.onsuccess=()=>res(req.result||null);req.onerror=()=>res(null)}catch{res(null)}})}catch{return null}}function $r(r,t,s){try{const a=qw(r,t);if(Object.prototype.hasOwnProperty.call(__memYearData,a)){try{return JSON.parse(__memYearData[a])}catch{}}const n=localStorage.getItem(a);if(n!==null)return JSON.parse(n);if(r===am||r==="២០២៥ - ២០២៦"||r==="២០២៥-២០២៦"){const i=\`\${Ede}_\${t}\`,l=localStorage.getItem(i);if(l!==null)try{const o=JSON.parse(l);try{localStorage.setItem(a,l)}catch{}return o}catch{}}}catch(a){console.warn(\`Notice loading year data for \${r}/\${t}:\`,a)}return s}`,
  "$r in-memory & IDB helpers"
);

replaceExact(
  `function Gr(r,t,s){try{if(t!=="last_modified"&&typeof window<"u"&&window.__teacherAuth&&window.__teacherAuth.isLoggedIn&&window.__teacherAuth.isLoggedIn())window.__teacherAuth.scheduleSync();const a=qw(r,t);let n=s;t==="quizzes"&&Array.isArray(s)&&(n=s.filter(l=>!l.id||!String(l.id).startsWith("quiz-math-lesson")));const i=JSON.stringify(n);try{localStorage.setItem(a,i)}catch(l){if((l==null?void 0:l.name)==="QuotaExceededError"||(l==null?void 0:l.name)==="NS_ERROR_DOM_QUOTA_REACHED"||(l==null?void 0:l.code)===22||(l==null?void 0:l.code)===1014||(l==null?void 0:l.message)&&l.message.toLowerCase().includes("quota")){console.warn(\`[Storage Quota] Storage quota reached while saving \${r}/\${t}. Running automatic cleanup...\`),dU(),Hde();try{localStorage.setItem(a,i);return}catch{console.warn(\`[Storage Quota] Retrying after pruning failed for \${r}/\${t}. Keeping data active in memory.\`);return}}throw l}}catch(a){console.warn(\`Notice saving year data for \${r}/\${t}:\`,a)}}`,
  `function Gr(r,t,s){try{if(t!=="last_modified"&&typeof window<"u"&&window.__teacherAuth&&window.__teacherAuth.isLoggedIn&&window.__teacherAuth.isLoggedIn())window.__teacherAuth.scheduleSync();const a=qw(r,t);let n=s;t==="quizzes"&&Array.isArray(s)&&(n=s.filter(l=>!l.id||!String(l.id).startsWith("quiz-math-lesson")));const i=JSON.stringify(n);if(i!==void 0){__memYearData[a]=i;if(t==="quizzes"||t==="students"||t==="library_books"||t==="sub_scores"||t==="grades"||i.length>5e4){__idbSetYearKey(a,i)}}try{localStorage.setItem(a,i)}catch(l){if((l==null?void 0:l.name)==="QuotaExceededError"||(l==null?void 0:l.name)==="NS_ERROR_DOM_QUOTA_REACHED"||(l==null?void 0:l.code)===22||(l==null?void 0:l.code)===1014||(l==null?void 0:l.message)&&l.message.toLowerCase().includes("quota")){console.warn(\`[Storage Quota] Storage quota reached while saving \${r}/\${t}. Running automatic cleanup + IndexedDB backup...\`),dU(),Hde();["primary_teacher_admin_v2_quizzes","primary_teacher_admin_v2_students","primary_teacher_admin_v2_teacher","primary_teacher_admin_v2_plc"].forEach(k=>{try{localStorage.removeItem(k)}catch{}});__idbSetYearKey(a,i);try{localStorage.setItem(a,i);return}catch{try{localStorage.removeItem(a)}catch{}console.warn(\`[Storage Quota] Saved \${r}/\${t} to IndexedDB & Memory.\`);return}}throw l}}catch(a){console.warn(\`Notice saving year data for \${r}/\${t}:\`,a)}}`,
  "Gr memory + IDB overflow persistence"
);

// 2) Avoid duplicate localStorage copy for quizzes in krt
replaceExact(
  `y.useEffect(()=>{if(n){Gr(n,"quizzes",H);try{const ke=H.filter(st=>!st.id||!String(st.id).startsWith("quiz-math-lesson"));localStorage.setItem(\`\${Si}_quizzes\`,JSON.stringify(ke))}catch{}}},[H,n]),`,
  `y.useEffect(()=>{if(n){Gr(n,"quizzes",H);Gr(n,"last_modified",Date.now());try{localStorage.removeItem(\`\${Si}_quizzes\`)}catch{}}},[H,n]),`,
  "krt quizzes single persistence effect"
);

// 3) Hydrate oversized quizzes from IndexedDB on startup even when localStorage has other keys
replaceExact(
  `const bt=await uU();if(bt&&!localStorage.getItem("moeys_teacher_academic_years_list_v1")&&sw(bt).success){const Tt=Zl(n);Z(Tt,bt),Re("បានស្តារទិន្នន័យពី IndexedDB ស្វ័យប្រវត្តិ! 📲✨")}`,
  `const bt=await uU();if(bt&&!localStorage.getItem("moeys_teacher_academic_years_list_v1")&&sw(bt).success){const Tt=Zl(n);Z(Tt,bt),Re("បានស្តារទិន្នន័យពី IndexedDB ស្វ័យប្រវត្តិ! 📲✨")}else{try{const curKey=qw(n,"quizzes"),idbEntry=await __idbGetYearKey(curKey),lsRaw=localStorage.getItem(curKey);let bestArr=null;if(idbEntry&&idbEntry.data){const localLm=Number($r(n,"last_modified",0))||0;if(!lsRaw||idbEntry.updatedAt>localLm||idbEntry.data.length>lsRaw.length){bestArr=JSON.parse(idbEntry.data);__memYearData[curKey]=idbEntry.data}}if(!bestArr&&bt){const parsedBt=JSON.parse(bt),yrBundle=parsedBt&&parsedBt.bundles&&parsedBt.bundles[n];if(yrBundle&&Array.isArray(yrBundle.quizzes)){const btRaw=JSON.stringify(yrBundle.quizzes);if(!lsRaw||btRaw.length>(lsRaw.length+200)){bestArr=yrBundle.quizzes;__memYearData[curKey]=btRaw}}}if(Array.isArray(bestArr)){const h=HS(),m=bestArr.filter(ue=>!ue.id||!String(ue.id).startsWith("quiz-math-lesson")),w=new Set(m.map(ue=>ue.id)),j=(Gw||[]).filter(ue=>!String(ue.id).startsWith("quiz-math-lesson")&&!w.has(ue.id));O([...h,...j,...m])}}catch(idbErr){console.warn("IDB quiz hydration notice:",idbErr)}}`,
  "krt mount IDB quiz hydration when localStorage hits quota"
);

// 4) Upgrade Ntt: non-blocking validation + scroll-to-title + top Save button + IDB unsaved draft auto-save/restore
replaceExact(
  `,[de,Ce]=y.useState([Zc("qcm",1)]),et=Pe=>{`,
  `,[de,Ce]=y.useState([Zc("qcm",1)]),[pendingDraft,setPendingDraft]=y.useState(null);y.useEffect(()=>{let alive=!0;(async()=>{try{const rec=await __idbGetYearKey("ntt_quiz_draft_v1");if(alive&&rec&&rec.data){const dr=JSON.parse(rec.data);if(dr&&Array.isArray(dr.questions)&&(dr.questions.length>1||(dr.title&&dr.title.trim()))){setPendingDraft(dr)}}}catch{}})();return()=>{alive=!1}},[]);y.useEffect(()=>{if(T!=="editor")return;if(!d.trim()&&de.length<=1)return;const tm=setTimeout(()=>{try{__idbSetYearKey("ntt_quiz_draft_v1",JSON.stringify({id:o,title:d,subject:h,grade:w,examDuration:N,questions:de,worksheetOptions:R}))}catch{}},700);return()=>clearTimeout(tm)},[o,d,h,w,N,de,R,T]);const et=Pe=>{`,
  "Ntt auto-draft IDB hook"
);

replaceExact(
  `Me=()=>{c(null),u(""),m("ភាសាខ្មែរ"),j("ថ្នាក់ទី ៤"),B("៤៥ នាទី"),Ce([Zc("qcm",1)]),E("editor"),i("បានបើកទម្រង់បង្កើតកិច្ចការថ្មី!")}`,
  `Me=()=>{c(null),u(""),m("ភាសាខ្មែរ"),j("ថ្នាក់ទី ៤"),B("៤៥ នាទី"),Ce([Zc("qcm",1)]),E("editor"),setPendingDraft(null);try{__idbSetYearKey("ntt_quiz_draft_v1","")}catch{}i("បានបើកទម្រង់បង្កើតកិច្ចការថ្មី!")}`,
  "Ntt Me clear draft"
);

replaceExact(
  `Wt=Pe=>{var ce;if(Pe.preventDefault(),!d.trim()){i("សូមបញ្ចូលចំណងជើងកិច្ចការ ឬវិញ្ញាសា");return}const ot={id:o||\`quiz-\${Date.now()}\`,title:d.trim(),subject:h,grade:w,examDuration:N,questionCount:de.length,isPublic:!0,imageUrl:"https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=600&auto=format&fit=crop",questions:de,createdAt:o?((ce=t.find(we=>we.id===o))==null?void 0:ce.createdAt)||new Date().toISOString():new Date().toISOString(),updatedAt:new Date().toISOString(),sheetType:R.sheetType,worksheetOptions:R};s(ot),i(\`បានរក្សាទុក "\${d}" (\${de.length} សំណួរ) ក្នុងឃ្លាំងកិច្ចការដោយជោគជ័យ!\`),E("archive")};`,
  `Wt=Pe=>{var ce;if(Pe&&Pe.preventDefault&&Pe.preventDefault(),!d.trim()){E("editor"),setTimeout(()=>{const el=document.getElementById("quiz-title-input");el&&(el.scrollIntoView({behavior:"smooth",block:"center"}),el.focus())},60),i("សូមបញ្ចូលចំណងជើងវិញ្ញាសា ឬកិច្ចការជាមុនសិន!");return}const cleanQs=de.map((qItem,qIdx)=>({...qItem,id:qItem.id||qIdx+1,question:typeof qItem.question==="string"?qItem.question:""}));const ot={id:o||\`quiz-\${Date.now()}\`,title:d.trim(),subject:h,grade:w,examDuration:N,questionCount:cleanQs.length,isPublic:!0,imageUrl:"https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=600&auto=format&fit=crop",questions:cleanQs,createdAt:o?((ce=t.find(we=>we.id===o))==null?void 0:ce.createdAt)||new Date().toISOString():new Date().toISOString(),updatedAt:new Date().toISOString(),sheetType:R.sheetType,worksheetOptions:R};try{s(ot),setPendingDraft(null);try{__idbSetYearKey("ntt_quiz_draft_v1","")}catch{}i(\`បានរក្សាទុក "\${d.trim()}" (\${cleanQs.length} សំណួរ) ក្នុងឃ្លាំងកិច្ចការដោយជោគជ័យ!\`),E("archive")}catch(err){console.error("Save quiz error:",err),i("មានបញ្ហាក្នុងការរក្សាទុក សូមព្យាយាមម្តងទៀត!")}};`,
  "Ntt Wt resilient save + scroll to title"
);

// 5) Add Top Save button in Ntt toolbar (works in both editor and worksheet view) + noValidate on <form> + id on title input + draft restore banner
replaceExact(
  `T!=="archive"&&e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",onClick:ue,className:"px-3.5 py-2 bg-purple-950 hover:bg-purple-900 text-amber-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer",title:"បោះពុម្ពជាក្រដាស A4 តាមក្បួនខ្នាតផ្លូវការ",children:[e.jsx(ts,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"បោះពុម្ព A4 ផ្លូវការ"})]}),`,
  `T!=="archive"&&e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",onClick:Wt,className:"px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer",title:"រក្សាទុកវិញ្ញាសាចូលឃ្លាំង",children:[e.jsx(ea,{className:"w-3.5 h-3.5"}),e.jsxs("span",{children:["រក្សាទុក (",de.length," សំណួរ)"]})]}),e.jsxs("button",{type:"button",onClick:ue,className:"px-3.5 py-2 bg-purple-950 hover:bg-purple-900 text-amber-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer",title:"បោះពុម្ពជាក្រដាស A4 តាមក្បួនខ្នាតផ្លូវការ",children:[e.jsx(ts,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"បោះពុម្ព A4 ផ្លូវការ"})]}),`,
  "Ntt toolbar quick save button"
);

replaceExact(
  `T==="editor"&&e.jsxs("form",{onSubmit:Wt,className:"space-y-5",children:[`,
  `T==="editor"&&e.jsxs("form",{onSubmit:Wt,noValidate:!0,className:"space-y-5",children:[pendingDraft&&!o&&!d.trim()&&de.length<=1&&e.jsxs("div",{className:"bg-emerald-50 border border-emerald-300 text-emerald-950 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-xs",children:[e.jsxs("div",{className:"text-xs",children:[e.jsx("strong",{children:"មានសេចក្តីព្រាងសំណួរមិនទាន់រក្សាទុក៖ "}),e.jsx("span",{children:(pendingDraft.title||"(គ្មានចំណងជើង)")+" ("+(pendingDraft.questions?pendingDraft.questions.length:0)+" សំណួរ)"})]}),e.jsxs("div",{className:"flex items-center gap-2 shrink-0",children:[e.jsx("button",{type:"button",onClick:()=>{pendingDraft.id&&c(pendingDraft.id),u(pendingDraft.title||""),pendingDraft.subject&&m(pendingDraft.subject),pendingDraft.grade&&j(pendingDraft.grade),pendingDraft.examDuration&&B(pendingDraft.examDuration),Array.isArray(pendingDraft.questions)&&Ce(pendingDraft.questions),pendingDraft.worksheetOptions&&J({...R,...pendingDraft.worksheetOptions}),setPendingDraft(null),i("បានស្តារសេចក្តីព្រាងសំណួរមកវិញជោគជ័យ!")},className:"px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer",children:"ស្តារសេចក្តីព្រាង"}),e.jsx("button",{type:"button",onClick:()=>{setPendingDraft(null);try{__idbSetYearKey("ntt_quiz_draft_v1","")}catch{}},className:"px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-xl text-xs font-bold cursor-pointer",children:"បោះបង់"})]})]}),`,
  "Ntt form noValidate + draft restore banner"
);

replaceExact(
  `e.jsx("input",{type:"text",required:!0,value:d,onChange:Pe=>u(Pe.target.value),placeholder:"ឧ. វិញ្ញាសាប្រឡងឆមាសទី១ មុខវិជ្ជាភាសាខ្មែរ...",`,
  `e.jsx("input",{id:"quiz-title-input",type:"text",value:d,onChange:Pe=>u(Pe.target.value),placeholder:"ឧ. វិញ្ញាសាប្រឡងឆមាសទី១ មុខវិជ្ជាភាសាខ្មែរ...",`,
  "Ntt title input id"
);

// TypeScript AST syntax validation before writing
const sf = ts.createSourceFile("bundle.js", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
if (sf.parseDiagnostics && sf.parseDiagnostics.length > 0) {
  const first = sf.parseDiagnostics[0];
  const pos = sf.getLineAndCharacterOfPosition(first.start || 0);
  throw new Error(`TS Parse error at line ${pos.line + 1}, col ${pos.character + 1}: ${ts.flattenDiagnosticMessageText(first.messageText, "\n")}`);
}

fs.writeFileSync(targetPath, code, "utf8");
console.log(`✅ Successfully wrote ${targetPath} (${originalLen} -> ${code.length} bytes)`);
