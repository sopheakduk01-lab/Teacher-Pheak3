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

// 1) Hook Gr() to notify window.__teacherAuth.scheduleSync()
replaceExact(
  `function Gr(r,t,s){try{const a=qw(r,t);`,
  `function Gr(r,t,s){try{if(t!=="last_modified"&&typeof window<"u"&&window.__teacherAuth&&window.__teacherAuth.isLoggedIn&&window.__teacherAuth.isLoggedIn())window.__teacherAuth.scheduleSync();const a=qw(r,t);`,
  "Gr auto-sync hook"
);

// 2) Ensure sw() sets migration flag before restoring bundles so restored user school/students stay intact
replaceExact(
  `function sw(r){try{const t=JSON.parse(r);if(!t||typeof t!="object")return{success:!1,message:"ឯកសារទិន្នន័យមិនត្រឹមត្រូវ"};t.yearsList&&Array.isArray(t.yearsList)&&O3(t.yearsList);let s=0;return t.bundles&&typeof t.bundles=="object"&&Object.keys(t.bundles).forEach(a=>{const n=t.bundles[a];n&&n.teacher&&(um(n),s++)}),`,
  `function sw(r){try{const t=JSON.parse(r);if(!t||typeof t!="object")return{success:!1,message:"ឯកសារទិន្នន័យមិនត្រឹមត្រូវ"};try{localStorage.setItem("migrated_moeys_46_students_6k_v102","1")}catch{}t.yearsList&&Array.isArray(t.yearsList)&&O3(t.yearsList);let s=0;return t.bundles&&typeof t.bundles=="object"&&Object.keys(t.bundles).forEach(a=>{const n=t.bundles[a];n&&n.teacher&&(um(n),s++)}),`,
  "sw preserve restored school/roster"
);

// 3) Inject window.__teacherAuth, window.__khmReact, window.__khmExportBundle & PWA install helper right before Si="primary_teacher_admin_v2"
const authRuntimeSnippet = `
const __teacherAuth = (() => {
  let token = null;
  let user = null;
  let isRestoring = false;
  let syncTimer = null;
  let deferredInstallPrompt = null;
  let pwaInstalled = typeof window < "u" && (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true);
  const listeners = new Set();
  const notify = () => {
    const snap = { user, token, pwaInstalled, canInstallPWA: !!deferredInstallPrompt };
    listeners.forEach((fn) => { try { fn(snap); } catch {} });
  };
  if (typeof window < "u") {
    window.__khmReact = y;
    window.__khmExportBundle = () => h1();
    window.addEventListener("beforeinstallprompt", (ev) => {
      ev.preventDefault();
      deferredInstallPrompt = ev;
      notify();
    });
    window.addEventListener("appinstalled", () => {
      pwaInstalled = true;
      deferredInstallPrompt = null;
      notify();
    });
  }
  const makeHeaders = (jsonBody = true) => {
    const h = { "X-Requested-With": "XMLHttpRequest" };
    if (jsonBody) h["Content-Type"] = "application/json";
    if (token) h["Authorization"] = "Bearer " + token;
    return h;
  };
  const api = {
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getUser: () => user,
    getToken: () => token,
    isLoggedIn: () => !!user,
    isRestoring: () => isRestoring,
    setRestoring: (v) => { isRestoring = !!v; },
    applyExternalLogin(data) {
      if (!data) return data;
      token = data.token || token || null;
      user = data.user || user || null;
      notify();
      return data;
    },
    updateUser(nextUser) {
      user = nextUser || null;
      notify();
      return user;
    },
    isStandalonePWA: () => pwaInstalled || (typeof window < "u" && (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true)),
    canInstallPWA: () => !!deferredInstallPrompt,
    isIOS: () => typeof window < "u" && /iphone|ipad|ipod/i.test(window.navigator.userAgent || ""),
    async promptInstallPWA() {
      if (!deferredInstallPrompt) return false;
      try {
        await deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          pwaInstalled = true;
          deferredInstallPrompt = null;
          notify();
          return true;
        }
      } catch {}
      return false;
    },
    async initSession() {
      try {
        const res = await fetch("/api/auth/session", { credentials: "same-origin", headers: makeHeaders(false) });
        const data = await res.json();
        if (res.ok && data && data.authenticated && data.user) {
          token = data.token || token;
          user = data.user;
          notify();
          return data;
        }
      } catch (err) {
        console.warn("Session check notice:", err);
      }
      token = null;
      user = null;
      notify();
      return { authenticated: false, user: null };
    },
    async register({ fullName, identifier, password, rememberMe = true, initialBundle }) {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "same-origin",
        headers: makeHeaders(true),
        body: JSON.stringify({ fullName, identifier, password, rememberMe, initialBundle })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "បង្កើតគណនីមិនបានជោគជ័យទេ!");
      }
      token = data.token || null;
      user = data.user || null;
      notify();
      return data;
    },
    async login({ identifier, password, rememberMe = true }) {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: makeHeaders(true),
        body: JSON.stringify({ identifier, password, rememberMe })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ!");
      }
      token = data.token || null;
      user = data.user || null;
      notify();
      return data;
    },
    async fetchData() {
      if (!user && !token) return null;
      const res = await fetch("/api/account/data", {
        credentials: "same-origin",
        headers: makeHeaders(false)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) return null;
      if (data.user) { user = data.user; notify(); }
      return data;
    },
    async syncNow(bundleOverride, profileOverride) {
      if (!user || isRestoring) return false;
      try {
        const bundleStr = bundleOverride || h1();
        const res = await fetch("/api/account/data", {
          method: "PUT",
          credentials: "same-origin",
          headers: makeHeaders(true),
          body: JSON.stringify({
            bundle: bundleStr,
            ...(profileOverride && profileOverride.name ? { fullName: profileOverride.name } : {}),
            ...(profileOverride && profileOverride.email ? { email: profileOverride.email } : {})
          })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          user = data.user || { ...user, lastSyncedAt: data.updatedAt || Date.now() };
          notify();
          return true;
        }
      } catch (err) {
        console.warn("Server account sync notice:", err);
      }
      return false;
    },
    scheduleSync() {
      if (!user || isRestoring) return;
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(() => { api.syncNow(); }, 1200);
    },
    async logout(flushFirst = true) {
      if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
      if (flushFirst && user) {
        try { await api.syncNow(); } catch {}
      }
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "same-origin",
          headers: makeHeaders(true),
          body: JSON.stringify({})
        });
      } catch (err) {
        console.warn("Logout notice:", err);
      }
      token = null;
      user = null;
      notify();
    },
    async clearLocalWorkspace() {
      try {
        const prefixes = ["moeys_teacher_year_data_v1_", "primary_teacher_admin_v2_", "teacher_cloud_backup_"];
        const exactKeys = [
          "moeys_teacher_academic_years_list_v1",
          "moeys_teacher_active_academic_year_v1",
          "primary_classroom_committee_v1",
          "primary_teacher_parent_agreements_v1",
          "primary_teacher_principal_agreement_v1",
          "primary_teacher_custom_timetable_v1",
          "primary_teacher_custom_syllabuses_v2",
          "primary_classroom_seating_layout_v1",
          "primary_classroom_rules_v1",
          "primary_classroom_decor_v1",
          "primary_practicum_trainees_v1",
          "school_sub_scores_db",
          "school_active_sub_subjects",
          "school_custom_sub_subjects_v1",
          "school_grade_thresholds",
          "school_selected_s1_months",
          "school_selected_s2_months",
          "school_show_main_subjects",
          "school_monitoring_period_sub_subjects",
          "school_student_pins_v1",
          "teacher_cloud_connected",
          "teacher_cloud_last_sync",
          "migrated_moeys_46_students_6k_v102"
        ];
        const toDelete = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k) continue;
          if (exactKeys.includes(k) || prefixes.some((p) => k.startsWith(p))) {
            toDelete.push(k);
          }
        }
        toDelete.forEach((k) => { try { localStorage.removeItem(k); } catch {} });
      } catch {}
      try {
        if (typeof window < "u") window.__MOEYS_YEAR_PHOTOS__ = {};
        const db = await xU();
        await new Promise((resolve) => {
          try {
            const tx = db.transaction(p1, "readwrite");
            tx.objectStore(p1).clear();
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
          } catch { resolve(false); }
        });
      } catch {}
    }
  };
  if (typeof window < "u") window.__teacherAuth = api;
  return api;
})();
`;

replaceExact(
  `Si="primary_teacher_admin_v2";function krt(){`,
  `Si="primary_teacher_admin_v2";\n${authRuntimeSnippet}function krt(){`,
  "Inject __teacherAuth runtime"
);

