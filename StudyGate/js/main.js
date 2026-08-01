const SUPABASE_URL = "https://gmumaxiblvjnewblxrhz.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_NktUIusSzKH-o_-v9XWHLQ_H-iHbbKy";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
);

const serviceOptions = document.querySelectorAll(".service-option");
const hiddenService = document.getElementById("hiddenService");
const hiddenPrice = document.getElementById("hiddenPrice");

serviceOptions.forEach((opt) => {
  opt.addEventListener("click", function () {
    serviceOptions.forEach((o) => o.classList.remove("selected"));
    this.classList.add("selected");
    hiddenService.value = this.dataset.service;
    hiddenPrice.value = this.dataset.price;
    updateProgress();
  });
});

const applicationForm = document.getElementById("professionalForm");
const successMessage = document.getElementById("formSuccess");
const successText = document.getElementById("successText");
const submitButton = document.getElementById("submitBtn");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const phone = document.getElementById("phone");
const governorate = document.getElementById("governorate");
const age = document.getElementById("age");
const hasBac = document.getElementById("hasBac");
const englishLvl = document.getElementById("englishLvl");
const notes = document.getElementById("notes");

const allFields = [fullName, email, phone, governorate, hasBac, englishLvl];

function showFieldError(field, errorElement, message) {
  field.classList.add("invalid");
  field.classList.remove("valid");
  errorElement.textContent = message;
}

function clearFieldError(field, errorElement) {
  field.classList.remove("invalid");
  field.classList.add("valid");
  errorElement.textContent = "";
}

function validateName() {
  const value = fullName.value.trim();
  const errorEl = document.getElementById("nameError");

  if (!value) {
    showFieldError(fullName, errorEl, "الاسم مطلوب");
    return false;
  }
  if (value.length < 6) {
    showFieldError(fullName, errorEl, "يجب أن يكون الاسم 6 أحرف على الأقل");
    return false;
  }
  clearFieldError(fullName, errorEl);
  return true;
}

function validateEmail() {
  const value = email.value.trim();
  const errorEl = document.getElementById("emailError");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!value) {
    showFieldError(email, errorEl, "الإيميل مطلوب");
    return false;
  }
  if (!emailRegex.test(value)) {
    showFieldError(email, errorEl, "صيغة الإيميل غير صحيحة");
    return false;
  }
  clearFieldError(email, errorEl);
  return true;
}

function validatePhone() {
  const value = phone.value.trim();
  const errorEl = document.getElementById("phoneError");
  const cleanPhone = value.replace(/[\s\-\(\)]/g, "");
  const phoneRegex = /^\+?\d{10,13}$/;

  if (!value) {
    showFieldError(phone, errorEl, "رقم الهاتف مطلوب");
    return false;
  }
  if (!phoneRegex.test(cleanPhone)) {
    showFieldError(phone, errorEl, "رقم هاتف غير صحيح (10-13 رقم)");
    return false;
  }
  clearFieldError(phone, errorEl);
  return true;
}

function validateGovernorate() {
  const value = governorate.value;
  const errorEl = document.getElementById("governorateError");

  if (!value) {
    showFieldError(governorate, errorEl, "المحافظة مطلوبة");
    return false;
  }
  clearFieldError(governorate, errorEl);
  return true;
}

function validateAge() {
  const value = age.value;
  const errorEl = document.getElementById("ageError");

  if (value && (value < 16 || value > 99)) {
    showFieldError(age, errorEl, "العمر بين 16 و 99");
    return false;
  }
  clearFieldError(age, errorEl);
  return true;
}

function validateHasBac() {
  const value = hasBac.value;
  const errorEl = document.getElementById("hasBacError");

  if (!value) {
    showFieldError(hasBac, errorEl, "هذا الحقل مطلوب");
    return false;
  }
  clearFieldError(hasBac, errorEl);
  return true;
}

function validateEnglishLvl() {
  const value = englishLvl.value;
  const errorEl = document.getElementById("englishLvlError");

  if (!value) {
    showFieldError(englishLvl, errorEl, "هذا الحقل مطلوب");
    return false;
  }
  clearFieldError(englishLvl, errorEl);
  return true;
}

function updateProgress() {
  let filled = 0;
  const total = allFields.length;

  allFields.forEach((field) => {
    if (field.value && field.value.toString().trim() !== "") {
      filled++;
    }
  });

  const percent = Math.round((filled / total) * 100);
  progressBar.style.width = percent + "%";
  progressText.textContent = percent + "% مكتمل";

  if (percent === 100) {
    submitButton.classList.add("ready");
  } else {
    submitButton.classList.remove("ready");
  }
}

