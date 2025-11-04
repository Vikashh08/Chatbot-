let prompt = document.querySelector("#prompt");
let submitbtn = document.querySelector("#submit");
let chatContainer = document.querySelector(".chat-container");
let imagebtn = document.querySelector("#image");
let image = document.querySelector("#image img");
let imageinput = document.querySelector("#image input");

function typeText(element, text, callback) {
    const lines = text.replace(/\*/g, "").split('\n'); // Remove all asterisks and split by line
    let currentLine = 0;

    element.innerHTML = ""; // Clear existing content

    function typeLine() {
        if (currentLine >= lines.length) {
            if (callback) callback();
            return;
        }

        const lineContainer = document.createElement("div");
        lineContainer.style.marginBottom = "10px"; // space between lines
        element.appendChild(lineContainer);

        const words = lines[currentLine].split(" ");
        let wordIndex = 0;

        const wordInterval = setInterval(() => {
            if (wordIndex < words.length) {
                lineContainer.innerHTML += words[wordIndex] + " ";
                wordIndex++;

                // Auto-scroll to bottom as new words are added
                element.scrollIntoView({ behavior: "smooth", block: "end" });
            } else {
                clearInterval(wordInterval);
                currentLine++;
                setTimeout(typeLine, 300); // delay between lines
            }
        }, 10); // typing speed per word
    }

    typeLine(); // start typing
}



const API_Url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyBbjFg4TcOvNAtzxjVC7ShHbHrYcqk8XkA";

let user = {
    message: null,
    file: {
        mime_type: null,
        data: null
    }
};

let isVoiceEnabled = true;
let selectedVoice = null;

// Get available voices and set preferred one
window.speechSynthesis.onvoiceschanged = () => {
    const voices = speechSynthesis.getVoices();

    // Force selection of a female-sounding voice (Google or system)
    selectedVoice = voices.find(v => v.name.includes("Google UK English Female"))
                 || voices.find(v => v.name.includes("Google US English"))
                 || voices.find(v => v.name.includes("Samantha")) // macOS
                 || voices.find(v => v.name.includes("Zira"))     // Windows
                 || voices.find(v => v.lang === "en-US")
                 || voices[0];
};


// Function to speak text
function speakText(text) {
    if (!isVoiceEnabled || !text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB"; // You can change this (like "en-US", "hi-IN", etc.)
    utterance.rate = 1.5;
    utterance.pitch = 1;

    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
}

async function generateResponse(aiChatBox) {
    let text = aiChatBox.querySelector(".ai-chat-area");

    let RequestOption = {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            "contents": [{
                "parts": [
                    { "text": user.message },
                    ...(user.file.data ? [{ "inline_data": user.file }] : [])
                ]
            }]
        })
    };

    try {
        let response = await fetch(API_Url, RequestOption);
        let data = await response.json();
        let apiResponse = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1").trim();

        // 👇 Typing effect
        typeText(text, apiResponse, () => {
            if (isVoiceEnabled) {
                speakText(apiResponse);
            }
            
        });

    } catch (error) {
        console.log(error);
    } finally {
        chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" });
        image.src = `picture.png`;
        image.classList.remove("choose");
        user.file = {};
    }
}

 

function createChatBox(html, classes) {
    let div = document.createElement("div");
    div.innerHTML = html;
    div.classList.add(classes);
    return div;
}

function handlechatResponse(UserMessage) {
    user.message = UserMessage;
    let html = ` 
        <img src="/meditation_1303618.png" alt="" id="userImage" width="7%">
        <div class="user-chat-area">
            ${user.message}
            ${user.file.data ? `<img src="data:${user.file.mime_type};base64,${user.file.data}" class="chooseimg"/>` : ""}
        </div>`;

    prompt.value = "";
    let userChatBox = createChatBox(html, "user-chat-box");
    chatContainer.append(userChatBox);
    chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: "smooth" });

    setTimeout(() => {
        let html = `<img src="/mandala-15574331-unscreen.gif" alt="" id="aiImage" width="7%" padding="0" margin="0">
            <div class="ai-chat-area">
            <div class="typing-indicator">
                <div class="typing-circle"></div>
                <div class="typing-circle"></div>
                <div class="typing-circle"></div>
                <div class="typing-shadow"></div>
                <div class="typing-shadow"></div>
                <div class="typing-shadow"></div>
            </div>
        </div>`;
        let aiChatBox = createChatBox(html, "ai-chat-box");
        chatContainer.appendChild(aiChatBox);
        generateResponse(aiChatBox);
    }, 600);
}

// Event Listeners
prompt.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        handlechatResponse(prompt.value);
    }
});

submitbtn.addEventListener("click", () => {
    handlechatResponse(prompt.value);
});

imageinput.addEventListener("change", () => {
    const file = imageinput.files[0];
    if (!file) return;
    let reader = new FileReader();
    reader.onload = (e) => {
        let base64string = e.target.result.split(",")[1];
        user.file = {
            mime_type: file.type,
            data: base64string
        };
        image.src = `data:${user.file.mime_type};base64,${user.file.data}`;
        image.classList.add("choose");
    };
    reader.readAsDataURL(file);
});

imagebtn.addEventListener("click", () => {
    imagebtn.querySelector("input").click();
});

const voiceBtn = document.getElementById("toggle-voice");
// let isVoiceEnabled = true;

voiceBtn.addEventListener("click", () => {
  isVoiceEnabled = !isVoiceEnabled;
  voiceBtn.classList.toggle("muted", !isVoiceEnabled);
});


