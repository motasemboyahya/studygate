// =====================================
// إعدادات المسؤول - غير هذه البيانات
// =====================================
var ADMIN_CONFIG = {
  email: "admin@studygate.com",
  password: "admin123",
  name: "مدير النظام",
};

// =====================================
// إعدادات Supabase
// =====================================
var SUPABASE_URL = "https://gmumaxiblvjnewblxrhz.supabase.co";
var SUPABASE_ANON_KEY = "sb_publishable_NktUIusSzKH-o_-v9XWHLQ_H-iHbbKy";
var supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =====================================
// نظام تسجيل الدخول
// =====================================
var loginScreen = document.getElementById("loginScreen");
var dashboardLayout = document.getElementById("dashboardLayout");
var loginEmail = document.getElementById("loginEmail");
var loginPassword = document.getElementById("loginPassword");
var loginBtn = document.getElementById("loginBtn");
var loginError = document.getElementById("loginError");
var logoutBtn = document.getElementById("logoutBtn");
var adminInitial = document.getElementById("adminInitial");
var adminName = document.getElementById("adminName");
var settingsEmail = document.getElementById("settingsEmail");

// التحقق من وجود جلسة سابقة
function checkSession() {
  var session = localStorage.getItem("studygate_admin_session");
  if (session) {
    try {
      var data = JSON.parse(session);
      var now = Date.now();
      var twentyFourHours = 24 * 60 * 60 * 1000;

      if (now - data.timestamp < twentyFourHours) {
        showDashboard(data.email);
        return true;
      } else {
        localStorage.removeItem("studygate_admin_session");
      }
    } catch (e) {
      localStorage.removeItem("studygate_admin_session");
    }
  }
  return false;
}

// عرض لوحة التحكم
function showDashboard(email) {
  loginScreen.style.display = "none";
  dashboardLayout.style.display = "flex";

  var initial = ADMIN_CONFIG.name.charAt(0).toUpperCase();
  adminInitial.textContent = initial;
  adminName.textContent = ADMIN_CONFIG.name;

  if (settingsEmail) {
    settingsEmail.textContent = email || ADMIN_CONFIG.email;
  }

  fetchAllData();
}

// عرض شاشة تسجيل الدخول
function showLogin() {
  loginScreen.style.display = "flex";
  dashboardLayout.style.display = "none";
  loginEmail.value = "";
  loginPassword.value = "";
  loginError.textContent = "";
}

// تسجيل الدخول
loginBtn.addEventListener("click", function () {
  var email = loginEmail.value.trim();
  var password = loginPassword.value;

  loginError.textContent = "";

  if (!email || !password) {
    loginError.textContent = "يرجى إدخال الإيميل وكلمة المرور.";
    return;
  }

  if (email !== ADMIN_CONFIG.email || password !== ADMIN_CONFIG.password) {
    loginError.textContent = "الإيميل أو كلمة المرور غير صحيحة.";
    return;
  }

  // حفظ الجلسة
  var session = {
    email: email,
    timestamp: Date.now(),
  };
  localStorage.setItem("studygate_admin_session", JSON.stringify(session));

  showDashboard(email);
});

// زر Enter لتسجيل الدخول
loginPassword.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    loginBtn.click();
  }
});

// تسجيل الخروج
logoutBtn.addEventListener("click", function () {
  if (confirm("هل أنت متأكد من تسجيل الخروج؟")) {
    localStorage.removeItem("studygate_admin_session");
    showLogin();
  }
});

// =====================================
// البيانات العامة
// =====================================
var allData = [];
var filteredData = [];

// =====================================
// عناصر الصفحة
// =====================================
var tableBody = document.getElementById("tableBody");
var searchInput = document.getElementById("searchInput");
var statusFilter = document.getElementById("statusFilter");
var serviceFilter = document.getElementById("serviceFilter");
var refreshBtn = document.getElementById("refreshBtn");
var exportBtn = document.getElementById("exportBtn");
var totalCount = document.getElementById("totalCount");
var newCount = document.getElementById("newCount");
var progressCount = document.getElementById("progressCount");
var doneCount = document.getElementById("doneCount");
var navBadge = document.getElementById("navBadge");
var detailModal = document.getElementById("detailModal");
var modalBody = document.getElementById("modalBody");
var closeModal = document.getElementById("closeModal");
var serviceSummary = document.getElementById("serviceSummary");
var recentOrders = document.getElementById("recentOrders");
var statsContent = document.getElementById("statsContent");

