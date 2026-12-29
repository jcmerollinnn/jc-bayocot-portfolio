# Did the agent save the task?

An independent experiment by JC Bayocot. Compare a blind retry after a timeout with a read before any further writes. Each POST runs both strategies with the same request key, using separate in-memory SQLite stores. The tasks table intentionally allows duplicate keys to show how an unprotected tool behaves. Each commit precedes the simulated timeout. Inspect reads the actual saved state, without access to the fault label.

## Run locally

Use Python 3.12+ and a fresh virtual environment. From the project root run

    python3 -m venv .venv
    source .venv/bin/activate
    python -m pip install -r requirements-dev.txt
    python -m unittest discover -s tests -v
    python -m uvicorn api.verify:app --host 127.0.0.1 --port 8000

In another terminal run

    curl http://127.0.0.1:8000/api/verify -H 'Content-Type: application/json' -d '{"scenario":"timeout","title":"Review onboarding","repo":"web"}'

To serve the portfolio and API together use the preview command in the portfolio README. The API works independently of the UI.

## Contract

Supply a nonblank sample title (maximum 80 characters), repo (web or api) and one scenario.

| Scenario | Injected behavior | Expected read |
| --- | --- | --- |
| ok | Commit and acknowledge | One matching row |
| timeout | Drop acknowledgement after every commit | Blind retry produces two rows. Read first finds one. |
| partial | Omit the title | One incomplete row |
| wrong | Route to the other repository | One misrouted row |
| missing | Accept without a visible write | Two empty reads, unresolved |
| delayed | Expose the commit on the second read | One row on recheck |

The response contains the intent and each policy's attempts, trace, observed rows and verdict. Only timeouts trigger a blind retry. The second read models a visibility boundary deterministically. There is no sleep or polling service. All stores are discarded after the request. Use sample text only.

This exercises the tool boundary independently of any model. No real repositories or third-party accounts are accessed. It does not measure model accuracy, test a production service or demonstrate durable storage across requests. A production deployment needs atomic idempotency, bounded backoff, access controls and reconciliation for ambiguous writes.
