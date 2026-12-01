/*
 * SKP Maths Tuition – results store (Google Apps Script)
 *
 * Paste this whole file into Extensions → Apps Script in your private
 * "SKP practice results" Google Sheet, change TUTOR_PASSWORD below,
 * then Deploy → New deployment → Web app
 *   Execute as: Me      Who has access: Anyone
 * Copy the web app URL into shared/config.js (RESULTS_URL).
 *
 * Students' pages can only ADD results. Reading results needs the password,
 * which you type into the tutor portal. Keep the password out of GitHub.
 */
const TUTOR_PASSWORD = "CHANGE-THIS-PASSWORD";
const SHEET_NAME = "Results";
const HEADERS = ["Received", "Student", "Topic", "Topic id", "Tier", "Length", "Score", "Out of", "Percent", "Skills (data)", "Full report", "Started", "Finished"];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sh;
}

// Stops a name like "=SUM(...)" being treated as a formula.
function safe_(v, max) {
  const s = String(v == null ? "" : v).slice(0, max || 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Students' practice pages send a finished attempt here.
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const skills = (d.skills || []).slice(0, 40).map(function (s) {
      return { id: safe_(s.id, 40), name: safe_(s.name, 80), grade: Number(s.grade) || 0, right: Number(s.right) || 0, total: Number(s.total) || 0 };
    });
    sheet_().appendRow([
      new Date(), safe_(d.student, 60), safe_(d.topicTitle, 80), safe_(d.topic, 60), safe_(d.tier, 20), safe_(d.length, 20),
      Number(d.right) || 0, Number(d.total) || 0, d.total ? Math.round((100 * d.right) / d.total) + "%" : "",
      JSON.stringify(skills), safe_(d.report, 4000), new Date(Number(d.started) || Date.now()), new Date(Number(d.finished) || Date.now()),
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// The tutor portal reads results here (password needed).
function doGet(e) {
  if (!e.parameter || e.parameter.key !== TUTOR_PASSWORD) return json_({ error: "wrong-password" });
  const rows = sheet_().getDataRange().getValues();
  rows.shift();
  const results = rows.map(function (r) {
    let skills = [];
    try { skills = JSON.parse(r[9] || "[]"); } catch (err) {}
    return {
      received: r[0], student: String(r[1]).replace(/^'/, ""), topicTitle: r[2], topic: r[3], tier: r[4], length: r[5],
      right: r[6], total: r[7], skills: skills, report: r[10], started: r[11], finished: r[12],
    };
  });
  return json_({ results: results });
}
