/* jshint esversion: 6 */
/**
 * auth.js — Login, register, forgot-password, and reset-password logic
 */

(function () {
  "use strict";

  /* ── Password Visibility Toggle ── */
  document.querySelectorAll(".toggle-password").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const inputId = btn.getAttribute("data-target");
      const input = document.getElementById(inputId);
      if (!input) return;
      const isText = input.type === "text";
      input.type = isText ? "password" : "text";
      const icon = btn.querySelector("i");
      if (icon) {
        icon.className = isText ? "fa-solid fa-eye" : "fa-solid fa-eye-slash";
      }
      btn.setAttribute(
        "aria-label",
        isText ? "Show password" : "Hide password"
      );
    });
  });

  /* ── Password Strength Meter (Register & Reset Password) ── */
  const passwordInput =
    document.getElementById("password") ||
    document.getElementById("newPassword");
  if (passwordInput) {
    passwordInput.addEventListener("input", function () {
      updateStrength(this.value);
    });
  }

  function updateStrength(val) {
    const bars = document.querySelectorAll(".strength-bar");
    const label = document.querySelector(".strength-label");
    if (!bars.length) return;

    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    bars.forEach(function (b) {
      b.className = "strength-bar";
    });
    const states = ["weak", "medium", "strong"];
    let fill = 0;
    let labelText = "";

    if (val.length > 0) {
      if (score <= 1) {
        fill = 1;
        labelText = "Weak";
      } else if (score <= 3) {
        fill = 2;
        labelText = "Medium";
      } else {
        fill = 3;
        labelText = "Strong";
      }
    }

    for (let i = 0; i < fill; i++) {
      if (bars[i]) bars[i].classList.add(states[fill - 1]);
    }
    if (label) label.textContent = labelText;
  }

  /* ── Field Validation ── */
  function validateField(input) {
    const val = input.value.trim();
    const type = input.type;
    let error = "";

    if (input.required && input.type === "checkbox" && !input.checked) {
      error = "You must agree to the terms to continue.";
    } else if (input.required && !val) {
      error = "This field is required.";
    } else if (type === "email" && val && !/^\S+@\S+\.\S+$/.test(val)) {
      error = "Please enter a valid email address.";
    } else if (input.minLength > 0 && val.length < input.minLength) {
      error = "Minimum " + input.minLength + " characters required.";
    }

    const errEl = input
      .closest(".form-group")
      ?.querySelector(".form-error-text");
    if (errEl) {
      const span = errEl.querySelector("span");
      if (span) {
        span.textContent = error;
      } else {
        errEl.textContent = error;
      }
      errEl.style.display = error ? "flex" : "none";
    }
    if (input.type !== "checkbox") {
      input.classList.toggle("error", !!error);
      input.classList.toggle("success", !error && !!val);
    }
    return !error;
  }

  function validateForm(form) {
    let valid = true;
    form
      .querySelectorAll("input[required]")
      .forEach(function (inp) {
        if (!validateField(inp)) valid = false;
      });
    return valid;
  }

  document.querySelectorAll(".auth-form input").forEach(function (input) {
    input.addEventListener("blur", function () {
      validateField(this);
    });
  });

  /* ── Login Form Submit ── */
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateForm(loginForm)) return;
      showToast("Login successful! Redirecting to dashboard...", "success");
      setTimeout(function () {
        window.location.href = "dashboard.html";
      }, 1000);
    });
  }

  /* ── Register Form Submit ── */
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateForm(registerForm)) return;
      const pw = document.getElementById("password")?.value;
      const cpw = document.getElementById("confirmPassword")?.value;
      if (pw !== cpw) {
        showToast("Passwords do not match.", "error");
        return;
      }
      showToast("Account created successfully! Redirecting to login...", "success");
      setTimeout(function () {
        window.location.href = "login.html";
      }, 1200);
    });
  }

  /* ── Forgot Password Submit ── */
  const forgotForm = document.getElementById("forgotForm");
  if (forgotForm) {
    forgotForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateForm(forgotForm)) return;
      showToast("Password reset link sent! Please check your email.", "success");
    });
  }

  /* ── Reset Password Submit ── */
  const resetForm = document.getElementById("resetForm");
  if (resetForm) {
    resetForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateForm(resetForm)) return;
      const pw = document.getElementById("newPassword")?.value;
      const cpw = document.getElementById("confirmNewPassword")?.value;
      if (pw !== cpw) {
        showToast("Passwords do not match.", "error");
        return;
      }
      showToast("Password reset successful! Redirecting to login...", "success");
      setTimeout(function () {
        window.location.href = "login.html";
      }, 1200);
    });
  }

  /* ── Fallback Toast Utility (for auth pages that don't load utils.js) ── */
  if (!window.showToast) {
    window.showToast = function (msg, type) {
      const variant = type || "info";
      const icons = {
        success: "fa-circle-check",
        error: "fa-circle-xmark",
        warning: "fa-triangle-exclamation",
        info: "fa-circle-info",
      };
      let container = document.querySelector(".toast-container");
      if (!container) {
        container = document.createElement("div");
        container.className = "toast-container";
        document.body.appendChild(container);
      }
      const toast = document.createElement("div");
      toast.className = "toast " + variant;
      const icon = document.createElement("i");
      icon.className = "fa-solid " + (icons[variant] || icons.info);
      const span = document.createElement("span");
      span.textContent = msg;
      toast.appendChild(icon);
      toast.appendChild(span);
      container.appendChild(toast);
      setTimeout(function () {
        toast.classList.add("toast-leaving");
        setTimeout(function () {
          toast.remove();
        }, 300);
      }, 3200);
    };
  }
})();
