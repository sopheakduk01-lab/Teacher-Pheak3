"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const BUNDLE_PATH = path.join(ROOT, "public/assets/index-BwPwHqBe.js");
const OUT_PATH = path.join(ROOT, "public/curriculum-question-bank.js");

const bundle = fs.readFileSync(BUNDLE_PATH, "utf8");
const existingBankCode = fs.readFileSync(OUT_PATH, "utf8");

// 1. Load existing curated base bank in VM
const baseWin = {};
vm.runInNewContext(existingBankCode, { window: baseWin, globalThis: baseWin, console });
const baseApi = baseWin.__khmCurriculumBank;
if (!baseApi) throw new Error("Could not load existing curriculum-question-bank.js");

// Helper builders matching runtime schema
const COLORS = ["red", "blue", "yellow", "green"];
const SHAPES = ["▲", "◆", "●", "■"];
function makeQcm(lessonId, subject, subSubject, lessonTitle, question, choices, correctIdx, explanation, points) {
  return {
    type: "qcm", subject, subSubject, lessonId, lessonTitle, question: String(question || "").trim(),
    timeLimit: 25, points: points || 1000, explanation: String(explanation || "").trim(),
    options: choices.map((txt, idx) => ({
      id: String.fromCharCode(97 + idx),
      text: String(txt || "").trim(),
      isCorrect: idx === correctIdx,
      color: COLORS[idx % 4],
      shape: SHAPES[idx % 4]
    }))
  };
}
function makeTf(lessonId, subject, subSubject, lessonTitle, question, isTrue, explanation, points) {
  return {
    type: "true_false", subject, subSubject, lessonId, lessonTitle, question: String(question || "").trim(),
    timeLimit: 20, points: points || 1000, isTrue: !!isTrue, explanation: String(explanation || "").trim(),
    options: [
      { id: "true", text: "ត្រូវ (ពិត)", isCorrect: !!isTrue, color: "green", shape: "✔" },
      { id: "false", text: "ខុស (មិនពិត)", isCorrect: !isTrue, color: "red", shape: "✖" }
    ]
  };
}
function makeFill(lessonId, subject, subSubject, lessonTitle, question, blankAnswer, distractors, explanation, points) {
  const opts = [{ id: "a", text: blankAnswer, isCorrect: true, color: "green", shape: "▲" }];
  (distractors || []).slice(0, 3).forEach((d, idx) => {
    opts.push({ id: String.fromCharCode(98 + idx), text: d, isCorrect: false, color: COLORS[idx % 3], shape: SHAPES[(idx + 1) % 4] });
  });
  return {
    type: "fill_blank", subject, subSubject, lessonId, lessonTitle, question: String(question || "").trim(),
    timeLimit: 25, points: points || 1000, blankAnswer, blankDistractors: distractors || [],
    explanation: String(explanation || "").trim(), options: opts
  };
}
function makeMatch(lessonId, subject, subSubject, lessonTitle, question, pairs, explanation, points) {
  return {
    type: "matching", subject, subSubject, lessonId, lessonTitle, question: String(question || "").trim(),
    timeLimit: 35, points: points || 2000, explanation: String(explanation || "").trim(),
    matchingPairs: pairs.map((p, i) => ({ id: "m" + (i + 1), left: p[0], right: p[1] })),
    options: [{ id: "a", text: "ផ្គូរផ្គងត្រឹមត្រូវគ្រប់គូ", isCorrect: true, color: "blue", shape: "🔗" }]
  };
}
function makeReading(lessonId, subject, subSubject, lessonTitle, passageTitle, passageText, subQuestions, explanation, points) {
  return {
    type: "reading_comprehension", subject, subSubject, lessonId, lessonTitle,
    question: "ចូរអានអត្ថបទខាងក្រោមឱ្យបានយល់ច្បាស់ រួចឆ្លើយសំណួរឱ្យបានត្រឹមត្រូវ ៖",
    passageTitle, passageText, timeLimit: 120, points: points || 3000,
    passageQuestions: subQuestions.map((sq, i) => ({ id: "pq-" + (i + 1), question: sq.question, answer: sq.answer, level: sq.level || "literal" })),
    explanation: String(explanation || "").trim(),
    options: [{ id: "a", text: "អាន និងឆ្លើយសំណួរយល់អត្ថបទ", isCorrect: true, color: "blue", shape: "📖" }]
  };
}

