const fs = require("fs");
const path = require("path");

const targetPath = path.join(__dirname, "../public/exam-organizer-ui.js");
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

// 1. Add handleDownloadPdf alongside handlePrint
replaceExact(
  "Add_handleDownloadPdf",
  `      function handlePrint() {
        if (currentView === "schedule") {
          printOfficialHtml(buildSchedulePrintHtml(headerData, currentGrade, items), headerData.examTitle);
        } else if (currentView === "notice") {
          printOfficialHtml(buildNoticePrintHtml(headerData, currentGrade, noticeData), "សេចក្តីជូនដំណឹងប្រឡង");
        } else {
          window.print();
        }
      }`,
  `      function handlePrint() {
        if (currentView === "schedule") {
          printOfficialHtml(buildSchedulePrintHtml(headerData, currentGrade, items), headerData.examTitle);
        } else if (currentView === "notice") {
          printOfficialHtml(buildNoticePrintHtml(headerData, currentGrade, noticeData), "សេចក្តីជូនដំណឹងប្រឡង");
        } else {
          window.print();
        }
      }
      function handleDownloadPdf() {
        var htmlStr = "";
        var filename = "កាលវិភាគប្រឡង_ថ្នាក់ទី" + currentGrade;
        if (currentView === "schedule") {
          htmlStr = buildSchedulePrintHtml(headerData, currentGrade, items);
          filename = "កាលវិភាគប្រឡង_ថ្នាក់ទី" + currentGrade;
        } else if (currentView === "notice") {
          htmlStr = buildNoticePrintHtml(headerData, currentGrade, noticeData);
          filename = "សេចក្តីជូនដំណឹងប្រឡង";
        } else {
          htmlStr = "<!DOCTYPE html><html><head><meta charset='utf-8'><title>ប្លង់តុសិស្ស</title></head><body>" + document.body.innerHTML + "</body></html>";
          filename = "ប្លង់តុសិស្ស_ថ្នាក់ទី" + currentGrade;
        }
        if (window.__khmDownloadPdfFromHtml) {
          onShowToast("កំពុងបង្កើត PDF... សូមរង់ចាំបន្តិច!");
          window.__khmDownloadPdfFromHtml(htmlStr, { filename: filename, paperSize: "A4", orientation: "portrait" })
            .then(function() {
              onShowToast("ទាញយក PDF បានជោគជ័យ!");
            })
            .catch(function(err) {
              console.error(err);
              onShowToast("មានបញ្ហាក្នុងការទាញយក PDF! កំពុងប្រើប្រាស់មុខងារបោះពុម្ពជំនួស...");
              handlePrint();
            });
        } else {
          handlePrint();
        }
      }`
);

// 2. Add "ទាញយក PDF" button next to Print button
replaceExact(
  "Add_DownloadPdf_Button",
  `            currentView !== "seating" && e.jsxs("button", {
                      type: "button",
                      onClick: handlePrint,
                      className: "flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md transition active:scale-95 cursor-pointer",
                      children: [
                        e.jsx(ts, { className: "w-4 h-4" }),
                        e.jsx("span", { children: "បោះពុម្ព (Print)" })
                      ]
                    })`,
  `            currentView !== "seating" && e.jsxs("div", {
                      className: "flex items-center gap-2",
                      children: [
                        e.jsxs("button", {
                          type: "button",
                          onClick: handleDownloadPdf,
                          className: "flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md transition active:scale-95 cursor-pointer",
                          children: [
                            e.jsx(Vs, { className: "w-4 h-4" }),
                            e.jsx("span", { children: "ទាញយក PDF" })
                          ]
                        }),
                        e.jsxs("button", {
                          type: "button",
                          onClick: handlePrint,
                          className: "flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md transition active:scale-95 cursor-pointer",
                          children: [
                            e.jsx(ts, { className: "w-4 h-4" }),
                            e.jsx("span", { children: "បោះពុម្ព (Print)" })
                          ]
                        })
                      ]
                    })`
);

fs.writeFileSync(targetPath, s, "utf8");
console.log("Successfully added PDF download feature to exam organizer! Size:", (s.length / 1024).toFixed(1), "KB");
