/* jshint esversion: 6 */
/**
 * announcements.js — Publish form, edit/delete announcements
 */

(function () {
  'use strict';

  window.openModal  = window.openModal  || function (id) { const m = document.getElementById(id); if (m) m.classList.add('active');    };
  window.closeModal = window.closeModal || function (id) { const m = document.getElementById(id); if (m) m.classList.remove('active'); };

  document.querySelectorAll('.modal-backdrop').forEach(function (b) {
    b.addEventListener('click', function (e) { if (e.target === b) b.classList.remove('active'); });
  });

  /* ── Publish Form ── */
  const publishForm = document.getElementById('publishForm');
  if (publishForm) {
    publishForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const title = document.getElementById('announcementTitle')?.value.trim();
      const msg   = document.getElementById('announcementMsg')?.value.trim();
      const date  = document.getElementById('announcementDate')?.value;
      if (!title || !msg) { if (window.showToast) showToast('Please fill all fields.', 'warning'); return; }

      const card = buildAnnouncementCard(title, msg, date || new Date().toLocaleDateString('en-IN'));
      const list = document.getElementById('announcementList');
      if (list) list.prepend(card);

      publishForm.reset();
      if (window.showToast) showToast('Announcement published!', 'success');
    });
  }

  function buildAnnouncementCard(title, msg, date) {
    const div = document.createElement('div');
    const id  = 'ann-' + Date.now();
    div.setAttribute('data-ann-id', id);
    div.className = 'announcement-card';
    div.innerHTML =
      '<div class="announcement-card-header">' +
        '<h4 class="announcement-card-title">' + escHtml(title) + '</h4>' +
        '<span class="announcement-card-date"><i class="fa-regular fa-calendar"></i> ' + escHtml(date) + '</span>' +
      '</div>' +
      '<p class="announcement-card-msg">' + escHtml(msg) + '</p>' +
      '<div class="announcement-card-footer">' +
        '<button class="btn btn-sm btn-ghost" onclick="deleteAnnouncement(\'' + id + '\')"><i class="fa-solid fa-trash"></i> Delete</button>' +
      '</div>';
    return div;
  }

  function escHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  window.deleteAnnouncement = function (id) {
    const card = document.querySelector('[data-ann-id="' + id + '"]');
    if (card) { card.style.animation = 'fadeOut 0.3s ease forwards'; setTimeout(function () { card.remove(); }, 300); }
    if (window.showToast) showToast('Announcement deleted.', 'success');
  };
})();
