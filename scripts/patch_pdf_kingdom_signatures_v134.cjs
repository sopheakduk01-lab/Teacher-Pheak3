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

// 1. Kingdom header top centered in Oi Ut()
const khStart = code.indexOf('${V.showKingdomHeader?');
if (khStart !== -1) {
  const khEnd = code.indexOf(':`', khStart);
  if (khEnd !== -1) {
    const targetKh = code.slice(khStart, khEnd + 2);
    replaceExact("Oi Ut() Kingdom header top-centered", targetKh, '${V.showKingdomHeader?`');
  }
}

// 2. Oi Ut() signature block ordering (Teacher first, Principal after)
const sigStart = code.indexOf('<!-- ជួរទី១ ខាងលើ: ហត្ថលេខាគ្រូបន្ទុកថ្នាក់ -->');
if (sigStart !== -1) {
  const sigEnd = code.indexOf('</div>            </div>', sigStart + 400);
  if (sigEnd !== -1) {
    const targetSig = code.slice(sigStart, sigEnd + 18);
    const replacementSig = '<!-- ជួរទី១ ខាងលើ: ហត្ថលេខាគ្រូបន្ទុកថ្នាក់ (ធ្វើឡើងមុន) -->            <div style="display: flex; justify-content: flex-end; margin-bottom: ' + '${isOnePageDoc?"6px":"14px"};">' + '              <div style="text-align: center; min-width: 260px; ' + '${Re("right_signature")}' + '">' + '                <div style="font-size: 0.88em; color: #475569; margin-bottom: ' + '${isOnePageDoc?"2px":"4px"}; white-space: pre-line; ' + '${Re("location_date")}' + '">' + '${O.locationAndDate}' + '</div>' + '                <div style="font-weight: bold; font-size: 0.94em; color: #0a1b4d;">' + '${O.rightSignatureTitle}' + '</div>' + '                <div style="height: ' + '${isOnePageDoc?"24px":"48px"};' + '"></div>' + '                <div style="font-weight: bold; font-size: 0.98em; color: #0f172a;">' + '${O.rightSignatureName}' + '</div>' + '              </div>' + '            </div>' + '            <!-- ជួរទី២ ខាងក្រោម: ហត្ថលេខានាយកសាលា (ពិនិត្យ និងអនុម័តក្រោយ) -->            <div style="display: flex; justify-content: flex-start; margin-top: 6px;">' + '              <div style="text-align: center; min-width: 240px; ' + '${Re("left_signature")}' + '">' + '                <div style="font-weight: bold; font-size: 0.92em; white-space: pre-line; color: #b45309;">' + '${O.leftSignatureTitle}' + '</div>' + '                ' + '${V.showStampBox?(isOnePageDoc?\'<div class="stamp-box" style="padding: 5px; margin: 3px auto; border-color:#f59e0b; color:#b45309;">ទីតាំងប្រោះត្រា</div>\':\'<div class="stamp-box" style="margin: 6px auto; border-color:#f59e0b; color:#b45309;">ទីតាំងប្រោះត្រា</div>\'):`<div style="height: ' + '${isOnePageDoc?"24px":"48px"};' + '"></div>`}' + '                <div style="font-weight: bold; font-size: 0.98em; color: #0f172a;">' + '${O.leftSignatureName||"..........................................."}' + '</div>' + '              </div>' + '            </div>';
    replaceExact("Oi Ut() signature order", targetSig, replacementSig);
  }
}

// 3. met buildCommitteePdfHtml sigBlock and khHeader
const metSigStart = code.indexOf('const sigBlock=`<table style="width:100%;');
if (metSigStart !== -1) {
  const metSigEnd = code.indexOf('</table>`;', metSigStart);
  if (metSigEnd !== -1) {
    const targetMetSig = code.slice(metSigStart, metSigEnd + 10);
    const replacementMetSig = 'const sigBlock=`<div style="margin-top:14px;page-break-inside:avoid;"><div style="display:flex;justify-content:flex-end;margin-bottom:10px;"><div style="text-align:center;min-width:240px;"><div style="color:#475569;font-size:8.5pt;">\${escC(B.mandateDateKhmer||"")}</div><div style="font-family:\'Moul\',serif;font-size:9pt;color:#0a1b4d;margin-top:2px;">គ្រូបន្ទុក\${escC(B.gradeName||"ថ្នាក់")}</div><div style="height:32px;"></div><div style="font-weight:800;font-size:9.5pt;color:#0f172a;">\${escC(B.teacherName||"")}</div></div></div><div style="display:flex;justify-content:flex-start;"><div style="text-align:center;min-width:220px;"><div style="color:#475569;font-size:8.5pt;">\${escC(B.approvalDateKhmer||"")}</div><div style="font-weight:700;font-size:9pt;color:#b45309;margin-top:2px;">បានឃើញ និងឯកភាព</div><div style="font-family:\'Moul\',serif;font-size:9pt;color:#0a1b4d;margin-top:2px;">នាយកសាលា</div><div style="border:1.5px dashed #f59e0b;border-radius:6px;padding:4px;width:100px;margin:3px auto;color:#b45309;font-size:7.5pt;">ទីតាំងប្រោះត្រា</div><div style="font-weight:800;font-size:9.5pt;color:#0f172a;">\${escC(B.principalName||"")}</div></div></div></div>`;';
    replaceExact("met buildCommitteePdfHtml sigBlock", targetMetSig, replacementMetSig);
  }
}

const metKhStart = code.indexOf('const khHeader=`<table style="width:100%;');
if (metKhStart !== -1) {
  const metKhEnd = code.indexOf('</table>`;', metKhStart);
  if (metKhEnd !== -1) {
    const targetMetKh = code.slice(metKhStart, metKhEnd + 10);
    const replacementMetKh = 'const khHeader=`<div style="text-align:center;margin-bottom:10px;padding-bottom:6px;border-bottom:1.5px solid #0a1b4d;"><div style="font-family:\'Moul\',serif;font-size:11.5pt;color:#0a1b4d;letter-spacing:0.5px;">ព្រះរាជាណាចក្រកម្ពុជា</div><div style="font-family:\'Moul\',serif;font-size:10pt;color:#0a1b4d;margin-top:2px;">ជាតិ សាសនា ព្រះមហាក្សត្រ</div><div style="font-size:8.5pt;letter-spacing:2px;font-weight:bold;color:#b45309;margin-top:2px;">— ༺ ៚ ༻ —</div></div><table style="width:100%;border-collapse:collapse;margin-bottom:8px;font-size:9pt;"><tr><td style="width:50%;text-align:left;font-weight:700;color:#334155;">\${escC(B.schoolName||"")}</td><td style="width:50%;text-align:right;color:#475569;">ការិយាល័យអប់រំ ស្រុក\${escC(B.districtName||"")} • ខេត្ត\${escC(B.provinceName||"")}</td></tr></table>\`;';
    replaceExact("met buildCommitteePdfHtml khHeader", targetMetKh, replacementMetKh);
  }
}

// TypeScript AST check
const sf = ts.createSourceFile("index-BwPwHqBe.js", code, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
if (sf.parseDiagnostics && sf.parseDiagnostics.length > 0) {
  const first = sf.parseDiagnostics[0];
  const lc = sf.getLineAndCharacterOfPosition(first.start);
  console.error("TS Parse Error:", first.messageText, "at line", lc.line + 1, "col", lc.character + 1);
  process.exit(1);
}

fs.writeFileSync(targetPath, code, "utf8");
console.log(`[DONE] Patched v134 successfully (${originalLen} -> ${code.length} bytes), 0 AST diagnostics.`);
