const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const FLASK_API_URL = process.env.FLASK_API_URL || 'http://127.0.0.1:5000/predict';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

const requiredFields = [
  'Rotational speed [rpm]',
  'Torque [Nm]',
  'Air temperature [K]',
  'Process temperature [K]',
  'Tool wear [min]'
];

function normalizeProbability(probability, prediction) {
  if (!Array.isArray(probability)) {
    return { raw: probability, maintenanceProbability: prediction === 1 ? 100 : 0 };
  }

  const firstRow = Array.isArray(probability[0]) ? probability[0] : probability;
  const maintenanceScore = Number(firstRow[1] ?? firstRow[0] ?? 0);

  return {
    raw: probability,
    maintenanceProbability: Math.round(Math.max(0, Math.min(1, maintenanceScore)) * 100)
  };
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', flaskApiUrl: FLASK_API_URL });
});

app.post('/predict', async (req, res) => {
  try {
    const payload = req.body || {};
    const missingFields = requiredFields.filter((field) => payload[field] === undefined || payload[field] === '');

    if (missingFields.length > 0) {
      return res.status(400).json({
        error: 'Payload belum lengkap.',
        missingFields
      });
    }

    const flaskResponse = await fetch(FLASK_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const flaskData = await flaskResponse.json();

    if (!flaskResponse.ok || flaskData.error) {
      return res.status(flaskResponse.status || 502).json({
        error: flaskData.error || 'Flask API gagal memproses prediksi.'
      });
    }

    const prediction = Number(flaskData.prediction);
    const probability = normalizeProbability(flaskData.probability, prediction);

    res.json({
      prediction,
      status: prediction === 1 ? 'Perlu Maintenance' : 'Baik',
      probability: probability.raw,
      maintenanceProbability: probability.maintenanceProbability,
      source: 'Flask KNN API'
    });
  } catch (error) {
    res.status(502).json({
      error: 'Tidak dapat terhubung ke Flask API.',
      detail: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Predictive Maintenance backend running at http://localhost:${PORT}`);
  console.log(`Forwarding predictions to ${FLASK_API_URL}`);
});
