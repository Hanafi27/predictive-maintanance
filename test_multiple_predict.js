// test_multiple_predict.js
const axios = require('axios');

// Daftar payload untuk test beberapa kondisi
const payloads = [
    {
        "Rotational speed [rpm]": 1500,
        "Torque [Nm]": 40,
        "Air temperature [K]": 300,
        "Process temperature [K]": 310,
        "Tool wear [min]": 100
    },
    {
        "Rotational speed [rpm]": 1600,
        "Torque [Nm]": 50,
        "Air temperature [K]": 302,
        "Process temperature [K]": 312,
        "Tool wear [min]": 180
    },
    {
        "Rotational speed [rpm]": 1800,
        "Torque [Nm]": 65,
        "Air temperature [K]": 304,
        "Process temperature [K]": 313,
        "Tool wear [min]": 240
    },
    {
        "Rotational speed [rpm]": 2000,
        "Torque [Nm]": 70,
        "Air temperature [K]": 305,
        "Process temperature [K]": 314,
        "Tool wear [min]": 250
    }
];

// URL Flask API
const url = 'http://127.0.0.1:5000/predict';

// Fungsi untuk mengirim payload dan menampilkan hasil
async function testPredictions() {
    for (let i = 0; i < payloads.length; i++) {
        const payload = payloads[i];
        console.log(`\nPayload ${i+1}:`);
        console.log(payload);
        try {
            const response = await axios.post(url, payload);
            console.log("Prediksi KNN:", response.data);
        } catch (error) {
            console.error("Error:", error.message);
        }
    }
}

// Jalankan test
testPredictions();