// =====================================
// التنقل بين التبويبات
// =====================================
document.querySelectorAll(".nav-link").forEach(function (link) {
  link.addEventListener("click", function (e) {
    e.preventDefault();
    document.querySelectorAll(".nav-link").forEach(function (l) {
      l.classList.remove("active");
    });
    this.classList.add("active");

    var tab = this.dataset.tab;
    document.querySelectorAll(".tab-content").forEach(function (t) {
      t.classList.remove("active");
    });
    document.getElementById("tab-" + tab).classList.add("active");

    if (tab === "dashboard") updateDashboard();
    if (tab === "stats") updateStatsTab();
  });
});

// =====================================
// جلب جميع البيانات
// =====================================
async function fetchAllData() {
  if (tableBody) {
    tableBody.innerHTML =
      '<tr><td colspan="10" style="text-align:center;padding:40px;">جاري تحميل البيانات...</td></tr>';
  }

  var result = await supabase
    .from("applications")
    .select("*")
    .order("id", { ascending: false });

  if (result.error) {
    console.error("خطأ:", result.error.message);
    if (tableBody) {
      tableBody.innerHTML =
        '<tr><td colspan="10" style="text-align:center;padding:40px;color:red;">خطأ: ' +
        result.error.message +
        "</td></tr>";
    }
    return;
  }

  allData = result.data || [];
  console.log("تم جلب " + allData.length + " طلب");

  applyFilters();
  updateStats();
  updateDashboard();
}

// =====================================
// تحديث الإحصائيات
// =====================================
function updateStats() {
  var total = allData.length;
  var newApps = allData.filter(function (d) {
    return d.status === "جديد";
  }).length;
  var progressApps = allData.filter(function (d) {
    return d.status === "قيد المعالجة";
  }).length;
  var doneApps = allData.filter(function (d) {
    return d.status === "مكتمل";
  }).length;

  if (totalCount) totalCount.textContent = total;
  if (newCount) newCount.textContent = newApps;
  if (progressCount) progressCount.textContent = progressApps;
  if (doneCount) doneCount.textContent = doneApps;
  if (navBadge) navBadge.textContent = newApps;
}

// =====================================
// تحديث لوحة المعلومات
// =====================================
function updateDashboard() {
  if (!allData.length) return;

  var services = {};
  allData.forEach(function (d) {
    var s = d.service || "غير محدد";
    services[s] = (services[s] || 0) + 1;
  });

  var colors = ["#3b82f6", "#8b5cf6", "#059669"];
  var i = 0;
  var serviceHtml = "";
  for (var key in services) {
    var pct = Math.round((services[key] / allData.length) * 100) || 0;
    serviceHtml += '<div class="service-bar">';
    serviceHtml += '<span class="bar-label">' + key + "</span>";
    serviceHtml +=
      '<div class="bar-track"><div class="bar-fill" style="width:' +
      pct +
      "%;background:" +
      (colors[i] || "#64748b") +
      ';"></div></div>';
    serviceHtml += '<span class="bar-num">' + services[key] + "</span>";
    serviceHtml += "</div>";
    i++;
  }
  if (serviceSummary)
    serviceSummary.innerHTML =
      serviceHtml || '<p style="color:#94a3b8;">لا توجد بيانات</p>';

  var recent = allData.slice(0, 5);
  var recentHtml = "";
  recent.forEach(function (d) {
    var date = d.created_at
      ? new Date(d.created_at).toLocaleDateString("ar-SY")
      : "-";
    recentHtml +=
      '<div style="padding:8px 0;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;">';
    recentHtml +=
      '<span style="font-weight:600;">' + (d.full_name || "-") + "</span>";
    recentHtml +=
      '<span style="color:#94a3b8;font-size:0.8rem;">' + date + "</span>";
    recentHtml += "</div>";
  });
  if (recentOrders)
    recentOrders.innerHTML =
      recentHtml || '<p style="color:#94a3b8;">لا توجد طلبات</p>';
}

