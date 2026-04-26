/* ══════════════════════════════════════════
   SEHATLINK — script.js
   Screen management, OTP, Chart, Dashboard
══════════════════════════════════════════ */

'use strict';

// ── Screen Management ──────────────────────
function goTo(screenId) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
  });
  const target = document.getElementById(screenId);
  if (target) {
    target.style.display = 'flex';
    target.classList.add('active');
  }
}

// ── Doctor Flow ────────────────────────────
function goToOTP() {
  const pid = document.getElementById('patient-id-input').value.trim();
  if (!pid) {
    alert('Please enter the Patient Health ID to continue.');
    return;
  }
  startOTPTimer();
  goTo('screen-otp');
}

// ── OTP Box Auto-advance ───────────────────
const otpInputs = [];
function otpNext(el, idx) {
  if (el.value.length === 1) {
    const boxes = document.querySelectorAll('.otp-box');
    if (idx < boxes.length - 1) {
      boxes[idx + 1].focus();
    }
  }
}

// ── OTP Timer ─────────────────────────────
let timerInterval = null;
function startOTPTimer() {
  clearInterval(timerInterval);
  let seconds = 299; // 4m 59s
  updateTimerDisplay(seconds);
  timerInterval = setInterval(() => {
    seconds--;
    updateTimerDisplay(seconds);
    if (seconds <= 0) {
      clearInterval(timerInterval);
      document.getElementById('timer-count').textContent = 'Expired';
    }
  }, 1000);
}
function updateTimerDisplay(s) {
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  const el = document.getElementById('timer-count');
  if (el) el.textContent = `${m}:${sec}`;
}

function resendOTP() {
  const boxes = document.querySelectorAll('.otp-box');
  boxes.forEach(b => b.value = '');
  boxes[0].focus();
  startOTPTimer();
  showToast('OTP resent to patient\'s mobile number.');
}

function verifyOTP() {
  const boxes = document.querySelectorAll('.otp-box');
  let otp = '';
  boxes.forEach(b => otp += b.value);
  if (otp.length < 6) {
    alert('Please enter all 6 digits of the OTP.');
    return;
  }
  clearInterval(timerInterval);
  document.getElementById('nav-user-label').textContent = 'Dr. S. Iyer';
  showDashboard();
}

// ── Patient Login ──────────────────────────
function patientLogin() {
  document.getElementById('nav-user-label').textContent = 'Arun Ramesh (Patient)';
  showDashboard();
}

// ── Show Dashboard ─────────────────────────
function showDashboard() {
  goTo('screen-dashboard');
  initChart();
  animateScoreArc();
}

// ── Logout ─────────────────────────────────
function logout() {
  clearInterval(timerInterval);
  if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
  // Reset OTP boxes
  document.querySelectorAll('.otp-box').forEach(b => b.value = '');
  goTo('screen-landing');
}

// ══════════════════════════════════════════
// CHART — Blood Pressure / Blood Sugar
// ══════════════════════════════════════════
let chartInstance = null;
let currentChartType = 'bp';

const chartData = {
  bp: {
    labels: ['5 Mar','12 Mar','19 Mar','26 Mar','2 Apr','9 Apr','16 Apr','23 Apr'],
    systolic:  [132, 136, 134, 140, 138, 144, 146, 148],
    diastolic: [84,  87,  86,  89,  88,  90,  91,  92],
  },
  sugar: {
    labels: ['5 Mar','12 Mar','19 Mar','26 Mar','2 Apr','9 Apr','16 Apr','23 Apr'],
    fasting:   [108, 114, 110, 118, 112, 120, 116, 121],
    pp:        [145, 152, 148, 158, 150, 162, 155, 160],
  }
};