// 4) Upgrade Ztt (Interactive Lamp Login & Sign Up Modal) with real server auth + Telegram auth/link panel
const oldZttStart = `Ztt=({isOpen:r,onClose:t,teacher:s,onUpdateTeacher:a,onShowToast:n})=>{`;
const oldZttEnd = `):null};var ms;`;
const zStartIdx = code.indexOf(oldZttStart);
const zEndIdx = code.indexOf(oldZttEnd, zStartIdx);
if (zStartIdx === -1 || zEndIdx === -1) {
  throw new Error("Could not locate Ztt component bounds");
}
const newZtt = `Ztt=({isOpen:r,onClose:t,teacher:s,onUpdateTeacher:a,onShowToast:n,authUser:auProp,onRestoreServerBundle:onRestoreSrv,onLogoutAccount:onLogoutAcc})=>{const[i,l]=y.useState(!0),[o,c]=y.useState(!0),[d,u]=y.useState("amber"),[h,m]=y.useState("signin"),[w,j]=y.useState(()=> (auProp&&auProp.identifier)||""),[N,B]=y.useState(""),[A,D]=y.useState(!0),[T,E]=y.useState(""),[X,H]=y.useState(""),[O,z]=y.useState(""),[M,V]=y.useState(""),[G,F]=y.useState(!0),[Z,Y]=y.useState(!1),[U,q]=y.useState(!1),[ae,ie]=y.useState(!1),[re,Q]=y.useState(!1),[R,J]=y.useState(255),[se,le]=y.useState(!1),[errMsg,setErrMsg]=y.useState(""),[okMsg,setOkMsg]=y.useState(""),[switchMode,setSwitchMode]=y.useState(!1),[authSnap,setAuthSnap]=y.useState(()=>({user:(typeof window<"u"&&window.__teacherAuth&&window.__teacherAuth.getUser())||auProp||null,pwaInstalled:typeof window<"u"&&window.__teacherAuth?window.__teacherAuth.isStandalonePWA():!1,canInstallPWA:typeof window<"u"&&window.__teacherAuth?window.__teacherAuth.canInstallPWA():!1})),me=y.useRef(null);y.useEffect(()=>{if(typeof window>"u"||!window.__teacherAuth)return;setAuthSnap({user:window.__teacherAuth.getUser()||auProp||null,pwaInstalled:window.__teacherAuth.isStandalonePWA(),canInstallPWA:window.__teacherAuth.canInstallPWA()});return window.__teacherAuth.subscribe(sn=>setAuthSnap({user:sn.user,pwaInstalled:sn.pwaInstalled,canInstallPWA:sn.canInstallPWA}))},[auProp,r]);y.useEffect(()=>{r&&(setErrMsg(""),setOkMsg(""),setSwitchMode(!1))},[r]);const ue=()=>{if(!me.current&&typeof window<"u"){const De=window.AudioContext||window.webkitAudioContext;De&&(me.current=new De)}me.current&&me.current.state==="suspended"&&me.current.resume()},fe=De=>{if(o)try{ue();const Be=me.current;if(!Be)return;const be=Be.createOscillator(),Qe=Be.createGain();be.type="sine",be.frequency.setValueAtTime(De?440:220,Be.currentTime),be.frequency.exponentialRampToValueAtTime(De?880:110,Be.currentTime+.07),Qe.gain.setValueAtTime(.25,Be.currentTime),Qe.gain.exponentialRampToValueAtTime(.001,Be.currentTime+.07),be.connect(Qe),Qe.connect(Be.destination),be.start(),be.stop(Be.currentTime+.07)}catch{}},de=()=>{if(o)try{ue();const De=me.current;if(!De)return;const Be=De.createOscillator(),be=De.createGain();Be.type="triangle",Be.frequency.setValueAtTime(600+Math.random()*200,De.currentTime),be.gain.setValueAtTime(.03,De.currentTime),be.gain.exponentialRampToValueAtTime(.001,De.currentTime+.03),Be.connect(be),be.connect(De.destination),Be.start(),be.stop(De.currentTime+.03)}catch{}},Ce=()=>{const De=!i;l(De),fe(De);let Be=255,be=295,Qe=0;const Et=setInterval(()=>{Qe+=.2;let vt=Be+(be-Be)*Qe;if(J(vt),Qe>=1){clearInterval(Et);let or=0;const Cr=setInterval(()=>{or+=.15;let Ze=be-(be-Be)*Math.sin(or*Math.PI);J(Ze),or>=1&&(clearInterval(Cr),J(Be))},16)}},16);n(De?"ពន្លឺត្រូវបានបើក! សូមស្វាគមន៍":"ពន្លឺត្រូវបានបិទ!")},et=y.useRef(null);y.useEffect(()=>{const De=et.current;if(!De)return;const Be=De.getContext("2d");if(!Be)return;De.width=window.innerWidth,De.height=window.innerHeight;let be=[];for(let or=0;or<35;or++)be.push({x:De.width*.25+(Math.random()-.5)*180,y:160+Math.random()*300,size:Math.random()*2.5+.8,speedY:-(Math.random()*.4+.1),speedX:(Math.random()-.5)*.3,alpha:Math.random()*.6+.2});let Qe;const Et=Y6[d],vt=()=>{Be.clearRect(0,0,De.width,De.height),i&&be.forEach(or=>{or.y+=or.speedY,or.x+=or.speedX,(or.y<160||or.alpha<=0)&&(or.y=160+Math.random()*300,or.x=De.width*.25+(Math.random()-.5)*180),Be.fillStyle=\`rgba(\${Et.rgb}, \${or.alpha})\`,Be.beginPath(),Be.arc(or.x,or.y,or.size,0,Math.PI*2),Be.fill()}),Qe=requestAnimationFrame(vt)};return vt(),()=>cancelAnimationFrame(Qe)},[i,d]);const ee=(De=>{let Be=0;return De.length>5&&Be++,De.length>8&&Be++,/[A-Z]/.test(De)&&Be++,/[0-9]/.test(De)&&Be++,/[^A-Za-z0-9]/.test(De)&&Be++,Be})(O),ge=O.length===0?"0%":ee<=2?"30%":ee<=4?"65%":"100%",Xe=ee<=2?"bg-red-500":ee<=4?"bg-amber-400":"bg-emerald-400",Oe=O.length===0?"Too Weak":ee<=2?"Weak":ee<=4?"Medium":"Strong",ze=async De=>{De.preventDefault();setErrMsg("");setOkMsg("");if(!i){l(!0)}const idVal=w.trim();if(!idVal||!N){const msg="សូមបញ្ចូលឈ្មោះគណនី/អ៊ីមែល និងពាក្យសម្ងាត់!";setErrMsg(msg);n(msg);return}le(!0);try{const res=await window.__teacherAuth.login({identifier:idVal,password:N,rememberMe:A});if(res.bundle&&onRestoreSrv){await onRestoreSrv(res.bundle,res.user)}else{const nextTeacher={...s,name:(res.user&&res.user.fullName)||s.name,email:(res.user&&res.user.email)||s.email};a(nextTeacher);if(res.user&&!res.bundle){await window.__teacherAuth.syncNow(void 0,nextTeacher)}}B("");setOkMsg(\`ចូលប្រព័ន្ធជោគជ័យ! សូមស្វាគមន៍ \${(res.user&&res.user.fullName)||idVal} 🎉\`);n(\`សូមស្វាគមន៍មកវិញ, \${(res.user&&res.user.fullName)||idVal}! 🎉\`);setTimeout(()=>{t()},550)}catch(err){const msg=(err&&err.message)||"ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ!";setErrMsg(msg);n(msg)}finally{le(!1)}},qe=async De=>{De.preventDefault();setErrMsg("");setOkMsg("");if(!i){l(!0)}if(!T.trim()||T.trim().length<2){const msg="សូមបញ្ចូលឈ្មោះពេញរបស់អ្នក!";setErrMsg(msg);n(msg);return}if(!X.trim()||X.trim().length<3){const msg="សូមបញ្ចូល Username ឬ Email យ៉ាងតិច ៣ តួអក្សរ!";setErrMsg(msg);n(msg);return}if(O.length<6){const msg="ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!";setErrMsg(msg);n(msg);return}if(O!==M){const msg="ពាក្យសម្ងាត់ និងការបញ្ជាក់ពាក្យសម្ងាត់មិនត្រូវគ្នាទេ!";setErrMsg(msg);n(msg);return}le(!0);try{const curBundle=h1();const res=await window.__teacherAuth.register({fullName:T.trim(),identifier:X.trim(),password:O,rememberMe:!0,initialBundle:curBundle});const Be={...s,name:T.trim(),email:X.trim().includes("@")?X.trim().toLowerCase():s.email};a(Be);if(res.bundle&&onRestoreSrv){await onRestoreSrv(res.bundle,res.user)}z("");V("");j(X.trim());setOkMsg(\`បង្កើតគណនីជោគជ័យសម្រាប់ \${T.trim()}! 🎉\`);n(\`បង្កើតគណនី & រក្សាទុកទិន្នន័យជោគជ័យសម្រាប់ \${T.trim()}! 🎉\`);setTimeout(()=>{t()},650)}catch(err){const msg=(err&&err.message)||"បង្កើតគណនីមិនបានជោគជ័យទេ!";setErrMsg(msg);n(msg)}finally{le(!1)}},handleTelegramAuthComplete=async res=>{if(!res||!res.user)return;if(res.bundle&&onRestoreSrv){await onRestoreSrv(res.bundle,res.user)}else{const nextTeacher={...s,name:res.user.fullName||s.name,email:res.user.email||s.email};a(nextTeacher);if(!res.bundle&&window.__teacherAuth){await window.__teacherAuth.syncNow(void 0,nextTeacher)}}setSwitchMode(!1);setOkMsg(res.isNewAccount?\`បង្កើតគណនីតាម Telegram ជោគជ័យសម្រាប់ \${res.user.fullName}! 🎉\`:\`ចូលប្រព័ន្ធតាម Telegram ជោគជ័យ! សូមស្វាគមន៍ \${res.user.fullName} 🎉\`);setTimeout(()=>{t()},650)},handleSyncBtn=async()=>{setErrMsg("");setOkMsg("");le(!0);try{const ok=await window.__teacherAuth.syncNow(h1(),s);if(ok){setOkMsg("បានរក្សាទុកទិន្នន័យទៅ Server រួចរាល់! ☁️✅");n("បានរក្សាទុកទិន្នន័យគណនីទៅ Server រួចរាល់! ✅")}else{setErrMsg("មិនអាចរក្សាទុកទិន្នន័យបានទេ សូមពិនិត្យការតភ្ជាប់!");n("បរាជ័យក្នុងការរក្សាទុក")}}finally{le(!1)}},handlePullBtn=async()=>{setErrMsg("");setOkMsg("");le(!0);try{const data=await window.__teacherAuth.fetchData();if(data&&data.bundle&&onRestoreSrv){await onRestoreSrv(data.bundle,data.user);setOkMsg("បានទាញយកទិន្នន័យចុងក្រោយពី Server មកវិញជោគជ័យ! ☁️✅");n("ទាញយកទិន្នន័យគណនីមកវិញជោគជ័យ! ✅")}else{setErrMsg("មិនទាន់មានទិន្នន័យរក្សាទុកនៅលើ Server សម្រាប់គណនីនេះទេ");n("មិនទាន់មានទិន្នន័យ Backup លើ Server")}}finally{le(!1)}},handleLogoutClick=async()=>{le(!0);try{if(onLogoutAcc){await onLogoutAcc()}else{await window.__teacherAuth.logout(!0)}setSwitchMode(!1);m("signin");j((authSnap.user&&authSnap.user.identifier)||"");B("");setOkMsg("បានចាកចេញពីគណនីដោយសុវត្ថិភាព! ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុកលើ Server។")}finally{le(!1)}},Ie=Y6[d],activeUser=authSnap.user;return r?e.jsxs("div",{className:\`fixed inset-0 z-50 flex flex-col justify-between items-center overflow-y-auto transition-colors duration-800 \${i?"light-on bg-[#07080a]":"light-off bg-[#07080a]"}\`,style:{"--glow-color":Ie.hex,"--glow-color-rgb":Ie.rgb,"--glow-beam":Ie.beam},children:[e.jsx("div",{className:\`fixed inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(var(--glow-color-rgb),0.08)_0%,transparent_60%)] transition-opacity duration-1000 pointer-events-none \${i?"opacity-100":"opacity-0"}\`}),e.jsxs("header",{className:"w-full w-full max-w-full px-2 sm:px-6 lg:px-8 px-6 py-4 flex flex-wrap justify-between items-center gap-4 z-30",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"w-11 h-11 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20 backdrop-blur-md shadow-inner",children:e.jsx(So,{className:\`w-5 h-5 \${i?"text-amber-400 animate-pulse":"text-gray-500"}\`})}),e.jsxs("div",{children:[e.jsx("span",{className:"text-xs font-extrabold text-white block",children:"គណនីគ្រូបឋម & Server Sync"}),e.jsx("span",{className:"text-[10px] text-emerald-300",children:authSnap.pwaInstalled?"📱 Home Screen App (PWA)":"🌐 Browser Mode • រក្សាទុកទិន្នន័យលើ Server"})]})]}),e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"flex items-center gap-1.5 bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-full backdrop-blur-md",children:Object.keys(Y6).map(De=>e.jsx("button",{onClick:()=>{u(De),de()},className:\`w-4 h-4 rounded-full transition transform hover:scale-125 cursor-pointer \${d===De?"ring-2 ring-white scale-110 shadow-md":"opacity-70"}\`,style:{backgroundColor:Y6[De].hex}},De))}),e.jsxs("button",{onClick:t,className:"px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",title:"បិទ",children:[e.jsx(Mr,{className:"w-4 h-4"}),e.jsx("span",{children:"បិទ"})]})]})]}),e.jsxs("main",{className:"w-full w-full max-w-full px-2 sm:px-6 lg:px-8 px-4 flex-1 flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 relative z-20 py-4",children:[e.jsx("div",{className:\`absolute -top-12 left-[20%] md:left-[23%] w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(var(--glow-color-rgb),0.9)_0%,rgba(var(--glow-color-rgb),0.25)_45%,transparent_70%)] blur-[20px] pointer-events-none transition-opacity duration-500 z-50 \${i?"opacity-100 animate-pulse":"opacity-0"}\`}),e.jsx("div",{className:\`absolute top-[135px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[340px] border-l-transparent border-r-[340px] border-r-transparent border-b-[650px] border-b-[var(--glow-beam)] blur-[25px] pointer-events-none transition-opacity duration-600 z-40 \${i?"opacity-100":"opacity-0"}\`}),e.jsx("canvas",{ref:et,className:\`absolute inset-0 pointer-events-none z-30 transition-opacity duration-800 \${i?"opacity-85":"opacity-0"}\`}),e.jsxs("div",{className:"relative hidden sm:flex flex-col items-center justify-center w-full md:w-1/2 h-[320px] md:h-[460px]",children:[e.jsxs("svg",{viewBox:"0 0 340 440",className:"w-full h-full max-w-[320px] drop-shadow-2xl",children:[e.jsxs("defs",{children:[e.jsxs("linearGradient",{id:"shadeMetallic",x1:"0%",y1:"0%",x2:"100%",y2:"100%",children:[e.jsx("stop",{offset:"0%",stopColor:"#ffffff"}),e.jsx("stop",{offset:"30%",stopColor:"#d6d6d6"}),e.jsx("stop",{offset:"70%",stopColor:"#8e8e8e"}),e.jsx("stop",{offset:"100%",stopColor:"#4a4a4a"})]}),e.jsxs("linearGradient",{id:"standChrome",x1:"0%",y1:"0%",x2:"100%",y2:"0%",children:[e.jsx("stop",{offset:"0%",stopColor:"#666666"}),e.jsx("stop",{offset:"40%",stopColor:"#ffffff"}),e.jsx("stop",{offset:"70%",stopColor:"#cccccc"}),e.jsx("stop",{offset:"100%",stopColor:"#444444"})]}),e.jsxs("filter",{id:"bulbGlowFilter",x:"-50%",y:"-50%",width:"200%",height:"200%",children:[e.jsx("feGaussianBlur",{stdDeviation:"8",result:"blur"}),e.jsx("feComposite",{in:"SourceGraphic",in2:"blur",operator:"over"})]}),e.jsx("filter",{id:"shadowFilter",x:"-20%",y:"-20%",width:"140%",height:"140%",children:e.jsx("feGaussianBlur",{stdDeviation:"10"})})]}),e.jsx("ellipse",{cx:"170",cy:"405",rx:"100",ry:"14",fill:"#000000",opacity:"0.6",filter:"url(#shadowFilter)"}),e.jsx("ellipse",{cx:"170",cy:"395",rx:"80",ry:"16",fill:"url(#shadeMetallic)",stroke:"#444",strokeWidth:"1.5"}),e.jsx("ellipse",{cx:"170",cy:"391",rx:"70",ry:"10",fill:"#222224"}),e.jsx("rect",{x:"164",y:"160",width:"12",height:"232",rx:"6",fill:"url(#standChrome)"}),e.jsx("rect",{x:"166",y:"160",width:"4",height:"230",rx:"2",fill:"#ffffff",opacity:"0.5"}),e.jsx("rect",{x:"156",y:"152",width:"28",height:"14",rx:"4",fill:"#333333",stroke:"#666",strokeWidth:"1"}),e.jsx("circle",{cx:"170",cy:"165",r:"30",fill:i?Ie.hex:"#333333",filter:i?"url(#bulbGlowFilter)":void 0,className:"transition-all duration-400"}),e.jsx("path",{d:"M 75 160 Q 170 30 265 160 Z",fill:"url(#shadeMetallic)",stroke:"#555555",strokeWidth:"2"}),e.jsx("ellipse",{cx:"170",cy:"160",rx:"95",ry:"18",fill:"#e5e5e5",stroke:"#aaaaaa",strokeWidth:"1.5"}),e.jsx("ellipse",{cx:"170",cy:"160",rx:"88",ry:"13",fill:"#141518"}),e.jsx("path",{d:\`M 225 160 Q 225 \${(160+R)/2} 225 \${R-5}\`,stroke:"#bbbbbb",strokeWidth:"2.5",fill:"none",strokeLinecap:"round"}),e.jsxs("g",{transform:\`translate(225, \${R})\`,onClick:Ce,className:"cursor-pointer group",children:[e.jsx("circle",{cx:"0",cy:"0",r:"16",fill:"transparent"}),e.jsx("circle",{cx:"0",cy:"0",r:"9",fill:Ie.hex,stroke:"#ffb300",strokeWidth:"2",className:"transition-all group-hover:drop-shadow-[0_0_8px_var(--glow-color)]"}),e.jsx("circle",{cx:"-2",cy:"-2",r:"3",fill:"#ffffff",opacity:"0.7"})]})]}),!i&&e.jsx("div",{onClick:Ce,className:"absolute bottom-2 bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs px-4 py-2 rounded-full flex items-center gap-2 animate-bounce cursor-pointer backdrop-blur-md shadow-lg",children:e.jsx("span",{children:"ទាញ ឬចុចលើខ្សែអំពូលភ្លើងដើម្បីបំភ្លឺ"})})]}),e.jsx("div",{className:\`w-full max-w-md md:w-1/2 z-20 transition-all duration-500 \${i?"opacity-100 translate-y-0":"opacity-80 translate-y-2"}\`,children:e.jsxs("div",{className:"bg-[#12141a]/80 backdrop-blur-[30px] border border-white/15 rounded-[32px] p-6 md:p-8 shadow-[0_30px_60px_-12px_rgba(0,0,0,0.75)] relative overflow-hidden",children:[errMsg&&e.jsx("div",{className:"mb-4 p-3 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold leading-relaxed",children:errMsg}),okMsg&&e.jsx("div",{className:"mb-4 p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold leading-relaxed",children:okMsg}),activeUser&&!switchMode?e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{className:"text-center space-y-1.5",children:[e.jsx("div",{className:"w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300",children:e.jsx(hs,{className:"w-7 h-7"})}),e.jsx("h2",{className:"text-xl font-extrabold text-white",children:activeUser.fullName}),e.jsx("p",{className:"text-xs text-amber-300 font-mono",children:activeUser.identifier}),e.jsx("p",{className:"text-[11px] text-emerald-300/90",children:activeUser.lastSyncedAt?\`រក្សាទុកចុងក្រោយ៖ \${new Date(activeUser.lastSyncedAt).toLocaleString("km-KH")}\`:"គណនីកំពុងដំណើរការ និងភ្ជាប់ Server រួចរាល់"})]}),e.jsx("div",{className:"p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-gray-300 leading-relaxed",children:"✓ ទិន្នន័យសិស្ស ពិន្ទុ វត្តមាន គ.គ.ថ. និងការកំណត់ទាំងអស់ត្រូវបានរក្សាទុកក្នុងគណនីនេះលើ Server។ អ្នកអាច Log Out ហើយ Log In មកវិញលើ Browser ឬ Add to Home Screen បានគ្រប់ពេល។"}),typeof window<"u"&&window.__TelegramAuthPanel?e.jsx(window.__TelegramAuthPanel,{mode:"link",variant:"dark",authUser:activeUser,rememberMe:A,teacher:s,onShowToast:n}):null,e.jsxs("div",{className:"space-y-2.5",children:[e.jsxs("button",{type:"button",disabled:se,onClick:handleSyncBtn,className:"w-full py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50",style:{background:\`linear-gradient(135deg, \${Ie.hex} 0%, #ffab00 100%)\`,color:"#0d0e12"},children:[e.jsx(Sve,{className:"w-4 h-4"}),e.jsx("span",{children:se?"កំពុងរក្សាទុក...":"រក្សាទុកទិន្នន័យទៅ Server ឥឡូវនេះ (Save)"})]}),e.jsxs("button",{type:"button",disabled:se,onClick:handlePullBtn,className:"w-full py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50",children:[e.jsx(Pve,{className:"w-4 h-4 text-cyan-300"}),e.jsx("span",{children:"ទាញយកទិន្នន័យពី Server មកវិញ (Restore)"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-2 pt-1",children:[e.jsxs("button",{type:"button",onClick:()=>setSwitchMode(!0),className:"py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 text-xs font-bold cursor-pointer",children:"ប្តូរគណនីផ្សេង"}),e.jsxs("button",{type:"button",disabled:se,onClick:handleLogoutClick,className:"py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50",children:[e.jsx(xT,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"ចាកចេញ (Log Out)"})]})]})]})]}):e.jsxs(e.Fragment,{children:[activeUser&&switchMode&&e.jsx("button",{type:"button",onClick:()=>setSwitchMode(!1),className:"mb-3 text-xs text-amber-300 hover:underline font-bold cursor-pointer",children:"← ត្រឡប់ទៅគណនីបច្ចុប្បន្ន ("+activeUser.fullName+")"}),e.jsxs("div",{className:"flex bg-white/5 border border-white/10 p-1 rounded-2xl mb-5 backdrop-blur-md relative",children:[e.jsxs("button",{type:"button",onClick:()=>{m("signin"),setErrMsg(""),setOkMsg(""),de()},className:\`w-1/2 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 z-10 cursor-pointer \${h==="signin"?"text-amber-400 bg-white/10 shadow-sm":"text-gray-400 hover:text-white"}\`,children:[e.jsx(Wn,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"Sign In / ចូលប្រើ"})]}),e.jsxs("button",{type:"button",onClick:()=>{m("signup"),setErrMsg(""),setOkMsg(""),de()},className:\`w-1/2 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 z-10 cursor-pointer \${h==="signup"?"text-amber-400 bg-white/10 shadow-sm":"text-gray-400 hover:text-white"}\`,children:[e.jsx(lN,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"Sign Up / បង្កើតគណនី"})]})]}),h==="signin"?e.jsxs("form",{onSubmit:ze,className:"space-y-4",children:[e.jsxs("div",{className:"text-center mb-3",children:[e.jsx("h2",{className:"text-2xl font-extrabold text-white mb-1",children:"Welcome Back"}),e.jsx("p",{className:"text-xs text-gray-400 font-light",children:"បញ្ចូល Username ឬ Email និងពាក្យសម្ងាត់ ដើម្បីទាញយកទិន្នន័យរបស់អ្នក"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-xs font-semibold text-gray-300 mb-1.5 pl-1",children:"Username or Email / ឈ្មោះគណនី"}),e.jsxs("div",{className:"relative flex items-center",children:[e.jsx(Bb,{className:"absolute left-4 w-4 h-4 text-gray-400"}),e.jsx("input",{type:"text",required:!0,value:w,onChange:De=>j(De.target.value),onKeyDown:de,placeholder:"ឧ. teacher@gmail.com ឬ username",className:"w-full pl-11 pr-4 py-3 bg-white/5 border border-white/12 focus:border-[var(--glow-color)] rounded-2xl text-sm text-white placeholder-gray-500 focus:outline-none transition"})]})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex justify-between items-center mb-1.5 pl-1",children:[e.jsx("label",{className:"block text-xs font-semibold text-gray-300",children:"Password / ពាក្យសម្ងាត់"}),e.jsx("span",{onClick:()=>n("សូមប្រើឈ្មោះគណនី និងពាក្យសម្ងាត់ដែលបានបង្កើតនៅផ្ទាំង Sign Up ឬចុច Telegram!"),className:"text-xs text-amber-400/90 hover:underline cursor-pointer",children:"ជំនួយ?"})]}),e.jsxs("div",{className:"relative flex items-center",children:[e.jsx(Dh,{className:"absolute left-4 w-4 h-4 text-gray-400"}),e.jsx("input",{type:Z?"text":"password",required:!0,value:N,onChange:De=>B(De.target.value),onKeyDown:de,placeholder:"បញ្ចូលពាក្យសម្ងាត់",className:"w-full pl-11 pr-11 py-3 bg-white/5 border border-white/12 focus:border-[var(--glow-color)] rounded-2xl text-sm text-white placeholder-gray-500 focus:outline-none transition"}),e.jsx("button",{type:"button",onClick:()=>Y(!Z),className:"absolute right-4 text-gray-400 hover:text-white cursor-pointer",children:Z?e.jsx(p0,{className:"w-4 h-4"}):e.jsx(ha,{className:"w-4 h-4"})})]})]}),e.jsxs("div",{className:"flex items-center gap-2.5 text-xs text-gray-300 pt-1",children:[e.jsx("input",{type:"checkbox",id:"remember",checked:A,onChange:De=>D(De.target.checked),className:"w-4 h-4 accent-amber-400 rounded cursor-pointer"}),e.jsx("label",{htmlFor:"remember",className:"cursor-pointer",children:"ចងចាំការចូលប្រើ (Remember me / Home Screen)"})]}),e.jsxs("button",{type:"submit",disabled:se,className:"w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide uppercase transition duration-300 mt-2 flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50",style:{background:\`linear-gradient(135deg, \${Ie.hex} 0%, #ffab00 100%)\`,color:"#0d0e12"},children:[e.jsx("span",{children:se?"កំពុងផ្ទៀងផ្ទាត់ & ទាញយកទិន្នន័យ...":"Sign In & Load Data"}),e.jsx(Wn,{className:"w-4 h-4"})]}),e.jsx("p",{className:"text-[11px] text-center text-gray-400 pt-1",children:"📱 លើ Add to Home Screen៖ សូម Sign In ដោយគណនីដែលបានបង្កើត ឬបន្តតាម Telegram។"})]}):e.jsxs("form",{onSubmit:qe,className:"space-y-3",children:[e.jsxs("div",{className:"text-center mb-3",children:[e.jsx("h2",{className:"text-2xl font-extrabold text-white mb-1",children:"Create Account"}),e.jsx("p",{className:"text-xs text-gray-400 font-light",children:"បង្កើតគណនីថ្មីដើម្បីរក្សាទុកទិន្នន័យលើ Server (ប្រើបានទាំង Browser & Home Screen)"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-xs font-semibold text-gray-300 mb-1 pl-1",children:"Full Name / ឈ្មោះពេញ"}),e.jsxs("div",{className:"relative flex items-center",children:[e.jsx(H2e,{className:"absolute left-4 w-4 h-4 text-gray-400"}),e.jsx("input",{type:"text",required:!0,value:T,onChange:De=>E(De.target.value),onKeyDown:de,placeholder:"ឧ. លោកគ្រូ សុខ ចាន់",className:"w-full pl-11 pr-4 py-2.5 bg-white/5 border border-white/12 focus:border-[var(--glow-color)] rounded-2xl text-xs text-white placeholder-gray-500 focus:outline-none"})]})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-xs font-semibold text-gray-300 mb-1 pl-1",children:"Email or Username (ប្រើសម្រាប់ Log In)"}),e.jsxs("div",{className:"relative flex items-center",children:[e.jsx(uT,{className:"absolute left-4 w-4 h-4 text-gray-400"}),e.jsx("input",{type:"text",required:!0,value:X,onChange:De=>H(De.target.value),onKeyDown:de,placeholder:"teacher@gmail.com ឬ sokchan",className:"w-full pl-11 pr-4 py-2.5 bg-white/5 border border-white/12 focus:border-[var(--glow-color)] rounded-2xl text-xs text-white placeholder-gray-500 focus:outline-none"})]})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex justify-between items-center mb-1 pl-1",children:[e.jsx("label",{className:"block text-xs font-semibold text-gray-300",children:"Password"}),e.jsx("span",{className:"text-[10px] font-bold uppercase text-gray-400",children:Oe})]}),e.jsxs("div",{className:"relative flex items-center",children:[e.jsx(Dh,{className:"absolute left-4 w-4 h-4 text-gray-400"}),e.jsx("input",{type:U?"text":"password",required:!0,value:O,onChange:De=>z(De.target.value),onKeyDown:de,placeholder:"ពាក្យសម្ងាត់យ៉ាងតិច ៦ខ្ទង់",className:"w-full pl-11 pr-11 py-2.5 bg-white/5 border border-white/12 focus:border-[var(--glow-color)] rounded-2xl text-xs text-white placeholder-gray-500 focus:outline-none"}),e.jsx("button",{type:"button",onClick:()=>q(!U),className:"absolute right-4 text-gray-400 hover:text-white cursor-pointer",children:U?e.jsx(p0,{className:"w-4 h-4"}):e.jsx(ha,{className:"w-4 h-4"})})]}),e.jsx("div",{className:"w-full bg-white/10 h-1 rounded-full mt-1.5 overflow-hidden",children:e.jsx("div",{className:\`h-full transition-all duration-300 \${Xe}\`,style:{width:ge}})})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex justify-between items-center mb-1 pl-1",children:[e.jsx("label",{className:"block text-xs font-semibold text-gray-300",children:"Confirm Password"}),M&&O===M&&e.jsxs("span",{className:"text-[10px] text-emerald-400 flex items-center gap-1 font-bold",children:[e.jsx(ea,{className:"w-3 h-3"})," Matched"]})]}),e.jsxs("div",{className:"relative flex items-center",children:[e.jsx(qa,{className:"absolute left-4 w-4 h-4 text-gray-400"}),e.jsx("input",{type:ae?"text":"password",required:!0,value:M,onChange:De=>V(De.target.value),onKeyDown:de,placeholder:"វាយបញ្ជាក់ពាក្យសម្ងាត់ម្ដងទៀត",className:"w-full pl-11 pr-11 py-2.5 bg-white/5 border border-white/12 focus:border-[var(--glow-color)] rounded-2xl text-xs text-white placeholder-gray-500 focus:outline-none"}),e.jsx("button",{type:"button",onClick:()=>ie(!ae),className:"absolute right-4 text-gray-400 hover:text-white cursor-pointer",children:ae?e.jsx(p0,{className:"w-4 h-4"}):e.jsx(ha,{className:"w-4 h-4"})})]})]}),e.jsxs("div",{className:"flex items-center gap-2 text-xs text-gray-300 pt-1 pl-1",children:[e.jsx("input",{type:"checkbox",id:"terms",required:!0,checked:G,onChange:De=>F(De.target.checked),className:"w-4 h-4 accent-amber-400 rounded cursor-pointer"}),e.jsxs("label",{htmlFor:"terms",className:"cursor-pointer",children:["ខ្ញុំយល់ព្រមតាម"," ",e.jsx("span",{onClick:()=>Q(!0),className:"text-amber-400 underline cursor-pointer",children:"លក្ខខណ្ឌសេវាកម្ម"})]})]}),e.jsxs("button",{type:"submit",disabled:se,className:"w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide uppercase transition duration-300 mt-2 flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50",style:{background:\`linear-gradient(135deg, \${Ie.hex} 0%, #ffab00 100%)\`,color:"#0d0e12"},children:[e.jsx("span",{children:se?"កំពុងបង្កើតគណនី & រក្សាទុក...":"Create Account & Start"}),e.jsx(lN,{className:"w-4 h-4"})]})]}),typeof window<"u"&&window.__TelegramAuthPanel?e.jsx(window.__TelegramAuthPanel,{mode:"auth",variant:"dark",authUser:activeUser,rememberMe:A,teacher:s,onShowToast:n,onAuthComplete:handleTelegramAuthComplete}):null]})]})})]}),re&&e.jsx("div",{className:"fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50",children:e.jsxs("div",{className:"bg-gray-900 border border-white/15 w-full max-w-lg rounded-3xl p-6 relative shadow-2xl text-white",children:[e.jsx("button",{onClick:()=>Q(!1),className:"absolute top-5 right-5 text-gray-400 hover:text-white cursor-pointer",children:e.jsx(Mr,{className:"w-5 h-5"})}),e.jsxs("h3",{className:"text-lg font-bold mb-3 flex items-center gap-2 text-amber-400",children:[e.jsx(Vs,{className:"w-5 h-5"}),e.jsx("span",{children:"លក្ខខណ្ឌសេវាកម្ម / Terms of Service"})]}),e.jsxs("div",{className:"text-xs text-gray-300 space-y-3 max-h-60 overflow-y-auto pr-2 font-light leading-relaxed",children:[e.jsx("p",{children:"១. គណនីរបស់អ្នកនឹងត្រូវការពារដោយសុវត្ថិភាពខ្ពស់ និងរក្សាទុកទិន្នន័យលើ Server ដើម្បីចូលប្រើវិញបានទាំងលើ Browser និង Add to Home Screen។"}),e.jsx("p",{children:"២. អ្នកត្រូវរក្សាពាក្យសម្ងាត់របស់អ្នកជាការសម្ងាត់ និងមិនត្រូវចែករំលែកទៅកាន់អ្នកដទៃឡើយ។"}),e.jsx("p",{children:"៣. អ្នកអាច Log Out និង Log In ចូលវិញដោយប្រើ Username/Email ឬ Telegram គ្រប់ពេល។"})]}),e.jsx("div",{className:"mt-6 text-right",children:e.jsx("button",{onClick:()=>{F(!0),Q(!1)},className:"px-6 py-2.5 rounded-xl text-xs font-bold uppercase cursor-pointer",style:{backgroundColor:Ie.hex,color:"#0d0e12"},children:"យល់ព្រម / Accept"})})]})}),e.jsx("footer",{className:"w-full py-4 text-center text-xs text-gray-500 font-light z-20",children:e.jsx("p",{children:"© 2026 ប្រព័ន្ធគ្រប់គ្រងរដ្ឋបាលគ្រូបឋមសិក្សា • Account & Server Sync"})})]}):null};var ms;`;

