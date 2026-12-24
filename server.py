
from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
from dotenv import load_dotenv
import os

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

app = Flask(__name__, static_folder=".", static_url_path="")
CORS(app)

@app.route("/")
def home():
    return app.send_static_file("index.html")

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key not found in .env")

client = genai.Client(api_key=api_key)


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    question = data.get("message", "").strip()

    if not question:
        return jsonify({"reply": "Please enter a message."}), 400

    try:
        prompt = f"""
You are Nirdosh's portfolio AI assistant.
Answer politely and naturally.
Nirdosh is a BSc CSIT student from Nepal.
He is interested in programming, technology and web development.

Visitor's question: {question}
"""

        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt
        )

        reply = response.text or "I could not generate a response."
        return jsonify({"reply": reply})
    except Exception as e:
        print("Gemini Error:", repr(e))
        return jsonify({
            "reply": "Sorry, I am having trouble right now."
        }), 500

if __name__ == "__main__":
    print("Starting Flask server...")
    app.run(host="0.0.0.0", port=5000, debug=False)