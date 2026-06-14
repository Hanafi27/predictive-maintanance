const axios = require('axios');

// Payload contoh
const payload = {
    "Rotational speed [rpm]": 1500,
    "Torque [Nm]": 40,
    "Air temperature [K]": 300,
    "Process temperature [K]": 310,
    "Tool wear [min]": 100
};

// URL Flask API
const url = 'http://127.0.0.1:5000/predict';

// POST request
axios.post(url, payload)
     .then(response => {
         console.log("Prediksi KNN:", response.data);
     })
     .catch(error => {
         console.error("Error:", error.message);
     });