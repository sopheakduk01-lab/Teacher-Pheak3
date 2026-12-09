(function (global) {
  "use strict";

  var KH_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];
  var KH_LETTERS = ["ក", "ខ", "គ", "ឃ", "ង", "ច"];

  function toKh(n) {
    return String(n).split("").map(function (ch) {
      var d = parseInt(ch, 10);
      return isNaN(d) ? ch : KH_DIGITS[d];
    }).join("");
  }

  function escHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isPeriodSheetType(opts, title) {
    var st = (opts && opts.sheetType) || "";
    if (st === "monthly_exam" || st === "semester_1" || st === "semester_2") return true;
    return false;
  }

  function getExamBadgeText(opts) {
    var st = (opts && opts.sheetType) || "monthly_exam";
    if (st === "monthly_exam") {
      return opts && opts.examMonth ? "ប្រឡងប្រចាំខែ " + opts.examMonth : "ប្រឡងប្រចាំខែ";
    }
    if (st === "semester_1") return "ប្រឡងឆមាសទី ១";
    if (st === "semester_2") return "ប្រឡងឆមាសទី ២";
    if (st === "exam") return "ប្រឡងបញ្ចប់វគ្គ";
    return "វិញ្ញាសាប្រឡង";
  }

  var SECTION_META = {
    qcm: {
      title: "ការជ្រើសរើសចម្លើយត្រឹមត្រូវ (QCM)",
      instruction: "ចូរជ្រើសរើសចម្លើយដែលត្រឹមត្រូវបំផុត (ក, ខ, គ ឬ ឃ) ៖",
      twoCol: true
    },
    multi_select: {
      title: "ការជ្រើសរើសចម្លើយច្រើន (Multi-Select)",
      instruction: "ចូរគូសសញ្ញា [✔] លើចម្លើយត្រឹមត្រូវទាំងអស់ ៖",
      twoCol: true
    },
    true_false: {
      title: "សំណួរ ត្រូវ ឬ ខុស (True / False)",
      instruction: "ចូរគូសសញ្ញា [✔] ក្នុងប្រអប់ ត្រូវ ឬ ខុស ៖",
      twoCol: true
    },
    fill_blank: {
      title: "ការបំពេញចន្លោះ (Fill in the Blanks)",
      instruction: "ចូរបំពេញពាក្យត្រឹមត្រូវក្នុងចន្លោះខាងក្រោម ៖",
      twoCol: true
    },
    short_answer: {
      title: "សំណួរចម្លើយខ្លី (Short Answer)",
      instruction: "ចូរសរសេរចម្លើយខ្លីៗ និងត្រឹមត្រូវ ៖",
      twoCol: true
    },
    matching: {
      title: "ការផ្គូរផ្គងពាក្យ និងខ្លឹមសារ (Matching)",
      instruction: "ចូរផ្គូរផ្គងជួរ (ក) ទៅនឹងចម្លើយត្រឹមត្រូវនៅជួរ (ខ) ៖",
      twoCol: false
    },
    reading_comprehension: {
      title: "អត្ថបទអំណាន និងសំណួរយល់ន័យ (Reading)",
      instruction: "ចូរអានអត្ថបទខាងក្រោម រួចឆ្លើយសំណួរឱ្យបានត្រឹមត្រូវ ៖",
      twoCol: false
    },
    pisa: {
      title: "សំណួរវិភាគស្ថានភាពជាក់ស្តែង (PISA)",
      instruction: "ចូរវិភាគទិន្នន័យ និងដោះស្រាយសំណួរខាងក្រោម ៖",
      twoCol: false
    },
    reorder_words: {
      title: "ការរៀបល្បះឱ្យបានត្រឹមត្រូវ (Word Ordering)",
      instruction: "ចូររៀបពាក្យខាងក្រោមឱ្យក្លាយជាល្បះត្រឹមត្រូវ ៖",
      twoCol: false
    },
    essay: {
      title: "សំណួរសរសេរកថាខណ្ឌ ឬ តែងសេចក្តី (Paragraph / Composition)",
      instruction: "ចូរសរសេររៀបចំគំនិត (ដើម-តួ-ចប់) ដោយប្រុងប្រយ័ត្នអក្ខរាវិរុទ្ធ និងវណ្ណយុត្ត ៖",
      twoCol: false
    },
    problem_solving: {
      title: "លំហាត់គណនា និងចំណោទ (Math & Science Problem Solving)",
      instruction: "ចូរអានប្រធានចំណោទ ជ្រើសរើសប្រមាណវិធី ដោះស្រាយជាជំហានៗ និងបញ្ជាក់ខ្នាត ៖",
      twoCol: false
    }
  };

  function getQuestionPts(q) {
    var raw = Number(q && q.points);
    if (!raw || isNaN(raw)) return 1;
    return raw >= 50 ? raw / 1000 : raw;
  }

  function formatPtsKh(pts) {
    var rounded = Math.round((Number(pts) || 0) * 100) / 100;
    return Number.isInteger(rounded) ? toKh(rounded) : toKh(String(rounded));
  }

  function getWritingLines(q, defLines) {
    var n = Number(q && q.writingLines);
    if (!n || isNaN(n)) return defLines;
    return Math.max(1, Math.min(30, Math.round(n)));
  }

  function getWritingLineHeight(q) {
    var h = Number(q && q.writingLineHeight);
    if (!h || isNaN(h)) return 28;
    return Math.max(20, Math.min(56, Math.round(h)));
  }

  function renderDottedLinesHtml(count, heightPx) {
    var out = "";
    for (var i = 0; i < count; i++) {
      out += '<div style="border-bottom:1.25px dotted #64748b;height:' + heightPx + 'px;"></div>';
    }
    return out;
  }

  function renderDottedLinesReact(e, count, heightPx) {
    var nodes = [];
    for (var i = 0; i < count; i++) {
      nodes.push(e.jsx("div", { className: "border-b border-dotted border-slate-400", style: { height: heightPx + "px" } }, i));
    }
    return nodes;
  }

  var READING_LEVEL_LABELS = {
    literal: "កម្រិតងាយ • ស្រង់ព័ត៌មាន",
    inferential: "កម្រិតវិភាគ • សន្និដ្ឋាន",
    moral: "សីលធម៌ • អត្ថន័យបង្កប់"
  };

  function getContinuationInfo(prevQuestions, curQuestions) {
    var prev = Array.isArray(prevQuestions) ? prevQuestions : [];
    var cur = Array.isArray(curQuestions) ? curQuestions : [];
    if (!prev.length) return { offset: 0, continuedFirst: false };
    var prevSecs = groupQuestions(prev, 0);
    var lastPrevType = prevSecs.length ? prevSecs[prevSecs.length - 1].type : null;
    var firstCurType = cur.length ? (cur[0].type || "qcm") : null;
    if (lastPrevType && firstCurType && lastPrevType === firstCurType) {
      return { offset: Math.max(0, prevSecs.length - 1), continuedFirst: true };
    }
    return { offset: prevSecs.length, continuedFirst: false };
  }

  function groupQuestions(questions, startOffset) {
    var list = Array.isArray(questions) ? questions : [];
    var off = startOffset || 0;
    var sections = [];
    var current = null;

    list.forEach(function (q, idx) {
      var tp = q.type || "qcm";
      var meta = SECTION_META[tp] || SECTION_META.qcm;
      if (!current || current.type !== tp) {
        current = {
          type: tp,
          title: meta.title,
          instruction: meta.instruction,
          twoCol: meta.twoCol,
          items: [],
          rows: [],
          totalPoints: 0
        };
        sections.push(current);
      }
      var pts = getQuestionPts(q);
      current.totalPoints += pts;
      current.items.push({ q: q, num: off + idx + 1 });
    });

    sections.forEach(function (sec) {
      if (sec.twoCol) {
        for (var i = 0; i < sec.items.length; i += 2) {
          sec.rows.push([sec.items[i], sec.items[i + 1] || null]);
        }
      } else {
        sec.items.forEach(function (it) {
          sec.rows.push([it]);
        });
      }
    });

    return sections;
  }

  function renderStubOnlyHtml(params) {
    var p = params || {};
    var opts = p.options || {};
    var compact = !!p.compact;
    var badge = getExamBadgeText(opts);
    var district = opts.districtOffice || "កម្រង / ការិយាល័យអប់រំ";
    var school = opts.schoolName || "................................................";
    var grade = p.grade || "ថ្នាក់ទី ៦";
    var sess = opts.examSession || opts.customDate || "........................";
    var fs = compact ? "7.8pt" : "8.6pt";
    var pad = compact ? "5px 7px" : "6px 10px";

    return (
      '<table class="khm-period-tbl" style="width:100%;border-collapse:separate;border-spacing:0;border:1.6px solid #1e293b;border-radius:10px;overflow:hidden;background:#ffffff;font-size:' + fs + ';line-height:1.42;margin-bottom:' + (compact ? "4px" : "6px") + ';page-break-inside:avoid;">' +
        '<tr>' +
          '<td style="width:29%;vertical-align:top;padding:' + pad + ';border-right:1px solid #94a3b8;background:#f8fafc;">' +
            '<div style="font-weight:700;color:#0f172a;font-size:' + (compact ? "7.5pt" : "8.3pt") + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escHtml(district) + '</div>' +
            '<div style="margin:3px 0 4px 0;"><span style="display:inline-block;background:#1e1b4b;color:#ffffff;padding:1.5px 8px;border-radius:6px;font-weight:700;font-size:' + (compact ? "7.5pt" : "8.3pt") + ';">' + escHtml(badge) + '</span></div>' +
            '<div style="color:#334155;">ហត្ថលេខាអនុរក្ស ៖ ......................</div>' +
          '</td>' +
          '<td style="width:44%;vertical-align:top;padding:' + pad + ';border-right:1.6px dashed #475569;background:#ffffff;">' +
            '<div style="color:#0f172a;">សាលាបឋមសិក្សា ៖ <strong>' + escHtml(school) + '</strong></div>' +
            '<div style="margin-top:2px;color:#0f172a;"><strong>' + escHtml(grade) + '</strong> &nbsp;•&nbsp; នាមត្រកូល-នាមខ្លួន ៖ .................................</div>' +
            '<div style="margin-top:2px;color:#334155;">ថ្ងៃខែឆ្នាំកំណើត ៖ ...../...../....... &nbsp; ហត្ថលេខា ៖ .............</div>' +
          '</td>' +
          '<td style="width:27%;vertical-align:top;padding:' + pad + ';background:#f8fafc;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">' +
              '<span style="font-size:7pt;font-weight:700;color:#64748b;">✂ ផ្នែកអក្សរសម្ងាត់</span>' +
            '</div>' +
            '<div style="color:#0f172a;">សម័យប្រឡង ៖ <strong>' + escHtml(sess) + '</strong></div>' +
            '<div style="margin-top:2px;color:#334155;">លេខបន្ទប់ ៖ ........ &nbsp; លេខតុ ៖ ........</div>' +
            '<div style="margin-top:3px;border:1px dashed #64748b;border-radius:5px;padding:1.5px 6px;background:#ffffff;color:#0f172a;font-weight:700;">អក្សរសម្ងាត់ ៖ ....................</div>' +
          '</td>' +
        '</tr>' +
      '</table>'
    );
  }

  function renderPeriodHeaderHtml(params) {
    var p = params || {};
    var opts = p.options || {};
    var compact = !!p.compact;
    var subj = (p.subject || "") + (opts.subSubject ? " (" + opts.subSubject + ")" : "");
    var dur = p.examDuration || "៦០ នាទី";
    var totalScore = opts.totalScore || "១០ ពិន្ទុ";
    var fs = compact ? "7.8pt" : "8.6pt";
    var stubHtml = opts.showStudentBox === false
      ? '<div style="border:1.6px solid #1e293b;border-radius:10px;padding:6px 10px;background:#f8fafc;margin-bottom:5px;display:flex;justify-content:space-between;align-items:center;"><span style="font-weight:700;">' + escHtml(opts.schoolName || "សាលាបឋមសិក្សា") + '</span><span style="background:#1e1b4b;color:#fff;padding:2px 10px;border-radius:6px;font-weight:700;">' + escHtml(getExamBadgeText(opts)) + '</span></div>'
      : renderStubOnlyHtml(p);

    var barHtml =
      '<table class="khm-period-tbl" style="width:100%;border-collapse:separate;border-spacing:0;border:1.5px solid #1e293b;border-radius:8px;overflow:hidden;background:#f8fafc;font-size:' + fs + ';margin-bottom:' + (compact ? "5px" : "8px") + ';page-break-inside:avoid;">' +
        '<tr>' +
          '<td style="padding:4px 9px;border-right:1px solid #cbd5e1;">វិញ្ញាសា ៖ <strong style="color:#1e1b4b;">' + escHtml(subj) + '</strong></td>' +
          '<td style="padding:4px 9px;border-right:1px solid #cbd5e1;white-space:nowrap;">រយៈពេល ៖ <strong>' + escHtml(dur) + '</strong></td>' +
          '<td style="padding:4px 9px;border-right:1px solid #cbd5e1;white-space:nowrap;">ពិន្ទុសរុប ៖ <strong>' + escHtml(totalScore) + '</strong></td>' +
          '<td style="padding:4px 9px;background:#eef2ff;text-align:right;white-space:nowrap;font-weight:700;color:#1e1b4b;">លទ្ធផលពិន្ទុ ៖ ............ / ១០</td>' +
        '</tr>' +
      '</table>';

    return stubHtml + barHtml;
  }

  function renderCompactQuestionHtml(item, opts, compact) {
    if (!item) return "";
    var q = item.q;
    var tp = q.type || "qcm";
    var numStr = toKh(item.num);
    var fsQ = compact ? "8.6pt" : "9.4pt";
    var fsOpt = compact ? "8.2pt" : "8.9pt";
    var ptsTag = opts.showPoints
      ? ' <span style="font-size:7.6pt;font-weight:400;color:#64748b;">(' + formatPtsKh(getQuestionPts(q)) + 'ព.)</span>'
      : "";

    var head = '<div style="font-weight:700;color:#0f172a;font-size:' + fsQ + ';line-height:1.42;margin-bottom:4px;word-break:break-word;">' +
      numStr + '. ' + escHtml(q.question) + ptsTag + '</div>';

    var body = "";
    if (tp === "qcm" || tp === "multi_select") {
      body = '<div style="padding-left:4px;">' + (q.options || []).map(function (op, oi) {
        var ltr = KH_LETTERS[oi] || String.fromCharCode(65 + oi);
        var isKey = opts.showAnswerKey && op.isCorrect;
        return '<div style="display:flex;align-items:flex-start;gap:5px;margin-bottom:2.5px;font-size:' + fsOpt + ';line-height:1.38;word-break:break-word;' + (isKey ? 'background:#ecfdf5;color:#065f46;font-weight:700;border-radius:4px;padding:1px 4px;' : 'color:#1e293b;') + '">' +
          '<span style="font-weight:700;color:' + (isKey ? '#059669' : '#334155') + ';min-width:20px;">• ' + ltr + '.</span>' +
          '<span style="flex:1;">' + escHtml(op.text) + (isKey ? ' ✔' : '') + '</span>' +
        '</div>';
      }).join("") + '</div>';
    } else if (tp === "true_false") {
      var ansTf = q.isTrue !== undefined ? !!q.isTrue : !!q.trueFalseAnswer;
      var kt = opts.showAnswerKey && ansTf;
      var kf = opts.showAnswerKey && !ansTf;
      body = '<div style="padding-left:6px;display:flex;gap:18px;font-size:' + fsOpt + ';margin-top:4px;flex-wrap:wrap;">' +
        '<span style="' + (kt ? 'color:#065f46;font-weight:700;background:#ecfdf5;padding:1px 6px;border-radius:4px;' : '') + '">[ ' + (kt ? '✔' : ' ') + ' ] ត្រូវ (ពិត)</span>' +
        '<span style="' + (kf ? 'color:#065f46;font-weight:700;background:#ecfdf5;padding:1px 6px;border-radius:4px;' : '') + '">[ ' + (kf ? '✔' : ' ') + ' ] ខុស (មិនពិត)</span>' +
      '</div>';
    } else if (tp === "fill_blank") {
      body = opts.showAnswerKey
        ? '<div style="padding-left:6px;font-size:' + fsOpt + ';color:#065f46;font-weight:700;">ចម្លើយ ៖ ' + escHtml(q.blankAnswer || q.correctAnswer || "") + '</div>'
        : '<div style="padding-left:6px;font-size:' + fsOpt + ';color:#475569;margin-top:4px;">ចម្លើយ ៖ ....................................................</div>';
    } else if (tp === "short_answer") {
      var saLines = getWritingLines(q, 2);
      var saHeight = getWritingLineHeight(q);
      body = opts.showAnswerKey
        ? '<div style="padding-left:6px;font-size:' + fsOpt + ';color:#065f46;font-weight:700;">ចម្លើយ ៖ ' + escHtml(q.correctAnswer || "") + '</div>'
        : '<div style="padding-left:6px;margin-top:4px;">' + renderDottedLinesHtml(saLines, saHeight) + '</div>';
    }
    if (opts.showAnswerKey && q.explanation) {
      body += '<div style="margin-top:3px;padding:2px 6px;background:#fffbeb;border:1px solid #fde68a;border-radius:4px;font-size:7.6pt;color:#78350f;"><strong>💡</strong> ' + escHtml(q.explanation) + '</div>';
    }
    return head + body;
  }

  function renderWideQuestionHtml(item, opts, compact) {
    var q = item.q;
    var tp = q.type || "matching";
    var numStr = toKh(item.num);
    var fsQ = compact ? "8.6pt" : "9.4pt";
    var fsOpt = compact ? "8.2pt" : "8.9pt";
    var ptsTag = opts.showPoints
      ? ' <span style="font-size:7.6pt;font-weight:400;color:#64748b;">(' + formatPtsKh(getQuestionPts(q)) + 'ព.)</span>'
      : "";
    var head = '<div style="font-weight:700;color:#0f172a;font-size:' + fsQ + ';margin-bottom:5px;word-break:break-word;">' + numStr + '. ' + escHtml(q.question) + ptsTag + '</div>';
    var body = "";

    if (tp === "matching") {
      body = '<table style="width:100%;border-collapse:collapse;border:1px solid #64748b;font-size:' + fsOpt + ';">' +
        '<thead><tr style="background:#f1f5f9;">' +
          '<th style="border:1px solid #94a3b8;padding:4px 7px;text-align:left;width:44%;">ជួរ (ក)</th>' +
          '<th style="border:1px solid #94a3b8;padding:4px 7px;text-align:center;width:14%;">ផ្គូរផ្គង</th>' +
          '<th style="border:1px solid #94a3b8;padding:4px 7px;text-align:left;width:42%;">ជួរ (ខ)</th>' +
        '</tr></thead><tbody>' +
        (q.matchingPairs || []).map(function (mp, mi) {
          var ltr = KH_LETTERS[mi] || String.fromCharCode(65 + mi);
          return '<tr>' +
            '<td style="border:1px solid #cbd5e1;padding:4px 7px;">' + toKh(mi + 1) + '. ' + escHtml(mp.left) + '</td>' +
            '<td style="border:1px solid #cbd5e1;padding:4px 7px;text-align:center;font-weight:700;">' + (opts.showAnswerKey ? toKh(mi + 1) + ' ➜ ' + ltr : '[ ..... ]') + '</td>' +
            '<td style="border:1px solid #cbd5e1;padding:4px 7px;">' + ltr + '. ' + escHtml(mp.right) + '</td>' +
          '</tr>';
        }).join("") +
        '</tbody></table>';
    } else if (tp === "problem_solving") {
      var steps = Array.isArray(q.problemSteps) && q.problemSteps.length
        ? q.problemSteps
        : [
            { label: "សរសេរប្រមាណវិធី / គំនិតដោះស្រាយ", pts: getQuestionPts(q) / 2 },
            { label: "គណនា និងលទ្ធផលចុងក្រោយ + ខ្នាត", pts: getQuestionPts(q) / 2 }
          ];
      var showProbDetails = !!(opts.showAnswerKey || opts.showProblemHints || q.showHintsOnSheet);
      var givenHtml = (showProbDetails && q.givenInfo)
        ? '<div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:6px;padding:4px 8px;margin-bottom:5px;font-size:' + fsOpt + ';color:#0c4a6e;"><strong>ទិន្នន័យប្រធាន ៖</strong> ' + escHtml(q.givenInfo) + '</div>'
        : '';
      var rubricBar = showProbDetails
        ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:5px;font-size:7.6pt;color:#334155;">' +
            '<span style="font-weight:700;color:#0369a1;">ពិន្ទុតាមជំហាន ៖</span>' +
            steps.map(function (st, si) {
              return '<span style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:5px;padding:1px 6px;">' +
                toKh(si + 1) + '. ' + escHtml(st.label || "") + ' (' + formatPtsKh(Number(st.pts || 0.5)) + 'ព.)</span>';
            }).join("") +
          '</div>'
        : '';

      var splitHeader = '<tr style="background:#f1f5f9;">' +
        '<th style="width:42%;border-right:1.5px solid #475569;border-bottom:1.5px solid #475569;padding:4px 8px;text-align:center;font-size:' + fsOpt + ';color:#0f172a;font-weight:700;">ប្រមាណវិធី</th>' +
        '<th style="width:58%;border-bottom:1.5px solid #475569;padding:4px 8px;text-align:center;font-size:' + fsOpt + ';color:#0f172a;font-weight:700;">របៀបឆ្លើយ</th>' +
      '</tr>';

      if (opts.showAnswerKey) {
        var leftKey = steps.map(function (st, si) {
          return '<div style="margin-bottom:4px;font-family:monospace;font-size:' + fsOpt + ';color:#065f46;"><strong>' + toKh(si + 1) + '.</strong> ' + escHtml(st.formula || "...") + (st.unit ? ' <span style="color:#0369a1;">(' + escHtml(st.unit) + ')</span>' : '') + '</div>';
        }).join("");
        var rightKey = steps.map(function (st, si) {
          return '<div style="margin-bottom:4px;font-size:' + fsOpt + ';color:#065f46;"><strong>ជំហាន ' + toKh(si + 1) + ' (' + formatPtsKh(Number(st.pts ?? 0.5)) + 'ព.) ៖</strong> ' + escHtml(st.label || "") + (st.formula ? ' ➜ ' + escHtml(st.formula) : '') + (st.unit ? ' ' + escHtml(st.unit) : '') + '</div>';
        }).join("") +
        (q.correctAnswer ? '<div style="margin-top:5px;border-top:1px dashed #34d399;padding-top:4px;font-weight:700;color:#064e3b;font-size:' + fsOpt + ';">✔ ឆ្លើយថា ៖ ' + escHtml(q.correctAnswer) + '</div>' : '');
        body = givenHtml + rubricBar +
          '<table style="width:100%;border-collapse:collapse;table-layout:fixed;border:1.5px solid #059669;background:#ecfdf5;">' +
            '<thead>' + splitHeader + '</thead>' +
            '<tbody><tr>' +
              '<td style="width:42%;border-right:1.5px solid #059669;padding:6px 8px;vertical-align:top;">' + leftKey + '</td>' +
              '<td style="width:58%;padding:6px 10px;vertical-align:top;">' + rightKey + '</td>' +
            '</tr></tbody>' +
          '</table>';
      } else {
        var psLines = getWritingLines(q, 4);
        var psHeight = getWritingLineHeight(q);
        body = givenHtml + rubricBar +
          '<table style="width:100%;border-collapse:collapse;table-layout:fixed;border:1.5px solid #475569;background:#fcfdfe;">' +
            '<thead>' + splitHeader + '</thead>' +
            '<tbody><tr>' +
              '<td style="width:42%;border-right:1.5px solid #475569;padding:7px 8px;vertical-align:top;">' +
                renderDottedLinesHtml(psLines, psHeight) +
                '<div style="height:12px;"></div>' +
              '</td>' +
              '<td style="width:58%;padding:7px 10px;vertical-align:top;">' +
                renderDottedLinesHtml(psLines, psHeight) +
                '<div style="margin-top:6px;font-size:' + fsOpt + ';font-weight:700;color:#0f172a;">ឆ្លើយថា ៖ ............................................... (កុំភ្លេចខ្នាត)</div>' +
              '</td>' +
            '</tr></tbody>' +
          '</table>';
      }
    } else if (tp === "reading_comprehension") {
      var rcLines = getWritingLines(q, 2);
      var rcHeight = getWritingLineHeight(q);
      body = '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px;margin-bottom:5px;font-size:' + fsOpt + ';line-height:1.5;">' +
        (q.passageTitle ? '<div style="font-weight:700;text-align:center;margin-bottom:3px;">' + escHtml(q.passageTitle) + '</div>' : '') +
        '<div>' + escHtml(q.passageText || "") + '</div></div>' +
        (q.passageQuestions || []).map(function (pq, pi) {
          var lvlText = pq.level && READING_LEVEL_LABELS[pq.level]
            ? ' <span style="font-size:7.2pt;background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;border-radius:4px;padding:0 5px;font-weight:600;">' + escHtml(READING_LEVEL_LABELS[pq.level]) + '</span>'
            : '';
          return '<div style="margin-bottom:5px;font-size:' + fsOpt + ';"><strong>' + toKh(pi + 1) + '.</strong> ' + escHtml(pq.question) + lvlText +
            (opts.showAnswerKey ? ' <span style="color:#065f46;font-weight:700;">(' + escHtml(pq.answer || "") + ')</span>' : renderDottedLinesHtml(rcLines, rcHeight)) +
          '</div>';
        }).join("");
    } else if (tp === "pisa") {
      var pisaLines = getWritingLines(q, 2);
      var pisaHeight = getWritingLineHeight(q);
      body = '<div style="background:#f8fafc;border-left:3px solid #1e1b4b;padding:5px 8px;margin-bottom:5px;font-size:' + fsOpt + ';">' + escHtml(q.pisaContext || "") + '</div>' +
        (q.pisaParts || []).map(function (pp, pi) {
          return '<div style="margin-bottom:5px;font-size:' + fsOpt + ';"><strong>' + toKh(pi + 1) + '.</strong> ' + escHtml(pp.prompt) +
            (opts.showAnswerKey ? ' <span style="color:#065f46;font-weight:700;">(' + escHtml(pp.sampleAnswer || "") + ')</span>' : renderDottedLinesHtml(pisaLines, pisaHeight)) +
          '</div>';
        }).join("");
    } else if (tp === "reorder_words") {
      var rwLines = getWritingLines(q, 1);
      var rwHeight = getWritingLineHeight(q);
      body = '<div style="margin-bottom:4px;font-size:' + fsOpt + ';color:#334155;">ពាក្យរាយប៉ាយ ៖ ' + escHtml((q.words || []).join(" / ")) + '</div>' +
        (opts.showAnswerKey
          ? '<div style="font-size:' + fsOpt + ';color:#065f46;font-weight:700;">' + escHtml(q.correctSentence || "") + '</div>'
          : renderDottedLinesHtml(rwLines, rwHeight));
    } else {
      var outlineBox = (q.essayOutline && q.includeOutlineOnSheet !== false)
        ? '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:5px 9px;margin-bottom:6px;font-size:' + fsOpt + ';line-height:1.45;color:#1e293b;">' +
            '<div style="font-weight:700;color:#0f172a;margin-bottom:2px;">គម្រោងតែង ៖</div>' +
            '<div style="white-space:pre-line;">' + escHtml(q.essayOutline) + '</div>' +
          '</div>'
        : '';
      var rubricBox = q.essayRubric
        ? '<div style="background:#f8fafc;border-left:3px solid #059669;padding:3px 7px;margin-bottom:5px;font-size:7.7pt;color:#334155;"><strong>លក្ខណៈវិនិច្ឆ័យ ៖</strong> ' + escHtml(q.essayRubric) + '</div>'
        : '';
      var lineCnt = getWritingLines(q, 6);
      var lineHeight = getWritingLineHeight(q);
      var linesHtml = renderDottedLinesHtml(lineCnt, lineHeight);
      body = outlineBox + rubricBox + (opts.showAnswerKey
        ? '<div style="font-size:' + fsOpt + ';color:#065f46;background:#ecfdf5;padding:5px 8px;border-radius:6px;"><strong>គន្លឹះចម្លើយ ៖</strong> ' + escHtml(q.correctAnswer || "") + '</div>'
        : linesHtml);
    }
    if (opts.showAnswerKey && q.explanation && tp !== "problem_solving") {
      body += '<div style="margin-top:4px;padding:3px 7px;background:#fffbeb;border:1px solid #fde68a;border-radius:4px;font-size:7.6pt;color:#78350f;"><strong>💡</strong> ' + escHtml(q.explanation) + '</div>';
    }
    return head + body;
  }

  function renderSectionsHtml(questionsSlice, opts, startOffset, compact, prevQuestions) {
    var sections = groupQuestions(questionsSlice, startOffset || 0);
    var cont = getContinuationInfo(prevQuestions, questionsSlice);
    var fsSec = compact ? "8.5pt" : "9.3pt";
    var cellPad = compact ? "7px 11px" : "8px 13px";

    return sections.map(function (sec, sIdx) {
      var dispIdx = cont.offset + sIdx + 1;
      var contTag = cont.continuedFirst && sIdx === 0 ? " (ត)" : "";
      var secHead =
        '<div style="margin:6px 0 4px 0;font-size:' + fsSec + ';color:#0f172a;display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;page-break-after:avoid;">' +
          '<div><strong style="color:#1e1b4b;">ផ្នែកទី ' + toKh(dispIdx) + contTag + ' ៖ ' + escHtml(sec.title) + '</strong> ' +
          '<span style="font-size:8pt;color:#334155;">' + escHtml(sec.instruction) + '</span></div>' +
          '<span style="font-size:7.8pt;font-weight:700;color:#1e1b4b;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:6px;padding:0.5px 6px;">(' + formatPtsKh(sec.totalPoints) + ' ពិន្ទុ)</span>' +
        '</div>';

      var rowsHtml = sec.rows.map(function (row) {
        if (sec.twoCol) {
          var left = row[0];
          var right = row[1];
          return (
            '<table class="khm-period-tbl" style="width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;border:1.25px solid #475569;border-radius:10px;overflow:hidden;background:#ffffff;margin-bottom:' + (compact ? "5px" : "7px") + ';page-break-inside:avoid;break-inside:avoid;">' +
              '<tr>' +
                '<td style="width:50%;vertical-align:top;padding:' + cellPad + ';' + (right ? 'border-right:1px solid #cbd5e1;' : '') + '">' + renderCompactQuestionHtml(left, opts, compact) + '</td>' +
                '<td style="width:50%;vertical-align:top;padding:' + cellPad + ';">' + (right ? renderCompactQuestionHtml(right, opts, compact) : '') + '</td>' +
              '</tr>' +
            '</table>'
          );
        }
        return (
          '<div style="border:1.25px solid #475569;border-radius:10px;padding:' + cellPad + ';background:#ffffff;margin-bottom:' + (compact ? "5px" : "7px") + ';page-break-inside:avoid;break-inside:avoid;">' +
            renderWideQuestionHtml(row[0], opts, compact) +
          '</div>'
        );
      }).join("");

      return secHead + rowsHtml;
    }).join("");
  }

  function renderStubOnlyReact(e, params) {
    var p = params || {};
    var opts = p.options || {};
    var badge = getExamBadgeText(opts);
    var district = opts.districtOffice || "កម្រង / ការិយាល័យអប់រំ";
    var school = opts.schoolName || "........................................";
    var grade = p.grade || "ថ្នាក់ទី ៦";
    var sess = opts.examSession || opts.customDate || ".....................";

    return e.jsx("div", {
      className: "border-[1.8px] border-slate-800 rounded-xl overflow-hidden bg-white text-[11px] leading-snug shadow-2xs break-inside-avoid",
      children: e.jsxs("div", {
        className: "grid grid-cols-1 md:grid-cols-12 items-stretch",
        children: [
          e.jsxs("div", {
            className: "md:col-span-4 px-3 py-2 bg-slate-50/80 border-b md:border-b-0 md:border-r border-slate-300 flex flex-col justify-between gap-1",
            children: [
              e.jsx("div", { className: "font-bold text-slate-800 truncate", children: district }),
              e.jsx("div", {
                children: e.jsx("span", {
                  className: "inline-block bg-indigo-950 text-white font-bold text-[11px] px-2.5 py-0.5 rounded-md",
                  children: badge
                })
              }),
              e.jsx("div", { className: "text-slate-700 pt-0.5", children: "ហត្ថលេខាអនុរក្ស ៖ ......................" })
            ]
          }),
          e.jsxs("div", {
            className: "md:col-span-5 px-3 py-2 bg-white border-b md:border-b-0 md:border-r-2 md:border-dashed border-slate-500 flex flex-col justify-between gap-1",
            children: [
              e.jsxs("div", {
                className: "text-slate-900",
                children: ["សាលាបឋមសិក្សា ៖ ", e.jsx("strong", { children: school })]
              }),
              e.jsxs("div", {
                className: "text-slate-900",
                children: [e.jsx("strong", { children: grade }), " • នាមត្រកូល-នាមខ្លួន ៖ .............................."]
              }),
              e.jsx("div", {
                className: "text-slate-700",
                children: "ថ្ងៃខែឆ្នាំកំណើត ៖ ...../...../....... • ហត្ថលេខា ៖ ............"
              })
            ]
          }),
          e.jsxs("div", {
            className: "md:col-span-3 px-3 py-2 bg-slate-50/90 flex flex-col justify-between gap-1",
            children: [
              e.jsx("div", { className: "text-[9.5px] font-bold text-slate-500", children: "✂ ផ្នែកអក្សរសម្ងាត់" }),
              e.jsxs("div", { className: "text-slate-900", children: ["សម័យប្រឡង ៖ ", e.jsx("strong", { children: sess })] }),
              e.jsx("div", { className: "text-slate-700", children: "លេខបន្ទប់ ៖ ....... • លេខតុ ៖ ......." }),
              e.jsx("div", {
                className: "border border-dashed border-slate-500 rounded-md px-2 py-0.5 bg-white font-bold text-slate-900 text-[10.5px]",
                children: "អក្សរសម្ងាត់ ៖ ...................."
              })
            ]
          })
        ]
      })
    });
  }

  function renderPeriodHeaderReact(e, params) {
    var p = params || {};
    var opts = p.options || {};
    var subj = (p.subject || "") + (opts.subSubject ? " (" + opts.subSubject + ")" : "");
    var dur = p.examDuration || "៦០ នាទី";
    var totalScore = opts.totalScore || "១០ ពិន្ទុ";

    return e.jsxs("div", {
      className: "space-y-1.5 mb-3",
      children: [
        opts.showStudentBox === false
          ? e.jsxs("div", {
              className: "border-[1.8px] border-slate-800 rounded-xl px-3 py-2 bg-slate-50 flex items-center justify-between text-xs",
              children: [
                e.jsx("strong", { children: opts.schoolName || "សាលាបឋមសិក្សា" }),
                e.jsx("span", { className: "bg-indigo-950 text-white font-bold px-2.5 py-0.5 rounded-md", children: getExamBadgeText(opts) })
              ]
            })
          : renderStubOnlyReact(e, p),
        e.jsxs("div", {
          className: "border-[1.5px] border-slate-800 rounded-xl overflow-hidden bg-slate-50/90 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-300 text-[11px]",
          children: [
            e.jsxs("div", { className: "px-3 py-1.5 text-slate-800", children: ["វិញ្ញាសា ៖ ", e.jsx("strong", { className: "text-indigo-950", children: subj })] }),
            e.jsxs("div", { className: "px-3 py-1.5 text-slate-800", children: ["រយៈពេល ៖ ", e.jsx("strong", { children: dur })] }),
            e.jsxs("div", { className: "px-3 py-1.5 text-slate-800", children: ["ពិន្ទុសរុប ៖ ", e.jsx("strong", { children: totalScore })] }),
            e.jsx("div", { className: "px-3 py-1.5 bg-indigo-50/80 font-bold text-indigo-950 sm:text-right", children: "លទ្ធផលពិន្ទុ ៖ ............ / ១០" })
          ]
        })
      ]
    });
  }

  function renderCompactQuestionReact(e, item, opts) {
    var q = item.q;
    var tp = q.type || "qcm";
    var numStr = toKh(item.num);
    var ansTf = q.isTrue !== undefined ? !!q.isTrue : !!q.trueFalseAnswer;

    return e.jsxs("div", {
      className: "space-y-1.5 break-words",
      children: [
        e.jsxs("div", {
          className: "font-bold text-slate-900 text-xs leading-relaxed",
          children: [
            numStr, ". ", q.question,
            opts.showPoints && e.jsxs("span", {
              className: "ml-1.5 text-[10px] font-normal text-slate-500",
              children: ["(", formatPtsKh(getQuestionPts(q)), "ព.)"]
            })
          ]
        }),
        (tp === "qcm" || tp === "multi_select") && e.jsx("div", {
          className: "pl-1.5 space-y-1",
          children: (q.options || []).map(function (op, oi) {
            var ltr = KH_LETTERS[oi] || String.fromCharCode(65 + oi);
            var isKey = opts.showAnswerKey && op.isCorrect;
            return e.jsxs("div", {
              className: "flex items-start gap-1.5 text-[11.5px] leading-snug " + (isKey ? "bg-emerald-50 text-emerald-900 font-bold px-1.5 py-0.5 rounded-md border border-emerald-300" : "text-slate-800"),
              children: [
                e.jsxs("span", { className: "font-bold shrink-0 " + (isKey ? "text-emerald-700" : "text-slate-700"), children: ["• ", ltr, "."] }),
                e.jsx("span", { className: "flex-1", children: op.text }),
                isKey && e.jsx("span", { className: "text-emerald-700 font-bold", children: "✔" })
              ]
            }, oi);
          })
        }),
        tp === "true_false" && e.jsxs("div", {
          className: "pl-1.5 flex items-center flex-wrap gap-4 text-[11.5px] pt-1",
          children: [
            e.jsxs("span", {
              className: opts.showAnswerKey && ansTf ? "bg-emerald-50 text-emerald-900 font-bold px-2 py-0.5 rounded border border-emerald-300" : "text-slate-800",
              children: ["[ ", opts.showAnswerKey && ansTf ? "✔" : "\u00A0", " ] ត្រូវ (ពិត)"]
            }),
            e.jsxs("span", {
              className: opts.showAnswerKey && !ansTf ? "bg-emerald-50 text-emerald-900 font-bold px-2 py-0.5 rounded border border-emerald-300" : "text-slate-800",
              children: ["[ ", opts.showAnswerKey && !ansTf ? "✔" : "\u00A0", " ] ខុស (មិនពិត)"]
            })
          ]
        }),
        tp === "fill_blank" && (opts.showAnswerKey
          ? e.jsxs("div", { className: "pl-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded", children: ["ចម្លើយ ៖ ", q.blankAnswer || q.correctAnswer || ""] })
          : e.jsx("div", { className: "pl-1.5 text-[11px] text-slate-500 pt-1", children: "ចម្លើយ ៖ ...................................................." })),
        tp === "short_answer" && (opts.showAnswerKey
          ? e.jsxs("div", { className: "pl-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded", children: ["ចម្លើយ ៖ ", q.correctAnswer || ""] })
          : e.jsx("div", { className: "pl-1.5 pt-1", children: renderDottedLinesReact(e, getWritingLines(q, 2), getWritingLineHeight(q)) })),
        opts.showAnswerKey && q.explanation && e.jsxs("div", {
          className: "mt-1 px-2 py-1 bg-amber-50 border border-amber-200 rounded text-[10.5px] text-amber-900",
          children: [e.jsx("strong", { children: "💡 " }), q.explanation]
        })
      ]
    });
  }

  function renderWideQuestionReact(e, item, opts) {
    var q = item.q;
    var tp = q.type || "matching";
    var numStr = toKh(item.num);
    var pSteps = Array.isArray(q.problemSteps) && q.problemSteps.length
      ? q.problemSteps
      : [
          { label: "សរសេរប្រមាណវិធី / គំនិតដោះស្រាយ", pts: getQuestionPts(q) / 2 },
          { label: "គណនា និងលទ្ធផលចុងក្រោយ + ខ្នាត", pts: getQuestionPts(q) / 2 }
        ];
    var wHeight = getWritingLineHeight(q);
    var eLinesCount = getWritingLines(q, 6);
    var psLinesCount = getWritingLines(q, 4);
    var rcLinesCount = getWritingLines(q, 2);
    var rwLinesCount = getWritingLines(q, 1);

    return e.jsxs("div", {
      className: "space-y-2 break-words",
      children: [
        e.jsxs("div", {
          className: "font-bold text-slate-900 text-xs leading-relaxed",
          children: [
            numStr, ". ", q.question,
            opts.showPoints && e.jsxs("span", {
              className: "ml-1.5 text-[10px] font-normal text-slate-500",
              children: ["(", formatPtsKh(getQuestionPts(q)), "ព.)"]
            })
          ]
        }),
        tp === "matching" && e.jsx("div", {
          className: "overflow-x-auto",
          children: e.jsxs("table", {
            className: "w-full border-collapse border border-slate-400 text-[11.5px]",
            children: [
              e.jsx("thead", {
                children: e.jsxs("tr", {
                  className: "bg-slate-100",
                  children: [
                    e.jsx("th", { className: "border border-slate-400 px-2.5 py-1 text-left w-[44%]", children: "ជួរ (ក)" }),
                    e.jsx("th", { className: "border border-slate-400 px-2 py-1 text-center w-[14%]", children: "ផ្គូរផ្គង" }),
                    e.jsx("th", { className: "border border-slate-400 px-2.5 py-1 text-left w-[42%]", children: "ជួរ (ខ)" })
                  ]
                })
              }),
              e.jsx("tbody", {
                children: (q.matchingPairs || []).map(function (mp, mi) {
                  var ltr = KH_LETTERS[mi] || String.fromCharCode(65 + mi);
                  return e.jsxs("tr", {
                    children: [
                      e.jsxs("td", { className: "border border-slate-300 px-2.5 py-1", children: [toKh(mi + 1), ". ", mp.left] }),
                      e.jsx("td", { className: "border border-slate-300 px-2 py-1 text-center font-bold", children: opts.showAnswerKey ? toKh(mi + 1) + " ➜ " + ltr : "[ ..... ]" }),
                      e.jsxs("td", { className: "border border-slate-300 px-2.5 py-1", children: [ltr, ". ", mp.right] })
                    ]
                  }, mi);
                })
              })
            ]
          })
        }),
        tp === "problem_solving" && e.jsxs("div", {
          className: "space-y-2",
          children: [
            (opts.showAnswerKey || opts.showProblemHints || q.showHintsOnSheet) && q.givenInfo && e.jsxs("div", {
              className: "bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-1.5 text-[11px] text-sky-950",
              children: [e.jsx("strong", { children: "ទិន្នន័យប្រធាន ៖ " }), q.givenInfo]
            }),
            (opts.showAnswerKey || opts.showProblemHints || q.showHintsOnSheet) && e.jsxs("div", {
              className: "flex flex-wrap items-center gap-1.5 text-[10.5px]",
              children: [
                e.jsx("span", { className: "font-bold text-sky-800", children: "ពិន្ទុតាមជំហាន ៖" }),
                pSteps.map(function (st, si) {
                  return e.jsxs("span", {
                    className: "bg-slate-50 border border-slate-300 rounded px-2 py-0.5 text-slate-700",
                    children: [toKh(si + 1), ". ", st.label || "", " (", formatPtsKh(Number(st.pts || 0.5)), "ព.)"]
                  }, si);
                })
              ]
            }),
            opts.showAnswerKey
              ? e.jsxs("div", {
                  className: "grid grid-cols-1 sm:grid-cols-12 border-2 border-emerald-600 rounded-lg overflow-hidden bg-emerald-50 text-[11px] text-emerald-950",
                  children: [
                    e.jsxs("div", {
                      className: "sm:col-span-5 border-b sm:border-b-0 sm:border-r-2 border-emerald-600 p-2.5 space-y-1",
                      children: [
                        e.jsx("div", { className: "font-bold text-center border-b border-emerald-300 pb-1 mb-1 text-emerald-900", children: "ប្រមាណវិធី" }),
                        pSteps.map(function (st, si) {
                          return e.jsxs("div", {
                            className: "font-mono text-[10.5px]",
                            children: [toKh(si + 1), ". ", st.formula || "...", st.unit ? " (" + st.unit + ")" : ""]
                          }, si);
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      className: "sm:col-span-7 p-2.5 space-y-1",
                      children: [
                        e.jsx("div", { className: "font-bold text-center border-b border-emerald-300 pb-1 mb-1 text-emerald-900", children: "របៀបឆ្លើយ" }),
                        pSteps.map(function (st, si) {
                          return e.jsxs("div", {
                            children: [
                              e.jsxs("strong", { children: ["ជំហាន ", toKh(si + 1), " (", formatPtsKh(Number(st.pts ?? 0.5)), "ព.) ៖ "] }),
                              st.label || "",
                              st.formula ? " ➜ " + st.formula : "",
                              st.unit ? " (" + st.unit + ")" : ""
                            ]
                          }, si);
                        }),
                        q.correctAnswer && e.jsxs("div", {
                          className: "pt-1 mt-1 border-t border-dashed border-emerald-400 font-bold",
                          children: ["✔ ឆ្លើយថា ៖ ", q.correctAnswer]
                        })
                      ]
                    })
                  ]
                })
              : e.jsxs("div", {
                  className: "grid grid-cols-1 sm:grid-cols-12 border-2 border-slate-600 rounded-lg overflow-hidden bg-slate-50/40",
                  children: [
                    e.jsxs("div", {
                      className: "sm:col-span-5 border-b sm:border-b-0 sm:border-r-2 border-slate-600 p-2.5",
                      children: [
                        e.jsx("div", { className: "text-[11px] font-bold text-center text-slate-800 border-b border-slate-300 pb-1 mb-1", children: "ប្រមាណវិធី" }),
                        renderDottedLinesReact(e, psLinesCount, wHeight)
                      ]
                    }),
                    e.jsxs("div", {
                      className: "sm:col-span-7 p-2.5",
                      children: [
                        e.jsx("div", { className: "text-[11px] font-bold text-center text-slate-800 border-b border-slate-300 pb-1 mb-1", children: "របៀបឆ្លើយ" }),
                        renderDottedLinesReact(e, psLinesCount, wHeight),
                        e.jsx("div", { className: "text-[11px] font-bold text-slate-900 pt-2", children: "ឆ្លើយថា ៖ ................................................... (កុំភ្លេចខ្នាត)" })
                      ]
                    })
                  ]
                })
          ]
        }),
        tp === "reading_comprehension" && e.jsxs("div", {
          className: "space-y-2",
          children: [
            e.jsxs("div", {
              className: "bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-[11.5px] leading-relaxed",
              children: [
                q.passageTitle && e.jsx("div", { className: "font-bold text-center mb-1", children: q.passageTitle }),
                e.jsx("div", { className: "whitespace-pre-line", children: q.passageText || "" })
              ]
            }),
            (q.passageQuestions || []).map(function (pq, pi) {
              var lvl = pq.level && READING_LEVEL_LABELS[pq.level];
              return e.jsxs("div", {
                className: "text-[11.5px] space-y-1",
                children: [
                  e.jsxs("div", {
                    className: "flex flex-wrap items-center gap-1.5",
                    children: [
                      e.jsxs("strong", { children: [toKh(pi + 1), ". "] }),
                      e.jsx("span", { children: pq.question }),
                      lvl && e.jsx("span", { className: "text-[10px] bg-indigo-50 text-indigo-800 border border-indigo-200 rounded px-1.5 py-0.5 font-semibold", children: lvl })
                    ]
                  }),
                  opts.showAnswerKey
                    ? e.jsx("div", { className: "text-emerald-800 font-bold pl-3", children: pq.answer || "" })
                    : e.jsx("div", { children: renderDottedLinesReact(e, rcLinesCount, wHeight) })
                ]
              }, pi);
            })
          ]
        }),
        tp === "pisa" && e.jsxs("div", {
          className: "space-y-2",
          children: [
            e.jsx("div", { className: "bg-slate-50 border-l-4 border-indigo-900 p-2 text-[11.5px]", children: q.pisaContext || "" }),
            (q.pisaParts || []).map(function (pp, pi) {
              return e.jsxs("div", {
                className: "text-[11.5px] space-y-1",
                children: [
                  e.jsxs("div", { children: [e.jsxs("strong", { children: [toKh(pi + 1), ". "] }), pp.prompt] }),
                  opts.showAnswerKey
                    ? e.jsx("div", { className: "text-emerald-800 font-bold pl-3", children: pp.sampleAnswer || "" })
                    : e.jsx("div", { children: renderDottedLinesReact(e, rcLinesCount, wHeight) })
                ]
              }, pi);
            })
          ]
        }),
        tp === "reorder_words" && e.jsxs("div", {
          className: "space-y-1.5 text-[11.5px]",
          children: [
            e.jsxs("div", { className: "text-slate-600", children: ["ពាក្យរាយប៉ាយ ៖ ", (q.words || []).join(" / ")] }),
            opts.showAnswerKey
              ? e.jsx("div", { className: "text-emerald-800 font-bold", children: q.correctSentence || "" })
              : e.jsx("div", { children: renderDottedLinesReact(e, rwLinesCount, wHeight) })
          ]
        }),
        tp === "essay" && e.jsxs("div", {
          className: "space-y-1.5",
          children: [
            q.essayOutline && q.includeOutlineOnSheet !== false && e.jsxs("div", {
              className: "bg-slate-50 border border-slate-300 rounded-lg p-2 text-[11px] text-slate-800",
              children: [
                e.jsx("div", { className: "font-bold text-slate-950 mb-0.5", children: "គម្រោងតែង ៖" }),
                e.jsx("div", { className: "whitespace-pre-line leading-relaxed", children: q.essayOutline })
              ]
            }),
            q.essayRubric && e.jsxs("div", {
              className: "bg-slate-50 border-l-4 border-emerald-600 px-2.5 py-1 text-[10.5px] text-slate-700",
              children: [e.jsx("strong", { children: "លក្ខណៈវិនិច្ឆ័យ ៖ " }), q.essayRubric]
            }),
            opts.showAnswerKey
              ? e.jsxs("div", { className: "text-[11.5px] bg-emerald-50 border border-emerald-300 p-2 rounded-lg text-emerald-900", children: [e.jsx("strong", { children: "គន្លឹះចម្លើយ ៖ " }), q.correctAnswer || ""] })
              : e.jsx("div", {
                  className: "pt-1",
                  children: renderDottedLinesReact(e, eLinesCount, wHeight)
                })
          ]
        }),
        opts.showAnswerKey && q.explanation && tp !== "problem_solving" && e.jsxs("div", {
          className: "mt-1 px-2 py-1 bg-amber-50 border border-amber-200 rounded text-[10.5px] text-amber-900",
          children: [e.jsx("strong", { children: "💡 " }), q.explanation]
        })
      ]
    });
  }

  function renderSectionsReact(e, questionsSlice, opts, startOffset, prevQuestions) {
    var sections = groupQuestions(questionsSlice, startOffset || 0);
    var cont = getContinuationInfo(prevQuestions, questionsSlice);
    return e.jsx("div", {
      className: "space-y-3",
      children: sections.map(function (sec, sIdx) {
        var dispIdx = cont.offset + sIdx + 1;
        var contTag = cont.continuedFirst && sIdx === 0 ? " (ត)" : "";
        return e.jsxs("div", {
          className: "space-y-2",
          children: [
            e.jsxs("div", {
              className: "flex items-baseline justify-between gap-2 flex-wrap pt-1",
              children: [
                e.jsxs("div", {
                  className: "text-xs text-slate-900",
                  children: [
                    e.jsxs("strong", { className: "text-indigo-950 font-extrabold", children: ["ផ្នែកទី ", toKh(dispIdx), contTag, " ៖ ", sec.title] }),
                    " ",
                    e.jsx("span", { className: "text-[11px] text-slate-700", children: sec.instruction })
                  ]
                }),
                e.jsxs("span", {
                  className: "text-[10.5px] font-bold text-indigo-950 bg-slate-100 border border-slate-300 px-2 py-0.5 rounded-md",
                  children: ["(", formatPtsKh(sec.totalPoints), " ពិន្ទុ)"]
                })
              ]
            }),
            sec.rows.map(function (row, rIdx) {
              if (sec.twoCol) {
                var left = row[0];
                var right = row[1];
                return e.jsxs("div", {
                  className: "grid grid-cols-1 md:grid-cols-2 border-[1.25px] border-slate-500 rounded-xl bg-white overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-300 shadow-2xs break-inside-avoid",
                  children: [
                    e.jsx("div", { className: "px-4 py-2.5", children: renderCompactQuestionReact(e, left, opts) }),
                    e.jsx("div", { className: "px-4 py-2.5", children: right ? renderCompactQuestionReact(e, right, opts) : null })
                  ]
                }, rIdx);
              }
              return e.jsx("div", {
                className: "border-[1.25px] border-slate-500 rounded-xl px-4 py-2.5 bg-white shadow-2xs break-inside-avoid",
                children: renderWideQuestionReact(e, row[0], opts)
              }, rIdx);
            })
          ]
        }, sIdx);
      })
    });
  }

  global.__khmPeriodExam = {
    isPeriodSheetType: isPeriodSheetType,
    getExamBadgeText: getExamBadgeText,
    groupQuestions: groupQuestions,
    renderStubOnlyHtml: renderStubOnlyHtml,
    renderStubOnlyReact: renderStubOnlyReact,
    renderPeriodHeaderHtml: renderPeriodHeaderHtml,
    renderPeriodHeaderReact: renderPeriodHeaderReact,
    renderSectionsHtml: renderSectionsHtml,
    renderSectionsReact: renderSectionsReact
  };
})(window);
