/* jshint esversion: 6 */
/**
 * papers.js — Papers table: status tabs, search, accept/reject actions
 */

(function () {
  'use strict';

  /* ── Status Tabs ── */
  document.querySelectorAll('.status-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.status-tab').forEach(function (t) { t.classList.remove('active'); });
      this.classList.add('active');
      const status = this.getAttribute('data-status') || 'all';
      filterByStatus(status);
    });
  });

  function filterByStatus(status) {
    document.querySelectorAll('.paper-row').forEach(function (row) {
      const rowStatus = (row.getAttribute('data-status') || '').toLowerCase();
      row.style.display = (status === 'all' || rowStatus === status) ? '' : 'none';
    });
  }

  /* ── Search ── */
  const searchInput = document.getElementById('paperSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const q = this.value.toLowerCase();
      document.querySelectorAll('.paper-row').forEach(function (row) {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }

  /* ── Modal Helpers ── */
  window.openModal  = window.openModal  || function (id) { const m = document.getElementById(id); if (m) m.classList.add('active');    };
  window.closeModal = window.closeModal || function (id) { const m = document.getElementById(id); if (m) m.classList.remove('active'); };

  document.querySelectorAll('.modal-backdrop').forEach(function (b) {
    b.addEventListener('click', function (e) { if (e.target === b) b.classList.remove('active'); });
  });

  /* ── Accept / Reject ── */
  window.acceptPaper = function (paperId) {
    updatePaperStatus(paperId, 'accepted');
    if (window.showToast) showToast('Paper accepted!', 'success');
  };
  window.rejectPaper = function (paperId) {
    updatePaperStatus(paperId, 'rejected');
    if (window.showToast) showToast('Paper rejected.', 'warning');
  };

  function updatePaperStatus(paperId, newStatus) {
    const row = document.querySelector('[data-paper-id="' + paperId + '"]');
    if (!row) return;
    const badge = row.querySelector('.badge');
    if (!badge) return;
    badge.className = 'badge badge-' + (newStatus === 'accepted' ? 'success' : 'danger');
    badge.textContent = newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
    row.setAttribute('data-status', newStatus);
  }
})();
