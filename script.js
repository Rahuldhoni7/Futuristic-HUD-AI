const chatBox = document.getElementById("chat-box");
const input = document.getElementById("user-input");

async function sendMessage() {
  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage("user", userMessage);
  input.value = "";

  const botMessageElement = appendMessage("bot", "⏳ Processing...");

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage })
    });

    const data = await response.json();

    if (data.message) {
      botMessageElement.textContent = `🤖 ${data.message}`;
    } else {
      botMessageElement.textContent = "⚠️ No response from model.";
    }

  } catch (err) {
    console.error(err);
    botMessageElement.textContent = "❌ Error connecting to server.";
  }
}

function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.className = `message ${sender}`;
  msg.textContent = sender === "user" ? text : `JARVIS: ${text}`;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});
