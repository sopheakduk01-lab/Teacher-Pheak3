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

// 1. Declare KhmPrimaryExamOrganizer wrapper right before ytt component
replaceExact(
  "Define_KhmPrimaryExamOrganizer",
  `;const ytt=({teacher:r,currentYear:t,`,
  `;const KhmPrimaryExamOrganizer=props=>{const Comp=y.useMemo(()=>window.__khmExamOrganizer?window.__khmExamOrganizer.createComponent(y,e,MCe,{Is,gy,Sn,ts,ca,ta,Wa,Mr,Vs}):null,[]);return Comp?e.jsx(Comp,props):null};const ytt=({teacher:r,currentYear:t,`
);

// 2. Allow "exam_org" in sessionStorage target_admin_section sub-tab list for sec1
replaceExact(
  "Allow_exam_org_subtab",
  `["students","id_cards","attendance","grades","honor_roll","monitoring","pri","trainees","stats","behavior","thursday_report","plp","book_borrowing"]`,
  `["students","id_cards","attendance","grades","honor_roll","monitoring","pri","trainees","stats","behavior","thursday_report","plp","book_borrowing","exam_org"]`
);

// 3. Add exam_org sub-tab button inside sec1 navigation bar
replaceExact(
  "Add_sec1_exam_org_tab",
  `{id:"book_borrowing",label:\`បញ្ជីខ្ចីសៀវភៅ (\${Q.length})\`,icon:ip,badge:"រដ្ឋបាលទី១"},{id:"plp",label:"PLP MoEYS Portal",icon:m0}`,
  `{id:"exam_org",label:"រៀបចំការប្រឡង (កាលវិភាគ • ប្លង់តុ • ជូនដំណឹង)",icon:Is,badge:"រដ្ឋបាលទី១"},{id:"book_borrowing",label:\`បញ្ជីខ្ចីសៀវភៅ (\${Q.length})\`,icon:ip,badge:"រដ្ឋបាលទី១"},{id:"plp",label:"PLP MoEYS Portal",icon:m0}`
);

// 4. Render KhmPrimaryExamOrganizer when ie === "exam_org" inside sec1
replaceExact(
  "Render_sec1_exam_org_panel",
  `ie==="book_borrowing"&&e.jsx(dre,{students:n,borrowings:Q,libraryBooks:M,onAddBorrowing:Nu,onUpdateBorrowing:Lp,onDeleteBorrowing:Nx,activeBannerTheme:Re})]})`,
  `ie==="book_borrowing"&&e.jsx(dre,{students:n,borrowings:Q,libraryBooks:M,onAddBorrowing:Nu,onUpdateBorrowing:Lp,onDeleteBorrowing:Nx,activeBannerTheme:Re}),ie==="exam_org"&&e.jsx(KhmPrimaryExamOrganizer,{teacher:r,students:n,onShowToast:F})]})`
);

fs.writeFileSync(targetPath, s, "utf8");
console.log("Successfully integrated exam_org into sec1! Size:", (s.length / 1024).toFixed(1), "KB");