code = code.slice(0, zStartIdx) + newZtt + code.slice(zEndIdx + oldZttEnd.length);
console.log("✓ Patched: Ztt Account Create / SignIn / Telegram / Server Sync modal");

// 5) Wire Utt (AccountSync modal) to push/pull/logout with __teacherAuth and embed __TelegramAuthPanel
replaceExact(
  `Utt=({isOpen:r,onClose:t,teacher:s,onUpdateTeacher:a,onShowToast:n,activeAcademicYear:i,students:l,attendance:o,grades:c,logbook:d,inventory:u,plc:h,quizzes:m,libraryBooks:w,onRestoreFullBundle:j})=>{`,
  `Utt=({isOpen:r,onClose:t,teacher:s,onUpdateTeacher:a,onShowToast:n,activeAcademicYear:i,students:l,attendance:o,grades:c,logbook:d,inventory:u,plc:h,quizzes:m,libraryBooks:w,onRestoreFullBundle:j,authUser:auSync,onOpenLampAuth:openLamp,onLogoutAccount:onLogoutSync,onRestoreServerBundle:onRestoreSrvSync})=>{`,
  "Utt props"
);
replaceExact(
  `await Ah(Et),N!=null&&N.uid&&await cm(N.uid,be),n("បានធ្វើបច្ចុប្បន្នភាព និងរក្សាទុកទិន្នន័យទាំងអស់ (Cloud Firestore + Local) រួចរាល់! ☁️✅")`,
  `await Ah(Et),N!=null&&N.uid&&await cm(N.uid,be),typeof window<"u"&&window.__teacherAuth&&window.__teacherAuth.isLoggedIn()&&await window.__teacherAuth.syncNow(Et,s),n("បានធ្វើបច្ចុប្បន្នភាព និងរក្សាទុកទិន្នន័យទាំងអស់ (Server + Cloud + Local) រួចរាល់! ☁️✅")`,
  "Utt et save to server"
);
replaceExact(
  `Me=async()=>{if(window.confirm("តើអ្នកពិតជាចង់ផ្តាច់ការតភ្ជាប់គណនីនេះមែនទេ? ទិន្នន័យនៅលើឧបករណ៍នេះនឹងនៅដដែល។")){try{await ege(Th)}catch(be){console.warn(be)}localStorage.removeItem("teacher_cloud_connected"),localStorage.removeItem("teacher_cloud_last_sync"),le(null);const Be={...s,email:""};a(Be),n("បានផ្តាច់ការតភ្ជាប់គណនី!")}}`,
  `Me=async()=>{if(window.confirm("តើអ្នកពិតជាចង់ចាកចេញពីគណនីនេះមែនទេ? ទិន្នន័យត្រូវបានរក្សាទុកលើ Server ហើយអ្នកអាច Log In មកវិញបានគ្រប់ពេល។")){try{await ege(Th)}catch(be){console.warn(be)}localStorage.removeItem("teacher_cloud_connected"),localStorage.removeItem("teacher_cloud_last_sync"),le(null);if(onLogoutSync){await onLogoutSync();t();return}const Be={...s,email:""};a(Be),n("បានចាកចេញពីគណនី!")}}`,
  "Utt Me logout sync"
);
replaceExact(
  `,ee=async()=>{var Qe,Et;if(N!=null&&N.uid)`,
  `,ee=async()=>{var Qe,Et;if(typeof window<"u"&&window.__teacherAuth&&window.__teacherAuth.isLoggedIn()){try{const srv=await window.__teacherAuth.fetchData();if(srv&&srv.bundle){const vt=sw(srv.bundle);if(vt.success){const or=Zl(i);j(or,srv.bundle),n(\`ទាញយកទិន្នន័យពីគណនី Server (\${(srv.user&&srv.user.fullName)||""}) មកវិញជោគជ័យ! ☁️✅\`),t();return}}}catch(err){console.warn("Server fetch fallback:",err)}}if(N!=null&&N.uid)`,
  "Utt ee restore from server"
);
replaceExact(
  `e.jsxs("div",{className:"bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 text-center space-y-3",children:[e.jsx("div",{className:"w-12 h-12 bg-white rounded-2xl shadow-sm border border-indigo-100 flex items-center justify-center mx-auto text-indigo-600",children:e.jsx(qh,{className:"w-6 h-6"})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-sm font-black text-slate-900",children:"រក្សាទុកទិន្នន័យជាមួយ Google Account"})`,
  `e.jsxs("div",{className:"bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2.5 mb-3",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsxs("div",{className:"min-w-0",children:[e.jsx("h4",{className:"text-xs font-black text-emerald-950",children:auSync?\`គណនី Server កំពុងភ្ជាប់៖ \${auSync.fullName}\`:"គណនីប្រព័ន្ធ (Username / Telegram + Server Sync)"}),e.jsx("p",{className:"text-[11px] text-emerald-800 truncate",children:auSync?auSync.identifier:"បង្កើតគណនី ឬចូលប្រើតាម Telegram / Username ដើម្បីរក្សាទុកទិន្នន័យ"})]}),e.jsx("button",{type:"button",onClick:()=>{t(),openLamp&&openLamp()},className:"px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 cursor-pointer",children:auSync?"គ្រប់គ្រង / Log Out":"ចូល / បង្កើតគណនី"})]}),typeof window<"u"&&window.__TelegramAuthPanel?e.jsx(window.__TelegramAuthPanel,{mode:auSync?"link":"auth",variant:"light",authUser:auSync,rememberMe:!0,teacher:s,onShowToast:n,onAuthComplete:async res=>{if(res&&res.bundle&&onRestoreSrvSync){await onRestoreSrvSync(res.bundle,res.user)}else if(res&&res.user){const nt={...s,name:res.user.fullName||s.name,email:res.user.email||s.email};a(nt);if(!res.bundle&&window.__teacherAuth){await window.__teacherAuth.syncNow(void 0,nt)}}t()}}):null]}),e.jsxs("div",{className:"bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 text-center space-y-3",children:[e.jsx("div",{className:"w-12 h-12 bg-white rounded-2xl shadow-sm border border-indigo-100 flex items-center justify-center mx-auto text-indigo-600",children:e.jsx(qh,{className:"w-6 h-6"})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-sm font-black text-slate-900",children:"រក្សាទុកទិន្នន័យជាមួយ Google Account"})`,
  "Utt Server & Telegram Account Banner"
);

