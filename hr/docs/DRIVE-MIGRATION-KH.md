# ការផ្លាស់ទីឯកសារ HR ពី Google Sheet / IndexedDB ទៅ Google Drive

> **ចំណាំ:** ឯកសារ backend `HRWeb.gs` ត្រូវបាន deploy នៅខាងក្រៅ repository នេះ (ក្នុង Google Apps Script) ដូច្នេះការកែប្រែ frontend បានរក្សាភាពឆបគ្នា 100% ជាមួយ `hrPut` និង `hrGetFile` ដែលមានស្រាប់។

## ជំហានដំឡើង
1. បង្កើត **Private Folder** ថ្មីមួយនៅលើ Google Drive (កុំដាក់ Public / កុំ share link សាធារណៈ)។
2. ចម្លង **Folder ID** ពី URL (`https://drive.google.com/drive/folders/<FOLDER_ID>`)។
3. ចូល Google Apps Script project របស់ `HRWeb.gs` → **Project Settings → Script Properties** → បន្ថែម៖
   - Key: `HR_DOCS_FOLDER_ID`
   - Value: `<FOLDER_ID>`
4. ចម្លង function ទាំងអស់ពី [`HRWEB-DRIVE-PATCH.gs`](HRWEB-DRIVE-PATCH.gs) ដាក់ចូល `HRWeb.gs`។
5. ភ្ជាប់ក្នុង handler ទាំង 2៖
   - ក្នុង `hrPut` (ពេល `store === "documents"`): ហៅ `rec = hrStoreDocumentInDrive_(rec);` មុនសរសេរចូល Google Sheet។
   - ក្នុង `hrGetFile` (ក្រោយពិនិត្យសិទ្ធិ + កត់ Audit រួច): ហៅ `var file = hrLoadDocumentFile_(rec);`។
6. **Deploy → New Version**។

## ប្រសិទ្ធភាព & សុវត្ថិភាព
- Google Sheet លែងធ្ងន់ដោយសារ base64 ទំហំធំ (`file.driveId` ជំនួសវិញ)។
- ឯកសារនៅ Google Drive កំណត់ជា `PRIVATE` ទាំងអស់ — បើកបានតែតាម API ក្រោយពិនិត្យសិទ្ធិ និងកត់ Audit នៅ Server ប៉ុណ្ណោះ។
- `hrLoadDocumentFile_` គាំទ្រទាំងឯកសារថ្មីលើ Google Drive និងឯកសារចាស់ដែលនៅក្នុង Sheet ជា base64។
