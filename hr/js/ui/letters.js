/* លិខិតរដ្ឋបាល — បង្ហាញ hr/letters.html ក្នុង PRD-HR */
(function () {
  PRDHR.ui.views.letters = async function () {
    document.querySelector("#ttl").textContent = "លិខិតរដ្ឋបាល";
    const v = document.querySelector("#v");
    if (v.querySelector("#lettersFrame")) return; // កុំផ្ទុកឡើងវិញ ពេលកំពុងបំពេញទម្រង់
    v.innerHTML = '<iframe id="lettersFrame" src="letters.html" title="លិខិតរដ្ឋបាល" style="width:100%;height:calc(100vh - 130px);min-height:520px;border:0;border-radius:16px"></iframe>';
  };
})();
