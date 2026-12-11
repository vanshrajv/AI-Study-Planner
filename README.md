# 🎓 AI Study Planner

An intelligent and interactive **AI Study Planner** that helps students organize their studies, generate personalized timetables, manage study sessions, and track academic progress using Artificial Intelligence.

Built with **Python, Flask, HTML, CSS, JavaScript, and Groq API**.

## ✨ Features

- 🤖 **AI-Powered Study Planning** – Generate personalized study schedules using Groq AI.
- 📅 **Interactive Calendar** – View and manage study sessions by date.
- 📊 **Progress Tracking** – Monitor completed sessions and overall progress.
- ⏱️ **Study Hours Management** – Plan your daily study time.
- 📚 **Subject Management** – Add multiple subjects and weak topics.
- 🎯 **Personalized Learning** – Choose balanced, intensive, revision-focused, or practice-focused plans.
- ✅ **Session Completion** – Mark study sessions as completed.
- 💾 **Local Storage** – Save your plan and completion status in the browser.
- 🎨 **Modern Dashboard** – Responsive UI with animations and a premium purple theme.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework and API |
| Groq API | AI-powered study plan generation |
| HTML5 | Website structure |
| CSS3 | Styling and animations |
| JavaScript | Frontend functionality |
| LocalStorage | Browser-side data persistence |

## 📁 Project Structure

```text
AI-Study-Planner/
│
├── app.py
├── ai_engine.py
├── requirements.txt
├── .env
├── .env.example
├── .gitignore
├── README.md
│
├── templates/
│   └── index.html
│
└── static/
    ├── css/
    │   └── style.css
    │
    └── js/
        └── script.js
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/AI-Study-Planner.git
```

### 2. Open the Project Folder

```bash
cd AI-Study-Planner
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

### 4. Activate Virtual Environment

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

**Windows CMD:**

```cmd
venv\Scripts\activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Configure Environment Variables

Create a `.env` file in the root directory.

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
FLASK_SECRET_KEY=your_generated_secret_key
```

Get your API key from:

https://console.groq.com/keys

### 7. Run the Application

```bash
python app.py
```

Open your browser:

```text
http://127.0.0.1:5000
```

## 🧠 How It Works

1. Enter your subjects.
2. Select your available daily study hours.
3. Enter your examination date.
4. Add your weak topics.
5. Select your preferred study style.
6. Click **Generate AI Study Plan**.
7. Groq AI generates a personalized seven-day timetable.
8. Track your sessions and mark completed activities.
9. Monitor your progress through the dashboard.

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| GROQ_API_KEY | Your Groq API key |
| GROQ_MODEL | Groq model ID |
| FLASK_SECRET_KEY | Flask application secret key |

**Security:** Never upload your `.env` file or expose your API key on GitHub. The `.gitignore` file excludes it from version control.

## 🚀 Future Improvements

- User registration and login.
- Database integration using MongoDB.
- AI-generated revision notes.
- Study reminders and notifications.
- Weekly and monthly performance reports.
- Multiple study plan management.
- Downloadable PDF study timetable.

## 👨‍💻 Developer

**Vansh Raj**

B.Tech – Computer Science and Engineering

GitHub: [@Vanshrajv](https://github.com/Vanshrajv)

## 📄 License

This project is licensed under the MIT License.

---

⭐ If you find this project useful, consider giving it a star on GitHub!

**Study Smart. Stay Consistent. Achieve More.**
