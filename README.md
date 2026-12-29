# Calorie Tracker

[Live app](https://calorie-tracker-production-0f3f599a.up.railway.app) · [API docs](https://calorie-tracker-production-0f3f599a.up.railway.app/docs) · [Design decisions](DECISIONS.md)

Full-stack calorie tracker for phone and browser. Type a food in, describe it ("two eggs and toast") or take a photo, and AI estimates the calories, protein, carbs and fat. Built with a FastAPI backend, a React Native (Expo) app and a PostgreSQL database.

> AI estimates are approximate. This is not medical or dietary advice.

## Features

- Log a meal from a photo; AI finds the foods and estimates their nutrition
- Add a food by describing it in plain words
- Add, edit, search and delete your own saved foods
- Daily menu split into breakfast, lunch and dinner, with totals
- Personal daily goals for calories, protein, carbs and fat
- Totals for the last 7 days, with averages for the days you logged
- Google Gemini for AI, with an NVIDIA model as automatic backup
- Meal photo storage in AWS S3
- JWT sign-in with Argon2 password hashing

## Tech Stack

- **Backend:** Python 3.14, FastAPI, SQLAlchemy
- **App:** React Native, Expo, TypeScript
- **Database:** PostgreSQL (SQLite for local development)
- **AI:** Google Gemini, NVIDIA
- **Storage:** AWS S3
- **Testing and CI:** pytest, Node test runner, GitHub Actions
- **Deployment:** Docker, Railway

## How It Works

```
Phone or browser  →  FastAPI server  →  PostgreSQL   accounts, saved foods, meals
(Expo app)                           →  AI model     description or photo → nutrition
                                     →  AWS S3       meal photos
```

When you add a photo:

1. The app sends the photo, the date and the meal to the server.
2. The server asks Gemini which foods are in it. If Gemini fails, it asks the NVIDIA model.
3. The answer is checked. If there is no food in the photo, you get a message and nothing is saved.
4. The photo goes to S3, the foods go to the database, and the app shows the updated day.

The database has three tables:

| Table | One row is |
| --- | --- |
| `users` | an account and its daily goals |
| `foods` | a food someone saved, with the values for one serving |
| `meal_items` | something someone ate on one day, with its own copy of the values |

## Project Structure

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

## Getting Started

### Prerequisites

- Python 3.14
- Node.js 24

You do not need PostgreSQL: without `DATABASE_URL`, the server uses a local SQLite file.

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/Kostia20034/Calorie-tracker.git
   cd Calorie-tracker
   ```

2. Create `backend/.env` and set at least `AUTH_SECRET_KEY` (see [Environment Variables](#environment-variables)). Without the AI keys you can still add food by hand.

3. Install and run.

   **Windows (PowerShell)**

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\pip install -r backend\requirements.txt
   cd mobile
   npm install
   cd ..
   .\start-local.ps1
   ```

   `.\stop-local.ps1` stops everything.

   **Mac or Linux**

   ```bash
   python3 -m venv .venv
   .venv/bin/pip install -r backend/requirements.txt
   (cd mobile && npm install)
   ```

   Then start the two parts in two terminals, both from the project folder:

   ```bash
   cd backend && ../.venv/bin/uvicorn app.main:app --reload --port 8001
   ```

   ```bash
   cd mobile && npm run web -- --port 8081
   ```

The app will start on `http://localhost:8081` and the API docs on `http://localhost:8001/docs`.

### Tests

```bash
cd backend && python -m pytest
```

```bash
cd mobile && npm test && npm run typecheck
```

The server tests need no keys or database. GitHub Actions runs the checks on every push, also runs the server tests on a real PostgreSQL, and builds the Docker image.

## Environment Variables

Locally these go in `backend/.env`. On a host they are the service's variables.

| Variable | Description |
| --- | --- |
| `AUTH_SECRET_KEY` | Secret key used to sign JWT tokens. Create one with `python -c "import secrets; print(secrets.token_hex(32))"` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Optional. How long a sign-in lasts: `60` by default, `10080` is a week |
| `DATABASE_URL` | PostgreSQL connection string. Optional locally; without it `backend/local.db` is used |
| `GEMINI_API_KEY` | First-choice AI key, from [Google AI Studio](https://aistudio.google.com/) |
| `AI_API_KEY` | Backup AI key, from [NVIDIA](https://build.nvidia.com/) |
| `AWS_ACCESS_KEY_ID` | AWS key for meal photos |
| `AWS_SECRET_ACCESS_KEY` | AWS secret for meal photos |
| `AWS_S3_BUCKET` | S3 bucket that stores the photos |
| `AWS_REGION` | Region of that bucket |

## API Endpoints

### Auth

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/v1/api/auth/register` | Public | Create an account |
| POST | `/v1/api/auth/login` | Public | Sign in; returns a JWT |
| GET | `/v1/api/auth/me` | Signed in | Get your account and daily goals |
| PATCH | `/v1/api/auth/goals` | Signed in | Update your daily goals |

### Foods

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/v1/api/foods/search` | Signed in | List your newest saved foods, up to 20. Optional `?name=egg` |
| POST | `/v1/api/foods/from-description` | Signed in | Save a food from a text description, using AI |
| POST | `/v1/api/foods/manual` | Signed in | Save a food with values you enter |
| PUT | `/v1/api/foods/{food_id}` | Signed in | Update a saved food |
| DELETE | `/v1/api/foods/{food_id}` | Signed in | Delete a saved food |

### Menu

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/v1/api/menu?date=2026-01-31` | Signed in | Get one day's meals and totals |
| POST | `/v1/api/menu/items` | Signed in | Add a saved food to a day |
| POST | `/v1/api/menu/from-image` | Signed in | Add a meal from a photo, using AI. Needs `date` and `category` in the query |
| PATCH | `/v1/api/menu/items/{item_id}` | Signed in | Change the quantity of an item |
| DELETE | `/v1/api/menu/items/{item_id}` | Signed in | Remove an item from a day |

### Insights

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/v1/api/insights?end_date=2026-01-31` | Signed in | Get totals and averages for the 7 days ending on that date |

## Authentication

Protected endpoints require a JWT in the `Authorization` header:

```
Authorization: Bearer <your-token-here>
```

Tokens are obtained via `/v1/api/auth/login`, which takes form data with the email in the `username` field. They are valid for 60 minutes by default. Each user can only see and change their own data.

## Deployment

This app is deployed on [Railway](https://railway.com) as one Docker image that serves both the API and the web app, connected to a managed PostgreSQL instance in the same project.

To deploy your own copy:

1. Create a Railway project from this GitHub repository. It finds the `Dockerfile` and builds it.
2. Add a PostgreSQL database to the same project.
3. In the app's variables, set `DATABASE_URL` to `${{Postgres.DATABASE_URL}}` and add the other variables from the table above.
4. Under Networking, generate a domain. Open it on your phone and choose **Add to Home Screen**.

## License

This project is for portfolio/educational purposes.
