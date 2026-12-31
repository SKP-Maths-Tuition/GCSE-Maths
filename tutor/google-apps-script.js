//
// SKP Maths Tuition – results, students and tasks (Google Apps Script)
//
// Paste this whole file into Extensions → Apps Script in your private
// "SKP practice results" Google Sheet, set TUTOR_PASSWORD below, save,
// then Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy
// (first time: Deploy → New deployment → Web app, Execute as: Me, Who has access: Anyone).
//
// Tabs it uses (created automatically):
//   Results  – one row per finished practice or guided lesson
//   Students – one row per student: name, private link ID, scrambled PIN
//   Tasks    – practice you have set for a student
//   Notes    – whiteboard pages you have sent to a student (the pictures are kept
//              privately in a "SKP whiteboard notes" folder in your Google Drive)
//   Students' working out from the ✏️ pad is kept in the same folder.
//   Plans    – your lesson planner: each tutoring session, and the skills you plan to teach
//   Parents  – parents' sign-ins, and which children each can see (read-only)
//   Messages – messages between you and parents (you get an email when a parent writes)
//   Student questions – questions students ask you from a practice question (🙋 Ask my tutor)
//   Videos – your explainer video links, one per skill (🎬 Videos tab in the portal)
//   Key points – your key points for a skill, written in SKP Planner; they go on students' crib sheets
//   Progress – practice a signed-in student has started but not finished, so they can
//              carry on from another device (the saved work is a file in the same folder)
//
// Students can only add results and read their OWN data (private link + PIN).
// Everything else needs the tutor password. Keep the password out of GitHub.
//
const TUTOR_PASSWORD = "CHANGE-THIS-PASSWORD";

const RESULT_HEADERS = ["Received", "Student", "Topic", "Topic id", "Tier", "Length", "Score", "Out of", "Percent", "Skills (data)", "Full report", "Started", "Finished", "Student ID", "Task ID", "Working out (Drive IDs)", "Result ID"];
const STUDENT_HEADERS = ["Student ID", "Name", "PIN (scrambled)", "Salt", "Created", "PIN set", "Failed tries", "Locked until", "Sessions (scrambled)", "Password (scrambled)", "Temporary sign-in", "Programme", "Archived"];
const TASK_HEADERS = ["Task ID", "Student ID", "Title", "Set", "Set title", "Tier", "Length", "Due", "Note", "Created", "Feedback"];
// Parents use the same sign-in columns as students (so the same code signs them in), then the children they can see.
const PARENT_HEADERS = ["Parent ID", "Name", "PIN (scrambled)", "Salt", "Created", "PIN set", "Failed tries", "Locked until", "Sessions (scrambled)", "Password (scrambled)", "Temporary sign-in", "Children (student IDs)"];
const PROGRESS_HEADERS = ["Student ID", "Practice", "Title", "Answered", "Out of", "Updated", "File ID", "Right so far", "Task ID", "Answers so far (link)"];
const PLAN_HEADERS = ["Session ID", "Student ID", "Date", "Time", "Skills", "Notes", "Taught", "Updated", "Lesson focus", "Student name", "Length (mins)", "Place", "Lesson plan", "How it went", "Repeat series"];
const NOTE_HEADERS = ["Note ID", "Student ID", "Title", "Pages", "Files (Drive IDs)", "Created"];
const PASSWORD_MIN = 6;
const MAX_TRIES = 5, LOCK_MINUTES = 15, SESSION_DAYS_REMEMBER = 180, SESSION_HOURS_SHORT = 12;

/* ---------- sheets ---------- */
function sheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  // Add any new header columns (keeps older sheets working).
  const have = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0];
  if (have.length < headers.length || have.some(function (h, i) { return headers[i] && h !== headers[i]; })) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  sh.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  return sh;
}
const results_ = () => sheet_("Results", RESULT_HEADERS);
const students_ = () => sheet_("Students", STUDENT_HEADERS);
const tasks_ = () => sheet_("Tasks", TASK_HEADERS);
const notes_ = () => sheet_("Notes", NOTE_HEADERS);
const progress_ = () => sheet_("Progress", PROGRESS_HEADERS);
const plans_ = () => sheet_("Plans", PLAN_HEADERS);
const parents_ = () => sheet_("Parents", PARENT_HEADERS);
// Which accounts the sign-in code works on: students, unless a parent action switches it for one call.
let ACCOUNTS_ = null;
const accounts_ = () => (ACCOUNTS_ ? ACCOUNTS_() : students_());
function asParent_(fn) { ACCOUNTS_ = parents_; try { return fn(); } finally { ACCOUNTS_ = null; } }

function rows_(sh) { const v = sh.getDataRange().getValues(); v.shift(); return v; }
function safe_(v, max) { const s = String(v == null ? "" : v).slice(0, max || 200); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function clean_(v) { return String(v == null ? "" : v).replace(/^'/, ""); }
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function hash_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8)
    .map(function (b) { return ((b + 256) % 256).toString(16).padStart(2, "0"); }).join("");
}
function randomId_(len) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let s = "";
  while (s.length < len) {
    const u = Utilities.getUuid().replace(/-/g, "");
    for (let i = 0; i + 2 <= u.length && s.length < len; i += 2) s += chars[parseInt(u.substr(i, 2), 16) % chars.length];
  }
  return s;
}

/* ---------- students ---------- */
function findStudent_(sid) {
  const sh = accounts_(), rows = rows_(sh);
  for (let i = 0; i < rows.length; i++) if (String(rows[i][0]) === String(sid)) return { sh: sh, row: i + 2, r: rows[i] };
  return null;
}
function sessions_(st) { try { return JSON.parse(st.r[8] || "[]"); } catch (e) { return []; } }
// An archived student (tutoring finished) can't sign in, and their sign-ins stop working. Column 13 of Students only.
const archived_ = (st) => !ACCOUNTS_ && !!(st && st.r[12]);
function checkToken_(sid, token) {
  if (!sid || !token) return null;
  const st = findStudent_(sid); if (!st || archived_(st)) return null;
  const now = Date.now(), h = hash_(String(token));
  return sessions_(st).some(function (s) { return s.h === h && s.exp > now; }) ? st : null;
}
function newSession_(st, remember) {
  const token = randomId_(40), now = Date.now();
  const list = sessions_(st).filter(function (s) { return s.exp > now; }).slice(-4);
  list.push({ h: hash_(token), exp: now + (remember ? SESSION_DAYS_REMEMBER * 864e5 : SESSION_HOURS_SHORT * 36e5) });
  st.sh.getRange(st.row, 9).setValue(JSON.stringify(list));
  return token;
}

/* ---------- reading results and tasks ---------- */
function allResults_() {
  return rows_(results_()).map(function (r) {
    let skills = []; try { skills = JSON.parse(r[9] || "[]"); } catch (e) {}
    return { received: r[0], student: clean_(r[1]), topicTitle: r[2], topic: r[3], tier: r[4], length: r[5], right: r[6], total: r[7],
      skills: skills, report: r[10], started: r[11], finished: r[12], studentId: clean_(r[13]), taskId: clean_(r[14]), id: clean_(r[16]), working: workingList_(r).length };
  });
}
function allTasks_() {
  return rows_(tasks_()).map(function (r) {
    return { id: clean_(r[0]), studentId: clean_(r[1]), title: clean_(r[2]), set: clean_(r[3]), setTitle: clean_(r[4]), tier: clean_(r[5]), length: clean_(r[6]), due: r[7] ? String(r[7]) : "", note: clean_(r[8]), created: r[9], feedback: clean_(r[10]) === "end" ? "end" : "each" };
  });
}
function allStudents_() {
  return rows_(students_()).map(function (r) { return { id: clean_(r[0]), name: clean_(r[1]), hasPin: !!r[2], hasPassword: !!r[9], temp: !!r[10], created: r[4], pinSet: r[5], programme: programme_(r), archived: r[12] || "" }; });
}

