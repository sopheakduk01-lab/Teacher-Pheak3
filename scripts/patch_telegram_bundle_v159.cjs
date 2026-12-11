const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const bundlePath = path.join(process.cwd(), "public/assets/index-BwPwHqBe.js");
let src = fs.readFileSync(bundlePath, "utf8");

function replaceUnique(target, replacement, label) {
  const count = src.split(target).length - 1;
  if (count !== 1) {
    throw new Error(`Expected exactly 1 match for [${label}], found ${count}`);
  }
  src = src.replace(target, replacement);
  console.log(`Applied [${label}]`);
}

// 1. Add applyExternalLogin & updateUser to __teacherAuth
replaceUnique(
  `      token = data.token || null;
      user = data.user || null;
      notify();
      return data;
    },
    async fetchData()`,
  `      token = data.token || null;
      user = data.user || null;
      notify();
      return data;
    },
    applyExternalLogin(data) {
      if (!data) return;
      if (data.token) token = data.token;
      if (data.user) user = data.user;
      notify();
    },
    updateUser(nextUser) {
      if (!nextUser) return;
      user = nextUser;
      notify();
    },
    async fetchData()`,
  "teacherAuth external login + updateUser"
);

// 2. Expose React and bundle exporter for external UI modules
replaceUnique(
  `  if (typeof window < "u") window.__teacherAuth = api;`,
  `  if (typeof window < "u") { window.__khmReact = y; window.__khmExportBundle = () => h1(); window.__teacherAuth = api; }`,
  "expose __khmReact and __khmExportBundle"
);

// 3. Add handleTelegramAuthComplete inside Ztt
replaceUnique(
  `handleLogoutClick=async()=>{le(!0);try{if(onLogoutAcc){await onLogoutAcc()}else{await window.__teacherAuth.logout(!0)}setSwitchMode(!1);m("signin");j((authSnap.user&&authSnap.user.identifier)||"");B("");setOkMsg("បានចាកចេញពីគណនីដោយសុវត្ថិភាព! ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុកលើ Server។")}finally{le(!1)}},Ie=Y6[d],activeUser=authSnap.user;`,
  `handleLogoutClick=async()=>{le(!0);try{if(onLogoutAcc){await onLogoutAcc()}else{await window.__teacherAuth.logout(!0)}setSwitchMode(!1);m("signin");j((authSnap.user&&authSnap.user.identifier)||"");B("");setOkMsg("បានចាកចេញពីគណនីដោយសុវត្ថិភាព! ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុកលើ Server។")}finally{le(!1)}},handleTelegramAuthComplete=async done=>{if(!done)return;if(done.user){const nextName=done.user.fullName||s.name;if(nextName&&(!s.name||!String(s.name).trim()||done.isNewAccount)){a({...s,name:nextName})}}if(done.bundle&&onRestoreSrv){await onRestoreSrv(done.bundle,done.user)}setSwitchMode(!1);const msg=done.isNewAccount?"បានបង្កើតគណនីថ្មីតាម Telegram ជោគជ័យសម្រាប់ "+(done.user&&done.user.fullName||"")+"! 🎉":"ចូលប្រើតាម Telegram ជោគជ័យ! ទាញយកទិន្នន័យរួចរាល់! 🎉";setOkMsg(msg);n(msg);setTimeout(()=>{t()},650)},Ie=Y6[d],activeUser=authSnap.user;`,
  "Ztt handleTelegramAuthComplete"
);

// 4. Mount Telegram link/password panel inside Ztt logged-in panel
replaceUnique(
  `children:[e.jsx(xT,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"ចាកចេញ (Log Out)"})]})]})]})]}):e.jsxs(e.Fragment,`,
  `children:[e.jsx(xT,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"ចាកចេញ (Log Out)"})]})]})]}),typeof window<"u"&&window.__TelegramAuthPanel&&e.jsx(window.__TelegramAuthPanel,{mode:"link",variant:"dark",authUser:activeUser,rememberMe:A,onShowToast:n,onUserUpdated:u=>{window.__teacherAuth&&window.__teacherAuth.updateUser(u)}})]}):e.jsxs(e.Fragment,`,
  "Ztt logged-in Telegram link panel"
);

// 5. Mount Telegram auth panel inside Ztt Sign In form
replaceUnique(
  `children:"📱 លើ Add to Home Screen៖ សូម Sign In ដោយគណនីដែលបានបង្កើត ដើម្បីទាញយកទិន្នន័យចាស់មកវិញទាំងស្រុង។"})]}):e.jsxs("form",{onSubmit:qe`,
  `children:"📱 លើ Add to Home Screen៖ សូម Sign In ដោយគណនីដែលបានបង្កើត ដើម្បីទាញយកទិន្នន័យចាស់មកវិញទាំងស្រុង។"}),typeof window<"u"&&window.__TelegramAuthPanel&&e.jsx(window.__TelegramAuthPanel,{mode:"auth",variant:"dark",authUser:activeUser,rememberMe:A,onShowToast:n,onAuthComplete:handleTelegramAuthComplete})]}):e.jsxs("form",{onSubmit:qe`,
  "Ztt Sign In Telegram auth panel"
);

// 6. Mount Telegram auth panel inside Ztt Sign Up form
replaceUnique(
  `children:[e.jsx("span",{children:se?"កំពុងបង្កើតគណនី & រក្សាទុក...":"Create Account & Start"}),e.jsx(lN,{className:"w-4 h-4"})]})]})]})]})})]})`,
  `children:[e.jsx("span",{children:se?"កំពុងបង្កើតគណនី & រក្សាទុក...":"Create Account & Start"}),e.jsx(lN,{className:"w-4 h-4"})]}),typeof window<"u"&&window.__TelegramAuthPanel&&e.jsx(window.__TelegramAuthPanel,{mode:"auth",variant:"dark",authUser:activeUser,rememberMe:!0,onShowToast:n,onAuthComplete:handleTelegramAuthComplete})]})]})]})})]})`,
  "Ztt Sign Up Telegram auth panel"
);

