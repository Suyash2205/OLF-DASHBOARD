# Google Apps Script — Sheet → portal refresh

When someone edits a spreadsheet in the browser, call your deployed webhook so Next.js can `revalidatePath` dashboard routes.

## 1. Set script properties

In the Apps Script editor (**Extensions → Apps Script** on the spreadsheet), add **Project settings → Script properties**:

| Property            | Value                                                                      |
| ------------------- | -------------------------------------------------------------------------- |
| `WEBHOOK_URL`       | `https://YOUR_VERCEL_DOMAIN/api/webhooks/google-sheets`                    |
| `WEBHOOK_SECRET`    | Same value as `SHEETS_WEBHOOK_SECRET` in Vercel                            |
| `SPREADSHEET_ID`    | This file’s id from the URL (between `/d/` and `/edit`)                   |

## 2. Install this script (one project per spreadsheet)

```javascript
const DEBOUNCE_MS = 15000;
const PROP_LAST = "LAST_WEBHOOK_MS";

function onEdit(e) {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty("WEBHOOK_URL");
  const secret = props.getProperty("WEBHOOK_SECRET");
  const spreadsheetId = props.getProperty("SPREADSHEET_ID");
  if (!url || !secret || !spreadsheetId) return;

  const now = Date.now();
  const last = Number(props.getProperty(PROP_LAST) || "0");
  if (now - last < DEBOUNCE_MS) return;
  props.setProperty(PROP_LAST, String(now));

  const payload = JSON.stringify({ spreadsheetId: spreadsheetId });

  UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    muteHttpExceptions: true,
    headers: { "X-Webhook-Secret": secret },
    payload: payload,
  });
}
```

## 3. Authorize

Run **onEdit** once from the editor (or save a cell) and approve OAuth for external URL access.

## 4. Repeat for the second workbook

Create a second Apps Script project bound to the other spreadsheet (or duplicate the script), set `SPREADSHEET_ID` to that file’s id, same `WEBHOOK_URL` and `WEBHOOK_SECRET`.

## Notes

- `DEBOUNCE_MS` reduces quota use while someone is typing.
- The webhook only checks the secret and spreadsheet id; it does not read row payloads.
