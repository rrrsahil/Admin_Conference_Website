/* jshint esversion: 6 */
/**
 * speakers.js — Speakers: add/edit modals, photo preview, delete
 */

(function () {
  'use strict';

  window.openModal  = window.openModal  || function (id) { const m = document.getElementById(id); if (m) m.classList.add('active');    };
  window.closeModal = window.closeModal || function (id) { const m = document.getElementById(id); if (m) m.classList.remove('active'); };

  document.querySelectorAll('.modal-backdrop').forEach(function (b) {
    b.addEventListener('click', function (e) { if (e.target === b) b.classList.remove('active'); });
  });

  /* ── Photo Preview ── */
  const photoInput = document.getElementById('speakerPhoto');
  if (photoInput) {
    photoInput.addEventListener('change', function () {
      const file = this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (e) {
        const preview = document.getElementById('photoPreview');
        if (preview) { preview.src = e.target.result; preview.style.display = 'block'; }
      };
      reader.readAsDataURL(file);
    });
  }

  /* ── Add Speaker Form ── */
  const addSpeakerForm = document.getElementById('addSpeakerForm');
  if (addSpeakerForm) {
    addSpeakerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      closeModal('addSpeakerModal');
      if (window.showToast) showToast('Speaker added successfully!', 'success');
      this.reset();
    });
  }

  /* ── Delete Speaker ── */
  let pendingDeleteId = null;
  window.confirmSpeakerDelete = function (id) {
    pendingDeleteId = id;
    openModal('deleteModal');
  };
  const confirmBtn = document.getElementById('confirmDeleteBtn');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', function () {
      if (pendingDeleteId) {
        const card = document.querySelector('[data-speaker-id="' + pendingDeleteId + '"]');
        if (card) { card.style.animation = 'fadeOut 0.3s ease forwards'; setTimeout(function () { card.remove(); }, 300); }
      }
      closeModal('deleteModal');
      if (window.showToast) showToast('Speaker deleted.', 'success');
    });
  }
})();