// 7. Wire onRestoreServerBundle and Telegram panel into Utt (Account & Cloud Sync modal)
replaceUnique(
  `Utt=({isOpen:r,onClose:t,teacher:s,onUpdateTeacher:a,onShowToast:n,activeAcademicYear:i,students:l,attendance:o,grades:c,logbook:d,inventory:u,plc:h,quizzes:m,libraryBooks:w,onRestoreFullBundle:j,authUser:auSync,onOpenLampAuth:openLamp,onLogoutAccount:onLogoutSync})=>`,
  `Utt=({isOpen:r,onClose:t,teacher:s,onUpdateTeacher:a,onShowToast:n,activeAcademicYear:i,students:l,attendance:o,grades:c,logbook:d,inventory:u,plc:h,quizzes:m,libraryBooks:w,onRestoreFullBundle:j,authUser:auSync,onOpenLampAuth:openLamp,onLogoutAccount:onLogoutSync,onRestoreServerBundle:onRestoreSrvSync})=>`,
  "Utt prop onRestoreServerBundle"
);

replaceUnique(
  `e.jsx("div",{className:"bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2.5 mb-3",children:e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsx("h4",{className:"text-xs font-black text-emerald-950",children:auSync?\`គណនី Server កំពុងភ្ជាប់៖ \${auSync.fullName}\`:"គណនីប្រព័ន្ធ (Username / Password + Server Sync)"}),e.jsx("p",{className:"text-[11px] text-emerald-800 truncate",children:auSync?auSync.identifier:"បង្កើតគណនី ឬចូលប្រើដើម្បីរក្សាទុកទិន្នន័យឆ្លងកាត់ Browser & Add to Home Screen"})]}),e.jsx("button",{type:"button",onClick:()=>{t(),openLamp&&openLamp()},className:"px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 cursor-pointer",children:auSync?"គ្រប់គ្រង / Log Out":"ចូល / បង្កើតគណនី"})]})}),e.jsxs("div",{className:"bg-indigo-50/70`,
  `e.jsxs("div",{className:"bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2.5 mb-3",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsx("h4",{className:"text-xs font-black text-emerald-950",children:auSync?\`គណនី Server កំពុងភ្ជាប់៖ \${auSync.fullName}\`:"គណនីប្រព័ន្ធ (Username / Password + Server Sync)"}),e.jsx("p",{className:"text-[11px] text-emerald-800 truncate",children:auSync?auSync.identifier:"បង្កើតគណនី ឬចូលប្រើដើម្បីរក្សាទុកទិន្នន័យឆ្លងកាត់ Browser & Add to Home Screen"})]}),e.jsx("button",{type:"button",onClick:()=>{t(),openLamp&&openLamp()},className:"px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 cursor-pointer",children:auSync?"គ្រប់គ្រង / Log Out":"ចូល / បង្កើតគណនី"})]}),typeof window<"u"&&window.__TelegramAuthPanel&&e.jsx(window.__TelegramAuthPanel,{mode:auSync?"link":"auth",variant:"light",authUser:auSync,rememberMe:!0,onShowToast:n,onUserUpdated:u=>{window.__teacherAuth&&window.__teacherAuth.updateUser(u)},onAuthComplete:async done=>{if(!done)return;if(done.user&&done.user.fullName&&(!s.name||!String(s.name).trim())){a({...s,name:done.user.fullName})}if(done.bundle&&onRestoreSrvSync){await onRestoreSrvSync(done.bundle,done.user)}n(done.isNewAccount?"បានបង្កើតគណនីថ្មីតាម Telegram ជោគជ័យ! 🎉":"ចូលប្រើតាម Telegram ជោគជ័យ! 🎉")}})]}),e.jsxs("div",{className:"bg-indigo-50/70`,
  "Utt Telegram auth/link panel"
);

replaceUnique(
  `e.jsx(Utt,{isOpen:J,onClose:()=>se(!1),teacher:c,onUpdateTeacher:d,onShowToast:Re,activeAcademicYear:n,students:u,attendance:m,grades:j,logbook:B,inventory:D,plc:E,quizzes:H,libraryBooks:z,onRestoreFullBundle:Z,authUser:authUser,onOpenLampAuth:()=>me(!0),onLogoutAccount:handleServerLogout})`,
  `e.jsx(Utt,{isOpen:J,onClose:()=>se(!1),teacher:c,onUpdateTeacher:d,onShowToast:Re,activeAcademicYear:n,students:u,attendance:m,grades:j,logbook:B,inventory:D,plc:E,quizzes:H,libraryBooks:z,onRestoreFullBundle:Z,authUser:authUser,onOpenLampAuth:()=>me(!0),onLogoutAccount:handleServerLogout,onRestoreServerBundle:applyServerBundle})`,
  "krt pass onRestoreServerBundle to Utt"
);

// Parse-check the modified bundle before writing
const sf = ts.createSourceFile("index-BwPwHqBe.js", src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
if (sf.parseDiagnostics && sf.parseDiagnostics.length > 0) {
  const d = sf.parseDiagnostics[0];
  const msg = ts.flattenDiagnosticMessageText(d.messageText, "\n");
  throw new Error(`JS parse diagnostic at ${d.start}: ${msg}`);
}

fs.writeFileSync(bundlePath, src, "utf8");
console.log("Successfully patched and syntax-verified public/assets/index-BwPwHqBe.js");