// 2. Bracket-balanced array extractor from Vite bundle
function extractBundleArray(name) {
  const markers = [`const ${name}=[`, `,${name}=[`, ` ${name}=[`, `;${name}=[`];
  let start = -1;
  for (const mk of markers) {
    const idx = bundle.indexOf(mk);
    if (idx !== -1) { start = idx + (mk.startsWith("const") ? 0 : 1); break; }
  }
  if (start === -1) throw new Error("Array not found in bundle: " + name);
  const br = bundle.indexOf("[", start);
  let d = 0, inS = false, q = "", esc = false;
  for (let i = br; i < bundle.length; i++) {
    const ch = bundle[i];
    if (esc) { esc = false; continue; }
    if (inS) {
      if (ch === "\\") { esc = true; continue; }
      if (ch === q) inS = false;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { inS = true; q = ch; continue; }
    if (ch === "[") d++;
    else if (ch === "]") {
      d--;
      if (d === 0) return eval("(" + bundle.slice(br, i + 1) + ")");
    }
  }
  throw new Error("Unclosed array in bundle: " + name);
}

// 3. Collect all raw questions
const allQuestions = [];

// 3a. Existing curated questions (preserve base non-duplicate items)
for (const q of baseApi.QUESTIONS) {
  allQuestions.push({ ...q });
}

// 3b. 49 Essays (data_essays_49.cjs)
const _rawEssays = require("./data_essays_49.cjs");
const ESSAYS_49 = Array.isArray(_rawEssays) ? _rawEssays : (_rawEssays.ESSAYS_49 || []);
for (const eq of ESSAYS_49) {
  allQuestions.push({ ...eq });
}

// 3c. PDF Exams 2026 (parts 1, 2, 3)
const part1 = require("./data_pdf_exams_2026_part1.cjs");
const part2 = require("./data_pdf_exams_2026_part2.cjs");
const part3 = require("./data_pdf_exams_2026_part3.cjs");
const enrichKhSoc = require("./data_enrich_khmer_social.cjs");
const enrichOther = require("./data_enrich_health_it_math_sci_eng.cjs");

const TEMPLATE_POOLS = {
  LISTENING_MAY: part1.LISTENING_MAY,
  GRAMMAR_JUN: part1.GRAMMAR_JUN,
  READING_JUN: part1.READING_JUN,
  READING_JUL: part1.READING_JUL,
  MATH_ALGEBRA_MAY: part1.MATH_ALGEBRA_MAY,
  MATH_ALGEBRA_JUN: part1.MATH_ALGEBRA_JUN,
  MATH_ALGEBRA_JUL: part1.MATH_ALGEBRA_JUL,
  ENGLISH_MAY: part1.ENGLISH_MAY,
  ENGLISH_JUL: part1.ENGLISH_JUL,
  ENGLISH_SEM2: part1.ENGLISH_SEM2,
  SCIENCE_JUN: part2.SCIENCE_JUN,
  SCIENCE_JUL: part2.SCIENCE_JUL,
  SCIENCE_SEM2: part2.SCIENCE_SEM2,
  SOCIAL_MAY: part2.SOCIAL_MAY,
  SOCIAL_JUN: part2.SOCIAL_JUN,
  SOCIAL_JUL: part2.SOCIAL_JUL,
  SOCIAL_SEM2: part2.SOCIAL_SEM2,
  READING_MAY: part3.READING_MAY,
  HEALTH_MAY: part3.HEALTH_MAY,
  HEALTH_JUN: part3.HEALTH_JUN,
  HEALTH_JUL: part3.HEALTH_JUL,
  HEALTH_SEM2: part3.HEALTH_SEM2,
  ESSAY_SAMPLE: [ { ...ESSAYS_49[0], points: 10000, includeOutlineOnSheet: true, writingLines: 10 } ],
  IT_SAMPLE: enrichOther.IT_SAMPLE
};

for (const pool of Object.values(TEMPLATE_POOLS)) {
  for (const q of pool) allQuestions.push({ ...q });
}

// 3d. Enrichment pools
for (const q of enrichKhSoc.KHMER_SOCIAL_ENRICH) allQuestions.push({ ...q });
for (const q of enrichOther.PE_SPORTS) allQuestions.push({ ...q });
for (const q of enrichOther.IT_WRITING) allQuestions.push({ ...q });
for (const q of enrichOther.IT_OTHERS) allQuestions.push({ ...q });
for (const q of enrichOther.MATH_ENRICH) allQuestions.push({ ...q });
for (const q of enrichOther.SCI_ENRICH) allQuestions.push({ ...q });
for (const q of enrichOther.ENG_LISTENING_AND_TYPES) allQuestions.push({ ...q });

// 3e. Extract 20 Math QCM arrays from bundle (800 items)
const MATH_META = [
  ["OS", "ma-l1", "ចំនួន", "មេរៀនទី ១ ៖ ចំនួន និងការបង្គត់ចំនួន"],
  ["yL", "ma-l2", "ចំនួន", "មេរៀនទី ២-៣ ៖ ចំនួនទសភាគ និងវិធីបូក-ដក"],
  ["jL", "ma-l2", "ចំនួន", "មេរៀនទី ២-៣ ៖ ចំនួនទសភាគ និងវិធីបូក-ដក"],
  ["NL", "ma-l4", "ធរណីមាត្រ", "មេរៀនទី ៤-៥ ៖ មុំ កន្លះបន្ទាត់ពុះមុំ និងពីជគណិត"],
  ["CL", "ma-l4", "ពីជគណិត", "មេរៀនទី ៤-៥ ៖ មុំ កន្លះបន្ទាត់ពុះមុំ និងពីជគណិត"],
  ["kL", "ma-l6", "ធរណីមាត្រ", "មេរៀនទី ៦-៧ ៖ បរិមាត្រ និងផ្ទៃក្រឡា"],
  ["BL", "ma-l6", "ធរណីមាត្រ", "មេរៀនទី ៦-៧ ៖ បរិមាត្រ និងផ្ទៃក្រឡា"],
  ["PL", "ma-l8", "ចំនួន", "មេរៀនទី ៨-៩ ៖ គុណ-ចែកទសភាគ ត.ច.ធ និង ព.គ.ត"],
  ["AL", "ma-l8", "ពីជគណិត", "មេរៀនទី ៨-៩ ៖ គុណ-ចែកទសភាគ ត.ច.ធ និង ព.គ.ត"],
  ["SL", "ma-l10", "ចំនួន", "មេរៀនទី ១០-១១ ៖ ប្រមាណវិធីលើប្រភាគ"],
  ["TL", "ma-l10", "ចំនួន", "មេរៀនទី ១០-១១ ៖ ប្រមាណវិធីលើប្រភាគ"],
  ["DL", "ma-l12", "ពីជគណិត", "មេរៀនទី ១២-១៤ ៖ ផលធៀប សមាមាត្រ និងល្បឿន"],
  ["EL", "ma-l12", "ពីជគណិត", "មេរៀនទី ១២-១៤ ៖ ផលធៀប សមាមាត្រ និងល្បឿន"],
  ["OL", "ma-l12", "រង្វាស់រង្វាល់", "មេរៀនទី ១២-១៤ ៖ ផលធៀប សមាមាត្រ និងល្បឿន"],
  ["HL", "ma-l12", "ចំនួន", "មេរៀនទី ១២-១៤ ៖ ផលធៀប សមាមាត្រ និងល្បឿន"],
  ["IL", "ma-l16", "ចំនួន", "មេរៀនទី ១៦-១៨ ៖ ភាគរយ ការប្រាក់ និងស្ថិតិ"],
  ["LL", "ma-l16", "ពីជគណិត", "មេរៀនទី ១៦-១៨ ៖ ភាគរយ ការប្រាក់ និងស្ថិតិ"],
  ["RL", "ma-l16", "ស្ថិតិ", "មេរៀនទី ១៦-១៨ ៖ ភាគរយ ការប្រាក់ និងស្ថិតិ"],
  ["ML", "ma-l19", "រង្វាស់រង្វាល់", "មេរៀនទី ១៩-២០ ៖ រង្វាស់ពេល និងមាឌសូលីត"],
  ["FL", "ma-l19", "រង្វាស់រង្វាល់", "មេរៀនទី ១៩-២០ ៖ រង្វាស់ពេល និងមាឌសូលីត"]
];
for (const [varName, lessonId, subSubject, lessonTitle] of MATH_META) {
  const arr = extractBundleArray(varName);
  for (const item of arr) {
    const cIdx = (item.options || []).findIndex(o => o.isCorrect);
    if (item.question && Array.isArray(item.options) && item.options.length >= 2) {
      allQuestions.push(makeQcm(lessonId, "គណិតវិទ្យា", subSubject, lessonTitle, item.question, item.options.map(o => o.text), Math.max(0, cIdx), item.explanation || "", 1000));
    }
  }
}

// 3f. Extract 5 Health / IT QCM arrays (200 items)
const HEALTH_IT_META = [
  ["zL", "he-c1", "អប់រំសុខភាព", "សុខភាព-អនាម័យ", "សមាសភាគទី ១ ៖ អាហាររូបត្ថម្ភ ទឹកសុវត្ថិភាព និងបង្ការជំងឺឆ្លង"],
  ["XL", "he-c2", "អប់រំសុខភាព", "អប់រំបំណិនជីវិត", "សមាសភាគទី ២-៣ ៖ សុខភាពផ្លូវចិត្ត សម្ពាធមិត្តភក្តិ និងសុវត្ថិភាព"],
  ["GL", "it-l3", "ព័ត៌មានវិទ្យា", "អប់រំបំណិនជីវិត", "មេរៀនទី ៣ ៖ សុវត្ថិភាពលើអ៊ីនធឺណិតសម្រាប់កុមារ"],
  ["VL", "he-c4", "អប់រំសុខភាព", "សុខភាព-អនាម័យ", "សមាសភាគទី ៤ ៖ សង្គ្រោះបឋម និងការបំពុលបរិស្ថាន"],
  ["IS", "he-c1", "អប់រំសុខភាព", "សុខភាព-អនាម័យ", "សមាសភាគទី ១ ៖ អាហាររូបត្ថម្ភ ទឹកសុវត្ថិភាព និងបង្ការជំងឺឆ្លង"]
];
for (const [varName, lessonId, subject, subSubject, lessonTitle] of HEALTH_IT_META) {
  const arr = extractBundleArray(varName);
  for (const item of arr) {
    const cIdx = (item.options || []).findIndex(o => o.isCorrect);
    if (item.question && Array.isArray(item.options)) {
      allQuestions.push(makeQcm(lessonId, subject, subSubject, lessonTitle, item.question, item.options.map(o => o.text), Math.max(0, cIdx), item.explanation || "", 1000));
    }
  }
}

// 3g. Extract Science Zi..Zi17 + lesson10_questions.json (and copy human-body items to អប់រំសុខភាព/ជីវវិទ្យា)
const SCI_META = [
  ["Zi", "sc-c1", "ជីវវិទ្យា", "ជំពូកទី ១ ៖ រុក្ខជាតិ និងសត្វ", false],
  ["Zi2", "sc-c1", "ជីវវិទ្យា", "ជំពូកទី ១ ៖ រុក្ខជាតិ និងសត្វ", false],
  ["Zi3", "sc-c1", "ជីវវិទ្យា", "ជំពូកទី ១ ៖ រុក្ខជាតិ និងសត្វ", false],
  ["Zi4", "sc-c2", "ផែនដី-បរិស្ថានវិទ្យា", "ជំពូកទី ២ ៖ បរិស្ថាន និងធនធានធម្មជាតិ", false],
  ["Zi5", "sc-c2", "ផែនដី-បរិស្ថានវិទ្យា", "ជំពូកទី ២ ៖ បរិស្ថាន និងធនធានធម្មជាតិ", false],
  ["Zi6", "sc-c3", "ជីវវិទ្យា", "ជំពូកទី ៣ ៖ មនុស្ស និងសុខភាព (ប្រដាប់រំលាយអាហារ-របត់ឈាម)", true],
  ["Zi7", "sc-c3", "ជីវវិទ្យា", "ជំពូកទី ៣ ៖ មនុស្ស និងសុខភាព (ប្រដាប់រំលាយអាហារ-របត់ឈាម)", true],
  ["Zi8", "sc-c3", "ជីវវិទ្យា", "ជំពូកទី ៣ ៖ មនុស្ស និងសុខភាព (ប្រដាប់រំលាយអាហារ-របត់ឈាម)", true],
  ["Zi9", "sc-c3", "ជីវវិទ្យា", "ជំពូកទី ៣ ៖ មនុស្ស និងសុខភាព (ប្រដាប់រំលាយអាហារ-របត់ឈាម)", true],
  ["Zi10", "sc-c3", "ជីវវិទ្យា", "ជំពូកទី ៣ ៖ មនុស្ស និងសុខភាព (ប្រដាប់រំលាយអាហារ-របត់ឈាម)", true],
  ["Zi11", "sc-c3", "ជីវវិទ្យា", "ជំពូកទី ៣ ៖ មនុស្ស និងសុខភាព (ប្រដាប់រំលាយអាហារ-របត់ឈាម)", true],
  ["Zi12", "sc-c4", "រូបវិទ្យា", "ជំពូកទី ៤ ៖ រូបធាតុ អង្គធាតុសុទ្ធ និងល្បាយ", false],
  ["Zi13", "sc-c4", "គីមីវិទ្យា", "ជំពូកទី ៤ ៖ រូបធាតុ អង្គធាតុសុទ្ធ និងល្បាយ", false],
  ["Zi14", "sc-c5", "រូបវិទ្យា", "ជំពូកទី ៥ ៖ ម៉ាស៊ីនងាយ និងអគ្គិសនី", false],
  ["Zi15", "sc-c5", "រូបវិទ្យា", "ជំពូកទី ៥ ៖ ម៉ាស៊ីនងាយ និងអគ្គិសនី", false],
  ["Zi16", "sc-c6", "ផែនដី-បរិស្ថានវិទ្យា", "ជំពូកទី ៦ ៖ លំហ ធាតុអាកាស និងក្រុមផ្កាយ", false],
  ["Zi17", "sc-c6", "ផែនដី-បរិស្ថានវិទ្យា", "ជំពូកទី ៦ ៖ លំហ ធាតុអាកាស និងក្រុមផ្កាយ", false]
];
for (const [varName, lessonId, subSubject, lessonTitle, alsoHealthBio] of SCI_META) {
  const arr = extractBundleArray(varName);
  for (const item of arr) {
    const qTxt = item.question || item.q;
    const rawOpts = item.options || item.opts || [];
    const choices = rawOpts.map(o => o.text || o.t);
    const cIdx = Math.max(0, rawOpts.findIndex(o => o.isCorrect || o.c));
    const exp = item.explanation || (rawOpts[cIdx] && (rawOpts[cIdx].exp || rawOpts[cIdx].e)) || item.hint || item.h || "";
    if (qTxt && choices.length >= 2) {
      allQuestions.push(makeQcm(lessonId, "វិទ្យាសាស្ត្រ", subSubject, lessonTitle, qTxt, choices, cIdx, exp, 1000));
      if (alsoHealthBio) {
        allQuestions.push(makeQcm("he-c1", "អប់រំសុខភាព", "ជីវវិទ្យា", "សមាសភាគទី ១ ៖ អាហាររូបត្ថម្ភ ទឹកសុវត្ថិភាព និងបង្ការជំងឺឆ្លង", qTxt, choices, cIdx, exp, 1000));
      }
    }
  }
}
const l10Json = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/lesson10_questions.json"), "utf8"));
for (const item of l10Json) {
  const cIdx = Math.max(0, (item.options || []).findIndex(o => o.isCorrect));
  allQuestions.push(makeQcm("sc-c3", "វិទ្យាសាស្ត្រ", "ជីវវិទ្យា", "ជំពូកទី ៣ ៖ មនុស្ស និងសុខភាព (ប្រដាប់រំលាយអាហារ-របត់ឈាម)", item.question, item.options.map(o => o.text), cIdx, item.explanation || "", 1000));
}

// 3h. Extract Khmer ZiKhmer1..3 + khmer_lesson1_questions.json + khmer-lesson-1.html interactive vocab/abbr/synonyms
const KH_META = [
  ["ZiKhmer1", "kh-l1", "សមត្ថភាពអាន", "មេរៀនទី ១ ៖ អ្នកមានគុណ"],
  ["ZiKhmer2", "kh-l2", "សមត្ថភាពអាន", "មេរៀនទី ២ ៖ ក្តីសង្ឃឹមរបស់កុមារ"],
  ["ZiKhmer3", "kh-l3", "សមត្ថភាពអាន", "មេរៀនទី ៣ ៖ ធនធានរ៉ែនៅប្រទេសកម្ពុជា"]
];
for (const [varName, lessonId, subSubject, lessonTitle] of KH_META) {
  const arr = extractBundleArray(varName);
  arr.forEach((item, i) => {
    const rawOpts = item.opts || item.options || [];
    const cIdx = Math.max(0, rawOpts.findIndex(o => o.c || o.isCorrect));
    const exp = (rawOpts[cIdx] && (rawOpts[cIdx].e || rawOpts[cIdx].exp)) || "";
    const sub = i % 3 === 0 ? "សមត្ថភាពសរសេរ" : subSubject;
    allQuestions.push(makeQcm(lessonId, "ភាសាខ្មែរ", sub, lessonTitle, item.q || item.question, rawOpts.map(o => o.t || o.text), cIdx, exp, 1000));
  });
}
const kl1Json = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/khmer_lesson1_questions.json"), "utf8"));
kl1Json.forEach((item, i) => {
  const rawOpts = item.opts || item.options || [];
  const cIdx = Math.max(0, rawOpts.findIndex(o => o.c || o.isCorrect));
  const exp = item.explanation || (rawOpts[cIdx] && (rawOpts[cIdx].e || rawOpts[cIdx].exp)) || "";
  const sub = i % 4 === 0 ? "សមត្ថភាពសរសេរ" : "សមត្ថភាពអាន";
  allQuestions.push(makeQcm("kh-l1", "ភាសាខ្មែរ", sub, "មេរៀនទី ១ ៖ អ្នកមានគុណ", item.q || item.question, rawOpts.map(o => o.t || o.text), cIdx, exp, 1000));
});

const khHtml = fs.readFileSync(path.join(ROOT, "public/khmer-lesson-1.html"), "utf8");
function extractHtmlVar(name) {
  const m = khHtml.match(new RegExp("(?:const|let|var)\\s+" + name + "\\s*=\\s*([\\s\\S]*?);\\s*(?:const|let|var|function|//)"));
  if (m) return eval("(" + m[1] + ")");
  const idx = khHtml.indexOf(name + " = [");
  if (idx === -1) return [];
  const br = khHtml.indexOf("[", idx);
  let d = 0, inS = false, q = "", esc = false;
  for (let i = br; i < khHtml.length; i++) {
    const ch = khHtml[i];
    if (esc) { esc = false; continue; }
    if (inS) { if (ch === "\\") { esc = true; continue; } if (ch === q) inS = false; continue; }
    if (ch === '"' || ch === "'") { inS = true; q = ch; continue; }
    if (ch === "[") d++; else if (ch === "]") { d--; if (d === 0) return eval("(" + khHtml.slice(br, i + 1) + ")"); }
  }
  return [];
}
const abbrData = extractHtmlVar("abbrData");
if (abbrData.length >= 4) {
  for (let i = 0; i + 3 < abbrData.length; i += 4) {
    const chunk = abbrData.slice(i, i + 4);
    allQuestions.push(makeMatch("kh-l1", "ភាសាខ្មែរ", "សមត្ថភាពសរសេរ", "មេរៀនទី ១ ៖ អ្នកមានគុណ",
      `ផ្គូរផ្គងអក្សរកាត់វចនានុក្រមខ្មែរ (ឈុត ${Math.floor(i / 4) + 1}) ៖`,
      chunk.map(x => [x.short, x.full]), "ប្រភពពីមេរៀនអន្តរកម្មទី១។", 2000));
  }
}
const page4Vocab = extractHtmlVar("page4Vocab");
for (const v of page4Vocab) {
  if (v.word && v.def) {
    const distractors = page4Vocab.filter(x => x.word !== v.word).slice(0, 3).map(x => x.word);
    allQuestions.push(makeFill("kh-l1", "ភាសាខ្មែរ", "សមត្ថភាពអាន", "មេរៀនទី ១ ៖ អ្នកមានគុណ",
      `ពាក្យដែលមានន័យថា «${v.def.slice(0, 80)}» គឺពាក្យ [.....]។`, v.word, distractors, `${v.word} (${v.pos || ""})`, 1000));
  }
}
const synonymsPairs = extractHtmlVar("synonymsPairs");
if (synonymsPairs.length >= 4) {
  allQuestions.push(makeMatch("kh-l1", "ភាសាខ្មែរ", "សមត្ថភាពសរសេរ", "មេរៀនទី ១ ៖ អ្នកមានគុណ",
    "ផ្គូរផ្គងពាក្យរាជសព្ទ/គម្ពីរ ជាមួយពាក្យសាមញ្ញមានន័យដូច ៖",
    synonymsPairs.slice(0, 6).map(p => [p.left, p.right]), "ពាក្យវេវចនសព្ទពីមេរៀនទី១។", 2000));
}

// 3i. Extract English Xu, N8, MODULE_QCM_BANKS (280 items), READING_CURRICULUM (60 units)
const xuArr = extractBundleArray("Xu");
for (const item of xuArr) {
  const cIdx = Math.max(0, (item.options || []).findIndex(o => o.isCorrect));
  allQuestions.push(makeQcm("en-u1", "ភាសាអង់គ្លេស", "ភាសាបរទេស", "Unit 1-2: Greetings, Alphabet & Numbers", item.question, item.options.map(o => o.text), cIdx, item.explanation || "", 1000));
}

const engModWin = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "public/english-self-dev-qcm.js"), "utf8"), { window: engModWin });
const MOD_SUB = {
  phonics: ["សមត្ថភាពស្ដាប់", "en-u1", "Unit 1-2: Greetings, Alphabet & Numbers"],
  classroom: ["សមត្ថភាពស្ដាប់", "en-u3", "Unit 3-4: My Family, School & Colors"],
  dialogue: ["សមត្ថភាពនិយាយ", "en-u1", "Unit 1-2: Greetings, Alphabet & Numbers"],
  speaking: ["សមត្ថភាពនិយាយ", "en-u5", "Unit 5-6: Animals, Food & Simple Sentences"],
  vocab: ["សមត្ថភាពអាន", "en-u3", "Unit 3-4: My Family, School & Colors"],
  grammar: ["សមត្ថភាពសរសេរ", "en-u5", "Unit 5-6: Animals, Food & Simple Sentences"],
  quiz: ["ភាសាបរទេស", "en-u5", "Unit 5-6: Animals, Food & Simple Sentences"]
};
for (const [k, obj] of Object.entries(engModWin.MODULE_QCM_BANKS || {})) {
  const [sub, lid, ltitle] = MOD_SUB[k] || ["ភាសាបរទេស", "en-u1", "Unit 1-2: Greetings, Alphabet & Numbers"];
  for (const item of (obj.questions || [])) {
    if (item.q && Array.isArray(item.options)) {
      allQuestions.push(makeQcm(lid, "ភាសាអង់គ្លេស", sub, ltitle, item.q, item.options, item.correct || 0, item.exp || "", 1000));
    }
  }
}

