/**
 * UNSTOP ROBOWARS 2026 — Winner Reward Portal
 * Login, transitions, and redeem flow.
 */

(function () {
  'use strict';

  // ---------- HARDCODED USERS (only in JS) ----------
  var USERS = [
    { name: 'Sahana M S', roll: '24CS0492', secret: '202007', certificateFile: 'MS Sahana Certificate.pdf' },
    { name: 'Lakshana S', roll: '4CS0463', secret: '142005', certificateFile: 'Lakshana S Certificate.pdf' }
  ];

  var currentUser = null;
  var loginPage = document.getElementById('loginPage');
  var redeemPage = document.getElementById('redeemPage');
  var loginForm = document.getElementById('loginForm');
  var rollInput = document.getElementById('rollNumber');
  var secretInput = document.getElementById('secretCode');
  var loginError = document.getElementById('loginError');
  var winnerNameEl = document.getElementById('winnerName');
  var downloadCertBtn = document.getElementById('downloadCertificate');
  var redeemModal = document.getElementById('redeemModal');
  var modalBackdrop = document.getElementById('modalBackdrop');
  var modalCancel = document.getElementById('modalCancel');
  var modalConfirm = document.getElementById('modalConfirm');
  var pendingRedirectUrl = null;

  var TRANSITION_DURATION = 500;

  function normalizeRoll(val) {
    return String(val).trim().toUpperCase();
  }

  function validate(roll, secret) {
    var r = normalizeRoll(roll);
    var s = String(secret).trim();
    for (var i = 0; i < USERS.length; i++) {
      if (normalizeRoll(USERS[i].roll) === r && USERS[i].secret === s) return USERS[i];
    }
    return null;
  }

  function showError(msg) {
    loginError.textContent = msg;
    loginError.style.opacity = '0';
    loginError.offsetHeight;
    loginError.style.opacity = '1';
  }

  function clearError() {
    loginError.textContent = '';
  }

  function switchToRedeemPage() {
    loginPage.classList.add('exiting');
    setTimeout(function () {
      loginPage.classList.remove('active', 'exiting');
      redeemPage.classList.add('active', 'entering');
      redeemPage.setAttribute('aria-hidden', 'false');
      winnerNameEl.textContent = currentUser.name;
      setTimeout(function () {
        redeemPage.classList.remove('entering');
      }, 800);
    }, TRANSITION_DURATION);
  }

  function onLoginSubmit(e) {
    e.preventDefault();
    clearError();
    var roll = rollInput.value;
    var secret = secretInput.value;
    if (!roll || !secret) {
      showError('Please enter roll number and secret code.');
      return;
    }
    var user = validate(roll, secret);
    if (user) {
      currentUser = user;
      switchToRedeemPage();
    } else {
      showError('Invalid credentials. Please try again.');
    }
  }

  function openModal() {
    redeemModal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () {
      modalConfirm.focus();
    });
  }

  function closeModal() {
    redeemModal.hidden = true;
    document.body.style.overflow = '';
    pendingRedirectUrl = null;
  }

  function confirmRedeem() {
    if (pendingRedirectUrl) {
      window.open(pendingRedirectUrl, '_blank', 'noopener,noreferrer');
    }
    closeModal();
  }

  function onPlatformClick(e) {
    var btn = e.target.closest('.platform-card');
    if (!btn) return;
    var url = btn.getAttribute('data-url');
    if (url) {
      pendingRedirectUrl = url;
      openModal();
    }
  }

  function downloadCertificate() {
    if (!currentUser) return;
    var file = currentUser.certificateFile;
    var a = document.createElement('a');
    a.href = file;
    a.download = file;
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function onBackdropClick(e) {
    if (e.target === modalBackdrop) closeModal();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' && !redeemModal.hidden) closeModal();
  }

  if (loginForm) loginForm.addEventListener('submit', onLoginSubmit);
  document.querySelectorAll('.platform-card').forEach(function (btn) {
    btn.addEventListener('click', onPlatformClick);
  });
  if (downloadCertBtn) downloadCertBtn.addEventListener('click', downloadCertificate);
  if (modalCancel) modalCancel.addEventListener('click', closeModal);
  if (modalConfirm) modalConfirm.addEventListener('click', confirmRedeem);
  if (modalBackdrop) modalBackdrop.addEventListener('click', onBackdropClick);
  document.addEventListener('keydown', onKeyDown);
})();
