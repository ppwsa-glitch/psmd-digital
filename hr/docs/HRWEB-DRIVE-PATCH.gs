/**
 * PRD-HR V8 — Optional Google Drive Storage Patch for HRWeb.gs (Google Apps Script)
 *
 * Purpose:
 *   Store uploaded document bytes in a private Google Drive folder instead of
 *   base64 cells inside Google Sheets, while keeping full compatibility with
 *   the existing frontend actions: `hrPut` (store === "documents") and `hrGetFile`.
 *
 * Setup:
 *   1. Create a private folder in Google Drive (do NOT share publicly).
 *   2. Copy the folder ID from the URL into Script Property: `HR_DOCS_FOLDER_ID`.
 *   3. Paste the helper functions below into your `HRWeb.gs` project and call them
 *      from your `hrPut` (when store === "documents") and `hrGetFile` handlers.
 *   4. Deploy a new Web App version.
 */

function hrDocsFolder_() {
  var id = PropertiesService.getScriptProperties().getProperty("HR_DOCS_FOLDER_ID");
  if (!id) throw new Error("Missing Script Property: HR_DOCS_FOLDER_ID");
  return DriveApp.getFolderById(id);
}

/**
 * Save document bytes to private Google Drive folder and strip base64 from Sheet record.
 * @param {Object} rec - Document record from frontend `hrPut` (`store: "documents"`).
 * @return {Object} Record safe to store in Google Sheet (contains `file.driveId`, no base64 `data`).
 */
function hrStoreDocumentInDrive_(rec) {
  if (!rec || !rec.file || !rec.file.data) return rec; // metadata-only update (e.g., archive/replace link)

  var raw = String(rec.file.data);
  var comma = raw.indexOf(",");
  var b64 = comma >= 0 ? raw.slice(comma + 1) : raw;
  var mime = rec.file.type || "application/octet-stream";
  var safeName = (rec.employee_id || "EMP") + "_" + (rec.id || Utilities.getUuid()) + "_" + (rec.file.name || "file");

  var blob = Utilities.newBlob(Utilities.base64Decode(b64), mime, safeName);
  var file = hrDocsFolder_().createFile(blob);

  // Keep private — only the Apps Script owner accesses bytes after permission check
  file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);

  var copy = JSON.parse(JSON.stringify(rec));
  copy.file = {
    name: rec.file.name,
    type: mime,
    size: rec.file.size,
    storage: "gdrive",
    driveId: file.getId()
  };
  return copy;
}

/**
 * Retrieve document bytes for `hrGetFile` (supports BOTH Drive-stored and legacy base64 records).
 * IMPORTANT: Always run your existing permission check + audit log BEFORE calling this helper.
 * @param {Object} rec - Document record read from Google Sheet.
 * @return {Object} `{ name, type, size, data }` data-URL payload matching frontend contract.
 */
function hrLoadDocumentFile_(rec) {
  if (!rec || !rec.file) throw new Error("FILE_NOT_FOUND");
  if (rec.file.storage === "gdrive" && rec.file.driveId) {
    var f = DriveApp.getFileById(rec.file.driveId);
    var mime = rec.file.type || f.getMimeType();
    var b64 = Utilities.base64Encode(f.getBlob().getBytes());
    return {
      name: rec.file.name || f.getName(),
      type: mime,
      size: rec.file.size || f.getSize(),
      data: "data:" + mime + ";base64," + b64
    };
  }
  // Legacy fallback: base64 stored directly in Sheet
  return rec.file;
}

/**
 * Optional: One-time migration for existing Sheet documents that still store base64 `file.data`.
 * Run manually from Apps Script Editor after setting `HR_DOCS_FOLDER_ID`.
 */
function hrMigrateSheetDocsToDrive() {
  var rows = hrListRaw_("documents"); // <-- replace with your existing Sheet read helper
  var migrated = 0;
  rows.forEach(function (rec) {
    if (rec && rec.file && rec.file.data && rec.file.storage !== "gdrive") {
      var updated = hrStoreDocumentInDrive_(rec);
      hrPutRaw_("documents", updated); // <-- replace with your existing Sheet write helper
      migrated++;
    }
  });
  Logger.log("Migrated documents to Google Drive: " + migrated);
}
