const API_URL = window.location.origin === 'http://localhost:3000'
  ? '/predict'
  : 'http://localhost:3000/predict';
const STORAGE_KEY = 'predictiveMaintenanceSession';

const form = document.getElementById('predictionForm');
const resultCard = document.getElementById('resultCard');
const statusText = document.getElementById('statusText');
const statusBadge = document.getElementById('statusBadge');
const statusDescription = document.getElementById('statusDescription');
const probabilityText = document.getElementById('probabilityText');
const probabilityBar = document.getElementById('probabilityBar');
const riskLevel = document.getElementById('riskLevel');
const actionText = document.getElementById('actionText');
const lastProbability = document.getElementById('lastProbability');
const predictionCount = document.getElementById('predictionCount');
const predictButton = document.getElementById('predictButton');
const buttonText = document.getElementById('buttonText');
const buttonSpinner = document.getElementById('buttonSpinner');
const chartCanvas = document.getElementById('predictionChart');

let sessionState = loadSession();
let predictionChart;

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

function saveSession() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionState));
}

function createPredictionChart() {
  if (!window.Chart || !chartCanvas) return;

  predictionChart = new Chart(chartCanvas, {
    type: 'line',
    data: {
      labels: sessionState.history.slice(-10).map((_, index) => `P-${index + 1}`),
      datasets: [
        {
          label: 'Probabilitas Maintenance (%)',
          data: sessionState.history.slice(-10).map((item) => item.probability),
          borderColor: '#b45309',
          backgroundColor: 'rgba(180, 83, 9, 0.16)',
          pointBackgroundColor: '#1e293b',
          pointBorderColor: '#ffffff',
          pointHoverRadius: 7,
          pointRadius: 4,
          borderWidth: 3,
          fill: true,
          tension: 0.34
        },
        {
          label: 'Batas Risiko Tinggi',
          data: sessionState.history.slice(-10).map(() => 70),
          borderColor: '#b91c1c',
          borderDash: [8, 6],
          pointRadius: 0,
          borderWidth: 2,
          fill: false,
          tension: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: {
          labels: {
            color: '#334155',
            font: { family: 'IBM Plex Mono', weight: '700' }
          }
        },
        tooltip: {
          backgroundColor: '#1e293b',
          callbacks: {
            label: (context) => `${context.dataset.label}: ${context.parsed.y}%`
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(100, 116, 139, 0.16)' },
          ticks: { color: '#64748b', font: { family: 'IBM Plex Mono', weight: '700' } }
        },
        y: {
          min: 0,
          max: 100,
          grid: { color: 'rgba(100, 116, 139, 0.18)' },
          ticks: {
            color: '#64748b',
            callback: (value) => `${value}%`,
            font: { family: 'IBM Plex Mono', weight: '700' }
          }
        }
      }
    }
  });
}

function updatePredictionChart(probability) {
  if (!predictionChart) createPredictionChart();
  if (!predictionChart) return;

  predictionChart.data.labels.push(`P-${sessionState.totalPredictions}`);
  predictionChart.data.datasets[0].data.push(probability);
  predictionChart.data.datasets[1].data.push(70);

  if (predictionChart.data.labels.length > 10) {
    predictionChart.data.labels.shift();
    predictionChart.data.datasets.forEach((dataset) => dataset.data.shift());
  }

  predictionChart.update('active');
}

function animateResult() {
  if (!window.anime) return;

  anime({
    targets: '#resultCard, .metric-card, .chart-shell',
    translateY: [10, 0],
    opacity: [0.75, 1],
    duration: 420,
    delay: anime.stagger(55),
    easing: 'easeOutCubic'
  });
}

function setLoading(isLoading) {
  predictButton.disabled = isLoading;
  buttonText.textContent = isLoading ? 'Running...' : 'Run Prediction';
  buttonSpinner.classList.toggle('hidden', !isLoading);
}

function getRiskLevel(probability) {
  if (probability >= 70) return 'HIGH';
  if (probability >= 40) return 'MEDIUM';
  return 'LOW';
}

function setStatusTheme(isMaintenance, probability) {
  const state = isMaintenance ? 'danger' : 'safe';

  resultCard.className = `panel result-state ${state}`;
  statusBadge.className = `status-badge ${state}`;
  probabilityBar.className = `progress-fill ${state}`;
  probabilityBar.style.width = `${probability}%`;
}

function renderResult(data) {
  const probability = Number(data.maintenanceProbability ?? 0);
  const isMaintenance = Number(data.prediction) === 1;
  const risk = getRiskLevel(probability);
  const time = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  sessionState.totalPredictions += 1;
  sessionState.totalWorkOrders += isMaintenance ? 1 : 0;
  sessionState.lastRisk = risk;
  sessionState.lastProbability = probability;
  sessionState.history.unshift({
    time,
    status: isMaintenance ? 'Perlu Maintenance' : 'Baik',
    probability,
    action: isMaintenance ? 'Create WO' : 'Monitor'
  });
  sessionState.history = sessionState.history.slice(0, 20);
  saveSession();

  statusText.textContent = isMaintenance ? 'Perlu Maintenance' : 'Baik';
  statusBadge.textContent = isMaintenance ? 'ALERT' : 'NORMAL';
  statusDescription.textContent = isMaintenance
    ? 'Risiko failure terdeteksi. Rekomendasi: lakukan inspeksi terjadwal pada drive, bearing, torque load, dan tool wear.'
    : 'Parameter mesin masih berada pada kondisi aman. Rekomendasi: lanjutkan operasi dan monitoring shift berikutnya.';
  probabilityText.textContent = `${probability}%`;
  riskLevel.textContent = risk;
  actionText.textContent = isMaintenance ? 'INSPECTION' : 'MONITORING';
  lastProbability.textContent = `${probability}%`;
  predictionCount.textContent = sessionState.totalPredictions;

  setStatusTheme(isMaintenance, probability);
  updatePredictionChart(probability);
  animateResult();
}

function renderError(message) {
  statusText.textContent = 'API Error';
  statusBadge.textContent = 'FAULT';
  statusDescription.textContent = message;
  probabilityText.textContent = '0%';
  probabilityBar.style.width = '0%';
  riskLevel.textContent = '-';
  actionText.textContent = 'CHECK API';
  resultCard.className = 'panel result-state idle';
  statusBadge.className = 'status-badge danger';
  animateResult();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setLoading(true);

  const formData = new FormData(form);
  const payload = Object.fromEntries(
    Array.from(formData.entries()).map(([key, value]) => [key, Number(value)])
  );

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();

    if (!response.ok || data.error) {
      throw new Error(data.error || 'Backend tidak mengembalikan hasil valid.');
    }

    renderResult(data);
  } catch (error) {
    renderError(error.message || 'Tidak dapat menghubungi backend Node.js.');
  } finally {
    setLoading(false);
  }
});

predictionCount.textContent = sessionState.totalPredictions;
lastProbability.textContent = `${sessionState.lastProbability}%`;
riskLevel.textContent = sessionState.lastRisk;
createPredictionChart();
animateResult();
