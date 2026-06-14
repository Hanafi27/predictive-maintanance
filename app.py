from flask import Flask, request, jsonify
import joblib
import numpy as np
from pathlib import Path

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent

# Load model & scaler from project directory so the app works after cloning.
knn_model = joblib.load(BASE_DIR / 'knn_pm_model_1_9_0.pkl')
scaler = joblib.load(BASE_DIR / 'scaler_pm_1_9_0.pkl')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        features_order = ['Rotational speed [rpm]', 'Torque [Nm]',
                          'Air temperature [K]', 'Process temperature [K]', 'Tool wear [min]']
        input_data = np.array([data[feat] for feat in features_order]).reshape(1, -1)
        input_scaled = scaler.transform(input_data)
        prediction = knn_model.predict(input_scaled)
        probability = knn_model.predict_proba(input_scaled).tolist()
        return jsonify({'prediction': int(prediction[0]), 'probability': probability})
    except Exception as e:
        return jsonify({'error': str(e)})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
