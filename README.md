# SomaShelf

## Problem
Young people in Dadaab refugee camp struggle to get digital
skills because they cannot easily access learning resources.
My MVP lets them choose a short HTML lesson, read it,
do a task and mark it complete.
I will know it helps when learners complete at least 50 lessons.

## SDG
SDG 4: Quality Education. Target: 4.4 (skills for work)

## Main workflow
A learner chooses a lesson, reads it, does a short task
and marks it complete.

## Live links
- App: https://somashelf-1.onrender.com
- API docs: https://somashelf.onrender.com/docs

The free server may take about a minute to wake up.

## Demo learner
learner@example.com / DemoPass123

## Run it on your computer
You need Node.js, Git and a MongoDB Atlas database.

1. `git clone https://github.com/NOORH431/SomaShelf.git`
2. In `backend`, copy `.env.example` to `.env` and fill in your values.
3. In `backend`: `npm install`, then `node --env-file=.env seed.cjs`
4. In `backend`: `npm run start:dev`
5. In a second terminal, in `frontend`: `npm install`, then `npm run dev`
6. Open http://localhost:5173

## Tests
In `backend`: `npm test` and `npm run test:e2e`

## AI help
Claude wrote much of the code and explained the steps. I also
used Gemini. I ran and tested the app, and I am learning to
explain and change each part.

## Author
Noor Hassan