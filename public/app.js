const socket = io();

const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");

function sendMessage() {
    const msg = input.value.trim();

    if (!msg) return;

    socket.emit("chat message", msg);

    input.value = "";
}

sendBtn.addEventListener("click", sendMessage);

input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        sendMessage();
    }
});

socket.on("chat message", (msg) => {
    const div = document.createElement("div");

    div.className = "message";
    div.textContent = msg;

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;
});