// 6) Add Account Status / Log In / Log Out button in B3e Header & k3e Sidebar (+ PWA Install button)
replaceExact(
  `B3e=({teacher:r,currentYear:t,onOpenYearManager:s,onOpenProfile:a,onOpenCustomize:n,isSidebarCollapsed:i,onToggleSidebar:l,onOpenMobileMenu:o,onOpenTeacherNotices:c})=>{`,
  `B3e=({teacher:r,currentYear:t,onOpenYearManager:s,onOpenProfile:a,onOpenCustomize:n,isSidebarCollapsed:i,onToggleSidebar:l,onOpenMobileMenu:o,onOpenTeacherNotices:c,onOpenLampAuth:_lamp,authUser:_au,onLogout:_logout})=>{`,
  "B3e props"
);
replaceExact(
  `title:"ឆ្នាំសិក្សា",children:[e.jsx(Is,{className:"w-4 h-4 text-slate-950 shrink-0 group-hover:rotate-12 transition-transform"}),e.jsx("span",{className:"whitespace-nowrap font-black",children:d})]})]})]})}`,
  `title:"ឆ្នាំសិក្សា",children:[e.jsx(Is,{className:"w-4 h-4 text-slate-950 shrink-0 group-hover:rotate-12 transition-transform"}),e.jsx("span",{className:"whitespace-nowrap font-black",children:d})]}),_lamp&&e.jsxs("button",{type:"button",onClick:_lamp,title:_au?\`គណនី៖ \${_au.fullName} (ចុចដើម្បីគ្រប់គ្រង ឬ ចាកចេញ)\`:"ចូលគណនី ឬ បង្កើតគណនីថ្មី (Telegram / Password)",className:\`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold text-xs transition active:scale-95 border shadow-2xs cursor-pointer \${_au?"bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800":"bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700"}\`,children:[e.jsx(_au?hs:Wn,{className:"w-3.5 h-3.5 shrink-0"}),e.jsx("span",{className:"hidden sm:inline whitespace-nowrap max-w-[110px] truncate",children:_au?_au.fullName:"ចូលគណនី"})]})]})]})}`,
  "B3e account status button"
);