// =====================================
// تحديث تبويب التقارير
// =====================================
function updateStatsTab() {
  if (!allData.length || !statsContent) return;

  var services = {};
  allData.forEach(function (d) {
    var s = d.service || "غير محدد";
    services[s] = (services[s] || 0) + 1;
  });

  var colors = ["#3b82f6", "#8b5cf6", "#059669"];
  var i = 0;
  var html = '<h4 style="margin-bottom:16px;">توزيع الخدمات</h4>';
  for (var key in services) {
    var pct = Math.round((services[key] / allData.length) * 100) || 0;
    html += '<div class="service-bar">';
    html += '<span class="bar-label">' + key + "</span>";
    html +=
      '<div class="bar-track"><div class="bar-fill" style="width:' +
      pct +
      "%;background:" +
      (colors[i] || "#64748b") +
      ';"></div></div>';
    html += '<span class="bar-num">' + services[key] + " (" + pct + "%)</span>";
    html += "</div>";
    i++;
  }
  html += '<hr style="margin:20px 0;border-color:#e2e8f0;">';
  html += "<p><strong>إجمالي الطلبات:</strong> " + allData.length + "</p>";
  html +=
    "<p><strong>آخر تحديث:</strong> " +
    new Date().toLocaleString("ar-SY") +
    "</p>";
  statsContent.innerHTML = html;
}

// =====================================
// تطبيق الفلاتر
// =====================================
function applyFilters() {
  if (!searchInput) return;

  var search = (searchInput.value || "").toLowerCase().trim();
  var statusVal = statusFilter ? statusFilter.value : "";
  var serviceVal = serviceFilter ? serviceFilter.value : "";

  filteredData = allData.filter(function (item) {
    var name = (item.full_name || "").toLowerCase();
    var email = (item.email || "").toLowerCase();
    var phone = item.phone || "";
    var matchSearch =
      !search ||
      name.indexOf(search) !== -1 ||
      email.indexOf(search) !== -1 ||
      phone.indexOf(search) !== -1;
    var matchStatus = !statusVal || item.status === statusVal;
    var matchService = !serviceVal || item.service === serviceVal;
    return matchSearch && matchStatus && matchService;
  });

  renderTable();
}

// =====================================
// عرض الجدول
// =====================================
function renderTable() {
  if (!tableBody) return;

  if (!filteredData.length) {
    tableBody.innerHTML =
      '<tr><td colspan="10" style="text-align:center;padding:40px;color:#94a3b8;">لا توجد طلبات مطابقة</td></tr>';
    return;
  }

  var html = "";
  for (var i = 0; i < filteredData.length; i++) {
    var d = filteredData[i];
    var status = d.status || "جديد";
    var badge = "badge-new";
    if (status === "قيد المعالجة") badge = "badge-progress";
    if (status === "مكتمل") badge = "badge-done";

    var date = "-";
    if (d.created_at) {
      try {
        date = new Date(d.created_at).toLocaleDateString("ar-SY");
      } catch (e) {}
    }

    html += "<tr>";
    html += "<td>" + (d.id || "") + "</td>";
    html += "<td>" + (d.full_name || "-") + "</td>";
    html += "<td>" + (d.email || "-") + "</td>";
    html += "<td>" + (d.phone || "-") + "</td>";
    html += "<td>" + (d.governorate || "-") + "</td>";
    html += "<td>" + (d.service || "-") + "</td>";
    html += "<td>" + (d.price || "-") + "</td>";
    html += '<td><span class="badge ' + badge + '">' + status + "</span></td>";
    html += "<td>" + date + "</td>";
    html += "<td>";
    html +=
      '<button class="btn-sm" onclick="viewDetail(' + d.id + ')">عرض</button>';
    html +=
      '<button class="btn-sm" onclick="changeStatus(' +
      d.id +
      ", '" +
      status +
      "')\">تغيير</button>";
    html +=
      '<button class="btn-sm danger" onclick="deleteOrder(' +
      d.id +
      ')">حذف</button>';
    html += "</td>";
    html += "</tr>";
  }

  tableBody.innerHTML = html;
}

