# Request Intake Tool (Apps Script)

Web front end built with Google Apps Script that captures team requests and writes them to Google Sheets.
Intake is kept separate from automation (Python RDAs). If one of them fails, the other keeps working.

## Files

| File | Purpose |
|------|---------|
| `appsscript.json` | Apps Script manifest: V8 runtime, America/Lima time zone |
| `Config.gs` | Request types, fields, and sheet definitions |
| `Backend.gs` | `doGet`, bootstrap, validation, submission, evidence custody |
| `Helpers.gs` | Spreadsheet I/O helpers and the project initializer |
| `Index.html` | Single-page intake UI |

## Deploy

1. Push the files with `clasp push`, or paste them into the Apps Script editor.
2. Run `initializeProject()` once to create the sheets.
3. Deploy as a web app.

## Docs

Design and reference docs live in [`docs/`](docs/).

## Status

Baseline draft. The v1 rework is in progress.