const readWin = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "public/reading-starter-data.js"), "utf8"), { window: readWin });
for (const [lvl, units] of Object.entries(readWin.READING_CURRICULUM || {})) {
  const lid = lvl === "1" ? "en-u1" : lvl === "2" ? "en-u3" : "en-u5";
  const ltitle = lvl === "1" ? "Unit 1-2: Greetings, Alphabet & Numbers" : lvl === "2" ? "Unit 3-4: My Family, School & Colors" : "Unit 5-6: Animals, Food & Simple Sentences";
  for (const u of (units || [])) {
    if (u.reading && Array.isArray(u.reading.paragraphs) && Array.isArray(u.comprehension) && u.comprehension.length) {
      const txt = u.reading.paragraphs.map(p => p.en).join("\n");
      const subQs = u.comprehension.slice(0, 3).map((cq, ci) => ({
        question: cq.q.replace(/^\d+\.\s*/, ""),
        answer: (cq.options && cq.options[cq.ans]) || "",
        level: ci === 2 ? "inferential" : "literal"
      }));
      allQuestions.push(makeReading(lid, "ភាសាអង់គ្លេស", "សមត្ថភាពអាន", ltitle, u.title, txt, subQs, u.khTitle || "", 2000));
    }
    if (u.wordPractice && u.wordPractice[0]) {
      const wp = u.wordPractice[0];
      const ansTxt = (wp.options && wp.options[wp.ans]) || "";
      if (ansTxt) {
        allQuestions.push(makeFill(lid, "ភាសាអង់គ្លេស", "សមត្ថភាពសរសេរ", ltitle,
          wp.q.replace(/^\d+\.\s*/, "").replace(/_{3,}/g, "[.....]"),
          ansTxt, (wp.options || []).filter((_, i) => i !== wp.ans), u.title, 1000));
      }
    }
    if (u.listening && Array.isArray(u.listening.questions) && u.listening.questions[0]) {
      const lq = u.listening.questions[0];
      const transcriptShort = (u.listening.transcript || []).slice(0, 4).map(t => `${t.speaker}: ${t.text}`).join(" ");
      allQuestions.push(makeQcm(lid, "ភាសាអង់គ្លេស", "សមត្ថភាពស្ដាប់", ltitle,
        `Listening (${u.listening.title}): "${transcriptShort}" — ${lq.q.replace(/^\d+\.\s*/, "")}`,
        lq.options || [], lq.ans || 0, u.title, 1000));
    }
    if (Array.isArray(u.vocab) && u.vocab.length >= 4) {
      allQuestions.push(makeMatch(lid, "ភាសាអង់គ្លេស", "សមត្ថភាពអាន", ltitle,
        `Match vocabulary from "${u.title}" with Khmer meanings:`,
        u.vocab.slice(0, 4).map(v => [v.word, v.kh || v.def]), u.khTitle || "", 2000));
    }
  }
}