/* ---------- web app ---------- */
// Tutor portal reads everything here (password needed).
function doGet(e) {
  // The explainer video links (no personal data), for the practice pages.
  if (e.parameter && e.parameter.videos) return json_({ videos: allVideos_().map(function (v) { return { key: v.key, url: v.url }; }) });
  if (!e.parameter || e.parameter.key !== TUTOR_PASSWORD) return json_({ error: "wrong-password" });
  try { cleanFinishedProgress_(); } catch (err) {}
  return json_({ results: allResults_(), students: allStudents_(), tasks: allTasks_(), notes: allNotes_(), plans: allPlans_(), parents: allParents_(), messages: allMessages_(), progress: allProgress_(), asks: allAsks_(), videos: allVideos_(), skillNotes: allSkillNotes_() });
}

function doPost(e) {
  let d = {}, a = "";
  try { d = JSON.parse(e.postData.contents); a = d.action || "result"; }
  catch (err) { problem_("?", "", "Couldn't read the request: " + err); return json_({ ok: false, error: "bad-request" }); }
  // Saving results and work in progress only lock the sheet for the quick writes, so Drive (working out) can't hold up everyone else.
  if (a === "result" || a === "saveProgress") {
    try { return json_(a === "result" ? saveResult_(d) : saveProgress_(d)); }
    catch (err) { problem_(a, d.student || d.studentId, err); return json_({ ok: false, error: String(err) }); }
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    if (a === "status") return json_(status_(d));
    if (a === "setPin") return json_(setPin_(d));
    if (a === "login") return json_(login_(d));
    if (a === "me") return json_(me_(d));
    if (a === "logout") return json_(logout_(d));
    if (a === "loginName") return json_(loginName_(d));
    if (a === "check") return json_(checkToken_(d.studentId, d.token) ? { ok: true } : { ok: false, error: "signed-out" });
    if (a === "setPassword") return json_(setPassword_(d));
    if (a === "changePin") return json_(changePin_(d));
    if (a === "getNote") return json_(getNote_(d));
    // Parents (signed in with their own name, password and PIN).
    if (a === "parentLogin") return json_(asParent_(function () { const r = loginName_(d); if (r.ok) { r.parentId = r.studentId; delete r.studentId; } return r; }));
    if (a === "parentMe") return json_(parentMe_(d));
    if (a === "parentSetPassword") return json_(asParent_(function () { return setPassword_({ studentId: d.parentId, token: d.token, password: d.password }); }));
    if (a === "parentChangePin") return json_(asParent_(function () { return changePin_({ studentId: d.parentId, token: d.token, pin: d.pin }); }));
    if (a === "parentLogout") return json_(asParent_(function () { return logout_({ studentId: d.parentId, token: d.token }); }));
    if (a === "parentNote") return json_(parentNote_(d));
    if (a === "parentSend") return json_(parentSend_(d));
    if (a === "ask") return json_(studentAsk_(d));
    if (a === "saveProgress") return json_(saveProgress_(d));
    if (a === "getProgress") return json_(getProgress_(d));
    if (a === "clearProgress") return json_(clearProgress_(d));
    // Tutor-only actions
    if (d.key !== TUTOR_PASSWORD) return json_({ ok: false, error: "wrong-password" });
    if (a === "addStudent") return json_(addStudent_(d));
    if (a === "resetPin") return json_(resetPin_(d));
    if (a === "removeStudent") return json_(removeStudent_(d));
    if (a === "archiveStudent") return json_(archiveStudent_(d));
    if (a === "renameStudent") return json_(renameStudent_(d));
    if (a === "renameParent") return json_(renameParent_(d));
    if (a === "deleteResults") return json_(deleteResults_(d));
    if (a === "setTask") return json_(setTask_(d));
    if (a === "deleteTask") return json_(deleteTask_(d));
    if (a === "saveNote") return json_(saveNote_(d));
    if (a === "savePlan") return json_(savePlan_(d));
    if (a === "setTemp") return json_(setTemp_(d));
    if (a === "setProgramme") return json_(setProgramme_(d));
    if (a === "addParent") return json_(addParent_(d));
    if (a === "setParentChildren") return json_(setParentChildren_(d));
    if (a === "setParentTemp") return json_(asParent_(function () { return setTemp_({ studentId: d.parentId, password: d.password, pin: d.pin, newPin: d.newPin }); }));
    if (a === "removeParent") return json_(removeParent_(d));
    if (a === "sendMessage") return json_(tutorSend_(d));
    if (a === "readMessages") return json_(tutorRead_(d));
    if (a === "replyAsk") return json_(replyAsk_(d));
    if (a === "saveVideo") return json_(saveVideo_(d));
    if (a === "saveSkillNote") return json_(saveSkillNote_(d));
    if (a === "deleteVideo") return json_(deleteVideo_(d));
    if (a === "deleteAsk") return json_(deleteAsk_(d));
    if (a === "deletePlan") return json_(deletePlan_(d));
    if (a === "getWorking") return json_(getWorking_(d));
    if (a === "deleteNote") return json_(deleteNote_(d));
    return json_({ ok: false, error: "unknown-action" });
  } catch (err) {
    problem_(a, d.student || d.studentId || "", err);
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}
// Something went wrong: note it on the "Problems" tab so it can be looked into. Never stops the reply.
function problem_(action, who, err) {
  try {
    sheet_("Problems", ["When", "Action", "Student", "What went wrong"]).appendRow([new Date(), String(action).slice(0, 40), safe_(who, 60), String(err && err.stack ? err.message || err : err).slice(0, 500)]);
  } catch (e) {}
}
// Run once from the script editor (choose checkSetup, then ▶ Run) to give the script the Google permissions it needs.
// It checks the spreadsheet, the Drive folder for working out and notes, and email for parent-message alerts.
function checkSetup() {
  const out = [];
  out.push("Spreadsheet: " + SpreadsheetApp.getActive().getName() + " ✓");
  out.push("Drive folder: " + notesFolder_().getName() + " ✓");
  out.push("Email alerts left today: " + MailApp.getRemainingDailyQuota() + " ✓");
  Logger.log(out.join("\n"));
  return out.join("\n");
}
// Run fn while holding the script lock (for the quick sheet writes).
function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try { return fn(); } finally { lock.releaseLock(); }
}

