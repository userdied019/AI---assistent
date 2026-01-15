from flask import Flask, request, jsonify
from flask_cors import CORS
import openai

app = Flask(__name__)
CORS(app)

openai.api_key = "YOUR_OPENAI_API_KEY"

@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    message = data.get("message", "")
    name = data.get("name", "OYEE")
    history = data.get("history", [])

    messages = [
        {
            "role": "system",
            "content": f"You are a friendly female AI assistant named {name}. Talk like a caring human."
        }
    ]

    for h in history[-6:]:
        messages.append({"role": "user", "content": h})

    messages.append({"role": "user", "content": message})

    response = openai.ChatCompletion.create(
        model="gpt-3.5-turbo",
        messages=messages
    )

    reply = response.choices[0].message.content.strip()
    return jsonify({"reply": reply})

if __name__ == "__main__":
    app.run(port=5000, debug=True)
