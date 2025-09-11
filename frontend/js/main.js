document.addEventListener("DOMContentLoaded", () => {
    const socket = io("http://localhost:8000");

    const generateBtn = document.getElementById("generate-btn");
    const requirementInput = document.getElementById("requirement-input");
    const logMessages = document.getElementById("log-messages");
    const resultCode = document.getElementById("result-code");

    // --- Socket.IO Event Listeners ---
    socket.on("connect", () => {
        console.log("Connected to server");
        addLogMessage("Connected to the CrewCodeGen server.");
    });

    socket.on("disconnect", () => {
        console.log("Disconnected from server");
        addLogMessage("Disconnected from the server.");
    });

    socket.on("log", (data) => {
        addLogMessage(data.data);
    });

    socket.on("result", (data) => {
        displayResult(data.data);
    });

    // --- DOM Event Listeners ---
    generateBtn.addEventListener("click", () => {
        const requirement = requirementInput.value.trim();
        if (requirement) {
            // Clear previous logs and results
            logMessages.innerHTML = "";
            resultCode.textContent = "";

            addLogMessage("Sending requirement to the crew...");
            socket.emit("start_generation", { requirement });
        } else {
            alert("Please enter a software requirement.");
        }
    });

    // --- Helper Functions ---
    function addLogMessage(message) {
        const logEntry = document.createElement("div");
        logEntry.className = "log-entry";
        logEntry.textContent = message;
        logMessages.appendChild(logEntry);
        // Scroll to the bottom
        logMessages.scrollTop = logMessages.scrollHeight;
    }

    function displayResult(result) {
        addLogMessage("Final result received.");
        resultCode.textContent = JSON.stringify(result, null, 2);
    }
});