/* ---------- student actions ---------- */
function saveResult_(d) {
  const skills = (d.skills || []).slice(0, 80).map(function (s) {
    return { id: safe_(s.id, 80), name: safe_(s.name, 120), grade: Number(s.grade) || 0, right: Number(s.right) || 0, total: Number(s.total) || 0 };
  });
  // Results only count towards a student's account if their sign-in is valid.
  const st = checkToken_(d.studentId, d.token);
  const name = st ? clean_(st.r[1]) : d.student;
  const rid = randomId_(12);
  // 1. The results row, every time.
  const row = withLock_(function () {
    const sh = results_();
    sh.appendRow([
      new Date(), safe_(name, 60), safe_(d.topicTitle, 80), safe_(d.topic, 60), safe_(d.tier, 30), safe_(d.length, 20),
      Number(d.right) || 0, Number(d.total) || 0, d.total ? Math.round((100 * d.right) / d.total) + "%" : "",
      JSON.stringify(skills), safe_(d.report, 4000), new Date(Number(d.started) || Date.now()), new Date(Number(d.finished) || Date.now()),
      st ? String(d.studentId) : "", st ? safe_(d.taskId, 40) : "", "", rid,
    ]);
    return sh.getLastRow();
  });
  // The practice is finished, so it's no longer "in progress" (and a late in-progress save for this attempt is ignored).
  if (st && d.progressKey) {
    try { CacheService.getScriptCache().put(doneKey_(d.studentId, d.progressKey), String(Number(d.started) || ""), 21600); } catch (err) {}
    try { withLock_(function () { clearProgressRow_(String(d.studentId), String(d.progressKey).slice(0, 80)); }); } catch (err) { problem_("result (clear progress)", d.studentId, err); }
  }
  // 2. Working out from the ✏️ pad (signed-in students): saved to Drive, then linked to the row. A problem here never loses the results.
  if (st && d.working && d.working.length) {
    const working = [];
    try {
      const folder = notesFolder_();
      d.working.slice(0, 40).forEach(function (w) {
        const m = /^data:image\/(jpeg|png);base64,(.+)$/.exec(String(w.image || "")); if (!m) return;
        const f = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), "image/" + m[1], "working-" + rid + "-q" + (Number(w.q) || 0) + (m[1] === "png" ? ".png" : ".jpg")));
        working.push({ q: Number(w.q) || 0, label: safe_(w.label, 140), id: f.getId() });
      });
    } catch (err) { problem_("result (working out)", name, err); }
    if (working.length) withLock_(function () {
      const sh = results_();
      // The row may have moved if another result arrived: find it by its result ID.
      let r = row; if (clean_(sh.getRange(r, 17).getValue()) !== rid) { const ids = sh.getRange(2, 17, Math.max(1, sh.getLastRow() - 1), 1).getValues(); r = 0; for (let i = ids.length - 1; i >= 0; i--) if (clean_(ids[i][0]) === rid) { r = i + 2; break; } }
      if (r) sh.getRange(r, 16).setValue(JSON.stringify(working));
    });
  }
  return { ok: true, linked: !!st };
}
function status_(d) {
  const st = findStudent_(d.studentId); if (!st) return { ok: false, error: "no-student" };
  const locked = st.r[7] && new Date(st.r[7]).getTime() > Date.now();
  return { ok: true, name: clean_(st.r[1]), hasPin: !!st.r[2], hasPassword: !!st.r[9], locked: !!locked };
}
function setPin_(d) {
  const st = findStudent_(d.studentId); if (!st) return { ok: false, error: "no-student" };
  if (st.r[2]) return { ok: false, error: "pin-already-set" };
  const pin = String(d.pin || "");
  if (!/^\d{4,6}$/.test(pin)) return { ok: false, error: "bad-pin" };
  const pw = String(d.password || "");
  if (pw.length < PASSWORD_MIN || pw.length > 100) return { ok: false, error: "bad-password" };
  const salt = randomId_(16);
  st.sh.getRange(st.row, 3, 1, 4).setValues([[hash_(salt + pin), salt, st.r[4] || new Date(), new Date()]]);
  st.sh.getRange(st.row, 10, 1, 2).setValues([[pwHash_(salt, pw), ""]]);
  st.sh.getRange(st.row, 7, 1, 2).setValues([[0, ""]]);
  st.r[8] = "[]";
  return { ok: true, name: clean_(st.r[1]), token: newSession_(st, !!d.remember) };
}
function login_(d) {
  const st = findStudent_(d.studentId); if (!st) return { ok: false, error: "no-student" };
  if (archived_(st)) return { ok: false, error: "archived" };
  if (!st.r[2]) return { ok: false, error: "no-pin" };
  const lockedUntil = st.r[7] ? new Date(st.r[7]).getTime() : 0;
  if (lockedUntil > Date.now()) return { ok: false, error: "locked", minutes: Math.ceil((lockedUntil - Date.now()) / 60000) };
  if (hash_(String(st.r[3]) + String(d.pin || "")) !== String(st.r[2])) {
    const tries = (Number(st.r[6]) || 0) + 1;
    if (tries >= MAX_TRIES) { st.sh.getRange(st.row, 7, 1, 2).setValues([[0, new Date(Date.now() + LOCK_MINUTES * 60000)]]); return { ok: false, error: "locked", minutes: LOCK_MINUTES }; }
    st.sh.getRange(st.row, 7).setValue(tries);
    return { ok: false, error: "wrong-pin", triesLeft: MAX_TRIES - tries };
  }
  st.sh.getRange(st.row, 7, 1, 2).setValues([[0, ""]]);
  return { ok: true, name: clean_(st.r[1]), token: newSession_(st, !!d.remember), mustChange: mustChange_(st.r) };
}
// Students who set up a PIN before passwords existed choose one once they're signed in.
function setPassword_(d) {
  const st = checkToken_(d.studentId, d.token); if (!st) return { ok: false, error: "signed-out" };
  const pw = String(d.password || "");
  if (pw.length < PASSWORD_MIN || pw.length > 100) return { ok: false, error: "bad-password" };
  if (pwHash_(String(st.r[3]), pw) === String(st.r[9])) return { ok: false, error: "same-password" };
  st.sh.getRange(st.row, 10).setValue(pwHash_(String(st.r[3]), pw));
  const t = temp_(st.r);
  if (t && t.pin) { st.sh.getRange(st.row, 11).setValue(JSON.stringify({ pin: true, exp: t.exp, pwDone: true })); return { ok: true, mustChange: "pin" }; }
  st.sh.getRange(st.row, 11).setValue("");
  return { ok: true };
}
// After a temporary PIN: the student chooses their own (needs a valid sign-in).
function changePin_(d) {
  const st = checkToken_(d.studentId, d.token); if (!st) return { ok: false, error: "signed-out" };
  const pin = String(d.pin || "");
  if (!/^\d{4,6}$/.test(pin)) return { ok: false, error: "bad-pin" };
  if (hash_(String(st.r[3]) + pin) === String(st.r[2])) return { ok: false, error: "same-pin" };
  st.sh.getRange(st.row, 3).setValue(hash_(String(st.r[3]) + pin));
  const t = temp_(st.r);
  st.sh.getRange(st.row, 11).setValue(t && !t.pwDone ? JSON.stringify({ pin: false, exp: t.exp }) : "");
  return { ok: true, mustChange: t && !t.pwDone ? "password" : "" };
}
function temp_(r) { try { return r[10] ? JSON.parse(r[10]) : null; } catch (e) { return null; } }
// What the student must change before using the site: "", "password", "pin" or "both".
function mustChange_(r) { const t = temp_(r); if (!t) return ""; if (t.pwDone) return "pin"; return t.pin ? "both" : "password"; }
// Tutor: give a student a temporary password (and a temporary PIN if they haven't got one, or if asked).
// They sign in on the sign-in page with it, and must choose their own straight away. Lasts 14 days.
function setTemp_(d) {
  const st = findStudent_(d.studentId); if (!st) return { ok: false, error: "no-student" };
  const pw = String(d.password || ""); if (pw.length < PASSWORD_MIN) return { ok: false, error: "bad-password" };
  const newPin = !st.r[2] || d.newPin;
  const pin = String(d.pin || "");
  if (newPin && !/^\d{4,6}$/.test(pin)) return { ok: false, error: "bad-pin" };
  const salt = st.r[3] ? String(st.r[3]) : randomId_(16);
  if (newPin) st.sh.getRange(st.row, 3, 1, 4).setValues([[hash_(salt + pin), salt, st.r[4] || new Date(), new Date()]]);
  st.sh.getRange(st.row, 7, 1, 2).setValues([[0, ""]]);
  st.sh.getRange(st.row, 10, 1, 2).setValues([[pwHash_(salt, pw), JSON.stringify({ pin: !!newPin, exp: Date.now() + 14 * 864e5 })]]);
  return { ok: true, newPin: !!newPin };
}
// The sign-in page: name + password + PIN (no personal link needed).
function loginName_(d) {
  const name = String(d.name || "").trim().toLowerCase(), pw = String(d.password || ""), pin = String(d.pin || "");
  if (!name || !pw || !pin) return { ok: false, error: "no-match" };
  const sh = accounts_(), rows = rows_(sh), now = Date.now();
  const cands = [];
  for (let i = 0; i < rows.length; i++) if (clean_(rows[i][1]).trim().toLowerCase() === name && rows[i][2] && rows[i][9]) cands.push({ sh: sh, row: i + 2, r: rows[i] });
  if (!cands.length) return { ok: false, error: "no-match" };
  if (cands.every(function (st) { return archived_(st); })) return { ok: false, error: "archived" };
  for (let i = cands.length - 1; i >= 0; i--) if (archived_(cands[i])) cands.splice(i, 1);
  const open = cands.filter(function (st) { return !(st.r[7] && new Date(st.r[7]).getTime() > now); });
  if (!open.length) { const until = Math.min.apply(null, cands.map(function (st) { return new Date(st.r[7]).getTime(); })); return { ok: false, error: "locked", minutes: Math.ceil((until - now) / 60000) }; }
  for (let i = 0; i < open.length; i++) {
    const st = open[i], salt = String(st.r[3]);
    if (hash_(salt + pin) === String(st.r[2]) && pwHash_(salt, pw) === String(st.r[9])) {
      const t = temp_(st.r);
      if (t && t.exp < now) return { ok: false, error: "temp-expired" };
      st.sh.getRange(st.row, 7, 1, 2).setValues([[0, ""]]);
      return { ok: true, studentId: clean_(st.r[0]), name: clean_(st.r[1]), token: newSession_(st, !!d.remember), mustChange: mustChange_(st.r) };
    }
  }
  let left = MAX_TRIES, locked = false;
  open.forEach(function (st) {
    const tries = (Number(st.r[6]) || 0) + 1;
    if (tries >= MAX_TRIES) { st.sh.getRange(st.row, 7, 1, 2).setValues([[0, new Date(now + LOCK_MINUTES * 60000)]]); locked = true; }
    else { st.sh.getRange(st.row, 7).setValue(tries); left = Math.min(left, MAX_TRIES - tries); }
  });
  return locked ? { ok: false, error: "locked", minutes: LOCK_MINUTES } : { ok: false, error: "no-match", triesLeft: left };
}
function pwHash_(salt, pw) { return hash_(salt + "|password|" + pw); }
function logout_(d) {
  const st = checkToken_(d.studentId, d.token); if (!st) return { ok: true };
  const h = hash_(String(d.token));
  st.sh.getRange(st.row, 9).setValue(JSON.stringify(sessions_(st).filter(function (s) { return s.h !== h; })));
  return { ok: true };
}
function me_(d) {
  const st = checkToken_(d.studentId, d.token); if (!st) return { ok: false, error: "signed-out" };
  const sid = String(d.studentId);
  try { cleanFinishedProgress_(sid); } catch (err) {}
  return { ok: true, name: clean_(st.r[1]), hasPassword: !!st.r[9], mustChange: mustChange_(st.r), programme: programme_(st.r),
    results: allResults_().filter(function (r) { return r.studentId === sid; }),
    tasks: allTasks_().filter(function (t) { return t.studentId === sid; }),
    notes: allNotes_().filter(function (n) { return n.studentId === sid; }),
    questions: studentAsks_(sid),
    lessons: studentLessons_(sid),
    progress: allProgress_().filter(function (x) { return x.studentId === sid; }) };
}

