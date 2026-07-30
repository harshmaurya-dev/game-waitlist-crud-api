# Game Waitlist CRUD API with Route Parameters

Sprint 09 stretch assignment for ticket **ENG-96576**. This project provides a complete Node.js/Express REST API and an accessible browser interface for managing game waitlist entries.

## Recommended names

- **Folder:** `game-waitlist-crud-api`
- **GitHub repository:** `game-waitlist-crud-api`
- **GitHub description:** `Accessible Game Waitlist CRUD REST API built with Node.js, Express, route parameters, validation, and XSS sanitization.`

## Features mapped to the requirements

- Full CRUD: GET, POST, PUT, DELETE
- Route parameters: `/api/games/:id`
- Standardized JSON response objects
- Search and a friendly **No data found** empty state
- Visible loading indicator during asynchronous operations
- Client-side and server-side validation with red invalid fields
- XSS sanitization before data is stored
- Helmet security headers and limited request body size
- Keyboard-accessible controls, semantic HTML, labels, ARIA live regions, skip link, and visible focus styles
- Exact telemetry message logged after primary actions:
  - `[Analytics] User interacted with Game Waitlist CRUD API with Route Parameters`
- Local JSON-file storage
- Automated tests using the built-in Node.js test runner
- ESLint configuration with no warning allowance

## Folder structure

```text
game-waitlist-crud-api/
├── data/
│   └── games.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── src/
│   ├── controllers/gameController.js
│   ├── data/gameStore.js
│   ├── middleware/errorHandler.js
│   ├── middleware/validation.js
│   ├── routes/gameRoutes.js
│   ├── utils/sanitize.js
│   ├── app.js
│   └── server.js
├── tests/api.test.js
├── .env.example
├── .gitignore
├── eslint.config.js
├── package.json
└── README.md
```

## Run locally

Install **Node.js 18 or newer**, open this folder in VS Code, and run:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Production command:

```bash
npm start
```

## Quality checks

```bash
npm run lint
npm test
```

## REST API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Server health check |
| GET | `/api/games` | List all records |
| GET | `/api/games?search=kart` | Search records |
| GET | `/api/games/:id` | Get one record through route parameter |
| POST | `/api/games` | Create a record |
| PUT | `/api/games/:id` | Replace a record through route parameter |
| DELETE | `/api/games/:id` | Delete a record through route parameter |

### Example POST body

```json
{
  "playerName": "Harsh Maurya",
  "gameTitle": "Galaxy Quest VR",
  "partySize": 2,
  "status": "waiting",
  "notes": "Prefers adjacent stations."
}
```

### Standard success response

```json
{
  "success": true,
  "message": "Waitlist entry created successfully.",
  "data": {
    "id": 4,
    "playerName": "Harsh Maurya"
  }
}
```

### Standard validation response

```json
{
  "success": false,
  "message": "Validation failed. Correct the highlighted fields.",
  "errors": [
    {
      "field": "partySize",
      "message": "Party size must be a whole number between 1 and 20."
    }
  ]
}
```

## Quick API testing

### Browser

```text
http://localhost:3000/api/health
http://localhost:3000/api/games
http://localhost:3000/api/games/1
```

### PowerShell create request

```powershell
$body = @{
  playerName = "Harsh Maurya"
  gameTitle = "Galaxy Quest VR"
  partySize = 2
  status = "waiting"
  notes = "Demo entry"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/games" -Method Post -ContentType "application/json" -Body $body
```

### PowerShell update request

```powershell
$body = @{
  playerName = "Harsh Maurya"
  gameTitle = "Galaxy Quest VR"
  partySize = 2
  status = "notified"
  notes = "Guest notified"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/games/1" -Method Put -ContentType "application/json" -Body $body
```

### PowerShell delete request

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/games/1" -Method Delete
```

## GitHub push from the beginning

Create an empty GitHub repository named `game-waitlist-crud-api`. Do not add a README on GitHub because this folder already contains one.

```bash
git init
git add .
git commit -m "Build Game Waitlist CRUD API"
git branch -M main
git remote add origin https://github.com/harshmaurya-dev/game-waitlist-crud-api.git
git push -u origin main
```

## Deploy on Render

1. Push the project to GitHub.
2. In Render, create a **New Web Service** and connect the repository.
3. Use these settings:
   - Runtime: `Node`
   - Build command: `npm install`
   - Start command: `npm start`
4. Deploy the service.
5. Open the generated Render URL and test `/api/health` and `/api/games`.
6. Submit both URLs:
   - GitHub: `https://github.com/harshmaurya-dev/game-waitlist-crud-api`
   - Live demo: your generated Render service URL

The server listens on `process.env.PORT`, which is required by hosting platforms.

## Lighthouse accessibility check

1. Open the deployed site in Chrome.
2. Press `F12` and open **Lighthouse**.
3. Select **Accessibility**, choose desktop mode, and run the audit.
4. This project is designed for a 100% accessibility score, but verify the final deployed build because browser extensions or hosting changes can affect the report.

## Important storage note

The demo writes records to `data/games.json`. This works locally. Some cloud services use an ephemeral filesystem, so data can reset after a restart or redeployment. A production version should use PostgreSQL, MongoDB, or another persistent database.
