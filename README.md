# Calorie Tracker

A calorie and macro tracker for your phone or browser. Log what you eat by typing it in, describing it in plain words ("two eggs and toast"), or taking a photo, and AI fills in the nutrition for you.

## What it does

- Create an account and log in
- See your daily calories, protein, carbs, and fat next to your goals
- Add food three ways:
  - **Manually**, by typing the numbers yourself
  - **By description**, like "grilled chicken breast, 200g"
  - **By photo**, and the AI estimates what is on the plate
- Sort meals into breakfast, lunch, and dinner
- Search, edit, and delete your saved foods
- Look back at previous days
- See a 7-day summary with daily totals and averages
- Set your own calorie and macro goals

> AI estimates are approximate. This app is not medical or dietary advice.

## Built with

- **Backend:** Python, FastAPI, SQLAlchemy, SQLite
- **AI:** Google Gemini API
- **Photo storage:** AWS S3
- **Login security:** JWT tokens, Argon2 password hashing
- **App:** React Native with Expo (TypeScript), runs on phones and in the browser
- **Tests:** pytest

## How to run it

You need **Python 3.10 or newer** and **Node.js**.

### 1. Get the code

```bash
git clone https://github.com/Kostia20034/Calorie-tracker.git
cd Calorie-tracker
```

### 2. Set up the backend

Create a virtual environment in the project folder and install the packages.

Windows (PowerShell):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
cd backend
pip install -r requirements.txt
```

Mac or Linux:

```bash
python -m venv .venv
source .venv/bin/activate
cd backend
pip install -r requirements.txt
```

### 3. Add your settings

Create a file called `backend/.env` with this inside:

```
AUTH_SECRET_KEY=any-long-random-text
GEMINI_API_KEY=your-gemini-api-key
```

You can get a Gemini key from [Google AI Studio](https://aistudio.google.com/).
Without a Gemini key the app still works, but you can only add foods manually.

See the [settings table](#settings) below for the full list.

### 4. Start the backend

From the `backend` folder:

```bash
uvicorn app.main:app --reload --port 8001
```

Open <http://localhost:8001/docs> to see the API. If that page loads, the backend is running.

### 5. Start the app

Open a second terminal:

```bash
cd mobile
npm install
npm run web -- --port 8081
```

Open <http://localhost:8081>, create an account, and start logging food.

### Windows shortcut

After the one-time setup above, this starts the backend and the app together:

```powershell
.\start-local.ps1
```

And this stops them:

```powershell
.\stop-local.ps1
```

### Using it on your phone

1. Put your phone and computer on the same Wi-Fi.
2. Start the backend so other devices can reach it:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
   ```
3. In `mobile/api.ts`, change `10.0.0.4` to your computer's local IP address.
4. From the `mobile` folder, run `npx expo start --lan` and scan the QR code with the Expo Go app.

## Settings

Put these in `backend/.env`.

| Setting | Needed for | Notes |
| --- | --- | --- |
| `AUTH_SECRET_KEY` | Everything | Any long random text. Login will not work without it. |
| `GEMINI_API_KEY` | AI features | Describing foods and photo analysis. |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.6-flash`. |
| `DATABASE_URL` | Optional | Defaults to a local SQLite file. |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`, `AWS_REGION` | Photo uploads only | Where meal photos are stored. Everything else works without them. |

## Run the tests

From the `backend` folder:

```bash
python -m pytest -q
```

No API keys are needed. The tests use a temporary in-memory database.

## Project layout

```
Calorie-tracker/
├── backend/           FastAPI server
│   ├── app/
│   │   ├── api/       Endpoints (auth, foods, menu, insights)
│   │   ├── ai/        Gemini calls for text and photos
│   │   ├── services/  Meal and insight logic
│   │   ├── models/    Database tables
│   │   └── schemas/   Request and response shapes
│   └── tests/
├── mobile/            Expo React Native app
├── start-local.ps1    Start everything (Windows)
└── stop-local.ps1     Stop everything (Windows)
```