/* ---------- tutor actions ---------- */
function addStudent_(d) {
  const name = String(d.name || "").trim(); if (!name) return { ok: false, error: "no-name" };
  // Names must be different, because students sign in with their name.
  if (rows_(students_()).some(function (r) { return clean_(r[1]).trim().toLowerCase() === name.toLowerCase(); })) return { ok: false, error: "same-name" };
  const id = randomId_(12);
  students_().appendRow([id, safe_(name, 40), "", "", new Date(), "", 0, "", "[]", "", "", ""]);
  return { ok: true, id: id, name: name };
}
function resetPin_(d) {
  const st = findStudent_(d.studentId); if (!st) return { ok: false, error: "no-student" };
  st.sh.getRange(st.row, 3, 1, 9).setValues([["", "", st.r[4], "", 0, "", "[]", "", ""]]);
  return { ok: true };
}
// Archive (tutoring finished) or restore a student. Archiving signs them out everywhere; nothing is deleted.
function archiveStudent_(d) {
  const st = findStudent_(d.studentId); if (!st) return { ok: false, error: "no-student" };
  if (d.archive === false) { st.sh.getRange(st.row, 13).setValue(""); return { ok: true }; }
  st.sh.getRange(st.row, 13).setValue(new Date());
  st.sh.getRange(st.row, 9).setValue("[]");
  return { ok: true };
}
function removeStudent_(d) {
  const st = findStudent_(d.studentId); if (!st) return { ok: false, error: "no-student" };
  const name = clean_(st.r[1]);
  let removed = 0;
  if (d.deleteResults) {
    removed = deleteResults_({ studentId: d.studentId, name: name }).removed;
    allNotes_().forEach(function (n) { if (n.studentId === String(d.studentId)) deleteNote_({ noteId: n.id }); });
  }
  // Their tasks, lesson plans, questions and unfinished practice go too.
  allAsks_().forEach(function (q) { if (q.studentId === String(d.studentId)) deleteAsk_({ id: q.id }); });
  allPlans_().forEach(function (p) { if (p.studentId === String(d.studentId)) deletePlan_({ id: p.id }); });
  rows_(progress_()).forEach(function (r) { if (clean_(r[0]) === String(d.studentId)) clearProgressRow_(String(d.studentId), clean_(r[1])); });
  const tsh = tasks_(), trows = rows_(tsh);
  for (let i = trows.length - 1; i >= 0; i--) if (String(trows[i][1]) === String(d.studentId)) tsh.deleteRow(i + 2);
  st.sh.deleteRow(findStudent_(d.studentId).row);
  return { ok: true, removed: removed };
}
// Delete results: every row whose Student ID is in studentIds, plus rows with no Student ID whose name is in names.
// (Accepts the older single studentId/name too.)
function deleteResults_(d) {
  const sh = results_(), rows = rows_(sh);
  const sids = [].concat(d.studentIds || [], d.studentId || []).map(function (x) { return String(x); }).filter(String);
  const names = [].concat(d.names || [], d.name || []).map(function (x) { return String(x).trim().toLowerCase(); }).filter(String);
  let removed = 0;
  for (let i = rows.length - 1; i >= 0; i--) {
    const rSid = clean_(rows[i][13]).trim(), rName = clean_(rows[i][1]).trim().toLowerCase();
    if ((rSid && sids.indexOf(rSid) >= 0) || (!rSid && names.indexOf(rName) >= 0)) { trashWorking_(rows[i]); sh.deleteRow(i + 2); removed++; }
  }
  return { ok: true, removed: removed };
}
function setTask_(d) {
  if (!findStudent_(d.studentId)) return { ok: false, error: "no-student" };
  const id = randomId_(10);
  tasks_().appendRow([id, String(d.studentId), safe_(d.title, 120), safe_(d.set, 60), safe_(d.setTitle, 80), safe_(d.tier, 20), safe_(d.length, 20), d.due ? "'" + String(d.due).slice(0, 10) : "", safe_(d.note, 300), new Date(), d.feedback === "end" ? "end" : ""]);
  return { ok: true, id: id };
}
function deleteTask_(d) {
  const sh = tasks_(), rows = rows_(sh);
  for (let i = 0; i < rows.length; i++) if (String(rows[i][0]) === String(d.taskId)) { sh.deleteRow(i + 2); return { ok: true }; }
  return { ok: false, error: "no-task" };
}

