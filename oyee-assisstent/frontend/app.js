const chat = document.getElementById("chat");
const micBtn = document.getElementById("micBtn");
const title = document.getElementById("title");
const modal = document.getElementById("nameModal");

const synth = window.speechSynthesis;

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
  alert("Speech Recognition not supported. Use Google Chrome.");
}

const recognition = new SpeechRecognition();
recognition.lang = "en-US";
recognition.continuous = false;
recognition.interimResults = false;

let assistantName = localStorage.getItem("assistantName");

if (!assistantName) {
  modal.style.display = "block";
} else {
  title.innerText = assistantName;
}

function saveName() {
  const name = document.getElementById("nameInput").value.trim();
  if (!name) return;
  assistantName = name;
  localStorage.setItem("assistantName", name);
  title.innerText = name;
  modal.style.display = "none";
  speak(`Hello, I am ${name}`);
}

function openSettings() {
  modal.style.display = "block";
}

function speak(text) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.pitch = 1.1;
  u.rate = 1;
  synth.cancel();
  synth.speak(u);
}

micBtn.onclick = () => {
  recognition.start();
};

recognition.onstart = () => {
  micBtn.innerText = "🎙️";
};

recognition.onend = () => {
  micBtn.innerText = "🎤";
};

recognition.onerror = (e) => {
  console.error("Mic error:", e.error);
  alert("Microphone error: " + e.error);
};

recognition.onresult = async (e) => {
  const userText = e.results[0][0].transcript;
  chat.innerHTML += `<p><b>You:</b> ${userText}</p>`;

  const reply = await askAI(userText);
  chat.innerHTML += `<p><b>${assistantName}:</b> ${reply}</p>`;
  speak(reply);
};

async function askAI(text) {
  const res = await fetch("http://127.0.0.1:5000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: text,
      name: assistantName || "OYEE"
    })
  });

  const data = await res.json();
  return data.reply;
}
