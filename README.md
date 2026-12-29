# Calorie Tracker

Log what you eat by typing it in, describing it ("two eggs and toast") or taking a photo. AI estimates the calories, protein, carbs and fat. It runs in the browser and on a phone from one link.

**Try it: [calorie-tracker-production-0f3f599a.up.railway.app](https://calorie-tracker-production-0f3f599a.up.railway.app)** (the first open can take a few seconds)

> AI estimates are approximate. This is not medical or dietary advice.

## How it works

```
Phone or browser  →  FastAPI server  →  PostgreSQL   accounts, saved foods, meals
(Expo app)                           →  AI model     description or photo → nutrition
                                     →  AWS S3       meal photos
```

**When you take a photo:**

1. The app sends the photo, the date and the meal (breakfast, lunch or dinner) to the server.
2. The server asks Google Gemini which foods are in it. If Gemini is busy, it asks an NVIDIA model.
3. The answer is checked. If there is no food in the photo, you get a message and nothing is saved.
4. The photo goes to S3, the foods go to the database, and the app shows the updated day.

**The database has three tables:**

| Table | One row is |
| --- | --- |
| `users` | an account and its daily goals |
| `foods` | a food someone saved, with the values for one serving |
| `meal_items` | something someone ate on one day, with its own copy of the values |

## Built with

- **App:** React Native with Expo, TypeScript
- **Server:** Python, FastAPI, SQLAlchemy
- **Database:** PostgreSQL (a local SQLite file when no database is set)
- **AI:** Google Gemini, with an NVIDIA model as backup
- **Photos:** AWS S3
- **Sign-in:** JWT tokens, Argon2 password hashing
- **Checks:** pytest and Node's test runner, run by GitHub Actions on every push
- **Hosting:** one Docker image

## Where things are

```
backend/app/
  api/controllers/   the addresses the app can call
  services/          what happens when they are called
  models/            database tables
  schemas/           checks on what comes in and goes out
  ai/                the call to the AI models
  storage/           saving photos to S3
backend/tests/
mobile/
  App.tsx            sign-in state and the four tabs
  screens/           one file for each screen or form
  api.ts             every call to the server
  components.tsx     button, field, popup
Dockerfile           builds the app and the server into one image
```

[DECISIONS.md](DECISIONS.md) explains why it is built this way.

## Run it on your computer

You need Python 3.14 and Node.js 24. On Windows, in PowerShell:

```powershell
git clone https://github.com/Kostia20034/Calorie-tracker.git
cd Calorie-tracker
python -m venv .venv
.\.venv\Scripts\pip install -r backend\requirements.txt
cd mobile
npm install
cd ..
.\start-local.ps1
```

Open <http://localhost:8081> and create an account. `.\stop-local.ps1` stops everything.

On Mac or Linux, start the two parts in two terminals:

```bash
cd backend && ../.venv/bin/uvicorn app.main:app --reload --port 8001
cd mobile && npm run web -- --port 8081
```

## Settings

On your computer they go in `backend/.env`. On a host they are the service's variables.

| Setting | Needed for |
| --- | --- |
| `AUTH_SECRET_KEY` | Signing in. Any long random text, for example from `python -c "import secrets; print(secrets.token_hex(32))"` |
| `GEMINI_API_KEY` | AI, first choice. From [Google AI Studio](https://aistudio.google.com/) |
| `AI_API_KEY` | AI, backup. From [NVIDIA](https://build.nvidia.com/) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`, `AWS_REGION` | Adding food by photo |
| `DATABASE_URL` | PostgreSQL. Without it a local file, `backend/local.db`, is used |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Optional. How long you stay signed in: 60 by default, `10080` is a week |

Without the AI keys you can still add food by hand.

## Put it online with Railway

1. On [Railway](https://railway.com), create a project from this GitHub repository. It finds the `Dockerfile` and builds it.
2. In the same project, add a PostgreSQL database.
3. In the app's variables, set `DATABASE_URL` to `${{Postgres.DATABASE_URL}}` and add the settings from the table above.
4. In the app's settings, under Networking, generate a domain. That is the app's link.
5. Open the link on your phone and choose **Add to Home Screen**.

## Tests

```bash
cd backend && python -m pytest        # server; needs no keys or database
cd mobile && npm test                 # dates and typed numbers
cd mobile && npm run typecheck
```

GitHub Actions also runs the server tests on a real PostgreSQL and builds the Docker image.