/* ---------- whiteboard notes ---------- */
function allNotes_() {
  return rows_(notes_()).map(function (r) {
    return { id: clean_(r[0]), studentId: clean_(r[1]), title: clean_(r[2]), pages: Number(r[3]) || 0, created: r[5] };
  });
}
function notesFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("NOTES_FOLDER");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder("SKP whiteboard notes");
  props.setProperty("NOTES_FOLDER", f.getId());
  return f;
}
function findNote_(noteId) {
  const sh = notes_(), rows = rows_(sh);
  for (let i = 0; i < rows.length; i++) if (clean_(rows[i][0]) === String(noteId)) return { sh: sh, row: i + 2, r: rows[i] };
  return null;
}
function saveNote_(d) {
  if (!findStudent_(d.studentId)) return { ok: false, error: "no-student" };
  const pages = (d.pages || []).slice(0, 30);
  if (!pages.length) return { ok: false, error: "no-pages" };
  const id = randomId_(12), folder = notesFolder_(), files = [];
  pages.forEach(function (url, i) {
    const m = /^data:image\/(jpeg|png);base64,(.+)$/.exec(String(url)); if (!m) return;
    const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), "image/" + m[1], id + "-page" + (i + 1) + (m[1] === "png" ? ".png" : ".jpg"));
    files.push(folder.createFile(blob).getId());
  });
  if (!files.length) return { ok: false, error: "no-pages" };
  notes_().appendRow([id, String(d.studentId), safe_(d.title || "Lesson notes", 100), files.length, JSON.stringify(files), new Date()]);
  return { ok: true, id: id, pages: files.length };
}
// Students can open their own notes (valid sign-in); the tutor can open any note.
function getNote_(d) {
  const n = findNote_(d.noteId); if (!n) return { ok: false, error: "no-note" };
  const owner = clean_(n.r[1]);
  const tutor = d.key === TUTOR_PASSWORD;
  if (!tutor && !(String(d.studentId) === owner && checkToken_(d.studentId, d.token))) return { ok: false, error: "signed-out" };
  let ids = []; try { ids = JSON.parse(n.r[4] || "[]"); } catch (e) {}
  const pages = ids.map(function (fid) {
    try { const b = DriveApp.getFileById(fid).getBlob(); return "data:" + b.getContentType() + ";base64," + Utilities.base64Encode(b.getBytes()); } catch (e) { return null; }
  }).filter(Boolean);
  return { ok: true, title: clean_(n.r[2]), created: n.r[5], pages: pages };
}
function deleteNote_(d) {
  const n = findNote_(d.noteId); if (!n) return { ok: false, error: "no-note" };
  let ids = []; try { ids = JSON.parse(n.r[4] || "[]"); } catch (e) {}
  ids.forEach(function (fid) { try { DriveApp.getFileById(fid).setTrashed(true); } catch (e) {} });
  n.sh.deleteRow(n.row);
  return { ok: true };
}

/* ---------- students' working out ---------- */
function workingList_(r) { try { return JSON.parse(r[15] || "[]") || []; } catch (e) { return []; } }
function trashWorking_(r) { workingList_(r).forEach(function (w) { try { DriveApp.getFileById(w.id).setTrashed(true); } catch (e) {} }); }
// Tutor only: the pictures of a student's working out for one result.
function getWorking_(d) {
  if (!d.resultId) return { ok: false, error: "no-result" };
  const rows = rows_(results_());
  for (let i = 0; i < rows.length; i++) {
    if (clean_(rows[i][16]) !== String(d.resultId)) continue;
    const pages = workingList_(rows[i]).map(function (w) {
      try { const b = DriveApp.getFileById(w.id).getBlob(); return "data:" + b.getContentType() + ";base64," + Utilities.base64Encode(b.getBytes()); } catch (e) { return null; }
    }).filter(Boolean);
    return { ok: true, title: clean_(rows[i][1]) + " · " + clean_(rows[i][2]), created: rows[i][12], pages: pages };
  }
  return { ok: false, error: "no-result" };
}

/* ---------- unfinished practice, so students can carry on from another device ---------- */
function findProgress_(sid, key) {
  const sh = progress_(), rows = rows_(sh);
  for (let i = 0; i < rows.length; i++) if (clean_(rows[i][0]) === sid && clean_(rows[i][1]) === key) return { sh: sh, row: i + 2, r: rows[i] };
  return null;
}
// Unfinished practice (one row per student and practice), for the student's page and the tutor portal.
function allProgress_() {
  return rows_(progress_()).map(function (r) {
    return { studentId: clean_(r[0]), key: clean_(r[1]), title: clean_(r[2]), answered: Number(r[3]) || 0, total: Number(r[4]) || 0, updated: r[5], right: Number(r[7]) || 0, taskId: clean_(r[8]), report: clean_(r[9]) };
  });
}
const doneKey_ = (sid, key) => ("done:" + sid + ":" + String(key).slice(0, 80)).slice(0, 240);
// True if this attempt (same start time) has already been finished and its results saved.
function finishedAttempt_(sid, key, started) {
  try { const v = CacheService.getScriptCache().get(doneKey_(sid, key)); return !!v && v === String(Number(started) || ""); } catch (e) { return false; }
}
// Tidy up: practice that was answered to the end and has a finished result after it isn't "in progress" any more.
function cleanFinishedProgress_(onlySid) {
  const ps = progress_(), prow = rows_(ps);
  const full = []; prow.forEach(function (r, i) { const t = Number(r[4]) || 0; if (t && Number(r[3]) >= t && (!onlySid || clean_(r[0]) === onlySid)) full.push(i); });
  if (!full.length) return;
  const res = rows_(results_());
  for (let j = full.length - 1; j >= 0; j--) {
    const r = prow[full[j]], sid = clean_(r[0]), title = clean_(r[2]), upd = new Date(r[5]).getTime() || 0;
    const done = res.some(function (x) { return clean_(x[13]) === sid && clean_(x[2]) === title && (new Date(x[12]).getTime() || new Date(x[0]).getTime() || 0) >= upd - 30 * 60000; });
    if (done) withLock_(function () { clearProgressRow_(sid, clean_(r[1])); });
  }
}
function saveProgress_(d) {
  if (!checkToken_(d.studentId, d.token)) return { ok: false, error: "signed-out" };
  const sid = String(d.studentId), key = String(d.key || "").slice(0, 80), data = String(d.data || "");
  if (!key || !data) return { ok: false, error: "nothing" };
  if (d.started && finishedAttempt_(sid, key, d.started)) return { ok: true, finished: true };
  if (data.length > 3000000) return { ok: false, error: "too-big" };
  const p0 = findProgress_(sid, key);
  let fileId = p0 ? clean_(p0.r[6]) : "";
  // The saved answers go in a Drive file (so another device can carry on). If Drive fails, the progress row is still saved.
  try { if (fileId) DriveApp.getFileById(fileId).setContent(data); else throw 0; }
  catch (e) { try { fileId = notesFolder_().createFile("progress-" + sid + "-" + key + ".json", data, "application/json").getId(); } catch (err) { problem_("saveProgress (Drive)", sid, err); } }
  withLock_(function () {
    if (d.started && finishedAttempt_(sid, key, d.started)) return; // finished while this was saving
    const p = findProgress_(sid, key);
    const row = [sid, safe_(key, 80), safe_(d.title, 80), Number(d.answered) || 0, Number(d.total) || 0, new Date(), fileId, Number(d.right) || 0, safe_(d.taskId, 40), safe_(d.report, 4000)];
    if (p) p.sh.getRange(p.row, 1, 1, row.length).setValues([row]); else progress_().appendRow(row);
  });
  return { ok: true };
}
function getProgress_(d) {
  if (!checkToken_(d.studentId, d.token)) return { ok: false, error: "signed-out" };
  const p = findProgress_(String(d.studentId), String(d.key || ""));
  if (!p) return { ok: true, data: null };
  try { return { ok: true, data: DriveApp.getFileById(clean_(p.r[6])).getBlob().getDataAsString(), updated: p.r[5] }; }
  catch (e) { return { ok: true, data: null }; }
}
function clearProgressRow_(sid, key) {
  const p = findProgress_(sid, key); if (!p) return;
  try { DriveApp.getFileById(clean_(p.r[6])).setTrashed(true); } catch (e) {}
  p.sh.deleteRow(p.row);
}
function clearProgress_(d) {
  if (!checkToken_(d.studentId, d.token)) return { ok: false, error: "signed-out" };
  clearProgressRow_(String(d.studentId), String(d.key || ""));
  return { ok: true };
}

