(function (global) {
  "use strict";

  var DEFAULT_HEADER = {
    province: "មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្តស្ទឹងត្រែង",
    district: "ការិយាល័យអប់រំ យុវជន និងកីឡា ស្រុកសៀមបូក",
    school: "សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល",
    academicYear: "ឆ្នាំសិក្សា៖ ២០២៥ - ២០២៦",
    examTitle: "កាលវិភាគប្រឡងប្រចាំឆមាសទី ១",
    dateLocation: "ធ្វើនៅអូរឫស្សីកណ្តាល ថ្ងៃទី...... ខែ.......... ឆ្នាំ២០២៦"
  };

  var DEFAULT_SCHEDULES = {
    "1": [
      { id: 101, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:១៥", subject: "សរសេរតាមអាន", duration: "៤៥ នាទី", score: 10 },
      { id: 102, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៣០ - ០៩:១៥", subject: "អំណាន (អានពាក្យ និងល្បះ)", duration: "៤៥ នាទី", score: 10 },
      { id: 103, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:៣០", subject: "គណិតវិទ្យា", duration: "៦០ នាទី", score: 10 },
      { id: 104, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៤៥ - ០៩:៣០", subject: "វិទ្យាសាស្ត្រ និងសិក្សាសង្គម", duration: "៤៥ នាទី", score: 10 }
    ],
    "2": [
      { id: 201, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:១៥", subject: "សរសេរតាមអាន", duration: "៤៥ នាទី", score: 10 },
      { id: 202, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៣០ - ០៩:១៥", subject: "អំណាន និងសំណួរ", duration: "៤៥ នាទី", score: 10 },
      { id: 203, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:៣០", subject: "គណិតវិទ្យា", duration: "៦០ នាទី", score: 10 },
      { id: 204, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៤៥ - ០៩:៣០", subject: "សិក្សាសង្គម", duration: "៤៥ នាទី", score: 10 }
    ],
    "3": [
      { id: 301, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:១៥", subject: "សរសេរតាមអាន", duration: "៤៥ នាទី", score: 10 },
      { id: 302, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៣០ - ០៩:៣០", subject: "តែងសេចក្តី", duration: "៦០ នាទី", score: 10 },
      { id: 303, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:៣០", subject: "គណិតវិទ្យា", duration: "៦០ នាទី", score: 10 },
      { id: 304, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៤៥ - ០៩:៣០", subject: "វិទ្យាសាស្ត្រ", duration: "៤៥ នាទី", score: 10 },
      { id: 305, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៩:៤៥ - ១០:៣០", subject: "សិក្សាសង្គម", duration: "៤៥ នាទី", score: 10 }
    ],
    "4": [
      { id: 401, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:១៥", subject: "សរសេរតាមអាន", duration: "៤៥ នាទី", score: 10 },
      { id: 402, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៣០ - ០៩:៣០", subject: "តែងសេចក្តី", duration: "៦០ នាទី", score: 10 },
      { id: 403, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៩:៤៥ - ១០:៣០", subject: "ភាសាអង់គ្លេស", duration: "៤៥ នាទី", score: 10 },
      { id: 404, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:៣០", subject: "គណិតវិទ្យា", duration: "៦០ នាទី", score: 10 },
      { id: 405, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៤៥ - ០៩:៣០", subject: "វិទ្យាសាស្ត្រ", duration: "៤៥ នាទី", score: 10 },
      { id: 406, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៩:៤៥ - ១០:៣០", subject: "សិក្សាសង្គម", duration: "៤៥ នាទី", score: 10 }
    ],
    "5": [
      { id: 501, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:១៥", subject: "សរសេរតាមអាន", duration: "៤៥ នាទី", score: 10 },
      { id: 502, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៣០ - ០៩:៣០", subject: "តែងសេចក្តី", duration: "៦០ នាទី", score: 10 },
      { id: 503, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៩:៤៥ - ១០:៣០", subject: "ភាសាអង់គ្លេស", duration: "៤៥ នាទី", score: 10 },
      { id: 504, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:៤៥", subject: "គណិតវិទ្យា", duration: "៧៥ នាទី", score: 10 },
      { id: 505, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៩:០០ - ០៩:៤៥", subject: "វិទ្យាសាស្ត្រ", duration: "៤៥ នាទី", score: 10 },
      { id: 506, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "១០:០០ - ១០:៤៥", subject: "សិក្សាសង្គម", duration: "៤៥ នាទី", score: 10 }
    ],
    "6": [
      { id: 601, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:១៥", subject: "សរសេរតាមអាន", duration: "៤៥ នាទី", score: 10 },
      { id: 602, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៨:៣០ - ០៩:៣០", subject: "តែងសេចក្តី", duration: "៦០ នាទី", score: 10 },
      { id: 603, date: "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៩:៤៥ - ១០:៣០", subject: "ភាសាអង់គ្លេស", duration: "៤៥ នាទី", score: 10 },
      { id: 604, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៧:៣០ - ០៨:៤៥", subject: "គណិតវិទ្យា", duration: "៧៥ នាទី", score: 10 },
      { id: 605, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "០៩:០០ - ០៩:៤៥", subject: "វិទ្យាសាស្ត្រ", duration: "៤៥ នាទី", score: 10 },
      { id: 606, date: "ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦", time: "១០:០០ - ១០:៤៥", subject: "សិក្សាសង្គម", duration: "៤៥ នាទី", score: 10 }
    ]
  };

  var DEFAULT_NOTICE = {
    subject: "ស្តីពី ការរៀបចំការប្រឡងប្រចាំឆមាសទី ១ ឆ្នាំសិក្សា ២០២៥ - ២០២៦",
    examDates: "ចាប់ពីថ្ងៃចន្ទ ទី១៥ ដល់ថ្ងៃអង្គារ ទី១៦ ខែមិថុនា ឆ្នាំ២០២៦ (ពេលព្រឹក ម៉ោង ០៧:៣០ នាទី)",
    location: "នៅតាមបន្ទប់រៀននីមួយៗ ក្នុងសាលាបឋមសិក្សា",
    materials: "ប៊ិចពណ៌ខៀវ ខ្មៅដៃ បន្ទាត់ ជ័រលុប និងស្លៀកពាក់ឯកសណ្ឋានសិស្សឱ្យបានត្រឹមត្រូវ។",
    extraNote: "អាស្រ័យហេតុនេះ សូមលោក លោកស្រី ជាមាតាបិតា ឬអ្នកអាណាព្យាបាលសិស្ស មេត្តាជួយជំរុញ និងរំលឹកកូនចៅឱ្យខិតខំរៀនសូត្រ រំលឹកមេរៀនឡើងវិញ និងអញ្ជើញមកចូលរួមប្រឡងឱ្យបានគ្រប់ៗគ្នា និងទាន់ពេលវេលាកំណត់ កុំបីអាក់ខានឡើយ។",
    lunarDate: "ថ្ងៃពុធ ១០កើត ខែជេស្ឋ ឆ្នាំម្សាញ់ សប្តស័ក ព.ស.២៥៧០",
    solarDate: "ធ្វើនៅអូរឫស្សីកណ្តាល ថ្ងៃទី១០ ខែមិថុនា ឆ្នាំ២០២៦"
  };

  var KHMER_NUMBERS = { "1": "១", "2": "២", "3": "៣", "4": "៤", "5": "៥", "6": "៦" };
  var KHMER_DAYS = ["អាទិត្យ", "ចន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
  var KHMER_MONTHS = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
  var KHMER_LUNAR_MONTHS = ["មិគសិរ", "បុស្ស", "មាឃ", "ផល្គុន", "ចេត្រ", "ពិសាខ", "ជេស្ឋ", "អាសាឍ", "ស្រាពណ៍", "ភទ្របទ", "អស្សុជ", "កត្តិក"];
  var KHMER_ZODIAC_YEARS = ["ជូត", "ឆ្លូវ", "ខាល", "ថោះ", "រោង", "ម្សាញ់", "មមី", "មមែ", "វក", "រកា", "ច", "កុរ"];
  var KHMER_SAK_NAMES = ["សំរឹទ្ធិស័ក", "ឯកស័ក", "ទោស័ក", "ត្រីស័ក", "ចត្វាស័ក", "បញ្ចស័ក", "ឆស័ក", "សប្តស័ក", "អដ្ឋស័ក", "នព្វស័ក"];

  var SUBJECT_GROUPS = [
    {
      label: "ភាសាខ្មែរ",
      items: [
        "សរសេរតាមអាន",
        "តែងសេចក្តី",
        "អំណាន (អានពាក្យ និងល្បះ)",
        "អំណាន និងសំណួរ",
        "វេយ្យាករណ៍",
        "សរសេរអក្សរផ្ចង់",
        "និទានរឿង"
      ]
    },
    {
      label: "គណិតវិទ្យា",
      items: ["គណិតវិទ្យា", "នព្វន្ត", "ចំណោទ", "ធរណីមាត្រ"]
    },
    {
      label: "វិទ្យាសាស្ត្រ និងសិក្សាសង្គម",
      items: [
        "វិទ្យាសាស្ត្រ",
        "សិក្សាសង្គម",
        "វិទ្យាសាស្ត្រ និងសិក្សាសង្គម",
        "ប្រវត្តិវិទ្យា",
        "ភូមិវិទ្យា",
        "សីលធម៌-ពលរដ្ឋវិជ្ជា",
        "គេហវិទ្យា"
      ]
    },
    {
      label: "ភាសាបរទេស និងជំនាញផ្សេងៗ",
      items: [
        "ភាសាអង់គ្លេស",
        "ភាសាបារាំង",
        "អប់រំកាយ និងកីឡា",
        "អប់រំសិល្បៈ (គំនូរ/ចម្រៀង)",
        "បំណិនជីវិត",
        "កុំព្យូទ័រមូលដ្ឋាន"
      ]
    }
  ];

  var ALL_PRESET_SUBJECTS = SUBJECT_GROUPS.reduce(function (acc, g) {
    return acc.concat(g.items);
  }, []);

  function toKhmerDigits(num) {
    var d = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];
    return String(num).replace(/\d/g, function (ch) { return d[ch]; });
  }

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatToKhmerDate(dateStr) {
    if (!dateStr) return "";
    var parts = dateStr.split("-").map(Number);
    var y = parts[0], m = parts[1], d = parts[2];
    if (!y || !m || !d) return "";
    var dateObj = new Date(y, m - 1, d);
    var dayName = KHMER_DAYS[dateObj.getDay()];
    var monthName = KHMER_MONTHS[m - 1];
    return "ថ្ងៃ" + dayName + " ទី" + toKhmerDigits(String(d).padStart(2, "0")) + " ខែ" + monthName + " ឆ្នាំ" + toKhmerDigits(y);
  }

  function formatToKhmerLunarDate(dateStr) {
    if (!dateStr) return "";
    var parts = dateStr.split("-").map(Number);
    var y = parts[0], m = parts[1], d = parts[2];
    if (!y || !m || !d) return "";
    var targetDate = new Date(Date.UTC(y, m - 1, d));
    var dayName = KHMER_DAYS[targetDate.getUTCDay()];
    var refNewMoon = Date.UTC(2025, 0, 29);
    var synodicMonth = 29.53058867;
    var daysSinceRef = Math.floor((targetDate.getTime() - refNewMoon) / 86400000);
    var totalLunations = Math.floor(daysSinceRef / synodicMonth);
    var lunarDay = Math.round(daysSinceRef - totalLunations * synodicMonth) + 1;
    if (lunarDay < 1) lunarDay = 1;
    if (lunarDay > 30) lunarDay = 30;
    var moonPhase = lunarDay <= 15 ? toKhmerDigits(lunarDay) + "កើត" : toKhmerDigits(lunarDay - 15) + "រោច";
    var lunarMonthIdx = (((2 + totalLunations) % 12) + 12) % 12;
    var lunarMonthName = KHMER_LUNAR_MONTHS[lunarMonthIdx];
    var isAfterKhmerNY = (m > 4) || (m === 4 && d >= 14);
    var effectiveYear = isAfterKhmerNY ? y : y - 1;
    var beYear = effectiveYear + 544;
    var zodiacIdx = (((effectiveYear - 2020) % 12) + 12) % 12;
    var sakIdx = (((effectiveYear - 2018) % 10) + 10) % 10;
    return "ថ្ងៃ" + dayName + " " + moonPhase + " ខែ" + lunarMonthName + " ឆ្នាំ" + KHMER_ZODIAC_YEARS[zodiacIdx] + " " + KHMER_SAK_NAMES[sakIdx] + " ព.ស." + toKhmerDigits(beYear);
  }

  function getSubjectBadgeClass(subject) {
    var s = String(subject || "");
    if (s.indexOf("សរសេរ") !== -1 || s.indexOf("តែង") !== -1 || s.indexOf("អំណាន") !== -1 || s.indexOf("វេយ្យាករណ៍") !== -1 || s.indexOf("និទាន") !== -1) {
      return "bg-blue-50 text-blue-900 border-blue-200";
    }
    if (s.indexOf("គណិត") !== -1 || s.indexOf("នព្វន្ត") !== -1 || s.indexOf("ចំណោទ") !== -1 || s.indexOf("ធរណីមាត្រ") !== -1) {
      return "bg-amber-50 text-amber-900 border-amber-200";
    }
    if (s.indexOf("វិទ្យាសាស្ត្រ") !== -1 || s.indexOf("សិក្សាសង្គម") !== -1 || s.indexOf("ប្រវត្តិ") !== -1 || s.indexOf("ភូមិ") !== -1 || s.indexOf("សីលធម៌") !== -1 || s.indexOf("គេហវិទ្យា") !== -1) {
      return "bg-emerald-50 text-emerald-900 border-emerald-200";
    }
    return "bg-purple-50 text-purple-900 border-purple-200";
  }

  function detectGradeDigit(teacher) {
    var g = String((teacher && teacher.grade) || "");
    var khMap = { "១": "1", "២": "2", "៣": "3", "៤": "4", "៥": "5", "៦": "6" };
    for (var k in khMap) {
      if (g.indexOf(k) !== -1) return khMap[k];
    }
    var m = g.match(/[1-6]/);
    return m ? m[0] : "6";
  }

  function getSyncFromTeacher(teacher) {
    var t = teacher || (typeof window !== "undefined" && window.__khmActiveTeacher) || {};
    if (typeof window !== "undefined" && typeof window.__khmGetTeacherSync === "function") {
      return window.__khmGetTeacherSync(t);
    }
    var prov = String(t.province || "ខេត្តស្ទឹងត្រែង").trim();
    var dist = String(t.district || "ស្រុកសៀមបូក").trim();
    var sch = String(t.school || DEFAULT_HEADER.school).trim();
    var loc = String(t.location || "").trim() || sch.replace(/^(សាលាបឋមសិក្សា|បឋមសិក្សា|សាលា)\s*(ហ៊ុន\s*សែន)?\s*/i, "").trim() || "អូរឫស្សីកណ្តាល";
    return {
      provinceOffice: prov.indexOf("មន្ទីរ") !== -1 ? prov : "មន្ទីរអប់រំ យុវជន និងកីឡា " + prov,
      districtOffice: dist.indexOf("ការិយាល័យ") !== -1 ? dist : "ការិយាល័យអប់រំ យុវជន និងកីឡា " + dist,
      schoolName: sch,
      academicYear: String(t.academicYear || "២០២៥ - ២០២៦").trim(),
      location: loc,
      teacherName: String(t.name || "លោកគ្រូ ឌុក សុភ័ក្រ").trim(),
      principalName: String(t.principalName || "ហាស់ សាវ៉ានី").trim()
    };
  }

  function applyTeacherToHeader(baseHdr, teacher) {
    var s = getSyncFromTeacher(teacher);
    var h = Object.assign({}, DEFAULT_HEADER, baseHdr || {});
    h.province = s.provinceOffice;
    h.district = s.districtOffice;
    h.school = s.schoolName;
    h.academicYear = "ឆ្នាំសិក្សា៖ " + s.academicYear;
    if (/^ធ្វើនៅ/.test(String(h.dateLocation || ""))) {
      h.dateLocation = String(h.dateLocation).replace(/^ធ្វើនៅ[^\s]*/, "ធ្វើនៅ" + s.location);
    } else {
      h.dateLocation = "ធ្វើនៅ" + s.location + " ថ្ងៃទី...... ខែ.......... ឆ្នាំ២០២៦";
    }
    return h;
  }

  function buildInitialHeader(teacher) {
    var savedHdr = null;
    try {
      var saved = localStorage.getItem("primaryExamHeader");
      if (saved) savedHdr = JSON.parse(saved);
    } catch (e) {}
    return applyTeacherToHeader(savedHdr, teacher);
  }

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return JSON.parse(JSON.stringify(fallback));
  }

  function groupItemsWithRowspan(items) {
    var rows = [];
    var i = 0;
    while (i < items.length) {
      var count = 1;
      while (i + count < items.length && items[i + count].date === items[i].date) {
        count++;
      }
      for (var j = 0; j < count; j++) {
        rows.push({
          item: items[i + j],
          isDateStart: j === 0,
          dateRowspan: count
        });
      }
      i += count;
    }
    return rows;
  }

  function printOfficialHtml(htmlBody, title) {
    var docHtml =
      '<!DOCTYPE html><html lang="km"><head><meta charset="UTF-8">' +
      "<title>" + escHtml(title || "ប្រព័ន្ធរៀបចំការប្រឡងបឋមសិក្សា") + "</title>" +
      '<link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;500;600;700&family=Moul&display=swap" rel="stylesheet">' +
      "<style>" +
      "@page{size:A4 portrait;margin:12mm 14mm;}" +
      "*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}" +
      "body{font-family:'Kantumruy Pro',sans-serif;color:#000;background:#fff;margin:0;padding:0;line-height:1.5;font-size:10.5pt;}" +
      ".font-moul{font-family:'Moul',serif;}" +
      "table{width:100%;border-collapse:collapse;margin-top:8px;}" +
      "th,td{border:1px solid #000;padding:7px 9px;font-size:10pt;vertical-align:middle;}" +
      "th{background:#f1f5f9;font-weight:700;}" +
      "</style></head><body>" +
      htmlBody +
      "<script>window.onload=function(){setTimeout(function(){window.print();},350);};<\/script>" +
      "</body></html>";

    try {
      var old = document.getElementById("khm-exam-org-print-frame");
      if (old) old.remove();
      var frame = document.createElement("iframe");
      frame.id = "khm-exam-org-print-frame";
      frame.style.position = "fixed";
      frame.style.right = "0";
      frame.style.bottom = "0";
      frame.style.width = "0";
      frame.style.height = "0";
      frame.style.border = "0";
      document.body.appendChild(frame);
      var doc = frame.contentWindow || frame.contentDocument;
      if (doc.document) doc = doc.document;
      doc.open();
      doc.write(docHtml);
      doc.close();
    } catch (err) {
      var w = window.open("", "_blank");
      if (w) {
        w.document.open();
        w.document.write(docHtml);
        w.document.close();
      }
    }
  }

  function buildSchedulePrintHtml(headerData, gradeDigit, items, teacher) {
    var sInfo = getSyncFromTeacher(teacher);
    var rows = groupItemsWithRowspan(items);
    var totalScore = items.reduce(function (sum, it) { return sum + Number(it.score || 0); }, 0);
    var rowsHtml = rows.map(function (r) {
      var it = r.item;
      return "<tr>" +
        (r.isDateStart ? '<td rowspan="' + r.dateRowspan + '" style="font-weight:700;background:#f8fafc;">' + escHtml(it.date) + "</td>" : "") +
        '<td style="white-space:nowrap;">' + escHtml(it.time) + "</td>" +
        '<td style="font-weight:600;">' + escHtml(it.subject) + "</td>" +
        '<td style="text-align:center;">' + escHtml(it.duration) + "</td>" +
        '<td style="text-align:center;font-weight:700;">' + toKhmerDigits(it.score) + "</td>" +
      "</tr>";
    }).join("");

    return (
      '<div style="text-align:center;margin-bottom:14px;">' +
        '<div class="font-moul" style="font-size:13pt;">ព្រះរាជាណាចក្រកម្ពុជា</div>' +
        '<div class="font-moul" style="font-size:11pt;margin-top:2px;">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>' +
        '<div style="margin-top:2px;">❖ ❖ ❖</div>' +
      "</div>" +
      '<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:14px;font-size:10pt;">' +
        '<div><div>' + escHtml(headerData.province) + "</div><div>" + escHtml(headerData.district) + '</div><div style="font-weight:700;font-size:10.5pt;">' + escHtml(headerData.school) + "</div></div>" +
        '<div style="text-align:right;"><div>' + escHtml(headerData.academicYear) + '</div><div style="font-weight:700;margin-top:4px;">កម្រិតថ្នាក់៖ ថ្នាក់ទី ' + KHMER_NUMBERS[gradeDigit] + "</div></div>" +
      "</div>" +
      '<div style="text-align:center;margin:14px 0;"><span class="font-moul" style="font-size:13pt;border-bottom:2px solid #000;padding-bottom:4px;">' + escHtml(headerData.examTitle) + "</span></div>" +
      "<table><thead><tr>" +
        '<th style="width:26%;">កាលបរិច្ឆេទ / ថ្ងៃ</th><th style="width:18%;">ពេលវេលា</th><th>មុខវិជ្ជាប្រឡង</th><th style="width:15%;text-align:center;">រយៈពេល</th><th style="width:12%;text-align:center;">ពិន្ទុពេញ</th>' +
      "</tr></thead><tbody>" + (rowsHtml || '<tr><td colspan="5" style="text-align:center;padding:18px;">មិនទាន់មានកាលវិភាគប្រឡង</td></tr>') + "</tbody></table>" +
      '<div style="margin-top:12px;font-size:9.8pt;">' +
        '<div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:4px;"><span>សម្គាល់៖</span><span>សរុបមុខវិជ្ជា៖ ' + toKhmerDigits(items.length) + " មុខវិជ្ជា | ពិន្ទុសរុប៖ " + toKhmerDigits(totalScore) + " ពិន្ទុ</span></div>" +
        '<ul style="margin:0;padding-left:20px;"><li>សិស្សានុសិស្សត្រូវមកដល់បន្ទប់ប្រឡងឱ្យបានមុន ១៥ នាទី។</li><li>ត្រូវភ្ជាប់មកជាមួយនូវសម្ភារៈសិក្សាឱ្យបានគ្រប់គ្រាន់ (ប៊ិច ខ្មៅដៃ បន្ទាត់ ជ័រលុប...)។</li></ul>' +
      "</div>" +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:28px;text-align:center;font-size:10.5pt;">' +
        '<div><div>បានឃើញ និងឯកភាព</div><div style="font-weight:700;margin-top:4px;">នាយក/នាយិកា សាលា</div><div style="height:42px;"></div><div style="font-weight:700;">' + escHtml(sInfo.principalName) + '</div></div>' +
        '<div><div>' + escHtml(headerData.dateLocation) + '</div><div style="font-weight:700;margin-top:4px;">គ្រូបន្ទុកថ្នាក់</div><div style="height:42px;"></div><div style="font-weight:700;">' + escHtml(sInfo.teacherName) + '</div></div>' +
      "</div>"
    );
  }

  function buildNoticePrintHtml(headerData, gradeDigit, noticeData, teacher) {
    var sInfo = getSyncFromTeacher(teacher);
    return (
      '<div style="text-align:center;margin-bottom:14px;">' +
        '<div class="font-moul" style="font-size:13pt;">ព្រះរាជាណាចក្រកម្ពុជា</div>' +
        '<div class="font-moul" style="font-size:11pt;margin-top:2px;">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>' +
        '<div style="margin-top:2px;">❖ ❖ ❖</div>' +
      "</div>" +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px;font-size:10pt;">' +
        '<div><div>' + escHtml(headerData.province) + "</div><div>" + escHtml(headerData.district) + '</div><div style="font-weight:700;font-size:10.5pt;">' + escHtml(headerData.school) + "</div></div>" +
        '<div style="text-align:right;"><div>' + escHtml(headerData.academicYear) + '</div><div style="font-weight:700;margin-top:4px;">សម្រាប់សិស្ស៖ ថ្នាក់ទី ' + KHMER_NUMBERS[gradeDigit] + "</div></div>" +
      "</div>" +
      '<div style="text-align:center;margin:16px 0;"><div class="font-moul" style="font-size:15pt;border-bottom:2px solid #000;display:inline-block;padding-bottom:4px;">សេចក្តីជូនដំណឹង</div><div style="font-weight:700;font-size:11.5pt;margin-top:6px;">' + escHtml(noticeData.subject) + "</div></div>" +
      '<div style="font-size:10.5pt;line-height:1.7;text-align:justify;">' +
        '<p style="text-indent:28px;margin:0 0 10px 0;"><strong>គណៈគ្រប់គ្រងសាលា និងគ្រូបន្ទុកថ្នាក់</strong> សូមជម្រាបជូនដំណឹងដល់ <strong>លោក លោកស្រី ជាមាតាបិតា ឬអ្នកអាណាព្យាបាលសិស្ស និងសិស្សានុសិស្សទាំងអស់</strong> ឱ្យបានជ្រាបថា សាលានឹងរៀបចំការប្រឡងដើម្បីវាស់ស្ទង់សមត្ថភាពសិក្សារបស់សិស្សានុសិស្សតាមកាលបរិច្ឆេទដូចខាងក្រោម៖</p>' +
        '<div style="border:1px solid #000;padding:12px 14px;margin:10px 0;">' +
          '<div style="margin-bottom:6px;"><strong>១. កាលបរិច្ឆេទប្រឡង៖</strong> ' + escHtml(noticeData.examDates) + "</div>" +
          '<div style="margin-bottom:6px;"><strong>២. ទីកន្លែងប្រឡង៖</strong> ' + escHtml(noticeData.location) + "</div>" +
          '<div><strong>៣. សម្ភារៈត្រូវភ្ជាប់៖</strong> ' + escHtml(noticeData.materials) + "</div>" +
        "</div>" +
        '<p style="text-indent:28px;margin:10px 0;">' + escHtml(noticeData.extraNote) + "</p>" +
        '<p style="text-indent:28px;margin:10px 0;font-weight:600;">សេចក្តីដូចបានជម្រាបជូនខាងលើ សូមមាតាបិតា អ្នកអាណាព្យាបាល និងសិស្សានុសិស្សទាំងអស់ ជ្រាបជាព័ត៌មាន។</p>' +
      "</div>" +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:28px;text-align:center;font-size:10.2pt;">' +
        '<div><div>បានឃើញ និងឯកភាព</div><div style="font-weight:700;margin-top:4px;">នាយក/នាយិកា សាលា</div><div style="height:42px;"></div><div style="font-weight:700;">' + escHtml(sInfo.principalName) + '</div></div>' +
        '<div><div>' + escHtml(noticeData.lunarDate) + "</div><div>" + escHtml(noticeData.solarDate) + '</div><div style="font-weight:700;margin-top:4px;">គ្រូបន្ទុកថ្នាក់</div><div style="height:42px;"></div><div style="font-weight:700;">' + escHtml(sInfo.teacherName) + '</div></div>' +
      "</div>"
    );
  }

  var _cachedComponent = null;

  function createComponent(y, e, MCe, icons) {
    if (_cachedComponent) return _cachedComponent;
    var Is = icons.Is;
    var gy = icons.gy;
    var Sn = icons.Sn;
    var ts = icons.ts;
    var ca = icons.ca;
    var ta = icons.ta;
    var Wa = icons.Wa;
    var Mr = icons.Mr;
    var Vs = icons.Vs;

    _cachedComponent = function KhmPrimaryExamOrganizer(props) {
      var teacher = props.teacher || {};
      var students = props.students || [];
      var onShowToast = props.onShowToast || function () {};

      var _view = y.useState("schedule");
      var currentView = _view[0], setCurrentView = _view[1];

      var _grade = y.useState(function () { return detectGradeDigit(teacher); });
      var currentGrade = _grade[0], setCurrentGrade = _grade[1];

      var _hdr = y.useState(function () { return buildInitialHeader(teacher); });
      var headerData = _hdr[0], setHeaderData = _hdr[1];

      var _sched = y.useState(function () { return loadJson("primaryExamSchedules", DEFAULT_SCHEDULES); });
      var schedulesData = _sched[0], setSchedulesData = _sched[1];

      var _notice = y.useState(function () { return loadJson("primaryExamNotice", DEFAULT_NOTICE); });
      var noticeData = _notice[0], setNoticeData = _notice[1];

      // Modals state
      var _examModal = y.useState(false);
      var examModalOpen = _examModal[0], setExamModalOpen = _examModal[1];
      var _examForm = y.useState({
        id: "",
        modalTitle: "បន្ថែមមុខវិជ្ជាប្រឡង",
        date: "",
        time: "០៧:៣០ - ០៨:៣០",
        duration: "៦០ នាទី",
        subjectSelect: "គណិតវិទ្យា",
        subjectCustom: "",
        score: 10
      });
      var examForm = _examForm[0], setExamForm = _examForm[1];

      var _hdrModal = y.useState(false);
      var hdrModalOpen = _hdrModal[0], setHdrModalOpen = _hdrModal[1];
      var _hdrForm = y.useState(headerData);
      var hdrForm = _hdrForm[0], setHdrForm = _hdrForm[1];

      var _delId = y.useState(null);
      var delId = _delId[0], setDelId = _delId[1];

      var _noticeModal = y.useState(false);
      var noticeModalOpen = _noticeModal[0], setNoticeModalOpen = _noticeModal[1];
      var _pdfModal = y.useState(false);
      var pdfModalOpen = _pdfModal[0], setPdfModalOpen = _pdfModal[1];
      var _pdfPaper = y.useState("A4");
      var pdfPaperSize = _pdfPaper[0], setPdfPaperSize = _pdfPaper[1];
      var _pdfOrient = y.useState("portrait");
      var pdfOrientation = _pdfOrient[0], setPdfOrientation = _pdfOrient[1];
      var _pdfGen = y.useState(false);
      var pdfGenerating = _pdfGen[0], setPdfGenerating = _pdfGen[1];
      var _noticeForm = y.useState(noticeData);
      var noticeForm = _noticeForm[0], setNoticeForm = _noticeForm[1];

      y.useEffect(function () {
        function syncTeacherNow(srcTeacher) {
          var t = srcTeacher || teacher;
          var nextGrade = detectGradeDigit(t);
          setCurrentGrade(nextGrade);
          setHeaderData(function (prev) {
            var updated = applyTeacherToHeader(prev, t);
            setHdrForm(updated);
            try { localStorage.setItem("primaryExamHeader", JSON.stringify(updated)); } catch (err) {}
            return updated;
          });
          var syncInfo = getSyncFromTeacher(t);
          setNoticeData(function (prev) {
            var nextSolar = /^ធ្វើនៅ/.test(String(prev.solarDate || ""))
              ? String(prev.solarDate).replace(/^ធ្វើនៅ[^\s]*/, "ធ្វើនៅ" + syncInfo.location)
              : ("ធ្វើនៅ" + syncInfo.location + " ថ្ងៃទី១០ ខែមិថុនា ឆ្នាំ២០២៦");
            var updatedNotice = Object.assign({}, prev, { solarDate: nextSolar });
            setNoticeForm(updatedNotice);
            try { localStorage.setItem("primaryExamNotice", JSON.stringify(updatedNotice)); } catch (err) {}
            return updatedNotice;
          });
        }
        syncTeacherNow(teacher);
        function onEvt(ev) {
          if (ev && ev.detail) syncTeacherNow(ev.detail);
        }
        window.addEventListener("khm-teacher-updated", onEvt);
        return function () { window.removeEventListener("khm-teacher-updated", onEvt); };
      }, [teacher && teacher.school, teacher && teacher.province, teacher && teacher.district, teacher && teacher.location, teacher && teacher.academicYear, teacher && teacher.grade, teacher && teacher.name]);

      var items = schedulesData[currentGrade] || [];
      var groupedRows = y.useMemo(function () { return groupItemsWithRowspan(items); }, [items]);
      var uniqueDates = y.useMemo(function () {
        var seen = {};
        var list = [];
        items.forEach(function (it) {
          if (it.date && !seen[it.date]) {
            seen[it.date] = true;
            list.push(it.date);
          }
        });
        return list;
      }, [items]);
      var totalScore = y.useMemo(function () {
        return items.reduce(function (acc, it) { return acc + Number(it.score || 0); }, 0);
      }, [items]);

      function saveSchedules(next) {
        setSchedulesData(next);
        try { localStorage.setItem("primaryExamSchedules", JSON.stringify(next)); } catch (err) {}
      }

      function openAddModal(isNewDay) {
        var defaultDate = isNewDay
          ? ""
          : (items.length > 0 ? items[items.length - 1].date : "ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦");
        setExamForm({
          id: "",
          modalTitle: (isNewDay ? "បន្ថែមថ្ងៃប្រឡងថ្មី" : "បន្ថែមមុខវិជ្ជាប្រឡង") + " (ថ្នាក់ទី " + KHMER_NUMBERS[currentGrade] + ")",
          date: defaultDate,
          time: "០៧:៣០ - ០៨:៣០",
          duration: "៦០ នាទី",
          subjectSelect: "គណិតវិទ្យា",
          subjectCustom: "",
          score: 10
        });
        setExamModalOpen(true);
      }

      function openEditModal(item) {
        var isPreset = ALL_PRESET_SUBJECTS.indexOf(item.subject) !== -1;
        setExamForm({
          id: String(item.id),
          modalTitle: "កែប្រែមុខវិជ្ជាប្រឡង",
          date: item.date,
          time: item.time,
          duration: item.duration,
          subjectSelect: isPreset ? item.subject : "custom",
          subjectCustom: isPreset ? "" : item.subject,
          score: item.score
        });
        setExamModalOpen(true);
      }

      function handleSaveExam(ev) {
        ev.preventDefault();
        var subj = examForm.subjectSelect === "custom" ? examForm.subjectCustom.trim() : examForm.subjectSelect;
        var dt = examForm.date.trim();
        if (!subj || !dt) return;
        var curList = (schedulesData[currentGrade] || []).slice();
        var sc = parseInt(examForm.score, 10) || 10;
        if (examForm.id) {
          curList = curList.map(function (it) {
            return String(it.id) === String(examForm.id)
              ? { id: it.id, date: dt, time: examForm.time.trim(), subject: subj, duration: examForm.duration.trim(), score: sc }
              : it;
          });
          onShowToast("បានកែប្រែមុខវិជ្ជាប្រឡងដោយជោគជ័យ!");
        } else {
          curList.push({
            id: Date.now(),
            date: dt,
            time: examForm.time.trim(),
            subject: subj,
            duration: examForm.duration.trim(),
            score: sc
          });
          onShowToast("បានបន្ថែមមុខវិជ្ជាថ្មីទៅក្នុងកាលវិភាគ!");
        }
        var next = Object.assign({}, schedulesData);
        next[currentGrade] = curList;
        saveSchedules(next);
        setExamModalOpen(false);
      }

      function handleConfirmDelete() {
        if (delId === null) return;
        var next = Object.assign({}, schedulesData);
        next[currentGrade] = (next[currentGrade] || []).filter(function (it) { return it.id !== delId; });
        saveSchedules(next);
        setDelId(null);
        onShowToast("បានលុបមុខវិជ្ជាចេញពីកាលវិភាគ!");
      }

      function handleResetDefault() {
        var nextSched = JSON.parse(JSON.stringify(DEFAULT_SCHEDULES));
        var nextHdr = buildInitialHeader(teacher);
        setSchedulesData(nextSched);
        setHeaderData(nextHdr);
        try {
          localStorage.setItem("primaryExamSchedules", JSON.stringify(nextSched));
          localStorage.setItem("primaryExamHeader", JSON.stringify(nextHdr));
        } catch (err) {}
        onShowToast("បានកំណត់កាលវិភាគឡើងវិញតាមគំរូដើម!");
      }

      function handleSaveHeader(ev) {
        ev.preventDefault();
        var cleaned = {
          province: (hdrForm.province || "").trim(),
          district: (hdrForm.district || "").trim(),
          school: (hdrForm.school || "").trim(),
          academicYear: (hdrForm.academicYear || "").trim(),
          examTitle: (hdrForm.examTitle || "").trim(),
          dateLocation: (hdrForm.dateLocation || "").trim()
        };
        setHeaderData(cleaned);
        try { localStorage.setItem("primaryExamHeader", JSON.stringify(cleaned)); } catch (err) {}
        setHdrModalOpen(false);
        onShowToast("បានរក្សាទុកព័ត៌មានសាលារៀន!");
      }

      function handleSaveNotice(ev) {
        ev.preventDefault();
        var cleaned = {
          subject: (noticeForm.subject || "").trim(),
          examDates: (noticeForm.examDates || "").trim(),
          location: (noticeForm.location || "").trim(),
          materials: (noticeForm.materials || "").trim(),
          extraNote: (noticeForm.extraNote || "").trim(),
          lunarDate: (noticeForm.lunarDate || "").trim(),
          solarDate: (noticeForm.solarDate || "").trim()
        };
        setNoticeData(cleaned);
        try { localStorage.setItem("primaryExamNotice", JSON.stringify(cleaned)); } catch (err) {}
        setNoticeModalOpen(false);
        onShowToast("បានរក្សាទុកសេចក្តីជូនដំណឹង!");
      }

      function handlePrint() {
        if (currentView === "schedule") {
          printOfficialHtml(buildSchedulePrintHtml(headerData, currentGrade, items, teacher), headerData.examTitle);
        } else if (currentView === "notice") {
          printOfficialHtml(buildNoticePrintHtml(headerData, currentGrade, noticeData, teacher), "សេចក្តីជូនដំណឹងប្រឡង");
        } else {
          window.print();
        }
      }
      function handleDownloadPdf() {
        setPdfModalOpen(true);
      }
      function handleExecutePdfDownload() {
        var htmlStr = "";
        var filename = "កាលវិភាគប្រឡង_ថ្នាក់ទី" + currentGrade;
        if (currentView === "schedule") {
          htmlStr = buildSchedulePrintHtml(headerData, currentGrade, items, teacher);
          filename = "កាលវិភាគប្រឡង_ថ្នាក់ទី" + currentGrade;
        } else if (currentView === "notice") {
          htmlStr = buildNoticePrintHtml(headerData, currentGrade, noticeData, teacher);
          filename = "សេចក្តីជូនដំណឹងប្រឡង";
        } else {
          htmlStr = "<!DOCTYPE html><html><head><meta charset='utf-8'><title>ប្លង់តុសិស្ស</title></head><body>" + document.body.innerHTML + "</body></html>";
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
      }

      function handleNoticeDatePick(val) {
        if (!val) return;
        var parts = val.split("-").map(Number);
        var yNum = parts[0], mNum = parts[1], dNum = parts[2];
        var syncLoc = getSyncFromTeacher(teacher).location || "អូរឫស្សីកណ្តាល";
        var cityMatch = String(headerData.dateLocation || "").match(/^ធ្វើនៅ([^\s]+)/);
        var placePrefix = cityMatch ? "ធ្វើនៅ" + cityMatch[1] : "ធ្វើនៅ" + syncLoc;
        setNoticeForm(function (prev) {
          return Object.assign({}, prev, {
            solarDate: placePrefix + " ថ្ងៃទី" + toKhmerDigits(String(dNum).padStart(2, "0")) + " ខែ" + KHMER_MONTHS[mNum - 1] + " ឆ្នាំ" + toKhmerDigits(yNum),
            lunarDate: formatToKhmerLunarDate(val)
          });
        });
      }

      return e.jsxs("div", {
        className: "space-y-5",
        children: [
          // Top Header Banner (matching user's HTML dark navy-indigo gradient)
          e.jsx("div", {
            className: "bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 text-white rounded-3xl shadow-lg border border-white/10 p-4 sm:p-5 no-print",
            children: e.jsxs("div", {
              className: "flex flex-wrap items-center justify-between gap-4",
              children: [
                e.jsxs("div", {
                  className: "flex items-center gap-3.5",
                  children: [
                    e.jsx("div", {
                      className: "bg-gradient-to-br from-amber-400 to-amber-600 p-2.5 rounded-2xl text-slate-950 shadow-lg ring-2 ring-amber-300/40 shrink-0",
                      children: e.jsx(Sn, { className: "w-6 h-6" })
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("h2", {
                          className: "text-base sm:text-lg font-extrabold tracking-wide text-white",
                          children: "ប្រព័ន្ធរៀបចំការប្រឡងបឋមសិក្សា"
                        }),
                        e.jsxs("p", {
                          className: "text-xs text-blue-200/90 flex items-center gap-1.5 mt-0.5",
                          children: [
                            e.jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" }),
                            "កាលវិភាគប្រឡង ប្លង់តុសិស្ស និងសេចក្តីជូនដំណឹង (ថ្នាក់ទី ១ ដល់ ទី ៦)"
                          ]
                        })
                      ]
                    })
                  ]
                }),
                // 3-tab View Mode Switcher
                e.jsx("div", {
                  className: "flex bg-white/10 backdrop-blur-md p-1 rounded-2xl border border-white/15 shadow-inner overflow-x-auto max-w-full",
                  children: [
                    { id: "schedule", label: "កាលវិភាគប្រឡង", icon: Is },
                    { id: "seating", label: "ប្លង់តុសិស្ស", icon: gy },
                    { id: "notice", label: "សេចក្តីជូនដំណឹង", icon: Vs }
                  ].map(function (tab) {
                    var Icon = tab.icon;
                    var isAct = currentView === tab.id;
                    return e.jsxs("button", {
                      type: "button",
                      onClick: function () { setCurrentView(tab.id); },
                      className: "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer " + (isAct ? "bg-white text-blue-950 shadow-md" : "text-blue-100 hover:text-white"),
                      children: [
                        e.jsx(Icon, { className: "w-4 h-4 " + (isAct ? "text-blue-600" : "") }),
                        e.jsx("span", { children: tab.label })
                      ]
                    }, tab.id);
                  })
                }),
                // School Info + Print buttons
                e.jsxs("div", {
                  className: "flex items-center gap-2",
                  children: [
                    e.jsxs("button", {
                      type: "button",
                      onClick: function () { setHdrForm(headerData); setHdrModalOpen(true); },
                      className: "flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition border border-white/15 cursor-pointer",
                      children: [
                        e.jsx(Wa, { className: "w-4 h-4 text-amber-300" }),
                        e.jsx("span", { children: "ព័ត៌មានសាលា" })
                      ]
                    }),
                    currentView !== "seating" && e.jsxs("div", {
                      className: "flex items-center gap-2",
                      children: [
                        e.jsxs("button", {
                          type: "button",
                          onClick: handleDownloadPdf,
                          className: "flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md transition active:scale-95 cursor-pointer",
                          children: [
                            e.jsx(Vs, { className: "w-4 h-4" }),
                            e.jsx("span", { children: "ទាញយក / សម្រួល PDF" })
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
                    })
                  ]
                })
              ]
            })
          }),

          // Controls & Grade Filter Bar (shown for Schedule and Notice; Seating uses app's own MCe controls)
          currentView !== "seating" && e.jsxs("div", {
            className: "bg-white/95 p-4 rounded-2xl shadow-xs border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print",
            children: [
              e.jsx("div", {
                className: "flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0",
                children: ["1", "2", "3", "4", "5", "6"].map(function (gr) {
                  var isAct = gr === currentGrade;
                  return e.jsx("button", {
                    type: "button",
                    onClick: function () { setCurrentGrade(gr); },
                    className: "px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer " + (isAct ? "bg-gradient-to-r from-blue-900 to-indigo-900 text-white shadow-md" : "bg-slate-100 text-slate-700 hover:bg-slate-200"),
                    children: "ថ្នាក់ទី " + KHMER_NUMBERS[gr]
                  }, gr);
                })
              }),
              currentView === "schedule" && e.jsxs("div", {
                className: "flex flex-wrap items-center gap-2",
                children: [
                  e.jsx("button", {
                    type: "button",
                    onClick: handleResetDefault,
                    className: "flex items-center gap-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition border border-slate-200 cursor-pointer",
                    children: "↺ កំណត់ឡើងវិញ"
                  }),
                  e.jsxs("button", {
                    type: "button",
                    onClick: function () { openAddModal(true); },
                    className: "flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer",
                    children: [
                      e.jsx(Is, { className: "w-4 h-4" }),
                      e.jsx("span", { children: "បន្ថែមថ្ងៃប្រឡងថ្មី" })
                    ]
                  }),
                  e.jsxs("button", {
                    type: "button",
                    onClick: function () { openAddModal(false); },
                    className: "flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer",
                    children: [
                      e.jsx(ca, { className: "w-4 h-4" }),
                      e.jsx("span", { children: "បន្ថែមមុខវិជ្ជាប្រឡង" })
                    ]
                  })
                ]
              }),
              currentView === "notice" && e.jsxs("button", {
                type: "button",
                onClick: function () { setNoticeForm(noticeData); setNoticeModalOpen(true); },
                className: "flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer self-start lg:self-auto",
                children: [
                  e.jsx(Wa, { className: "w-4 h-4" }),
                  e.jsx("span", { children: "កែប្រែខ្លឹមសារ និងប្រតិទិនចន្ទគតិ/សូរិយគតិ" })
                ]
              })
            ]
          }),

          // VIEW 1: Schedule Sheet
          currentView === "schedule" && e.jsxs("div", {
            className: "bg-white p-6 sm:p-10 rounded-3xl shadow-sm border border-slate-200 relative overflow-hidden",
            children: [
              e.jsx("div", { className: "absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-900 via-blue-600 to-amber-500" }),
              // Ministry Header
              e.jsxs("div", {
                className: "text-center space-y-1 mb-6",
                children: [
                  e.jsx("h2", { className: "font-moul text-base sm:text-lg text-slate-900", children: "ព្រះរាជាណាចក្រកម្ពុជា" }),
                  e.jsx("p", { className: "font-moul text-sm sm:text-base text-slate-800", children: "ជាតិ សាសនា ព្រះមហាក្សត្រ" }),
                  e.jsxs("div", {
                    className: "flex items-center justify-center gap-2 py-1",
                    children: [
                      e.jsx("span", { className: "h-[1px] w-12 bg-amber-400/70" }),
                      e.jsx("span", { className: "text-amber-600 text-sm tracking-widest", children: "❖ ❖ ❖" }),
                      e.jsx("span", { className: "h-[1px] w-12 bg-amber-400/70" })
                    ]
                  })
                ]
              }),
              // School Sub-header
              e.jsxs("div", {
                className: "flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4 text-sm bg-slate-50/80 p-4 rounded-xl border border-slate-200/70",
                children: [
                  e.jsxs("div", {
                    className: "space-y-1 font-medium text-slate-800",
                    children: [
                      e.jsx("p", { children: headerData.province }),
                      e.jsx("p", { children: headerData.district }),
                      e.jsx("p", { className: "font-bold text-blue-950 text-base", children: headerData.school })
                    ]
                  }),
                  e.jsxs("div", {
                    className: "text-left sm:text-right space-y-1.5 text-slate-700",
                    children: [
                      e.jsx("p", { className: "font-semibold text-slate-800", children: headerData.academicYear }),
                      e.jsx("p", {
                        className: "inline-flex items-center gap-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-950 font-bold px-3.5 py-1.5 rounded-xl border border-blue-200",
                        children: "កម្រិតថ្នាក់៖ ថ្នាក់ទី " + KHMER_NUMBERS[currentGrade]
                      })
                    ]
                  })
                ]
              }),
              // Exam Title
              e.jsx("div", {
                className: "text-center my-6",
                children: e.jsx("h3", {
                  className: "font-moul text-base sm:text-xl text-blue-950 inline-block pb-2 border-b-2 border-amber-500",
                  children: headerData.examTitle
                })
              }),
              // Schedule Table or Empty State
              items.length > 0
                ? e.jsx("div", {
                    className: "overflow-x-auto rounded-xl border border-slate-300 shadow-2xs",
                    children: e.jsxs("table", {
                      className: "w-full text-left border-collapse",
                      children: [
                        e.jsx("thead", {
                          children: e.jsxs("tr", {
                            className: "bg-gradient-to-r from-slate-100 via-blue-50/70 to-slate-100 text-slate-900 text-xs sm:text-sm border-b-2 border-slate-300",
                            children: [
                              e.jsx("th", { className: "py-3 px-4 font-bold border-r border-slate-300 w-1/4", children: "កាលបរិច្ឆេទ / ថ្ងៃ" }),
                              e.jsx("th", { className: "py-3 px-4 font-bold border-r border-slate-300 w-1/5", children: "ពេលវេលា" }),
                              e.jsx("th", { className: "py-3 px-4 font-bold border-r border-slate-300", children: "មុខវិជ្ជាប្រឡង" }),
                              e.jsx("th", { className: "py-3 px-4 font-bold border-r border-slate-300 text-center w-28", children: "រយៈពេល" }),
                              e.jsx("th", { className: "py-3 px-4 font-bold border-r border-slate-300 text-center w-24", children: "ពិន្ទុពេញ" }),
                              e.jsx("th", { className: "py-3 px-4 font-bold text-center w-24", children: "សកម្មភាព" })
                            ]
                          })
                        }),
                        e.jsx("tbody", {
                          className: "divide-y divide-slate-200 text-xs sm:text-sm",
                          children: groupedRows.map(function (row) {
                            var it = row.item;
                            return e.jsxs("tr", {
                              className: "hover:bg-blue-50/40 transition-colors",
                              children: [
                                row.isDateStart && e.jsx("td", {
                                  rowSpan: row.dateRowspan,
                                  className: "py-3 px-4 font-bold text-blue-950 bg-slate-50/80 border-r border-slate-300 align-middle",
                                  children: e.jsxs("div", {
                                    className: "flex items-start gap-2",
                                    children: [
                                      e.jsx("span", { className: "w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" }),
                                      e.jsx("span", { children: it.date })
                                    ]
                                  })
                                }),
                                e.jsx("td", { className: "py-3 px-4 border-r border-slate-300 text-slate-700 font-medium whitespace-nowrap", children: it.time }),
                                e.jsx("td", {
                                  className: "py-3 px-4 border-r border-slate-300 font-semibold text-slate-900",
                                  children: e.jsx("span", {
                                    className: "inline-block px-3 py-1 rounded-lg border text-xs sm:text-sm font-semibold " + getSubjectBadgeClass(it.subject),
                                    children: it.subject
                                  })
                                }),
                                e.jsx("td", { className: "py-3 px-4 border-r border-slate-300 text-center text-slate-700 font-medium", children: it.duration }),
                                e.jsx("td", { className: "py-3 px-4 border-r border-slate-300 text-center font-bold text-blue-950", children: toKhmerDigits(it.score) }),
                                e.jsx("td", {
                                  className: "py-3 px-4 text-center",
                                  children: e.jsxs("div", {
                                    className: "flex items-center justify-center gap-1.5",
                                    children: [
                                      e.jsx("button", {
                                        type: "button",
                                        onClick: function () { openEditModal(it); },
                                        className: "p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition cursor-pointer",
                                        title: "កែប្រែ",
                                        children: e.jsx(Wa, { className: "w-4 h-4" })
                                      }),
                                      e.jsx("button", {
                                        type: "button",
                                        onClick: function () { setDelId(it.id); },
                                        className: "p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg transition cursor-pointer",
                                        title: "លុប",
                                        children: e.jsx(ta, { className: "w-4 h-4" })
                                      })
                                    ]
                                  })
                                })
                              ]
                            }, it.id);
                          })
                        })
                      ]
                    })
                  })
                : e.jsxs("div", {
                    className: "text-center py-12 text-slate-500 bg-slate-50/70 rounded-xl border border-dashed border-slate-300 mt-3",
                    children: [
                      e.jsx("p", { className: "text-sm font-medium", children: "មិនទាន់មានកាលវិភាគប្រឡងសម្រាប់ថ្នាក់នេះនៅឡើយទេ" }),
                      e.jsxs("button", {
                        type: "button",
                        onClick: function () { openAddModal(false); },
                        className: "mt-3 inline-flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-blue-700 transition cursor-pointer",
                        children: [
                          e.jsx(ca, { className: "w-4 h-4" }),
                          e.jsx("span", { children: "បន្ថែមមុខវិជ្ជាឥឡូវនេះ" })
                        ]
                      })
                    ]
                  }),
              // Summary & Notes
              e.jsx("div", {
                className: "mt-6 bg-gradient-to-r from-amber-50/90 to-orange-50/50 border border-amber-200/80 rounded-xl p-4",
                children: e.jsxs("div", {
                  className: "space-y-2",
                  children: [
                    e.jsxs("div", {
                      className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-amber-200/60",
                      children: [
                        e.jsx("p", { className: "font-bold text-sm text-slate-900", children: "សម្គាល់៖" }),
                        e.jsx("p", {
                          className: "font-bold text-blue-950 bg-white/90 px-3 py-1 rounded-lg border border-amber-200 text-xs sm:text-sm",
                          children: "សរុបមុខវិជ្ជា៖ " + toKhmerDigits(items.length) + " មុខវិជ្ជា | ពិន្ទុសរុប៖ " + toKhmerDigits(totalScore) + " ពិន្ទុ"
                        })
                      ]
                    }),
                    e.jsxs("ul", {
                      className: "list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-700",
                      children: [
                        e.jsx("li", { children: "សិស្សានុសិស្សត្រូវមកដល់បន្ទប់ប្រឡងឱ្យបានមុន ១៥ នាទី។" }),
                        e.jsx("li", { children: "ត្រូវភ្ជាប់មកជាមួយនូវសម្ភារៈសិក្សាឱ្យបានគ្រប់គ្រាន់ (ប៊ិច ខ្មៅដៃ បន្ទាត់ ជ័រលុប...)។" })
                      ]
                    })
                  ]
                })
              }),
              // Signatures
              e.jsxs("div", {
                className: "grid grid-cols-2 gap-8 mt-10 pt-2 text-center text-xs sm:text-sm",
                children: [
                  e.jsxs("div", {
                    className: "space-y-12",
                    children: [
                      e.jsxs("div", {
                        children: [
                          e.jsx("p", { className: "text-slate-700", children: "បានឃើញ និងឯកភាព" }),
                          e.jsx("p", { className: "font-bold text-slate-900 mt-1", children: "នាយក/នាយិកា សាលា" })
                        ]
                      }),
                      e.jsx("p", { className: "text-slate-400 text-xs", children: "(ហត្ថលេខា និងត្រា)" }),
                      e.jsx("p", { className: "font-bold text-slate-900 text-xs sm:text-sm pt-2", children: getSyncFromTeacher(teacher).principalName })
                    ]
                  }),
                  e.jsxs("div", {
                    className: "space-y-10",
                    children: [
                      e.jsxs("div", {
                        children: [
                          e.jsx("p", { className: "text-slate-700", children: headerData.dateLocation }),
                          e.jsx("p", { className: "font-bold text-slate-900 mt-1", children: "គ្រូបន្ទុកថ្នាក់" })
                        ]
                      }),
                      e.jsx("p", { className: "text-slate-400 text-xs", children: "(ហត្ថលេខា)" }),
                      e.jsx("p", { className: "font-bold text-slate-900 text-xs sm:text-sm pt-2", children: getSyncFromTeacher(teacher).teacherName })
                    ]
                  })
                ]
              })
            ]
          }),

          // VIEW 2: Seating Plan — EXACTLY matching the app's native MCe Seating Plan
          currentView === "seating" && e.jsx("div", {
            className: "space-y-4",
            children: e.jsx(MCe, {
              teacher: teacher,
              students: students,
              onShowToast: onShowToast,
              viewMode: "seating"
            })
          }),

          // VIEW 3: Official Printable Parent & Student Exam Notice
          currentView === "notice" && e.jsxs("div", {
            className: "bg-white p-6 sm:p-10 rounded-3xl shadow-sm border border-slate-200 relative overflow-hidden",
            children: [
              e.jsx("div", { className: "absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-900 via-blue-600 to-amber-500" }),
              // Ministry Header
              e.jsxs("div", {
                className: "text-center space-y-1 mb-6",
                children: [
                  e.jsx("h2", { className: "font-moul text-base sm:text-lg text-slate-900", children: "ព្រះរាជាណាចក្រកម្ពុជា" }),
                  e.jsx("p", { className: "font-moul text-sm sm:text-base text-slate-800", children: "ជាតិ សាសនា ព្រះមហាក្សត្រ" }),
                  e.jsxs("div", {
                    className: "flex items-center justify-center gap-2 py-1",
                    children: [
                      e.jsx("span", { className: "h-[1px] w-12 bg-amber-400/70" }),
                      e.jsx("span", { className: "text-amber-600 text-sm tracking-widest", children: "❖ ❖ ❖" }),
                      e.jsx("span", { className: "h-[1px] w-12 bg-amber-400/70" })
                    ]
                  })
                ]
              }),
              // School Sub-header
              e.jsxs("div", {
                className: "flex flex-col sm:flex-row justify-between items-start gap-4 text-sm mb-6",
                children: [
                  e.jsxs("div", {
                    className: "space-y-1 font-medium text-slate-800",
                    children: [
                      e.jsx("p", { children: headerData.province }),
                      e.jsx("p", { children: headerData.district }),
                      e.jsx("p", { className: "font-bold text-blue-950 text-base", children: headerData.school })
                    ]
                  }),
                  e.jsxs("div", {
                    className: "text-left sm:text-right space-y-1 text-slate-700",
                    children: [
                      e.jsx("p", { className: "font-semibold text-slate-800", children: headerData.academicYear }),
                      e.jsx("p", {
                        className: "inline-block bg-blue-50 text-blue-950 font-bold px-3 py-1 rounded-xl border border-blue-200",
                        children: "សម្រាប់សិស្ស៖ ថ្នាក់ទី " + KHMER_NUMBERS[currentGrade]
                      })
                    ]
                  })
                ]
              }),
              // Notice Title
              e.jsxs("div", {
                className: "text-center my-6 space-y-2",
                children: [
                  e.jsx("h3", {
                    className: "font-moul text-lg sm:text-2xl text-blue-950 inline-block pb-2 border-b-2 border-amber-500",
                    children: "សេចក្តីជូនដំណឹង"
                  }),
                  e.jsx("p", { className: "font-bold text-sm sm:text-base text-slate-900 pt-1", children: noticeData.subject })
                ]
              }),
              // Body
              e.jsxs("div", {
                className: "space-y-4 text-sm sm:text-base text-slate-800 leading-relaxed text-justify",
                children: [
                  e.jsxs("p", {
                    className: "indent-8",
                    children: [
                      e.jsx("span", { className: "font-bold text-blue-950", children: "គណៈគ្រប់គ្រងសាលា និងគ្រូបន្ទុកថ្នាក់ " }),
                      "សូមជម្រាបជូនដំណឹងដល់ ",
                      e.jsx("span", { className: "font-bold", children: "លោក លោកស្រី ជាមាតាបិតា ឬអ្នកអាណាព្យាបាលសិស្ស និងសិស្សានុសិស្សទាំងអស់ " }),
                      "ឱ្យបានជ្រាបថា សាលានឹងរៀបចំការប្រឡងដើម្បីវាស់ស្ទង់សមត្ថភាពសិក្សារបស់សិស្សានុសិស្សតាមកាលបរិច្ឆេទដូចខាងក្រោម៖"
                    ]
                  }),
                  e.jsxs("div", {
                    className: "bg-blue-50/70 border border-blue-200 rounded-2xl p-4 sm:p-5 space-y-2.5 text-sm",
                    children: [
                      e.jsxs("div", {
                        className: "flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-2.5",
                        children: [
                          e.jsx("span", { className: "font-bold text-blue-950 min-w-[140px]", children: "១. កាលបរិច្ឆេទប្រឡង៖" }),
                          e.jsx("span", { className: "font-semibold text-slate-900", children: noticeData.examDates })
                        ]
                      }),
                      e.jsxs("div", {
                        className: "flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-2.5",
                        children: [
                          e.jsx("span", { className: "font-bold text-blue-950 min-w-[140px]", children: "២. ទីកន្លែងប្រឡង៖" }),
                          e.jsx("span", { className: "text-slate-900", children: noticeData.location })
                        ]
                      }),
                      e.jsxs("div", {
                        className: "flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-2.5",
                        children: [
                          e.jsx("span", { className: "font-bold text-blue-950 min-w-[140px]", children: "៣. សម្ភារៈត្រូវភ្ជាប់៖" }),
                          e.jsx("span", { className: "text-slate-900", children: noticeData.materials })
                        ]
                      })
                    ]
                  }),
                  e.jsx("p", { className: "indent-8", children: noticeData.extraNote }),
                  e.jsx("p", { className: "indent-8 font-medium", children: "សេចក្តីដូចបានជម្រាបជូនខាងលើ សូមមាតាបិតា អ្នកអាណាព្យាបាល និងសិស្សានុសិស្សទាំងអស់ ជ្រាបជាព័ត៌មាន។" })
                ]
              }),
              // Dual Calendar + Signatures
              e.jsxs("div", {
                className: "grid grid-cols-1 sm:grid-cols-2 gap-8 mt-10 pt-2 text-center text-xs sm:text-sm",
                children: [
                  e.jsxs("div", {
                    className: "space-y-12 order-2 sm:order-1",
                    children: [
                      e.jsxs("div", {
                        children: [
                          e.jsx("p", { className: "text-slate-700", children: "បានឃើញ និងឯកភាព" }),
                          e.jsx("p", { className: "font-bold text-slate-900 mt-1", children: "នាយក/នាយិកា សាលា" })
                        ]
                      }),
                      e.jsx("p", { className: "text-slate-400 text-xs", children: "(ហត្ថលេខា និងត្រា)" }),
                      e.jsx("p", { className: "font-bold text-slate-900 text-xs sm:text-sm pt-2", children: getSyncFromTeacher(teacher).principalName })
                    ]
                  }),
                  e.jsxs("div", {
                    className: "space-y-10 order-1 sm:order-2",
                    children: [
                      e.jsxs("div", {
                        className: "space-y-1",
                        children: [
                          e.jsx("p", { className: "text-slate-800 font-medium", children: noticeData.lunarDate }),
                          e.jsx("p", { className: "text-slate-700", children: noticeData.solarDate }),
                          e.jsx("p", { className: "font-bold text-slate-900 pt-1", children: "គ្រូបន្ទុកថ្នាក់" })
                        ]
                      }),
                      e.jsx("p", { className: "text-slate-400 text-xs", children: "(ហត្ថលេខា)" }),
                      e.jsx("p", { className: "font-bold text-slate-900 text-xs sm:text-sm pt-2", children: getSyncFromTeacher(teacher).teacherName })
                    ]
                  })
                ]
              })
            ]
          }),

          // MODAL 1: Add / Edit Exam Subject
          examModalOpen && e.jsx("div", {
            className: "fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print",
            children: e.jsxs("div", {
              className: "bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4",
              children: [
                e.jsxs("div", {
                  className: "flex items-center justify-between border-b border-slate-100 pb-3",
                  children: [
                    e.jsx("h3", { className: "font-bold text-base text-slate-900", children: examForm.modalTitle }),
                    e.jsx("button", {
                      type: "button",
                      onClick: function () { setExamModalOpen(false); },
                      className: "text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer",
                      children: e.jsx(Mr, { className: "w-5 h-5" })
                    })
                  ]
                }),
                e.jsxs("form", {
                  onSubmit: handleSaveExam,
                  className: "space-y-3.5",
                  children: [
                    e.jsxs("div", {
                      children: [
                        e.jsxs("div", {
                          className: "flex items-center justify-between mb-1",
                          children: [
                            e.jsx("label", { className: "block text-xs font-bold text-slate-700", children: "កាលបរិច្ឆេទ / ថ្ងៃប្រឡង" }),
                            e.jsxs("label", {
                              className: "text-xs text-blue-600 hover:text-blue-800 font-semibold cursor-pointer flex items-center gap-1",
                              children: [
                                e.jsx("span", { children: "📅 រើសពីប្រតិទិន" }),
                                e.jsx("input", {
                                  type: "date",
                                  onChange: function (ev) {
                                    var formatted = formatToKhmerDate(ev.target.value);
                                    if (formatted) setExamForm(function (p) { return Object.assign({}, p, { date: formatted }); });
                                  },
                                  className: "sr-only"
                                })
                              ]
                            })
                          ]
                        }),
                        e.jsx("input", {
                          type: "text",
                          required: true,
                          value: examForm.date,
                          onChange: function (ev) { setExamForm(Object.assign({}, examForm, { date: ev.target.value })); },
                          placeholder: "ឧ. ថ្ងៃចន្ទ ទី១៥ ខែមិថុនា ឆ្នាំ២០២៦",
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        }),
                        uniqueDates.length > 0 && e.jsxs("div", {
                          className: "mt-2",
                          children: [
                            e.jsx("p", { className: "text-[11px] text-slate-500 mb-1", children: "ថ្ងៃដែលមានស្រាប់៖" }),
                            e.jsx("div", {
                              className: "flex flex-wrap gap-1.5",
                              children: uniqueDates.map(function (dt) {
                                return e.jsx("button", {
                                  type: "button",
                                  onClick: function () { setExamForm(Object.assign({}, examForm, { date: dt })); },
                                  className: "text-xs bg-slate-100 hover:bg-blue-100 hover:text-blue-800 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 transition cursor-pointer",
                                  children: dt
                                }, dt);
                              })
                            })
                          ]
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      className: "grid grid-cols-2 gap-3",
                      children: [
                        e.jsxs("div", {
                          children: [
                            e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "ពេលវេលា" }),
                            e.jsx("input", {
                              type: "text",
                              required: true,
                              value: examForm.time,
                              onChange: function (ev) { setExamForm(Object.assign({}, examForm, { time: ev.target.value })); },
                              placeholder: "ឧ. ០៧:៣០ - ០៨:៣០",
                              className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                            })
                          ]
                        }),
                        e.jsxs("div", {
                          children: [
                            e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "រយៈពេល" }),
                            e.jsx("input", {
                              type: "text",
                              required: true,
                              value: examForm.duration,
                              onChange: function (ev) { setExamForm(Object.assign({}, examForm, { duration: ev.target.value })); },
                              placeholder: "ឧ. ៦០ នាទី",
                              className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                            })
                          ]
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "មុខវិជ្ជាប្រឡង" }),
                        e.jsxs("select", {
                          value: examForm.subjectSelect,
                          onChange: function (ev) { setExamForm(Object.assign({}, examForm, { subjectSelect: ev.target.value })); },
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white",
                          children: [
                            SUBJECT_GROUPS.map(function (grp) {
                              return e.jsx("optgroup", {
                                label: grp.label,
                                children: grp.items.map(function (it) {
                                  return e.jsx("option", { value: it, children: it }, it);
                                })
                              }, grp.label);
                            }),
                            e.jsx("option", { value: "custom", children: "+ បញ្ចូលឈ្មោះមុខវិជ្ជាផ្សេងទៀត..." })
                          ]
                        }),
                        examForm.subjectSelect === "custom" && e.jsx("input", {
                          type: "text",
                          required: true,
                          value: examForm.subjectCustom,
                          onChange: function (ev) { setExamForm(Object.assign({}, examForm, { subjectCustom: ev.target.value })); },
                          placeholder: "វាយបញ្ចូលឈ្មោះមុខវិជ្ជា...",
                          className: "mt-2 w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "ពិន្ទុពេញ" }),
                        e.jsx("input", {
                          type: "number",
                          required: true,
                          min: 1,
                          max: 100,
                          value: examForm.score,
                          onChange: function (ev) { setExamForm(Object.assign({}, examForm, { score: ev.target.value })); },
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      className: "pt-3 flex items-center justify-end gap-2 border-t border-slate-100",
                      children: [
                        e.jsx("button", {
                          type: "button",
                          onClick: function () { setExamModalOpen(false); },
                          className: "px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs sm:text-sm font-medium cursor-pointer",
                          children: "បោះបង់"
                        }),
                        e.jsx("button", {
                          type: "submit",
                          className: "px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer",
                          children: "រក្សាទុក"
                        })
                      ]
                    })
                  ]
                })
              ]
            })
          }),

          // MODAL 2: Edit School & Header Settings
          hdrModalOpen && e.jsx("div", {
            className: "fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print",
            children: e.jsxs("div", {
              className: "bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4",
              children: [
                e.jsxs("div", {
                  className: "flex items-center justify-between border-b border-slate-100 pb-3",
                  children: [
                    e.jsx("h3", { className: "font-bold text-base text-slate-900", children: "កែប្រែព័ត៌មានសាលា និងក្បាលទំព័រ" }),
                    e.jsx("button", {
                      type: "button",
                      onClick: function () { setHdrModalOpen(false); },
                      className: "text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer",
                      children: e.jsx(Mr, { className: "w-5 h-5" })
                    })
                  ]
                }),
                e.jsxs("form", {
                  onSubmit: handleSaveHeader,
                  className: "space-y-3",
                  children: [
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "មន្ទីរអប់រំ យុវជន និងកីឡា" }),
                        e.jsx("input", {
                          type: "text",
                          required: true,
                          value: hdrForm.province,
                          onChange: function (ev) { setHdrForm(Object.assign({}, hdrForm, { province: ev.target.value })); },
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "ការិយាល័យអប់រំ យុវជន និងកីឡា" }),
                        e.jsx("input", {
                          type: "text",
                          required: true,
                          value: hdrForm.district,
                          onChange: function (ev) { setHdrForm(Object.assign({}, hdrForm, { district: ev.target.value })); },
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "ឈ្មោះសាលាបឋមសិក្សា" }),
                        e.jsx("input", {
                          type: "text",
                          required: true,
                          value: hdrForm.school,
                          onChange: function (ev) { setHdrForm(Object.assign({}, hdrForm, { school: ev.target.value })); },
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      className: "grid grid-cols-2 gap-3",
                      children: [
                        e.jsxs("div", {
                          children: [
                            e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "ឆ្នាំសិក្សា" }),
                            e.jsx("input", {
                              type: "text",
                              required: true,
                              value: hdrForm.academicYear,
                              onChange: function (ev) { setHdrForm(Object.assign({}, hdrForm, { academicYear: ev.target.value })); },
                              className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                            })
                          ]
                        }),
                        e.jsxs("div", {
                          children: [
                            e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "ទីកន្លែង និងកាលបរិច្ឆេទ" }),
                            e.jsx("input", {
                              type: "text",
                              required: true,
                              value: hdrForm.dateLocation,
                              onChange: function (ev) { setHdrForm(Object.assign({}, hdrForm, { dateLocation: ev.target.value })); },
                              className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                            })
                          ]
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "ចំណងជើងការប្រឡង" }),
                        e.jsx("input", {
                          type: "text",
                          required: true,
                          value: hdrForm.examTitle,
                          onChange: function (ev) { setHdrForm(Object.assign({}, hdrForm, { examTitle: ev.target.value })); },
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      className: "pt-3 flex items-center justify-end gap-2 border-t border-slate-100",
                      children: [
                        e.jsx("button", {
                          type: "button",
                          onClick: function () { setHdrModalOpen(false); },
                          className: "px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs sm:text-sm font-medium cursor-pointer",
                          children: "បោះបង់"
                        }),
                        e.jsx("button", {
                          type: "submit",
                          className: "px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer",
                          children: "រក្សាទុក"
                        })
                      ]
                    })
                  ]
                })
              ]
            })
          }),

          // MODAL 3: Delete Confirmation
          delId !== null && e.jsx("div", {
            className: "fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print",
            children: e.jsxs("div", {
              className: "bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 text-center space-y-4",
              children: [
                e.jsx("div", {
                  className: "w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto font-bold text-lg",
                  children: "⚠️"
                }),
                e.jsxs("div", {
                  children: [
                    e.jsx("h3", { className: "font-bold text-base text-slate-900", children: "បញ្ជាក់ការលុប" }),
                    e.jsx("p", { className: "text-xs sm:text-sm text-slate-600 mt-1", children: "តើអ្នកពិតជាចង់លុបមុខវិជ្ជានេះចេញពីកាលវិភាគមែនទេ?" })
                  ]
                }),
                e.jsxs("div", {
                  className: "flex items-center justify-center gap-3 pt-2",
                  children: [
                    e.jsx("button", {
                      type: "button",
                      onClick: function () { setDelId(null); },
                      className: "px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-medium cursor-pointer",
                      children: "បោះបង់"
                    }),
                    e.jsx("button", {
                      type: "button",
                      onClick: handleConfirmDelete,
                      className: "px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold cursor-pointer",
                      children: "លុបចេញ"
                    })
                  ]
                })
              ]
            })
          }),

          // MODAL 4: Edit Notice & Dual Calendar
          noticeModalOpen && e.jsx("div", {
            className: "fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print overflow-y-auto",
            children: e.jsxs("div", {
              className: "bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 space-y-4 my-8",
              children: [
                e.jsxs("div", {
                  className: "flex items-center justify-between border-b border-slate-100 pb-3",
                  children: [
                    e.jsx("h3", { className: "font-bold text-base text-slate-900", children: "កែប្រែសេចក្តីជូនដំណឹង និងប្រតិទិន" }),
                    e.jsx("button", {
                      type: "button",
                      onClick: function () { setNoticeModalOpen(false); },
                      className: "text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer",
                      children: e.jsx(Mr, { className: "w-5 h-5" })
                    })
                  ]
                }),
                e.jsxs("form", {
                  onSubmit: handleSaveNotice,
                  className: "space-y-3.5",
                  children: [
                    e.jsxs("div", {
                      className: "bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 space-y-2.5",
                      children: [
                        e.jsxs("div", {
                          className: "flex flex-wrap items-center justify-between gap-2",
                          children: [
                            e.jsx("span", { className: "text-xs font-bold text-amber-900", children: "📅 ជ្រើសរើសថ្ងៃចេញលិខិត (បម្លែងចន្ទគតិ និងសូរិយគតិស្វ័យប្រវត្តិ)៖" }),
                            e.jsx("input", {
                              type: "date",
                              onChange: function (ev) { handleNoticeDatePick(ev.target.value); },
                              className: "px-2.5 py-1 rounded-lg border border-amber-300 bg-white text-xs font-semibold text-slate-800"
                            })
                          ]
                        }),
                        e.jsxs("div", {
                          className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
                          children: [
                            e.jsxs("div", {
                              children: [
                                e.jsx("label", { className: "block text-[11px] font-semibold text-slate-600 mb-0.5", children: "កាលបរិច្ឆេទចន្ទគតិ (ព.ស.)" }),
                                e.jsx("input", {
                                  type: "text",
                                  required: true,
                                  value: noticeForm.lunarDate,
                                  onChange: function (ev) { setNoticeForm(Object.assign({}, noticeForm, { lunarDate: ev.target.value })); },
                                  className: "w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                                })
                              ]
                            }),
                            e.jsxs("div", {
                              children: [
                                e.jsx("label", { className: "block text-[11px] font-semibold text-slate-600 mb-0.5", children: "កាលបរិច្ឆេទសូរិយគតិ (គ.ស.)" }),
                                e.jsx("input", {
                                  type: "text",
                                  required: true,
                                  value: noticeForm.solarDate,
                                  onChange: function (ev) { setNoticeForm(Object.assign({}, noticeForm, { solarDate: ev.target.value })); },
                                  className: "w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                                })
                              ]
                            })
                          ]
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "កម្មវត្ថុនៃសេចក្តីជូនដំណឹង" }),
                        e.jsx("input", {
                          type: "text",
                          required: true,
                          value: noticeForm.subject,
                          onChange: function (ev) { setNoticeForm(Object.assign({}, noticeForm, { subject: ev.target.value })); },
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "១. កាលបរិច្ឆេទ និងម៉ោងប្រឡង" }),
                        e.jsx("input", {
                          type: "text",
                          required: true,
                          value: noticeForm.examDates,
                          onChange: function (ev) { setNoticeForm(Object.assign({}, noticeForm, { examDates: ev.target.value })); },
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
                      children: [
                        e.jsxs("div", {
                          children: [
                            e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "២. ទីកន្លែងប្រឡង" }),
                            e.jsx("input", {
                              type: "text",
                              required: true,
                              value: noticeForm.location,
                              onChange: function (ev) { setNoticeForm(Object.assign({}, noticeForm, { location: ev.target.value })); },
                              className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                            })
                          ]
                        }),
                        e.jsxs("div", {
                          children: [
                            e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "៣. សម្ភារៈសិក្សាត្រូវភ្ជាប់" }),
                            e.jsx("input", {
                              type: "text",
                              required: true,
                              value: noticeForm.materials,
                              onChange: function (ev) { setNoticeForm(Object.assign({}, noticeForm, { materials: ev.target.value })); },
                              className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                            })
                          ]
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block text-xs font-bold text-slate-700 mb-1", children: "សេចក្តីណែនាំបន្ថែមដល់អាណាព្យាបាល" }),
                        e.jsx("textarea", {
                          rows: 3,
                          value: noticeForm.extraNote,
                          onChange: function (ev) { setNoticeForm(Object.assign({}, noticeForm, { extraNote: ev.target.value })); },
                          className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      className: "pt-3 flex items-center justify-end gap-2 border-t border-slate-100",
                      children: [
                        e.jsx("button", {
                          type: "button",
                          onClick: function () { setNoticeModalOpen(false); },
                          className: "px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs sm:text-sm font-medium cursor-pointer",
                          children: "បោះបង់"
                        }),
                        e.jsx("button", {
                          type: "submit",
                          className: "px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer",
                          children: "រក្សាទុកសេចក្តីជូនដំណឹង"
                        })
                      ]
                    })
                  ]
                })
              ]
            })
          }),
          pdfModalOpen && e.jsx("div", {
            className: "fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 no-print overflow-y-auto",
            children: e.jsxs("div", {
              className: "bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4 my-8",
              children: [
                e.jsxs("div", {
                  className: "flex items-center justify-between pb-3 border-b border-slate-100",
                  children: [
                    e.jsx("h3", { className: "text-base font-bold text-slate-900", children: "⚙️ កំណត់ទម្រង់ និងទាញយក PDF" }),
                    e.jsx("button", {
                      type: "button",
                      onClick: function () { setPdfModalOpen(false); },
                      className: "text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer",
                      children: e.jsx(Mr, { className: "w-5 h-5" })
                    })
                  ]
                }),
                e.jsxs("div", {
                  className: "space-y-3.5 text-xs",
                  children: [
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block font-bold text-slate-700 mb-1", children: "ទំហំក្រដាស (Paper Size)" }),
                        e.jsxs("select", {
                          value: pdfPaperSize,
                          onChange: function (ev) { setPdfPaperSize(ev.target.value); },
                          className: "w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800",
                          children: [
                            e.jsx("option", { value: "A4", children: "A4 (ស្តង់ដារ MoEYS)" }),
                            e.jsx("option", { value: "A5", children: "A5 (តូច)" }),
                            e.jsx("option", { value: "A3", children: "A3 (ធំ)" })
                          ]
                        })
                      ]
                    }),
                    e.jsxs("div", {
                      children: [
                        e.jsx("label", { className: "block font-bold text-slate-700 mb-1", children: "ទម្រង់ក្រដាស (Orientation)" }),
                        e.jsxs("select", {
                          value: pdfOrientation,
                          onChange: function (ev) { setPdfOrientation(ev.target.value); },
                          className: "w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800",
                          children: [
                            e.jsx("option", { value: "portrait", children: "បញ្ឈរ (Portrait)" }),
                            e.jsx("option", { value: "landscape", children: "ផ្ដេក (Landscape)" })
                          ]
                        })
                      ]
                    }),
                    e.jsx("div", {
                      className: "p-3 bg-sky-50 border border-sky-200 rounded-xl text-sky-950 text-[11px] leading-relaxed",
                      children: "💡 ប្រព័ន្ធនឹងរៀបចំទម្រង់ក្រដាស A4/A5 ស្វ័យប្រវត្តិតាមស្ដង់ដារក្រសួងអប់រំ យុវជន និងកីឡា ព្រមទាំងរក្សាគុណភាពច្បាស់ក្រឡែត។"
                    })
                  ]
                }),
                e.jsxs("div", {
                  className: "pt-3 flex items-center justify-end gap-2 border-t border-slate-100",
                  children: [
                    e.jsx("button", {
                      type: "button",
                      onClick: function () { setPdfModalOpen(false); },
                      className: "px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs sm:text-sm font-medium cursor-pointer",
                      children: "បោះបង់"
                    }),
                    e.jsx("button", {
                      type: "button",
                      onClick: handleExecutePdfDownload,
                      disabled: pdfGenerating,
                      className: "px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5",
                      children: pdfGenerating ? "កំពុងបង្កើត PDF..." : "📥 ទាញយក PDF ឥឡូវនេះ"
                    })
                  ]
                })
              ]
            })
          })
        ]
      });
    };

    return _cachedComponent;
  }

  global.__khmExamOrganizer = {
    createComponent: createComponent
  };
})(window);
