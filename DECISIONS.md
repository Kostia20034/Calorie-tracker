# Decisions

## One link instead of an app store download
The app is built as a website, and the server that has the API also serves it.
**Why:** one address opens everything on any phone, with nothing to install and no PC running. The same code can still be built as a phone app later.

## PostgreSQL online, SQLite on a PC
The hosted app uses PostgreSQL. Without `DATABASE_URL`, a local SQLite file is used.
**Why:** a hosted container loses its files when it restarts, so the data needs a real database. On a PC a file means no setup. The tests run on both.

## Three tables
`users`, `foods` and `meal_items`. There used to be separate tables for meals and photos.
**Why:** a "meal" only held a person and a date, which now sit on the item itself. It is easier to follow, and two quick taps can no longer clash creating the same meal.

## A logged meal keeps its own copy of the values
`meal_items` does not point to `foods`.
**Why:** editing or deleting a saved food must not change what you ate last week.

## Saved foods are private
Each food belongs to one account.
**Why:** before, any account could see, edit and delete everyone's foods.

## Two free AI models, tried in order
Gemini first, then NVIDIA, and then both once more.
**Why:** free models are sometimes busy. Both accept the same request format, so one function covers them.

## The AI is asked before the photo is stored
**Why:** a photo with no food in it, or one the AI could not read, never ends up in S3.

## Foods found in a photo go to the day only
They are not added to the saved foods.
**Why:** every photo would fill the list with near-duplicates, and a photo does not give a real serving size.

## The phone sends the date and the meal
**Why:** a hosted server's clock is in another time zone, so an evening meal would land on the next day.

## Every screen and form keeps its own data
**Why:** one file used to share everything, so old values leaked into new forms and into the next account. Now the data is gone when the screen closes.

## No profile picture
It was removed.
**Why:** it was kept only in the browser and disappeared after a reload. Doing it properly needs its own storage, and the app does not need it.
