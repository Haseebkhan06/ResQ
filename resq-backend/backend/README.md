# RESQ Backend

Synchronization, persistence, and management layer for the RESQ disaster
emergency communication app.

This backend does **not** replace BLE — BLE remains the primary offline
communication mechanism between victims, relay devices, and rescuers. This
service is the layer that persists data and reconciles it once connectivity
becomes available (see "BLE synchronization" below).

## Tech stack

- Python 3.11+ (built and tested on 3.12)
- FastAPI
- SQLAlchemy ORM + SQLite (swap the `DATABASE_URL` later for Postgres/MySQL
  without changing any model code)
- Pydantic v2 for request/response validation
- JWT auth (`python-jose`) + `passlib`/`bcrypt` for password hashing

## Project structure

```
backend/
├── app/
│   ├── main.py            # FastAPI app, CORS, static file mount, routers
│   ├── config.py          # Settings loaded from .env
│   ├── database.py        # SQLAlchemy engine/session
│   ├── models/             # SQLAlchemy models (users, requests, media, ...)
│   ├── schemas/            # Pydantic request/response schemas
│   ├── routes/              # FastAPI routers (auth, users, rescuers, requests, sync)
│   └── services/            # Business logic (auth, request lifecycle, BLE sync)
├── tests/                  # pytest suite (auth, requests, sync)
├── uploads/                 # Uploaded media files land here (gitignored contents)
├── requirements.txt
├── .env.example
└── README.md
```

## Setup

```bash
cd backend
python3 -m venv venv

# macOS/Linux
source venv/bin/activate
# Windows (PowerShell)
venv\Scripts\Activate.ps1

pip install -r requirements.txt

cp .env.example .env
```

Then open `.env` and set a real `SECRET_KEY`:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Paste the output in as `SECRET_KEY=...` in `.env`. Never commit `.env` itself
(only `.env.example` is meant to be checked in).

## Running the server

```bash
uvicorn app.main:app --reload
```

The database tables are created automatically on first startup (SQLite file
`resq.db` in the `backend/` folder). No separate migration step is needed
for this prototype.

Once running:

- API base URL: `http://127.0.0.1:8000`
- Interactive docs (Swagger): `http://127.0.0.1:8000/docs`
- Alternative docs (ReDoc): `http://127.0.0.1:8000/redoc`
- Health check: `GET http://127.0.0.1:8000/`

## Running the tests

```bash
pytest -v
```

Tests run against a separate throwaway SQLite file (`test_resq.db`) and a
separate uploads folder (`test_uploads/`), both of which are deleted
automatically when the test session ends — your real dev database is never
touched.

## Authentication

- `POST /api/auth/register` — create a `victim` or `rescuer` account
- `POST /api/auth/login` — OAuth2 password flow; submit the user's **email**
  in the `username` form field, plus `password`. Returns a JWT.
- Send the JWT on every authenticated request as `Authorization: Bearer <token>`
- `POST /api/auth/logout` — revokes the current token server-side (JWTs are
  stateless by default, so this uses a small `revoked_tokens` table to make
  logout actually take effect immediately, rather than only relying on the
  token's natural expiry)

## Core request lifecycle

```
victim: POST /api/requests                        → status "Created"
                                                       (logged to status history)
rescuer: POST /api/requests/{id}/accept            → status "Accepted", assigned_rescuer_id set
rescuer: POST /api/requests/{id}/status  {status}  → any intermediate status, e.g. "In Progress"
rescuer: POST /api/requests/{id}/resolve           → status "Resolved"
```

Every status change is appended to `request_status_history`, so
`GET /api/requests/{id}` returns the full timeline, not just the current
status.

Victims only ever see their own requests. Only the rescuer who accepted a
request can change its status or resolve it.

## Filtering requests

`GET /api/requests` accepts query parameters:

- `priority` — `Critical` | `High` | `Medium`
- `category` — `Medical` | `Rescue` | `Food` | `Water` | `Shelter` | `Other`
- `status` — `Created` | `Transmitted` | `Received` | `Accepted` | `In Progress` | `Resolved`
- `near_lat`, `near_lon`, `radius_km` — filters to requests within
  `radius_km` kilometers of the given point (great-circle distance)

## Location

- Latitude/longitude are the primary, authoritative location data for both
  requests and rescuers — this backend does **not** depend on any reverse
  geocoding service.
- `POST /api/rescuers/location` — a rescuer updates their own current
  location.

## BLE synchronization

`POST /api/sync/requests` accepts a batch of requests that were created
offline and relayed over BLE:

```json
{
  "requests": [
    {
      "request_id": "<uuid generated on the victim's device when created>",
      "device_id": "optional-ble-device-identifier",
      "timestamp": "2026-01-01T12:00:00Z",
      "category": "Medical",
      "priority": "Critical",
      "description": "...",
      "latitude": 17.385,
      "longitude": 78.4867,
      "victim_id": "<the victim's user_id>"
    }
  ]
}
```

`request_id` **must** be generated client-side (e.g. a UUID created the
moment the request is first made offline) so the backend can use it as the
de-duplication key. Submitting the same `request_id` more than once — which
will happen naturally with BLE relay/rebroadcast — never creates a
duplicate row; the response reports `"outcome": "duplicate_ignored"` for
any repeat. Each item in a batch is reconciled independently, so one bad
item doesn't fail the whole sync.

## Media (images/audio)

Media is uploaded separately from the request JSON, then associated with a
`request_id`:

```
POST /api/requests/{request_id}/media?media_type=image
  (multipart/form-data, field name "file")
```

The response includes a `url` you can `GET` directly to fetch the file back
(served from `/uploads/...`). Only the requesting victim or the assigned
rescuer can attach media to a given request.

## Frontend integration notes

- All responses are plain JSON with the field names shown in the spec
  (`request_id`, `category`, `priority`, `latitude`, `longitude`, `status`,
  `assigned_rescuer_id`, etc.) — nothing frontend-specific is hardcoded.
- **Priority values**: this backend uses `Critical` / `High` / `Medium`, as
  given in this task's spec. The existing rescuer-app frontend's "Emergency
  Information" screen currently documents `CRITICAL` / `URGENT` / `NORMAL`
  instead. These will need to be reconciled before the two are wired
  together — this backend was intentionally not adjusted to match, and the
  frontend was intentionally left untouched, per this task's instructions.
- CORS is wide open (`CORS_ORIGINS=*` in `.env.example`) for local
  Expo/React Native development. Tighten this for anything beyond local
  prototyping.

## Security notes

- Passwords are hashed with bcrypt; plain-text passwords are never stored.
- JWTs are signed with `SECRET_KEY` from `.env` — generate a real random
  value for it (see Setup above) and never commit `.env`.
- Role-based checks restrict victim-only and rescuer-only actions (e.g.
  only a `victim` can create a request; only the assigned `rescuer` can
  resolve one).
- This is a prototype-grade setup, not a production hardening pass — there's
  no rate limiting, no refresh-token rotation, and file uploads are stored
  on local disk rather than object storage.
