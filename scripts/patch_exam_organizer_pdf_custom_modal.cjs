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

// 1. Add PDF modal states after _noticeModal
replaceExact(
  "Add_Pdf_Modal_States",
  `var _noticeModal = y.useState(false);      var noticeModalOpen = _noticeModal[0], setNoticeModalOpen = _noticeModal[1];`,
  `var _noticeModal = y.useState(false);      var noticeModalOpen = _noticeModal[0], setNoticeModalOpen = _noticeModal[1];      var _pdfModal = y.useState(false);      var pdfModalOpen = _pdfModal[0], setPdfModalOpen = _pdfModal[1];      var _pdfPaper = y.useState("A4");      var pdfPaperSize = _pdfPaper[0], setPdfPaperSize = _pdfPaper[1];      var _pdfOrient = y.useState("portrait");      var pdfOrientation = _pdfOrient[0], setPdfOrientation = _pdfOrient[1];      var _pdfGen = y.useState(false);      var pdfGenerating = _pdfGen[0], setPdfGenerating = _pdfGen[1];`
);

// 2. Update handleDownloadPdf to open pdf modal or execute download
replaceExact(
  "Update_handleDownloadPdf",
  `function handleDownloadPdf() {        if (currentView === "schedule") {          printOfficialHtml(buildSchedulePrintHtml(headerData, currentGrade, items), headerData.examTitle);        } else if (currentView === "notice") {          printOfficialHtml(buildNoticePrintHtml(headerData, currentGrade, noticeData), "សេចក្តីជូនដំណឹងប្រឡង");        } else {          window.print();        }      }`,
  `function handleDownloadPdf() {        setPdfModalOpen(true);      }      function handleExecutePdfDownload() {        var htmlStr = "";        var filename = "កាលវិភាគប្រឡង_ថ្នាក់ទី" + currentGrade;        if (currentView === "schedule") {          htmlStr = buildSchedulePrintHtml(headerData, currentGrade, items);          filename = "កាលវិភាគប្រឡង_ថ្នាក់ទី" + currentGrade;        } else if (currentView === "notice") {          htmlStr = buildNoticePrintHtml(headerData, currentGrade, noticeData);          filename = "សេចក្តីជូនដំណឹងប្រឡង";        } else {          htmlStr = "<!DOCTYPE html><html><head><meta charset='utf-8'><title>ប្លង់តុសិស្ស</title></head><body>" + document.body.innerHTML + "</body></html>";
          filename = "ប្លង់តុសិស្ស_ថ្នាក់ទី" + currentGrade;
        }
        if (window.__khmDownloadPdfFromHtml) {
          setPdfGenerating(true);
          onShowToast("កំពុងបង្កើតឯកសារ PDF... សូមរង់ចាំបន្តិច!");
          window.__khmDownloadPdfFromHtml(htmlStr, {
            filename: filename,
            paperSize: pdfPaperSize,
            orientation: pdfOrientation,
            scale: 2
          })
          .then(function() {
            setPdfGenerating(false);
            onShowToast("ទាញយក PDF បានជោគជ័យ!");
            setPdfModalOpen(false);
          })
          .catch(function(err) {
            setPdfGenerating(false);
            console.error(err);
            onShowToast("មានបញ្ហាក្នុងការទាញយក PDF! កំពុងបើកផ្ទាំងបោះពុម្ពជំនួស...");
            handlePrint();
          });
        } else {
          handlePrint();
        }
      }`
);

// 3. Rename button text to "ទាញយក / សម្រួល PDF"
replaceExact(
  "Rename_Pdf_Button_Text",
  `onClick: handleDownloadPdf,                      className: "flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md transition active:scale-95 cursor-pointer",                      children: [                        e.jsx(Vs, { className: "w-4 h-4" }),                        e.jsx("span", { children: "ទាញយក PDF" })                      ]                    })`,
  `onClick: handleDownloadPdf,                      className: "flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md transition active:scale-95 cursor-pointer",                      children: [                        e.jsx(Vs, { className: "w-4 h-4" }),                        e.jsx("span", { children: "ទាញយក / សម្រួល PDF" })                      ]                    })`
);

