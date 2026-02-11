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
  var modalText = document.getElementById('modalText');
  var pendingRedirectUrl = null;
  var pendingPlatformName = null;
  var TOTAL_REWARD = 2000;

  var modeSingle = document.getElementById('modeSingle');
  var modeSplit = document.getElementById('modeSplit');
  var singlePlatformWrap = document.getElementById('singlePlatformWrap');
  var splitPlatformWrap = document.getElementById('splitPlatformWrap');
  var splitTotalMsg = document.getElementById('splitTotalMsg');
  var confirmSplitBtn = document.getElementById('confirmSplitBtn');
  var splitConfirmModal = document.getElementById('splitConfirmModal');
  var splitModalBackdrop = document.getElementById('splitModalBackdrop');
  var splitModalClose = document.getElementById('splitModalClose');
  var splitModalOpenAll = document.getElementById('splitModalOpenAll');
  var splitConfirmList = document.getElementById('splitConfirmList');
  var splitInputIds = ['splitAjio', 'splitAmazon', 'splitFlipkart', 'splitMyntra', 'splitReliance'];
  var pendingSplitAllocations = [];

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
    pendingPlatformName = null;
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
    var platform = btn.getAttribute('data-platform') || 'this platform';
    if (url) {
      pendingRedirectUrl = url;
      pendingPlatformName = platform;
      if (modalText) {
        modalText.innerHTML = 'You\'re about to use your <strong>₹' + TOTAL_REWARD.toLocaleString('en-IN') + '</strong> on <strong>' + platform + '</strong>. The site will open in a new tab.';
      }
      openModal();
    }
  }

  function setRedeemMode(mode) {
    if (mode === 'single') {
      modeSingle.classList.add('active');
      modeSplit.classList.remove('active');
      if (singlePlatformWrap) singlePlatformWrap.hidden = false;
      if (splitPlatformWrap) splitPlatformWrap.hidden = true;
    } else {
      modeSingle.classList.remove('active');
      modeSplit.classList.add('active');
      if (singlePlatformWrap) singlePlatformWrap.hidden = true;
      if (splitPlatformWrap) splitPlatformWrap.hidden = false;
      updateSplitTotal();
    }
  }

  function getSplitTotal() {
    var total = 0;
    for (var i = 0; i < splitInputIds.length; i++) {
      var el = document.getElementById(splitInputIds[i]);
      if (el) {
        var val = parseInt(el.value, 10);
        if (!isNaN(val) && val > 0) total += val;
      }
    }
    return total;
  }

  function updateSplitTotal() {
    var total = getSplitTotal();
    if (splitTotalMsg) {
      if (total === 0) {
        splitTotalMsg.textContent = 'Total: ₹0 / ₹2,000 — add amounts to split.';
        splitTotalMsg.className = 'split-total';
      } else if (total < TOTAL_REWARD) {
        splitTotalMsg.textContent = 'Total: ₹' + total.toLocaleString('en-IN') + ' / ₹2,000 — add ₹' + (TOTAL_REWARD - total).toLocaleString('en-IN') + ' more.';
        splitTotalMsg.className = 'split-total split-total--partial';
      } else if (total > TOTAL_REWARD) {
        splitTotalMsg.textContent = 'Total: ₹' + total.toLocaleString('en-IN') + ' — reduce by ₹' + (total - TOTAL_REWARD).toLocaleString('en-IN') + '.';
        splitTotalMsg.className = 'split-total split-total--over';
      } else {
        splitTotalMsg.textContent = 'Total: ₹2,000 ✓ Ready to confirm.';
        splitTotalMsg.className = 'split-total split-total--ok';
      }
    }
    if (confirmSplitBtn) confirmSplitBtn.disabled = total !== TOTAL_REWARD;
  }

  function getSplitAllocations() {
    var list = [];
    for (var i = 0; i < splitInputIds.length; i++) {
      var el = document.getElementById(splitInputIds[i]);
      if (!el) continue;
      var val = parseInt(el.value, 10);
      if (isNaN(val) || val <= 0) continue;
      list.push({
        platform: el.getAttribute('data-platform'),
        amount: val,
        url: el.getAttribute('data-url')
      });
    }
    return list;
  }

  function openSplitConfirmModal() {
    pendingSplitAllocations = getSplitAllocations();
    splitConfirmList.innerHTML = '';
    for (var i = 0; i < pendingSplitAllocations.length; i++) {
      var a = pendingSplitAllocations[i];
      var row = document.createElement('div');
      row.className = 'split-confirm-row';
      row.innerHTML = '<span class="split-confirm-platform">' + a.platform + '</span><span class="split-confirm-amount">₹' + a.amount.toLocaleString('en-IN') + '</span><button type="button" class="btn btn-ghost btn-sm split-open-one" data-index="' + i + '">Open</button>';
      splitConfirmList.appendChild(row);
    }
    splitConfirmModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeSplitConfirmModal() {
    splitConfirmModal.hidden = true;
    document.body.style.overflow = '';
    pendingSplitAllocations = [];
  }

  function onConfirmSplit() {
    var total = getSplitTotal();
    if (total !== TOTAL_REWARD) return;
    openSplitConfirmModal();
  }

  function onSplitOpenAll() {
    for (var i = 0; i < pendingSplitAllocations.length; i++) {
      window.open(pendingSplitAllocations[i].url, '_blank', 'noopener,noreferrer');
    }
    closeSplitConfirmModal();
  }

  function onSplitOpenOne(e) {
    var btn = e.target.closest('.split-open-one');
    if (!btn) return;
    var idx = parseInt(btn.getAttribute('data-index'), 10);
    if (!isNaN(idx) && pendingSplitAllocations[idx]) {
      window.open(pendingSplitAllocations[idx].url, '_blank', 'noopener,noreferrer');
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      if (!redeemModal.hidden) closeModal();
      else if (!splitConfirmModal.hidden) closeSplitConfirmModal();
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

  if (loginForm) loginForm.addEventListener('submit', onLoginSubmit);
  document.querySelectorAll('.platform-card').forEach(function (btn) {
    btn.addEventListener('click', onPlatformClick);
  });
  if (downloadCertBtn) downloadCertBtn.addEventListener('click', downloadCertificate);
  if (modalCancel) modalCancel.addEventListener('click', closeModal);
  if (modalConfirm) modalConfirm.addEventListener('click', confirmRedeem);
  if (modalBackdrop) modalBackdrop.addEventListener('click', onBackdropClick);
  if (modeSingle) modeSingle.addEventListener('click', function () { setRedeemMode('single'); });
  if (modeSplit) modeSplit.addEventListener('click', function () { setRedeemMode('split'); });
  splitInputIds.forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', updateSplitTotal);
  });
  if (confirmSplitBtn) confirmSplitBtn.addEventListener('click', onConfirmSplit);
  if (splitModalClose) splitModalClose.addEventListener('click', closeSplitConfirmModal);
  if (splitModalOpenAll) splitModalOpenAll.addEventListener('click', onSplitOpenAll);
  if (splitModalBackdrop) splitModalBackdrop.addEventListener('click', closeSplitConfirmModal);
  if (splitConfirmList) splitConfirmList.addEventListener('click', onSplitOpenOne);
  document.addEventListener('keydown', onKeyDown);
})();
