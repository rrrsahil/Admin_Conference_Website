/* jshint esversion: 6 */
/**
 * users.js — Users table: search, role filter, modals
 */

(function () {
  'use strict';

  /* ── Search ── */
  const searchInput = document.getElementById('userSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const query = this.value.toLowerCase();
      document.querySelectorAll('.user-row').forEach(function (row) {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
      });
    });
  }

  /* ── Role Filter ── */
  const roleFilter = document.getElementById('roleFilter');
  if (roleFilter) {
    roleFilter.addEventListener('change', function () {
      const val = this.value.toLowerCase();
      document.querySelectorAll('.user-row').forEach(function (row) {
        const role = (row.querySelector('.user-role')?.textContent || '').toLowerCase();
        row.style.display = (!val || role === val) ? '' : 'none';
      });
    });
  }

  /* ── Modal Handlers ── */
  window.openModal  = window.openModal  || function (id) { const m = document.getElementById(id); if (m) m.classList.add('active');    };
  window.closeModal = window.closeModal || function (id) { const m = document.getElementById(id); if (m) m.classList.remove('active'); };

  document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) backdrop.classList.remove('active');
    });
  });

  /* ── Delete confirmation ── */
  let pendingDeleteId = null;
  window.confirmDelete = function (userId) {
    pendingDeleteId = userId;
    openModal('deleteModal');
  };
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener('click', function () {
      const row = document.querySelector('[data-user-id="' + pendingDeleteId + '"]');
      if (row) { row.style.animation = 'fadeOut 0.3s ease forwards'; setTimeout(function () { row.remove(); }, 300); }
      closeModal('deleteModal');
      if (window.showToast) showToast('User deleted successfully.', 'success');
    });
  }
})();
