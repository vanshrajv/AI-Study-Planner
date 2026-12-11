const form = document.getElementById("plannerForm");

const statusMessage = document.getElementById("statusMessage");
const generateBtn = document.getElementById("generateBtn");

const calendarGrid = document.getElementById("calendarGrid");
const sessionList = document.getElementById("sessionList");
const monthLabel = document.getElementById("monthLabel");
const selectedDateLabel = document.getElementById("selectedDateLabel");

const STORAGE_KEY = "studyAI_plan_v1";
const COMPLETED_KEY = "studyAI_completed_v1";

let studyPlan = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
let completedSessions = JSON.parse(localStorage.getItem(COMPLETED_KEY) || "[]");

let calendarDate = new Date();
let selectedDate = getToday();

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

document.getElementById("resetBtn").addEventListener("click", () => {

    const confirmed = window.confirm(
        "Reset your study plan, progress, and form?"
    );

    if (!confirmed) {
        return;
    }

    studyPlan = null;
    completedSessions = [];

    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(COMPLETED_KEY);

    form.reset();
    document.getElementById("startDate").value = getToday();
    document.getElementById("hours").value = "4";
    document.getElementById("preference").value = "Balanced";

    calendarDate = new Date();
    selectedDate = getToday();

    renderAll();
    showMessage("Your study plan and progress have been reset.");

});

function getToday() {
    const now = new Date();
    return formatDate(now);
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(studyPlan));
    localStorage.setItem(COMPLETED_KEY, JSON.stringify(completedSessions));
}

function getSessions() {
    return studyPlan?.schedule || [];
}

/* Generate AI study plan */

form.addEventListener("submit", async(event) => {

    event.preventDefault();

    const subjects = document.getElementById("subjects").value.trim();

    const hours = document.getElementById("hours").value;

    const examDate = document.getElementById("examDate").value;

    const preference = document.getElementById("preference").value;

    const startDate = document.getElementById("startDate").value;

    const weakTopics = document.getElementById("weakTopics").value.trim();

    if (!subjects) {
        showMessage("Please enter your subjects.", true);
        return;
    }

    generateBtn.disabled = true;
    generateBtn.textContent = "✦ Creating your plan...";
    showMessage("AI is preparing your personalized study timetable...");

    try {

        const response = await fetch("/api/generate-plan", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                subjects,
                hours,
                exam_date: examDate,
                preference,
                start_date: startDate,
                weak_topics: weakTopics
            })

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to generate study plan.");
        }

        studyPlan = result.plan;
        completedSessions = [];

        saveData();

        selectedDate = getSessions()[0]?.date || getToday();

        calendarDate = new Date(selectedDate + "T12:00:00");

        renderAll();

        showMessage("Your AI study plan has been created successfully!");

    } catch (error) {

        showMessage(error.message, true);

    } finally {

        generateBtn.disabled = false;
        generateBtn.textContent = "✦ Generate AI Study Plan";

    }

});

function showMessage(message, isError = false) {

    statusMessage.textContent = message;

    statusMessage.style.color = isError ? "#e04e65" : "#7558e8";

}

/* Calendar */

function renderCalendar() {

    calendarGrid.innerHTML = "";

    weekdays.forEach(day => {

        const element = document.createElement("div");

        element.className = "calendar-day";
        element.textContent = day;

        calendarGrid.appendChild(element);

    });

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    monthLabel.textContent = calendarDate.toLocaleDateString(
        "en-US", { month: "long", year: "numeric" }
    );

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {

        const empty = document.createElement("div");
        calendarGrid.appendChild(empty);

    }

    for (let day = 1; day <= totalDays; day++) {

        const currentDate = formatDate(new Date(year, month, day));

        const daySessions = getSessions().filter(
            session => session.date === currentDate
        );

        const allCompleted = daySessions.length > 0 &&
            daySessions.every(session => completedSessions.includes(session.id));

        const button = document.createElement("button");

        button.type = "button";
        button.className = "calendar-date";

        button.textContent = day;

        if (currentDate === selectedDate) {
            button.classList.add("selected");
        }

        if (currentDate === getToday()) {
            button.classList.add("today");
        }

        if (daySessions.length) {
            button.classList.add("has-session");
        }

        if (allCompleted) {
            button.classList.add("completed-date");
        }

        button.addEventListener("click", () => {

            selectedDate = currentDate;

            renderCalendar();
            renderSessions();

        });

        calendarGrid.appendChild(button);

    }

}

document.getElementById("prevMonth").addEventListener("click", () => {

    calendarDate.setMonth(calendarDate.getMonth() - 1);

    renderCalendar();

});

document.getElementById("nextMonth").addEventListener("click", () => {

    calendarDate.setMonth(calendarDate.getMonth() + 1);

    renderCalendar();

});

/* Display sessions */

function renderSessions() {

    const sessions = getSessions().filter(
        session => session.date === selectedDate
    );

    selectedDateLabel.textContent = new Date(
        selectedDate + "T12:00:00"
    ).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric"
    });

    sessionList.innerHTML = "";

    if (!sessions.length) {

        sessionList.innerHTML = `
            <p class="empty-state">
                No study sessions scheduled for this day.
                Generate a study plan to add sessions.
            </p>
        `;

        return;

    }

    sessions.forEach(session => {

        const isCompleted = completedSessions.includes(session.id);

        const item = document.createElement("div");

        item.className = "session-item";

        if (isCompleted) {
            item.classList.add("completed");
        }

        item.innerHTML = `
            <div class="session-meta">
                <span>${escapeHTML(session.start_time)} - ${escapeHTML(session.end_time)}</span>
                <span>${escapeHTML(session.duration_minutes)} min</span>
            </div>

            <h3>${escapeHTML(session.subject)}</h3>

            <p><strong>Topic:</strong> ${escapeHTML(session.topic)}</p>

            <p>${escapeHTML(session.activity)}</p>

            <button
                class="complete-btn"
                type="button"
                data-session-id="${escapeHTML(session.id)}"
                ${isCompleted ? "disabled" : ""}
            >
                ${isCompleted ? "✓ Completed" : "Mark as completed"}
            </button>
        `;

        item.querySelector(".complete-btn").addEventListener("click", () => {

            markCompleted(session.id);

        });

        sessionList.appendChild(item);

    });

}

/* Complete session */

function markCompleted(sessionId) {

    if (!completedSessions.includes(sessionId)) {

        completedSessions.push(sessionId);

        saveData();

        renderAll();

    }

}

/* Dashboard statistics */

function updateStatistics() {

    const sessions = getSessions();

    const total = sessions.length;

    const completed = sessions.filter(
        session => completedSessions.includes(session.id)
    ).length;

    const totalMinutes = sessions.reduce(
        (sum, session) => sum + Number(session.duration_minutes || 0),
        0
    );

    const percentage = total ?
        Math.round((completed / total) * 100) :
        0;

    document.getElementById("totalSessions").textContent = total;

    document.getElementById("completedSessions").textContent = completed;

    document.getElementById("studyHours").textContent =
        (totalMinutes / 60).toFixed(1) + "h";

    document.getElementById("progressPercent").textContent =
        percentage + "%";

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% completed";

    document.getElementById("progressCount").textContent =
        `${completed} / ${total} sessions`;

}

/* Render everything */

function renderAll() {

    renderCalendar();
    renderSessions();
    updateStatistics();

}

/* Initialize */

document.getElementById("startDate").value = getToday();

if (studyPlan && Array.isArray(studyPlan.schedule)) {

    renderAll();

} else {

    renderAll();

}