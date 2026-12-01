(function () {
  if (typeof window === "undefined") return;

  const KH_MONTHS = [
    "មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា",
    "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"
  ];
  const KH_DIGITS = {
    "០": "0", "១": "1", "២": "2", "៣": "3", "៤": "4",
    "៥": "5", "៦": "6", "៧": "7", "៨": "8", "៩": "9"
  };

  function toEnDigits(str) {
    return String(str || "").replace(/[០-៩]/g, (d) => KH_DIGITS[d] || d);
  }

  function cleanKh(str) {
    return String(str || "")
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripSpacesKh(str) {
    return cleanKh(str).replace(/\s+/g, "").toLowerCase();
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function daysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  }

  function isSunday(year, month, day) {
    return new Date(year, month - 1, day).getDay() === 0;
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function detectMonthYearFromText(text) {
    const normalized = toEnDigits(cleanKh(text));
    let month = null;
    let year = null;

    for (let i = 0; i < KH_MONTHS.length; i++) {
      if (normalized.includes(KH_MONTHS[i])) {
        month = i + 1;
        break;
      }
    }
    const yearMatch = normalized.match(/\b(20[2-3][0-9])\b/);
    if (yearMatch) {
      year = parseInt(yearMatch[1], 10);
    }
    return { month, year };
  }

  function classifyAttendanceCell(raw) {
    const val = cleanKh(raw).toUpperCase();
    if (!val || val === "-" || val === "0") return "blank";
    if (
      val === "អ" ||
      val === "អវ" ||
      val === "អវត្ត" ||
      val === "អវត្តមាន" ||
      val === "A" ||
      val === "ABS" ||
      val === "ABSENT" ||
      val === "X"
    ) {
      return "absent";
    }
    if (
      val === "ច" ||
      val === "ច្ប" ||
      val === "ច្បាប់" ||
      val === "សុំច្បាប់" ||
      val === "P" ||
      val === "PERM" ||
      val === "PERMISSION" ||
      val === "EXCUSED" ||
      val === "E"
    ) {
      return "permission";
    }
    if (
      val === "✓" ||
      val === "✔" ||
      val === "•" ||
      val === "វ" ||
      val === "1" ||
      val === "PRESENT" ||
      val === "OK"
    ) {
      return "present";
    }
    return "blank";
  }

  function normalizeGender(raw) {
    const g = cleanKh(raw).toLowerCase();
    if (g.includes("ស្រី") || g === "f" || g === "female") return "ស្រី";
    if (g.includes("ប្រុស") || g === "m" || g === "male") return "ប្រុស";
    return g || "ប្រុស";
  }

  function parseMatrixRows(rows, fallbackMonth, fallbackYear) {
    let detectedMonth = null;
    let detectedYear = null;
    let detectedGrade = "";
    let detectedSchool = "";

    // Scan top metadata lines
    const scanLimit = Math.min(rows.length, 20);
    for (let r = 0; r < scanLimit; r++) {
      const line = cleanKh((rows[r] || []).join(" "));
      if (!line) continue;
      const my = detectMonthYearFromText(line);
      if (my.month && !detectedMonth) detectedMonth = my.month;
      if (my.year && !detectedYear) detectedYear = my.year;
      if (!detectedGrade && /ថ្នាក់\s*[:៖]?\s*([^\s,]+)/.test(line)) {
        const gm = line.match(/ថ្នាក់\s*[:៖]?\s*([^\n\r]+)/);
        if (gm) detectedGrade = gm[1].split(/\s{2,}/)[0].trim();
      }
      if (!detectedSchool && line.includes("សាលាបឋមសិក្សា")) {
        detectedSchool = line;
      }
    }

    // Find table header row with name column & day columns
    let headerIdx = -1;
    let colRoll = -1;
    let colCode = -1;
    let colName = -1;
    let colGender = -1;
    let colNote = -1;
    const dayCols = []; // { colIdx, day }

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r] || [];
      let foundNameCol = -1;
      const foundDays = [];
      for (let c = 0; c < row.length; c++) {
        const cell = toEnDigits(cleanKh(row[c]));
        if (
          cell.includes("គោត្តនាម") ||
          cell.includes("នាមត្រកូល") ||
          cell.includes("ឈ្មោះសិស្ស") ||
          cell.includes("ឈ្មោះ") ||
          cell === "នាម"
        ) {
          foundNameCol = c;
        }
        const dayMatch = cell.match(/^(\d{1,2})(?:\/\d{1,2})?$/);
        if (dayMatch) {
          const d = parseInt(dayMatch[1], 10);
          if (d >= 1 && d <= 31) {
            foundDays.push({ colIdx: c, day: d });
          }
        }
      }
      if (foundNameCol !== -1) {
        headerIdx = r;
        colName = foundNameCol;
        row.forEach((rawCell, c) => {
          const cell = cleanKh(rawCell);
          if (cell === "ល.រ" || cell.includes("លេខរៀង") || cell.includes("លរ")) colRoll = c;
          else if (cell.includes("អត្តលេខ") || cell.toUpperCase() === "ID") colCode = c;
          else if (cell === "ភេទ" || cell === "ភ") colGender = c;
          else if (cell.includes("សេចក្ដី") || cell.includes("សេចក្តី") || cell.includes("ផ្សេង")) colNote = c;
        });
        foundDays.forEach((dc) => {
          if (!dayCols.some((x) => x.day === dc.day)) {
            dayCols.push(dc);
          }
        });
        break;
      }
    }

    // Fallback if day columns were on a separate header sub-row
    if (headerIdx !== -1 && dayCols.length < 3 && headerIdx + 1 < rows.length) {
      const nextRow = rows[headerIdx + 1] || [];
      nextRow.forEach((rawCell, c) => {
        const cell = toEnDigits(cleanKh(rawCell));
        const dayMatch = cell.match(/^(\d{1,2})(?:\/\d{1,2})?$/);
        if (dayMatch) {
          const d = parseInt(dayMatch[1], 10);
          if (d >= 1 && d <= 31 && !dayCols.some((x) => x.day === d)) {
            dayCols.push({ colIdx: c, day: d });
          }
        }
      });
    }

    // If still no day columns detected, fallback to 1..30 or 1..31 based on month
    if (dayCols.length === 0) {
      const targetDays = daysInMonth(detectedYear || fallbackYear || 2026, detectedMonth || fallbackMonth || 1);
      // Look for columns that might hold attendance data (e.g. from index 4 onwards)
      for (let c = colName + 1; c < colName + 1 + targetDays && c < 40; c++) {
        dayCols.push({ colIdx: c, day: (dayCols.length + 1) % 32 || 1 });
      }
      // Re-number 1..targetDays properly
      dayCols.forEach((dc, idx) => { dc.day = idx + 1; });
    }

    if (headerIdx === -1) {
      return {
        error: "រកមិនឃើញក្បាលតារាងបញ្ជីវត្តមានទេ (ត្រូវមានជួរឈរ 'គោត្តនាម និងនាម' និងថ្ងៃទី 1..30)។"
      };
    }

    const parsedStudents = [];
    for (let r = headerIdx + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const rawName = cleanKh(row[colName]);
      if (!rawName) continue;
      // Stop / skip footer rows
      if (
        rawName.includes("សរុប") ||
        rawName.includes("ចំនួនអវត្តមាន") ||
        rawName.includes("ថ្ងៃ") && rawName.includes("ពុទ្ធសករាជ") ||
        rawName.includes("នាយកសាលា") ||
        rawName.includes("គ្រូប្រចាំថ្នាក់") ||
        rawName === "គោត្តនាម និងនាម"
      ) {
        continue;
      }

      const rollRaw = colRoll !== -1 ? toEnDigits(cleanKh(row[colRoll])) : "";
      const rollNo = parseInt(rollRaw, 10) || parsedStudents.length + 1;
      const studentCode = colCode !== -1 ? cleanKh(row[colCode]) : "";
      const gender = colGender !== -1 ? normalizeGender(row[colGender]) : "ប្រុស";
      const note = colNote !== -1 ? cleanKh(row[colNote]) : "";

      const absentDays = [];
      const permissionDays = [];
      const presentDays = [];

      dayCols.forEach(({ colIdx, day }) => {
        const cls = classifyAttendanceCell(row[colIdx]);
        if (cls === "absent") absentDays.push(day);
        else if (cls === "permission") permissionDays.push(day);
        else if (cls === "present") presentDays.push(day);
      });

      parsedStudents.push({
        rollNo,
        studentCode,
        name: rawName,
        gender,
        absentDays,
        permissionDays,
        presentDays,
        totalAbsent: absentDays.length,
        totalPermission: permissionDays.length,
        note
      });
    }

    if (parsedStudents.length === 0) {
      return { error: "រកមិនឃើញទិន្នន័យសិស្សនៅក្នុងតារាងនេះទេ។" };
    }

    return {
      month: detectedMonth || fallbackMonth,
      year: detectedYear || fallbackYear,
      grade: detectedGrade,
      schoolName: detectedSchool,
      daysDetected: dayCols.length,
      students: parsedStudents
    };
  }

  function parseCsvOrTextLines(text) {
    const lines = String(text || "").split(/\r?\n/);
    return lines.map((line) => {
      if (line.includes("\t")) return line.split("\t");
      // CSV with basic quote handling
      const out = [];
      let cur = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cur += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === "," && !inQuotes) {
          out.push(cur);
          cur = "";
        } else {
          cur += ch;
        }
      }
      out.push(cur);
      return out;
    });
  }

  async function parseExcelOrCsvFile(file, fallbackMonth, fallbackYear) {
    const buf = await file.arrayBuffer();
    const u8 = new Uint8Array(buf);
    const isZip = u8.length >= 2 && u8[0] === 0x50 && u8[1] === 0x4b;
    const isOle = u8.length >= 4 && u8[0] === 0xd0 && u8[1] === 0xcf && u8[2] === 0x11 && u8[3] === 0xe0;

    if (!isZip && !isOle && (/\.(csv|tsv|txt)$/i.test(file.name) || (file.type && file.type.startsWith("text/")))) {
      const txt = new TextDecoder("utf-8").decode(u8);
      return parseMatrixRows(parseCsvOrTextLines(txt), fallbackMonth, fallbackYear);
    }

    const xlsx = window.__MoEYSXLSX;
    if (!xlsx || !xlsx.read || !xlsx.utils) {
      if (!isZip && !isOle) {
        const txt = new TextDecoder("utf-8").decode(u8);
        return parseMatrixRows(parseCsvOrTextLines(txt), fallbackMonth, fallbackYear);
      }
      throw new Error("មិនទាន់មាន SheetJS Reader នៅក្នុងប្រព័ន្ធទេ។ សូមផ្ទុកទំព័រឡើងវិញ (Refresh)!");
    }

    let wb;
    try {
      wb = xlsx.read(u8, { type: "array", cellDates: false });
    } catch (readErr) {
      if (!isZip && !isOle) {
        const txt = new TextDecoder("utf-8").decode(u8);
        const csvRes = parseMatrixRows(parseCsvOrTextLines(txt), fallbackMonth, fallbackYear);
        if (csvRes && !csvRes.error) return csvRes;
      }
      throw readErr;
    }
    if (!wb || !wb.SheetNames || wb.SheetNames.length === 0) {
      throw new Error("ឯកសារ Excel នេះទទេ ឬមិនអាចអាន Sheet បានទេ!");
    }

    let bestResult = null;
    for (const sName of wb.SheetNames) {
      const ws = wb.Sheets[sName];
      const rows = xlsx.utils.sheet_to_json(ws, { header: 1, defval: "" });
      const res = parseMatrixRows(rows, fallbackMonth, fallbackYear);
      if (!res.error) {
        bestResult = res;
        break;
      }
      if (!bestResult) bestResult = res;
    }
    return bestResult;
  }

  function matchStudents(parsedStudents, classStudents) {
    const byCode = new Map();
    const byNormName = new Map();
    const byNoSpaceName = new Map();

    (classStudents || []).forEach((s) => {
      if (s.civilId) byCode.set(cleanKh(s.civilId).toLowerCase(), s);
      if (s.name) {
        byNormName.set(cleanKh(s.name).toLowerCase(), s);
        byNoSpaceName.set(stripSpacesKh(s.name), s);
      }
    });

    return parsedStudents.map((ps) => {
      let matched = null;
      if (ps.studentCode) {
        matched = byCode.get(cleanKh(ps.studentCode).toLowerCase()) || null;
      }
      if (!matched && ps.name) {
        matched = byNormName.get(cleanKh(ps.name).toLowerCase()) || null;
      }
      if (!matched && ps.name) {
        matched = byNoSpaceName.get(stripSpacesKh(ps.name)) || null;
      }
      return { ...ps, matchedStudent: matched };
    });
  }

  function exportMoeysTemplateExcel(ctx) {
    const xlsx = window.__MoEYSXLSX;
    if (!xlsx || !xlsx.utils || !xlsx.writeFile) {
      if (ctx.onShowToast) ctx.onShowToast("មិនអាចបង្កើត Excel បានទេ សូមផ្ទុកទំព័រឡើងវិញ!");
      return;
    }

    const teacher = ctx.teacher || {};
    const students = ctx.students || [];
    const attendance = ctx.attendance || {};
    const month = Number(ctx.currentMonth) || new Date().getMonth() + 1;
    const year = Number(ctx.currentYear) || new Date().getFullYear();
    const totalDays = daysInMonth(year, month);
    const khMonth = KH_MONTHS[month - 1] || String(month);
    const femaleCount = students.filter((s) => s.gender === "ស្រី").length;

    const dayHeaders = [];
    for (let d = 1; d <= totalDays; d++) dayHeaders.push(d);

    const aoa = [
      ["ព្រះរាជាណាចក្រកម្ពុជា"],
      ["ជាតិ សាសនា ព្រះមហាក្សត្រ"],
      [`មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី/ខេត្ត ${teacher.province || "ស្ទឹងត្រែង"}`],
      [`ការិយាល័យអប់រំ យុវជន និងកីឡារដ្ឋបាលក្រុង/ស្រុក/ខណ្ឌ ${teacher.district || "សៀមបូក"}`],
      [teacher.school || "សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល"],
      ["បញ្ជីវត្តមានសិស្ស"],
      [`ថ្នាក់: ${teacher.grade || "6-ក"}`],
      [`ប្រចាំខែ: ${khMonth} ឆ្នាំ ${year}`, "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", `សិស្សសរុប: ${students.length} នាក់ ស្រី: ${femaleCount} នាក់`],
      ["ល.រ", "អត្តលេខ", "គោត្តនាម និងនាម", "ភេទ", ...dayHeaders, "ចំនួនអវត្តមាន", "", "", "សេចក្ដីផ្សេងៗ"],
      ["", "", "", "", ...dayHeaders.map(() => ""), "អ", "ច", "សរុប", ""]
    ];

    let grandAbsent = 0;
    let grandPerm = 0;

    students.forEach((stu, idx) => {
      let stuA = 0;
      let stuP = 0;
      const dayCells = dayHeaders.map((d) => {
        const key = `${year}-${pad2(month)}-${pad2(d)}`;
        const st = (attendance[key] || {})[stu.id];
        if (st === "absent") {
          stuA++;
          grandAbsent++;
          return "អ";
        }
        if (st === "permission") {
          stuP++;
          grandPerm++;
          return "ច";
        }
        return "";
      });
      aoa.push([
        stu.rollNo || idx + 1,
        stu.civilId || "",
        stu.name || "",
        stu.gender || "ប្រុស",
        ...dayCells,
        stuA,
        stuP,
        stuA + stuP,
        stu.note || ""
      ]);
    });

    aoa.push([`ចំនួនអវត្តមាន: ${grandAbsent} នាក់   ច្បាប់: ${grandPerm} នាក់`]);
    aoa.push([]);
    aoa.push(["បានឃើញនិងឯកភាព", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "រៀបចំដោយ"]);
    aoa.push(["នាយកសាលា", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "គ្រូប្រចាំថ្នាក់"]);
    aoa.push([teacher.directorName || "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", teacher.name || ""]);

    const ws = xlsx.utils.aoa_to_sheet(aoa);
    const lastDayCol = 3 + totalDays;
    ws["!merges"] = [
      { s: { r: 8, c: lastDayCol + 1 }, e: { r: 8, c: lastDayCol + 3 } },
      { s: { r: 8, c: 0 }, e: { r: 9, c: 0 } },
      { s: { r: 8, c: 1 }, e: { r: 9, c: 1 } },
      { s: { r: 8, c: 2 }, e: { r: 9, c: 2 } },
      { s: { r: 8, c: 3 }, e: { r: 9, c: 3 } },
      { s: { r: 8, c: lastDayCol + 4 }, e: { r: 9, c: lastDayCol + 4 } }
    ];
    ws["!cols"] = [
      { wch: 5 },
      { wch: 11 },
      { wch: 24 },
      { wch: 7 },
      ...dayHeaders.map(() => ({ wch: 3.4 })),
      { wch: 5 },
      { wch: 5 },
      { wch: 6 },
      { wch: 16 }
    ];

    const wb = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(wb, ws, "បញ្ជីវត្តមានសិស្ស");
    xlsx.writeFile(wb, `គំរូ_បញ្ជីវត្តមាន_${khMonth}_${year}.xlsx`);
    if (ctx.onShowToast) {
      ctx.onShowToast(`បានទាញយកគំរូ Excel តាមទម្រង់ក្រសួង (ខែ ${khMonth} ${year}) រួចរាល់!`);
    }
  }

  function openMoeysPrintPreview(ctx) {
    const teacher = ctx.teacher || {};
    const students = ctx.students || [];
    const attendance = ctx.attendance || {};
    const month = Number(ctx.currentMonth) || new Date().getMonth() + 1;
    const year = Number(ctx.currentYear) || new Date().getFullYear();
    const totalDays = daysInMonth(year, month);
    const khMonth = KH_MONTHS[month - 1] || String(month);
    const femaleCount = students.filter((s) => s.gender === "ស្រី").length;

    const dayNums = [];
    for (let d = 1; d <= totalDays; d++) dayNums.push(d);

    let grandAbsent = 0;
    let grandPerm = 0;

    const rowsHtml = students
      .map((stu, idx) => {
        let stuA = 0;
        let stuP = 0;
        const cellsHtml = dayNums
          .map((d) => {
            const sun = isSunday(year, month, d);
            const key = `${year}-${pad2(month)}-${pad2(d)}`;
            const st = (attendance[key] || {})[stu.id];
            if (st === "absent") {
              stuA++;
              grandAbsent++;
              return `<td class="cell-absent">អ</td>`;
            }
            if (st === "permission") {
              stuP++;
              grandPerm++;
              return `<td class="cell-perm">ច</td>`;
            }
            return `<td class="${sun ? "cell-sun" : ""}"></td>`;
          })
          .join("");

        return `
          <tr>
            <td class="tc">${stu.rollNo || idx + 1}</td>
            <td class="tc mono">${escapeHtml(stu.civilId || "")}</td>
            <td class="tl fw">${escapeHtml(stu.name)}</td>
            <td class="tc">${escapeHtml(stu.gender || "ប្រុស")}</td>
            ${cellsHtml}
            <td class="tc fw">${stuA}</td>
            <td class="tc fw">${stuP}</td>
            <td class="tc fw">${stuA + stuP}</td>
            <td class="tl">${escapeHtml(stu.note || "")}</td>
          </tr>
        `;
      })
      .join("");

    const htmlDoc = `<!DOCTYPE html>
<html lang="km">
<head>
  <meta charset="UTF-8" />
  <title>បញ្ជីវត្តមានសិស្ស - ខែ${khMonth} ឆ្នាំ${year}</title>
  <link href="https://fonts.googleapis.com/css2?family=Battambang:wght@400;700&family=Moul&family=Siemreap&display=swap" rel="stylesheet">
  <style>
    @page { size: A4 landscape; margin: 10mm 10mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0; padding: 14px 18px;
      font-family: 'Siemreap', 'Battambang', sans-serif;
      color: #0f172a; font-size: 9pt; background: #fff;
    }
    .moul { font-family: 'Moul', 'Battambang', serif; }
    .top-center { text-align: center; line-height: 1.7; font-size: 10.5pt; }
    .left-meta { margin-top: -12px; line-height: 1.6; font-size: 9.2pt; }
    .title-block { text-align: center; margin: 6px 0 4px; }
    .title-block .main { font-size: 11.5pt; font-weight: bold; }
    .title-block .grade { font-size: 9.5pt; margin-top: 2px; font-weight: bold; }
    .sub-bar { display: flex; justify-content: space-between; font-size: 9.2pt; font-weight: bold; margin-bottom: 5px; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th, td { border: 1px solid #1e293b; padding: 2px 1px; font-size: 8.2pt; height: 22px; }
    thead th { background: #f8fafc; font-weight: bold; text-align: center; }
    th.sun-head { background: #fca5a5 !important; color: #7f1d1d; }
    td.cell-sun { background: #fee2e2; }
    td.cell-absent { background: #fecdd3; color: #be123c; font-weight: 800; text-align: center; }
    td.cell-perm { background: #fde68a; color: #92400e; font-weight: 800; text-align: center; }
    .tc { text-align: center; }
    .tl { text-align: left; padding-left: 5px; padding-right: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .fw { font-weight: bold; }
    .mono { font-family: monospace; font-size: 7.5pt; }
    .summary-line { margin-top: 8px; font-weight: bold; font-size: 9pt; }
    .sig-grid { display: flex; justify-content: space-between; margin-top: 18px; padding: 0 36px; text-align: center; page-break-inside: avoid; }
    .sig-box { width: 250px; line-height: 1.7; font-size: 9pt; }
    .print-actions { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 10px; }
    .btn { padding: 7px 14px; border-radius: 10px; border: none; font-weight: bold; cursor: pointer; font-family: inherit; font-size: 9pt; }
    .btn-primary { background: #4c1d95; color: #fff; }
    .btn-close { background: #e2e8f0; color: #1e293b; }
    @media print { .print-actions { display: none !important; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="print-actions">
    <button class="btn btn-close" onclick="window.close()">បិទ</button>
    <button class="btn btn-primary" onclick="window.print()">🖨️ បោះពុម្ព / រក្សាទុក PDF (A4 Landscape)</button>
  </div>
  <div class="top-center">
    <div class="moul">ព្រះរាជាណាចក្រកម្ពុជា</div>
    <div>ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
  </div>
  <div class="left-meta">
    <div>មន្ទីរអប់រំ យុវជន និងកីឡា រាជធានី/ខេត្ត ${escapeHtml(teacher.province || "ស្ទឹងត្រែង")}</div>
    <div>ការិយាល័យអប់រំ យុវជន និងកីឡារដ្ឋបាលក្រុង/ស្រុក/ខណ្ឌ ${escapeHtml(teacher.district || "សៀមបូក")}</div>
    <div>${escapeHtml(teacher.school || "សាលាបឋមសិក្សាហ៊ុនសែនអូរឫស្សីកណ្តាល")}</div>
  </div>
  <div class="title-block">
    <div class="main moul">បញ្ជីវត្តមានសិស្ស</div>
    <div class="grade">ថ្នាក់: ${escapeHtml(teacher.grade || "6-ក")}</div>
  </div>
  <div class="sub-bar">
    <div>ប្រចាំខែ: ${escapeHtml(khMonth)} ឆ្នាំ ${year}</div>
    <div>សិស្សសរុប: ${students.length} នាក់ &nbsp; ស្រី: ${femaleCount} នាក់</div>
  </div>
  <table>
    <thead>
      <tr>
        <th rowspan="2" style="width:26px;">ល.រ</th>
        <th rowspan="2" style="width:58px;">អត្តលេខ</th>
        <th rowspan="2" style="width:128px;">គោត្តនាម និងនាម</th>
        <th rowspan="2" style="width:34px;">ភេទ</th>
        ${dayNums
          .map((d) => `<th rowspan="2" class="${isSunday(year, month, d) ? "sun-head" : ""}" style="width:18px;">${d}</th>`)
          .join("")}
        <th colspan="3" style="width:84px;">ចំនួនអវត្តមាន</th>
        <th rowspan="2" style="width:76px;">សេចក្ដីផ្សេងៗ</th>
      </tr>
      <tr>
        <th style="width:26px;">អ</th>
        <th style="width:26px;">ច</th>
        <th style="width:32px;">សរុប</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
  <div class="summary-line">ចំនួនអវត្តមាន: ${grandAbsent} នាក់ &nbsp;&nbsp;&nbsp; ច្បាប់: ${grandPerm} នាក់</div>
  <div class="sig-grid">
    <div class="sig-box">
      <div class="moul" style="font-size:9pt;">បានឃើញនិងឯកភាព</div>
      <div>នាយកសាលា</div>
      <div style="margin-top:34px; font-weight:bold;">${escapeHtml(teacher.directorName || "")}</div>
    </div>
    <div class="sig-box">
      <div class="moul" style="font-size:9pt;">រៀបចំដោយ</div>
      <div>គ្រូប្រចាំថ្នាក់</div>
      <div style="margin-top:34px; font-weight:bold;">${escapeHtml(teacher.name || "")}</div>
    </div>
  </div>
</body>
</html>`;

    const w = window.open("", "_blank", "width=1180,height=800");
    if (w) {
      w.document.open();
      w.document.write(htmlDoc);
      w.document.close();
    } else if (ctx.onShowToast) {
      ctx.onShowToast("សូមអនុញ្ញាត Pop-up ដើម្បីបើកផ្ទាំងបោះពុម្ព!");
    }
  }

  function openImportModal(ctx) {
    const existing = document.getElementById("moeys-attendance-import-modal");
    if (existing) existing.remove();

    let state = {
      tab: "file", // "file" | "paste"
      month: Number(ctx.currentMonth) || new Date().getMonth() + 1,
      year: Number(ctx.currentYear) || new Date().getFullYear(),
      fileName: "",
      loading: false,
      loadingText: "",
      error: "",
      pasteText: "",
      detectedSchool: "",
      detectedGrade: "",
      rows: [],
      importMode: "replaceMonth", // "replaceMonth" | "merge"
      markEmptyAsPresent: true,
      autoAddMissingStudents: false
    };

    const overlay = document.createElement("div");
    overlay.id = "moeys-attendance-import-modal";
    overlay.setAttribute("data-modal-open", "true");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,0.68);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto;";

    function close() {
      overlay.remove();
    }

    function applyParsedResult(res) {
      if (!res || res.error) {
        state.error = (res && res.error) || "មិនអាចវិភាគទិន្នន័យវត្តមានបានទេ!";
        state.rows = [];
        render();
        return;
      }
      if (res.month && res.month >= 1 && res.month <= 12) state.month = res.month;
      if (res.year && res.year >= 2020 && res.year <= 2035) state.year = res.year;
      state.detectedSchool = res.schoolName || "";
      state.detectedGrade = res.grade || "";
      state.rows = matchStudents(res.students || [], ctx.students || []);
      state.error = "";
      render();
    }

    async function compressImageForMobile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("មិនអាចអានរូបភាពបានទេ"));
        reader.onload = () => {
          const rawUrl = String(reader.result || "");
          const img = new Image();
          img.onload = () => {
            try {
              const maxDim = 2048;
              let w = img.naturalWidth || img.width;
              let h = img.naturalHeight || img.height;
              if (w > maxDim || h > maxDim) {
                const ratio = Math.min(maxDim / w, maxDim / h);
                w = Math.round(w * ratio);
                h = Math.round(h * ratio);
              }
              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              const c2d = canvas.getContext("2d");
              c2d.fillStyle = "#ffffff";
              c2d.fillRect(0, 0, w, h);
              c2d.drawImage(img, 0, 0, w, h);
              const jpegUrl = canvas.toDataURL("image/jpeg", 0.86);
              const idx = jpegUrl.indexOf(",");
              resolve({ base64: jpegUrl.slice(idx + 1), mimeType: "image/jpeg" });
            } catch {
              const idx = rawUrl.indexOf(",");
              const fnLow = (file.name || "").toLowerCase();
              const fbMime = fnLow.endsWith(".heic") ? "image/heic" : fnLow.endsWith(".heif") ? "image/heif" : fnLow.endsWith(".png") ? "image/png" : fnLow.endsWith(".webp") ? "image/webp" : (file.type || "image/jpeg");
              resolve({ base64: idx >= 0 ? rawUrl.slice(idx + 1) : rawUrl, mimeType: fbMime });
            }
          };
          img.onerror = () => {
            const idx = rawUrl.indexOf(",");
            const fnLow = (file.name || "").toLowerCase();
            const fbMime = fnLow.endsWith(".heic") ? "image/heic" : fnLow.endsWith(".heif") ? "image/heif" : fnLow.endsWith(".png") ? "image/png" : fnLow.endsWith(".webp") ? "image/webp" : (file.type || "image/jpeg");
            resolve({ base64: idx >= 0 ? rawUrl.slice(idx + 1) : rawUrl, mimeType: fbMime });
          };
          img.src = rawUrl;
        };
        reader.readAsDataURL(file);
      });
    }

    async function handleFileSelected(file) {
      if (!file) return;
      state.fileName = file.name || "document";
      state.error = "";
      state.rows = [];

      const lower = (file.name || "").toLowerCase();
      let head = new Uint8Array(0);
      try {
        head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
      } catch {}

      const isPdfMagic = head.length >= 4 && head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46; // %PDF
      const isZipMagic = head.length >= 2 && head[0] === 0x50 && head[1] === 0x4b; // PK (.xlsx/.ods)
      const isOleMagic = head.length >= 4 && head[0] === 0xd0 && head[1] === 0xcf && head[2] === 0x11 && head[3] === 0xe0; // .xls
      const isJpgMagic = head.length >= 2 && head[0] === 0xff && head[1] === 0xd8;
      const isPngMagic = head.length >= 4 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;

      const isPdf = isPdfMagic || lower.endsWith(".pdf") || file.type === "application/pdf";
      const isImage =
        !isPdf &&
        !isZipMagic &&
        !isOleMagic &&
        (isJpgMagic ||
          isPngMagic ||
          /\.(png|jpg|jpeg|webp|heic|heif)$/i.test(lower) ||
          (file.type && file.type.startsWith("image/")));

      if (isPdf || isImage) {
        state.loading = true;
        state.loadingText = `កំពុងស្កេន និងស្រង់តារាងបញ្ជីវត្តមានពី ${state.fileName} ដោយ AI...`;
        render();
        try {
          let base64 = "";
          let mimeType = "application/pdf";

          if (isImage) {
            const compressed = await compressImageForMobile(file);
            base64 = compressed.base64;
            mimeType = compressed.mimeType;
          } else {
            const dataUrl = await new Promise((resolve, reject) => {
              const fr = new FileReader();
              fr.onload = () => resolve(fr.result);
              fr.onerror = () => reject(new Error("មិនអាចអានឯកសារ PDF បានទេ"));
              fr.readAsDataURL(file);
            });
            const commaIdx = String(dataUrl).indexOf(",");
            base64 = commaIdx >= 0 ? String(dataUrl).slice(commaIdx + 1) : String(dataUrl);
            mimeType = "application/pdf";
          }

          const resp = await fetch("/api/attendance/import-document", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fileBase64: base64, mimeType, fileName: state.fileName })
          });
          const json = await resp.json();
          state.loading = false;
          if (!resp.ok || !json.success) {
            state.error =
              (json && json.error) ||
              "មិនអាចស្កេនឯកសារ PDF/រូបភាពបានទេ! សូមសាកល្បងនាំចូលជា Excel (.xlsx) វិញ។";
            render();
            return;
          }
          const d = json.data || {};
          applyParsedResult({
            month: Number(d.month) || state.month,
            year: Number(d.year) || state.year,
            grade: d.grade || "",
            schoolName: d.schoolName || "",
            students: Array.isArray(d.students) ? d.students : []
          });
        } catch (err) {
          state.loading = false;
          state.error = err && err.message ? err.message : "កំហុសក្នុងការតភ្ជាប់ Server!";
          render();
        }
        return;
      }

      // Excel / CSV / Spreadsheet
      state.loading = true;
      state.loadingText = `កំពុងអានឯកសារតារាង ${state.fileName}...`;
      render();
      try {
        const parsed = await parseExcelOrCsvFile(file, state.month, state.year);
        state.loading = false;
        applyParsedResult(parsed);
      } catch (err) {
        state.loading = false;
        state.error = err && err.message ? err.message : "មិនអាចអានឯកសារ Excel/CSV នេះបានទេ!";
        render();
      }
    }

    function handleParseText() {
      const txt = state.pasteText.trim();
      if (!txt) {
        state.error = "សូមបិទភ្ជាប់អត្ថបទតារាងវត្តមានជាមុនសិន!";
        render();
        return;
      }
      const grid = parseCsvOrTextLines(txt);
      const res = parseMatrixRows(grid, state.month, state.year);
      applyParsedResult(res);
    }

    function handleConfirmImport() {
      if (!state.rows.length) return;
      const month = Number(state.month);
      const year = Number(state.year);
      const totalDays = daysInMonth(year, month);
      const nextAttendance = { ...(ctx.attendance || {}) };

      // Clear this month's dates if replaceMonth
      if (state.importMode === "replaceMonth") {
        for (let d = 1; d <= totalDays; d++) {
          const key = `${year}-${pad2(month)}-${pad2(d)}`;
          delete nextAttendance[key];
        }
      }

      let currentStudents = [...(ctx.students || [])];
      const newlyAddedStudents = [];
      let baseNewId = Date.now();

      state.rows.forEach((row, idx) => {
        let stu = row.matchedStudent;
        if (!stu && state.autoAddMissingStudents) {
          baseNewId += 1;
          stu = {
            id: baseNewId,
            rollNo: row.rollNo || currentStudents.length + newlyAddedStudents.length + 1,
            civilId: row.studentCode || `SIS-${1000 + currentStudents.length + newlyAddedStudents.length + 1}`,
            name: row.name,
            gender: row.gender || "ប្រុស",
            note: row.note || ""
          };
          newlyAddedStudents.push(stu);
        }
        if (!stu) return;

        const absSet = new Set((row.absentDays || []).map(Number));
        const permSet = new Set((row.permissionDays || []).map(Number));
        const presSet = new Set((row.presentDays || []).map(Number));

        for (let d = 1; d <= totalDays; d++) {
          const key = `${year}-${pad2(month)}-${pad2(d)}`;
          if (absSet.has(d)) {
            if (!nextAttendance[key]) nextAttendance[key] = {};
            nextAttendance[key] = { ...nextAttendance[key], [stu.id]: "absent" };
          } else if (permSet.has(d)) {
            if (!nextAttendance[key]) nextAttendance[key] = {};
            nextAttendance[key] = { ...nextAttendance[key], [stu.id]: "permission" };
          } else if (presSet.has(d) || (state.markEmptyAsPresent && !isSunday(year, month, d))) {
            if (!nextAttendance[key]) nextAttendance[key] = {};
            nextAttendance[key] = { ...nextAttendance[key], [stu.id]: "present" };
          }
        }
      });

      if (newlyAddedStudents.length > 0 && typeof ctx.onImportStudents === "function") {
        ctx.onImportStudents(newlyAddedStudents, false);
      }

      if (typeof ctx.onBatchUpdateAttendance === "function") {
        ctx.onBatchUpdateAttendance(nextAttendance);
      }

      if (typeof ctx.onSwitchMonthYear === "function") {
        ctx.onSwitchMonthYear(month, year);
      }

      const matchedCount = state.rows.filter((r) => r.matchedStudent).length + newlyAddedStudents.length;
      if (ctx.onShowToast) {
        ctx.onShowToast(
          `បាននាំចូលបញ្ជីវត្តមានខែ ${KH_MONTHS[month - 1]} ${year} សម្រាប់សិស្ស ${matchedCount} នាក់ជោគជ័យ!`
        );
      }
      close();
    }

    function render() {
      const matchedCount = state.rows.filter((r) => r.matchedStudent).length;
      const unmatchedCount = state.rows.length - matchedCount;
      const totalAbs = state.rows.reduce((s, r) => s + (r.absentDays ? r.absentDays.length : 0), 0);
      const totalPerm = state.rows.reduce((s, r) => s + (r.permissionDays ? r.permissionDays.length : 0), 0);

      overlay.innerHTML = `
        <div class="bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto" style="width:100%;max-width:56rem;max-height:92dvh;border-radius:24px;display:flex;flex-direction:column;">
          <!-- Header -->
          <div class="bg-gradient-to-r from-purple-950 via-indigo-950 to-slate-900 text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3 shrink-0">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-10 h-10 rounded-2xl bg-amber-400 text-purple-950 flex items-center justify-center font-black text-lg shrink-0 shadow">📥</div>
              <div class="min-w-0">
                <h3 class="font-black text-sm sm:text-lg truncate">នាំចូលបញ្ជីវត្តមានសិស្ស (Import Attendance)</h3>
                <p class="text-[11px] text-purple-200 truncate">គាំទ្រតាមគំរូផ្លូវការក្រសួងអប់រំ (Excel .xlsx / CSV / PDF / រូបភាពស្កេន)</p>
              </div>
            </div>
            <button type="button" data-action="close" class="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold flex items-center justify-center cursor-pointer shrink-0">✕</button>
          </div>

          <!-- Body -->
          <div class="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs text-slate-700 flex-1" style="-webkit-overflow-scrolling:touch;">
            <!-- Template Quick Bar -->
            <div class="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div class="space-y-0.5">
                <p class="font-extrabold text-emerald-950 flex items-center gap-1.5">
                  <span>📋 គំរូតារាងបញ្ជីវត្តមានសិស្ស (MoEYS Standard Register)</span>
                </p>
                <p class="text-[11px] text-emerald-800">
                  ជួរឈរ៖ <code class="bg-white px-1.5 py-0.5 rounded border border-emerald-200">ល.រ | អត្តលេខ | គោត្តនាម និងនាម | ភេទ | 1..30 | អ (អវត្តមាន) | ច (ច្បាប់) | សរុប</code>
                </p>
              </div>
              <div class="flex items-center gap-2 flex-wrap shrink-0">
                <button type="button" data-action="download-template" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs cursor-pointer flex items-center gap-1.5">
                  <span>⬇️ ទាញយកគំរូ Excel (.xlsx)</span>
                </button>
                <button type="button" data-action="print-template" class="px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-[11px] cursor-pointer flex items-center gap-1.5">
                  <span>🖨️ មើលទម្រង់ក្រសួង (PDF)</span>
                </button>
              </div>
            </div>

            <!-- Month / Year & Input Tabs -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-extrabold text-slate-800">នាំចូលសម្រាប់ខែ៖</span>
                <select data-field="month" class="bg-white border border-slate-300 rounded-xl px-3 py-1.5 font-bold text-slate-900">
                  ${KH_MONTHS.map((m, i) => `<option value="${i + 1}" ${state.month === i + 1 ? "selected" : ""}>ខែ ${m} (${i + 1})</option>`).join("")}
                </select>
                <select data-field="year" class="bg-white border border-slate-300 rounded-xl px-3 py-1.5 font-bold text-slate-900">
                  ${[2024, 2025, 2026, 2027, 2028].map((y) => `<option value="${y}" ${state.year === y ? "selected" : ""}>ឆ្នាំ ${y}</option>`).join("")}
                </select>
              </div>
              <div class="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
                <button type="button" data-tab="file" class="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg font-bold text-[11px] cursor-pointer ${state.tab === "file" ? "bg-purple-900 text-white shadow-xs" : "text-slate-600 hover:bg-slate-100"}">📁 ផ្ទុកឯកសារ (Excel/PDF)</button>
                <button type="button" data-tab="paste" class="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg font-bold text-[11px] cursor-pointer ${state.tab === "paste" ? "bg-purple-900 text-white shadow-xs" : "text-slate-600 hover:bg-slate-100"}">📋 បិទភ្ជាប់អត្ថបទ</button>
              </div>
            </div>

            ${
              state.tab === "file"
                ? `
              <div class="border-2 border-dashed border-purple-300 bg-purple-50/40 rounded-2xl p-4 sm:p-6 text-center space-y-3">
                <div class="w-12 h-12 rounded-2xl bg-white border border-purple-200 text-purple-700 mx-auto flex items-center justify-center text-2xl shadow-xs">
                  ${state.loading ? "⏳" : "📄"}
                </div>
                <p class="font-extrabold text-sm text-slate-900">
                  ${
                    state.loading
                      ? escapeHtml(state.loadingText)
                      : state.fileName
                        ? `ឯកសារបានជ្រើស៖ <span class="text-purple-800">${escapeHtml(state.fileName)}</span>`
                        : "ជ្រើសរើសឯកសារ ឬ ថតរូបបញ្ជីវត្តមាន (Excel / CSV / PDF / រូបភាព)"
                  }
                </p>
                <div class="flex flex-wrap items-center justify-center gap-2.5">
                  <label class="px-4 py-2.5 rounded-xl bg-purple-900 hover:bg-purple-950 text-white font-extrabold text-xs shadow-md cursor-pointer inline-flex items-center gap-2" style="position:relative;overflow:hidden;background:#4c1d95;color:#ffffff;">
                    <span>📁 ជ្រើសរើសឯកសារពីទូរស័ព្ទ / PC</span>
                    <input type="file" data-action="file-input" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;" />
                  </label>
                  <label class="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs shadow-md cursor-pointer inline-flex items-center gap-2" style="position:relative;overflow:hidden;background:#0284c7;color:#ffffff;">
                    <span>📷 ថតរូបតារាងវត្តមាន</span>
                    <input type="file" accept="image/*" capture="environment" data-action="file-input" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;" />
                  </label>
                </div>
                <p class="text-[11px] text-slate-500">
                  ប្រព័ន្ធនឹងអានថ្ងៃអវត្តមាន (<strong class="text-rose-700">អ</strong>) និងសុំច្បាប់ (<strong class="text-amber-700">ច</strong>) តាមជួរឈរថ្ងៃទី 1..${daysInMonth(state.year, state.month)} ដោយស្វ័យប្រវត្តិ
                </p>
              </div>
            `
                : `
              <div class="space-y-2.5">
                <textarea data-field="pasteText" rows="5" placeholder="បិទភ្ជាប់តារាងពី Excel ឬ CSV នៅទីនេះ (ត្រូវមានជួរឈរ ល.រ, គោត្តនាម និងនាម, ភេទ, 1..30)..." class="w-full border border-slate-300 rounded-2xl p-3 font-mono text-[11px] bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-600">${escapeHtml(state.pasteText)}</textarea>
                <div class="flex justify-end">
                  <button type="button" data-action="parse-text" class="px-4 py-2 rounded-xl bg-purple-900 hover:bg-purple-950 text-white font-bold text-xs cursor-pointer">🔍 វិភាគអត្ថបទ</button>
                </div>
              </div>
            `
            }

            ${
              state.error
                ? `<div class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 font-bold flex items-start gap-2">
                     <span>⚠️</span><span>${escapeHtml(state.error)}</span>
                   </div>`
                : ""
            }

            ${
              state.rows.length > 0
                ? `
              <div class="space-y-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 sm:p-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-bold text-[11px]">✓ រកឃើញ ${state.rows.length} នាក់</span>
                    <span class="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 font-bold text-[11px]">ផ្គូផ្គងថ្នាក់៖ ${matchedCount} នាក់</span>
                    ${unmatchedCount > 0 ? `<span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">សិស្សថ្មី/មិនទាន់មាន៖ ${unmatchedCount} នាក់</span>` : ""}
                    <span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-[11px]">អវត្តមាន (អ)៖ ${totalAbs}</span>
                    <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">ច្បាប់ (ច)៖ ${totalPerm}</span>
                  </div>
                  ${state.detectedGrade ? `<span class="text-[11px] font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-lg">ថ្នាក់៖ ${escapeHtml(state.detectedGrade)}</span>` : ""}
                </div>

                <div class="max-h-56 overflow-x-auto overflow-y-auto rounded-xl border border-slate-200 bg-white">
                  <table class="w-full text-left border-collapse text-[11px]" style="min-width:640px;">
                    <thead class="bg-slate-100 text-slate-700 sticky top-0 font-extrabold">
                      <tr>
                        <th class="p-2 text-center w-10">ល.រ</th>
                        <th class="p-2 whitespace-nowrap" style="min-width:175px;">គោត្តនាម និងនាម</th>
                        <th class="p-2 text-center w-14">ភេទ</th>
                        <th class="p-2 text-center w-14 bg-rose-50 text-rose-800">អ</th>
                        <th class="p-2 text-center w-14 bg-amber-50 text-amber-800">ច</th>
                        <th class="p-2 whitespace-nowrap">កាលបរិច្ឆេទអវត្តមាន (ថ្ងៃទី)</th>
                        <th class="p-2 text-center w-28 whitespace-nowrap">ស្ថានភាពផ្គូផ្គង</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                      ${state.rows
                        .map(
                          (r) => `
                        <tr class="hover:bg-slate-50">
                          <td class="p-2 text-center font-mono text-slate-500">${r.rollNo}</td>
                          <td class="p-2 font-bold text-slate-900 whitespace-nowrap">${escapeHtml(r.name)}</td>
                          <td class="p-2 text-center font-bold ${r.gender === "ស្រី" ? "text-pink-600" : "text-blue-600"}">${escapeHtml(r.gender)}</td>
                          <td class="p-2 text-center font-extrabold text-rose-700 bg-rose-50/40">${r.absentDays.length}</td>
                          <td class="p-2 text-center font-extrabold text-amber-700 bg-amber-50/40">${r.permissionDays.length}</td>
                          <td class="p-2 text-[10px] font-mono text-slate-600">
                            ${r.absentDays.length ? `<span class="text-rose-700 font-bold">អ: ${r.absentDays.join(", ")}</span>` : ""}
                            ${r.absentDays.length && r.permissionDays.length ? " • " : ""}
                            ${r.permissionDays.length ? `<span class="text-amber-700 font-bold">ច: ${r.permissionDays.join(", ")}</span>` : ""}
                            ${!r.absentDays.length && !r.permissionDays.length ? `<span class="text-emerald-600">វត្តមានពេញ ១០០%</span>` : ""}
                          </td>
                          <td class="p-2 text-center">
                            ${
                              r.matchedStudent
                                ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">✓ ផ្គូផ្គងរួច</span>`
                                : `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">🆕 សិស្សថ្មី</span>`
                            }
                          </td>
                        </tr>
                      `
                        )
                        .join("")}
                    </tbody>
                  </table>
                </div>

                <!-- Import Options -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <label class="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input type="checkbox" data-field="markEmptyAsPresent" ${state.markEmptyAsPresent ? "checked" : ""} />
                    <span class="font-semibold text-slate-800">កំណត់ប្រអប់ទំនេរជា "វត្តមាន (✓)" គ្រប់ថ្ងៃសិក្សា (លើកលែងថ្ងៃអាទិត្យ)</span>
                  </label>
                  <label class="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input type="checkbox" data-field="autoAddMissingStudents" ${state.autoAddMissingStudents ? "checked" : ""} />
                    <span class="font-semibold text-slate-800">បន្ថែមសិស្សថ្មីដែលមិនទាន់មានក្នុងថ្នាក់ដោយស្វ័យប្រវត្តិ (${unmatchedCount} នាក់)</span>
                  </label>
                </div>
                <div class="flex flex-wrap items-center gap-4 bg-white p-2.5 rounded-xl border border-slate-200">
                  <span class="font-extrabold text-slate-800">របៀបរក្សាទុក៖</span>
                  <label class="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="attImportMode" value="replaceMonth" ${state.importMode === "replaceMonth" ? "checked" : ""} />
                    <span class="font-bold text-rose-700">ជំនួសទិន្នន័យខែនេះទាំងស្រុង (Replace Month)</span>
                  </label>
                  <label class="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="attImportMode" value="merge" ${state.importMode === "merge" ? "checked" : ""} />
                    <span class="font-bold text-slate-700">បញ្ចូលបន្ថែមពីលើ (Merge)</span>
                  </label>
                </div>
              </div>
            `
                : ""
            }
          </div>

          <!-- Footer -->
          <div class="px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5 shrink-0">
            <button type="button" data-action="close" class="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer">បោះបង់</button>
            <button type="button" data-action="confirm" ${state.rows.length === 0 || state.loading ? "disabled" : ""} class="px-5 py-2.5 rounded-xl font-extrabold text-xs text-white transition flex items-center gap-2 ${
              state.rows.length === 0 || state.loading
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-purple-900 hover:bg-purple-950 shadow-md cursor-pointer"
            }">
              <span>✅ បញ្ជាក់នាំចូលទិន្នន័យវត្តមាន (${state.rows.length} នាក់)</span>
            </button>
          </div>
        </div>
      `;

      // Bind Events
      overlay.querySelectorAll('[data-action="close"]').forEach((b) => {
        b.onclick = close;
      });
      const dlBtn = overlay.querySelector('[data-action="download-template"]');
      if (dlBtn) {
        dlBtn.onclick = () =>
          exportMoeysTemplateExcel({ ...ctx, currentMonth: state.month, currentYear: state.year });
      }
      const prBtn = overlay.querySelector('[data-action="print-template"]');
      if (prBtn) {
        prBtn.onclick = () =>
          openMoeysPrintPreview({ ...ctx, currentMonth: state.month, currentYear: state.year });
      }
      overlay.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.onclick = () => {
          state.tab = btn.getAttribute("data-tab");
          state.error = "";
          render();
        };
      });
      const mSel = overlay.querySelector('[data-field="month"]');
      if (mSel) {
        mSel.onchange = (e) => {
          state.month = Number(e.target.value);
        };
      }
      const ySel = overlay.querySelector('[data-field="year"]');
      if (ySel) {
        ySel.onchange = (e) => {
          state.year = Number(e.target.value);
        };
      }
      overlay.querySelectorAll('[data-action="file-input"]').forEach((fInp) => {
        fInp.onchange = (e) => {
          const f = e.target.files && e.target.files[0];
          if (f) handleFileSelected(f);
          try { e.target.value = ""; } catch {}
        };
      });
      const pTxt = overlay.querySelector('[data-field="pasteText"]');
      if (pTxt) {
        pTxt.oninput = (e) => {
          state.pasteText = e.target.value;
        };
      }
      const pBtn = overlay.querySelector('[data-action="parse-text"]');
      if (pBtn) {
        pBtn.onclick = handleParseText;
      }
      const mep = overlay.querySelector('[data-field="markEmptyAsPresent"]');
      if (mep) {
        mep.onchange = (e) => {
          state.markEmptyAsPresent = !!e.target.checked;
        };
      }
      const aam = overlay.querySelector('[data-field="autoAddMissingStudents"]');
      if (aam) {
        aam.onchange = (e) => {
          state.autoAddMissingStudents = !!e.target.checked;
        };
      }
      overlay.querySelectorAll('input[name="attImportMode"]').forEach((r) => {
        r.onchange = (e) => {
          state.importMode = e.target.value;
        };
      });
      const cBtn = overlay.querySelector('[data-action="confirm"]');
      if (cBtn) {
        cBtn.onclick = handleConfirmImport;
      }
    }

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });

    document.body.appendChild(overlay);
    render();
  }

  window.__attendanceTools = {
    openImportModal,
    exportMoeysTemplateExcel,
    openMoeysPrintPreview,
    parseMatrixRows
  };
})();
