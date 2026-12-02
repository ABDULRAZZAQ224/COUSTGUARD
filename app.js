/* نسخة عرض ثابتة (GitHub Pages) من نظام طلبات قسم الكهرباء والإلكترونيات — عربي / English.
   كل البيانات محفوظة في متصفح المستخدم (localStorage) — ما في سيرفر. */
(function () {
  "use strict";

  var KEY = "khafr_demo_v2", LKEY = "khafr_lang";
  var LANG = "ar";
  try { if (localStorage.getItem(LKEY) === "en") LANG = "en"; } catch (e) {}
  function L(ar, en) { return LANG === "en" ? en : ar; }
  function T(p) { return p ? p[LANG === "en" ? 1 : 0] : ""; }

  var LIMIT = 4;          // الحد الأعلى للاستئذانات بالشهر
  var PERM_MIN = 180;     // الاستئذان 3 ساعات بالضبط
  var LATE_DAYS = 2;      // بعد يومين من تاريخ الطلب: يوصل عادي للإداري مع تنبيه احتمال الرفض
  var LATE_KINDS = ["perm", "leave", "emer", "med", "pleave", "ext"];
  var LEAVE_KINDS = ["leave", "emer", "pleave", "pexit", "ext"]; // تنبيه الحضور للقسم بعد الإجازة
  // التمديد للإجازة الاعتيادية فقط (أو تمديد سابق لها)
  function extable(r) { return r.kind === "leave" || (r.kind === "ext" && r.ext_kind === "leave"); }
  var PRO_KINDS = ["pleave", "pexit"];                     // يعتمدها مسؤول المهنيين
  var KINDS = {
    perm: ["استئذان", "Permission"], leave: ["إجازة", "Leave"], emer: ["إجازة عارضة (طارئة)", "Casual (emergency) leave"],
    med: ["اعتماد طبية (إجازة مرضية)", "Medical certificate (sick leave)"], meet: ["طلب مقابلة", "Meeting request"],
    pleave: ["إجازة مهنيين", "Professionals leave"], pexit: ["إذن مغادرة (مهنيين)", "Exit permit (professionals)"],
    ext: ["تمديد إجازة", "Leave extension"]
  };
  // اسم التمديد حسب نوع الإجازة الأصلية
  var EXTN = { leave: ["تمديد إجازة", "Leave extension"], emer: ["تمديد إجازة عارضة", "Casual leave extension"], med: ["تمديد إجازة مرضية", "Sick leave extension"],
               pleave: ["تمديد إجازة مهنيين", "Professionals leave extension"], pexit: ["تمديد إذن مغادرة (مهنيين)", "Exit permit extension (professionals)"] };
  // أقسام الطلبات: كل قسم بخانته
  var CATS = {
    perm: { t: ["الاستئذانات", "Permissions"], one: ["استئذان", "Permission"], icon: "⏱️", kinds: ["perm"], d: ["3 ساعات بالضبط — 4 في الشهر كحد أقصى", "Exactly 3 hours — max 4 a month"] },
    leave: { t: ["الإجازات", "Leaves"], one: ["إجازة", "Leave"], icon: "🏖️", kinds: ["leave", "emer"], d: ["إجازة اعتيادية أو عارضة", "Regular or casual leave"] },
    ext: { t: ["التمديدات", "Extensions"], one: ["تمديد إجازة", "Leave extension"], icon: "⏩", kinds: ["ext"], d: ["تمديد آخر إجازة اعتيادية إلى تاريخ جديد", "Extend your last regular leave to a new date"] },
    med: { t: ["الطبيات", "Medical"], one: ["طبية", "Medical"], icon: "🩺", kinds: ["med"], d: ["اعتماد إجازة مرضية مع صورة", "Sick leave with a photo"] },
    meet: { t: ["المقابلات", "Meetings"], one: ["مقابلة", "Meeting"], icon: "🤝", kinds: ["meet"], d: ["طلب مقابلة أحد المسؤولين", "Request to meet an official"] },
    pro: { t: ["المهنيين", "Professionals"], one: ["مهنيين", "Professionals"], icon: "🛠️", kinds: ["pleave", "pexit"], d: ["إجازة أو إذن مغادرة للمهنيين", "Leave or exit permit for professionals"] }
  };
  var ROLES = { e: ["موظف", "Employee"], m: ["مسؤول المهنيين", "Professionals Officer"], h: ["رئيس القسم", "Head of Department"],
                o: ["ضابط القسم", "Section Officer"], a: ["إداري", "Administrative Clerk"], s: ["مدير النظام", "System Administrator"],
                z: ["أمر الزام", "Shift commander"] };
  var PERIODS = { start: ["بداية الدوام", "Start of shift"], during: ["أثناء الدوام", "During shift"], end: ["نهاية الدوام", "End of shift"] };
  var MEET = { head: ["رئيس القسم", "Head of Department"], officer: ["ضابط القسم", "Section Officer"],
               dirdept: ["مدير الإدارة", "Department Director"], dirgen: ["المدير العام", "Director General"] };
  var HOME = { e: "home", m: "home", h: "home", o: "home", a: "home", s: "home", z: "home" };
  var ORG = ["الإدارة العامة لخفر السواحل", "General Administration of Coast Guard"];
  var DEPT = ["قسم الكهرباء والإلكترونيات", "Electrical & Electronics Department"];
  var CREDIT = "Designed by ABDULRAZZAQ ALHAJRI";
  var AR = "٠١٢٣٤٥٦٧٨٩";

  function K(k) { return T(KINDS[k]) || k; }
  function roleName(r) { return T(ROLES[r]); }
  function meetName(v) { return MEET[v] ? T(MEET[v]) : v; }
  function catOf(kind) { for (var k in CATS) if (CATS[k].kinds.indexOf(kind) >= 0) return k; return ""; }
  function byCat(list, c) { return c && CATS[c] ? list.filter(function (r) { return catOf(r.kind) === c; }) : list; }
  function link(path, p) {
    var s = Object.keys(p || {}).filter(function (k) { return p[k]; }).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(p[k]); }).join("&");
    return "#/" + path + (s ? "?" + s : "");
  }
  function nav(h) { if (location.hash === h) render(); else location.hash = h; }

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function ymdhm(iso) { var d = new Date(iso); return ymd(d) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function parseDate(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function enDigits(s) { return String(s).replace(/[٠-٩]/g, function (c) { return AR.indexOf(c); }).trim(); }
  function today() { return ymd(new Date()); }
  function toMin(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }
  function fromMin(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function isPro(r) {
    if (PRO_KINDS.indexOf(r.kind) >= 0 || (r.kind === "ext" && PRO_KINDS.indexOf(r.ext_kind) >= 0)) return true;
    var u = db && userById(r.user_id); return !!(u && u.pro); // طلبات المهني تتبع مسؤول المهنيين
  }
  function proTitle(t) { return /مهني|مهنية|professional|technician/i.test(t || ""); }
  // أنظمة العمل: الدوام الصباحي أو أحد الزامات الثلاثة — ولكل زام «أمر زام» يعتمد طلبات موظفيه
  var ZAMS = { m: ["الدوام الصباحي", "Morning shift"], "1": ["الزام الأول", "First shift"], "2": ["الزام الثاني", "Second shift"], "3": ["الزام الثالث", "Third shift"] };
  function zcmdName(n) { return L("أمر ", "Commander, ") + T(ZAMS[n] || ZAMS["1"]); }
  function roleOf(u) { return u && u.role === "z" ? (u.asst ? L("مساعد ", "Assistant ") : "") + zcmdName(u.zam_cmd) : roleName(u && u.role); }
  // المسمى الوظيفي قبل الاسم (مثل: مهندس اختصاص أول فهد الشيتان)
  function titleName(u) { return u ? ((u.job_title ? u.job_title + " " : "") + u.full_name) : ""; }
  function zamOf(r) { var u = db && userById(r.user_id); return u ? u.zam || "m" : "m"; }
  // هل لهذا النظام (الصباحي أو أحد الزامات) أمر أو مساعد أمر؟ إن وُجد يعتمد طلبات موظفيه أولًا
  function hasCmd(z) { return !!(db && z && db.users.some(function (u) { return u.role === "z" && /^[123]$/.test(u.zam_cmd) && u.zam_cmd === z; })); }
  // من يعتمد طلبات هذا النظام: أمر زامه، والدوام الصباحي يعتمده أمر الزام أو مساعده (أي زام)
  function cmdLabel(z) { return z === "m" ? L("أمر الزام أو مساعده", "a shift commander or assistant") : zcmdName(z); }
  function cmdOwns(u, z) { return u.role === "z" && u.zam_cmd === z; }            // يعتمد: زامه فقط
  function cmdSees(u, z) { return u.role === "z" && (z === "m" || u.zam_cmd === z); } // يطّلع: زامه + الدوام الصباحي
  function inZam(r) { return hasCmd(zamOf(r)); }
  var PRO_BLOCK = ["perm", "leave", "med", "ext"]; // غير متاحة للمهنيين
  function approverName(u, pro) {
    return pro ? L("مسؤول المهنيين", "the Professionals Officer") : hasCmd((u || {}).zam || "m") ? cmdLabel(u.zam || "m") : L("الإداري", "the administrative clerk");
  }
  function routeTxt(u) {
    var z = (u || {}).zam || "m";
    return hasCmd(z) ? L("يعتمد " + cmdLabel(z) + " هذا الطلب أولًا، ثم يعتمده الإداري وينفّذه.", cmdLabel(z) + " approves this request first, then the clerk approves and executes it.")
      : L("يعتمد الإداريُّ هذا الطلب.", "The administrative clerk approves this request.");
  }
  function avaHtml(u, title) { return '<span class="ava"' + (title ? ' title="' + esc(title) + '"' : "") + ">" + (u && u.photo ? '<img src="' + u.photo + '" alt="">' : ic("user")) + "</span>"; }

  /* ---------- حجز مقابلة رئيس القسم: مقابلتان في اليوم، 8:00–11:30، بدون الجمعة والسبت والثلاثاء ---------- */
  var MEET_SLOTS = ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];
  var MEET_MAX = 2, MEET_LEAD = 2, MEET_SPAN = 30, MEET_OFF = [2, 5, 6]; // أقرب موعد = اليوم التالي، والحجز خلال شهر
  function meetBooked(day) { return load().reqs.filter(function (r) { return r.kind === "meet" && r.status !== "r" && r.date_from === day; }); }
  function meetRange() { var t = new Date(), a = new Date(t.getFullYear(), t.getMonth(), t.getDate() + MEET_LEAD); return [a, addDays(a, MEET_SPAN)]; }
  function meetDay(d) {
    var R = meetRange(), s = ymd(d);
    if (d < R[0] || d > R[1]) return "out";
    if (MEET_OFF.indexOf(d.getDay()) >= 0) return "off";
    if ((load().meetBlocks || {})[s]) return "blocked";
    if (meetBooked(s).length >= MEET_MAX) return "full";
    return "open";
  }
  function meetPicker(sel, t) {
    var R = meetRange(), cells = [];
    for (var d = addDays(R[0], -R[0].getDay()); d <= R[1] || d.getDay() !== 0; d = addDays(d, 1)) cells.push(d);
    var grid = '<div class="mcal"><div class="mhd">' + WD.map(function (w) { return "<span>" + T(w) + "</span>"; }).join("") + '</div><div class="mgrid">' +
      cells.map(function (d, i) {
        var s = ymd(d), st = meetDay(d), left = st === "open" ? MEET_MAX - meetBooked(s).length : 0;
        var lab = st === "open" ? L("متاح ", "Open ") + left : st === "full" ? L("مكتمل", "Full") : st === "blocked" ? L("مغلق", "Closed") : st === "off" ? L("لا مقابلات", "No meetings") : "";
        var inner = "<b>" + d.getDate() + "</b><small>" + (d.getDate() === 1 || i === 0 ? T(MON[d.getMonth()]) : "&nbsp;") + "</small><i>" + lab + "</i>";
        return st === "open" ? '<button type="button" class="mc open' + (s === sel ? " on" : "") + '" data-act="mday" data-d="' + s + '">' + inner + "</button>" : '<span class="mc ' + st + '">' + inner + "</span>";
      }).join("") + "</div></div>";
    var slots = "";
    if (sel && meetDay(parseDate(sel)) === "open") {
      var taken = meetBooked(sel).map(function (r) { return r.time_from; });
      slots = '<div class="mslots"><p><b>' + L("اختر الوقت — ", "Pick a time — ") + T(WD[parseDate(sel).getDay()]) + " " + sel + "</b></p>" + MEET_SLOTS.map(function (x) {
        var tk = taken.indexOf(x) >= 0;
        return '<button type="button" class="ms' + (x === t && !tk ? " on" : "") + '"' + (tk ? " disabled" : "") + ' data-act="mslot" data-t="' + x + '">' + x + (tk ? " — " + L("محجوز", "Booked") : "") + "</button>";
      }).join("") + "</div>";
    } else { sel = ""; t = ""; }
    return "<label>" + L("اختر يوم المقابلة (خلال شهر من الآن)", "Pick the meeting day (within a month)") + "</label>" + grid + slots +
      '<input type="hidden" name="date_from" id="f_date_from" value="' + sel + '"><input type="hidden" name="time_from" id="f_mtime" value="' + (t || "") + '">' +
      (sel && t ? '<p class="ok">✔ ' + L("الموعد: ", "Appointment: ") + T(WD[parseDate(sel).getDay()]) + " " + sel + L(" الساعة ", " at ") + t + "</p>" : "");
  }
  function meetForm(u, e, v, c) {
    return '<form class="box" data-f="req"><div class="fh"><b>🤝 ' + L("حجز مقابلة رئيس القسم", "Book a meeting with the Head of Department") + '</b><a href="' + link("my", { c: c }) + '">✕ ' + L("إغلاق", "Close") + "</a></div>" +
      '<input type="hidden" name="kind" id="f_kind" value="meet"><input type="hidden" name="meet_with" value="head">' +
      '<p class="msg">' + L("المقابلة مع: <b>رئيس القسم</b> — مقابلتان فقط في اليوم، من 8:00 حتى 11:30 صباحًا، أيام الأحد والإثنين والأربعاء والخميس، وأقرب موعد بعد يومين من اليوم (مثلًا يوم 16 ← أقرب موعد 18).",
        "Meeting with: <b>Head of Department</b> — only two meetings a day, 8:00–11:30 am, on Sunday, Monday, Wednesday and Thursday; the earliest date is two days from today (e.g. on the 16th → the 18th).") + "</p>" +
      '<p class="sub" id="route-hint">' + routeTxt(u) + '</p><p class="sub" id="pro-hint" hidden>' + L("يُحال هذا الطلب إلى مسؤول المهنيين لاعتماده.", "This request goes to the Professionals Officer for approval.") + "</p>" +
      '<div id="meet-pick">' + meetPicker(v.date_from || "", v.time_from || "") + "</div>" + errHtml(e, "date_from") + errHtml(e, "time_from") +
      field("meet_reason", L("سبب المقابلة (إلزامي)", "Reason for the meeting (required)"), { type: "textarea", rows: "3", maxlength: "500" }, e, v.meet_reason) +
      '<p class="note-l">' + L("📌 تنبيه: في حال طلب المقابلة لأسباب خاصة، اكتب في خانة السبب كلمة (خاص).", "📌 Note: if the meeting is for private reasons, just write (Private) in the reason box.") + "</p>" +
      field("secret", L("الرقم السري لنظام جابر", "Jaber system secret number"), { type: "password", autocomplete: "off", required: "" }, e) +
      '<p class="sub">' + L("في النسخة التجريبية اكتب أي رقم (مثلًا 1234) — لا تكتب رقمك الحقيقي.", "In the demo, type any number (e.g. 1234) — never your real one.") + "</p>" +
      '<p><button class="p">' + L("حجز الموعد", "Book the appointment") + "</button></p></form>";
  }
  // رئيس القسم ومدير النظام: عرض الحجوزات وإغلاق أيام معيّنة
  // حجوزات جديدة لم يطّلع عليها رئيس القسم / مدير النظام بعد
  function newMeets(u) {
    if (!u || "hs".indexOf(u.role) < 0) return [];
    var seen = (load().seenMeet || {})[u.id] || "";
    return load().reqs.filter(function (r) { return r.kind === "meet" && r.status !== "r" && r.created > seen; });
  }
  function meetNote(u) {
    var n = newMeets(u);
    if (!n.length) return "";
    return '<a class="mnote" href="#/meetcal">🔔 ' + L("لديك " + n.length + " حجز مقابلة جديد: ", "You have " + n.length + " new meeting booking(s): ") +
      n.slice(0, 3).map(function (r) { return esc(uname(r.user_id)) + " (" + r.date_from + " " + r.time_from + ")"; }).join(L("، ", ", ")) + (n.length > 3 ? "…" : "") +
      " — " + L("اضغط للاطلاع", "tap to view") + "</a>";
  }
  function viewMeetCal(q, u) {
    var fresh = {}; newMeets(u).forEach(function (r) { fresh[r.id] = 1; });
    if (u) { load().seenMeet[u.id] = new Date().toISOString(); save(); } // اطّلع على الحجوزات
    var t = new Date(), days = [], B = load().meetBlocks || {};
    for (var i = 0; i <= 45; i++) { var d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i); if (MEET_OFF.indexOf(d.getDay()) < 0) days.push(d); }
    var rows = days.map(function (d) {
      var s = ymd(d), bk = meetBooked(s).sort(function (a, b) { return a.time_from < b.time_from ? -1 : 1; }), bl = B[s];
      return "<tr" + (bl ? ' class="blk"' : "") + "><td><b>" + T(WD[d.getDay()]) + "</b> " + s + "</td><td>" +
        (bk.length ? bk.map(function (r) { return '<span class="mbk' + (fresh[r.id] ? " new" : "") + '">' + (fresh[r.id] ? "🆕 " : "") + esc(r.time_from) + " — " + esc(titleName(userById(r.user_id))) + ' <button type="button" class="lnk inl" data-act="open-req" data-id="' + r.id + '">' + esc(r.ref) + "</button></span>"; }).join("") : '<span class="muted">—</span>') +
        "</td><td>" + (bl ? '<span class="offd">🔒 ' + L("مغلق", "Closed") + "</span>" : bk.length >= MEET_MAX ? '<span class="chip">' + L("مكتمل", "Full") + "</span>" : '<span class="ok">' + L("متاح", "Open") + " (" + (MEET_MAX - bk.length) + ")</span>") +
        '</td><td><button type="button" class="pbtn' + (bl ? "" : " del") + '" data-act="mblock" data-d="' + s + '">' + (bl ? "🔓 " + L("فتح اليوم", "Open day") : "🔒 " + L("إغلاق اليوم", "Close day")) + "</button></td></tr>";
    }).join("");
    return "<h2>" + L("مواعيد مقابلات رئيس القسم", "Head of Department meetings") + '</h2><p class="sub">' +
      L("الحجوزات خلال الأيام القادمة (الجمعة والسبت والثلاثاء لا مقابلات). أغلق أي يوم بحيث لا يستطيع أحد الحجز فيه، وافتحه متى شئت.",
        "Bookings for the coming days (no meetings on Friday, Saturday or Tuesday). Close any day so nobody can book it, and reopen it whenever you like.") + "</p>" +
      '<div class="tw"><table class="ltab mtab"><thead><tr><th>' + L("اليوم", "Day") + "</th><th>" + L("الحجوزات", "Bookings") + "</th><th>" + L("الحالة", "Status") + "</th><th></th></tr></thead><tbody>" + rows + "</tbody></table></div>";
  }

  /* ---------- أمر الزام: اعتماد طلبات موظفي زامه ثم تحويلها للإداري للتنفيذ ---------- */
  function viewZam(q, u) {
    var base = load().reqs.filter(function (r) { return !isPro(r) && (u.role === "z" ? cmdSees(u, zamOf(r)) : true); });
    var intro = '<p class="msg">' + (u.role === "z" ? L("طلبات موظفي ", "Requests from ") + T(ZAMS[u.zam_cmd]) + L(" للاعتماد (ثم الإداري)، وطلبات الدوام الصباحي للاطلاع فقط — المسؤول الأول عنها الإداري.", " to approve (then the clerk), and morning staff requests for viewing only — the clerk is responsible for them.")
      : L("طلبات موظفي الزامات الثلاثة (اعتمادك يكون بالنيابة عن أمر الزام).", "Requests from all three shifts (you approve on behalf of the shift commander).")) + "</p>";
    return listView("zam", u, q, base, "w", [
      ["w", L("بانتظار اعتمادك", "Awaiting your approval"), function (r) { return stage(r) === "cmd"; }, true],
      ["ok", L("اعتمدتَها", "Approved by you"), function (r) { return !!r.cmd_by && r.status !== "r"; }, true],
      ["r", L("مرفوض", "Rejected"), function (r) { return r.status === "r"; }, true],
      ["mv", L("الدوام الصباحي (اطلاع)", "Morning staff (view)"), function (r) { return zamOf(r) === "m"; }],
      ["all", L("الكل", "All"), ALL]
    ], "zam", intro);
  }
  function doCmd(form, submitter) {
    var r = reqById(+form.dataset.id), why = form.reason.value.trim(), act = submitter && submitter.value, now = new Date().toISOString(), who = me();
    if (!r || stage(r) !== "cmd" || !canAct(who, r)) return render();
    if (act === "r" && !why) { flash("err", L("يجب كتابة سبب الرفض", "A rejection reason is required")); return render(); }
    if (act === "a") {
      r.cmd_by = who.id; r.cmd_at = now; // يبقى قيد الاعتماد ويُحال إلى الإداري ليعتمده ثم ينفّذه
      log("cmd_ok", r.id); flash("ok", L("تم اعتماد الطلب رقم الصادر " + r.ref + "، وأُحيل إلى الإداري لاعتماده وتنفيذه.", "Request " + r.ref + " approved and sent to the clerk for approval and execution."));
    } else {
      r.status = "r"; r.reject_reason = why; r.decided_by = who.id; r.decided_at = now; r.dec_role = "cmd";
      log("cmd_rej", r.id); flash("ok", L("تم رفض الطلب رقم الصادر " + r.ref, "Request " + r.ref + " rejected"));
    }
    save(); render();
  }

  /* ---------- إحصائية الإجازات: من أخذ إجازة ومن متى إلى متى ---------- */
  var LV_KINDS = ["leave", "emer", "med", "ext", "pleave", "pexit"];
  var LPER = { week: [7, ["أسبوع (آخر 7 أيام)", "Week (last 7 days)"]], month: [30, ["شهر (آخر 30 يومًا)", "Month (last 30 days)"]], "3m": [90, ["3 أشهر (آخر 90 يومًا)", "3 months (last 90 days)"]], next: [30, ["القادمة (الشهر القادم)", "Upcoming (next month)"]] };
  function viewLeaves(q, u) {
    var p = LPER[q.p] ? q.p : "month", N = LPER[p][0], now = new Date(), to = new Date(now.getFullYear(), now.getMonth(), now.getDate()), from = addDays(to, -(N - 1));
    if (p === "next") { from = to; to = addDays(from, N - 1); }
    var fs = ymd(from), ts = ymd(to), proOnly = u.role === "m";
    var list = load().reqs.filter(function (r) {
      if (LV_KINDS.indexOf(r.kind) < 0 || r.status === "r" || (proOnly && !isPro(r))) return false;
      return r.date_from <= ts && (r.date_to || r.date_from) >= fs;
    }).sort(function (a, b) { return a.date_from < b.date_from ? 1 : -1; });
    var emps = {}, days = 0;
    list.forEach(function (r) { emps[r.user_id] = 1; days += spanDays(r.date_from, r.date_to || r.date_from); });
    var key = "leaves|" + p + "|" + fs, canOk = "ams".indexOf(u.role) >= 0;
    if (statTemp && statTemp.key !== key) statTemp = null;
    var ok = statTemp, title = proOnly ? L("إحصائية إجازات المهنيين", "Professionals Leave Statistics") : L("إحصائية إجازات الموظفين", "Employee Leave Statistics");
    var rows = list.map(function (r, i) {
      var eu = userById(r.user_id) || {}, st = pill(r, "my");
      return "<tr><td>" + (i + 1) + "</td><td><b>" + esc(eu.full_name) + "</b><br><small>" + esc(eu.job_title) + "</small></td><td>" + esc(KR(r)) + "</td><td>" + esc(r.date_from) + "</td><td>" + esc(r.date_to || r.date_from) +
        '</td><td><span class="chip">' + daysTxt(spanDays(r.date_from, r.date_to || r.date_from)) + '</span></td><td><span class="pill ' + st[0] + '">' + st[1] + '</span></td><td><button type="button" class="lnk inl" data-act="open-req" data-id="' + r.id + '">' + esc(r.ref) + "</button></td></tr>";
    }).join("");
    return statTabs("leaves") +
      '<form class="flt noprint" data-f="filter" data-path="stats"><input type="hidden" name="v" value="leaves"><select name="p">' +
      Object.keys(LPER).map(function (k) { return '<option value="' + k + '"' + (k === p ? " selected" : "") + ">" + T(LPER[k][1]) + "</option>"; }).join("") + "</select><button>" + L("عرض", "Show") + "</button></form>" +
      approveBar(key, canOk, ok, L("اعتماد وطباعة إحصائية الإجازات", "Approve & print leave statistics")) +
      '<div class="rep">' + letterhead(L("تاريخ الإصدار", "Issued on")) +
      '<div class="rt"><h1>' + title + "</h1><p>" + T(LPER[p][1]) + "</p></div>" +
      rinfo([[L("الفترة", "Period"), L("من ", "") + fs + L(" إلى ", " → ") + ts], [L("عدد الإجازات", "Leaves"), list.length], [L("عدد الموظفين", "Employees"), Object.keys(emps).length], [L("مجموع الأيام", "Total days"), daysTxt(days)]]) +
      '<section class="spanel"><h3>' + ic("calendar") + L("الموظفون المجازون ومدة كل إجازة", "Who was on leave, and when") + '</h3><div class="tw"><table class="ltab"><thead><tr><th>#</th><th>' + L("الموظف", "Employee") + "</th><th>" +
      L("نوع الإجازة", "Leave type") + "</th><th>" + L("من", "From") + "</th><th>" + L("إلى", "To") + "</th><th>" + L("المدة", "Length") + "</th><th>" + L("الحالة", "Status") + "</th><th>" + L("رقم الصادر", "Out no.") + "</th></tr></thead><tbody>" +
      (rows || '<tr><td colspan="8">' + L("لا توجد إجازات في هذه الفترة.", "No leaves in this period.") + "</td></tr>") + "</tbody></table></div></section>" +
      signBlock(ok, L("اعتماد إحصائية الإجازات", "Leave statistics approved")) + repFoot() + "</div>";
  }

  function KR(r) { return r.kind === "ext" ? T(EXTN[r.ext_kind] || KINDS.ext) : K(r.kind); }
  function nextDay(s) { return ymd(addDays(parseDate(s), 1)); }
  function spanDays(a, b) { return Math.round((parseDate(b) - parseDate(a)) / 864e5) + 1; }
  function daysTxt(n) { return L(n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n + (n <= 10 ? " أيام" : " يومًا"), n + (n === 1 ? " day" : " days")); }

  /* ---------- التأخير في التقديم + تنبيه الإجازة ---------- */
  // كم يوم تأخر الموظف في إرسال الطلب بعد تاريخه (0 = ما تأخر)
  function lateBy(kind, dateFrom, sentAt) {
    if (LATE_KINDS.indexOf(kind) < 0 || !dateFrom) return 0;
    var s = new Date(sentAt || Date.now()), n = Math.round((new Date(s.getFullYear(), s.getMonth(), s.getDate()) - parseDate(dateFrom)) / 864e5);
    return n > LATE_DAYS ? n : 0;
  }
  function lateOf(r) { return lateBy(r.kind, r.date_from, r.created); }
  function lateCard(n) {
    return L("⚠️ تنبيه: قُدِّم هذا الطلب بعد مضيّ " + daysTxt(n) + " على تاريخه، وقد يتعرّض للرفض بسبب التأخر في تقديمه.",
      "⚠️ Notice: this request was submitted " + daysTxt(n) + " after its date and may be rejected due to late submission.");
  }
  function lateForm(n, who) {
    return L("⚠️ تنبيه: مضى على تاريخ الطلب " + daysTxt(n) + ". يمكنك إرسال الطلب وسيصل إلى " + who +
      " للاعتماد، إلا أنه قد يتعرّض للرفض بسبب التأخر في تقديمه.",
      "⚠️ Notice: " + daysTxt(n) + " have passed since the request date. You may still submit it and it will reach " + who +
      " for approval; however, it may be rejected due to late submission.");
  }
  function lateBox(r) { var n = lateOf(r); return n ? '<p class="late">' + lateCard(n) + "</p>" : ""; }
  function leaveNote() {
    return L("📌 تنبيه: يجب على الموظف عند تقديم طلب الإجازة الحضور إلى القسم لاعتمادها، كما يجب عليه الحضور إلى القسم ومباشرة العمل فور انتهاء الإجازة.",
      "📌 Notice: when submitting a leave request, the employee must attend the department in person for its approval, and must also report to the department and resume duty immediately after the leave ends.");
  }
  function leaveBox(r) { return LEAVE_KINDS.indexOf(r.kind) >= 0 && r.status !== "r" ? '<p class="note-l">' + leaveNote() + "</p>" : ""; }

  /* ---------- مراحل الطلب: من يعتمده؟ ----------
     مهنيين ← مسؤول المهنيين | غير ذلك (حتى المتأخر) ← الإداري. رئيس القسم وضابط القسم للاطلاع فقط
     بعد الاعتماد ← الإداري للتنفيذ. مدير النظام يقدر على كل المراحل. */
  function stage(r) {
    if (r.status === "r") return "rej";
    if (r.status === "a") return r.done_at ? "done" : "exec";
    if (isPro(r) && !r.pro_by) return "pro";
    if (!isPro(r) && inZam(r) && !r.cmd_by) return "cmd"; // أمر الزام أو مساعده (ومنه الدوام الصباحي) أولًا، ثم الإداري
    return "clerk"; // الإداري يعتمد الدوام الصباحي فقط
  }
  var STAGE_ROLES = { pro: "ms", cmd: "zs", clerk: "as", exec: "as" };
  function canAct(u, r) {
    var sg = stage(r), s = STAGE_ROLES[sg];
    if (!(u && s && s.indexOf(u.role) >= 0)) return false;
    return sg !== "cmd" || u.role !== "z" || (cmdOwns(u, zamOf(r)) && r.user_id !== u.id); // ما يعتمد طلبه بنفسه
  }
  function rejText(r) { return r.auto_rejected ? L("تجاوز الحد الشهري للاستئذانات (" + LIMIT + ")", "Monthly permission limit (" + LIMIT + ") exceeded") : r.reject_reason; }

  /* ---------- التخزين ---------- */
  var db = null, memUid = null;
  function nextRef(D, when) {
    var y = new Date(when).getFullYear();
    D.seq.out = D.seq.out || {};
    D.seq.out[y] = (D.seq.out[y] || 0) + 1;
    return y + "/" + ("000" + D.seq.out[y]).slice(-4);
  }
  function seed() {
    var t = new Date(), now = t.getTime();
    function d(n) { return ymd(addDays(t, n)); }
    function at(n, h) { var x = addDays(t, n); x.setHours(h || 9, 15, 0, 0); return x.toISOString(); }
    var medImg = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="380"><rect width="100%" height="100%" fill="#f8fafc" stroke="#0a2342" stroke-width="6"/>' +
      '<text x="50%" y="45%" font-size="34" text-anchor="middle" font-family="Tahoma" fill="#0a2342">صورة طبية تجريبية</text>' +
      '<text x="50%" y="62%" font-size="20" text-anchor="middle" font-family="Tahoma" fill="#e8501c">Demo only</text></svg>');
    // [id, اسم المستخدم, الصلاحية, الاسم, المسمى, الرتبة]
    var u = [
      [1, "admin", "s", "عبدالرزاق الهاجري", "مدير النظام", ""],
      [2, "head", "h", "فهد عبدالرحمن الفيلكاوي", "رئيس القسم", "مقدم مهندس بحري"],
      [3, "officer", "o", "فهد سالم المطيري", "ضابط القسم", ""],
      [4, "clerk", "a", "نورة عبدالله الشمري", "إداري شؤون الموظفين", ""],
      [5, "emp", "e", "أحمد علي الكندري", "فني كهرباء", ""],
      [6, "emp2", "e", "سارة يوسف الرشيدي", "مهندسة إلكترونيات", ""],
      [7, "pro", "m", "سالم ناصر العجمي", "مسؤول المهنيين", ""],
      [8, "clerk2", "a", "مريم خالد العتيبي", "إداري", ""],
      [9, "pemp", "e", "راشد حمد الديحاني", "مهني كهرباء", ""],
      [10, "zam1", "z", "بدر فيصل العنزي", "أمر الزام الأول", "نقيب", "1"],
      [11, "zam2", "z", "حمد ناصر المري", "أمر الزام الثاني", "نقيب", "2"],
      [12, "zam3", "z", "يوسف خالد الصباح", "أمر الزام الثالث", "ملازم أول", "3"],
      [13, "asst1", "z", "مشعل عادل الرشيدي", "مساعد أمر الزام الأول", "ملازم", "1", 1],
      [14, "asst2", "z", "عبدالعزيز سعد الهاجري", "مساعد أمر الزام الثاني", "ملازم", "2", 1],
      [15, "asst3", "z", "طلال محمد العجمي", "مساعد أمر الزام الثالث", "ملازم", "3", 1]
    ].map(function (x) {
      return { id: x[0], username: x[1], password: "123456", role: x[2], full_name: x[3], job_title: x[4], rank: x[5],
               civil_id: "2900101000" + pad(x[0]), phone: "5" + ("000000" + x[0]).slice(-7), duty: x[0] === 4 ? ymd(t) : "", pro: x[0] === 9,
               zam: x[0] === 6 ? "1" : "m", pat: x[0] === 6 ? "2-4" : "m", zam_cmd: x[6] || "", asst: !!x[7], mil_no: x[0] === 9 ? "45127" : "", photo: "" };
    });
    function R(o) {
      return Object.assign({ date_to: "", depart_date: "", time_from: "", time_to: "", meet_with: "", meet_reason: "", perm_period: "", notes: "", med: "", secret: "",
        status: "p", pro_by: null, pro_at: null, pro_proxy: false, decided_by: null, decided_at: null, dec_role: "", reject_reason: "", auto_rejected: false,
        done_by: null, done_at: null, followups: [] }, o);
    }
    var reqs = [
      R({ id: 1, user_id: 5, kind: "perm", date_from: d(1), time_from: "07:00", time_to: "10:00", perm_period: "start", notes: "مراجعة مستشفى", secret: "1234", created: at(0, 8) }),
      R({ id: 2, user_id: 6, kind: "meet", date_from: d(2), time_from: "10:00", time_to: "10:30", meet_with: "head", meet_reason: "مناقشة جدول المناوبات للشهر القادم", secret: "5678", created: at(-1, 11) }),
      R({ id: 3, user_id: 5, kind: "leave", date_from: d(-12), date_to: d(-8), secret: "1234", status: "a", decided_by: 4, decided_at: at(-14), dec_role: "clerk", created: at(-15) }),
      R({ id: 4, user_id: 6, kind: "emer", date_from: d(-5), date_to: d(-4), status: "a", decided_by: 4, decided_at: at(-5), dec_role: "clerk", done_by: 4, done_at: at(-4, 12), created: at(-6) }),
      R({ id: 5, user_id: 5, kind: "med", date_from: d(-3), date_to: d(-2), med: medImg, secret: "1234", status: "a", decided_by: 8, decided_at: at(-2), dec_role: "clerk",
          followups: [{ note: "الطبية غير واضحة، يرجى إرسال نسخة أوضح", by: 4, at: at(-1, 10) }], created: at(-2, 8) }),
      R({ id: 6, user_id: 6, kind: "perm", date_from: d(-9), time_from: "11:00", time_to: "14:00", perm_period: "end", status: "r", decided_by: 4, decided_at: at(-9), dec_role: "clerk", reject_reason: "ضغط عمل في القسم ذلك اليوم", created: at(-10) }),
      R({ id: 7, user_id: 5, kind: "leave", date_from: d(-70), date_to: d(-63), status: "a", decided_by: 4, decided_at: at(-75), dec_role: "clerk", done_by: 4, done_at: at(-74), created: at(-76) }),
      R({ id: 8, user_id: 9, kind: "pleave", date_from: d(5), date_to: d(9), secret: "4321", created: at(0, 9) }),
      R({ id: 9, user_id: 9, kind: "pexit", depart_date: d(14), date_from: d(14), date_to: d(28), notes: "سفر خارج البلاد", secret: "4321", status: "a", pro_by: 7, pro_at: at(-1, 12), created: at(-2, 10) }),
      R({ id: 10, user_id: 6, kind: "emer", date_from: d(-6), date_to: d(-5), notes: "ظرف عائلي", secret: "5678", created: at(0, 7) }),
      R({ id: 11, user_id: 5, kind: "med", date_from: d(-9), date_to: d(-8), med: medImg, status: "a", decided_by: 8, decided_at: at(-3, 11), dec_role: "clerk", done_by: 4, done_at: at(-2, 9), created: at(-4, 8) })
    ];
    // زام الإداري التجريبي: إداريّان بالتناوب (يوم عمل ويوم راحة) + مدير النظام بأيام ثابتة
    var roster = [
      { id: 1, uid: 4, name: "", phone: "", mode: "cycle", days: [], on: 1, off: 1, start: d(0) },
      { id: 2, uid: 8, name: "", phone: "", mode: "cycle", days: [], on: 1, off: 1, start: d(1) },
      { id: 3, uid: 1, name: "", phone: "", mode: "week", days: [0, 1, 2, 3, 4], on: 1, off: 0, start: d(0) }
    ];
    var D = { users: u, reqs: reqs, roster: roster, audit: [], statOk: {}, seq: { u: 16, r: 12, out: {}, d: 4 }, meetBlocks: {}, seenMeet: {}, seeded: now };
    reqs.slice().sort(function (a, b) { return a.created < b.created ? -1 : 1; }).forEach(function (r) { r.ref = nextRef(D, r.created); });
    // سجل عمليات تجريبي مبني على الطلبات (للتنبيهات وسجل العمليات)
    reqs.forEach(function (r) {
      var lt = lateBy(r.kind, r.date_from, r.created), A = D.audit;
      A.push({ who: r.user_id, act: lt ? "late" : "submit", rid: r.id, x: lt || "", at: r.created });
      if (r.pro_by) A.push({ who: r.pro_by, act: "pro_ok", rid: r.id, x: "", at: r.pro_at });
      if (r.decided_by) A.push({ who: r.decided_by, act: r.status === "r" ? "rej" : lt ? "ok_late" : "ok", rid: r.id, x: "", at: r.decided_at });
      r.followups.forEach(function (f) { A.push({ who: f.by, act: "follow", rid: r.id, x: "", at: f.at }); });
      if (r.done_by) A.push({ who: r.done_by, act: "done", rid: r.id, x: "", at: r.done_at });
    });
    D.audit.sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    return D;
  }
  function load() {
    if (db) return db;
    try { var s = localStorage.getItem(KEY); if (s) db = JSON.parse(s); } catch (e) { db = null; }
    if (!db || !db.users) { db = seed(); save(); }
    if (!db.statOk) db.statOk = {};
    if (!db.seq.out) db.seq.out = {};
    db.users.forEach(function (u) { if (u.pro === undefined) u.pro = u.role === "e" && proTitle(u.job_title); if (!u.zam) u.zam = "m"; if (!u.pat) u.pat = u.zam === "m" ? "m" : "1-2"; });
    if (!db.rotaAnchor) db.rotaAnchor = "2026-01-04";
    if (!db.sites) db.sites = DEF_SITES.slice();
    if (!db.patrols) db.patrols = DEF_PATROLS.map(function (n) { return { name: n, site: "" }; });
    if (!db.siteForms) db.siteForms = {};
    if (!db.meetBlocks) db.meetBlocks = {};
    var fixed = 0;
    db.users.forEach(function (u) { if (u.role === "z" && !/^[123]$/.test(u.zam_cmd || "")) { u.role = "e"; u.zam_cmd = ""; u.asst = false; if (/الدوام الصباحي/.test(u.job_title)) u.job_title = "موظف"; fixed++; } });
    if (fixed) save();
    if (!db.seenMeet) db.seenMeet = {};
    if (!db.roster) { // ترقية: أنشئ زام الإداري من الإداريين الحاليين
      var t0 = today(), t1 = ymd(addDays(new Date(), 1));
      db.roster = db.users.filter(function (u) { return u.role === "a"; }).map(function (u, i) {
        return { id: i + 1, uid: u.id, name: "", phone: "", mode: "cycle", days: [], on: 1, off: 1, start: u.duty === t0 ? t0 : t1 };
      });
      db.seq.d = db.roster.length + 1; save();
    }
    // ترقية بيانات النسخة السابقة: رقم صادر لكل طلب، وربط سجل العمليات بالطلب
    var miss = db.reqs.filter(function (r) { return !r.ref; }).sort(function (a, b) { return a.created < b.created ? -1 : 1; });
    miss.forEach(function (r) { r.ref = nextRef(db, r.created); });
    db.audit.forEach(function (a) { if (a.rid == null && a.target) { var m = /^طلب (\d+)$/.exec(a.target); if (m) a.rid = +m[1]; } });
    if (miss.length) save();
    return db;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { flash("err", L("تعذّر حفظ البيانات في المتصفح (المساحة ممتلئة أو التخزين مقفل)", "Could not save data in the browser (storage full or blocked)")); return false; }
  }
  function getUid() { try { var v = sessionStorage.getItem(KEY + "_uid"); return v ? +v : memUid; } catch (e) { return memUid; } }
  function setUid(v) { memUid = v; try { if (v) sessionStorage.setItem(KEY + "_uid", v); else sessionStorage.removeItem(KEY + "_uid"); } catch (e) {} }
  function me() { var id = getUid(); return id ? userById(id) : null; }
  function userById(id) { return load().users.filter(function (u) { return u.id === id; })[0] || null; }
  function uname(id) { var u = userById(id); return u ? u.full_name : "—"; }
  function nameLine(u) { return u.rank ? u.rank + " / " + u.full_name : u.full_name; }
  /* ---------- زام الإداري: مدير النظام يحدد المداومين وآلية العمل، والنظام يحسب تلقائيًا ---------- */
  var WD = [["الأحد", "Sun"], ["الإثنين", "Mon"], ["الثلاثاء", "Tue"], ["الأربعاء", "Wed"], ["الخميس", "Thu"], ["الجمعة", "Fri"], ["السبت", "Sat"]];
  function dutyName(e) { var u = e.uid ? userById(e.uid) : null; return u ? u.full_name : e.name; }
  function dutyPhone(e) { var u = e.uid ? userById(e.uid) : null; return e.phone || (u ? u.phone : ""); }
  function dutyOn(e, d) {
    d = d || new Date();
    var day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (e.mode === "cycle") {
      var len = (+e.on || 0) + (+e.off || 0); if (!len || !e.start) return false;
      var diff = Math.round((day - parseDate(e.start)) / 864e5);
      return ((diff % len) + len) % len < +e.on;
    }
    return (e.days || []).indexOf(day.getDay()) >= 0;
  }
  function dutyOf(u) { return load().roster.filter(function (e) { return e.uid === u.id; })[0] || null; }
  function onDuty(u) { var e = dutyOf(u); return !!(e && dutyOn(e)); }
  function nextDuty(e) { for (var i = 1; i <= 120; i++) { var d = addDays(new Date(), i); if (dutyOn(e, d)) return d; } return null; }
  function dutyRule(e) {
    if (e.mode === "cycle") return L("مناوبة دورية: أيام العمل " + e.on + " / أيام الراحة " + e.off + "، بدءًا من " + e.start,
      "Rotation: " + daysTxt(+e.on) + " on, " + daysTxt(+e.off) + " off, starting " + e.start);
    return L("أيام ثابتة: ", "Fixed days: ") + (e.days || []).slice().sort().map(function (i) { return T(WD[i]); }).join(L("، ", ", "));
  }
  // وقت دخول الزام وخروجه (إذا كان الخروج قبل الدخول أو مساويًا له فهو في اليوم التالي)
  function shiftTimes(e) { return { tin: (e && e.tin) || "07:00", tout: (e && e.tout) || "07:00" }; }
  function shiftSpanTxt(e) {
    var t = shiftTimes(e), nx = toMin(t.tout) <= toMin(t.tin);
    return L("الزام من " + t.tin + " إلى " + t.tout + (nx ? " (اليوم التالي)" : ""), "Shift " + t.tin + " to " + t.tout + (nx ? " (next day)" : ""));
  }
  function dutyToday() { return load().roster.filter(function (e) { return dutyOn(e); }); }
  function reqById(id) { return load().reqs.filter(function (r) { return r.id === id; })[0]; }

  /* ---------- سجل العمليات ---------- */
  var ACTS = {
    submit: ["تقديم الطلب", "Request submitted"], late: ["تقديم طلب متأخر", "Late request submitted"],
    auto: ["رفض تلقائي لتجاوز الحد الشهري", "Auto-rejected (monthly limit exceeded)"],
    pro_ok: ["اعتماد مسؤول المهنيين", "Professionals Officer approval"], pro_rej: ["رفض مسؤول المهنيين", "Professionals Officer rejection"],
    ok: ["اعتماد الطلب", "Request approved"], ok_late: ["اعتماد طلب متأخر", "Late request approved"], rej: ["رفض الطلب", "Request rejected"],
    follow: ["طلب متابعة", "Follow-up requested"], done: ["تم عمل اللازم", "Completed"], print: ["طباعة الطلب", "Request printed"],
    reveal: ["عرض الرقم السري", "Secret number viewed"], remind: ["تذكير الإداري", "Clerk reminded"], stat: ["اعتماد الإحصائية", "Statistics approved"],
    duty_add: ["إضافة إلى زام الإداري", "Added to duty roster"], duty_edit: ["تعديل زام الإداري", "Duty roster edited"], duty_del: ["حذف من زام الإداري", "Removed from duty roster"], user_edit: ["تعديل بيانات موظف", "Employee details edited"],
    cmd_ok: ["اعتماد أمر الزام", "Shift commander approval"], cmd_rej: ["رفض أمر الزام", "Shift commander rejection"],
    mblock: ["إغلاق يوم للمقابلات", "Meeting day closed"], pwd_change: ["تغيير كلمة المرور", "Password changed"], pwd_view: ["عرض كلمة مرور موظف", "Viewed an employee password"], munblock: ["فتح يوم للمقابلات", "Meeting day reopened"]
  };
  function log(act, rid, x) {
    var u = me();
    load().audit.unshift({ who: u ? u.id : null, act: act, rid: rid || null, x: x == null ? "" : x, at: new Date().toISOString() });
    db.audit = db.audit.slice(0, 400);
  }
  function actText(a) {
    if (!a.act) return a.action || "";
    var t = T(ACTS[a.act]) || a.act;
    if (a.act === "late") t += " (" + daysTxt(+a.x) + ")";
    else if (a.x === "proxy") t += L(" (بالنيابة)", " (on behalf)");
    else if (a.x) t += " — " + a.x;
    return t;
  }

  /* ---------- رسائل ---------- */
  var flashes = [];
  function flash(type, text) { flashes.push({ type: type, text: text }); }

  /* ---------- التوجيه ---------- */
  var ROUTES = {
    login: { anon: true, view: viewLogin },
    register: { anon: true, view: viewRegister },
    home: { roles: "emhoasz", view: viewHome },
    my: { roles: "emhoasz", view: viewMy },
    pro: { roles: "ms", view: viewPro },
    review: { roles: "hos", view: viewReview },
    queue: { roles: "as", view: viewQueue },
    stats: { roles: "mhoas", view: viewStats },
    users: { roles: "s", view: viewUsers },
    site: { roles: "emhoasz", view: viewSite },
    sites: { roles: "s", view: viewSites },
    zam: { roles: "zs", view: viewZam },
    meetcal: { roles: "hs", view: viewMeetCal },
    account: { roles: "emhoasz", view: viewAccount },
    audit: { roles: "hs", view: viewAudit },
    duty: { roles: "s", view: viewDuty }
  };
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, ""), i = h.indexOf("?"), q = {};
    var path = i < 0 ? h : h.slice(0, i);
    if (i >= 0) h.slice(i + 1).split("&").forEach(function (kv) { var p = kv.split("="); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " ")); });
    return { path: path, q: q };
  }
  function go(path) { if (location.hash === "#/" + path) render(); else location.hash = "#/" + path; }
  function applyLang() {
    var h = document.documentElement;
    h.lang = LANG; h.dir = LANG === "en" ? "ltr" : "rtl";
    document.title = T(["خفر السواحل - قسم الكهرباء والإلكترونيات", "Coast Guard - Electrical & Electronics Dept."]);
  }
  function langBtn(cls) { return '<button type="button" class="' + (cls || "lang") + '" data-act="lang">' + L("English", "عربي") + "</button>"; }

  function render() {
    var r = parseHash(), u = me(), route = ROUTES[r.path];
    if (!u) { if (!route || !route.anon) { if (r.path !== "login") return go("login"); } }
    else if (!route || route.anon) return go(HOME[u.role]);
    else if (route.roles.indexOf(u.role) < 0) { flash("err", L("ليس لديك صلاحية لهذه الصفحة", "You do not have access to this page")); return go(HOME[u.role]); }
    route = ROUTES[r.path];
    route.after = null;
    if (r.path !== "stats") statTemp = null;
    var body = route.view(r.q, u);
    var msgs = flashes.map(function (m) { return '<p class="msg ' + m.type + '">' + esc(m.text) + "</p>"; }).join("");
    flashes = [];
    document.body.classList.toggle("auth-bg", !u);
    document.body.classList.toggle("app-bg", !!u);
    document.body.classList.remove("menu-open");
    document.getElementById("app").innerHTML = u ? layout(u, r, msgs + body) : authLayout(msgs + body);
    window.scrollTo(0, 0);
    if (route.after) route.after();
  }

  /* ---------- الهيكل الجديد: شريط علوي + قائمة جانبية + تذييل + شريط سفلي للجوال ---------- */
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chart: '<path d="M12 20V10M18 20V4M6 20v-4"/>',
    history: '<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    clip: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 12h6M9 16h6"/>',
    chev: '<path d="m15 18-6-6 6-6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    fwd: '<path d="m13 17 5-5-5-5M6 17l5-5-5-5"/>',
    mega: '<path d="m3 11 18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    user: '<circle cx="12" cy="8" r="4.2"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5"/>'
  };
  function logos(cls) {
    return '<span class="logos' + (cls ? " " + cls : "") + '"><img src="logo.png" alt="' + L("شعار خفر السواحل", "Coast Guard emblem") + '"><img src="logo-moi.png" alt="' + L("شعار وزارة الداخلية", "Ministry of Interior emblem") + '"></span>';
  }
  var SLOGAN = ["نحو سواحل آمنة، ومنظومة متطورة", "Towards safe coasts, and an advanced system"];
  function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || "") + "</svg>"; }
  var MON = [["يناير", "January"], ["فبراير", "February"], ["مارس", "March"], ["أبريل", "April"], ["مايو", "May"], ["يونيو", "June"], ["يوليو", "July"], ["أغسطس", "August"],
             ["سبتمبر", "September"], ["أكتوبر", "October"], ["نوفمبر", "November"], ["ديسمبر", "December"]];
  function hm() { var d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function dateLong() { var d = new Date(); return T(WD[d.getDay()]) + " " + d.getDate() + " " + T(MON[d.getMonth()]) + " " + d.getFullYear(); }
  var KW_FLAG = '<svg viewBox="0 0 12 6" aria-hidden="true"><rect width="12" height="2" fill="#007a3d"/><rect y="2" width="12" height="2" fill="#fff"/><rect y="4" width="12" height="2" fill="#ce1126"/><path d="M0 0 3 2v2L0 6z" fill="#000"/></svg>';
  // أعداد الإجراءات المطلوبة من المستخدم (للجرس والشارات)
  function counts(u) {
    var R = load().reqs, n = function (f) { return R.filter(f).length; };
    var c = { clerk: n(function (r) { return stage(r) === "clerk"; }), exec: n(function (r) { return stage(r) === "exec"; }), pro: n(function (r) { return stage(r) === "pro"; }),
              pending: n(function (r) { return r.status === "p"; }), mine: n(function (r) { return r.user_id === u.id && r.status === "p"; }),
              cmd: n(function (r) { return stage(r) === "cmd" && (u.role !== "z" || (cmdOwns(u, zamOf(r)) && r.user_id !== u.id)); }), meet: newMeets(u).length };
    c.bell = { e: c.mine, m: c.pro, h: c.pending + c.meet, o: c.pending, a: c.clerk + c.exec, s: c.clerk + c.exec + c.pro + c.cmd + c.meet, z: c.cmd }[u.role] || 0;
    c.bellHref = c.meet ? "#/meetcal" : { e: "#/my", m: "#/pro?f=w", h: "#/review?f=p", o: "#/review?f=p", a: "#/queue?f=w", s: "#/queue?f=w", z: "#/zam?f=w" }[u.role];
    return c;
  }
  function mainHref(u) { return { e: "#/my", m: "#/pro", h: "#/review", o: "#/review", a: "#/queue?f=w", s: "#/queue?f=w", z: "#/zam?f=w" }[u.role]; }
  function topbar(u, c) {
    return '<header class="top noprint"><button type="button" class="burger" data-act="menu" aria-label="' + L("القائمة", "Menu") + '">' + ic("menu") + "</button>" +
      '<a class="brand" href="#/home">' + logos() + '<span><b>' + T(ORG) + "</b><small>" + T(DEPT) + "</small></span></a>" +
      '<div class="tinfo"><span class="ti">' + ic("clock") + '<b id="clk">' + hm() + '</b></span><span class="ti">' + ic("calendar") + '<b id="dte">' + dateLong() + "</b></span>" +
      '<a class="bell" href="' + c.bellHref + '" title="' + L("بانتظار إجراء", "Awaiting action") + '">' + ic("bell") + (c.bell ? "<i>" + c.bell + "</i>" : "") + "</a>" +
      '<a class="who" href="#/account" title="' + L("حسابي", "My account") + '"><small>' + L("أهلًا وسهلًا", "Welcome") + "</small><b>" + esc(titleName(u)) + "</b></a>" +
      '<a class="ava-l" href="#/account" title="' + L("حسابي — تغيير كلمة المرور", "My account — change password") + '">' + avaHtml(u) + "</a></div></header>";
  }
  function sideNav(u, r, c) {
    var cur = r.path, f = r.q.f || "";
    function item(href, label, icon, roles, badge, on) {
      if (roles.indexOf(u.role) < 0) return "";
      return '<a href="' + href + '"' + (on ? ' class="on"' : "") + ">" + ic(icon) + "<span>" + label + "</span>" + (badge ? '<i class="bdg">' + badge + "</i>" : "") + "</a>";
    }
    function group(title, items) { var h = items.join(""); return h ? '<div class="sg"><h4>' + title + "</h4>" + h + "</div>" : ""; }
    return '<div class="sh-in"><div class="side-who">' + avaHtml(u) + "<span><b>" + esc(titleName(u)) + "</b><small>" + roleOf(u) + "</small></span></div>" +
      item("#/home", L("الرئيسية", "Home"), "home", "emhoasz", 0, cur === "home") +
      group(L("إدارة الطلبات", "Requests"), [
        item("#/my", L("طلباتي", "My requests"), "file", "emhoasz", 0, cur === "my"),
        item("#/site", L("نموذج زيارة المواقع", "Site-visit form"), "clip", "emhoasz", 0, cur === "site"),
        item("#/review", L("متابعة الطلبات", "Requests overview"), "list", "hos", c.pending, cur === "review"),
        item("#/pro", L("اعتماد المهنيين", "Professionals approval"), "check", "ms", c.pro, cur === "pro"),
        item("#/zam?f=w", L("اعتماد الزام", "Shift approvals"), "check", "zs", c.cmd, cur === "zam"),
        item("#/queue?f=w", L("اعتماد الطلبات", "Approve requests"), "check", "as", c.clerk, cur === "queue" && (f === "w" || !f)),
        item("#/queue?f=n", L("تنفيذ الطلبات", "Execute requests"), "sliders", "as", c.exec, cur === "queue" && !!f && f !== "w")
      ]) +
      group(L("إدارة الموظفين", "Staff"), [
        item("#/users", L("الموظفون والصلاحيات", "Staff & permissions"), "users", "s", 0, cur === "users"),
        item("#/duty", L("زام الإداري", "Duty roster"), "calendar", "s", 0, cur === "duty"),
        item("#/sites", L("المواقع والدوريات", "Sites & patrols"), "list", "s", 0, cur === "sites"),
        item("#/meetcal", L("مواعيد المقابلات", "Meeting calendar"), "calendar", "hs", c.meet, cur === "meetcal")
      ]) +
      group(L("التقارير والإدارة", "Reports & admin"), [
        item("#/stats", L("الإحصائيات والتقارير", "Statistics & reports"), "chart", "mhoas", 0, cur === "stats"),
        item("#/audit", L("سجل العمليات", "Audit log"), "history", "hs", 0, cur === "audit")
      ]) +
      '<div class="sg">' + '<a href="#/account"' + (cur === "account" ? ' class="on"' : "") + ">" + ic("user") + "<span>" + L("حسابي وكلمة المرور", "My account & password") + "</span></a>" +
      '<button type="button" data-act="lang">' + ic("globe") + "<span>" + L("English", "عربي") + "</span></button>" +
      '<button type="button" data-act="logout">' + ic("logout") + "<span>" + L("تسجيل الخروج", "Log out") + "</span></button></div></div>";
  }
  function tabbar(u, r) {
    var cur = "#/" + r.path, mh = mainHref(u);
    function t(href, icon, label, on) { return '<a href="' + href + '"' + (on ? ' class="on"' : "") + ">" + ic(icon) + "<span>" + label + "</span></a>"; }
    return '<nav class="tabbar noprint">' + t("#/home", "home", L("الرئيسية", "Home"), r.path === "home") +
      (mh !== "#/my" ? t(mh, "check", L("الإجراءات", "Actions"), mh.indexOf(cur) === 0) : "") +
      t("#/my", "file", L("طلباتي", "My requests"), r.path === "my") +
      ("mhoas".indexOf(u.role) >= 0 ? t("#/stats", "chart", L("الإحصائيات", "Statistics"), r.path === "stats") : "") +
      '<button type="button" data-act="logout">' + ic("logout") + "<span>" + L("خروج", "Log out") + "</span></button></nav>";
  }
  function footer() {
    return '<footer class="foot noprint"><span class="kw">' + KW_FLAG + L("الإدارة العامة لخفر السواحل – دولة الكويت", "General Administration of Coast Guard – State of Kuwait") +
      '</span><span class="by">' + CREDIT.replace("ABDULRAZZAQ ALHAJRI", "<b>ABDULRAZZAQ ALHAJRI</b>") + "</span></footer>";
  }
  var PT = { my: ["طلباتي", "My requests"], review: ["متابعة الطلبات", "Requests overview"], pro: ["اعتماد المهنيين", "Professionals approval"],
             queue: ["اعتماد وتنفيذ الطلبات", "Approve & execute requests"], site: ["نموذج زيارة المواقع (بدل الموقع)", "Site-visit form (site allowance)"],
             sites: ["المواقع والدوريات", "Sites & patrols"], zam: ["اعتماد طلبات الزام", "Shift requests approval"], stats: ["الإحصائيات والتقارير", "Statistics & reports"] };
  function layout(u, r, content) {
    var c = counts(u);
    return '<div class="lay">' + topbar(u, c) + '<div class="body"><aside class="side noprint" id="side">' + sideNav(u, r, c) + "</aside>" +
      '<div class="scrim noprint" data-act="menu"></div><main>' +
      '<div class="demo noprint"><span>' + L("⚠️ نسخة عرض تجريبية — البيانات محفوظة في هذا المتصفح فقط. لا تُدخل أرقامًا سرية أو بيانات حقيقية.",
        "⚠️ Demo version — data is stored in this browser only. Do not enter real secret numbers or personal data.") +
      '</span><button type="button" data-act="reset">' + L("إعادة ضبط البيانات التجريبية", "Reset demo data") + "</button></div>" +
      (PT[r.path] ? '<h1 class="pt noprint">' + T(PT[r.path]) + "</h1>" : "") + content + "</main></div>" + footer() + tabbar(u, r) + "</div>";
  }
  setInterval(function () {
    var a = document.getElementById("clk"), b = document.getElementById("dte");
    if (a) a.textContent = hm(); if (b) b.textContent = dateLong();
  }, 15000);

  /* ---------- الرئيسية: لوحة المعلومات ---------- */
  function scopeFor(u) {
    var R = load().reqs;
    return u.role === "e" ? R.filter(function (r) { return r.user_id === u.id; }) : u.role === "m" ? R.filter(function (r) { return isPro(r) || r.user_id === u.id; })
      : u.role === "z" ? R.filter(function (r) { return r.user_id === u.id || (!isPro(r) && cmdSees(u, zamOf(r))); }) : R;
  }
  function hrefFor(u, k) {
    var M = {
      e: { p: "#/my", a: "#/my", x: "#/my", r: "#/my", all: "#/my" },
      m: { p: "#/pro?f=w", a: "#/pro?f=ok", x: "#/pro?f=ok", r: "#/pro?f=r", all: "#/pro?f=all" },
      h: { p: "#/review?f=p", a: "#/review?f=a", x: "#/review?f=a", r: "#/review?f=r", all: "#/review?f=all" },
      a: { p: "#/queue?f=w", a: "#/queue?f=all", x: "#/queue?f=n", r: "#/queue?f=r", all: "#/queue?f=all" },
      z: { p: "#/zam?f=w", a: "#/zam?f=ok", x: "#/zam?f=ok", r: "#/zam?f=r", all: "#/zam?f=all" }
    };
    return (M[u.role] || M[u.role === "o" ? "h" : "a"])[k];
  }
  // آخر التنبيهات حسب الصلاحية: الموظف طلباته، أمر الزام موظفي زامه، مسؤول المهنيين المهنيين،
  // الإداري الطلبات العادية (الصباحي + ما وصله من الزام والمهنيين)، ومدير النظام كل شيء
  function alertOk(u, a) {
    if ("sho".indexOf(u.role) >= 0) return true;
    var r = a.rid ? reqById(a.rid) : null;
    if (!r) return false;
    if (r.user_id === u.id) return true;
    if (u.role === "m") return isPro(r);
    if (u.role === "z") return !isPro(r) && cmdSees(u, zamOf(r));
    if (u.role === "a") return isPro(r) ? r.status === "a" : !inZam(r) || !!r.cmd_by;
    return false;
  }
  function dotOf(a) {
    return /^(ok|ok_late|pro_ok|cmd_ok|done|stat)$/.test(a.act) ? "g" : /^(rej|pro_rej|cmd_rej|auto)$/.test(a.act) ? "r" : /^(submit|late)$/.test(a.act) ? "b" : "o";
  }
  function viewHome(q, u) {
    var S = scopeFor(u), ids = {};
    S.forEach(function (r) { ids[r.id] = 1; });
    var cnt = function (f) { return S.filter(f).length; };
    var K4 = [
      ["blue", "list", cnt(function (r) { return r.status === "p"; }), L("طلبات جديدة", "New requests"), hrefFor(u, "p")],
      ["green", "check", cnt(function (r) { return r.status === "a"; }), L("طلبات معتمدة", "Approved requests"), hrefFor(u, "a")],
      ["orange", "clock", cnt(function (r) { return stage(r) === "exec"; }), L("قيد التنفيذ", "Being processed"), hrefFor(u, "x")],
      ["gray", "x", cnt(function (r) { return r.status === "r"; }), L("طلبات مرفوضة", "Rejected requests"), hrefFor(u, "r")]
    ];
    var latest = S.slice().sort(byCreated).slice(0, 5);
    var alerts = load().audit.filter(function (a) { return alertOk(u, a); }).slice(0, 5);
    var QK = [
      ["#/my", "plus", L("طلب جديد", "New request"), L("إجازة، مقابلة، طلبات أخرى…", "Leave, meeting, other requests…"), "emhoasz"],
      ["#/site", "clip", L("زيارة المواقع", "Site visits"), L("التواريخ تلقائيًا حسب نوبتك", "Dates filled from your shift"), "emhoasz"],
      ["#/zam?f=w", "check", L("اعتماد الزام", "Shift approvals"), L("طلبات موظفي زامك", "Your shift's requests"), "z"],
      ["#/meetcal", "calendar", L("مواعيد المقابلات", "Meeting calendar"), L("الحجوزات وإغلاق الأيام", "Bookings and closed days"), "hs"],
      ["#/queue?f=w", "check", L("اعتماد الطلبات", "Approve requests"), L("بانتظار اعتمادك", "Awaiting your approval"), "as"],
      ["#/pro?f=w", "check", L("اعتماد المهنيين", "Professionals approval"), L("طلبات المهنيين", "Professionals requests"), "m"],
      ["#/review", "list", L("متابعة الطلبات", "Requests overview"), L("للاطلاع والمتابعة", "View and follow up"), "ho"],
      ["#/my?new=ext", "fwd", L("تمديد إجازة", "Extend leave"), L("تمديد آخر إجازة اعتيادية", "Extend your last regular leave"), "e"],
      ["#/stats", "chart", L("لوحة الإحصائيات", "Statistics"), L("متابعة شاملة", "Full overview"), "mhoas"],
      ["#/duty", "calendar", L("زام الإداري", "Duty roster"), L("المداومون وآلية العمل", "Who is on duty"), "s"],
      ["#/audit", "history", L("سجل العمليات", "Audit log"), L("كل الكتب والإجراءات", "Every document and action"), "hs"],
      ["#/my", "file", L("طلباتي", "My requests"), L("حالة طلباتك وأختامها", "Your requests and stamps"), "emhoasz"]
    ].filter(function (x) { return x[4].indexOf(u.role) >= 0 && !(u.pro && x[0] === "#/my?new=ext"); }).slice(0, 5);
    return '<section class="hero-b"><div><span class="hb-org">' + T(ORG) + '</span><span class="hb-dept">' + T(DEPT) + "</span><h1>" + L("مرحبًا بك في النظام الإلكتروني", "Welcome to the electronic system") +
      '</h1><p class="slogan">' + T(SLOGAN) + "</p><p>" + esc(titleName(u)) + " — " + roleOf(u) + "</p></div></section>" + meetNote(u) +
      '<div class="kpis">' + K4.map(function (k) {
        return '<a class="kpi ' + k[0] + '" href="' + k[4] + '"><span class="kic">' + ic(k[1]) + "</span><span><b>" + k[2] + "</b><small>" + k[3] + "</small></span></a>";
      }).join("") + "</div>" +
      '<div class="dash"><section class="panel"><div class="ph">' + ic("clip") + "<h3>" + L("أحدث الطلبات", "Latest requests") + '</h3><a class="va" href="' + hrefFor(u, "all") + '">' + L("عرض الكل", "View all") + ic("chev") + "</a></div>" +
      '<div class="tw"><table class="dt"><thead><tr><th>' + L("رقم الطلب", "Request no.") + "</th><th>" + L("نوع الطلب", "Type") + "</th><th>" + L("الموظف", "Employee") + "</th><th>" + L("الحالة", "Status") + "</th><th>" + L("التاريخ", "Date") + "</th></tr></thead><tbody>" +
      (latest.length ? latest.map(function (r) {
        var st = pill(r, "my");
        return '<tr><td><button type="button" class="lnk inl" data-act="open-req" data-id="' + r.id + '">' + esc(r.ref) + "</button></td><td>" + esc(KR(r)) + "</td><td>" + esc(uname(r.user_id)) +
          '</td><td><span class="pill ' + st[0] + '">' + st[1] + "</span></td><td>" + ymd(new Date(r.created)) + "</td></tr>";
      }).join("") : '<tr><td colspan="5">' + L("لا توجد طلبات بعد.", "No requests yet.") + "</td></tr>") + "</tbody></table></div></section>" +
      '<section class="panel"><div class="ph">' + ic("mega") + "<h3>" + L("آخر التنبيهات", "Latest alerts") + "</h3>" + ("hs".indexOf(u.role) >= 0 ? '<a class="va" href="#/audit">' + L("عرض الكل", "View all") + ic("chev") + "</a>" : "") + "</div>" +
      '<ul class="alerts">' + (alerts.length ? alerts.map(function (a) {
        var r = a.rid ? reqById(a.rid) : null;
        return '<li><i class="dot ' + dotOf(a) + '"></i><span class="tx">' + esc(actText(a)) + (r ? ' — <button type="button" class="lnk inl" data-act="open-req" data-id="' + r.id + '">' + esc(r.ref) + "</button> / " + esc(uname(r.user_id)) : "") +
          "</span><time>" + ymdhm(a.at) + "</time></li>";
      }).join("") : "<li>" + L("لا توجد تنبيهات بعد.", "No alerts yet.") + "</li>") + "</ul></section></div>" +
      '<h3 class="qh">' + ic("plus") + L("اختصارات سريعة", "Quick shortcuts") + '</h3><div class="quick">' + QK.map(function (x) {
        return '<a class="qk" href="' + x[0] + '">' + ic(x[1]) + "<b>" + x[2] + "</b><small>" + x[3] + "</small></a>";
      }).join("") + "</div>";
  }

  /* ---------- الختم: اسم الشخص ومسماه ---------- */
  // ختم رسمي بيضاوي: اسم الجهة على الإطار (بالعربي دائمًا)، وبالوسط نوع الإجراء + الرتبة + الاسم + المسمى + التاريخ
  var stampSeq = 0;
  function stamp(uid, label, at, tone, mini) {
    var u = userById(uid); if (!u) return "";
    var n = ++stampSeq, rot = ((n * 37) % 8) - 4;
    var svg = '<svg viewBox="0 0 260 170" aria-hidden="true">' +
      '<ellipse cx="130" cy="85" rx="126" ry="81" fill="none" stroke="currentColor" stroke-width="3.4"/>' +
      '<ellipse cx="130" cy="85" rx="120" ry="75" fill="none" stroke="currentColor" stroke-width="1"/>' +
      '<ellipse cx="130" cy="85" rx="88" ry="50" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      '<text x="26" y="89" font-size="12" text-anchor="middle">★</text><text x="234" y="89" font-size="12" text-anchor="middle">★</text></svg>';
    return '<div class="stamp' + (tone ? " " + tone : "") + (mini ? " mini" : "") + '" style="--rot:' + rot + 'deg" title="' + esc(label + " — " + nameLine(u)) + '">' + svg + '<div class="ring"></div>' +
      '<div class="sc"><em>' + esc(label) + "</em>" + (u.rank ? "<small>" + esc(u.rank) + "</small>" : "") + "<b>" + esc(u.full_name) + "</b>" + (u.job_title && label.indexOf(u.job_title) < 0 ? "<span>" + esc(u.job_title) + "</span>" : "") +
      (at ? "<i>" + ymdhm(at) + "</i>" : "") + "</div></div>";
  }
  // كلام إطار الختم: SVG textPath يقطّع الحروف العربية في Safari/الآيفون،
  // فنكتب السطر عدل (متصل) على canvas ثم نحنيه شريحة شريحة على القوس، ونستخدمه كقناع للختم.
  function buildRing() {
    try {
      var S = 4, cv = document.createElement("canvas"); cv.width = 260 * S; cv.height = 170 * S;
      var ctx = cv.getContext("2d"); if (!ctx) return;
      var arc = function (txt, font, rx, ry, top) {
        var src = document.createElement("canvas"), sx = src.getContext("2d"), px = font[1] * S;
        sx.font = font[0] + " " + px + "px Tajawal, Tahoma, sans-serif";
        var W = Math.ceil(sx.measureText(txt).width) + 4, H = Math.ceil(px * 1.8), base = Math.round(px * 1.25);
        src.width = W; src.height = H;
        sx.font = font[0] + " " + px + "px Tajawal, Tahoma, sans-serif"; sx.direction = "rtl"; sx.textAlign = "center"; sx.fillStyle = "#000";
        sx.fillText(txt, W / 2, base);
        // جدول طول القوس: من اليسار إلى اليمين، فوق (θ من π إلى 2π) أو تحت (θ من π إلى 0)
        var N = 720, pts = [], len = [0], cx = 130 * S, cy = 85 * S;
        for (var i = 0; i <= N; i++) {
          var t = Math.PI + (top ? 1 : -1) * Math.PI * i / N;
          pts.push([cx + rx * S * Math.cos(t), cy + ry * S * Math.sin(t)]);
          if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        }
        var s0 = (len[N] - W) / 2, j = 0;
        for (var x = 0; x < W; x++) {
          var s = s0 + x + 0.5;
          while (j < N - 1 && len[j + 1] < s) j++;
          var f = (s - len[j]) / (len[j + 1] - len[j] || 1), a = pts[j], b = pts[j + 1];
          ctx.save();
          ctx.translate(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
          ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
          ctx.drawImage(src, x, 0, 1, H, -0.5, -base, 1.6, H);
          ctx.restore();
        }
      };
      arc(ORG[0], ["800", 12.5], 94, 55, true);
      arc(DEPT[0], ["700", 11.5], 100, 61, false);
      document.documentElement.style.setProperty("--ring", 'url("' + cv.toDataURL("image/png") + '")');
    } catch (e) { /* يبقى الختم بدون كلام الإطار */ }
  }
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load("800 50px Tajawal", "الإدارة"), document.fonts.load("700 46px Tajawal", "قسم")]).then(buildRing, buildRing);
  } else buildRing();

  function stamps(r) {
    var s = "", proLbl = r.pro_proxy ? L("عن مسؤول المهنيين", "for Professionals Officer") : L("مسؤول المهنيين", "Professionals Officer");
    if (r.pro_by) s += stamp(r.pro_by, L("اعتماد ", "Approved — ") + proLbl, r.pro_at);
    if (r.cmd_by) s += stamp(r.cmd_by, L("اعتماد ", "Approved — ") + roleOf(userById(r.cmd_by)), r.cmd_at);
    if (r.decided_by) {
      var rej = r.status === "r", role = r.dec_role || (rej && isPro(r) && !r.pro_by ? "pro" : "");
      var lbl = rej ? (role === "pro" ? L("رفض ", "Rejected — ") + proLbl : role === "cmd" ? L("رفض ", "Rejected — ") + roleOf(userById(r.decided_by)) : L("مرفوض", "Rejected"))
        : role === "chief" || (role !== "pro" && lateOf(r)) ? L("اعتماد (طلب متأخر)", "Approved (late request)") : L("اعتماد", "Approved");
      s += stamp(r.decided_by, lbl, r.decided_at, rej ? "red" : "");
    }
    if (r.done_by) s += stamp(r.done_by, L("تم عمل اللازم", "Completed"), r.done_at, "green");
    return s ? '<div class="stamps">' + s + "</div>" : "";
  }

  /* ---------- حقول النماذج ---------- */
  function field(name, label, attrs, errs, val) {
    attrs = attrs || {};
    var type = attrs.type || "text", a = "";
    Object.keys(attrs).forEach(function (k) { if (k !== "type") a += " " + k + '="' + esc(attrs[k]) + '"'; });
    var inp = type === "textarea" ? '<textarea name="' + name + '" id="f_' + name + '"' + a + ">" + esc(val) + "</textarea>"
      : '<input type="' + type + '" name="' + name + '" id="f_' + name + '"' + a + (type === "file" || type === "password" ? "" : ' value="' + esc(val) + '"') + ">";
    return '<div class="fld" data-fld="' + name + '"><label for="f_' + name + '">' + label + "</label>" + inp + errHtml(errs, name) + "</div>";
  }
  function select(name, label, opts, errs, val, blank) {
    var o = (blank ? '<option value="">---------</option>' : "") + Object.keys(opts).map(function (k) {
      return '<option value="' + k + '"' + (k === val ? " selected" : "") + ">" + esc(opts[k]) + "</option>";
    }).join("");
    return '<div class="fld" data-fld="' + name + '"><label for="f_' + name + '">' + label + '</label><select name="' + name + '" id="f_' + name + '">' + o + "</select>" + errHtml(errs, name) + "</div>";
  }
  function opts(map) { var o = {}; Object.keys(map).forEach(function (k) { o[k] = T(map[k]); }); return o; }
  function errHtml(errs, name) { return errs && errs[name] ? '<p class="err">' + esc(errs[name]) + "</p>" : ""; }
  function formData(form) { var o = {}; new FormData(form).forEach(function (v, k) { if (typeof v === "string") o[k] = v.trim(); }); return o; }
  function req() { return L("هذا الحقل مطلوب", "This field is required"); }

  /* ---------- تسجيل الدخول ---------- */
  var loginState = { errs: null, val: {} };
  var DEMO = ["admin", "head", "officer", "pro", "clerk", "zam1", "asst1", "emp", "emp2", "pemp", "zam2", "asst2"];
  function viewLogin() {
    var s = loginState; loginState = { errs: null, val: {} };
    var demo = DEMO.map(function (n) { return load().users.filter(function (u) { return u.username === n && u.password === "123456"; })[0]; }).filter(Boolean);
    return '<div class="auth">' + authHead("user", L("تسجيل الدخول", "Sign in"), L("أدخل بيانات حسابك للمتابعة", "Enter your account details to continue")) +
      '<form data-f="login">' + (s.errs ? '<p class="err">' + esc(s.errs) + "</p>" : "") +
      field("username", L("اسم المستخدم (الرقم المدني)", "Username (Civil ID)"), { autocomplete: "username", required: "", dir: "auto" }, null, s.val.username) +
      '<p class="note-u">📌 ' + L("اسم المستخدم هو <b>رقمك المدني</b> (12 رقمًا).", "Your username is your <b>Civil ID</b> (12 digits).") + "</p>" +
      '<div id="who-prev">' + whoPrev(s.val.username) + "</div>" +
      field("password", L("كلمة المرور", "Password"), { type: "password", autocomplete: "current-password", required: "" }) +
      '<button class="p wide">' + L("دخول", "Sign in") + '</button><a class="btn-out" href="#/register">' + L("موظف جديد؟ سجّل حسابك", "New employee? Create an account") + "</a></form>" +
      (demo.length ? '<div class="demo-box"><p>' + L("حسابات تجريبية (كلمة المرور <b>123456</b>) — اضغط للدخول مباشرة:", "Demo accounts (password <b>123456</b>) — tap to sign in:") + '</p><div class="demo-users">' + demo.map(function (u) {
        return '<button type="button" data-act="quick" data-u="' + esc(u.username) + '">' + esc(u.username) + "<small>" + roleOf(u) + "</small></button>";
      }).join("") + "</div></div>" : "") +
      '<p class="note">' + L("نسخة تجريبية — أي بيانات أو طلبات تُدخلها هنا تُحفظ في هذا المتصفح فقط.", "Demo version — anything you enter here is saved in this browser only.") +
      "</p></div>";
  }
  // بطاقة تعريف تظهر عند كتابة الرقم المدني (أو اسم المستخدم): الصورة والاسم والمسمى
  function findUser(v) {
    var nm = (v || "").trim().toLowerCase(), cid = enDigits(v || "");
    if (!nm) return null;
    return load().users.filter(function (x) { return x.username.toLowerCase() === nm || (cid.length === 12 && x.civil_id === cid); })[0] || null;
  }
  function whoPrev(v) {
    var u = findUser(v);
    return u ? '<div class="wprev">' + avaHtml(u) + "<span><b>" + esc(u.full_name) + "</b><small>" + esc(u.job_title) + (u.rank ? " — " + esc(u.rank) + "" : "") + "</small></span></div>" : "";
  }
  function authHead(icon, title, sub) {
    return '<div class="auth-h">' + ic(icon) + "<div><h2>" + title + "</h2><p>" + sub + "</p></div></div>";
  }
  // صفحات الدخول والتسجيل: نفس الشريط العلوي والتذييل، وصورة الطراد بجانب بطاقة الدخول
  function authLayout(content) {
    return '<div class="lay auth-lay"><header class="top"><a class="brand" href="#/login">' + logos() + '<span><b>' + T(ORG) + "</b><small>" + T(DEPT) + "</small></span></a>" +
      '<div class="tinfo"><span class="ti">' + ic("clock") + '<b id="clk">' + hm() + '</b></span><span class="ti">' + ic("calendar") + '<b id="dte">' + dateLong() + "</b></span>" +
      '<span><button type="button" class="tlang" data-act="lang">' + ic("globe") + "<span>" + L("English", "عربي") + "</span></button></span></div></header>" +
      '<div class="auth-wrap"><section class="auth-hero"><div><span class="ah-org">' + T(ORG) + '</span><span class="ah-dept">' + T(DEPT) + "</span>" + logos("ah-logos") +
      "<h1>" + L("مرحبًا بك في النظام الإلكتروني", "Welcome to the electronic system") + "</h1>" +
      '<p class="slogan">' + T(SLOGAN) + "</p></div></section>" +
      '<main class="auth-main">' + content + "</main></div>" + footer() + "</div>";
  }
  function doLogin(d) {
    var nm = (d.username || "").toLowerCase(), cid = enDigits(d.username || "");
    var u = load().users.filter(function (x) { return x.username.toLowerCase() === nm || (cid && x.civil_id === cid); })[0];
    if (!u || u.password !== d.password) { loginState = { errs: L("اسم المستخدم أو كلمة المرور غير صحيحة", "Incorrect username or password"), val: d }; return render(); }
    setUid(u.id); go(HOME[u.role]);
  }

  /* ---------- تسجيل موظف: اسم المستخدم = الرقم المدني، صورة شخصية، رقم عسكري للمهنيين، نظام العمل ---------- */
  var regState = { errs: {}, val: {} };
  function viewRegister() {
    var s = regState; regState = { errs: {}, val: {} };
    return '<div class="auth">' + authHead("users", L("تسجيل موظف جديد", "New employee registration"), L("أنشئ حسابك لتقديم الطلبات إلكترونيًا", "Create your account to submit requests online")) + '<form data-f="register">' +
      '<p class="note-u">📌 ' + L("انتبه: اسم المستخدم للدخول هو <b>رقمك المدني</b> (12 رقمًا).", "Note: your username for signing in is your <b>Civil ID</b> (12 digits).") + "</p>" +
      field("full_name", L("الاسم الثلاثي", "Full name (three parts)"), { required: "" }, s.errs, s.val.full_name) +
      field("job_title", L("المسمى الوظيفي", "Job title"), { required: "" }, s.errs, s.val.job_title) +
      field("civil_id", L("الرقم المدني (هو اسم المستخدم)", "Civil ID (this is your username)"), { required: "", inputmode: "numeric", maxlength: "12" }, s.errs, s.val.civil_id) +
      field("mil_no", L("الرقم العسكري (إلزامي للمهنيين)", "Military number (required for professionals)"), { inputmode: "numeric", maxlength: "12" }, s.errs, s.val.mil_no) +
      field("phone", L("رقم الهاتف", "Phone number"), { required: "", inputmode: "numeric", maxlength: "8" }, s.errs, s.val.phone) +
      select("pat", L("النوبة", "Shift pattern"), opts(PATS), s.errs, s.val.pat, true) +
      select("zam", L("الزام (لأصحاب النوبات)", "Shift (for shift workers)"), { "1": T(ZAMS["1"]), "2": T(ZAMS["2"]), "3": T(ZAMS["3"]) }, s.errs, s.val.zam, true) +
      field("photo", L("الصورة الشخصية", "Profile photo"), { type: "file", accept: "image/*", required: "" }, s.errs) +
      field("password1", L("كلمة المرور", "Password"), { type: "password", required: "", autocomplete: "new-password" }, s.errs) +
      field("password2", L("تأكيد كلمة المرور", "Confirm password"), { type: "password", required: "", autocomplete: "new-password" }, s.errs) +
      '<button class="p wide">' + L("إنشاء الحساب", "Create account") + '</button><a class="btn-out" href="#/login">' + L("لديك حساب؟ سجّل دخولك", "Have an account? Sign in") + "</a></form></div>";
  }
  function doRegister(form) {
    var d = formData(form), e = {}, D = load(), file = form.photo && form.photo.files[0];
    var fn = (d.full_name || "").split(/\s+/).filter(Boolean);
    if (fn.length < 3) e.full_name = L("اكتب الاسم الثلاثي كاملًا", "Enter your full three-part name");
    if (!d.job_title) e.job_title = req();
    var cid = enDigits(d.civil_id || ""), ph = enDigits(d.phone || ""), mil = enDigits(d.mil_no || ""), isProf = proTitle(d.job_title);
    if (!/^\d{12}$/.test(cid)) e.civil_id = L("الرقم المدني يجب أن يكون 12 رقمًا", "Civil ID must be 12 digits");
    else if (D.users.some(function (u) { return u.civil_id === cid || u.username === cid; })) e.civil_id = L("هذا الرقم المدني مسجّل من قبل", "This Civil ID is already registered");
    if (isProf && !mil) e.mil_no = L("الرقم العسكري إلزامي للمهنيين", "Military number is required for professionals");
    else if (mil && !/^\d{3,12}$/.test(mil)) e.mil_no = L("الرقم العسكري أرقام فقط", "Military number must be digits");
    if (!/^\d{8}$/.test(ph)) e.phone = L("رقم الهاتف يجب أن يكون 8 أرقام", "Phone number must be 8 digits");
    if (!PATS[d.pat]) e.pat = L("اختر النوبة", "Choose your shift pattern");
    else if (d.pat === "m") d.zam = "m";
    else if (!/^[123]$/.test(d.zam || "")) e.zam = L("اختر الزام", "Choose your shift");
    if (!file) e.photo = L("أضف صورتك الشخصية", "Add your profile photo");
    else if (!/^image\//.test(file.type)) e.photo = L("يجب أن يكون الملف صورة", "The file must be an image");
    if ((d.password1 || "").length < 6) e.password1 = L("كلمة المرور 6 أحرف على الأقل", "Password must be at least 6 characters");
    else if (d.password1 !== d.password2) e.password2 = L("كلمتا المرور غير متطابقتين", "Passwords do not match");
    if (Object.keys(e).length) { regState = { errs: e, val: d }; return render(); }
    shrink(file, 320).then(function (img) {
      D.users.push({ id: D.seq.u++, username: cid, password: d.password1, role: "e", full_name: fn.join(" "), job_title: d.job_title, rank: "", civil_id: cid, phone: ph, duty: "",
        pro: isProf, mil_no: mil, zam: d.zam, pat: d.pat, zam_cmd: "", photo: img });
      save();
      flash("ok", L("تم إنشاء الحساب — اسم المستخدم: " + cid + " (رقمك المدني)", "Account created — username: " + cid + " (your Civil ID)") +
        (isProf ? L(" — تم تسجيلك ضمن المهنيين (تابع لمسؤول المهنيين).", " — registered as a professional (under the Professionals Officer).") : ""));
      go("login");
    }, function () { regState = { errs: { photo: L("تعذّرت قراءة الصورة", "Could not read the image") }, val: d }; render(); });
  }

  /* ---------- طلباتي ---------- */
  function used(uid, y, m) {
    return load().reqs.filter(function (r) {
      var d = parseDate(r.date_from);
      return r.user_id === uid && r.kind === "perm" && d.getFullYear() === y && d.getMonth() === m && r.status !== "r";
    }).length;
  }
  // الحقول الظاهرة لكل نوع طلب
  var SHOW = {
    perm: ["date_from", "perm_period", "time_from", "time_to"],
    leave: ["date_from", "date_to"],
    emer: ["date_from", "date_to"],
    med: ["date_from", "date_to", "medical_image"],
    meet: ["time_from", "meet_with", "meet_reason"],
    pleave: ["date_from", "date_to"],
    pexit: ["depart_date", "date_from", "date_to"],
    ext: ["date_from", "date_to"]
  };
  var OPTIONAL = ["depart_date", "date_to", "perm_period", "time_from", "time_to", "meet_with", "meet_reason", "medical_image"];
  var myState = { errs: {}, val: {} };
  function viewMy(q, u) {
    var s = myState; myState = { errs: {}, val: {} };
    var t = new Date(), n = used(u.id, t.getFullYear(), t.getMonth()), v = s.val, e = s.errs, c = CATS[q.c] ? q.c : "", nw = CATS[q["new"]] ? q["new"] : "";
    var all = load().reqs.filter(function (r) { return r.user_id === u.id; }).sort(byCreated), items = byCat(all, c);
    ROUTES.my.after = toggleKind;
    setList(L("طلبات ", "Requests of ") + u.full_name + (c ? " — " + T(CATS[c].t) : ""), items);
    var cnt = function (st) { return all.filter(function (r) { return r.status === st; }).length; };
    var head = hello(u, [[n + " / " + LIMIT, L("استئذانات هذا الشهر", "Permissions this month")], [cnt("p"), L("قيد الاعتماد", "Pending")], [cnt("a"), L("معتمد", "Approved")]]) +
      "<h2>" + L("طلب جديد", "New request") + '</h2><p class="sub">' + L("اختر القسم المطلوب:", "Choose a section:") + "</p>" +
      '<div class="cats">' + catsFor(u).map(function (k) {
        return '<a href="' + link("my", { "new": k, c: c }) + '"' + (k === nw ? ' class="on"' : "") + "><i>" + CATS[k].icon + "</i><b>" + T(CATS[k].one) + "</b><small>" + T(CATS[k].d) + "</small></a>";
      }).join("") + "</div>";
    var list = "<h2>" + L("طلباتي", "My requests") + "</h2>" + catBar("my", { c: c }, all, items.length) +
      (items.length ? items.map(myCard).join("") : "<p>" + L("لا توجد طلبات في هذا القسم.", "No requests in this section.") + "</p>");
    if (nw && catsFor(u).indexOf(nw) < 0) nw = "";
    if (!nw) return head + list;
    if (nw === "ext") return head + extForm(u, e, v, c) + list;
    if (nw === "meet") return head + meetForm(u, e, v, c) + list;
    var C = CATS[nw], ks = C.kinds.filter(function (k) { return !(u.pro && PRO_BLOCK.indexOf(k) >= 0); }), kind = v.kind && ks.indexOf(v.kind) >= 0 ? v.kind : ks[0], sub = {};
    ks.forEach(function (k) { sub[k] = K(k); });
    return head +
      '<form class="box" data-f="req"><div class="fh"><b>' + C.icon + " " + L("طلب ", "Request: ") + T(C.one) + '</b><a href="' + link("my", { c: c }) + '">✕ ' + L("إغلاق", "Close") + "</a></div>" +
      (ks.length > 1 ? select("kind", L("النوع", "Type"), sub, e, kind) : '<input type="hidden" name="kind" id="f_kind" value="' + kind + '">') +
      (nw === "perm" ? '<p class="msg">' + L("استئذاناتك هذا الشهر: <b>" + n + " من " + LIMIT + "</b> — مدة الاستئذان <b>3 ساعات بالضبط</b>، وما زاد على الحد يرفضه النظام تلقائيًا.",
        "Your permissions this month: <b>" + n + " of " + LIMIT + "</b> — a permission is <b>exactly 3 hours</b>; anything over the limit is rejected automatically.") + "</p>" : "") +
      '<p class="sub" id="route-hint">' + routeTxt(u) + "</p>" +
      '<p class="sub" id="pro-hint" hidden>' + L("يُحال هذا الطلب إلى مسؤول المهنيين لاعتماده.", "This request goes to the Professionals Officer for approval.") + "</p>" +
      field("depart_date", L("تاريخ المغادرة", "Departure date"), { type: "date" }, e, v.depart_date) +
      '<div class="row">' + field("date_from", L("التاريخ / من تاريخ", "Date / from"), { type: "date", required: "" }, e, v.date_from) + field("date_to", L("إلى تاريخ", "To date"), { type: "date" }, e, v.date_to) + "</div>" +
      '<p class="late" id="late-hint" hidden></p>' +
      '<p class="note-l" id="leave-hint" hidden>' + leaveNote() + "</p>" +
      select("perm_period", L("وقت الاستئذان", "Permission time"), opts(PERIODS), e, v.perm_period, true) +
      '<div class="row">' + field("time_from", L("من الساعة", "From"), { type: "time" }, e, v.time_from) + field("time_to", L("إلى الساعة", "To"), { type: "time" }, e, v.time_to) + "</div>" +
      select("meet_with", L("المقابلة مع", "Meeting with"), opts(MEET), e, v.meet_with, true) +
      field("meet_reason", L("سبب المقابلة (إلزامي)", "Reason for the meeting (required)"), { type: "textarea", rows: "3", maxlength: "500" }, e, v.meet_reason) +
      field("medical_image", L("صورة الطبية", "Medical certificate photo"), { type: "file", accept: "image/*" }, e) +
      field("notes", L("ملاحظات", "Notes"), { type: "textarea", rows: "3" }, e, v.notes) +
      field("secret", L("الرقم السري لنظام جابر", "Jaber system secret number"), { type: "password", autocomplete: "off", required: "" }, e) +
      '<p class="sub">' + L("في النسخة التجريبية اكتب أي رقم (مثلًا 1234) — لا تكتب رقمك الحقيقي.", "In the demo, type any number (e.g. 1234) — never your real one.") + "</p>" +
      '<p><button class="p">' + L("إرسال الطلب", "Submit request") + "</button></p></form>" + list;
  }
  /* ---------- تمديد الإجازة: تُعبّأ بيانات آخر إجازة تلقائيًا، والموظف يختار تاريخ نهاية التمديد فقط ---------- */
  function extBases(uid) {
    return load().reqs.filter(function (r) { return r.user_id === uid && extable(r) && r.status !== "r"; })
      .sort(function (a, b) { var x = a.date_to || a.date_from, y = b.date_to || b.date_from; return x < y ? 1 : x > y ? -1 : byCreated(a, b); }).slice(0, 6);
  }
  function extInfo(b) {
    if (!b) return "";
    var end = b.date_to || b.date_from;
    return "<b>" + L("الإجازة الأصلية: ", "Original leave: ") + esc(KR(b)) + "</b><br>" + L("رقم الصادر: ", "Outgoing no.: ") + esc(b.ref) +
      " — " + L("من ", "from ") + esc(b.date_from) + L(" إلى ", " to ") + esc(end) + " (" + daysTxt(spanDays(b.date_from, end)) + ")" +
      " — " + L("الحالة: ", "Status: ") + pill(b, "my")[1];
  }
  function extForm(u, e, v, c) {
    var top = '<form class="box" data-f="req"><div class="fh"><b>⏩ ' + L("تمديد إجازة", "Leave extension") + '</b><a href="' + link("my", { c: c }) + '">✕ ' + L("إغلاق", "Close") + "</a></div>";
    var bases = extBases(u.id);
    if (!bases.length) return top + '<p class="msg">' + L("لا توجد لديك إجازة اعتيادية سابقة يمكن تمديدها (التمديد للإجازة الاعتيادية فقط).", "You have no previous regular leave to extend (extensions are for regular leave only).") + "</p></form>";
    var b = bases.filter(function (x) { return x.id === +v.ext_of; })[0] || bases[0], from = nextDay(b.date_to || b.date_from);
    return top + '<input type="hidden" name="kind" id="f_kind" value="ext">' +
      '<p class="sub">' + L("تُعبّأ بيانات آخر إجازة لك تلقائيًا، واختر فقط تاريخ نهاية التمديد.", "Your last leave is filled in automatically — just choose the new end date.") + "</p>" +
      '<div class="fld"><label for="f_ext_of">' + L("الإجازة المراد تمديدها", "Leave to extend") + '</label><select name="ext_of" id="f_ext_of">' + bases.map(function (x) {
        return '<option value="' + x.id + '"' + (x === b ? " selected" : "") + ">" + esc(KR(x)) + " — " + esc(x.date_from) + (x.date_to ? L(" إلى ", " to ") + esc(x.date_to) : "") + " — " + esc(x.ref) + "</option>";
      }).join("") + "</select>" + errHtml(e, "ext_of") + "</div>" +
      '<div class="extbox" id="ext-box">' + extInfo(b) + "</div>" +
      '<div class="row">' + field("date_from", L("يبدأ التمديد من (تلقائيًا)", "Extension starts (automatic)"), { type: "date", readonly: "" }, e, from) +
      field("date_to", L("تمديد إلى تاريخ", "Extend until"), { type: "date", required: "", min: from }, e, v.date_to) + "</div>" +
      '<p class="ok" id="ext-days"></p>' +
      '<p class="sub" id="route-hint">' + routeTxt(u) + "</p>" +
      '<p class="sub" id="pro-hint" hidden>' + L("يُحال هذا الطلب إلى مسؤول المهنيين لاعتماده.", "This request goes to the Professionals Officer for approval.") + "</p>" +
      '<p class="late" id="late-hint" hidden></p>' +
      '<p class="note-l" id="leave-hint">' + leaveNote() + "</p>" +
      field("notes", L("سبب التمديد / ملاحظات", "Reason / notes"), { type: "textarea", rows: "3" }, e, v.notes) +
      field("secret", L("الرقم السري لنظام جابر", "Jaber system secret number"), { type: "password", autocomplete: "off", required: "" }, e) +
      '<p class="sub">' + L("في النسخة التجريبية اكتب أي رقم (مثلًا 1234) — لا تكتب رقمك الحقيقي.", "In the demo, type any number (e.g. 1234) — never your real one.") + "</p>" +
      '<p><button class="p">' + L("إرسال طلب التمديد", "Submit extension") + "</button></p></form>";
  }
  function extPro() { var s0 = document.getElementById("f_ext_of"), b = s0 && reqById(+s0.value); return !!(b && isPro(b)); }
  function syncExt() {
    var s0 = document.getElementById("f_ext_of"); if (!s0) return;
    var b = reqById(+s0.value), df = document.getElementById("f_date_from"), dt = document.getElementById("f_date_to"); if (!b) return;
    df.value = nextDay(b.date_to || b.date_from); dt.min = df.value;
    document.getElementById("ext-box").innerHTML = extInfo(b);
    var n = dt.value && dt.value >= df.value ? spanDays(df.value, dt.value) : 0;
    document.getElementById("ext-days").textContent = n ? L("مدة التمديد: ", "Extension length: ") + daysTxt(n) + L(" — حتى ", " — until ") + dt.value : "";
    var pro = isPro(b);
    document.getElementById("pro-hint").hidden = !pro; document.getElementById("route-hint").hidden = pro;
    syncLate();
  }
  // سطر يربط التمديد بالإجازة الأصلية
  function extLine(r) {
    if (r.kind !== "ext") return "";
    var b = reqById(r.ext_of), n = r.date_to ? spanDays(r.date_from, r.date_to) : 0;
    return '<p class="ext">⏩ ' + L("تمديد للإجازة رقم الصادر ", "Extends request no. ") +
      (b ? '<button type="button" class="lnk inl" data-act="open-req" data-id="' + b.id + '">' + esc(b.ref) + "</button> (" + esc(KR(b)) + L(" من ", " from ") + esc(b.date_from) + L(" إلى ", " to ") + esc(b.date_to || b.date_from) + ")" : "—") +
      (n ? " — " + L("مدة التمديد: ", "extension: ") + daysTxt(n) : "") + "</p>";
  }
  // الأقسام المتاحة: المهني بدون استئذان وإجازة عادية وطبية وتمديد، وخانة المهنيين للمهني ومسؤوله ومدير النظام
  function catsFor(u) {
    return Object.keys(CATS).filter(function (k) {
      if (k === "pro") return u.pro || "ms".indexOf(u.role) >= 0;
      return !(u.pro && (k === "perm" || k === "med" || k === "ext"));
    });
  }
  function refLine(r) {
    return '<p class="ref">' + L("رقم الصادر: ", "Outgoing no.: ") + "<b>" + esc(r.ref) + "</b> — " + L("تاريخ التقديم: ", "Submitted: ") + ymdhm(r.created) + "</p>";
  }
  function myCard(r) {
    var st = pill(r, "my"), sg = stage(r);
    return '<div class="card"><div class="ch"><h3>' + KR(r) + (r.perm_period ? " (" + T(PERIODS[r.perm_period]) + ")" : "") + "</h3>" + chr(r, st) + "</div>" +
      refLine(r) + "<p>" + dates(r) + "</p>" + extLine(r) + meetLine(r) + lateBox(r) + leaveBox(r) +
      (r.status === "r" ? '<p class="err">' + L("سبب الرفض: ", "Rejection reason: ") + esc(rejText(r)) + "</p>" : "") +
      r.followups.map(function (f, i) { return '<p class="fu">' + L("متابعة ", "Follow-up ") + (i + 1) + ": " + esc(f.note) + " — " + esc(uname(f.by)) + "</p>"; }).join("") +
      (r.med ? '<p><a href="#" data-act="med" data-id="' + r.id + '">' + L("صورة الطبية", "Medical photo") + "</a></p>" : "") +
      stamps(r) + (sg === "clerk" || sg === "exec" ? remindBox(r) : "") + "</div>";
  }
  function meetLine(r) { return r.meet_reason ? "<p>" + L("سبب المقابلة: ", "Meeting reason: ") + esc(r.meet_reason) + "</p>" : ""; }
  // الحالة + زر طباعة الطلب
  function chr(r, st) {
    return '<div class="chr"><span class="pill ' + st[0] + '">' + st[1] + '</span><button type="button" class="pr" data-act="print-req" data-id="' + r.id + '">🖨 ' + L("طباعة", "Print") + "</button></div>";
  }
  // شريط الأقسام: الكل | الاستئذانات | الإجازات | ...
  // قائمة منسدلة للأقسام (الكل | الاستئذانات | الإجازات | ...) وبجانبها زر طباعة القائمة
  function catBar(path, p, list, n) {
    var c = p.c || "";
    var tabs = [["", L("كل الأقسام", "All sections"), list.length]].concat(Object.keys(CATS).map(function (k) {
      return [k, CATS[k].icon + " " + T(CATS[k].t), list.filter(function (r) { return catOf(r.kind) === k; }).length];
    }));
    return '<div class="cats-bar noprint"><label for="cat-sel">' + L("القسم:", "Section:") + '</label><select id="cat-sel" class="cat-sel" data-nav="1">' + tabs.map(function (t) {
      return '<option value="' + link(path, Object.assign({}, p, { c: t[0] })) + '"' + (t[0] === c ? " selected" : "") + ">" + t[1] + " (" + t[2] + ")</option>";
    }).join("") + "</select>" + listTools(n) + "</div>";
  }
  function listTools(n) {
    return n ? '<button type="button" class="pbtn" data-act="print-list">🖨 ' + L("طباعة القائمة", "Print list") + " (" + n + ")</button>" : "";
  }
  // تذكير الإداري المداوم بالطلب على الواتساب
  function remindBox(r) {
    var list = load().roster.filter(function (e) { return dutyPhone(e); })
      .sort(function (a, b) { return (dutyOn(b) ? 1 : 0) - (dutyOn(a) ? 1 : 0); });
    if (!list.length) return "";
    return '<div class="remind"><span>' + L("لم يطّلع الإداري على طلبك؟ ذكّر المداوم:", "Not seen yet? Remind the person on duty:") + '</span><select id="rm' + r.id + '">' + list.map(function (e) {
      var on = dutyOn(e);
      return '<option value="' + e.id + '">' + (on ? "🟢 " : "🔴 ") + esc(dutyName(e)) + (on ? L(" (مداوم اليوم)", " (on duty today)") : L(" (غير مداوم)", " (off duty)")) + "</option>";
    }).join("") + '</select><button type="button" class="wa sm" data-act="remind" data-id="' + r.id + '">' + L("تذكير واتساب", "WhatsApp reminder") + "</button></div>";
  }
  function remindLink(r, e) {
    var emp = userById(r.user_id) || {}, admin = { full_name: dutyName(e), phone: dutyPhone(e) };
    var msg = L("السلام عليكم " + admin.full_name + "،\nتذكير بالطلب رقم الصادر " + r.ref + " (" + KR(r) + ") للموظف " + emp.full_name + " بتاريخ " + r.date_from +
      (r.date_to ? " إلى " + r.date_to : "") + "\nحالة الطلب: " + pill(r, "my")[1] + "\nيرجى الاطلاع واتخاذ اللازم، وشكرًا.\n\nنظام الطلبات - قسم الكهرباء والإلكترونيات",
      "Hello " + admin.full_name + ",\nA reminder about request no. " + r.ref + " (" + KR(r) + ") for " + emp.full_name + " dated " + r.date_from +
      (r.date_to ? " to " + r.date_to : "") + "\nStatus: " + pill(r, "my")[1] + "\nPlease review and take the necessary action. Thank you.\n\nRequests System - Electrical & Electronics Dept.");
    return "https://wa.me/965" + encodeURIComponent(admin.phone) + "?text=" + encodeURIComponent(msg);
  }
  function dates(r) {
    return (r.depart_date ? L("تاريخ المغادرة: ", "Departure: ") + esc(r.depart_date) + " — " : "") +
      (r.kind === "pexit" ? L("تاريخ الإجازة: ", "Leave: ") : "") + esc(r.date_from) + (r.date_to ? L(" إلى ", " to ") + esc(r.date_to) : "") +
      (r.time_from ? (r.time_to ? L(" — من ", " — from ") + esc(r.time_from) + L(" إلى ", " to ") + esc(r.time_to) : L(" — الساعة ", " — at ") + esc(r.time_from)) : "") +
      (r.meet_with ? L(" — المقابلة مع: ", " — Meeting with: ") + esc(meetName(r.meet_with)) : "");
  }
  function toggleKind() {
    var k = document.getElementById("f_kind"); if (!k) return;
    var show = SHOW[k.value] || [], pro = !!(me() || {}).pro || (k.value === "ext" ? extPro() : PRO_KINDS.indexOf(k.value) >= 0);
    OPTIONAL.forEach(function (n) { var el = document.querySelector('[data-fld="' + n + '"]'); if (el) el.hidden = show.indexOf(n) < 0; });
    var lf = k.value !== "ext" && document.querySelector('label[for="f_date_from"]'); if (lf) lf.textContent = k.value === "pexit" ? L("تاريخ الإجازة (من)", "Leave from") : L("التاريخ / من تاريخ", "Date / from");
    var tt = document.getElementById("f_time_to"), lt = document.querySelector('label[for="f_time_to"]');
    if (tt) { tt.readOnly = k.value === "perm"; lt.textContent = k.value === "perm" ? L("إلى الساعة (تلقائيًا: 3 ساعات)", "To (automatic: 3 hours)") : L("إلى الساعة", "To"); }
    var ph = document.getElementById("pro-hint"); if (ph) ph.hidden = !pro;
    var rh = document.getElementById("route-hint"); if (rh) rh.hidden = pro;
    var lh = document.getElementById("leave-hint"); if (lh) lh.hidden = LEAVE_KINDS.indexOf(k.value) < 0;
    syncPermTime(); syncLate();
    if (k.value === "ext") syncExt();
  }
  function syncLate() {
    var k = document.getElementById("f_kind"), df = document.getElementById("f_date_from"), lh = document.getElementById("late-hint");
    if (!k || !df || !lh) return;
    var n = lateBy(k.value, df.value);
    lh.hidden = !n; lh.textContent = n ? lateForm(n, approverName(me(), !!(me() || {}).pro || (k.value === "ext" ? extPro() : PRO_KINDS.indexOf(k.value) >= 0))) : "";
  }
  function syncPermTime() {
    var k = document.getElementById("f_kind"), tf = document.getElementById("f_time_from"), tt = document.getElementById("f_time_to");
    if (!k || !tf || k.value !== "perm") return;
    tt.value = tf.value && toMin(tf.value) + PERM_MIN < 1440 ? fromMin(toMin(tf.value) + PERM_MIN) : "";
  }
  function doReq(form) {
    var d = formData(form), e = {}, u = me(), show = SHOW[d.kind];
    if (!show) e.kind = L("اختر نوع الطلب", "Choose a request type");
    else OPTIONAL.forEach(function (n) { if (show.indexOf(n) < 0) d[n] = ""; });
    var file = show && show.indexOf("medical_image") >= 0 ? form.medical_image.files[0] : null, base = null;
    if (d.kind === "ext") {
      base = reqById(+d.ext_of);
      if (!base || base.user_id !== u.id || !extable(base) || base.status === "r") { base = null; e.ext_of = L("اختر الإجازة المراد تمديدها", "Choose the leave to extend"); }
      else d.date_from = nextDay(base.date_to || base.date_from); // بداية التمديد = اليوم التالي لنهاية الإجازة
      if (!d.date_to) e.date_to = L("اختر تاريخ نهاية التمديد", "Choose the extension end date");
    }
    if (!d.date_from && d.kind !== "meet") e.date_from = req();
    if (!d.secret) e.secret = req();
    if (d.kind === "perm") {
      if (!d.perm_period) e.perm_period = L("اختر: بداية الدوام أو أثناء الدوام أو نهاية الدوام", "Choose start, during or end of shift");
      if (!d.time_from) e.time_from = L("حدّد ساعة بداية الاستئذان", "Set the permission start time");
      else if (toMin(d.time_from) + PERM_MIN >= 1440) e.time_from = L("الاستئذان 3 ساعات ويجب أن ينتهي في اليوم نفسه", "A permission is 3 hours and must end the same day");
      else d.time_to = fromMin(toMin(d.time_from) + PERM_MIN); // 3 ساعات بالضبط، لا أكثر ولا أقل
    }
    if (u.pro && PRO_BLOCK.indexOf(d.kind) >= 0) e.kind = L("هذا النوع غير متاح للمهنيين", "This request type is not available to professionals");
    if (d.kind === "meet") {
      d.meet_with = "head"; d.time_to = "";
      if (!d.date_from || meetDay(parseDate(d.date_from)) !== "open") e.date_from = L("اختر يومًا متاحًا من التقويم", "Pick an available day from the calendar");
      else if (MEET_SLOTS.indexOf(d.time_from) < 0) e.time_from = L("اختر وقت المقابلة", "Pick a time for the meeting");
      else if (meetBooked(d.date_from).some(function (r) { return r.time_from === d.time_from; })) e.time_from = L("هذا الوقت محجوز، اختر وقتًا آخر", "That time is already booked — pick another");
      if (!d.meet_reason) e.meet_reason = L("اكتب سبب المقابلة", "Write the reason for the meeting");
    }
    if (d.kind === "pexit" && !d.depart_date) e.depart_date = L("اكتب تاريخ المغادرة", "Enter the departure date");
    if (d.kind === "med" && !file) e.medical_image = L("أرفق صورة الطبية", "Attach the medical certificate photo");
    if (file && !/^image\//.test(file.type)) e.medical_image = L("يجب أن يكون الملف صورة", "The file must be an image");
    if (d.kind !== "perm" && d.time_from && d.time_to && d.time_to <= d.time_from) e.time_to = L("وقت النهاية يجب أن يكون بعد البداية", "End time must be after start time");
    if (d.date_to && d.date_from && d.date_to < d.date_from) e.date_to = L("تاريخ النهاية قبل البداية", "End date is before start date");
    if (Object.keys(e).length) { delete d.secret; myState = { errs: e, val: d }; return render(); }
    (file ? shrink(file) : Promise.resolve("")).then(function (img) {
      var D = load(), df = parseDate(d.date_from), nowIso = new Date().toISOString();
      var r = { id: D.seq.r++, ref: "", user_id: u.id, kind: d.kind, date_from: d.date_from, date_to: d.date_to, depart_date: d.depart_date, time_from: d.time_from, time_to: d.time_to,
        meet_with: d.meet_with, meet_reason: d.meet_reason, perm_period: d.perm_period, notes: d.notes, med: img, secret: "", status: "p",
        ext_of: base ? base.id : null, ext_kind: base ? (base.kind === "ext" ? base.ext_kind : base.kind) : "",
        pro_by: null, pro_at: null, pro_proxy: false, decided_by: null, decided_at: null, dec_role: "",
        reject_reason: "", auto_rejected: false, done_by: null, done_at: null, followups: [], created: nowIso };
      var over = r.kind === "perm" && used(u.id, df.getFullYear(), df.getMonth()) >= LIMIT;
      r.ref = nextRef(D, nowIso);
      if (over) {
        r.status = "r"; r.auto_rejected = true; r.decided_at = r.created;
        D.reqs.push(r); log("auto", r.id); save();
        flash("err", L("رقم الصادر " + r.ref + ": رُفض الطلب تلقائيًا لتجاوز الحد الشهري (" + LIMIT + " استئذانات).", "Outgoing no. " + r.ref + ": rejected automatically — monthly limit (" + LIMIT + " permissions) exceeded."));
        return render();
      }
      r.secret = d.secret;
      D.reqs.push(r);
      var lt = lateOf(r);
      log(lt ? "late" : "submit", r.id, lt || "");
      if (save()) {
        var to = approverName(u, isPro(r));
        var okm = (r.kind === "meet" ? L("تم حجز موعد المقابلة يوم " + T(WD[parseDate(r.date_from).getDay()]) + " " + r.date_from + " الساعة " + r.time_from + " — ", "Meeting booked for " + r.date_from + " at " + r.time_from + " — ") : "") +
          L("أُرسل الطلب برقم الصادر " + r.ref + "، وهو الآن لدى " + to + " للاعتماد.", "Request sent — outgoing no. " + r.ref + ". It is now with " + to + " for approval.");
        if (lt) flash("warn", okm + " " + lateCard(lt)); else flash("ok", okm);
        return nav(link("my", { c: catOf(r.kind) }));
      }
      D.reqs.pop(); render();
    }, function () { myState = { errs: { medical_image: L("تعذّرت قراءة الصورة", "Could not read the image") }, val: d }; render(); });
  }
  // تصغير الصورة قبل حفظها بالمتصفح
  function shrink(file, max) {
    return new Promise(function (ok, bad) {
      var fr = new FileReader();
      fr.onerror = bad;
      fr.onload = function () {
        var img = new Image();
        img.onerror = bad;
        img.onload = function () {
          var k = Math.min(1, (max || 1200) / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          ok(c.toDataURL("image/jpeg", 0.75));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  /* ---------- القوائم ---------- */
  function byCreated(a, b) { return a.created < b.created ? 1 : -1; }
  function filterBar(path, q, f, filters, c) {
    return '<form class="flt" data-f="filter" data-path="' + path + '"><input type="hidden" name="c" value="' + esc(c || "") + '"><input name="q" value="' + esc(q) + '" placeholder="' +
      L("ابحث بالاسم أو رقم الصادر", "Search by name or outgoing no.") + '"><select name="f">' +
      filters.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === f ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select><button>" + L("بحث", "Search") + "</button></form>";
  }
  function byName(list, q) { return q ? list.filter(function (r) { return uname(r.user_id).indexOf(q) >= 0 || (r.ref || "").indexOf(q) >= 0; }) : list; }
  // ترحيب + مربعات عدّادات: [[العدد، العنوان، رابط اختياري، مفعّل؟]]
  function hello(u, tiles) {
    return '<div class="tiles">' + tiles.map(function (t) {
        var tag = t[2] ? "a" : "div";
        return "<" + tag + (t[2] ? ' href="' + t[2] + '"' : "") + (t[3] ? ' class="on"' : "") + "><b>" + t[0] + "</b>" + t[1] + "</" + tag + ">";
      }).join("") + "</div>";
  }
  function listView(path, u, q, base, defF, F, mode, intro) {
    var f = F.some(function (x) { return x[0] === q.f; }) ? q.f : defF, s = (q.q || "").trim(), c = CATS[q.c] ? q.c : "";
    var test = function (k) { for (var i = 0; i < F.length; i++) if (F[i][0] === k) return F[i][2]; return null; };
    var cat = byCat(base, c), items = byName(base.filter(test(f)), s).sort(byCreated), shown = byCat(items, c);
    var label = F.filter(function (x) { return x[0] === f; })[0][1];
    setList((c ? T(CATS[c].t) : L("كل الطلبات", "All requests")) + " — " + label + (s ? L(" — بحث: ", " — search: ") + s : ""), shown);
    var tiles = F.filter(function (x) { return x[3]; }).map(function (x) { return [cat.filter(x[2]).length, x[1], link(path, { f: x[0], c: c }), f === x[0]]; });
    return hello(u, tiles) + (intro || "") + filterBar(path, s, f, F.map(function (x) { return [x[0], x[1]]; }), c) +
      catBar(path, { f: f, q: s, c: c }, items, shown.length) + cards(shown, mode);
  }
  var ALL = function () { return true; };
  /* مسؤول المهنيين: إجازة مهنيين + إذن مغادرة */
  function viewPro(q, u) {
    return listView("pro", u, q, load().reqs.filter(isPro), "w", [
      ["w", L("بانتظار اعتمادك", "Awaiting your approval"), function (r) { return stage(r) === "pro"; }, true],
      ["ok", L("اعتمدتَها", "Approved by you"), function (r) { return !!r.pro_by && r.status !== "r"; }, true],
      ["r", L("مرفوض", "Rejected"), function (r) { return r.status === "r"; }, true],
      ["all", L("الكل", "All"), ALL]
    ], "pro");
  }
  /* ضابط القسم / رئيس القسم: متابعة الطلبات للاطلاع فقط (الاعتماد عند الإداري ومسؤول المهنيين ومدير النظام) */
  // أين الطلب الآن (للمتابعة): عند أمر أي زام، أو الإداري، أو مسؤول المهنيين، أو مكتمل
  function whereNow(r) {
    var sg = stage(r);
    return sg === "cmd" ? cmdLabel(zamOf(r)) : sg === "pro" ? L("مسؤول المهنيين", "the Professionals Officer")
      : sg === "clerk" ? L("الإداري — للاعتماد", "the clerk — for approval") : sg === "exec" ? L("الإداري — للتنفيذ", "the clerk — for execution")
      : sg === "done" ? L("مكتمل — تم عمل اللازم", "Completed") : L("مرفوض", "Rejected");
  }
  /* رئيس القسم وضابط القسم: متابعة كل الطلبات بدون اعتماد، ويظهر عند من الطلب الآن وفي أي زام */
  function viewReview(q, u) {
    var intro = '<p class="msg">' + L("👁️ متابعة جميع الطلبات للاطلاع فقط (بدون اعتماد) — يظهر لكل طلب نظام عمل صاحبه، وعند من الطلب الآن: أمر الزام، أو الإداري، أو مسؤول المهنيين.",
      "👁️ Follow every request, view only (no approvals) — each request shows the requester's work system and who has it now: the shift commander, the clerk or the Professionals Officer.") + "</p>";
    var byZ = function (z) { return function (r) { return !isPro(r) && zamOf(r) === z; }; };
    return listView("review", u, q, load().reqs, "p", [
      ["p", L("قيد الاعتماد", "Pending"), function (r) { return r.status === "p"; }, true],
      ["cmd", L("عند أمر الزام", "With shift commander"), function (r) { return stage(r) === "cmd"; }, true],
      ["clerk", L("عند الإداري للاعتماد", "With clerk for approval"), function (r) { return stage(r) === "clerk"; }, true],
      ["exec", L("بانتظار التنفيذ", "Awaiting execution"), function (r) { return stage(r) === "exec"; }, true],
      ["pro", L("عند مسؤول المهنيين", "With Professionals Officer"), function (r) { return stage(r) === "pro"; }],
      ["done", L("مكتمل", "Completed"), function (r) { return stage(r) === "done"; }],
      ["zm", L("موظفو الدوام الصباحي", "Morning staff"), byZ("m")],
      ["z1", L("موظفو الزام الأول", "First shift staff"), byZ("1")],
      ["z2", L("موظفو الزام الثاني", "Second shift staff"), byZ("2")],
      ["z3", L("موظفو الزام الثالث", "Third shift staff"), byZ("3")],
      ["prof", L("المهنيون", "Professionals"), function (r) { return isPro(r); }],
      ["late", L("مقدّمة متأخرة", "Submitted late"), function (r) { return !!lateOf(r); }],
      ["r", L("مرفوض", "Rejected"), function (r) { return r.status === "r"; }],
      ["all", L("الكل", "All"), ALL]
    ], "review", intro);
  }
  /* الإداري: اعتماد الطلبات في موعدها + تنفيذ كل الطلبات المعتمدة */
  function viewQueue(q, u) {
    var mine = dutyOf(u), nd = mine && !dutyOn(mine) ? nextDuty(mine) : null, tl = dutyToday();
    var duty = '<div class="duty"><span>' + (u.role === "a" ? (mine ? L("حالتك اليوم حسب زام الإداري: ", "Today, per the duty roster: ") +
        (dutyOn(mine) ? "🟢 <b>" + L("مداوم", "On duty") + "</b>" : "🔴 <b class=\"offd\">" + L("غير مداوم", "Off duty") + "</b>" + (nd ? L(" — مداومتك القادمة: ", " — next duty: ") + T(WD[nd.getDay()]) + " " + ymd(nd) : ""))
        : L("لست مُدرجًا في زام الإداري", "You are not on the duty roster")) + "<br>" : "") +
      L("المداومون اليوم: ", "On duty today: ") + "<b>" + (tl.length ? tl.map(function (e) { return esc(dutyName(e)); }).join(L("، ", ", ")) : "—") + "</b></span>" +
      (u.role === "s" ? '<a class="pbtn" href="#/duty">' + L("إدارة زام الإداري", "Manage duty roster") + "</a>" : "") + "</div>";
    return listView("queue", u, q, load().reqs.filter(function (r) { return !r.auto_rejected; }), "w", [
      ["w", L("بانتظار اعتمادك", "Awaiting your approval"), function (r) { return stage(r) === "clerk"; }, true],
      ["n", L("معتمد بانتظار التنفيذ", "Approved — to execute"), function (r) { return stage(r) === "exec" && !r.followups.length; }, true],
      ["f", L("يرجى المتابعة", "Follow-up needed"), function (r) { return stage(r) === "exec" && r.followups.length; }, true],
      ["d", L("تم عمل اللازم", "Completed"), function (r) { return stage(r) === "done"; }, true],
      ["o", L("لدى جهة أخرى", "With another approver"), function (r) { return stage(r) === "pro" || stage(r) === "cmd"; }],
      ["r", L("مرفوض", "Rejected"), function (r) { return r.status === "r"; }],
      ["all", L("الكل", "All"), ALL]
    ], "queue", duty);
  }
  function reqDetails(r, u, mode) {
    var h = refLine(r);
    h += '<p class="sub">' + esc(u.job_title) + " — " + T(ZAMS[u.zam || "m"]) + (u.mil_no ? " — " + L("رقم عسكري: ", "Mil. no.: ") + esc(u.mil_no) : "") + " — " + L("هاتف: ", "Phone: ") + esc(u.phone) +
      (mode === "queue" ? " — " + L("مدني: ", "Civil ID: ") + esc(u.civil_id) : "") + "</p>";
    h += "<p>" + (r.perm_period ? T(PERIODS[r.perm_period]) + " — " : "") + dates(r) + "</p>" + extLine(r) + meetLine(r) + lateBox(r) + leaveBox(r);
    if (r.notes) h += "<p>" + esc(r.notes) + "</p>";
    if (r.med) h += '<p><a href="#" data-act="med" data-id="' + r.id + '">' + L("صورة الطبية", "Medical photo") + "</a></p>";
    if (r.status === "r") h += '<p class="err">' + L("السبب: ", "Reason: ") + esc(rejText(r)) + "</p>";
    h += r.followups.map(function (x, i) { return '<p class="fu">' + L("متابعة ", "Follow-up ") + (i + 1) + ": " + esc(x.note) + " — " + esc(uname(x.by)) + " — " + ymdhm(x.at) + "</p>"; }).join("");
    return h + stamps(r);
  }
  function decideForm(type, id, okLabel) {
    return '<form class="acts" data-f="' + type + '" data-id="' + id + '"><input name="reason" placeholder="' + L("سبب الرفض (إلزامي عند الرفض)", "Rejection reason (required to reject)") +
      '"><button class="g" name="do" value="a">' + okLabel + '</button><button class="r" name="do" value="r">' + L("رفض", "Reject") + "</button></form>";
  }
  function cards(items, mode) {
    if (!items.length) return "<p>" + L("لا توجد طلبات.", "No requests.") + "</p>";
    var who = me() || {}, isAdm = who.role === "s";
    return items.map(function (r) {
      var u = userById(r.user_id) || {}, st = pill(r, mode), sg = stage(r), can = canAct(who, r);
      var h = '<div class="card"><div class="ch"><h3>' + esc(u.full_name) + " — " + KR(r) + "</h3>" + chr(r, st) + "</div>" + reqDetails(r, u, mode);
      if (mode === "review" || mode === "view") h += '<p class="where">📍 ' + L("الطلب حاليًا عند: ", "Currently with: ") + "<b>" + whereNow(r) + "</b> — " +
        (isPro(r) ? L("مهني", "Professional") : T(ZAMS[zamOf(r)])) + "</p>";
      if (mode === "view") return h + "</div>";
      if (sg === "pro") {
        if (can) h += (isAdm ? '<p class="wait">✍️ ' + L("توقيعك هنا يكون بالنيابة عن مسؤول المهنيين (بختمك)", "You sign here on behalf of the Professionals Officer (with your stamp)") + "</p>" : "") +
          decideForm("pro", r.id, isAdm ? L("اعتماد عن مسؤول المهنيين", "Approve for Professionals Officer") : L("اعتماد", "Approve"));
        else h += '<p class="wait">⏳ ' + L("بانتظار اعتماد مسؤول المهنيين", "Awaiting the Professionals Officer") + "</p>";
      } else if (sg === "cmd") {
        if (can) h += (isAdm ? '<p class="wait">✍️ ' + L("اعتمادك هنا بالنيابة عن ", "You approve here on behalf of ") + cmdLabel(zamOf(r)) + "</p>" : "") + decideForm("cmd", r.id, L("اعتماد", "Approve"));
        else h += '<p class="wait">⏳ ' + L("بانتظار اعتماد ", "Awaiting ") + cmdLabel(zamOf(r)) + "</p>";
      } else if (sg === "clerk") {
        if (r.cmd_by) h += '<p class="cmdok">✔ ' + L("اعتمده ", "Approved by ") + roleOf(userById(r.cmd_by)) + " — " + esc(uname(r.cmd_by)) + " (" + ymdhm(r.cmd_at) + ")" +
          L(" · يعتمد الإداري بناءً على اعتماده", " · the clerk approves based on it") + "</p>";
        if (can) h += decideForm("decide", r.id, r.cmd_by ? L("اعتماد بناءً على اعتماد أمر الزام", "Approve (per shift commander)") : L("اعتماد", "Approve"));
        else h += '<p class="wait">⏳ ' + L("بانتظار اعتماد الإداري", "Awaiting the administrative clerk") + "</p>";
      } else if (sg === "exec" && mode === "queue" && can) {
        if (r.secret) h += "<p>" + L("الرقم السري: ", "Secret number: ") + '<span id="s' + r.id + '">••••••</span> <button type="button" class="s" data-act="reveal" data-id="' + r.id + '">' + L("إظهار", "Show") + "</button></p>";
        h += '<form class="qa" data-f="qact" data-id="' + r.id + '"><input name="note" placeholder="' + L("المطلوب متابعته (للمتابعة فقط)", "What needs follow-up (follow-up only)") + '">' +
          '<button class="g" name="do" value="done">' + L("تم عمل اللازم", "Completed") + '</button><button class="o" name="do" value="follow">' + L("يرجى المتابعة", "Needs follow-up") + "</button></form>";
      }
      if (mode === "queue" && u.phone && sg !== "pro" && sg !== "cmd" && sg !== "clerk") h += '<a class="wa" target="_blank" rel="noopener" href="' + waLink(r, u) + '">' + L("أرسل واتساب", "Send WhatsApp") + "</a>";
      return h + "</div>";
    }).join("");
  }
  // لون ونص حالة الطلب في رأس البطاقة
  function pill(r, mode) {
    var sg = stage(r);
    if (sg === "rej") return ["r", L("مرفوض", "Rejected")];
    if (sg === "done") return ["g", L("تم عمل اللازم", "Completed")];
    if (sg === "exec") return r.followups.length ? ["f", L("يرجى المتابعة", "Follow-up needed")] : mode === "queue" ? ["y", L("بانتظار التنفيذ", "To execute")] : ["g", L("معتمد", "Approved")];
    if (sg === "pro") return ["y", mode === "pro" ? L("بانتظار اعتمادك", "Awaiting your approval") : L("بانتظار مسؤول المهنيين", "With Professionals Officer")];
    if (sg === "cmd") return ["y", mode === "zam" ? L("بانتظار اعتمادك", "Awaiting your approval") : L("بانتظار ", "With ") + cmdLabel(zamOf(r))];
    return ["y", mode === "queue" ? L("بانتظار اعتمادك", "Awaiting your approval") : mode === "zam" && r.cmd_by ? L("اعتمدتَه — لدى الإداري", "Approved by you — with clerk") : L("بانتظار اعتماد الإداري", "With admin clerk")];
  }
  // رسالة واتساب جاهزة للموظف (أرقام الكويت 8 خانات + 965)
  function waLink(r, u) {
    var st = r.status === "r" ? L("مرفوض", "Rejected") + (rejText(r) ? L(" — السبب: ", " — reason: ") + rejText(r) : "")
      : r.done_at ? L("تم اعتماد الطلب وعمل اللازم", "Approved and completed")
      : r.followups.length ? L("يرجى المتابعة: ", "Follow-up needed: ") + r.followups[r.followups.length - 1].note
      : L("تم اعتماد الطلب وجارٍ تنفيذه", "Approved and being processed");
    var msg = L("مرحبًا " + u.full_name + "،\nبخصوص الطلب رقم الصادر " + r.ref + " (" + KR(r) + ") بتاريخ " + r.date_from + (r.date_to ? " إلى " + r.date_to : "") +
      ":\n" + st + "\n\nقسم الكهرباء والإلكترونيات - خفر السواحل",
      "Hello " + u.full_name + ",\nRegarding request no. " + r.ref + " (" + KR(r) + ") dated " + r.date_from + (r.date_to ? " to " + r.date_to : "") +
      ":\n" + st + "\n\nElectrical & Electronics Dept. - Coast Guard");
    return "https://wa.me/965" + encodeURIComponent(u.phone) + "?text=" + encodeURIComponent(msg);
  }
  function doPro(form, submitter) {
    var r = reqById(+form.dataset.id), why = form.reason.value.trim(), act = submitter && submitter.value, now = new Date().toISOString(), who = me();
    if (!r || !who || stage(r) !== "pro" || !canAct(who, r)) return render();
    if (act === "r" && !why) { flash("err", L("يجب كتابة سبب الرفض", "A rejection reason is required")); return render(); }
    r.pro_proxy = who.role !== "m"; // توقيع مدير النظام بالنيابة عن مسؤول المهنيين
    if (act === "a") {
      r.pro_by = who.id; r.pro_at = now;
      r.status = "a"; // اعتماد مسؤول المهنيين نهائي، والتنفيذ عند الإداري
      log("pro_ok", r.id, r.pro_proxy ? "proxy" : "");
      flash("ok", L("تم اعتماد الطلب، وأُحيل إلى الإداري للتنفيذ.", "Request approved and sent to the administrative clerk for execution."));
    } else {
      r.status = "r"; r.reject_reason = why; r.decided_by = who.id; r.decided_at = now; r.dec_role = "pro";
      log("pro_rej", r.id, r.pro_proxy ? "proxy" : "");
    }
    save(); render();
  }
  function doDecide(form, submitter) {
    var r = reqById(+form.dataset.id), why = form.reason.value.trim(), act = submitter && submitter.value, who = me(), sg = r && stage(r);
    if (!r || sg !== "clerk" || !canAct(who, r)) return render();
    if (act === "r" && !why) { flash("err", L("يجب كتابة سبب الرفض", "A rejection reason is required")); return render(); }
    r.status = act === "a" ? "a" : "r"; r.reject_reason = act === "r" ? why : "";
    r.decided_by = who.id; r.decided_at = new Date().toISOString(); r.dec_role = sg;
    log(act === "a" ? (lateOf(r) ? "ok_late" : "ok") : "rej", r.id);
    flash("ok", act === "a" ? L("تم اعتماد الطلب رقم الصادر " + r.ref, "Request " + r.ref + " approved") : L("تم رفض الطلب رقم الصادر " + r.ref, "Request " + r.ref + " rejected"));
    save(); render();
  }
  function doFollowup(form) {
    var r = reqById(+form.dataset.id), note = form.note.value.trim();
    if (!r || stage(r) !== "exec") return render();
    if (!note) { flash("err", L("اكتب المطلوب متابعته", "Write what needs follow-up")); return render(); }
    r.followups.push({ note: note, by: me().id, at: new Date().toISOString() });
    log("follow", r.id); save(); render();
  }
  function doDone(form) {
    var r = reqById(+form.dataset.id);
    if (!r || stage(r) !== "exec") return render();
    r.done_by = me().id; r.done_at = new Date().toISOString(); r.secret = ""; // يحذف الرقم السري
    log("done", r.id); save(); render();
  }

  /* ---------- عرض الطلب (من سجل العمليات) ---------- */
  function canSee(u, r) { return u.role === "e" ? r.user_id === u.id : u.role === "m" ? (r.user_id === u.id || isPro(r)) : true; }
  function openReq(r) {
    document.getElementById("modal-body").innerHTML = '<p class="mh">' + L("الكتاب رقم الصادر ", "Document — outgoing no. ") + "<b>" + esc(r.ref) + "</b></p>" + cards([r], "view") +
      '<h3 class="sh">' + L("سجل عمليات هذا الكتاب", "This document's audit trail") + "</h3>" + auditTable(load().audit.filter(function (a) { return a.rid === r.id; }), false);
    document.getElementById("modal").hidden = false;
  }

  /* ---------- الطباعة: نموذج طلب واحد أو كشف القائمة الحالية ---------- */
  var lastList = { title: "", items: [] };
  function setList(title, items) { lastList = { title: title, items: items.slice() }; }
  function letterhead(lbl) {
    return '<div class="lh"><div class="r"><b>' + T(ORG) + "</b><span>" + T(DEPT) + '</span></div><div class="c">' + logos() + '</div>' +
      '<div class="l"><span>' + (lbl || L("تاريخ الطباعة", "Printed on")) + "</span><b>" + ymd(new Date()) + "</b></div></div>";
  }
  function printFoot() {
    return '<div class="ft">' + L("نظام الطلبات الإدارية - قسم الكهرباء والإلكترونيات - للاستخدام الداخلي — طُبع ", "Administrative Requests System - Electrical & Electronics Dept. - internal use — printed ") +
      ymdhm(new Date().toISOString()) + " — " + CREDIT + "</div>";
  }
  function printReq(r) {
    var u = userById(r.user_id) || {}, days = r.date_to ? Math.round((parseDate(r.date_to) - parseDate(r.date_from)) / 864e5) + 1 : 0;
    var rows = [
      [L("رقم الصادر", "Outgoing no."), r.ref],
      [L("نوع الطلب", "Request type"), KR(r)],
      r.kind === "ext" && reqById(r.ext_of) && [L("تمديد للإجازة", "Extends"), (function (b) { return L("رقم الصادر ", "No. ") + b.ref + " — " + KR(b) + L(" من ", " from ") + b.date_from + L(" إلى ", " to ") + (b.date_to || b.date_from); })(reqById(r.ext_of))],
      r.perm_period && [L("وقت الاستئذان", "Permission time"), T(PERIODS[r.perm_period])],
      r.depart_date && [L("تاريخ المغادرة", "Departure date"), r.depart_date],
      [r.kind === "pexit" ? L("تاريخ الإجازة", "Leave dates") : r.date_to ? L("الفترة", "Period") : L("التاريخ", "Date"), r.date_from + (r.date_to ? L(" إلى ", " to ") + r.date_to : "")],
      days && [L("عدد الأيام", "Days"), daysTxt(days)],
      r.time_from && [L("الوقت", "Time"), L("من ", "from ") + r.time_from + (r.time_to ? L(" إلى ", " to ") + r.time_to : "")],
      r.meet_with && [L("المقابلة مع", "Meeting with"), meetName(r.meet_with)],
      r.meet_reason && [L("سبب المقابلة", "Meeting reason"), r.meet_reason],
      r.notes && [L("ملاحظات", "Notes"), r.notes],
      [L("الحالة", "Status"), pill(r, "my")[1]],
      r.status === "r" && [L("سبب الرفض", "Rejection reason"), rejText(r)],
      [L("تاريخ التقديم", "Submitted"), ymdhm(r.created)],
      lateOf(r) && [L("تنبيه التأخير", "Late notice"), lateCard(lateOf(r)).replace(/^⚠️\s*/, "")],
      LEAVE_KINDS.indexOf(r.kind) >= 0 && r.status !== "r" && [L("تنبيه", "Notice"), leaveNote().replace(/^📌\s*/, "")]
    ].filter(Boolean);
    var doc = letterhead() + '<div class="rt"><h1>' + L("نموذج طلب ", "Request form: ") + KR(r) + "</h1><p>" + L("رقم الصادر: ", "Outgoing no.: ") + esc(r.ref) + "</p></div>" +
      '<h3 class="sh">' + L("بيانات الموظف", "Employee details") + '</h3><table class="meta"><tr><th>' + L("الاسم", "Name") + "</th><td>" + esc(u.full_name) + "</td><th>" + L("المسمى", "Job title") + "</th><td>" + esc(u.job_title) + "</td></tr>" +
      "<tr><th>" + L("الرقم المدني", "Civil ID") + "</th><td>" + esc(u.civil_id) + "</td><th>" + L("الهاتف", "Phone") + "</th><td>" + esc(u.phone) + "</td></tr>" +
      "<tr><th>" + L("نظام العمل", "Work system") + "</th><td>" + T(ZAMS[u.zam || "m"]) + "</td><th>" + L("الرقم العسكري", "Military no.") + "</th><td>" + esc(u.mil_no || "—") + "</td></tr></table>" +
      '<h3 class="sh">' + L("تفاصيل الطلب", "Request details") + '</h3><table class="meta det">' + rows.map(function (x) { return "<tr><th>" + x[0] + "</th><td>" + esc(x[1]) + "</td></tr>"; }).join("") + "</table>" +
      (r.followups.length ? '<h3 class="sh">' + L("المتابعات", "Follow-ups") + "</h3><table><thead><tr><th>#</th><th>" + L("المطلوب", "Required") + "</th><th>" + L("بواسطة", "By") + "</th><th>" + L("الوقت", "Time") + "</th></tr></thead><tbody>" +
        r.followups.map(function (f, i) { return "<tr><td>" + (i + 1) + "</td><td>" + esc(f.note) + "</td><td>" + esc(uname(f.by)) + "</td><td>" + ymdhm(f.at) + "</td></tr>"; }).join("") + "</tbody></table>" : "") +
      '<h3 class="sh">' + L("الاعتمادات", "Approvals") + "</h3>" + (stamps(r) || '<p class="sub">' + L("لا توجد اعتمادات بعد.", "No approvals yet.") + "</p>") +
      (r.med ? '<h3 class="sh">' + L("مرفق: صورة الطبية", "Attachment: medical certificate") + '</h3><img class="att" src="' + r.med + '" alt="">' : "") + printFoot();
    log("print", r.id); save();
    doPrint(doc);
  }
  function printList() {
    var Lst = lastList;
    var rows = Lst.items.map(function (r, i) {
      var u = userById(r.user_id) || {}, ap = r.decided_by ? userById(r.decided_by) : null, dn = r.done_by ? userById(r.done_by) : null;
      return "<tr><td>" + (i + 1) + "</td><td>" + esc(r.ref) + "</td><td>" + esc(u.full_name) + "<br><small>" + esc(u.job_title) + "</small></td><td>" + KR(r) + "</td><td>" +
        (r.depart_date ? L("مغادرة: ", "Departure: ") + r.depart_date + "<br>" : "") + r.date_from + (r.date_to ? "<br>" + L("إلى ", "to ") + r.date_to : "") +
        (lateOf(r) ? '<br><small class="lt">⚠️ ' + L("متأخر ", "late by ") + daysTxt(lateOf(r)) + "</small>" : "") + "</td><td>" + (r.time_from ? r.time_from + (r.time_to ? " - " + r.time_to : "") : "—") + "</td><td>" +
        pill(r, "my")[1] + (r.status === "r" ? "<br><small>" + esc(rejText(r)) + "</small>" : "") + "</td><td>" +
        (r.pro_by ? "<small>" + L("المهنيين: ", "Professionals: ") + esc(uname(r.pro_by)) + "</small><br>" : "") + (ap ? esc(nameLine(ap)) : r.pro_by ? "" : "—") + "</td><td>" +
        (dn ? esc(dn.full_name) + "<br><small>" + ymdhm(r.done_at) + "</small>" : "—") + "</td></tr>";
    }).join("");
    var doc = letterhead() + '<div class="rt"><h1>' + L("كشف ", "Report: ") + esc(Lst.title) + "</h1><p>" + L("عدد الطلبات: ", "Requests: ") + Lst.items.length + "</p></div>" +
      '<table class="lst"><thead><tr><th>' + L("م", "#") + "</th><th>" + L("الصادر", "Out no.") + "</th><th>" + L("الموظف", "Employee") + "</th><th>" + L("النوع", "Type") + "</th><th>" + L("التاريخ", "Date") + "</th><th>" +
      L("الوقت", "Time") + "</th><th>" + L("الحالة", "Status") + "</th><th>" + L("الاعتماد", "Approval") + "</th><th>" + L("التنفيذ", "Execution") + "</th></tr></thead><tbody>" +
      (rows || '<tr><td colspan="9">' + L("لا توجد طلبات", "No requests") + "</td></tr>") + "</tbody></table>" + printFoot();
    doPrint(doc);
  }
  function doPrint(html) {
    var p = document.getElementById("print");
    p.innerHTML = html;
    document.body.classList.add("pmode");
    var imgs = [].slice.call(p.querySelectorAll("img")).map(function (im) {
      return im.complete ? Promise.resolve() : new Promise(function (ok) { im.onload = im.onerror = ok; setTimeout(ok, 1500); });
    });
    Promise.all(imgs).then(function () { window.print(); });
  }
  window.addEventListener("afterprint", function () {
    if (statTemp) { statTemp = null; render(); } // اعتماد الإحصائية لمرة واحدة: يرجع التقرير طبيعي بعد الطباعة
    if (!document.body.classList.contains("pmode")) return;
    document.body.classList.remove("pmode"); document.getElementById("print").innerHTML = "";
  });

  /* ---------- الإحصائيات: تقرير ملوّن مرتب + تقرير الزام اليومي ---------- */
  var PER = { week: ["أسبوع (آخر 7 أيام)", "Week (last 7 days)"], month: ["شهر (من أول الشهر)", "Month (since the 1st)"], "3m": ["3 أشهر", "3 months"],
              "6m": ["6 أشهر", "6 months"], year: ["سنة كاملة (يناير - ديسمبر)", "Full year (Jan - Dec)"] };
  var KCOL = { perm: "#3b82f6", leave: "#10b981", emer: "#f59e0b", med: "#ef4444", meet: "#8b5cf6", pleave: "#14b8a6", pexit: "#0ea5e9", ext: "#ec4899" };
  // اعتماد التقرير مؤقت (لهذه الطباعة فقط) — لا يُحفظ، ويُلغى بعد الطباعة أو عند تغيير التقرير
  var statTemp = null;
  function statTabs(v) {
    return '<div class="stabs noprint"><a href="#/stats"' + (v !== "shift" ? ' class="on"' : "") + ">" + ic("chart") + L("الإحصائية العامة", "General statistics") + "</a>" +
      '<a href="#/stats?v=shift"' + (v === "shift" ? ' class="on"' : "") + ">" + ic("calendar") + L("تقرير الزام", "Shift report") + "</a>" +
      '<a href="#/stats?v=leaves"' + (v === "leaves" ? ' class="on"' : "") + ">" + ic("file") + ((me() || {}).role === "m" ? L("إجازات المهنيين", "Professionals leave") : L("إحصائية الإجازات", "Leave statistics")) + "</a></div>";
  }
  function approveBar(key, canOk, ok, label) {
    return '<div class="sbar noprint">' + (ok ? '<p class="msg ok">✔ ' + L("معتمد لهذه الطباعة فقط — يعود التقرير بدون اعتماد تلقائيًا بعد الطباعة.", "Approved for this printout only — it returns to unapproved automatically after printing.") + "</p>"
      : canOk ? '<button class="p g" type="button" data-act="stat-ok" data-key="' + esc(key) + '">✍️ ' + label + "</button>" : "") +
      '<button class="p" type="button" data-act="print">' + ic("file") + " " + L("تصدير PDF / طباعة", "Export PDF / print") + "</button>" +
      '<small class="sub">' + (canOk && !ok ? L("ختمك يظهر لهذه الطباعة فقط، ثم يعود التقرير طبيعيًا.", "Your stamp appears for this printout only, then the report returns to normal.") + " " : "") +
      L("لحفظه PDF اختر «حفظ بصيغة PDF» من نافذة الطباعة.", "To save as PDF choose “Save as PDF” in the print dialog.") + "</small></div>";
  }
  function rinfo(items) { return '<div class="rinfo">' + items.map(function (x) { return "<div><span>" + x[0] + "</span><b>" + x[1] + "</b></div>"; }).join("") + "</div>"; }
  function skp(items) {
    return '<div class="skp">' + items.map(function (x) { return '<div class="' + x[3] + '"><i>' + ic(x[0]) + "</i><b>" + x[1] + "</b><span>" + x[2] + "</span></div>"; }).join("") + "</div>";
  }
  function donut(parts, total, label) {
    var C = 2 * Math.PI * 52, off = 0, segs = parts.filter(function (p) { return p[0] > 0; }).map(function (p) {
      var len = total ? p[0] / total * C : 0, s = '<circle r="52" cx="70" cy="70" fill="none" stroke="' + p[1] + '" stroke-width="22" stroke-dasharray="' + len.toFixed(2) + " " + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"/>';
      off += len; return s;
    }).join("");
    return '<div class="donut"><svg viewBox="0 0 140 140" aria-hidden="true"><g transform="rotate(-90 70 70)"><circle r="52" cx="70" cy="70" fill="none" stroke="#e2e8f0" stroke-width="22"/>' + segs + "</g>" +
      '<text x="70" y="68" text-anchor="middle" class="dn">' + total + '</text><text x="70" y="88" text-anchor="middle" class="dl">' + label + "</text></svg>" +
      '<ul class="lg">' + parts.map(function (p) { return '<li><i style="background:' + p[1] + '"></i>' + p[2] + "<b>" + p[0] + "</b><small>" + (total ? Math.round(p[0] * 100 / total) : 0) + "%</small></li>"; }).join("") + "</ul></div>";
  }
  function signBlock(ok, stampLabel) {
    var head = load().users.filter(function (x) { return x.role === "h"; })[0];
    return '<div class="sig"><div><span>' + L("رئيس القسم", "Head of Department") + "</span><i></i><p>" + (head ? esc(nameLine(head)) : "&nbsp;") + "</p></div>" +
      "<div><span>" + L("الاعتماد", "Approval") + "</span>" + (ok ? '<div class="stamps c">' + stamp(ok.by, stampLabel, ok.at) + "</div>" : "<i></i><p>&nbsp;</p>") + "</div></div>";
  }
  function repFoot() {
    return '<div class="ft">' + L("تقرير آلي من نظام الطلبات الإدارية - قسم الكهرباء والإلكترونيات - للاستخدام الداخلي — ", "Automatic report — Administrative Requests System - Electrical & Electronics Dept. - internal use — ") + CREDIT + "</div>";
  }
  function viewStats(q, u) {
    if (q.v === "shift") return viewShift(q, u);
    if (q.v === "leaves") return viewLeaves(q, u);
    var proOnly = u.role === "m"; // مسؤول المهنيين: إحصائية المهنيين فقط
    var p = PER[q.p] ? q.p : "month", now = new Date(), since, until, end;
    var eu = q.e ? userById(+q.e) : null, eid = eu ? eu.id : 0;
    if (p === "week") { since = addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), -7); until = new Date(+now + 6e4); end = now; }
    else {
      var back = { month: 0, "3m": 2, "6m": 5, year: now.getMonth() }[p];
      since = new Date(now.getFullYear(), now.getMonth() - back, 1);
      until = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      if (p === "year") until = new Date(since.getFullYear() + 1, 0, 1);
      end = addDays(until, -1);
    }
    var D = load(), qs = D.reqs.filter(function (r) { var c = new Date(r.created); return c >= since && c < until && (!eid || r.user_id === eid) && (!proOnly || isPro(r)); });
    var kc = {}, tot = { all: 0, p: 0, a: 0, r: 0 }, late = 0, emp = {}, lv = { leave: [0, 0], emer: [0, 0], med: [0, 0], pleave: [0, 0], pexit: [0, 0], ext: [0, 0] };
    qs.forEach(function (r) {
      tot.all++; tot[r.status]++; if (lateOf(r)) late++;
      kc[r.kind] = (kc[r.kind] || 0) + 1;
      var n = uname(r.user_id), e = emp[n] || (emp[n] = { perm: 0, leave: 0, days: 0, rej: 0, all: 0 });
      e.all++;
      if (r.status === "r") { e.rej++; return; }
      if (r.kind === "perm") e.perm++;
      if (lv[r.kind]) { var d = spanDays(r.date_from, r.date_to || r.date_from); lv[r.kind][0]++; lv[r.kind][1] += d; e.leave++; e.days += d; }
    });
    var ln = 0, ld = 0; Object.keys(lv).forEach(function (k) { ln += lv[k][0]; ld += lv[k][1]; });
    var mx = Math.max.apply(null, [1].concat(Object.keys(kc).map(function (k) { return kc[k]; })));
    var bars = Object.keys(KINDS).filter(function (k) { return kc[k]; }).sort(function (a, b) { return kc[b] - kc[a]; }).map(function (k) {
      return '<div class="hb"><span class="hl"><i style="background:' + KCOL[k] + '"></i>' + K(k) + '</span><span class="ht"><i style="width:' + Math.round(kc[k] * 100 / mx) + "%;background:" + KCOL[k] + '"></i></span><b>' + kc[k] +
        "</b><small>" + Math.round(kc[k] * 100 / tot.all) + "%</small></div>";
    }).join("");
    var lvRows = Object.keys(lv).filter(function (k) { return lv[k][0]; }).map(function (k) {
      return '<tr><td><i class="kd" style="background:' + KCOL[k] + '"></i>' + K(k) + "</td><td>" + lv[k][0] + '</td><td><span class="chip">' + daysTxt(lv[k][1]) + "</span></td></tr>";
    }).join("");
    var eRows = Object.keys(emp).sort(function (a, b) { return emp[b].all - emp[a].all || a.localeCompare(b, "ar"); }).map(function (n) {
      var e = emp[n]; return "<tr><td>" + esc(n) + '</td><td><span class="nb b">' + e.perm + '</span></td><td><span class="nb g">' + e.leave + "</span></td><td>" + e.days + '</td><td><span class="nb r">' + e.rej + "</span></td></tr>";
    }).join("");
    var key = p + "|" + eid + "|" + ymd(since), canOk = "ams".indexOf(u.role) >= 0;
    if (statTemp && statTemp.key !== key) statTemp = null;
    var ok = statTemp, people = D.users.filter(function (x) { return !proOnly || x.pro; }).sort(function (a, b) { return a.full_name.localeCompare(b.full_name, "ar"); });
    return statTabs("gen") +
      '<form class="flt noprint" data-f="filter" data-path="stats"><select name="e"><option value="">' + L("جميع الموظفين", "All employees") + "</option>" +
      people.map(function (x) { return '<option value="' + x.id + '"' + (x.id === eid ? " selected" : "") + ">" + esc(x.full_name) + " — " + esc(x.job_title) + "</option>"; }).join("") + '</select><select name="p">' +
      Object.keys(PER).map(function (k) { return '<option value="' + k + '"' + (k === p ? " selected" : "") + ">" + T(PER[k]) + "</option>"; }).join("") + "</select><button>" + L("عرض", "Show") + "</button></form>" +
      approveBar(key, canOk, ok, L("اعتماد وطباعة هذه الإحصائية", "Approve & print this report")) +
      '<div class="rep">' + letterhead(L("تاريخ الإصدار", "Issued on")) +
      '<div class="rt"><h1>' + (proOnly ? L("تقرير إحصائية المهنيين", "Professionals Statistics") : L("تقرير إحصائية الطلبات الإدارية", "Administrative Requests Statistics")) + "</h1><p>" + T(PER[p]) + (eu ? " — " + esc(eu.full_name) : "") + "</p></div>" +
      rinfo([[L("الفترة", "Period"), L("من ", "") + ymd(since) + L(" إلى ", " → ") + ymd(end)], [L("الموظف", "Employee"), eu ? esc(eu.full_name) + " <small>(" + esc(eu.job_title) + ")</small>" : proOnly ? L("جميع المهنيين", "All professionals") : L("جميع الموظفين", "All employees")],
        [L("الاعتماد", "Approval"), ok ? esc(nameLine(userById(ok.by) || {})) : '<span class="muted">' + L("غير معتمدة", "Not approved") + "</span>"], [L("وقت الإصدار", "Issued at"), ymdhm(now.toISOString())]]) +
      skp([["list", tot.all, L("إجمالي الطلبات", "Total requests"), "c-navy"], ["clock", tot.p, L("قيد الاعتماد", "Pending"), "c-blue"], ["check", tot.a, L("معتمد", "Approved"), "c-green"],
        ["x", tot.r, L("مرفوض", "Rejected"), "c-red"], ["bell", late, L("مقدّمة متأخرة", "Submitted late"), "c-orange"], ["calendar", ld, L("أيام الإجازات", "Leave days"), "c-purple"]]) +
      '<div class="sgrid"><section class="spanel"><h3>' + ic("chart") + L("الطلبات حسب النوع", "Requests by type") + "</h3>" + (bars || '<p class="sub">' + L("لا توجد طلبات في هذه الفترة.", "No requests in this period.") + "</p>") + "</section>" +
      '<section class="spanel"><h3>' + ic("check") + L("حالة الطلبات", "Request status") + "</h3>" +
      donut([[tot.a, "#22c55e", L("معتمد", "Approved")], [tot.p, "#3b82f6", L("قيد الاعتماد", "Pending")], [tot.r, "#ef4444", L("مرفوض", "Rejected")]], tot.all, L("طلب", "requests")) + "</section></div>" +
      '<div class="sgrid"><section class="spanel"><h3>' + ic("calendar") + L("إحصائية الإجازات", "Leave statistics") + '</h3><table class="ltab"><thead><tr><th>' + L("النوع", "Type") + "</th><th>" + L("الطلبات", "Requests") + "</th><th>" + L("الأيام", "Days") + "</th></tr></thead><tbody>" +
      (lvRows || '<tr><td colspan="3">' + L("لا توجد إجازات", "No leaves") + "</td></tr>") + "</tbody><tfoot><tr><th>" + L("المجموع", "Total") + "</th><th>" + ln + "</th><th>" + daysTxt(ld) + "</th></tr></tfoot></table></section>" +
      '<section class="spanel"><h3>' + ic("users") + L("تفصيل حسب الموظف", "By employee") + '</h3><table class="ltab"><thead><tr><th>' + L("الموظف", "Employee") + "</th><th>" + L("استئذان", "Perm.") + "</th><th>" + L("إجازات", "Leaves") + "</th><th>" + L("أيام", "Days") + "</th><th>" + L("مرفوض", "Rej.") + "</th></tr></thead><tbody>" +
      (eRows || '<tr><td colspan="5">' + L("لا توجد بيانات", "No data") + "</td></tr>") + "</tbody></table></section></div>" +
      signBlock(ok, L("اعتماد الإحصائية", "Statistics approved")) + repFoot() + "</div>";
  }
  /* تقرير الزام: اختيار الإداري والفترة (من أي يوم ووقت إلى أي يوم ووقت) + نسخ / واتساب / حفظ */
  var SHIFT_ACTS = { ok: 1, ok_late: 1, pro_ok: 1, rej: 2, pro_rej: 2, done: 3, follow: 4, print: 5 };
  var lastShift = { text: "", name: "" };
  function dtAt(day, t) { var p = t.split(":"); var d = parseDate(day); d.setHours(+p[0], +p[1], 0, 0); return d; }
  function dLong(d) { return T(WD[d.getDay()]) + " " + ymd(d) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function dtVal(d) { return ymd(d) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function parseDT(s) { return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s || "") ? dtAt(s.slice(0, 10), s.slice(11)) : null; }
  // الزام الحالي للشخص حسب أوقات الدخول والخروج في زام الإداري
  function curShift(ro, day) {
    var st = shiftTimes(ro);
    if (!day) day = toMin(hm()) < toMin(st.tin) && toMin(st.tout) <= toMin(st.tin) ? ymd(addDays(new Date(), -1)) : today();
    var from = dtAt(day, st.tin), to = dtAt(day, st.tout);
    if (to <= from) to = addDays(to, 1);
    return [from, to];
  }
  function viewShift(q, u) {
    var D = load(), canPick = "ahos".indexOf(u.role) >= 0;
    // قائمة الإداريين (ومن في الزام) للاختيار
    var inRoster = {}; D.roster.forEach(function (e) { if (e.uid) inRoster[e.uid] = 1; });
    var clerks = D.users.filter(function (x) { return x.role === "a" || x.role === "s" || inRoster[x.id]; })
      .sort(function (a, b) { return (a.role === "a" ? 0 : 1) - (b.role === "a" ? 0 : 1) || a.full_name.localeCompare(b.full_name, "ar"); });
    var who = canPick && q.w ? userById(+q.w) : null;
    if (!who) who = u.role === "a" || !canPick ? u : (clerks[0] || u);
    var ro = D.roster.filter(function (e) { return e.uid === who.id; })[0];
    var win = curShift(ro, /^\d{4}-\d{2}-\d{2}$/.test(q.d || "") ? q.d : "");
    var from = parseDT(q.f) || win[0], to = parseDT(q.t) || win[1];
    if (to < from) { var tmp = from; from = to; to = tmp; }
    var acts = D.audit.filter(function (a) { var t = new Date(a.at); return a.who === who.id && t >= from && t < to; }).sort(function (a, b) { return a.at < b.at ? -1 : 1; });
    var c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, docs = {};
    acts.forEach(function (a) { if (SHIFT_ACTS[a.act]) c[SHIFT_ACTS[a.act]]++; if (a.rid) docs[a.rid] = 1; });
    var hrs = Math.round((to - from) / 36e5), dur = hrs >= 48 ? daysTxt(Math.round(hrs / 24)) : hrs + L(" ساعة", " h");
    var onD = ro ? dutyOn(ro, from) : null;
    var key = "shift|" + who.id + "|" + dtVal(from) + "|" + dtVal(to), canOk = "amhs".indexOf(u.role) >= 0;
    if (statTemp && statTemp.key !== key) statTemp = null;
    var ok = statTemp;
    var rows = acts.map(function (a, i) {
      var r = a.rid ? reqById(a.rid) : null, t = new Date(a.at);
      return "<tr><td>" + (i + 1) + "</td><td>" + pad(t.getDate()) + "/" + pad(t.getMonth() + 1) + " " + pad(t.getHours()) + ":" + pad(t.getMinutes()) + '</td><td><i class="kd ' + dotOf(a) + '"></i>' + esc(actText(a)) + "</td><td>" +
        (r ? '<button type="button" class="lnk inl" data-act="open-req" data-id="' + r.id + '">' + esc(r.ref) + "</button>" : "—") + "</td><td>" + (r ? esc(uname(r.user_id)) : "—") + "</td><td>" + (r ? esc(KR(r)) : "—") + "</td></tr>";
    }).join("");
    // نص التقرير للنسخ / الواتساب / الحفظ
    var NL = "\n", txt = [L("تقرير الزام — ", "Shift report — ") + T(DEPT), L("الإداري: ", "Clerk: ") + nameLine(who),
      L("من: ", "From: ") + dLong(from), L("إلى: ", "To: ") + dLong(to) + " (" + dur + ")", "",
      L("إجمالي الإجراءات: ", "Total actions: ") + acts.length + L(" | الكتب: ", " | Documents: ") + Object.keys(docs).length,
      L("اعتماد: ", "Approvals: ") + c[1] + L(" | رفض: ", " | Rejections: ") + c[2] + L(" | تم عمل اللازم: ", " | Completed: ") + c[3] + L(" | متابعة: ", " | Follow-ups: ") + c[4]];
    if (acts.length) {
      txt.push("", L("— التفاصيل —", "— Details —"));
      acts.forEach(function (a, i) {
        var r = a.rid ? reqById(a.rid) : null, t = new Date(a.at);
        txt.push((i + 1) + ") " + pad(t.getDate()) + "/" + pad(t.getMonth() + 1) + " " + pad(t.getHours()) + ":" + pad(t.getMinutes()) + " — " + actText(a) + (r ? " — " + r.ref + " — " + uname(r.user_id) + " (" + KR(r) + ")" : ""));
      });
    }
    txt.push("", L("نظام الطلبات الإدارية — الإدارة العامة لخفر السواحل", "Administrative Requests System — Coast Guard"));
    lastShift = { text: txt.join(NL), name: "shift-" + who.username + "-" + ymd(from) + ".txt" };
    return statTabs("shift") +
      '<form class="flt sflt noprint" data-f="filter" data-path="stats"><input type="hidden" name="v" value="shift">' +
      (canPick ? '<label class="fl">' + L("الإداري", "Clerk") + '<select name="w">' + clerks.map(function (x) { return '<option value="' + x.id + '"' + (x.id === who.id ? " selected" : "") + ">" + esc(x.full_name) + " — " + roleName(x.role) + "</option>"; }).join("") + "</select></label>" : "") +
      '<label class="fl">' + L("من", "From") + '<input type="datetime-local" name="f" value="' + dtVal(from) + '"></label>' +
      '<label class="fl">' + L("إلى", "To") + '<input type="datetime-local" name="t" value="' + dtVal(to) + '"></label>' +
      "<button>" + L("عرض", "Show") + "</button>" +
      '<a class="pbtn" href="' + link("stats", { v: "shift", w: who.id }) + '">' + L("الزام الحالي", "Current shift") + "</a></form>" +
      approveBar(key, canOk, ok, L("اعتماد وطباعة تقرير الزام", "Approve & print shift report")) +
      '<div class="sbar share noprint"><button type="button" class="pbtn" data-act="shift-copy">📋 ' + L("نسخ التقرير", "Copy report") + "</button>" +
      '<button type="button" class="wa sm" data-act="shift-wa">' + L("إرسال واتساب", "Send on WhatsApp") + "</button>" +
      '<button type="button" class="pbtn" data-act="shift-save">💾 ' + L("حفظ التقرير (ملف نصي)", "Save report (text file)") + "</button></div>" +
      '<div class="rep">' + letterhead(L("تاريخ الإصدار", "Issued on")) +
      '<div class="rt"><h1>' + L("تقرير الزام", "Shift Report") + "</h1><p>" + esc(who.full_name) + " — " + dur + "</p></div>" +
      rinfo([[L("الإداري", "Clerk"), esc(nameLine(who)) + " <small>(" + roleName(who.role) + ")</small>"],
        [L("من", "From"), dLong(from)], [L("إلى", "To"), dLong(to)],
        [L("حالة الزام (يوم البداية)", "Roster status (start day)"), ro ? (onD ? '<span class="ok">🟢 ' + L("مداوم", "On duty") + "</span>" : '<span class="offd">🔴 ' + L("غير مداوم", "Off duty") + "</span>") : '<span class="muted">' + L("غير مُدرج في الزام", "Not on the roster") + "</span>"]]) +
      skp([["list", acts.length, L("إجمالي الإجراءات", "Total actions"), "c-navy"], ["file", Object.keys(docs).length, L("كتب تم التعامل معها", "Documents handled"), "c-purple"],
        ["check", c[1], L("اعتماد", "Approvals"), "c-green"], ["x", c[2], L("رفض", "Rejections"), "c-red"], ["sliders", c[3], L("تم عمل اللازم", "Completed"), "c-blue"], ["bell", c[4], L("طلب متابعة", "Follow-ups"), "c-orange"]]) +
      '<section class="spanel"><h3>' + ic("history") + L("سجل الإجراءات خلال الفترة", "Actions in this period") + '</h3><div class="tw"><table class="ltab"><thead><tr><th>#</th><th>' + L("اليوم والوقت", "Day & time") + "</th><th>" + L("الإجراء", "Action") + "</th><th>" +
      L("رقم الصادر", "Outgoing no.") + "</th><th>" + L("صاحب الطلب", "Requester") + "</th><th>" + L("نوع الطلب", "Type") + "</th></tr></thead><tbody>" +
      (rows || '<tr><td colspan="6">' + L("لا توجد إجراءات مسجلة خلال هذه الفترة.", "No actions recorded in this period.") + "</td></tr>") + "</tbody></table></div></section>" +
      signBlock(ok, L("اعتماد تقرير الزام", "Shift report approved")) + repFoot() + "</div>";
  }
  function copyText(t, btn) {
    var done = function () { if (btn) { var o = btn.innerHTML; btn.innerHTML = "✔ " + L("تم النسخ", "Copied"); setTimeout(function () { btn.innerHTML = o; }, 1800); } };
    var fallback = function () {
      var ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
  }

  /* ---------- زام الإداري (مدير النظام) ---------- */
  function dutyForm(e) {
    var isNew = !e;
    e = e || { id: "", uid: null, name: "", phone: "", mode: "week", days: [0, 1, 2, 3, 4], on: 1, off: 1, start: today() };
    var nd = !isNew && !dutyOn(e) ? nextDuty(e) : null;
    var opt = function (v, t, on) { return '<option value="' + v + '"' + (on ? " selected" : "") + ">" + t + "</option>"; };
    return '<form class="box dform" data-f="duty" data-id="' + e.id + '" data-mode="' + e.mode + '">' +
      (isNew ? '<div class="fh"><b>➕ ' + L("إضافة شخص إلى زام الإداري", "Add a person to the roster") + "</b></div>"
        : '<div class="fh"><b>' + (dutyOn(e) ? "🟢 " : "🔴 ") + esc(dutyName(e)) + '</b><button type="button" class="pbtn del" data-act="duty-del" data-id="' + e.id + '">🗑 ' + L("حذف من الجدول", "Remove") + "</button></div>" +
          '<p class="sub">' + esc(dutyRule(e)) + " — " + esc(shiftSpanTxt(e)) + " — " + (dutyOn(e) ? L("مداوم اليوم", "on duty today") : L("غير مداوم اليوم", "off today") + (nd ? L("، مداومته القادمة ", ", next duty ") + T(WD[nd.getDay()]) + " " + ymd(nd) : "")) + "</p>") +
      '<div class="row"><div class="fld"><label>' + L("من حسابات النظام", "System account") + '</label><select name="uid">' + opt("", L("— اسم من خارج النظام —", "— not a system user —"), !e.uid) +
      load().users.map(function (u) { return opt(u.id, esc(u.full_name) + " (" + roleOf(u) + ")", e.uid === u.id); }).join("") + "</select></div>" +
      '<div class="fld"><label>' + L("الاسم (لمن ليس له حساب)", "Name (if no account)") + '</label><input name="name" dir="auto" value="' + esc(e.uid ? "" : e.name) + '"></div></div>' +
      '<div class="row"><div class="fld"><label>' + L("رقم الواتساب (8 أرقام)", "WhatsApp number (8 digits)") + '</label><input name="phone" inputmode="numeric" maxlength="8" value="' + esc(e.phone) +
      '" placeholder="' + esc(e.uid ? (userById(e.uid) || {}).phone || "" : "") + '"></div>' +
      '<div class="fld"><label>' + L("آلية العمل", "Work pattern") + '</label><select name="mode">' + opt("week", L("أيام ثابتة من الأسبوع", "Fixed weekdays"), e.mode !== "cycle") +
      opt("cycle", L("مناوبة دورية (عمل ثم راحة)", "Rotation (on then off)"), e.mode === "cycle") + "</select></div></div>" +
      '<div class="wk"><label>' + L("أيام الدوام", "Working days") + '</label><div class="days">' + WD.map(function (w, i) {
        return '<label><input type="checkbox" name="d' + i + '"' + ((e.days || []).indexOf(i) >= 0 ? " checked" : "") + "> " + T(w) + "</label>";
      }).join("") + "</div></div>" +
      '<div class="cyc row3"><div class="fld"><label>' + L("أيام العمل", "Days on") + '</label><input name="on" type="number" min="1" max="30" value="' + esc(e.on) + '"></div>' +
      '<div class="fld"><label>' + L("أيام الراحة", "Days off") + '</label><input name="off" type="number" min="0" max="30" value="' + esc(e.off) + '"></div>' +
      '<div class="fld"><label>' + L("أول يوم عمل", "First day on") + '</label><input name="start" type="date" value="' + esc(e.start) + '"></div></div>' +
      '<div class="row"><div class="fld"><label>' + L("وقت دخول الزام", "Shift starts at") + '</label><input name="tin" type="time" value="' + esc(shiftTimes(e).tin) + '"></div>' +
      '<div class="fld"><label>' + L("وقت خروج الزام (إذا كان أصغر من الدخول فهو اليوم التالي)", "Shift ends at (earlier than start = next day)") + '</label><input name="tout" type="time" value="' + esc(shiftTimes(e).tout) + '"></div></div>' +
      '<p><button class="p">' + (isNew ? L("إضافة", "Add") : L("حفظ التعديل", "Save")) + "</button></p></form>";
  }
  function viewDuty() {
    var R = load().roster, days = [], on = dutyToday();
    for (var i = 0; i < 14; i++) days.push(addDays(new Date(), i));
    var grid = '<div class="tw"><table class="dgrid"><thead><tr><th>' + L("الاسم", "Name") + "</th>" + days.map(function (d, i) {
        return "<th" + (i ? "" : ' class="td"') + ">" + T(WD[d.getDay()]) + "<br><small>" + pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "</small></th>";
      }).join("") + "</tr></thead><tbody>" + R.map(function (e) {
        return "<tr><td>" + esc(dutyName(e)) + "</td>" + days.map(function (d) { return dutyOn(e, d) ? '<td class="on">●</td>' : '<td class="off">—</td>'; }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>";
    return "<h2>" + L("زام الإداري", "Duty roster") + '</h2><p class="sub">' +
      L("حدّد الأشخاص المداومين وآلية عمل كل شخص، والنظام يحسب تلقائيًا من المداوم ومن غير المداوم في كل يوم. المداوم اليوم يظهر أولًا في تذكير الواتساب.",
        "Set who is on the roster and each person's work pattern; the system works out automatically who is on duty each day. Today's on-duty people come first in WhatsApp reminders.") + "</p>" +
      '<div class="tiles"><div><b>' + on.length + "</b>" + L("مداوم اليوم", "On duty today") + "</div><div><b>" + (R.length - on.length) + "</b>" + L("غير مداوم اليوم", "Off today") +
      "</div><div><b>" + R.length + "</b>" + L("في الجدول", "On the roster") + "</div></div>" +
      '<div class="duty"><span>🟢 ' + L("المداومون اليوم: ", "On duty today: ") + "<b>" + (on.length ? on.map(function (e) { return esc(dutyName(e)); }).join(L("، ", ", ")) : "—") + "</b></span></div>" +
      '<h3 class="sh">' + L("الأيام الـ14 القادمة", "Next 14 days") + "</h3>" + (R.length ? grid : "<p>" + L("الجدول فارغ.", "The roster is empty.") + "</p>") +
      '<h3 class="sh">' + L("الأشخاص وآلية العمل", "People & work patterns") + "</h3>" + R.map(function (e) { return dutyForm(e); }).join("") + dutyForm(null);
  }
  function doDuty(form) {
    var who = me(); if (!who || who.role !== "s") return render();
    var d = formData(form), D = load(), id = +form.dataset.id || 0, u = d.uid ? userById(+d.uid) : null;
    var name = u ? u.full_name : d.name, ph = enDigits(d.phone || ""), on = parseInt(d.on, 10), off = parseInt(d.off, 10);
    var days = WD.map(function (w, i) { return i; }).filter(function (i) { return d["d" + i]; });
    var err = !name ? L("اختر حسابًا من النظام أو اكتب الاسم", "Choose a system account or type a name")
      : u && D.roster.some(function (e) { return e.uid === u.id && e.id !== id; }) ? L("هذا الشخص موجود في الجدول مسبقًا", "This person is already on the roster")
      : ph && !/^\d{8}$/.test(ph) ? L("رقم الواتساب يجب أن يكون 8 أرقام", "The WhatsApp number must be 8 digits")
      : d.mode === "cycle" ? (!(on >= 1) || !(off >= 0) || !d.start ? L("حدّد أيام العمل وأيام الراحة وأول يوم عمل", "Set days on, days off and the first day on") : "")
      : !days.length ? L("اختر يومًا واحدًا على الأقل", "Pick at least one day") : "";
    if (err) { flash("err", err); return render(); }
    var e = id ? D.roster.filter(function (x) { return x.id === id; })[0] : { id: D.seq.d++ };
    if (!e) return render();
    Object.assign(e, { uid: u ? u.id : null, name: u ? "" : name, phone: ph, mode: d.mode === "cycle" ? "cycle" : "week", days: days, on: on || 1, off: off >= 0 ? off : 0, start: d.start || today(),
      tin: /^\d{2}:\d{2}$/.test(d.tin || "") ? d.tin : "07:00", tout: /^\d{2}:\d{2}$/.test(d.tout || "") ? d.tout : "07:00" });
    if (!id) D.roster.push(e);
    log(id ? "duty_edit" : "duty_add", null, name); save();
    flash("ok", (id ? L("تم حفظ مداومة ", "Saved: ") : L("تمت إضافة ", "Added: ")) + name + " — " + (dutyOn(e) ? L("مداوم اليوم", "on duty today") : L("غير مداوم اليوم", "off today")));
    render();
  }

  /* ---------- الحسابات + سجل العمليات (مدير النظام) ---------- */
  function auditTable(list, withDoc) {
    return '<div class="tw"><table class="audit"><thead><tr><th>' + L("الوقت", "Time") + "</th><th>" + L("المستخدم", "User") + "</th><th>" + L("العملية", "Action") + "</th>" +
      (withDoc ? "<th>" + L("الكتاب (رقم الصادر)", "Document (outgoing no.)") + "</th>" : "") + "</tr></thead><tbody>" +
      (list.length ? list.map(function (a) {
        var r = a.rid ? reqById(a.rid) : null;
        var doc = r ? '<button type="button" class="lnk" data-act="open-req" data-id="' + r.id + '">📄 ' + esc(r.ref) + "</button><small>" + esc(uname(r.user_id)) + " — " + KR(r) + "</small>"
          : esc(a.target && !a.rid ? a.target : "—");
        return "<tr><td>" + ymdhm(a.at) + "</td><td>" + esc(uname(a.who)) + "</td><td>" + esc(actText(a)) + "</td>" + (withDoc ? "<td>" + doc + "</td>" : "") + "</tr>";
      }).join("") : '<tr><td colspan="' + (withDoc ? 4 : 3) + '">' + L("لا توجد عمليات", "No activity") + "</td></tr>") + "</tbody></table></div>";
  }
  // الموظفون والصلاحيات: جدول + نموذج تعديل كامل لبيانات الموظف (مدير النظام)
  var editState = { errs: {}, val: null };
  /* ---------- حسابي: بيانات الموظف + تغيير كلمة المرور ---------- */
  var pwState = { errs: {} };
  function viewAccount(q, u) {
    var e = pwState.errs; pwState = { errs: {} };
    return "<h2>" + L("حسابي", "My account") + "</h2>" +
      '<div class="card acc"><div class="acc-h">' + avaHtml(u) + "<div><b>" + esc(titleName(u)) + "</b><small>" + roleOf(u) + (u.rank ? " — " + esc(u.rank) : "") + "</small></div></div>" +
      rinfo([[L("اسم المستخدم", "Username"), esc(u.username)], [L("الرقم المدني", "Civil ID"), esc(u.civil_id)], [L("الهاتف", "Phone"), esc(u.phone)], [L("نظام العمل", "Work system"), T(ZAMS[u.zam || "m"])]]) +
      (u.mil_no ? '<p class="sub">' + L("الرقم العسكري: ", "Military no.: ") + esc(u.mil_no) + "</p>" : "") + "</div>" +
      '<form class="box" data-f="pwd"><div class="fh"><b>🔑 ' + L("تغيير كلمة المرور", "Change password") + "</b></div>" +
      field("old", L("كلمة المرور الحالية", "Current password"), { type: "password", required: "", autocomplete: "current-password" }, e) +
      '<div class="row">' + field("new1", L("كلمة المرور الجديدة", "New password"), { type: "password", required: "", autocomplete: "new-password" }, e) +
      field("new2", L("تأكيد كلمة المرور الجديدة", "Confirm new password"), { type: "password", required: "", autocomplete: "new-password" }, e) + "</div>" +
      '<p class="note-u">📌 ' + L("نسيت كلمة المرور الحالية؟ تواصل مع <b>مدير النظام</b> ليغيّرها لك من صفحة الموظفين.", "Forgot your current password? Ask the <b>System Administrator</b> to change it for you from the staff page.") + "</p>" +
      '<p><button class="p">' + L("حفظ كلمة المرور الجديدة", "Save new password") + "</button></p></form>";
  }
  function doPwd(form) {
    var u = me(); if (!u) return render();
    var d = formData(form), e = {};
    if (d.old !== u.password) e.old = L("كلمة المرور الحالية غير صحيحة", "Current password is incorrect");
    if ((d.new1 || "").length < 6) e.new1 = L("كلمة المرور 6 أحرف على الأقل", "Password must be at least 6 characters");
    else if (d.new1 === d.old) e.new1 = L("اختر كلمة مرور مختلفة عن الحالية", "Choose a password different from the current one");
    else if (d.new1 !== d.new2) e.new2 = L("كلمتا المرور غير متطابقتين", "Passwords do not match");
    if (Object.keys(e).length) { pwState = { errs: e }; return render(); }
    u.password = d.new1; log("pwd_change", null, u.username); save();
    flash("ok", L("تم تغيير كلمة المرور بنجاح", "Password changed successfully")); render();
  }

  /* ---------- النوبات + نموذج زيارة المواقع (بدل الموقع) ---------- */
  var PATS = { m: ["صباحي (الأحد – الخميس)", "Morning (Sun – Thu)"], "1-2": ["يوم عمل – يومين راحة", "1 day on – 2 days off"], "2-4": ["يومين عمل – أربعة أيام راحة", "2 days on – 4 days off"] };
  var DEF_SITES = ["قاعدة نواف الأحمد البحرية", "مركز الخيران الساحلي", "مركز جالبوت الساحلي", "مركز الصبية الساحلي", "نادي ضباط الشرطة", "الحوض الجاف", "الشويخ",
    "جنوب جزيرة عوهة", "شمال جزيرة كبر", "جنوب جزيرة الزور"];
  var DEF_PATROLS = ["دوبة 10", "دوبة 20", "دوبة 30", "دوبة 40", "دوبة 60", "يخت جابر", "يخت الفنطاس", "سواحل 308", "سواحل 311", "سواحل 312", "سواحل 315"];
  function patOf(u) { return PATS[(u || {}).pat] ? u.pat : /^[123]$/.test((u || {}).zam || "") ? "1-2" : "m"; }
  // أيام الموقع في الشهر: الصباحي الأحد–الخميس، والنوبات: يوم الدخول + أيام العمل + يوم الخروج (حسب الزام وتاريخ بداية الدورة)
  function siteDates(u, ym) {
    var y = +ym.slice(0, 4), mo = +ym.slice(5, 7) - 1, first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0), pat = patOf(u), set = {}, d;
    if (pat === "m") { for (d = first; d <= last; d = addDays(d, 1)) if (d.getDay() <= 4) set[ymd(d)] = 1; return Object.keys(set).sort(); }
    var on = pat === "1-2" ? 1 : 2, L0 = pat === "1-2" ? 3 : 6, k = /^[123]$/.test(u.zam || "") ? +u.zam : 1, off = (k - 1) * on, A = parseDate(load().rotaAnchor || "2026-01-04");
    for (d = addDays(first, -on); d <= last; d = addDays(d, 1)) {
      var i = Math.round((d - A) / 864e5);
      if (((i - off) % L0 + L0) % L0 === 0) for (var j = 0; j <= on; j++) { var x = addDays(d, j); if (x >= first && x <= last) set[ymd(x)] = 1; }
    }
    return Object.keys(set).sort();
  }
  // أيام الإجازات (غير المرفوضة) تُستبعد من النموذج
  function leaveSet(u) {
    var s = {};
    load().reqs.forEach(function (r) {
      if (r.user_id !== u.id || r.status === "r" || LV_KINDS.indexOf(r.kind) < 0) return;
      for (var d = parseDate(r.date_from), e = parseDate(r.date_to || r.date_from); d <= e; d = addDays(d, 1)) s[ymd(d)] = 1;
    });
    return s;
  }
  function patrolSite(name) { var p = (load().patrols || []).filter(function (x) { return x.name === name; })[0]; return p && p.site ? p.site : ""; }
  function siteDisp(v) { var s = patrolSite(v); return s ? v + " (" + s + ")" : v; }
  function sfKey(u, ym) { return u.id + "|" + ym; }
  function sfGet(u, ym) { var D = load(); D.siteForms = D.siteForms || {}; return D.siteForms[sfKey(u, ym)] || (D.siteForms[sfKey(u, ym)] = { work: "", site: "", rows: {} }); }
  function sfRows(u, ym) {
    var F = sfGet(u, ym), lv = leaveSet(u), n = 0;
    return siteDates(u, ym).map(function (d) {
      var r = F.rows[d] || {};
      return { d: d, site: r.site != null ? r.site : F.site, work: r.work != null ? r.work : F.work, off: !!r.off, leave: !!lv[d] };
    }).map(function (r) { r.inF = !r.off && !r.leave && (n++ < SF_MAX); r.over = !r.off && !r.leave && !r.inF; return r; });
  }
  var SF_MAX = 12; // النموذج الرسمي 12 سطرًا فقط
  function sfIn(u, ym) { return sfRows(u, ym).filter(function (r) { return r.inF; }); }
  function dmy(d) { return d.slice(8, 10) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4); }
  var sfCur = { uid: 0, ym: "" };
  function viewSite(q, u) {
    var D = load(), canPick = "ahos".indexOf(u.role) >= 0, who = canPick && q.w ? userById(+q.w) || u : u;
    var now = new Date(), ym = /^\d{4}-\d{2}$/.test(q.m || "") ? q.m : now.getFullYear() + "-" + pad(now.getMonth() + 1);
    sfCur = { uid: who.id, ym: ym };
    var F = sfGet(who, ym), rows = sfRows(who, ym), used = rows.filter(function (r) { return r.inF; }).length;
    var people = D.users.slice().sort(function (a, b) { return a.full_name.localeCompare(b.full_name, "ar"); }), pat = patOf(who);
    var dl = '<datalist id="sitelist">' + (D.sites || []).map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") +
      (D.patrols || []).map(function (p) { return '<option value="' + esc(p.name) + '">' + (p.site ? esc(p.site) : "") + "</option>"; }).join("") + "</datalist>";
    var trs = rows.map(function (r, i) {
      var dd = parseDate(r.d), cls = r.leave ? "lv" : r.off ? "offr" : r.over ? "overr" : "inr";
      return '<tr class="' + cls + '"><td>' + (i + 1) + '</td><td><input list="sitelist" data-sfr="site" data-d="' + r.d + '" value="' + esc(r.site) + '" placeholder="' + L("اختر أو اكتب الموقع / الدورية", "Pick or type a site / patrol") + '"' + (r.leave || r.off ? " disabled" : "") + ">" +
        (patrolSite(r.site) ? '<small class="ps">📍 ' + esc(patrolSite(r.site)) + "</small>" : "") + "</td><td>" + T(WD[dd.getDay()]) + "</td><td>" + dmy(r.d) + '</td><td><input data-sfr="work" data-d="' + r.d + '" value="' + esc(r.work) + '"' + (r.leave || r.off ? " disabled" : "") + "></td><td>" +
        (r.leave ? '<span class="chip">' + L("إجازة", "Leave") + "</span>" : '<button type="button" class="pbtn sm" data-act="sf-off" data-d="' + r.d + '">' + (r.off ? "↺ " + L("إرجاع", "Restore") : "✕ " + L("استبعاد", "Exclude")) + "</button>") +
        (r.inF ? '<span class="chip ok">✓ ' + L("في النموذج", "In form") + "</span>" : r.over ? '<span class="chip">' + L("خارج النموذج (الحد 12)", "Not in form (max 12)") + "</span>" : "") + "</td></tr>";
    }).join("");
    return '<form class="flt noprint" data-f="filter" data-path="site">' +
      (canPick ? '<label class="fl">' + L("الموظف", "Employee") + '<select name="w">' + people.map(function (x) { return '<option value="' + x.id + '"' + (x.id === who.id ? " selected" : "") + ">" + esc(x.full_name) + "</option>"; }).join("") + "</select></label>" : "") +
      '<label class="fl">' + L("الشهر", "Month") + '<input type="month" name="m" value="' + ym + '"></label><button>' + L("عرض", "Show") + "</button></form>" +
      '<div class="card sfinfo"><div class="acc-h">' + avaHtml(who) + "<div><b>" + esc(who.full_name) + "</b><small>" + esc(who.job_title) + " — " + L("الرقم المدني: ", "Civil ID: ") + esc(who.civil_id) + "</small></div></div>" +
      rinfo([[L("النوبة", "Pattern"), T(PATS[pat])], [L("الزام", "Shift"), T(ZAMS[who.zam || "m"])], [L("الشهر", "Month"), "( " + ym.slice(5) + " / " + ym.slice(0, 4) + " )"], [L("في النموذج", "In the form"), used + " / " + SF_MAX]]) +
      '<p class="sub">' + (pat === "m" ? L("الدوام الصباحي: تُحسب أيام الأحد إلى الخميس.", "Morning shift: Sunday to Thursday are counted.")
        : L("النوبات: يُحسب يوم الدخول وأيام العمل ويوم الخروج بالموقع، حسب الزام وبداية الدورة. أيام الإجازات تُستبعد تلقائيًا.", "Shifts: the entry day, working days and the exit day count as site days, based on the shift and cycle start. Leave days are excluded automatically.")) + "</p>" +
      '<p class="note-u">📌 ' + L("النموذج يسجّل <b>12 يومًا فقط</b> (أول 12 يومًا غير مستبعدة). اضغط «استبعاد» على أي يوم لا تريده فيدخل اليوم الذي بعده مكانه.", "The form holds <b>12 days only</b> (the first 12 days not excluded). Press “Exclude” on any day you don't want and the next day takes its place.") + "</p></div>" +
      '<div class="card"><div class="fh"><b>📝 ' + L("اكتب نوع العمل فقط", "Just write the type of work") + "</b></div>" +
      '<div class="row"><div class="fld"><label>' + L("نوع العمل (لكل الأيام)", "Type of work (all days)") + '</label><input id="sf_work" value="' + esc(F.work) + '" placeholder="' + L("مثال: صيانة أجهزة الاتصالات", "e.g. communications equipment maintenance") + '"></div>' +
      '<div class="fld"><label>' + L("الموقع / الدورية (لكل الأيام — اختياري)", "Site / patrol (all days — optional)") + '</label><input id="sf_site" list="sitelist" value="' + esc(F.site) + '"></div></div>' +
      '<p><button type="button" class="p" data-act="sf-apply">' + L("تطبيق على كل الأيام", "Apply to all days") + "</button></p></div>" + dl +
      '<div class="tw"><table class="ltab sft"><thead><tr><th>م</th><th>' + L("الموقع", "Site") + "</th><th>" + L("اليوم", "Day") + "</th><th>" + L("التاريخ", "Date") + "</th><th>" + L("نوع العمل", "Type of work") + "</th><th></th></tr></thead><tbody>" +
      (trs || '<tr><td colspan="6">' + L("لا توجد أيام في هذا الشهر.", "No days this month.") + "</td></tr>") + "</tbody></table></div>" +
      '<div class="sbar share noprint"><button type="button" class="p" data-act="sf-print">🖨 ' + L("طباعة / حفظ PDF", "Print / save PDF") + "</button>" +
      '<button type="button" class="wa sm" data-act="sf-share">📤 ' + L("إرسال واتساب (PDF)", "Send on WhatsApp (PDF)") + "</button>" +
      '<button type="button" class="pbtn" data-act="sf-pdf">💾 ' + L("تنزيل PDF", "Download PDF") + "</button></div>" +
      '<div class="card noprint"><div class="fh"><b>👁 ' + L("معاينة النموذج كما سيُطبع", "Preview of the printed form") + '</b></div><div class="sfprev"><div class="sfpage" id="sfprev">' + sfHtml(who, ym) + "</div></div></div>";
  }
  // النموذج الرسمي بنفس شكل الملف (بالعربي دائمًا) للطباعة والـ PDF
  function sfHtml(u, ym) {
    var rows = sfIn(u, ym), trs = "";
    for (var k = 0; k < SF_MAX; k++) {
      var r = rows[k];
      trs += '<tr><td class="n">' + (k + 1) + "</td><td>" + (r ? esc(siteDisp(r.site)) : "") + "</td><td>" + (r ? WD[parseDate(r.d).getDay()][0] : "") + "</td><td>" + (r ? dmy(r.d) : "") + "</td><td>" + (r ? esc(r.work) : "") + "</td></tr>";
    }
    return '<div class="sfp" dir="rtl">' +
      '<p class="h1">الإدارة العامة لخفر السواحل</p><p class="h1">الإدارة الفنيـــــة<br>&nbsp;</p>' +
      '<p class="ti">نموذج زيارة المواقع بناءً على قرار مجلس الخدمة المدنية رقم ( 7 ) لسنة 2001 .</p>' +
      '<table class="sfi"><colgroup><col style="width:27.6%"><col></colgroup>' +
      "<tr><td>الاســـــم</td><td>" + esc(u.full_name) + "</td></tr><tr><td>المسمى الوظيفي</td><td>" + esc(u.job_title) + "</td></tr>" +
      "<tr><td>الرقـــم المدنـــي</td><td>" + esc(u.civil_id) + "</td></tr><tr><td>القســـــم</td><td>الكهرباء والالكترونيات</td></tr></table>" +
      '<p class="sp">&nbsp;</p>' +
      '<p class="s1">الموظف المذكــور أعلاه قام بزيارة المواقع الميدانية لشهر ( ' + ym.slice(5) + " / " + ym.slice(0, 4) + " ) على النحو الموضح بالجدول التالي:</p>" +
      '<table class="sfr"><colgroup><col style="width:6.7%"><col style="width:35.9%"><col style="width:10%"><col style="width:15.8%"><col style="width:31.6%"></colgroup>' +
      '<tr class="hd"><td>م</td><td>الموقع</td><td>اليوم</td><td>التاريخ</td><td>نوع العمل</td></tr>' + trs + "</table>" +
      '<p class="sp">&nbsp;</p><p class="sg"><span>توقيع الموظف</span><span>توقيع رئيـــس القســــم</span></p></div>';
  }
  function loadPdfLib() {
    return window.html2pdf ? Promise.resolve() : new Promise(function (ok, bad) {
      var sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
      sc.onload = ok; sc.onerror = bad; document.head.appendChild(sc);
    });
  }
  function foCanvas(el) {
    var w = Math.ceil(el.offsetWidth), h = Math.ceil(el.offsetHeight), css = [];
    [].forEach.call(document.styleSheets, function (ss) { try { [].forEach.call(ss.cssRules, function (r) { if (r.selectorText && /\.sfp/.test(r.selectorText)) css.push(r.cssText); }); } catch (e) {} });
    var xml = new XMLSerializer().serializeToString(el.cloneNode(true));
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><foreignObject x="0" y="0" width="100%" height="100%">' +
      '<div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style="width:' + w + 'px;background:#fff"><style>' + css.join("\n").replace(/</g, "\\3c ") + "</style>" + xml + "</div></foreignObject></svg>";
    return new Promise(function (ok, bad) {
      var im = new Image();
      im.onload = function () {
        try {
          var s = 2, c = document.createElement("canvas"); c.width = w * s; c.height = h * s;
          var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.scale(s, s); x.drawImage(im, 0, 0);
          c.toDataURL("image/jpeg"); ok(c); // يرمي خطأ لو المتصفح قفل اللوحة (سفاري)
        } catch (e) { bad(e); }
      };
      im.onerror = bad; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }
  function makePdf(html, name) {
    return loadPdfLib().then(function () {
      var wrap = document.createElement("div"), el = document.createElement("div"); wrap.className = "pdfwrap"; el.className = "pdfbox"; el.innerHTML = html;
      wrap.appendChild(el); document.body.appendChild(wrap);
      var sx = window.scrollX, sy = window.scrollY; window.scrollTo(0, 0); // html2canvas يطلع صفحة بيضاء إذا كانت الصفحة منزّلة
      function done() { wrap.remove(); window.scrollTo(sx, sy); }
      var opt = { margin: [25.4, 20.6, 10, 20.6], filename: name, image: { type: "jpeg", quality: 0.95 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff", scrollX: 0, scrollY: 0 }, jsPDF: { unit: "mm", format: "letter", orientation: "portrait" } };
      // نرسم النموذج برسم المتصفح نفسه (الكلام العربي ومسافاته سليمة)، وإذا رفض المتصفح نرجع لـ html2canvas
      return foCanvas(el).then(function (c) { return window.html2pdf().set(opt).from(c, "canvas").outputPdf("blob"); })
        .catch(function () { return window.html2pdf().set(opt).from(el).outputPdf("blob"); })
        .then(function (b) { done(); return b; }, function (er) { done(); throw er; });
    });
  }
  function dlBlob(blob, name) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function sfAction(kind, btn) {
    var u = userById(sfCur.uid); if (!u) return;
    var ym = sfCur.ym, html = sfHtml(u, ym), name = "زيارة-المواقع-" + u.civil_id + "-" + ym + ".pdf";
    var n = sfIn(u, ym).length;
    var txt = "نموذج زيارة المواقع — " + u.full_name + " — شهر ( " + ym.slice(5) + " / " + ym.slice(0, 4) + " ) — " + daysTxt(n);
    if (kind === "print") return doPrint(html);
    var o = btn.innerHTML; btn.disabled = true; btn.innerHTML = "⏳ " + L("جاري تجهيز PDF…", "Preparing PDF…");
    makePdf(html, name).then(function (blob) {
      btn.disabled = false; btn.innerHTML = o;
      if (kind === "share") {
        var file = new File([blob], name, { type: "application/pdf" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: txt, text: txt }).catch(function () {});
        dlBlob(blob, name); // على الكمبيوتر: يُنزَّل الملف ويُفتح واتساب لإرفاقه
        window.open("https://wa.me/?text=" + encodeURIComponent(txt + "\n(مرفق ملف PDF)"), "_blank", "noopener");
        flash("ok", L("تم تنزيل ملف PDF — أرفقه في محادثة الواتساب التي فُتحت.", "PDF downloaded — attach it in the WhatsApp chat that opened.")); return render();
      }
      dlBlob(blob, name);
    }, function () {
      btn.disabled = false; btn.innerHTML = o;
      flash("err", L("تعذّر تجهيز PDF (تأكد من الاتصال بالإنترنت). يمكنك استخدام «طباعة / حفظ PDF».", "Could not prepare the PDF (check the internet connection). You can use “Print / save PDF”.")); render();
    });
  }
  /* مدير النظام: المواقع والدوريات وموقع كل دورية + بداية دورة الزامات */
  function viewSites() {
    var D = load();
    return '<p class="sub">' + L("هذه القوائم تظهر للموظفين في نموذج زيارة المواقع (يختار منها أو يكتب بنفسه). عند اختيار دورية يُكتب موقعها تلقائيًا.", "These lists appear in the site-visit form (pick or type). Choosing a patrol adds its location automatically.") + "</p>" +
      '<form class="card" data-f="anchor"><div class="fh"><b>📅 ' + L("بداية دورة الزامات", "Shift cycle start") + '</b></div><div class="row"><div class="fld"><label>' + L("أول يوم عمل للزام الأول", "First working day of shift 1") +
      '</label><input type="date" name="anchor" value="' + esc(D.rotaAnchor || "2026-01-04") + '"></div><div class="fld"><label>&nbsp;</label><button class="p">' + L("حفظ", "Save") + "</button></div></div>" +
      '<p class="sub">' + L("منه يُحسب تلقائيًا: يوم عمل – يومين راحة (الأول ثم الثاني ثم الثالث)، ويومين عمل – أربعة أيام راحة (كل زام بعد الآخر بيومين).", "From it: 1 on – 2 off (shift 1, then 2, then 3), and 2 on – 4 off (each shift two days after the previous).") + "</p></form>" +
      '<div class="sgrid"><section class="spanel"><h3>' + ic("list") + L("المواقع الثابتة", "Fixed sites") + '</h3><table class="ltab">' + (D.sites || []).map(function (x, i) {
        return "<tr><td>" + esc(x) + '</td><td><button type="button" class="pbtn sm del" data-act="site-del" data-i="' + i + '">✕</button></td></tr>';
      }).join("") + '</table><form class="flt" data-f="site-add"><input name="name" placeholder="' + L("موقع جديد", "New site") + '" required><button>' + L("إضافة", "Add") + "</button></form></section>" +
      '<section class="spanel"><h3>' + ic("file") + L("الدوريات وموقع كل دورية", "Patrols and their location") + '</h3><table class="ltab">' + (D.patrols || []).map(function (p, i) {
        return "<tr><td><b>" + esc(p.name) + '</b></td><td><select data-patrol="' + i + '"><option value="">' + L("— بدون موقع —", "— no location —") + "</option>" + (D.sites || []).map(function (x) {
          return '<option value="' + esc(x) + '"' + (x === p.site ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + '</select></td><td><button type="button" class="pbtn sm del" data-act="patrol-del" data-i="' + i + '">✕</button></td></tr>';
      }).join("") + '</table><form class="flt" data-f="patrol-add"><input name="name" placeholder="' + L("دورية جديدة (مثل: دوبة 70)", "New patrol (e.g. Doba 70)") + '" required><button>' + L("إضافة", "Add") + "</button></form></section></div>";
  }

  function viewUsers(q) {
    var D = load(), eu = q.edit ? userById(+q.edit) : null;
    var rows = D.users.map(function (u) {
      return "<tr" + (eu && eu.id === u.id ? ' class="sel"' : "") + '><td><div class="uwho">' + avaHtml(u) + "<b>" + esc(u.username) + "</b></div></td><td>" + (u.rank ? "<small>" + esc(u.rank) + "</small><br>" : "") + esc(u.full_name) +
        (u.mil_no ? '<br><small dir="ltr">' + L("عسكري: ", "Mil. no.: ") + esc(u.mil_no) + "</small>" : "") + "</td><td>" + esc(u.job_title) +
        (u.pro ? ' <span class="chip">' + L("مهني", "Professional") + "</span>" : "") + "</td><td>" + T(ZAMS[u.zam || "m"]) + '</td><td dir="ltr">' + esc(u.phone) + '</td><td dir="ltr">' + esc(u.civil_id) + "</td><td>" + roleOf(u) +
        '</td><td><span class="pwv" id="pw' + u.id + '">••••••</span> <button type="button" class="pbtn sm" data-act="showpw" data-id="' + u.id + '">👁 ' + L("إظهار", "Show") + "</button>" +
        '</td><td><div class="stamps c">' + stamp(u.id, roleOf(u), null, "", true) + '</div></td><td><a class="pbtn" href="#/users?edit=' + u.id + '">✏️ ' + L("تعديل", "Edit") + "</a></td></tr>";
    }).join("");
    return (eu ? userEditForm(eu) : "") +
      "<h2>" + L("الموظفون والصلاحيات", "Staff & permissions") + '</h2><p class="sub">' + L("اضغط «تعديل» لتغيير أي بيانات تخص الموظف: الاسم، الرتبة، المسمى، الهاتف، الرقم المدني، الرقم العسكري، نظام العمل، الصورة، اسم المستخدم (عربي أو إنجليزي)، الصلاحية (ومنها أمر الزام)، المهنيين، وكلمة المرور.",
        "Click “Edit” to change anything about an employee: name, rank, title, phone, civil ID, military no., work system, photo, username (Arabic or English), role (including shift commander), professional status and password.") + "</p>" +
      '<div class="tw"><table class="ut"><thead><tr><th>' + L("المستخدم", "User") + "</th><th>" + L("الاسم", "Name") + "</th><th>" + L("المسمى", "Title") + "</th><th>" + L("نظام العمل", "Work system") + "</th><th>" + L("الهاتف", "Phone") + "</th><th>" + L("الرقم المدني", "Civil ID") + "</th><th>" +
      L("الصلاحية", "Role") + "</th><th>" + L("كلمة المرور", "Password") + "</th><th>" + L("الختم", "Stamp") + "</th><th></th></tr></thead><tbody>" + rows + "</tbody></table></div>";
  }
  function roleOpts() {
    return { e: roleName("e"), m: roleName("m"), h: roleName("h"), o: roleName("o"), a: roleName("a"), z1: zcmdName("1"), z2: zcmdName("2"), z3: zcmdName("3"),
      y1: L("مساعد ", "Assistant ") + zcmdName("1"), y2: L("مساعد ", "Assistant ") + zcmdName("2"), y3: L("مساعد ", "Assistant ") + zcmdName("3") };
  }
  function userEditForm(u) {
    var s = editState, e = s.errs, v = s.val && s.val.id === u.id ? s.val : Object.assign({}, u, { role: u.role === "z" ? (u.asst ? "y" : "z") + u.zam_cmd : u.role });
    editState = { errs: {}, val: null };
    return '<form class="box uedit" data-f="useredit" data-id="' + u.id + '"><div class="fh"><b>✏️ ' + L("تعديل بيانات: ", "Edit: ") + esc(u.full_name) + '</b><a href="#/users">✕ ' + L("إغلاق", "Close") + "</a></div>" +
      '<div class="uphoto">' + avaHtml(u) + field("photo", L("تغيير الصورة الشخصية", "Change profile photo"), { type: "file", accept: "image/*" }, e) + "</div>" +
      '<div class="row">' + field("full_name", L("الاسم الكامل", "Full name"), { required: "", dir: "auto" }, e, v.full_name) + field("rank", L("الرتبة (تظهر في الختم)", "Rank (shown on the stamp)"), { dir: "auto" }, e, v.rank) + "</div>" +
      '<div class="row">' + field("job_title", L("المسمى الوظيفي", "Job title"), { required: "", dir: "auto" }, e, v.job_title) + field("username", L("اسم المستخدم (عربي أو إنجليزي)", "Username (Arabic or English)"), { required: "", dir: "auto" }, e, v.username) + "</div>" +
      '<div class="row">' + field("phone", L("رقم الهاتف (8 أرقام)", "Phone (8 digits)"), { required: "", inputmode: "numeric", maxlength: "8", dir: "ltr" }, e, v.phone) +
      field("civil_id", L("الرقم المدني (12 رقمًا)", "Civil ID (12 digits)"), { required: "", inputmode: "numeric", maxlength: "12", dir: "ltr" }, e, v.civil_id) + "</div>" +
      '<div class="row">' + field("mil_no", L("الرقم العسكري", "Military number"), { inputmode: "numeric", maxlength: "12", dir: "ltr" }, e, v.mil_no) + select("zam", L("نظام العمل / الزام", "Work system / shift"), opts(ZAMS), e, v.zam || "m") + "</div>" +
      '<div class="row">' + select("pat", L("النوبة", "Shift pattern"), opts(PATS), e, patOf(v)) + "<div></div></div>" +
      '<div class="row">' + (u.role === "s" ? '<div class="fld"><label>' + L("الصلاحية", "Role") + "</label><input value=\"" + roleName("s") + '" readonly></div>' : select("role", L("الصلاحية (أمر الزام يمنحه مدير النظام فقط)", "Role (only the admin grants shift commander)"), roleOpts(), e, v.role)) +
      field("password", L("كلمة مرور جديدة (اتركها فارغة بدون تغيير)", "New password (leave blank to keep)"), { type: "password", autocomplete: "new-password" }, e) + "</div>" +
      '<label class="chk"><input type="checkbox" name="pro"' + (v.pro ? " checked" : "") + "> " + L("مهني — تابع لمسؤول المهنيين (طلباته يعتمدها مسؤول المهنيين)", "Professional — under the Professionals Officer (their requests are approved by the Professionals Officer)") + "</label>" +
      '<p><button class="p">' + L("حفظ البيانات", "Save details") + '</button> <a class="pbtn" href="#/users">' + L("إلغاء", "Cancel") + "</a></p></form>";
  }
  function doUserEdit(form) {
    var who = me(); if (!who || who.role !== "s") return render();
    var D = load(), u = userById(+form.dataset.id); if (!u) return render();
    var d = formData(form), e = {}, cid = enDigits(d.civil_id || ""), ph = enDigits(d.phone || ""), mil = enDigits(d.mil_no || ""), file = form.photo && form.photo.files[0];
    if (!d.full_name) e.full_name = req();
    if (!d.job_title) e.job_title = req();
    if (!/^[\p{L}\p{N}._@+-]{1,150}$/u.test(d.username || "")) e.username = L("اسم مستخدم غير صالح (حروف عربية أو إنجليزية وأرقام بدون مسافات)", "Invalid username (Arabic or English letters and digits, no spaces)");
    else if (D.users.some(function (x) { return x.id !== u.id && x.username.toLowerCase() === d.username.toLowerCase(); })) e.username = L("اسم المستخدم مستخدم من قبل", "Username already taken");
    if (!/^\d{8}$/.test(ph)) e.phone = L("رقم الهاتف يجب أن يكون 8 أرقام", "Phone number must be 8 digits");
    if (!/^\d{12}$/.test(cid)) e.civil_id = L("الرقم المدني يجب أن يكون 12 رقمًا", "Civil ID must be 12 digits");
    if (mil && !/^\d{3,12}$/.test(mil)) e.mil_no = L("الرقم العسكري أرقام فقط", "Military number must be digits");
    if (d.password && d.password.length < 6) e.password = L("كلمة المرور 6 أحرف على الأقل", "Password must be at least 6 characters");
    if (u.role !== "s" && !roleOpts()[d.role]) e.role = L("اختر الصلاحية", "Choose a role");
    if (file && !/^image\//.test(file.type)) e.photo = L("يجب أن يكون الملف صورة", "The file must be an image");
    if (Object.keys(e).length) { editState = { errs: e, val: Object.assign({ id: u.id, pro: !!d.pro }, d) }; flash("err", L("راجع الحقول المظللة", "Please check the highlighted fields")); return render(); }
    (file ? shrink(file, 320) : Promise.resolve(null)).then(function (img) {
      u.full_name = d.full_name.replace(/\s+/g, " "); u.rank = d.rank || ""; u.job_title = d.job_title; u.username = d.username; u.phone = ph; u.civil_id = cid; u.pro = !!d.pro;
      u.mil_no = mil; u.zam = ZAMS[d.zam] ? d.zam : "m"; u.pat = d.zam === "m" ? "m" : (PATS[d.pat] && d.pat !== "m" ? d.pat : "1-2"); if (img) u.photo = img;
      if (u.role !== "s") {
        if (/^[zy][123]$/.test(d.role)) { u.role = "z"; u.zam_cmd = d.role.charAt(1); u.asst = d.role.charAt(0) === "y"; u.job_title = (u.asst ? "مساعد " : "") + "أمر " + ZAMS[u.zam_cmd][0]; } // المسمى يعطيه مدير النظام فقط
        else { u.role = d.role; u.zam_cmd = ""; u.asst = false; }
      }
      if (d.password) u.password = d.password;
      log("user_edit", null, u.username); save();
      flash("ok", L("تم حفظ بيانات ", "Saved details of ") + u.full_name);
      go("users");
    }, function () { flash("err", L("تعذّرت قراءة الصورة", "Could not read the image")); render(); });
  }

  function viewAudit(q) {
    var s = (q.q || "").trim();
    var aud = load().audit.filter(function (a) {
      if (!s) return true;
      var r = a.rid ? reqById(a.rid) : null;
      return (r && ((r.ref || "").indexOf(s) >= 0 || uname(r.user_id).indexOf(s) >= 0)) || uname(a.who).indexOf(s) >= 0 || actText(a).indexOf(s) >= 0;
    }).slice(0, 150);
    return '<h2 id="audit">' + L("سجل العمليات", "Audit log") + '</h2><p class="sub">' + L("لكل طلب رقم صادر؛ اضغط على رقم الصادر لفتح الكتاب وسجله.", "Every request has an outgoing number — click it to open the document and its history.") + "</p>" +
      '<form class="flt" data-f="filter" data-path="audit"><input name="q" value="' + esc(s) + '" placeholder="' + L("ابحث برقم الصادر أو الاسم أو العملية", "Search by outgoing no., name or action") + '"><button>' + L("بحث", "Search") + "</button></form>" +
      auditTable(aud, true);
  }

  /* ---------- الأحداث ---------- */
  var app = document.getElementById("app");
  app.addEventListener("submit", function (ev) {
    var f = ev.target, kind = f.dataset.f; if (!kind) return;
    ev.preventDefault();
    if (kind === "login") doLogin(formData(f));
    else if (kind === "register") doRegister(f);
    else if (kind === "cmd") doCmd(f, ev.submitter);
    else if (kind === "pwd") doPwd(f);
    else if (kind === "anchor" && me().role === "s") { var av = formData(f).anchor; if (/^\d{4}-\d{2}-\d{2}$/.test(av)) { load().rotaAnchor = av; save(); flash("ok", L("تم حفظ بداية الدورة", "Cycle start saved")); } render(); }
    else if (kind === "site-add" && me().role === "s") { var sn = formData(f).name; if (sn && load().sites.indexOf(sn) < 0) { load().sites.push(sn); save(); } render(); }
    else if (kind === "patrol-add" && me().role === "s") { var pn = formData(f).name; if (pn && !load().patrols.some(function (x) { return x.name === pn; })) { load().patrols.push({ name: pn, site: "" }); save(); } render(); }
    else if (kind === "req") doReq(f);
    else if (kind === "pro") doPro(f, ev.submitter);
    else if (kind === "decide") doDecide(f, ev.submitter);
    else if (kind === "duty") doDuty(f);
    else if (kind === "useredit") doUserEdit(f);
    else if (kind === "qact") { if (ev.submitter && ev.submitter.value === "done") doDone(f); else doFollowup(f); }
    else if (kind === "filter") {
      var d = formData(f), qs = Object.keys(d).filter(function (k) { return d[k]; }).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(d[k]); }).join("&");
      go(f.dataset.path + (qs ? "?" + qs : ""));
    }
  });
  app.addEventListener("input", function (ev) {
    if (ev.target.id === "f_username" && ev.target.form && ev.target.form.dataset.f === "login") { var wp = document.getElementById("who-prev"); if (wp) wp.innerHTML = whoPrev(ev.target.value); }
    if (ev.target.id === "f_time_from") syncPermTime(); if (ev.target.id === "f_date_from") syncLate(); if (ev.target.id === "f_date_to") syncExt(); });
  app.addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.id === "f_kind") toggleKind();
    if (t.id === "f_pat" && t.form && t.form.dataset.f === "register") { var zf = document.querySelector('[data-fld="zam"]'); if (zf) zf.hidden = t.value === "m"; }
    if (t.dataset.sfr) { var su = userById(sfCur.uid); if (su) { var SF = sfGet(su, sfCur.ym), rw = SF.rows[t.dataset.d] || (SF.rows[t.dataset.d] = {}); rw[t.dataset.sfr] = t.value.trim(); save(); if (t.dataset.sfr === "site") render(); else { var pv = document.getElementById("sfprev"); if (pv) pv.innerHTML = sfHtml(su, sfCur.ym); } } return; }
    if (t.dataset.patrol != null && (me() || {}).role === "s") { load().patrols[+t.dataset.patrol].site = t.value; save(); flash("ok", L("تم حفظ موقع الدورية", "Patrol location saved")); render(); return; }
    if (t.dataset.nav) { nav(t.value); return; }
    if (t.id === "f_time_from") syncPermTime();
    if (t.id === "f_date_from") syncLate();
    if (t.id === "f_ext_of" || t.id === "f_date_to") syncExt();
    if (t.name === "mode" && t.form && t.form.classList.contains("dform")) t.form.dataset.mode = t.value;
    if (t.dataset.role) { var u = userById(+t.dataset.role); if (u && u.role !== "s") { u.role = t.value; save(); flash("ok", L("تم تحديث صلاحية ", "Role updated: ") + u.full_name); render(); } }
    if (t.dataset.uf) {
      var u2 = userById(+t.dataset.uid), v = t.value.trim();
      if (u2 && (v || t.dataset.uf === "rank")) { u2[t.dataset.uf] = v; save(); flash("ok", L("تم حفظ بيانات ", "Saved: ") + u2.username); render(); }
    }
  });
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-act],[data-close]"); if (!b) return;
    if (b.hasAttribute("data-close")) return closeModal();
    var act = b.dataset.act, u0 = me();
    ev.preventDefault();
    if (act === "menu") { document.body.classList.toggle("menu-open"); return; }
    if (act === "logout") { setUid(null); go("login"); }
    else if (act === "lang") {
      LANG = LANG === "en" ? "ar" : "en";
      try { localStorage.setItem(LKEY, LANG); } catch (e) {}
      applyLang(); closeModal(); render();
    }
    else if (act === "reset") {
      if (confirm(L("سيتم حذف كل البيانات التجريبية في هذا المتصفح وإرجاعها إلى البداية. هل أنت متأكد؟", "All demo data in this browser will be deleted and restored to the start. Are you sure?"))) {
        try { localStorage.removeItem(KEY); } catch (e) {}
        db = null; setUid(null); load(); flash("ok", L("تمت إعادة ضبط البيانات التجريبية", "Demo data reset")); go("login");
      }
    }
    else if (act === "quick") { var u = load().users.filter(function (x) { return x.username === b.dataset.u; })[0]; if (u) { setUid(u.id); go(HOME[u.role]); } }
    else if (act === "print") window.print();
    else if (act === "print-req") { var pr = reqById(+b.dataset.id); if (pr && u0 && canSee(u0, pr)) { closeModal(); printReq(pr); } }
    else if (act === "print-list") printList();
    else if (act === "open-req") { var orq = reqById(+b.dataset.id); if (orq && u0 && canSee(u0, orq)) openReq(orq); }
    else if (act === "showpw" && u0 && u0.role === "s") {
      var pu = userById(+b.dataset.id), sp = document.getElementById("pw" + b.dataset.id);
      if (pu && sp) { sp.textContent = pu.password; sp.classList.add("on"); b.remove(); log("pwd_view", null, pu.username); save(); }
    }
    else if (act === "sf-apply") {
      var au = userById(sfCur.uid); if (!au) return;
      var AF = sfGet(au, sfCur.ym); AF.work = document.getElementById("sf_work").value.trim(); AF.site = document.getElementById("sf_site").value.trim();
      Object.keys(AF.rows).forEach(function (k) { delete AF.rows[k].site; delete AF.rows[k].work; });
      save(); flash("ok", L("تم تطبيق نوع العمل والموقع على كل الأيام", "Applied to all days")); render();
    }
    else if (act === "sf-off") { var ou = userById(sfCur.uid); if (!ou) return; var OF = sfGet(ou, sfCur.ym), orw = OF.rows[b.dataset.d] || (OF.rows[b.dataset.d] = {}); orw.off = !orw.off; save(); render(); }
    else if (act === "sf-print") sfAction("print", b);
    else if (act === "sf-share") sfAction("share", b);
    else if (act === "sf-pdf") sfAction("pdf", b);
    else if (act === "site-del" && u0 && u0.role === "s") { load().sites.splice(+b.dataset.i, 1); save(); render(); }
    else if (act === "patrol-del" && u0 && u0.role === "s") { load().patrols.splice(+b.dataset.i, 1); save(); render(); }
    else if (act === "mday") { document.getElementById("meet-pick").innerHTML = meetPicker(b.dataset.d, ""); }
    else if (act === "mslot") { var mdv = document.getElementById("f_date_from").value; document.getElementById("meet-pick").innerHTML = meetPicker(mdv, b.dataset.t); }
    else if (act === "mblock" && u0 && "hs".indexOf(u0.role) >= 0) {
      var MB = load().meetBlocks, md = b.dataset.d;
      if (MB[md]) { delete MB[md]; log("munblock", null, md); flash("ok", L("تم فتح يوم ", "Reopened ") + md + L(" للحجز", " for booking")); }
      else { MB[md] = { by: u0.id, at: new Date().toISOString() }; log("mblock", null, md); flash("ok", L("تم إغلاق يوم ", "Closed ") + md + L(" — لا يستطيع أحد الحجز فيه", " — nobody can book it")); }
      save(); render();
    }
    else if (act === "shift-copy") copyText(lastShift.text, b);
    else if (act === "shift-wa") window.open("https://wa.me/?text=" + encodeURIComponent(lastShift.text), "_blank", "noopener");
    else if (act === "shift-save") {
      var blob = new Blob(["\ufeff" + lastShift.text], { type: "text/plain;charset=utf-8" }), a2 = document.createElement("a");
      a2.href = URL.createObjectURL(blob); a2.download = lastShift.name; document.body.appendChild(a2); a2.click();
      setTimeout(function () { URL.revokeObjectURL(a2.href); a2.remove(); }, 500);
    }
    else if (act === "duty-del" && u0 && u0.role === "s") {
      var D0 = load(), de = D0.roster.filter(function (x) { return x.id === +b.dataset.id; })[0];
      if (de && confirm(L("حذف " + dutyName(de) + " من زام الإداري؟", "Remove " + dutyName(de) + " from the duty roster?"))) {
        D0.roster = D0.roster.filter(function (x) { return x !== de; });
        log("duty_del", null, dutyName(de)); save(); flash("ok", L("تم الحذف من زام الإداري: ", "Removed from the roster: ") + dutyName(de)); render();
      }
    }
    else if (act === "stat-ok" && u0 && ("ams".indexOf(u0.role) >= 0 || (u0.role === "h" && b.dataset.key.indexOf("shift|") === 0))) {
      var sk = b.dataset.key.split("|"), se = +sk[1] ? userById(+sk[1]) : null;
      statTemp = { key: b.dataset.key, by: u0.id, at: new Date().toISOString() };
      log("stat", null, (sk[0] === "leaves" ? L("إحصائية الإجازات", "Leave statistics") + " " + sk[2] : sk[0] === "shift" ? L("تقرير الزام", "Shift report") + " " + (sk[2] || "").replace("T", " ") + L(" إلى ", " to ") + (sk[3] || "").replace("T", " ") : T(PER[sk[0]] || ["", ""])) + " — " + (se ? se.full_name : L("جميع الموظفين", "All employees"))); save();
      render();
      setTimeout(function () { window.print(); }, 350); // الختم يظهر بالطباعة، وبعدها يرجع التقرير طبيعي
    }
    else if (act === "remind") {
      var rq = reqById(+b.dataset.id), sel = document.getElementById("rm" + b.dataset.id), adm = sel && load().roster.filter(function (x) { return x.id === +sel.value; })[0];
      if (!rq || !adm || !dutyPhone(adm) || !u0 || rq.user_id !== u0.id) return;
      log("remind", rq.id, dutyName(adm)); save();
      window.open(remindLink(rq, adm), "_blank", "noopener");
    }
    else if (act === "reveal") {
      var r = reqById(+b.dataset.id); if (!r || r.done_at) return;
      log("reveal", r.id); save();
      document.getElementById("s" + r.id).textContent = r.secret; b.remove();
    }
    else if (act === "med") {
      var q = reqById(+b.dataset.id); if (!q || !q.med || !u0) return;
      if ((u0.role === "e" || u0.role === "m") && q.user_id !== u0.id) return;
      document.getElementById("modal-body").innerHTML = "<p><b>" + L("صورة الطبية — ", "Medical photo — ") + esc(uname(q.user_id)) + "</b></p>";
      var img = new Image(); img.src = q.med; img.alt = "";
      document.getElementById("modal-body").appendChild(img);
      document.getElementById("modal").hidden = false;
    }
  });
  function closeModal() { document.getElementById("modal").hidden = true; document.getElementById("modal-body").innerHTML = ""; }
  document.getElementById("modal").addEventListener("click", function (ev) { if (ev.target.id === "modal") closeModal(); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeModal(); });
  window.addEventListener("hashchange", render);

  applyLang();
  load();
  render();
})();