replaceExact(
  `k3e=({currentTab:r,onTabChange:t,teacher:s,onOpenProfile:a,onOpenGroupChat:n,onOpenCustomize:i,onOpenAccountSync:l,onOpenLampAuth:o,onOpenHealthEducation:c,onPrint:d,isCollapsed:u,onToggleCollapse:h,isMobileOpen:m=!1,onCloseMobile:w,fontFamily:j})=>{`,
  `k3e=({currentTab:r,onTabChange:t,teacher:s,onOpenProfile:a,onOpenGroupChat:n,onOpenCustomize:i,onOpenAccountSync:l,onOpenLampAuth:o,onOpenHealthEducation:c,onPrint:d,isCollapsed:u,onToggleCollapse:h,isMobileOpen:m=!1,onCloseMobile:w,fontFamily:j,authUser:_au,onLogout:_logout})=>{const[pwaMeta,setPwaMeta]=y.useState(()=>({canInstall:typeof window<"u"&&window.__teacherAuth?window.__teacherAuth.canInstallPWA():!1,installed:typeof window<"u"&&window.__teacherAuth?window.__teacherAuth.isStandalonePWA():!1,isIOS:typeof window<"u"&&window.__teacherAuth?window.__teacherAuth.isIOS():!1}));const[iosHelp,setIosHelp]=y.useState(!1);y.useEffect(()=>{if(typeof window>"u"||!window.__teacherAuth)return;return window.__teacherAuth.subscribe(sn=>setPwaMeta(p=>({...p,canInstall:sn.canInstallPWA,installed:sn.pwaInstalled})))},[]);`,
  "k3e props and PWA hook"
);
replaceExact(
  `o&&e.jsxs("button",{onClick:o,className:"w-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-300 hover:from-amber-300 hover:to-yellow-300 text-slate-950 text-xs font-black py-2 rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs active:scale-98 border border-amber-300 cursor-pointer",children:[e.jsx(So,{className:"w-4 h-4 text-slate-950 animate-pulse"}),e.jsx("span",{children:"អំពូលភ្លើងចូលប្រព័ន្ធ (Lamp)"})]}),`,
  `o&&e.jsxs("button",{onClick:o,className:\`w-full text-xs font-black py-2 rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs active:scale-98 border cursor-pointer \${_au?"bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300":"bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-300 hover:from-amber-300 hover:to-yellow-300 text-slate-950 border-amber-300"}\`,children:[e.jsx(_au?hs:So,{className:"w-4 h-4 shrink-0"}),e.jsx("span",{className:"truncate",children:_au?\`គណនី៖ \${_au.fullName}\`:"ចូល / បង្កើតគណនី (Telegram)"})]}),_au&&_logout&&e.jsxs("button",{onClick:_logout,className:"w-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold py-2 rounded-xl transition flex items-center justify-center gap-1.5 border border-rose-200 cursor-pointer",children:[e.jsx(xT,{className:"w-4 h-4"}),e.jsx("span",{children:"ចាកចេញពីគណនី (Log Out)"})]}),!pwaMeta.installed&&(pwaMeta.canInstall||pwaMeta.isIOS)&&e.jsxs("button",{type:"button",onClick:()=>pwaMeta.canInstall?window.__teacherAuth.promptInstallPWA():setIosHelp(v=>!v),className:"w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold py-2 rounded-xl transition flex items-center justify-center gap-1.5 border border-indigo-200 cursor-pointer",children:[e.jsx(Sc,{className:"w-4 h-4"}),e.jsx("span",{children:"ដំឡើងលើ Home Screen"})]}),iosHelp&&e.jsx("div",{className:"p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-900 leading-relaxed",children:"iPhone/iPad៖ ចុចប៊ូតុង Share (⬆️) នៅខាងក្រោម Safari រួចជ្រើស Add to Home Screen។"}),`,
  "k3e desktop sidebar account & logout & PWA install"
);
replaceExact(
  `o&&e.jsxs("button",{onClick:()=>{o(),w==null||w()},className:"w-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-black py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs active:scale-98",children:[e.jsx(So,{className:"w-4 h-4 text-slate-950"})," អំពូលភ្លើងចូលប្រព័ន្ធ"]}),`,
  `o&&e.jsxs("button",{onClick:()=>{o(),w==null||w()},className:\`w-full text-xs font-black py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs active:scale-98 border \${_au?"bg-emerald-50 text-emerald-900 border-emerald-300":"bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 border-amber-300"}\`,children:[e.jsx(_au?hs:So,{className:"w-4 h-4"}),_au?\`គណនី៖ \${_au.fullName}\`:" ចូល / បង្កើតគណនី (Telegram)"]}),_au&&_logout&&e.jsxs("button",{onClick:()=>{_logout(),w==null||w()},className:"w-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 border border-rose-200",children:[e.jsx(xT,{className:"w-4 h-4"})," ចាកចេញ (Log Out)"]}),`,
  "k3e mobile drawer account & logout"
);

