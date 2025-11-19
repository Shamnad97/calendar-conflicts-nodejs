📅 Calendar Conflict Detection API

A Node.js RESTful API designed to detect scheduling conflicts and suggest alternative meeting times.
This application demonstrates strong understanding of REST API design, time interval logic, buffer handling, and clean backend architecture.

🚀 Features
✅ Conflict Detection

Detects overlapping meetings involving the same participants

Uses configurable buffer time (default: 15 minutes)

Efficient O(1) interval overlap logic

Returns detailed conflict information

✅ Time Suggestion

Provides up to 3 conflict-free time slots

Suggests times closest to requested time

Respects working hours (default: 9 AM–5 PM)

Uses forward/backward incremental time search

✅ Configurability

All settings can be changed via .env file:

Working hours

Buffer time

Time search behavior

✅ Clean Architecture

Separated into:

routes

controllers

utils

data

environment configuration

📁 Project Structure

project/
 ├── app.js
 ├── routes/
 │    └── scheduleRoutes.js
 ├── controllers/
 │    └── scheduleController.js
 ├── utils/
 │    ├── conflictChecker.js
 │    └── timeSuggester.js
 ├── data/
 │    └── events.js
 ├── .env
 ├── package.json
 └── README.md


⚙️ Environment Configuration

Create .env in project root:

BUFFER_MIN=15
WORK_START=9
WORK_END=17

These values can be modified anytime without changing code.

🛠 Installation & Setup

1️⃣ Install dependencies
npm install

2️⃣ Run the server
npm start

🔗 API Endpoints
📌 1. POST /api/check-conflicts

Checks if a proposed meeting conflicts with existing events.

👉 Request Body
{
  "start": "2025-11-18T10:30:00Z",
  "end": "2025-11-18T11:30:00Z",
  "participants": ["user1"]
}


👉 Successful Response (Example)
{
  "conflict": true,
  "conflicts": [
    {
      "eventId": "evt-1",
      "participants": ["user1"],
      "existingEvent": {
        "id": "evt-1",
        "start": "2025-11-18T10:00:00Z",
        "end": "2025-11-18T11:00:00Z",
        "participants": ["user1"]
      }
    }
  ]
}

📌 2. POST /api/suggest-times

Suggests alternative time slots when conflicts exist.

👉 Request Body

Same as /check-conflicts

👉 Example Response
{
  "suggestions": [
    {
      "start": "2025-11-18T11:15:00.000Z",
      "end":   "2025-11-18T12:15:00.000Z"
    },
    {
      "start": "2025-11-18T12:00:00.000Z",
      "end":   "2025-11-18T13:00:00.000Z"
    }
  ]
}

🧠 Conflict Detection Algorithm (Summary)

1. Convert proposed times to Day.js objects

2. Filter existing events to only those with shared participants

3. Apply buffer time to existing event windows

4. Use optimal overlap formula:

Overlap exists if:
ProposedStart < ExistingEnd  AND
ProposedEnd   > ExistingStart

5. Return conflict list if overlaps are found

6. Otherwise return { conflict: false }

⭐ Efficiency

* O(n) scan but n = events involving same participants, not all events

* Uses constant-time time comparisons

* Scalable and optimal for scheduling systems

🧠 Time Suggestion Algorithm (Summary)

* Calculate meeting duration

* Incrementally search forward & backward by 15-minute steps

* Ensure new time slot:

    Fits within working hours

    Has no conflicts

* Collect max 3 valid alternatives

* Return them as sorted suggestions