// =====================================
// عرض التفاصيل
// =====================================
function viewDetail(id) {
  var d = allData.find(function (x) {
    return x.id === id;
  });
  if (!d) return;

  var date = d.created_at
    ? new Date(d.created_at).toLocaleString("ar-SY")
    : "-";

  var html = "";
  html +=
    '<div class="info-row"><span class="info-label">رقم الطلب</span><span class="info-value">#' +
    d.id +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">الاسم</span><span class="info-value">' +
    (d.full_name || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">الإيميل</span><span class="info-value">' +
    (d.email || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">الهاتف</span><span class="info-value">' +
    (d.phone || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">المحافظة</span><span class="info-value">' +
    (d.governorate || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">العمر</span><span class="info-value">' +
    (d.age || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">الشهادة</span><span class="info-value">' +
    (d.has_bac || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">الإنجليزية</span><span class="info-value">' +
    (d.english_lvl || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">الخدمة</span><span class="info-value">' +
    (d.service || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">السعر</span><span class="info-value">' +
    (d.price || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">الحالة</span><span class="info-value">' +
    (d.status || "-") +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">التاريخ</span><span class="info-value">' +
    date +
    "</span></div>";
  html +=
    '<div class="info-row"><span class="info-label">ملاحظات</span><span class="info-value">' +
    (d.notes || "-") +
    "</span></div>";

  modalBody.innerHTML = html;
  detailModal.classList.add("active");
}

// =====================================
// تغيير الحالة
// =====================================
async function changeStatus(id, currentStatus) {
  var newStatus;
  if (currentStatus === "جديد") newStatus = "قيد المعالجة";
  else if (currentStatus === "قيد المعالجة") newStatus = "مكتمل";
  else newStatus = "جديد";

  if (!confirm('تغيير إلى "' + newStatus + '"؟')) return;

  var result = await supabase
    .from("applications")
    .update({ status: newStatus })
    .eq("id", id);
  if (result.error) {
    alert("فشل: " + result.error.message);
    return;
  }

  alert("تم التحديث");
  fetchAllData();
}

// =====================================
// حذف طلب
// =====================================
async function deleteOrder(id) {
  if (!confirm("هل أنت متأكد من حذف الطلب #" + id + "؟")) return;

  var result = await supabase.from("applications").delete().eq("id", id);
  if (result.error) {
    alert("فشل: " + result.error.message);
    return;
  }

  alert("تم الحذف");
  fetchAllData();
}

// =====================================
// تصدير CSV
// =====================================
function exportCSV() {
  var csv =
    "\uFEFFرقم,الاسم,الإيميل,الهاتف,المحافظة,الخدمة,السعر,الحالة,التاريخ\n";

  filteredData.forEach(function (d) {
    var date = d.created_at
      ? new Date(d.created_at).toLocaleDateString("ar-SY")
      : "";
    csv +=
      [
        d.id,
        d.full_name,
        d.email,
        d.phone,
        d.governorate,
        d.service,
        d.price,
        d.status,
        date,
      ]
        .map(function (c) {
          return '"' + (c || "") + '"';
        })
        .join(",") + "\n";
  });

  var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = "studygate_orders.csv";
  a.click();
}

// =====================================
// الأحداث
// =====================================
if (refreshBtn) refreshBtn.addEventListener("click", fetchAllData);
if (exportBtn) exportBtn.addEventListener("click", exportCSV);
if (searchInput) searchInput.addEventListener("input", applyFilters);
if (statusFilter) statusFilter.addEventListener("change", applyFilters);
if (serviceFilter) serviceFilter.addEventListener("change", applyFilters);

if (closeModal) {
  closeModal.addEventListener("click", function () {
    detailModal.classList.remove("active");
  });
}
if (detailModal) {
  detailModal.addEventListener("click", function (e) {
    if (e.target === detailModal) detailModal.classList.remove("active");
  });
}

// =====================================
// تحديث فوري
// =====================================
supabase
  .channel("live")
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "applications" },
    function () {
      console.log("تحديث فوري");
      fetchAllData();
    },
  )
  .subscribe();

// =====================================
// بدء التشغيل
// =====================================
if (!checkSession()) {
  showLogin();
}

console.log("لوحة تحكم StudyGate - نظام تسجيل الدخول مفعل");
