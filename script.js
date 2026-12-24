
// Wait until page loads
document.addEventListener("DOMContentLoaded", function () {

    // Section reveal animation
    const sections = document.querySelectorAll(".section");

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("show");
            }
        });
    }, {
        threshold: 0.15
    });

    sections.forEach(function (section) {
        section.classList.add("reveal");
        observer.observe(section);
    });

});


// Open and close chatbot
function toggleChat() {
    const chatWindow = document.getElementById("chatWindow");

    if (chatWindow) {
        chatWindow.classList.toggle("active");
    }
}


// Send message to Gemini through Flask
async function sendMessage() {

    const input = document.getElementById("userInput");
    const messages = document.getElementById("chatMessages");

    if (!input || !messages) return;

    const question = input.value.trim();

    if (!question) return;

    // Show user's message
    const userDiv = document.createElement("div");
    userDiv.className = "user-message";
    userDiv.textContent = question;
    messages.appendChild(userDiv);

    input.value = "";
    input.disabled = true;

    // Show loading message
    const loadingDiv = document.createElement("div");
    loadingDiv.className = "bot-message";
    loadingDiv.textContent = "Typing...";
    messages.appendChild(loadingDiv);

    messages.scrollTop = messages.scrollHeight;

    try {

        const response = await fetch("http://127.0.0.1:5000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: question
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.reply || "Server error");
        }

        loadingDiv.textContent = data.reply || "No reply received.";

    } catch (error) {

        console.error("Chatbot Error:", error);

        loadingDiv.textContent =
            "Sorry, I couldn't connect to AI. Please try again.";

    } finally {

        input.disabled = false;
        input.focus();
        messages.scrollTop = messages.scrollHeight;

    }
}