// 4. Deduplicate & assign strictly monotonic unique bankId
const seen = new Set();
const deduped = [];
let uid = 0;
for (const q of allQuestions) {
  if (!q || !q.question) continue;
  const key = [
    q.subject || "",
    q.subSubject || "",
    q.type || "qcm",
    String(q.question).replace(/\s+/g, " ").trim().toLowerCase(),
    String(q.passageTitle || "").trim().toLowerCase()
  ].join("|");
  if (seen.has(key)) continue;
  seen.add(key);
  uid++;
  const copy = JSON.parse(JSON.stringify(q));
  copy.bankId = "qb-" + uid;
  if (!copy.type) {
    copy.type = (copy.essayOutline || copy.essayRubric) ? "essay" : "qcm";
  }
  if (copy.type === "essay" && copy.essayOutline && copy.includeOutlineOnSheet === undefined) {
    copy.includeOutlineOnSheet = true;
  }
  deduped.push(copy);
}

// 5. Verify counts for ALL 29 active (subject, subSubject) pairs
const EXPECTED_PAIRS = {
  "ភាសាខ្មែរ": ["សមត្ថភាពអាន", "សមត្ថភាពសរសេរ", "សមត្ថភាពស្ដាប់", "សមត្ថភាពនិយាយ"],
  "គណិតវិទ្យា": ["ចំនួន", "ពីជគណិត", "ធរណីមាត្រ", "រង្វាស់រង្វាល់", "ស្ថិតិ"],
  "វិទ្យាសាស្ត្រ": ["ជីវវិទ្យា", "គីមីវិទ្យា", "រូបវិទ្យា", "ផែនដី-បរិស្ថានវិទ្យា"],
  "សិក្សាសង្គម": ["សីលធម៌-ពលរដ្ឋវិជ្ជា", "គេហវិទ្យា-អប់រំសិល្បៈ", "ប្រវត្តិវិទ្យា", "ភូមិវិទ្យា"],
  "អប់រំសុខភាព": ["សុខភាព-អនាម័យ", "អប់រំកាយ-កីឡា", "អប់រំបំណិនជីវិត", "ជីវវិទ្យា"],
  "ភាសាអង់គ្លេស": ["ភាសាបរទេស", "សមត្ថភាពអាន", "សមត្ថភាពសរសេរ", "សមត្ថភាពនិយាយ", "សមត្ថភាពស្ដាប់"],
  "ព័ត៌មានវិទ្យា": ["អប់រំបំណិនជីវិត", "សមត្ថភាពសរសេរ", "ផ្សេងៗ"]
};