function saveToLocalStorage() {
  const data = {
    fullName: fullName.value,
    email: email.value,
    phone: phone.value,
    governorate: governorate.value,
    age: age.value,
    hasBac: hasBac.value,
    englishLvl: englishLvl.value,
    notes: notes.value,
    timestamp: Date.now(),
  };
  localStorage.setItem("studygate_form", JSON.stringify(data));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem("studygate_form");
  if (!saved) return;

  try {
    const data = JSON.parse(saved);
    const oneHour = 60 * 60 * 1000;

    if (Date.now() - data.timestamp < oneHour) {
      if (data.fullName) fullName.value = data.fullName;
      if (data.email) email.value = data.email;
      if (data.phone) phone.value = data.phone;
      if (data.governorate) governorate.value = data.governorate;
      if (data.age) age.value = data.age;
      if (data.hasBac) hasBac.value = data.hasBac;
      if (data.englishLvl) englishLvl.value = data.englishLvl;
      if (data.notes) notes.value = data.notes;
      updateProgress();
    }
  } catch (e) {
    console.warn("فشل استعادة البيانات:", e.message);
  }
}

function clearLocalStorage() {
  localStorage.removeItem("studygate_form");
}

fullName.addEventListener("input", function () {
  validateName();
  updateProgress();
  saveToLocalStorage();
});
fullName.addEventListener("blur", validateName);

email.addEventListener("input", function () {
  validateEmail();
  updateProgress();
  saveToLocalStorage();
});
email.addEventListener("blur", validateEmail);

phone.addEventListener("input", function () {
  validatePhone();
  updateProgress();
  saveToLocalStorage();
});
phone.addEventListener("blur", validatePhone);

governorate.addEventListener("change", function () {
  validateGovernorate();
  updateProgress();
  saveToLocalStorage();
});

age.addEventListener("input", function () {
  validateAge();
  updateProgress();
  saveToLocalStorage();
});

hasBac.addEventListener("change", function () {
  validateHasBac();
  updateProgress();
  saveToLocalStorage();
});

englishLvl.addEventListener("change", function () {
  validateEnglishLvl();
  updateProgress();
  saveToLocalStorage();
});

notes.addEventListener("input", saveToLocalStorage);

function showSuccess(message) {
  successMessage.style.display = "flex";
  successMessage.style.background = "#e6f4ea";
  successMessage.style.color = "#1e4620";
  successMessage.style.border = "1px solid #b7dfc5";
  successText.innerHTML = message;
}

function showError(message) {
  successMessage.style.display = "flex";
  successMessage.style.background = "#fde8e8";
  successMessage.style.color = "#9b1c1c";
  successMessage.style.border = "1px solid #f5c6c6";
  successText.innerHTML = message;
}

function hideMessages() {
  successMessage.style.display = "none";
}

applicationForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  hideMessages();

  const isNameValid = validateName();
  const isEmailValid = validateEmail();
  const isPhoneValid = validatePhone();
  const isGovValid = validateGovernorate();
  const isAgeValid = validateAge();
  const isBacValid = validateHasBac();
  const isEngValid = validateEnglishLvl();

  if (
    !isNameValid ||
    !isEmailValid ||
    !isPhoneValid ||
    !isGovValid ||
    !isBacValid ||
    !isEngValid
  ) {
    showError(
      '<i class="lucide lucide-alert-circle" style="margin-left:0.5rem;"></i>يرجى تصحيح الأخطاء قبل الإرسال.',
    );
    return;
  }

  submitButton.disabled = true;
  submitButton.innerHTML =
    '<i class="lucide lucide-loader"></i> جاري الإرسال...';

  const formData = {
    full_name: fullName.value.trim(),
    email: email.value.trim(),
    phone: phone.value.trim(),
    governorate: governorate.value,
    age: age.value || null,
    has_bac: hasBac.value,
    english_lvl: englishLvl.value,
    service: hiddenService.value,
    price: hiddenPrice.value,
    notes: notes.value.trim() || null,
    status: "جديد",
  };

  try {
    const { data, error } = await supabaseClient
      .from("applications")
      .insert([formData])
      .select();

    if (error) throw error;

    console.log("تم الحفظ بنجاح، رقم الطلب:", data[0].id);

    showSuccess(
      '<i class="lucide lucide-check-circle" style="margin-left:0.5rem;"></i>' +
        "تم استلام طلبك بنجاح. رقم الطلب: #" +
        data[0].id +
        ". سنتواصل معك قريبا.",
    );

    applicationForm.reset();
    clearLocalStorage();
    progressBar.style.width = "0%";
    progressText.textContent = "0% مكتمل";
    submitButton.classList.remove("ready");

    allFields.forEach(function (f) {
      f.classList.remove("valid", "invalid");
    });
    document.querySelectorAll(".error-message").forEach(function (el) {
      el.textContent = "";
    });

    const firstOption = document.querySelector(".service-option");
    if (firstOption) {
      serviceOptions.forEach(function (o) {
        o.classList.remove("selected");
      });
      firstOption.classList.add("selected");
      hiddenService.value = firstOption.dataset.service;
      hiddenPrice.value = firstOption.dataset.price;
    }
  } catch (error) {
    console.error("فشل الحفظ:", error.message);
    showError(
      '<i class="lucide lucide-alert-circle" style="margin-left:0.5rem;"></i>' +
        "حدث خطأ في الإرسال. يرجى المحاولة مرة أخرى.",
    );
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = '<i class="lucide lucide-send"></i> إرسال الطلب';

    setTimeout(function () {
      hideMessages();
    }, 10000);
  }
});

loadFromLocalStorage();
updateProgress();
console.log("StudyGate - النظام جاهز للعمل");
