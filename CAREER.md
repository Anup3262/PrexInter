# Career Assistant

Open Career Assistant from the signed in dashboard. Enter a role and location, optionally paste a job description and upload a PDF résumé. Analyze it, search for jobs, then practice questions one at a time. The next difficulty rises after a score of 8 or above and falls after a score below 5. Download the career report before leaving the page.

## Configuration

The existing server requires MongoDB, JWT_SECRET and GEMINI_API_KEY. Résumé analysis, question generation and evaluation send relevant content to Gemini. AI usage may incur provider charges.

Live Agensi search requires an operator-managed bridge to an authorized Agensi tool. Set AGENSI_JOB_BRIDGE_URL to its HTTPS endpoint and optionally AGENSI_JOB_BRIDGE_TOKEN to a bearer token in the server environment. Never put the token in the client.

The bridge must accept a JSON POST with role and location strings and return a JSON object with a jobs array. Each job must have title, company, location and an HTTPS url. The bridge translates the actual Agensi tool schema. Without it the app displays a search link. This repository does not include an Agensi account or provider credentials.

The career session is held in page state. Reports can be downloaded as Markdown. Existing interview history remains separate.
