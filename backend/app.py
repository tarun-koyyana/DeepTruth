from flask import Flask, request, jsonify
import numpy as np
from tensorflow.keras.models import load_model
from PIL import Image
import io
import os
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# =============================
# LOAD MODEL
# =============================
model_path = os.path.join("model", "DeepTruth_Hybrid.keras")
model = load_model(model_path)
print("Model Loaded Successfully")

classes = ["Fake", "Real"]

# =============================
# TEMP USER DATABASE
# =============================
users = {}

# =============================
# IMAGE PREPROCESS
# =============================
def preprocess_image(image):
    image = image.resize((224, 224))
    image = np.array(image).astype("float32")
    image = image / 255.0
    image = np.expand_dims(image, axis=0)
    return image

# =============================
# HOME ROUTE
# =============================
@app.route("/")
def home():
    return "DeepTruth API Running 🚀"

# =============================
# SIGNUP API
# =============================
@app.route("/signup", methods=["POST"])
def signup():
    data = request.json

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Missing fields"}), 400

    if email in users:
        return jsonify({"error": "User already exists"}), 400

    users[email] = password
    print("Users:", users)

    return jsonify({"message": "Signup successful"})

# =============================
# LOGIN API
# =============================
@app.route("/login", methods=["POST"])
def login():
    data = request.json

    email = data.get("email")
    password = data.get("password")

    if email not in users:
        return jsonify({"error": "User not found"}), 404

    if users[email] != password:
        return jsonify({"error": "Wrong password"}), 401

    return jsonify({"message": "Login success"})

# =============================
# PREDICTION API
# =============================
@app.route("/predict", methods=["POST"])
def predict():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file uploaded"})

        file = request.files["file"]
        image = Image.open(io.BytesIO(file.read())).convert("RGB")

        processed = preprocess_image(image)
        preds = model.predict(processed)[0]

        print("Prediction:", preds)

        # Softmax model
        if len(preds) == 2:
            index = np.argmax(preds)
            label = classes[index]
            confidence = float(preds[index])

        # Sigmoid model
        else:
            prob = preds[0]
            label = classes[1] if prob > 0.5 else classes[0]
            confidence = float(prob if prob > 0.5 else 1 - prob)

        return jsonify({
            "prediction": label,
            "confidence": round(confidence * 100, 2)
        })

    except Exception as e:
        return jsonify({"error": str(e)})

# =============================
# RUN SERVER
# =============================
if __name__ == "__main__":
    app.run(debug=True)
