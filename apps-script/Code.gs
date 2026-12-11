/**
 * Tafsela Graduation — order capture web app. This file is the source that is
 * deployed; keep it in step with the live script.
 *
 * Live deployment (Dec 11, 2026):
 *   Spreadsheet "Tafsela Graduation - Orders", tab "Orders", on leithaus.instinct45@gmail.com
 *   Script bound to that spreadsheet, deployed as a Web app:
 *     Execute as: Me (leithaus.instinct45@gmail.com)
 *     Who has access: Anyone
 *   The /exec URL is the ENDPOINT in submit.js.
 *   The sheet is shared read-only with tafselagraduation@gmail.com, so the client sees every order.
 *
 * Redeploy: Extensions > Apps Script in that spreadsheet > paste this file >
 * Deploy > Manage deployments > edit > new version. That keeps the same /exec URL.
 *
 * Contract with the site (submit.js / app.js / quick.js):
 *   POST body: JSON {id, source, audience, count, product, sizes, date,
 *                    governorate, name, phone, adds, notes, message}
 *   Response:  {ok:true, row:N} | {ok:true, duplicate:true, row:N} | {ok:false, error:"..."}
 *   ok:true is returned only after the row is written and flushed.
 *   name and phone are not required: the quick inquiry form has no phone field,
 *   so those rows carry an empty whatsapp cell.
 *
 * doPost is the live order path. A future read endpoint for the dashboard goes
 * in doGet behind a token and must leave doPost unchanged.
 */

var SHEET_NAME = 'Orders';
var HEADERS = ['request_id', 'received_at', 'source_page', 'audience', 'quantity',
               'product', 'sizes', 'requested_date', 'governorate', 'name',
               'whatsapp', 'add_ons', 'notes', 'message'];

function s_(v) {
  if (v === null || v === undefined) return '';
  return String(v).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('not-bound');
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function body_(e) {
  if (e && e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); } catch (err) { /* fall through */ }
  }
  return (e && e.parameter) ? e.parameter : {};
}

function doGet() {
  return json_({ ok: true, service: 'tafsela-orders' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    locked = lock.tryLock(20000);
    if (!locked) return json_({ ok: false, error: 'busy' });

    var d = body_(e);
    var id = s_(d.id);
    if (!id) return json_({ ok: false, error: 'missing-id' });

    var sh = sheet_();
    var last = sh.getLastRow();

    if (last > 1) {
      var ids = sh.getRange(2, 1, last - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (s_(ids[i][0]) === id) {
          return json_({ ok: true, duplicate: true, row: i + 2 });
        }
      }
    }

    var stamp = Utilities.formatDate(new Date(), 'Africa/Cairo', 'yyyy-MM-dd HH:mm:ss');
    var row = [
      id,
      stamp,
      s_(d.source),
      s_(d.audience),
      s_(d.count),
      s_(d.product),
      s_(d.sizes),
      s_(d.date),
      s_(d.governorate),
      s_(d.name),
      s_(d.phone),
      s_(d.adds),
      s_(d.notes),
      s_(d.message)
    ];
    sh.appendRow(row);
    SpreadsheetApp.flush();
    return json_({ ok: true, row: sh.getLastRow() });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    if (locked) { try { lock.releaseLock(); } catch (e2) {} }
  }
}
