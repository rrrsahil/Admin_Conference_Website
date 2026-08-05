/* jshint esversion: 6 */
/**
 * auth.js — Login, register, forgot-password, reset-password logic
 */

(function () {
  'use strict';

  /* ── Password Visibility Toggle ── */
  document.querySelectorAll('.toggle-password').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const inputId = btn.getAttribute('data-target');
      const input   = document.getElementById(inputId);
      if (!input) return;
      const isText  = input.type === 'text';
      input.type    = isText ? 'password' : 'text';
      const icon    = btn.querySelector('i');
      if (icon) {
        icon.className = isText ? 'fa-solid fa-eye' : 'fa-solid fa-eye-slash';
      }
    });
  });

  /* ── Password Strength Meter ── */
  const passwordInput = document.getElementById('password');
  if (passwordInput) {
    passwordInput.addEventListener('input', function () {
      const val = this.value;
      updateStrength(val);
    });
  }

  function updateStrength(val) {
    const bars  = document.querySelectorAll('.strength-bar');
    const label = document.querySelector('.strength-label');
    if (!bars.length) return;

    let score = 0;
    if (val.length >= 8)                score++;
    if (/[A-Z]/.test(val))              score++;
    if (/[0-9]/.test(val))              score++;
    if (/[^A-Za-z0-9]/.test(val))       score++;

    bars.forEach(function (b) { b.className = 'strength-bar'; });
    const states = ['weak', 'medium', 'strong'];
    let fill, labelText;

    if (score <= 1)      { fill = 1; labelText = 'Weak';   }
    else if (score <= 3) { fill = 2; labelText = 'Medium'; }
    else                 { fill = 3; labelText = 'Strong';  }

    for (let i = 0; i < fill; i++) {
      if (bars[i]) bars[i].classList.add(states[fill - 1]);
    }
    if (label) label.textContent = val.length ? labelText : '';
  }

  /* ── Form Validation ── */
  function validateField(input) {
    const val   = input.value.trim();
    const type  = input.type;
    let error   = '';

    if (input.required && !val)                   error = 'This field is required.';
    else if (type === 'email' && val && !/^\S+@\S+\.\S+$/.test(val)) error = 'Enter a valid email.';
    else if (input.minLength > 0 && val.length < input.minLength) error = `Minimum ${input.minLength} characters required.`;

    const errEl = input.closest('.form-group')?.querySelector('.form-error-text');
    if (errEl) {
      errEl.textContent = error;
      errEl.style.display = error ? 'flex' : 'none';
    }
    input.classList.toggle('error',   !!error);
    input.classList.toggle('success', !error && !!val);
    return !error;
  }

  document.querySelectorAll('.auth-form input').forEach(function (input) {
    input.addEventListener('blur', function () { validateField(this); });
  });

  /* ── Login Form Submit ── */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      let valid = true;
      loginForm.querySelectorAll('input[required]').forEach(function (inp) {
        if (!validateField(inp)) valid = false;
      });
      if (!valid) return;
      showToast('Login successful! Redirecting...', 'success');
      setTimeout(function () { window.location.href = 'dashboard.html'; }, 1200);
    });
  }

  /* ── Register Form Submit ── */
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const pw  = document.getElementById('password')?.value;
      const cpw = document.getElementById('confirmPassword')?.value;
      if (pw !== cpw) { showToast('Passwords do not match.', 'error'); return; }
      showToast('Account created! Redirecting to login...', 'success');
      setTimeout(function () { window.location.href = 'login.html'; }, 1500);
    });
  }

  /* ── Forgot Password Submit ── */
  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', function (e) {
      e.preventDefault();
      showToast('Reset link sent! Check your email.', 'success');
    });
  }

  /* ── Reset Password Submit ── */
  const resetForm = document.getElementById('resetForm');
  if (resetForm) {
    resetForm.addEventListener('submit', function (e) {
      e.preventDefault();
      showToast('Password reset successful! Redirecting...', 'success');
      setTimeout(function () { window.location.href = 'login.html'; }, 1500);
    });
  }

  /* ── Toast Utility ── */
  function showToast(msg, type) {
    type = type || 'info';
    const icons = { success: 'fa-check-circle', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
    const container = document.querySelector('.toast-container') || createToastContainer();
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = `<i class="fa-solid ${icons[type]}"></i><span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(function () { toast.style.opacity = '0'; setTimeout(function () { toast.remove(); }, 400); }, 3000);
  }

  function createToastContainer() {
    const el = document.createElement('div');
    el.className = 'toast-container';
    document.body.appendChild(el);
    return el;
  }

  window.showToast = showToast;
})();
