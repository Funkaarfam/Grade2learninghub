BEACONHOUSE GRADE 2 LEARNING HUB — SCORE SHEET HANDOFF

Please handle this one-time setup for the teacher. She does not need to work in Google Apps Script herself.

WHAT THIS DOES
When a child completes a quiz, the Learning Hub sends:
- submission date/time
- student's full name
- section
- quiz title
- score and total marks
- percentage

The Google Sheet is private in the Google account used to create it. The website only submits rows; it does not display the sheet to parents or students.

IMPORTANT ACCOUNT NOTE
Best option: do the setup while signed in to the teacher's Google account, with her present/authorising access. This makes the score sheet belong to her. If that is not possible, create it in the publisher's account and share the resulting Google Sheet with the teacher, but ownership will remain with the publisher.

SETUP
1. Open https://script.google.com/home/start while signed in to the intended Google account.
2. Create a new project. Replace the starter code with the full contents of Beaconhouse_Score_Sheet_Setup.gs.
3. Save. Select the function setupScoreSheet and click Run once. Approve the Google permissions. This creates the spreadsheet automatically. Open the execution log to copy its URL if needed.
4. Click Deploy > New deployment > Web app.
5. Set Execute as: Me. Set access to Anyone if permitted by the school's Google Workspace policy. Deploy and authorise if prompted.
6. Copy the Web app URL ending in /exec.
7. In the Learning Hub website source, find:
   const SCORE_REPORT_URL = "PASTE_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";
   Replace only the placeholder with the deployed /exec URL, keeping the quotation marks.
8. Redeploy the website to Vercel.
9. TEST before sharing: enter a test student's name and section, complete one quiz, then confirm one new row appears in the private Quiz Scores tab. Delete the test row afterwards.
10. Share the Google Sheet with the teacher (and Head, if authorised) as Viewer or Editor according to school policy. Do not make the spreadsheet public.

TECHNICAL NOTES
- The supplied HTML is the current updated Learning Hub file and already contains the student name/section fields and score-submission code. If the existing Vercel deployment uses a different source file, merge the same SCORE_REPORT_URL setting and reportQuizScore() logic into the deployed source rather than replacing the site blindly.
- The site uses a GET request with no-cors, so the browser cannot verify the sheet's response. The real end-to-end test is checking that the row appears in Google Sheets.
- If the school's Workspace blocks public web-app access, do not weaken school security settings. Ask the school IT/admin for an approved deployment method.