// 7) Upgrade krt (App): authUser state, workspaceVersion key, session init + server data hydration, 1500ms sync, Z extra restore, and handleServerLogout
replaceExact(
  `,[Y,U]=y.useState(()=>localStorage.getItem(\`\${Si}_font\`)||"Battambang"),[q,ae]=y.useState(()=>localStorage.getItem(\`\${Si}_theme\`)||"default"),[ie,re]=y.useState(()=>localStorage.getItem(\`\${Si}_fontsize\`)||"base"),`,
  `;const[authUser,setAuthUser]=y.useState(()=>(typeof window<"u"&&window.__teacherAuth)?window.__teacherAuth.getUser():null),[workspaceVer,setWorkspaceVer]=y.useState(0);y.useEffect(()=>{if(typeof window>"u"||!window.__teacherAuth)return;return window.__teacherAuth.subscribe(sn=>setAuthUser(sn.user))},[]);const[Y,U]=y.useState(()=>localStorage.getItem(\`\${Si}_font\`)||"Battambang"),[q,ae]=y.useState(()=>localStorage.getItem(\`\${Si}_theme\`)||"default"),[ie,re]=y.useState(()=>localStorage.getItem(\`\${Si}_fontsize\`)||"base"),`,
  "krt authUser and workspaceVer states"
);

