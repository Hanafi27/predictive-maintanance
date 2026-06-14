const STORAGE_KEY = 'predictiveMaintenanceSession';

const topPlantHealth = document.getElementById('topPlantHealth');
const topActiveAlert = document.getElementById('topActiveAlert');
const predictionLog = document.getElementById('predictionLog');
const healthGauge = document.getElementById('healthGauge');
const healthScore = document.getElementById('healthScore');
const healthNote = document.getElementById('healthNote');
const savedDowntime = document.getElementById('savedDowntime');
const financialSaving = document.getElementById('financialSaving');
const alertBadge = document.getElementById('alertBadge');
const alertList = document.getElementById('alertList');
const normalBar = document.getElementById('normalBar');
const warningBar = document.getElementById('warningBar');
const criticalBar = document.getElementById('criticalBar');
const riskDistributionText = document.getElementById('riskDistributionText');
const primaryMachineNode = document.getElementById('primaryMachineNode');

function loadSession() {
  const defaultState = {
    totalPredictions: 0,
    totalWorkOrders: 0,
    lastRisk: '-',
    lastProbability: 0,
    history: []
  };

  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultState;
  } catch {
    return defaultState;
  }
}

function getRiskLevel(probability) {
  if (probability >= 70) return 'HIGH';
  if (probability >= 40) return 'MEDIUM';
  return 'LOW';
}

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value);
}

function renderDashboard() {
  const session = loadSession();
  const probability = Number(session.lastProbability || 0);
  const risk = session.lastRisk === '-' ? getRiskLevel(probability) : session.lastRisk;
  const health = Math.max(0, 100 - probability);
  const warningValue = probability >= 40 && probability < 70 ? probability : Math.min(probability, 35);
  const criticalValue = probability >= 70 ? probability : 0;
  const alertCount = risk === 'HIGH' ? 1 : 0;
  const downtime = Math.round(session.totalWorkOrders * 3.5 + session.totalPredictions * 0.75);

  topPlantHealth.textContent = `${health}%`;
  topActiveAlert.textContent = alertCount;
  healthGauge.style.setProperty('--value', health);
  healthScore.textContent = `${health}%`;
  healthNote.textContent = session.totalPredictions > 0
    ? risk === 'HIGH'
      ? 'Health score merah. Mesin prioritas perlu tindakan maintenance segera.'
      : 'Health score masih dapat dikendalikan. Lanjutkan monitoring berbasis kondisi.'
    : 'Belum ada prediksi tersimpan. Jalankan prediksi untuk memperbarui dashboard.';

  savedDowntime.textContent = `${downtime} jam`;
  financialSaving.textContent = formatCurrency(downtime * 750000);

  alertBadge.textContent = alertCount > 0 ? 'CRITICAL' : 'NO ALERT';
  alertBadge.className = `panel-code ${alertCount > 0 ? 'danger' : ''}`;
  alertList.innerHTML = alertCount > 0
    ? '<div class="alert-item critical">MCH-A12 membutuhkan inspeksi segera. Risiko maintenance berada pada level HIGH.</div>'
    : '<div class="alert-item normal">Tidak ada alert kritis. Sistem berada dalam kondisi monitoring normal.</div>';

  normalBar.style.width = `${Math.max(0, 100 - probability)}%`;
  warningBar.style.width = `${warningValue}%`;
  criticalBar.style.width = `${criticalValue}%`;
  riskDistributionText.textContent = risk === '-' ? 'Normal' : risk;
  riskDistributionText.className = `panel-code ${risk === 'HIGH' ? 'danger' : ''}`;
  primaryMachineNode.className = `machine-node ${risk === 'HIGH' ? 'alert' : 'stable'}`;

  if (session.history.length > 0) {
    predictionLog.innerHTML = session.history.slice(0, 6).map((item) => `
      <div class="report-row">
        <span>${item.time}</span>
        <span>${item.status}</span>
        <span>${item.probability}%</span>
        <span>${item.action}</span>
      </div>
    `).join('');
  }

  if (window.anime) {
    anime({
      targets: '.executive-grid .panel, .dashboard-main-grid .panel',
      translateY: [12, 0],
      opacity: [0.75, 1],
      duration: 420,
      delay: anime.stagger(70),
      easing: 'easeOutCubic'
    });
  }
}

renderDashboard();
