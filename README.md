# PrexInter

Practise a technical interview for a specific role or generate questions from a PDF résumé. Save answers as you go, review feedback for each question and track your scores over time.

[Open PrexInter](https://prex-inter.vercel.app) · [Interview controller](server/controllers/interviewController.js) · [Scoring tests](server/test/evaluation.test.js)

![PrexInter dashboard with sample data](docs/dashboard.png)

[Watch the interface walkthrough](docs/walkthrough.mp4) · [Sign in](docs/login.png) · [Analytics](docs/analytics.png) · [Interview setup](docs/create.png)

Captured from the local interface using fictional data. The silent video shows navigation and form entry with simulated responses.

## Try an interview

1. Register and choose a role, difficulty and interview type. For a quick walkthrough, start with a junior backend role.
2. Generate questions and save an answer. Return through interview history to continue.
3. Submit the interview and compare your responses with the suggested answers. Open analytics to see score trends and completion rates.

For the résumé workflow, use a fictional PDF for demos. The app uses Gemini to generate questions and evaluate answers. Treat scores as practice feedback.

## How it works

```mermaid
flowchart LR
    UI[React + Vite] -->|REST + JWT| API[Express]
    API -->|Interviews and answers| DB[(MongoDB)]
    API -->|PDF| Parser[Text extraction]
    Parser -->|Resume context| AI[Gemini]
    API -->|Questions and answers| AI
    AI -->|Evaluation| Check[Validate by question index]
    Check --> API
```

The [evaluation parser](server/services/parseEvaluation.js) matches each result to its original question even when the model changes the order. It rejects duplicate indices, missing feedback and scores outside the integer range 0–10 before the controller saves results. The percentage comes from the individual scores.

## Run locally

Use Node.js 22+, MongoDB and a Gemini API key. Clone the project and run the following commands from the repository root.

```sh
npm install --prefix server
npm install --prefix client
```

Create `server/.env` with your own values. Keep both environment files out of version control.

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/prexinter
JWT_SECRET=replace_with_a_random_secret
GEMINI_API_KEY=replace_with_your_key
NODE_ENV=development
```

Set `VITE_API_URL=http://localhost:5000/api` in `client/.env`. Run `npm run dev --prefix server` and `npm run dev --prefix client` in separate terminals. Open the [client](http://localhost:5173) and check [API health](http://localhost:5000/api/health).

## API guide

| Action | Method and route |
| --- | --- |
| Register or sign in | `POST /api/auth/register`, `POST /api/auth/login` |
| Create or list interviews | `POST /api/interviews`, `GET /api/interviews` |
| Read, edit or delete | `GET`, `PUT`, `DELETE /api/interviews/:id` |
| Generate questions | `POST /api/interviews/:id/generate-questions` |
| Save an answer | `PUT /api/interviews/:id/answer` |
| Evaluate | `POST /api/interviews/:id/evaluate` |
| Start from a PDF | `POST /api/resume/interview` |
| Review performance | `GET /api/analytics` |

## Test scoring offline

```sh
node --test server/test/evaluation.test.js
```

These tests use sample model responses and require no API key or database.

Built by [Anup Kumar](https://github.com/Anup3262) for learning and demonstration.
