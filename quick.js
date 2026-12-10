/* Quick inquiry: piece, approximate count, batch name -> review -> WhatsApp. No prices. */
(function () {
  var WA = "201129234241", f = document.getElementById("qf");
  var rv = document.getElementById("review"), rvt = document.getElementById("rv"), err = document.getElementById("err"), go = document.getElementById("go");
  var ready = false;
  var p = new URLSearchParams(location.search).get("p");
  if (p) [].forEach.call(f.querySelectorAll('input[name=piece]'), function (i) { if (i.value === p) i.checked = true; });
  function val(n) { var c = f.querySelector('input[name=' + n + ']:checked'); return c ? c.value : ""; }
  function msg() {
    return "استفسار سريع من موقع تفصيلة\nالقطعة: " + val("piece") + "\nالعدد التقريبي: " + val("count") +
      "\nاسم الدفعة: " + f.batch.value.trim() + "\n(المصدر: المسار السريع)";
  }
  f.addEventListener("change", function () { ready = false; rv.hidden = true; go.textContent = "راجع واستفسر على واتساب"; });
  f.addEventListener("input", function () { ready = false; rv.hidden = true; go.textContent = "راجع واستفسر على واتساب"; });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!val("piece") || !val("count") || !f.batch.value.trim()) { err.hidden = false; return; }
    err.hidden = true;
    if (!ready) {
      rvt.textContent = val("piece") + " · " + val("count") + " · " + f.batch.value.trim();
      rv.hidden = false; ready = true; go.textContent = "افتح واتساب وابعت الرسالة";
      rv.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg()), "_blank", "noopener");
  });
})();