// 4. Render PDF Export Modal right at the end of modals array
replaceExact(
  "Append_Pdf_Modal_Ui",
  `children: "រក្សាទុកសេចក្តីជូនដំណឹង"                        }                      ]                    })                  ]                })              ]            })          })        ]      });`,
  `children: "រក្សាទុកសេចក្តីជូនដំណឹង"                        }                      ]                    })                  ]                })              ]            })          }),pdfModalOpen && e.jsx("div", {            className: "fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print overflow-y-auto",            children: e.jsxs("div", {              className: "bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4 my-8",              children: [                e.jsxs("div", {                  className: "flex items-center justify-between pb-3 border-b border-slate-100",                  children: [                    e.jsx("h3", { className: "text-base font-bold text-slate-900", children: "⚙️ កំណត់ទម្រង់ និងទាញយក PDF" }),                    e.jsx("button", {                      type: "button",                      onClick: function () { setPdfModalOpen(false); },                      className: "text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer",                      children: e.jsx(Mr, { className: "w-5 h-5" })                    })                  ]                }),                e.jsxs("div", {                  className: "space-y-3.5 text-xs",                  children: [                    e.jsxs("div", {                      children: [                        e.jsx("label", { className: "block font-bold text-slate-700 mb-1", children: "ទំហំក្រដាស (Paper Size)" }),                        e.jsxs("select", {                          value: pdfPaperSize,                          onChange: function (ev) { setPdfPaperSize(ev.target.value); },                          className: "w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800",                          children: [                            e.jsx("option", { value: "A4", children: "A4 (ស្តង់ដារ MoEYS)" }),                            e.jsx("option", { value: "A5", children: "A5 (តូច)" }),                            e.jsx("option", { value: "A3", children: "A3 (ធំ)" })                          ]                        })                      ]                    }),                    e.jsxs("div", {                      children: [                        e.jsx("label", { className: "block font-bold text-slate-700 mb-1", children: "ទម្រង់ក្រដាស (Orientation)" }),                        e.jsxs("select", {                          value: pdfOrientation,                          onChange: function (ev) { setPdfOrientation(ev.target.value); },                          className: "w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800",                          children: [                            e.jsx("option", { value: "portrait", children: "បញ្ឈរ (Portrait)" }),                            e.jsx("option", { value: "landscape", children: "ផ្ដេក (Landscape)" })                          ]                        })                      ]                    }),                    e.jsx("div", {                      className: "p-3 bg-sky-50 border border-sky-200 rounded-xl text-sky-950 text-[11px] leading-relaxed",                      children: "💡 ប្រព័ន្ធនឹងរៀបចំទម្រង់ក្រដាស A4/A5 ស្វ័យប្រវត្តិតាមស្ដង់ដារក្រសួងអប់រំ យុវជន និងកីឡា ພ້ອមរក្សាគុណភាពច្បាស់ក្រឡែត។"                    })                  ]                }),                e.jsxs("div", {                  className: "pt-3 flex items-center justify-end gap-2 border-t border-slate-100",                  children: [                    e.jsx("button", {                      type: "button",                      onClick: function () { setPdfModalOpen(false); },                      className: "px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs sm:text-sm font-medium cursor-pointer",                      children: "បោះបង់"                    }),                    e.jsx("button", {                      type: "button",                      onClick: handleExecutePdfDownload,                      disabled: pdfGenerating,                      className: "px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5",                      children: pdfGenerating ? "កំពុងបង្កើត PDF..." : "📥 ទាញយក PDF ឥឡូវនេះ"                    })                  ]                ])              ]            })          })        ]      });`
);

fs.writeFileSync(targetPath, s, "utf8");
console.log("Successfully patched exam organizer PDF modal in index-BwPwHqBe.js! Size:", (s.length / 1024).toFixed(1), "KB");
