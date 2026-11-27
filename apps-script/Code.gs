// Shared "Bought" marks for Nick's Christmas List.
// Paste into the Google Sheet's Extensions > Apps Script, then
// Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
//
// Lives in the "Christmas list – bought" Google Sheet as project
// "Christmas list bought marks". If you change it, use Deploy > Manage
// deployments > edit > New version, so the /exec URL in index.html stays the same.
//
// GET  <url>              ->{"bought":["Item name", ...]}
// GET  <url>?id=NAME&v=1  -> marks NAME bought, returns the list
// GET  <url>?id=NAME&v=0  -> clears NAME, returns the list

function doGet(e) {
  const p = (e && e.parameter) || {};
  const sh = getSheet_();
  if (p.id) {
    const id = String(p.id).slice(0, 200);
    // Never write anything a spreadsheet would treat as a formula.
    if (/^[=+\-@]/.test(id)) return json_({ error: "bad id" });
    const on = p.v === "1";
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const row = readIds_(sh).indexOf(id);
      if (on && row < 0) sh.appendRow([id, new Date()]);
      if (!on && row >= 0) sh.deleteRow(row + 2);
    } finally {
      lock.releaseLock();
    }
  }
  return json_({ bought: readIds_(sh) });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Bought");
  if (!sh) {
    sh = ss.insertSheet("Bought");
    sh.appendRow(["Item", "Marked at"]);
  }
  return sh;
}

function readIds_(sh) {
  const n = sh.getLastRow() - 1;
  return n > 0 ? sh.getRange(2, 1, n, 1).getValues().map(r => String(r[0])) : [];
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
