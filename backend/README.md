# ALTURA backend (optional)

The web app runs the rule engine in the browser. This folder adds the same
rules as a small FastAPI service, for teams that want a server API.

## Files

- `altura_engine.py` — pure Python engine. No third-party packages.
- `main.py` — FastAPI wrapper with `/health`, `/evaluate` and `/plan`.
- `requirements.txt` — Python packages for the API.

## Run the engine check

```bash
python backend/altura_engine.py
```

## Run the API

```bash
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --port 8000
```

Open <http://127.0.0.1:8000/docs> to try the endpoints.

Example request:

```bash
curl -X POST http://127.0.0.1:8000/evaluate \
  -H "Content-Type: application/json" \
  -d '{"budget": 180000}'
```

## Notes

- The rules match `src/lib/engine.ts`. Keep both in step if you change a rule.
- All figures are illustrative sample estimates. Final decisions stay with
  owners and professionals.
- Vercel serves the static front end only. Host this API on a Python host.
