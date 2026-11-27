
const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const sendButton = document.getElementById("sendButton");

let isSending = false;

// ADICIONAR MENSAGENS NA TELA
function addMessage(text, type) {
    const div = document.createElement("div");

    div.className = "message " + type;
    div.textContent = text;

    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;

    return div;
}

// ENVIAR MENSAGEM PARA A MILIS
async function sendMessage() {
    const message = input.value.trim();

    if (!message || isSending) return;

    isSending = true;
    sendButton.disabled = true;

    // Esconde a apresentação inicial
    welcome.style.display = "none";

    // Mostra a mensagem do usuário
    addMessage(message, "user");

    input.value = "";
    input.style.height = "auto";

    // Indicador de resposta
    const loading = addMessage(
        "MILIS está pensando...",
        "assistant"
    );

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Erro na comunicação com a MILIS."
            );
        }

        loading.textContent = data.response;

    } catch (error) {
        loading.textContent =
            "Não consegui responder: " + error.message;

    } finally {
        isSending = false;
        sendButton.disabled = false;
        input.focus();
        messages.scrollTop = messages.scrollHeight;
    }
}

// INICIAR UMA NOVA CONVERSA
function newChat() {
    if (isSending) return;

    messages.replaceChildren();

    // IMPORTANTE: mantém o layout flexível
    welcome.style.display = "flex";

    input.value = "";
    input.style.height = "auto";
    input.focus();
}

// SUGESTÕES DA TELA INICIAL
function suggest(text) {
    if (isSending) return;

    input.value = text;
    sendMessage();
}

// ENTER ENVIA / SHIFT + ENTER QUEBRA LINHA
input.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

// AJUSTE AUTOMÁTICO DA ALTURA DO CAMPO
input.addEventListener("input", function() {
    input.style.height = "auto";

    input.style.height =
        Math.min(input.scrollHeight, 140) + "px";
});