/* ---------- lessons on the student's page: from 24 hours before, plus the last 60 days (for revision) ---------- */
// Only what's for the student: date, time, focus, skills, homework, and your key points for those skills. Never your notes or "how it went".
function studentLessons_(sid) {
  const now = new Date(), notes = {};
  allSkillNotes_().forEach(function (n) { notes[n.key] = n.text; });
  return allPlans_().filter(function (p) {
    if (p.studentId !== sid || !p.date || !(p.skills || []).length) return false;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.date), t = /^(\d{1,2}):(\d{2})/.exec(p.time || "") || [0, 0, 0];
    if (!m) return false;
    const start = new Date(+m[1], +m[2] - 1, +m[3], +t[1], +t[2]), ms = start.getTime() - now.getTime();
    return ms <= 24 * 3600000 && ms >= -60 * 24 * 3600000;
  }).map(function (p) {
    const key = {}; p.skills.forEach(function (k) { if (notes[k]) key[k] = notes[k]; });
    return { id: p.id, date: p.date, time: p.time, length: p.length, focus: p.focus, skills: p.skills, homework: (p.plan && p.plan.homework) || "", keyPoints: key };
  }).sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); }).slice(0, 20);
}

/* ---------- key points for a skill (yours, written in the planner; they go on every crib sheet for that skill) ---------- */
const SKILLNOTE_HEADERS = ["Skill", "Key points", "Updated"];
const skillNotes_ = () => sheet_("Key points", SKILLNOTE_HEADERS);
function allSkillNotes_() { return rows_(skillNotes_()).map(function (r) { return { key: clean_(r[0]), text: clean_(r[1]), updated: r[2] }; }).filter(function (n) { return n.key && n.text; }); }
function saveSkillNote_(d) {
  const key = String(d.skill || ""), text = cleanText_(d.text).slice(0, 1500);
  if (!/^[a-z0-9-]+:[a-z0-9]+$/.test(key)) return { ok: false, error: "bad-skill" };
  return withLock_(function () {
    const sh = skillNotes_(), rows = rows_(sh);
    for (let i = 0; i < rows.length; i++) if (clean_(rows[i][0]) === key) { if (text) sh.getRange(i + 2, 2, 1, 2).setValues([[safe_(text, 1500), new Date()]]); else sh.deleteRow(i + 2); return { ok: true }; }
    if (text) sh.appendRow([key, safe_(text, 1500), new Date()]);
    return { ok: true };
  });
}

/* ---------- lesson planner ---------- */
function allPlans_() {
  return rows_(plans_()).map(function (r) {
    let skills = [], plan = {}; try { skills = JSON.parse(r[4] || "[]"); } catch (e) {} try { plan = JSON.parse(r[12] || "{}"); } catch (e) {}
    return { id: clean_(r[0]), studentId: clean_(r[1]), date: clean_(r[2]), time: clean_(r[3]), skills: skills, notes: clean_(r[5]), done: r[6] === true || r[6] === "TRUE" || r[6] === "yes", focus: clean_(r[8]),
      name: clean_(r[9]), length: Number(r[10]) || 0, place: clean_(r[11]), plan: plan, reflection: clean_(r[13]), series: clean_(r[14]) };
  });
}
// A lesson: for a student with an account (studentId), or anyone else by name (e.g. a student who doesn't use the practice site).
// The tutor portal's planner and the SKP Planner app both save here; fields a caller leaves out keep their saved values.
function savePlan_(d) {
  const sid = String(d.studentId || "");
  if (sid ? !findStudent_(sid) : !String(d.name || "").trim()) return { ok: false, error: "no-student" };
  const id = String(d.id || "") || randomId_(10);
  const sh = plans_(), rows = rows_(sh);
  let at = -1; for (let i = 0; i < rows.length; i++) if (clean_(rows[i][0]) === id) { at = i; break; }
  const old = at >= 0 ? rows[at] : [];
  const keep = (v, i, make) => (v === undefined ? (old[i] === undefined ? "" : old[i]) : make(v));
  const plan = d.plan === undefined ? undefined : JSON.stringify(Object.keys(d.plan || {}).slice(0, 12).reduce(function (o, k) { o[String(k).slice(0, 30)] = String(d.plan[k] == null ? "" : d.plan[k]).slice(0, 4000); return o; }, {}));
  const row = [id, sid, "'" + String(d.date || "").slice(0, 10), "'" + String(d.time || "").slice(0, 5),
    keep(d.skills, 4, function (v) { return JSON.stringify((v || []).slice(0, 20).map(function (k) { return String(k).slice(0, 100); })); }),
    keep(d.notes, 5, function (v) { return safe_(v, 2000); }), d.done ? "yes" : "", new Date(),
    keep(d.focus, 8, function (v) { return safe_(v, 200); }), sid ? "" : safe_(d.name, 60),
    keep(d.length, 10, function (v) { return Math.max(0, Math.min(600, Number(v) || 0)) || ""; }), keep(d.place, 11, function (v) { return safe_(v, 60); }),
    plan === undefined ? (old[12] === undefined ? "" : old[12]) : plan, keep(d.reflection, 13, function (v) { return safe_(v, 2000); }), keep(d.series, 14, function (v) { return safe_(v, 20); })];
  if (at >= 0) { sh.getRange(at + 2, 1, 1, row.length).setValues([row]); return { ok: true, id: id }; }
  sh.appendRow(row);
  return { ok: true, id: id };
}
function deletePlan_(d) {
  const sh = plans_(), rows = rows_(sh);
  for (let i = 0; i < rows.length; i++) if (clean_(rows[i][0]) === String(d.id)) { sh.deleteRow(i + 2); return { ok: true }; }
  return { ok: false, error: "no-plan" };
}