console.log("=== BANK COVERAGE SUMMARY ===");
console.log("Total deduped questions:", deduped.length);
let minCount = Infinity;
for (const [subj, subs] of Object.entries(EXPECTED_PAIRS)) {
  for (const sub of subs) {
    const items = deduped.filter(q => q.subject === subj && q.subSubject === sub);
    const types = [...new Set(items.map(x => x.type))];
    console.log(`  ${subj} / ${sub}: ${items.length} Qs [${types.join(", ")}]`);
    if (items.length < minCount) minCount = items.length;
  }
}
console.log("Minimum sub-subject count:", minCount);

// 6. Verify all 24 EXAM_TEMPLATES sum strictly to 10000
console.log("=== EXAM TEMPLATES CHECK ===");
const templatesOut = part3.EXAM_TEMPLATES.map((t, idx) => {
  const items = TEMPLATE_POOLS[t.items];
  if (!items || !items.length) throw new Error("Missing template items: " + t.items);
  const sum = items.reduce((acc, q) => acc + (Number(q.points) || 1000), 0);
  if (sum !== 10000) throw new Error(`Template ${t.id} sums to ${sum}, expected 10000!`);
  return {
    id: t.id,
    title: t.title,
    subject: t.subject,
    subSubject: t.subSubject,
    duration: t.duration,
    examSession: t.examSession,
    sheetType: t.sheetType,
    examMonth: t.examMonth,
    totalMilliPts: sum,
    itemCount: items.length,
    items: items.map((it, qi) => ({ ...it, bankId: "tpl-" + t.id + "-" + (qi + 1) }))
  };
});
console.log(`Verified all ${templatesOut.length} templates === 10000 milli-points each!`);