replaceExact(
  `Z=(ke,st)=>{ke&&(ke.year&&(Ww(ke.year),i(ke.year)),ke.teacher&&d(ke.teacher),ke.students&&h(ke.students),ke.attendance&&w(ke.attendance),ke.grades&&N(ke.grades),ke.logbook&&A(ke.logbook),ke.inventory&&T(ke.inventory),ke.plc&&X(ke.plc),ke.quizzes&&O(ke.quizzes),ke.libraryBooks&&M(ke.libraryBooks),um(ke),st&&Ah(st))}`,
  `Z=(ke,st)=>{ke&&(ke.year&&(Ww(ke.year),i(ke.year)),ke.teacher&&d(ke.teacher),ke.students&&h(ke.students),ke.attendance&&w(ke.attendance),ke.grades&&N(ke.grades),ke.logbook&&A(ke.logbook),ke.inventory&&T(ke.inventory),ke.plc&&X(ke.plc),ke.quizzes&&O(ke.quizzes),ke.libraryBooks&&M(ke.libraryBooks),um(ke),st&&Ah(st));if(st){try{const parsedSt=typeof st=="string"?JSON.parse(st):st;parsedSt&&parsedSt.extra&&(parsedSt.extra.font&&U(parsedSt.extra.font),parsedSt.extra.theme&&ae(parsedSt.extra.theme),parsedSt.extra.fontSize&&re(parsedSt.extra.fontSize))}catch{}}setWorkspaceVer(v=>v+1);if(typeof window<"u")window.dispatchEvent(new CustomEvent("teacher-workspace-restored"))},applyServerBundle=async(bundleStr,userObj)=>{if(!bundleStr)return;window.__teacherAuth&&window.__teacherAuth.setRestoring(!0);try{const res=sw(bundleStr);if(res&&res.success){const curYear=Qi();const bundleData=Zl(curYear);if(userObj&&userObj.fullName&&bundleData.teacher&&!bundleData.teacher.name){bundleData.teacher.name=userObj.fullName}Z(bundleData,bundleStr)}}finally{setTimeout(()=>{window.__teacherAuth&&window.__teacherAuth.setRestoring(!1)},1200)}},handleServerLogout=async()=>{if(typeof window<"u"&&window.__teacherAuth){await window.__teacherAuth.logout(!0);await window.__teacherAuth.clearLocalWorkspace()}Ww(am);i(am);const defTeacher={...E3,academicYear:am};d(defTeacher);h(kde);w({});N({});A([]);T(lU);X([]);O(Gw);M(Xg);U("Battambang");ae("default");re("base");setWorkspaceVer(v=>v+1);if(typeof window<"u")window.dispatchEvent(new CustomEvent("teacher-workspace-restored"));Re("បានចាកចេញពីគណនី! ទិន្នន័យរបស់អ្នកត្រូវបានរក្សាទុកសុវត្ថិភាពលើ Server។");me(!0)}`,
  "krt Z, applyServerBundle, handleServerLogout"
);

