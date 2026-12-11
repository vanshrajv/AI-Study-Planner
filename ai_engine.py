import json
import os
from datetime import date, timedelta
from groq import Groq

def get_model():
    configured_model = os.getenv(
        "GROQ_MODEL",
        "openai/gpt-oss-20b"
    )
    return "-".join(configured_model.strip().lower().split())


def _fallback_plan(data):

    subjects = data["subjects"]
    hours = float(data["hours"])

    minutes = int(hours * 60)

    sessions = max(
        1,
        min(len(subjects), minutes // 50)
    )

    per_session = max(
        25,
        minutes // sessions
    )

    start = date.fromisoformat(
        data["start_date"]
    )

    schedule = []

    start_minutes = 9 * 60

    for i in range(sessions):

        subject = subjects[i % len(subjects)]

        begin = start_minutes + i * (
            per_session + 10
        )

        end = begin + per_session

        day = start + timedelta(
            days=i // sessions
        )

        schedule.append({
            "id": f"fallback-{i+1}",
            "date": day.isoformat(),
            "start_time": f"{begin//60:02d}:{begin%60:02d}",
            "end_time": f"{end//60:02d}:{end%60:02d}",
            "subject": subject,
            "topic": "Review key concepts",
            "activity": "Study concepts and solve practice questions",
            "duration_minutes": per_session,
            "type": "Study"
        })

    return {
        "title": "Your personalized study plan",
        "overview": "A starter timetable has been created.",
        "schedule": schedule,
        "tips": [
            "Study in focused sessions.",
            "Take a short break between sessions.",
            "Review difficult topics again tomorrow."
        ],
        "revision_plan": [
            "Spend 15 minutes recalling what you learned.",
            "Mark topics that need more practice."
        ]
    }


def generate_study_plan(data):

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError(
            "GROQ_API_KEY is missing. Add your Groq key to .env."
        )

    client = Groq(api_key=api_key)

    today = data["start_date"]

    prompt = f"""
Create a realistic 7-day study plan in JSON.

Student details:
- Subjects: {", ".join(data["subjects"])}
- Available study time each day: {data["hours"]} hours
- Exam date: {data["exam_date"]}
- Weak topics: {data["weak_topics"]}
- Preference: {data["preference"]}
- First day of plan: {today}

Requirements:
- Create 2 to 4 focused sessions per day.
- Distribute subjects fairly.
- Prioritize weak topics.
- Use 24-hour HH:MM times.
- Every date must be YYYY-MM-DD.
- Create seven consecutive days.
- duration_minutes must be between 20 and 120.
- type must be Study, Practice, Revision, or Mock Test.

Return ONLY JSON with this structure:

{{
 "title":"string",
 "overview":"string",
 "schedule":[
  {{
   "id":"s1",
   "date":"YYYY-MM-DD",
   "start_time":"09:00",
   "end_time":"10:00",
   "subject":"string",
   "topic":"string",
   "activity":"string",
   "duration_minutes":60,
   "type":"Study"
  }}
 ],
 "tips":["string"],
 "revision_plan":["string"]
}}
"""

    try:

        completion = client.chat.completions.create(

            model=get_model(),

            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are an expert academic coach. "
                        "Follow the requested JSON schema exactly. "
                        "Never add markdown fences."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],

            response_format={
                "type": "json_object"
            },

            temperature=0.35,
            max_completion_tokens=4000,
            timeout=45
        )

        raw = (
            completion.choices[0].message.content
            or "{}"
        )

        plan = json.loads(raw)

        if (
            not isinstance(plan, dict)
            or not isinstance(plan.get("schedule"), list)
        ):
            raise ValueError(
                "The AI returned an invalid timetable."
            )

        clean = []

        for i, item in enumerate(plan["schedule"][:50]):

            if not isinstance(item, dict):
                continue

            try:

                day = date.fromisoformat(
                    str(item.get("date", today))[:10]
                )

                start = str(
                    item.get("start_time", "09:00")
                )[:5]

                end = str(
                    item.get("end_time", "10:00")
                )[:5]

                sh, sm = map(int, start.split(":"))
                eh, em = map(int, end.split(":"))

                if not (
                    0 <= sh <= 23
                    and 0 <= sm <= 59
                    and 0 <= eh <= 23
                    and 0 <= em <= 59
                ):
                    continue

                duration = int(
                    item.get("duration_minutes", 60)
                )

                duration = max(
                    20,
                    min(duration, 180)
                )

            except (ValueError, TypeError):
                continue

            clean.append({
                "id": str(
                    item.get("id") or f"session-{i+1}"
                )[:40],

                "date": day.isoformat(),

                "start_time": start,
                "end_time": end,

                "subject": str(
                    item.get("subject", "Study")
                )[:80],

                "topic": str(
                    item.get("topic", "")
                )[:180],

                "activity": str(
                    item.get("activity", "")
                )[:240],

                "duration_minutes": duration,

                "type": str(
                    item.get("type", "Study")
                )[:30]
            })

        if not clean:
            raise ValueError(
                "The AI did not return valid study sessions."
            )

        plan["schedule"] = clean

        plan["title"] = str(
            plan.get("title", "Your study plan")
        )[:100]

        plan["overview"] = str(
            plan.get("overview", "")
        )[:500]

        plan["tips"] = [
            str(x)[:220]
            for x in plan.get("tips", [])[:8]
        ]

        plan["revision_plan"] = [
            str(x)[:220]
            for x in plan.get("revision_plan", [])[:8]
        ]

        return plan

    except Exception as exc:

        raise RuntimeError(
            f"Groq could not generate the plan: {exc}"
        ) from exc