/* ---------- KS3 or GCSE (KS4) programme, plus the Arithmetic programme alongside it: which unit a student is on ---------- */
function programme_(r) { try { return r[11] ? JSON.parse(r[11]) : null; } catch (e) { return null; } }
function setProgramme_(d) {
  const st = findStudent_(d.studentId); if (!st) return { ok: false, error: "no-student" };
  const p = d.programme, old = programme_(st.r) || {}, since = new Date().toISOString().slice(0, 10);
  // The Arithmetic programme sits alongside the main one (KS3 or GCSE) as "ar"; each can be set or taken off on its own.
  const keepAr = old.ar ? { ar: old.ar } : {};
  const save = function (obj) { st.sh.getRange(st.row, 12).setValue(Object.keys(obj).length ? JSON.stringify(obj) : ""); return { ok: true }; };
  const main = old.course ? (function () { const m = {}; Object.keys(old).forEach(function (k) { if (k !== "ar") m[k] = old[k]; }); return m; })() : {};
  if (d.which === "ar") {
    if (!p) return save(main);
    const u = String(p.unit || "");
    if (!/^(int|dec|frac|mix)-\d+$/.test(u)) return { ok: false, error: "bad-programme" };
    main.ar = { unit: u, since: old.ar && old.ar.unit === u ? old.ar.since : since };
    return save(main);
  }
  if (!p) return save(keepAr);
  const course = p.course === "ks4" ? "ks4" : "ks3", unit = String(p.unit || "");
  if (course === "ks3") {
    const year = Number(p.year);
    if ([7, 8, 9].indexOf(year) < 0 || !/^y[789]-(au|sp|su)-\d+$/.test(unit)) return { ok: false, error: "bad-programme" };
    return save(Object.assign({ course: "ks3", year: year, unit: unit, since: since }, keepAr));
  }
  const m = /^(?:([fh])(1[01])|r)-(au|sp|su)-\d+$/.exec(unit);
  if (!m) return { ok: false, error: "bad-programme" };
  const route = m[1] === "f" ? "Foundation" : m[1] === "h" ? "Higher" : "Resit";
  return save(Object.assign({ course: "ks4", route: route, year: m[2] ? Number(m[2]) : "Resit", unit: unit, since: since }, keepAr));
}

/* ---------- parents: read-only view of their children's progress ---------- */
function children_(r) { try { return JSON.parse(r[11] || "[]") || []; } catch (e) { return []; } }
function allParents_() {
  return rows_(parents_()).map(function (r) { return { id: clean_(r[0]), name: clean_(r[1]), children: children_(r), hasPin: !!r[2], hasPassword: !!r[9], temp: !!r[10] }; });
}
function cleanChildren_(ids) {
  const known = allStudents_().map(function (x) { return x.id; });
  return (ids || []).map(String).filter(function (id, i, a) { return known.indexOf(id) >= 0 && a.indexOf(id) === i; }).slice(0, 10);
}
function addParent_(d) {
  const name = String(d.name || "").trim(); if (!name) return { ok: false, error: "no-name" };
  if (rows_(parents_()).some(function (r) { return clean_(r[1]).trim().toLowerCase() === name.toLowerCase(); })) return { ok: false, error: "same-name" };
  const kids = cleanChildren_(d.studentIds); if (!kids.length) return { ok: false, error: "no-children" };
  const id = "P" + randomId_(11);
  parents_().appendRow([id, safe_(name, 60), "", "", new Date(), "", 0, "", "[]", "", "", JSON.stringify(kids)]);
  return { ok: true, id: id, name: name };
}
// Rename a student (fixing a spelling). The new name goes on their past results and questions too, and it's the
// name they sign in with from now on. Names must stay different, because students and parents sign in with them.
function renameStudent_(d) {
  const name = String(d.name || "").trim(); if (!name) return { ok: false, error: "no-name" };
  const st = findStudent_(d.studentId); if (!st) return { ok: false, error: "no-student" };
  const sid = String(d.studentId), low = name.toLowerCase();
  if (rows_(students_()).some(function (r) { return clean_(r[0]) !== sid && clean_(r[1]).trim().toLowerCase() === low; })) return { ok: false, error: "same-name" };
  return withLock_(function () {
    st.sh.getRange(st.row, 2).setValue(safe_(name, 40));
    const rs = results_(), rr = rows_(rs);
    for (let i = 0; i < rr.length; i++) if (clean_(rr[i][13]) === sid) rs.getRange(i + 2, 2).setValue(safe_(name, 40));
    const qs = asks_(), qr = rows_(qs);
    for (let i = 0; i < qr.length; i++) if (clean_(qr[i][1]) === sid) qs.getRange(i + 2, 3).setValue(safe_(name, 40));
    return { ok: true, name: name };
  });
}
function renameParent_(d) {
  const name = String(d.name || "").trim(); if (!name) return { ok: false, error: "no-name" };
  const pa = findParent_(d.parentId); if (!pa) return { ok: false, error: "no-parent" };
  if (rows_(parents_()).some(function (r) { return clean_(r[0]) !== String(d.parentId) && clean_(r[1]).trim().toLowerCase() === name.toLowerCase(); })) return { ok: false, error: "same-name" };
  pa.sh.getRange(pa.row, 2).setValue(safe_(name, 60));
  return { ok: true, name: name };
}
function findParent_(id) { return asParent_(function () { return findStudent_(id); }); }
function setParentChildren_(d) {
  const p = findParent_(d.parentId); if (!p) return { ok: false, error: "no-parent" };
  const kids = cleanChildren_(d.studentIds); if (!kids.length) return { ok: false, error: "no-children" };
  p.sh.getRange(p.row, 12).setValue(JSON.stringify(kids));
  return { ok: true };
}
function removeParent_(d) {
  const p = findParent_(d.parentId); if (!p) return { ok: false, error: "no-parent" };
  deleteMessages_(String(d.parentId));
  p.sh.deleteRow(p.row);
  return { ok: true };
}
function parentMe_(d) {
  const p = asParent_(function () { return checkToken_(d.parentId, d.token); }); if (!p) return { ok: false, error: "signed-out" };
  const kids = children_(p.r), results = allResults_(), tasks = allTasks_(), notes = allNotes_();
  const children = kids.map(function (sid) {
    const st = findStudent_(sid); if (!st || archived_(st)) return null;
    return { id: sid, name: clean_(st.r[1]), programme: programme_(st.r),
      results: results.filter(function (r) { return r.studentId === sid; }).map(function (r) {
        return { topic: r.topic, topicTitle: r.topicTitle, tier: r.tier, right: r.right, total: r.total, skills: r.skills, finished: r.finished, taskId: r.taskId };
      }),
      tasks: tasks.filter(function (t) { return t.studentId === sid; }),
      notes: notes.filter(function (n) { return n.studentId === sid; }) };
  }).filter(Boolean);
  return { ok: true, name: clean_(p.r[1]), mustChange: mustChange_(p.r), children: children, messages: parentThread_(clean_(p.r[0])) };
}
function parentNote_(d) {
  const p = asParent_(function () { return checkToken_(d.parentId, d.token); }); if (!p) return { ok: false, error: "signed-out" };
  const n = findNote_(d.noteId); if (!n || children_(p.r).indexOf(clean_(n.r[1])) < 0) return { ok: false, error: "no-note" };
  return getNote_({ key: TUTOR_PASSWORD, noteId: d.noteId });
}

