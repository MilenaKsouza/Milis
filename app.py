
from flask import Flask, render_template, request, jsonify
import urllib.request
import urllib.error
import json

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"error": "Digite uma mensagem."}), 400

    payload = {
        "model": "llama3.2:3b",
        "messages": [
            {
                "role": "system",
                "content": (
                    "Você é MILIS, uma assistente virtual inteligente, "
                    "educada, amigável e objetiva. "
                    "Responda sempre em português."
                )
            },
            {
                "role": "user",
                "content": message
            }
        ],
        "stream": False
    }

    try:
        body = json.dumps(payload).encode("utf-8")

        req = urllib.request.Request(
            "http://localhost:11434/api/chat",
            data=body,
            headers={"Content-Type": "application/json"},
            method="POST"
        )

        with urllib.request.urlopen(req, timeout=120) as response:
            result = json.loads(response.read().decode("utf-8"))

        return jsonify({
            "response": result["message"]["content"]
        })

    except urllib.error.URLError as error:
        print("Erro ao conectar com Ollama:", error)
        return jsonify({
            "error": "Não consegui conectar à inteligência artificial. Verifique se o Ollama está aberto."
        }), 500

    except Exception as error:
        print("Erro:", error)
        return jsonify({
            "error": "Ocorreu um erro ao processar sua mensagem."
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