// Session auto-restore on mount (matches exact snapshot needle)
replaceExact(
  `const[Ge,xt]=y.useState(Th.currentUser);y.useEffect(()=>{fU(),(async()=>{try{const bt=await uU();`,
  `const[Ge,xt]=y.useState(Th.currentUser);y.useEffect(()=>{let mounted=!0;if(typeof window<"u"&&window.__teacherAuth){window.__teacherAuth.initSession().then(async sess=>{if(!mounted||!sess||!sess.authenticated)return;setAuthUser(sess.user);try{const srv=await window.__teacherAuth.fetchData();if(!mounted||!srv||!srv.bundle)return;const localLm=Number($r(Qi(),"last_modified",0))||0;const srvLm=Number(srv.updatedAt)||0;if(srvLm>localLm||localLm===0){await applyServerBundle(srv.bundle,srv.user);Re(\`បានស្តារគណនី \${(srv.user&&srv.user.fullName)||""} & ទិន្នន័យពី Server រួចរាល់! ☁️✅\`)}}catch(er){console.warn("Session restore fetch:",er)}})}return()=>{mounted=!1}},[]);y.useEffect(()=>{fU(),(async()=>{try{const bt=await uU();`,
  "krt session init restore on mount"
);

// 1500ms auto-backup server sync (matches exact snapshot needle)
replaceExact(
  `if(await Ah(bt),(st=Th.currentUser)!=null&&st.uid){const pt=$r(n,"moeys_pri_form_data",void 0),Ht=$r(n,"moeys_pri_live_sync_active",void 0),Tt={year:n,teacher:c,students:u,attendance:m,grades:j,logbook:B,inventory:D,plc:E,quizzes:H,libraryBooks:z,priFormData:pt,priLiveSyncActive:Ht,lastModified:Date.now()};await cm(Th.currentUser.uid,Tt)}`,
  `if(await Ah(bt),typeof window<"u"&&window.__teacherAuth&&window.__teacherAuth.isLoggedIn()&&!window.__teacherAuth.isRestoring()){await window.__teacherAuth.syncNow(bt,c)}if((st=Th.currentUser)!=null&&st.uid){const lm=Date.now(),pt=$r(n,"moeys_pri_form_data",void 0),Ht=$r(n,"moeys_pri_live_sync_active",void 0),Tt={year:n,teacher:c,students:u,attendance:m,grades:j,logbook:B,inventory:D,plc:E,quizzes:H,libraryBooks:z,priFormData:pt,priLiveSyncActive:Ht,lastModified:lm};await cm(Th.currentUser.uid,Tt)&&Gr(n,"last_modified",lm)}`,
  "krt 1500ms auto-backup server sync"
);

// Pass authUser, onLogout, onRestoreServerBundle, and key={workspaceVer} on <main>
replaceExact(
  `e.jsx(k3e,{currentTab:s,onTabChange:a,teacher:c,onOpenProfile:()=>Xe(!0),onOpenGroupChat:()=>ze(!0),onOpenCustomize:()=>R(!0),onOpenAccountSync:()=>se(!0),onOpenLampAuth:()=>me(!0),onOpenHealthEducation:()=>Ve(!0),onPrint:Ee,isCollapsed:ue,onToggleCollapse:et,isMobileOpen:de,onCloseMobile:()=>Ce(!1)}),e.jsxs("div",{className:"flex-1 flex flex-col min-w-0 max-w-full print-area print:overflow-visible print:h-auto print:block print:m-0 print:p-0",children:[e.jsx(B3e,{teacher:c,currentYear:n,onOpenYearManager:()=>o(!0),onOpenProfile:()=>Xe(!0),onOpenUpgrade:()=>Qe(!0),onOpenCustomize:()=>R(!0),onPrint:Ee,isSidebarCollapsed:ue,onToggleSidebar:et,onOpenMobileMenu:()=>Ce(!0),onOpenAccountSync:()=>se(!0),onOpenLampAuth:()=>me(!0),onOpenTeacherNotices:()=>vt(!0)}),e.jsxs("main",{`,
  `e.jsx(k3e,{currentTab:s,onTabChange:a,teacher:c,onOpenProfile:()=>Xe(!0),onOpenGroupChat:()=>ze(!0),onOpenCustomize:()=>R(!0),onOpenAccountSync:()=>se(!0),onOpenLampAuth:()=>me(!0),onOpenHealthEducation:()=>Ve(!0),onPrint:Ee,isCollapsed:ue,onToggleCollapse:et,isMobileOpen:de,onCloseMobile:()=>Ce(!1),authUser:authUser,onLogout:handleServerLogout}),e.jsxs("div",{className:"flex-1 flex flex-col min-w-0 max-w-full print-area print:overflow-visible print:h-auto print:block print:m-0 print:p-0",children:[e.jsx(B3e,{teacher:c,currentYear:n,onOpenYearManager:()=>o(!0),onOpenProfile:()=>Xe(!0),onOpenUpgrade:()=>Qe(!0),onOpenCustomize:()=>R(!0),onPrint:Ee,isSidebarCollapsed:ue,onToggleSidebar:et,onOpenMobileMenu:()=>Ce(!0),onOpenAccountSync:()=>se(!0),onOpenLampAuth:()=>me(!0),onOpenTeacherNotices:()=>vt(!0),authUser:authUser,onLogout:handleServerLogout}),e.jsxs("main",{key:workspaceVer,`,
  "krt wire k3e, B3e, main key"
);

replaceExact(
  `e.jsx(Utt,{isOpen:J,onClose:()=>se(!1),teacher:c,onUpdateTeacher:d,onShowToast:Re,activeAcademicYear:n,students:u,attendance:m,grades:j,logbook:B,inventory:D,plc:E,quizzes:H,libraryBooks:z,onRestoreFullBundle:Z}),e.jsx(Ztt,{isOpen:le,onClose:()=>me(!1),teacher:c,onUpdateTeacher:d,onShowToast:Re}),`,
  `e.jsx(Utt,{isOpen:J,onClose:()=>se(!1),teacher:c,onUpdateTeacher:d,onShowToast:Re,activeAcademicYear:n,students:u,attendance:m,grades:j,logbook:B,inventory:D,plc:E,quizzes:H,libraryBooks:z,onRestoreFullBundle:Z,authUser:authUser,onOpenLampAuth:()=>me(!0),onLogoutAccount:handleServerLogout,onRestoreServerBundle:applyServerBundle}),e.jsx(Ztt,{isOpen:le,onClose:()=>me(!1),teacher:c,onUpdateTeacher:d,onShowToast:Re,authUser:authUser,onRestoreServerBundle:applyServerBundle,onLogoutAccount:handleServerLogout}),`,
  "krt wire Utt and Ztt props"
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
