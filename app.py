import os
from datetime import date
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from ai_engine import generate_study_plan

load_dotenv()

app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv(
    "FLASK_SECRET_KEY",
    "dev-only-change-me"
)

app.config["MAX_CONTENT_LENGTH"] = 32 * 1024


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/api/generate-plan")
def api_generate_plan():

    data = request.get_json(silent=True) or {}

    subjects = data.get("subjects", "")

    if not isinstance(subjects, str) or not subjects.strip():
        return jsonify(
            error="Please enter at least one subject."
        ), 400

    subject_list = [
        s.strip()
        for s in subjects.replace("\n", ",").split(",")
        if s.strip()
    ]

    if not 1 <= len(subject_list) <= 12:
        return jsonify(
            error="Please enter between 1 and 12 subjects."
        ), 400

    try:
        hours = float(data.get("hours", 4))

        if not 1 <= hours <= 12:
            raise ValueError

    except (TypeError, ValueError):
        return jsonify(
            error="Daily study hours must be between 1 and 12."
        ), 400

    exam_date = str(data.get("exam_date", ""))[:10]

    if exam_date:
        try:
            date.fromisoformat(exam_date)
        except ValueError:
            return jsonify(
                error="Please provide a valid exam date."
            ), 400

    weak_topics = str(
        data.get("weak_topics", "")
    )[:1200]

    preference = str(
        data.get("preference", "Balanced")
    )[:40]

    start_date = str(
        data.get("start_date", date.today().isoformat())
    )[:10]

    try:
        date.fromisoformat(start_date)
    except ValueError:
        start_date = date.today().isoformat()

    try:
        plan = generate_study_plan({
            "subjects": subject_list,
            "hours": hours,
            "exam_date": exam_date or "Not specified",
            "weak_topics": weak_topics or "Not specified",
            "preference": preference,
            "start_date": start_date
        })

        return jsonify(
            success=True,
            plan=plan
        )

    except RuntimeError as exc:
        return jsonify(error=str(exc)), 502

    except Exception:
        app.logger.exception(
            "Unexpected plan generation error"
        )

        return jsonify(
            error="Something went wrong while creating the plan."
        ), 500


@app.get("/api/health")
def health():

    return jsonify(
        status="ok",
        groq_configured=bool(os.getenv("GROQ_API_KEY"))
    )


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )