<<<<<<< HEAD
// npm run dev          --Starts React frontend
// npm run api          -- Starts backend API
// npm run test:api     --	Runs API tests
// npm run lint          --eslint errors
// npm run content:sync     -- When u add, edit or del q&a through Admin Mode, the API upd automatically(src/data/questions/ccna.json, src/data/questions/general.json)
  

node -e "console.log('ccna_networking_learning_preparation_' + require('crypto').randomBytes(32).toString('hex'))"


<!--  build commands
node -v
npm -v
npm install
npm run test:api
npm run lint
npm run build
git status
git remote add origin https://github.com/Kamali9/netlearn-hub.git
git remote -v
git branch -M main
git add .
git status
git commit

 -->



## Run the application locally

Open a terminal in the project root (`netlearn-hub`) and install the frontend
dependencies once:

```powershell
npm install
```

### UI only

```powershell
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Without
the content API, Q&A and troubleshooting content is available in read-only
mode.

### UI with the shared content API

The checked-in `.env.example` and `api/.env.example` files are templates, not
active configuration. Create your own local files from the templates; the
actual `.env.local` and `api/.env` files are ignored by Git because they may
contain private settings. Use the commands matching your terminal:

**PowerShell**

```powershell
Copy-Item api\.env.example api\.env
Copy-Item .env.example .env.local
```

**Git Bash**

```bash
cp api/.env.example api/.env
cp .env.example .env.local
```

Edit `api\.env` and set `API_ADMIN_TOKEN` to a private secret at least 32
characters long. `API_DATA_FILE=api/data/content-store.json` stores local API
content inside the project's ignored runtime-data folder; relative paths are
resolved from the project root. `.env.local` already points the UI at the local API; keep
`VITE_CONTENT_API_URL=http://localhost:3001/api`.
For Netlify, do not deploy the local `localhost` URL. Set
`VITE_CONTENT_API_URL` in Netlify to the public API URL instead.
If the API prints that `api/.env` is missing or writes are disabled, it was
started without that token. Stop it, create/configure `api\.env`, and restart
`npm run api`.

Run these commands in **two separate terminals**, both opened at the project
root. The commands are the same in PowerShell and Git Bash:

```powershell
npm run api
```

```powershell
npm run dev
```

The API listens on port `3001` and the UI normally uses port `5173`. On the
Q&A or Troubleshooting page, choose **Enable editing** and enter the admin
token to create, edit, or delete shared content.

## Learning lesson content

The Learnings module loads topic overviews from
`public/data/learningTopicDetails.json` and subtopic-specific lesson details
from `public/data/learning-topic-details/` by default. To serve lesson content
from an API instead, set `VITE_LEARNING_CONTENT_API_URL` to the API base URL
before building or running the app. The app requests:

```text
GET {VITE_LEARNING_CONTENT_API_URL}/topics/{topicId}/subtopics/{subtopic}
```

The response must be JSON with a `topic` object and a `concept` object for the
requested subtopic. A concept includes `brief`, `detail`, and may include
`example`, `sections`, `commands`, and `commandNote`. The optional `lesson`
object can include `overview`, `classification`, `working`, `sections`, and
`commands`. For example:

```json
{
  "topic": {
    "overview": "An introduction to the topic.",
    "sections": [{ "heading": "Key ideas", "content": ["First idea"] }],
    "commands": []
  },
  "concept": {
    "brief": "A short summary.",
    "detail": "A fuller explanation.",
    "commands": []
  },
  "lesson": null
}
```

Create a local `.env.local` file with the API base URL to enable API mode.

## Interview question bank

The Interview Q&A page defaults to the CCNA track. Its canonical CCNA question
bank is `src/data/questions/ccna.json`; the general network-engineer bank is
`src/data/questions/general.json`. Both support multiple questions per topic
and include experience bands and question types. The page supports domain,
category, and question-type filters. Add or maintain seed questions in these
JSON files, or use Admin Mode to manage shared content through the API.
## Interview and troubleshooting content API

The Q&A and Troubleshooting pages can use a separate Node.js API so content
changes are shared by everyone using the deployed frontend. Without the API
URL, the pages continue to show their bundled, read-only question banks.

### Run locally

1. Copy `api/.env.example` to `api/.env` and set a private admin token.
2. Start the API with `npm run api` from the project root (or `npm start` from
   `api/`). The API listens on port `3001` by default.
3. Copy `.env.example` to `.env.local` and set
   `VITE_CONTENT_API_URL=http://localhost:3001/api`.
4. Start the frontend with `npm run dev`. The API and frontend run as separate
   processes.

The API uses only Node.js built-ins and requires Node.js 20.19 or newer. It
creates `api/data/content-store.json` on first run by default. That runtime data file is
git-ignored; back it up and mount persistent storage when deploying the API.
Do not host the writable API as a stateless/serverless function without a
persistent database or volume. For a mounted data volume, set `API_DATA_FILE`
to the absolute path of `content-store.json` on that volume.

### Configure a deployment

The frontend and writable API must run as separate services. Netlify hosts the
frontend build; it does not keep `npm run api` running or persist this API's
local JSON file. This project includes [netlify.toml](./netlify.toml) for the
frontend's build, publish directory, and React Router fallback. It also
includes [render.yaml](./render.yaml) as a Render Blueprint for the Node API
and its persistent disk.

#### Deploy the API on Render

1. Push the project to a Git provider and create a Render Blueprint from the
   repository, using `render.yaml`.
2. Set `CORS_ORIGIN` to the exact deployed frontend origin, such as
   `https://your-app.vercel.app` (no trailing slash). Include each custom
   domain if the site uses one.
3. Deploy the service and wait for `https://<your-api-host>/api/health` to
   report `"status":"ok"` and `"writable":true`.
4. In the Render service environment, copy the generated `API_ADMIN_TOKEN`.
   Keep it private; do not add it to Netlify or a `VITE_` variable.

The Blueprint stores content at `/var/data/content-store.json` on a persistent
disk. The persistent disk requires a Render plan that supports disks. If using
another Node host, configure `API_ADMIN_TOKEN` (at least 32 characters),
`CORS_ORIGIN`, and `API_DATA_FILE` to an absolute path on persistent storage.
Use HTTPS for the deployed API because admin writes send the bearer token in an
authorization header.

#### Connect the Netlify frontend

1. Import the repository in Netlify. Netlify reads `netlify.toml`; the build
   command is `npm run build` and the publish directory is `dist`.
2. In **Site configuration → Environment variables**, add
   `VITE_CONTENT_API_URL` with the deployed API URL ending in `/api`, for
   example `https://<your-api-host>/api`.
3. Trigger a new deploy. Vite reads this variable at build time, so changing it
   does not update an already-built site.
4. In the Render API service, set `CORS_ORIGIN` to the exact Netlify site origin,
   for example `https://your-site-name.netlify.app` (no trailing slash). Include
   your custom domain too if you use one, then redeploy the API service.
5. Confirm the API health URL reports `"status":"ok"` and `"writable":true`,
   then open the deployed Q&A or Troubleshooting page and choose
   **Enable editing**.

Enter the private API token from the Render service environment when prompted.
The token is held only in that page session. Do not put the admin token in a
Netlify variable, a `VITE_` variable, or commit `api/.env`.

The API exposes public read access and requires the admin token for writes:

```text
GET    /api/questions?track=ccna|general
POST   /api/questions/{ccna|general}
PUT    /api/questions/{ccna|general}/{id}
DELETE /api/questions/{ccna|general}/{id}
GET    /api/troubleshooting?track=all|ccna|general
POST   /api/admin/session
GET    /api/admin/export              (Bearer admin token required)
GET    /api/health
```

Troubleshooting scenarios are the same records as Q&A entries marked with the
`Troubleshooting` question type, so edits and deletions appear in both places.
The data store keeps API edits and deleted seed records across restarts. On
startup it adds new source questions and updates source records that have not
been edited through the API. API-managed edits and deletions are preserved.
Connected pages refresh the shared content every 30 seconds; manual edits are
visible after the next refresh. Run API tests with `npm run test:api`.

## Question content source and local synchronization

The tracked source-of-truth question banks are now:

- `src/data/questions/ccna.json`
- `src/data/questions/general.json`

The React frontend and Node API both load these same JSON files as their initial
seed content. This avoids maintaining separate JavaScript question arrays for
the browser and API. The older question-bank JavaScript files are retained for
now to minimize unrelated changes; they are no longer used by the question
content service or API seed loader.

During local development, CRUD changes are written automatically to
`api/data/content-store.json`. They do not directly rewrite the tracked source
JSON files. To synchronize the latest local API content into the tracked source
JSON files, stop making edits while the export runs and execute:

```powershell
npm run content:sync
```

The command validates the store and stable IDs, then updates both source JSON
files. You can also sync from a downloaded content-store backup by passing its
path:

```powershell
npm run content:sync -- "D:\\Backups\\content-store.json"
```

Review the resulting JSON changes with Git before committing them. The
`api/data/content-store.json` file is runtime data and remains Git-ignored;
commit the two files under `src/data/questions/` when you want the latest
question content included in the next code release.

Never commit `.env`, `.env.local`, or `api/.env`. Use the provided
`.env.example` and `api/.env.example` templates to create local configuration.


### Export content from the deployed API

The admin-only `GET /api/admin/export` endpoint returns the current complete
content store. Use an Authorization bearer header with your admin token and
save the response as `content-store.json`. Then run the local synchronization
command against that downloaded file:

```powershell
npm run content:sync -- "D:\\Backups\\content-store.json"
```

Do not place the admin token in a URL, frontend environment variable, source
file, or committed script.
=======
# netlearn-hub
learning platform
>>>>>>> c3150c347aad62084bce5a5b79a639b0fc664833
