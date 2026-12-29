/**
 * Beaconhouse Grade 2 Learning Hub — automatic score sheet setup
 *
 * SIMPLE SETUP:
 * 1. Open https://script.google.com/home/start
 * 2. Create a new project and replace the starter code with this whole file.
 * 3. Save, choose setupScoreSheet from the function list, and press Run once.
 * 4. Approve Google's permission prompt. The Google Sheet is created automatically.
 * 5. Deploy > New deployment > Web app; Execute as: Me; Who has access: Anyone
 *    (or the broadest option permitted by your school). Deploy and copy the Web app URL.
 * 6. Send that URL back so it can be added to the Learning Hub website.
 *
 * The spreadsheet stays private in your Google Drive unless you choose to share it.
 */

var SCORE_SHEET_NAME = 'Beaconhouse Grade 2 Learning Hub - Quiz Scores';
var SCORE_TAB_NAME = 'Quiz Scores';
var SCORE_HEADERS = [
  'Submitted at',
  'Student full name',
  'Section',
  'Quiz',
  'Score',
  'Total marks',
  'Percentage'
];

/** Run this function ONCE to create the private Google Sheet automatically. */
function setupScoreSheet() {
  var props = PropertiesService.getScriptProperties();
  var existingId = props.getProperty('SCORE_SPREADSHEET_ID');
  var ss;

  if (existingId) {
    try {
      ss = SpreadsheetApp.openById(existingId);
    } catch (err) {
      ss = null;
    }
  }

  if (!ss) {
    ss = SpreadsheetApp.create(SCORE_SHEET_NAME);
    props.setProperty('SCORE_SPREADSHEET_ID', ss.getId());
  }

  var sheet = ss.getSheetByName(SCORE_TAB_NAME) || ss.insertSheet(SCORE_TAB_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, SCORE_HEADERS.length).setValues([SCORE_HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, SCORE_HEADERS.length).setFontWeight('bold');
    sheet.autoResizeColumns(1, SCORE_HEADERS.length);
  }

  Logger.log('Your private score sheet is ready: ' + ss.getUrl());
  return ss.getUrl();
}

/** Receives a completed quiz from the Learning Hub website. */
function doGet(e) {
  var p = (e && e.parameter) ? e.parameter : {};
  var name = cleanText_(p.name, 100);
  var section = cleanText_(p.section, 30);
  var quiz = cleanText_(p.quiz, 120);
  var score = Number(p.score);
  var total = Number(p.total);
  var percent = Number(p.percent);

  if (!name || !section || !quiz || !isFinite(score) || !isFinite(total) || total <= 0 || score < 0 || score > total) {
    return ContentService.createTextOutput('Missing or invalid score details.');
  }
  if (!isFinite(percent)) percent = Math.round((score / total) * 100);

  var id = PropertiesService.getScriptProperties().getProperty('SCORE_SPREADSHEET_ID');
  if (!id) {
    return ContentService.createTextOutput('Score sheet is not set up yet. Run setupScoreSheet first.');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.openById(id);
    var sheet = ss.getSheetByName(SCORE_TAB_NAME) || ss.insertSheet(SCORE_TAB_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, SCORE_HEADERS.length).setValues([SCORE_HEADERS]);
      sheet.setFrozenRows(1);
    }
    var submittedAt = p.submittedAt ? new Date(p.submittedAt) : new Date();
    if (isNaN(submittedAt.getTime())) submittedAt = new Date();
    sheet.appendRow([submittedAt, name, section, quiz, score, total, percent]);
  } finally {
    lock.releaseLock();
  }

  return ContentService.createTextOutput('Score recorded.');
}

function cleanText_(value, maxLength) {
  var s = String(value || '').trim().slice(0, maxLength);
  // Prevent user-entered text from being interpreted as a spreadsheet formula.
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