function initChart() {
  const ctx = document.getElementById('healthChart');
  if (!ctx) return;
  if (chartInstance) chartInstance.destroy();

  const d = chartData.bp;
  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: d.labels,
      datasets: [
        {
          label: 'Systolic',
          data: d.systolic,
          backgroundColor: 'rgba(26,111,196,0.75)',
          borderRadius: 6,
          borderSkipped: false,
        },
        {
          label: 'Diastolic',
          data: d.diastolic,
          backgroundColor: 'rgba(74,144,217,0.55)',
          borderRadius: 6,
          borderSkipped: false,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y} mmHg`
          }
        }
      },
      scales: {
        y: {
          min: 70,
          grid: { color: 'rgba(26,111,196,0.07)' },
          ticks: { font: { size: 11, family: 'DM Sans' }, color: '#5f7499' }
        },
        x: {
          grid: { display: false },
          ticks: { font: { size: 10, family: 'DM Sans' }, color: '#5f7499' }
        }
      }
    }
  });
}

function switchChart(type, btn) {
  currentChartType = type;
  document.querySelectorAll('.ctab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const legend = document.querySelector('.chart-legend');

  if (!chartInstance) return;

  if (type === 'bp') {
    const d = chartData.bp;
    chartInstance.data.labels = d.labels;
    chartInstance.data.datasets = [
      { label: 'Systolic',  data: d.systolic,  backgroundColor: 'rgba(26,111,196,0.75)', borderRadius: 6, borderSkipped: false },
      { label: 'Diastolic', data: d.diastolic, backgroundColor: 'rgba(74,144,217,0.55)', borderRadius: 6, borderSkipped: false }
    ];
    chartInstance.options.scales.y.min = 70;
    chartInstance.options.plugins.tooltip.callbacks.label = ctx => `${ctx.dataset.label}: ${ctx.parsed.y} mmHg`;
    if (legend) legend.innerHTML = `
      <span class="legend-dot systolic"></span> Systolic
      <span class="legend-dot diastolic"></span> Diastolic`;
  } else {
    const d = chartData.sugar;
    chartInstance.data.labels = d.labels;
    chartInstance.data.datasets = [
      { label: 'Fasting',   data: d.fasting, backgroundColor: 'rgba(26,156,91,0.7)',  borderRadius: 6, borderSkipped: false },
      { label: 'Post-Meal', data: d.pp,      backgroundColor: 'rgba(224,168,0,0.6)',  borderRadius: 6, borderSkipped: false }
    ];
    chartInstance.options.scales.y.min = 80;
    chartInstance.options.plugins.tooltip.callbacks.label = ctx => `${ctx.dataset.label}: ${ctx.parsed.y} mg/dL`;
    if (legend) legend.innerHTML = `
      <span class="legend-dot" style="background:#1a9c5b"></span> Fasting
      <span class="legend-dot" style="background:#e0a800"></span> Post-Meal`;
  }
  chartInstance.update();
}

// ── Score Arc Animation ─────────────────────
function animateScoreArc() {
  const arc = document.querySelector('.score-arc');
  if (!arc) return;
  // circumference = 2πr = 2*π*50 ≈ 314
  // score 82/100 → covered = 314 * 0.82 ≈ 257.5 → dashoffset = 314 - 257.5 = 56.5
  const circumference = 314;
  const score = 82;
  const offset = circumference - (circumference * score / 100);
  // Start at full offset (no fill), animate to target
  arc.style.strokeDashoffset = circumference;
  setTimeout(() => {
    arc.style.strokeDashoffset = offset;
  }, 200);
}

// ── Save Note Toast ─────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const saveBtn = document.querySelector('.btn-save-note');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const ta = document.querySelector('.notes-textarea');
      if (!ta.value.trim()) { alert('Note is empty.'); return; }
      showToast('Note saved successfully.');
      ta.value = '';
    });
  }
});

// ── Toast Notification ──────────────────────
function showToast(msg) {
  let toast = document.getElementById('sehat-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'sehat-toast';
    toast.style.cssText = `
      position: fixed; bottom: 28px; right: 28px;
      background: #1a2540; color: #fff;
      padding: 12px 22px; border-radius: 10px;
      font-family: 'DM Sans', sans-serif; font-size: .88rem;
      z-index: 9999; opacity: 0;
      transition: opacity .3s ease;
      box-shadow: 0 4px 16px rgba(0,0,0,.25);
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  clearTimeout(toast._hide);
  toast._hide = setTimeout(() => { toast.style.opacity = '0'; }, 2800);
}