/* ---------- explainer videos: a video link for a skill ("topic:skill"), shown to students on that skill ---------- */
const VIDEO_HEADERS = ["Skill", "Skill name", "Video link", "Added"];
const videos_ = () => sheet_("Videos", VIDEO_HEADERS);
function allVideos_() { return rows_(videos_()).map(function (r) { return { key: clean_(r[0]), name: clean_(r[1]), url: clean_(r[2]), added: r[3] }; }).filter(function (v) { return v.key && v.url; }); }
function saveVideo_(d) {
  const key = String(d.skill || ""), url = String(d.url || "").trim();
  if (!/^[a-z0-9-]+:[a-z0-9]+$/.test(key)) return { ok: false, error: "bad-skill" };
  if (!/^https:\/\/[^\s<>"']+$/.test(url) || url.length > 500) return { ok: false, error: "bad-link" };
  return withLock_(function () {
    const sh = videos_(), rows = rows_(sh), row = [key, safe_(d.name, 120), url, new Date()];
    for (let i = 0; i < rows.length; i++) if (clean_(rows[i][0]) === key) { sh.getRange(i + 2, 1, 1, 4).setValues([row]); return { ok: true }; }
    sh.appendRow(row); return { ok: true };
  });
}
function deleteVideo_(d) {
  const sh = videos_(), rows = rows_(sh);
  for (let i = rows.length - 1; i >= 0; i--) if (clean_(rows[i][0]) === String(d.skill)) sh.deleteRow(i + 2);
  return { ok: true };
}

/* ---------- questions from students ("Ask my tutor" on a practice question) ---------- */
const ASK_HEADERS = ["Question ID", "Student ID", "Student", "Topic", "Skill", "The question", "Their answer so far", "Their message", "Asked", "Your reply", "Replied", "Reply seen", "Question link", "Dealt with"];
const asks_ = () => sheet_("Student questions", ASK_HEADERS);
function askRow_(r) {
  return { id: clean_(r[0]), studentId: clean_(r[1]), student: clean_(r[2]), topic: clean_(r[3]), skill: clean_(r[4]), question: clean_(r[5]), answer: clean_(r[6]),
    text: clean_(r[7]), asked: r[8], reply: clean_(r[9]), replied: r[10] || "", seen: !!r[11], link: clean_(r[12]), done: !!r[13] };
}
function allAsks_() { return rows_(asks_()).map(askRow_).slice(-500); }
// A student's questions. Showing them marks your replies as seen (the list returned still says which were new).
function studentAsks_(sid) {
  const sh = asks_(), rows = rows_(sh), out = [];
  for (let i = 0; i < rows.length; i++) {
    if (clean_(rows[i][1]) !== sid) continue;
    const q = askRow_(rows[i]); delete q.link; out.push(q);
    if ((q.reply || q.done) && !q.seen) sh.getRange(i + 2, 12).setValue(new Date());
  }
  return out.slice(-30);
}
function studentAsk_(d) {
  const st = checkToken_(d.studentId, d.token); if (!st) return { ok: false, error: "signed-out" };
  const sid = clean_(st.r[0]), name = clean_(st.r[1]);
  const link = /^https?:\/\/\S+$/.test(String(d.link || "")) && String(d.link).length < 6000 ? String(d.link) : "";
  // One email per student until you've dealt with their questions (no flood of emails).
  const waiting = rows_(asks_()).some(function (r) { return clean_(r[1]) === sid && !r[9] && !r[13]; });
  asks_().appendRow([randomId_(12), sid, safe_(name, 40), safe_(d.topic, 120), safe_(d.skill, 120), safe_(d.question, 1500), safe_(d.answer, 200), safe_(cleanText_(d.text), 1000), new Date(), "", "", "", link, ""]);
  if (!waiting) {
    try {
      MailApp.sendEmail(ALERT_EMAIL || Session.getEffectiveUser().getEmail(), name + " is stuck on a question",
        name + " asked for help with a question on " + String(d.topic || "practice") + (d.skill ? " (" + d.skill + ")" : "") + ":\n\n" + String(d.question || "").slice(0, 300) +
        (d.text ? "\n\nTheir message: " + cleanText_(d.text).slice(0, 300) : "") +
        "\n\nReply in the tutor portal (🙋 Questions).\n\nYou won't get another email from " + name + " until you've replied.");
    } catch (e) {}
  }
  return { ok: true };
}
function findAsk_(id) { const sh = asks_(), rows = rows_(sh); for (let i = 0; i < rows.length; i++) if (clean_(rows[i][0]) === String(id)) return { sh: sh, row: i + 2, r: rows[i] }; return null; }
// Your reply (can be empty, e.g. "we'll go through it in the lesson" is just ticking Dealt with).
function replyAsk_(d) {
  const q = findAsk_(d.id); if (!q) return { ok: false, error: "no-question" };
  const text = cleanText_(d.text);
  if (text) q.sh.getRange(q.row, 10, 1, 3).setValues([[safe_(text, 2000), new Date(), ""]]);
  q.sh.getRange(q.row, 14).setValue(d.done === false ? "" : new Date());
  return { ok: true };
}
function deleteAsk_(d) { const q = findAsk_(d.id); if (q) q.sh.deleteRow(q.row); return { ok: true }; }

/* ---------- messages between the tutor and parents ---------- */
// Email alerts for new messages from parents go here (leave "" to use the Google account that runs this script).
const ALERT_EMAIL = "simon@skpmaths.com";
const MESSAGE_HEADERS = ["Message ID", "Parent ID", "From", "Message", "Sent", "Read by tutor", "Read by parent"];
const messages_ = () => sheet_("Messages", MESSAGE_HEADERS);
function msgRow_(r) { return { id: clean_(r[0]), parentId: clean_(r[1]), from: clean_(r[2]), text: clean_(r[3]), sent: r[4], readByTutor: !!r[5], readByParent: !!r[6] }; }
function allMessages_() { return rows_(messages_()).map(msgRow_).slice(-1000); }
function cleanText_(t) { return String(t || "").replace(/\r/g, "").trim().slice(0, 2000); }
// The parent's conversation; showing it marks your messages as read by them.
function parentThread_(pid) {
  const sh = messages_(), rows = rows_(sh), out = [];
  for (let i = 0; i < rows.length; i++) {
    if (clean_(rows[i][1]) !== pid) continue;
    const m = msgRow_(rows[i]); out.push(m);
    if (m.from === "tutor" && !m.readByParent) sh.getRange(i + 2, 7).setValue(new Date());
  }
  return out.slice(-200);
}
function parentSend_(d) {
  const p = asParent_(function () { return checkToken_(d.parentId, d.token); }); if (!p) return { ok: false, error: "signed-out" };
  const text = cleanText_(d.text); if (!text) return { ok: false, error: "empty" };
  const pid = clean_(p.r[0]), name = clean_(p.r[1]);
  // One email per conversation until you've read it (no flood of emails).
  const waiting = rows_(messages_()).some(function (r) { return clean_(r[1]) === pid && clean_(r[2]) === "parent" && !r[5]; });
  messages_().appendRow([randomId_(12), pid, "parent", safe_(text, 2000), new Date(), "", ""]);
  if (!waiting) {
    try {
      const to = ALERT_EMAIL || Session.getEffectiveUser().getEmail();
      const kids = children_(p.r).map(function (sid) { const st = findStudent_(sid); return st ? clean_(st.r[1]) : ""; }).filter(String).join(", ");
      MailApp.sendEmail(to, "New message from " + name + (kids ? " (" + kids + ")" : ""),
        name + " has sent you a message on SKP Maths Tuition:\n\n" + text.slice(0, 300) + (text.length > 300 ? "…" : "") +
        "\n\nRead and reply in the tutor portal (💬 Messages).\n\nYou won't get another email from " + name + " until you've read this.");
    } catch (e) {}
  }
  return { ok: true, messages: parentThread_(pid) };
}
function tutorSend_(d) {
  if (!findParent_(d.parentId)) return { ok: false, error: "no-parent" };
  const text = cleanText_(d.text); if (!text) return { ok: false, error: "empty" };
  messages_().appendRow([randomId_(12), String(d.parentId), "tutor", safe_(text, 2000), new Date(), new Date(), ""]);
  tutorRead_(d);
  return { ok: true };
}
function tutorRead_(d) {
  const sh = messages_(), rows = rows_(sh);
  for (let i = 0; i < rows.length; i++) if (clean_(rows[i][1]) === String(d.parentId) && clean_(rows[i][2]) === "parent" && !rows[i][5]) sh.getRange(i + 2, 6).setValue(new Date());
  return { ok: true };
}
function deleteMessages_(pid) {
  const sh = messages_(), rows = rows_(sh);
  for (let i = rows.length - 1; i >= 0; i--) if (clean_(rows[i][1]) === pid) sh.deleteRow(i + 2);
}