// 7. Emit /public/curriculum-question-bank.js cleanly
const outCode = `(function (global) {
  "use strict";

  var MONTHS = ${JSON.stringify(baseApi.MONTHS)};
  var SUBJECT_TO_CATEGORY = ${JSON.stringify(baseApi.SUBJECT_TO_CATEGORY, null, 2)};
  var LESSONS = ${JSON.stringify(baseApi.LESSONS, null, 2)};
  var QUESTIONS = ${JSON.stringify(deduped)};
  var ESSAYS_49 = ${JSON.stringify(ESSAYS_49.map((e, idx) => ({ ...e, bankId: "essay-49-" + (idx + 1) })))};
  var EXAM_TEMPLATES = ${JSON.stringify(templatesOut)};

  function getSubSubjectsForSubject(subject, appSubSubjects) {
    var list = Array.isArray(appSubSubjects) ? appSubSubjects : [];
    var cat = SUBJECT_TO_CATEGORY[subject];
    if (!subject || !cat) return list;

    if (subject === "អប់រំសុខភាព") {
      return list.filter(function (s) {
        return s.id === "health_hygiene" || s.id === "pe_sports" || s.id === "life_skills" || s.id === "biology" || s.isCustom;
      });
    }
    if (subject === "ភាសាអង់គ្លេស") {
      return list.filter(function (s) {
        return s.id === "foreign_lang" || s.category === "khmer" || s.isCustom;
      });
    }
    if (subject === "ព័ត៌មានវិទ្យា") {
      return list.filter(function (s) {
        return s.id === "life_skills" || s.id === "others" || s.id === "writing" || s.isCustom;
      });
    }
    return list.filter(function (s) {
      return s.category === cat || (s.category === "other" && s.isCustom);
    });
  }

  function getLessons(subject, subSubject) {
    return LESSONS.filter(function (l) {
      if (subject && subject !== "ទាំងអស់" && l.subject !== subject) return false;
      if (subSubject && subSubject !== "ទាំងអស់" && subSubject !== "") {
        var hasSub = (l.subSubjects || []).indexOf(subSubject) !== -1;
        if (!hasSub) return false;
      }
      return true;
    });
  }

  function cloneForQuiz(item, idxSeed) {
    var copy = JSON.parse(JSON.stringify(item));
    copy.id = Date.now() + Math.floor(Math.random() * 10000) + (idxSeed || 0);
    copy.sourceLesson = item.lessonTitle || "";
    copy.sourceSubSubject = item.subSubject || "";
    return copy;
  }

  function getQuestions(opts) {
    opts = opts || {};
    var subject = opts.subject || "";
    var subSubject = opts.subSubject || "";
    var lessonId = opts.lessonId || "";
    var qType = opts.qType || "";
    var search = (opts.search || "").trim().toLowerCase();

    return QUESTIONS.filter(function (q) {
      if (subject && subject !== "ទាំងអស់" && q.subject !== subject) return false;
      if (subSubject && subSubject !== "ទាំងអស់" && q.subSubject !== subSubject) return false;
      if (lessonId && lessonId !== "ទាំងអស់" && q.lessonId !== lessonId) return false;
      if (qType && qType !== "ទាំងអស់" && q.type !== qType) return false;
      if (search) {
        var hay = (q.question + " " + (q.lessonTitle || "") + " " + (q.passageTitle || "") + " " + (q.essayOutline || "") + " " + (q.explanation || "")).toLowerCase();
        if (hay.indexOf(search) === -1) return false;
      }
      return true;
    });
  }

  function buildExamFromTemplate(templateId) {
    var tpl = EXAM_TEMPLATES.find(function (t) { return t.id === templateId; });
    if (!tpl) return null;
    return {
      template: {
        id: tpl.id,
        title: tpl.title,
        subject: tpl.subject,
        subSubject: tpl.subSubject,
        duration: tpl.duration,
        examSession: tpl.examSession,
        sheetType: tpl.sheetType,
        examMonth: tpl.examMonth
      },
      items: tpl.items.map(function (it, i) { return cloneForQuiz(it, i); })
    };
  }

  global.__khmCurriculumBank = {
    MONTHS: MONTHS,
    SUBJECT_TO_CATEGORY: SUBJECT_TO_CATEGORY,
    LESSONS: LESSONS,
    QUESTIONS: QUESTIONS,
    ESSAYS_49: ESSAYS_49,
    EXAM_TEMPLATES: EXAM_TEMPLATES.map(function (t) {
      return { id: t.id, title: t.title, subject: t.subject, subSubject: t.subSubject, duration: t.duration, examSession: t.examSession, sheetType: t.sheetType, examMonth: t.examMonth, totalMilliPts: t.totalMilliPts, itemCount: t.itemCount };
    }),
    getSubSubjectsForSubject: getSubSubjectsForSubject,
    getLessons: getLessons,
    getQuestions: getQuestions,
    cloneForQuiz: cloneForQuiz,
    buildExamFromTemplate: buildExamFromTemplate
  };
})(typeof window !== "undefined" ? window : globalThis);
`;

fs.writeFileSync(OUT_PATH, outCode, "utf8");
console.log("Wrote", OUT_PATH, "size:", (outCode.length / 1024).toFixed(1), "KB");
