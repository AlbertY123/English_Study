# English Essay Lab

A simple, fast study + essay-writing tool that works for **any English text**.

## Tabs

- **Books** — add/switch books, edit theme list, and use AI to suggest themes.
- **Quotes** — build a quote bank, AI-suggest themes for a quote, AI-fill theme meanings, and per-theme AI fill/strengthen buttons.
- **Memorise** — spaced repetition with timer options, AI memory hints, and AI judging mode for your quote analysis.
- **Expand Vocabulary** — shows advanced essay vocabulary (word + meaning + example) and AI-grades your own sentence using the target word.
- **Plans** — 3 body paragraphs × 3 quotes each, plus AI draft-remaining generation (fills only missing fields) and AI sentence polishing.
- **Grade** — AI grading using your active connection + optional uploaded custom rubric (.txt/.md).
- **Settings** — AI setup, presets, model linking, connection testing, and active-connection switching.

## Notes

- Everything is stored locally in your browser (localStorage), including saved AI connections.
- Free model option included: **Ollama local** preset (no API key, run locally). Test connection checks server + installed model.
- AI connections are provider-based and can be switched at any time from AI Setup.
- AI outputs in feedback areas support **Markdown rendering**.
- For local models from browser pages, run from local server (not `file://`) for best compatibility:
  - `python -m http.server 8080`

## Run

Open `index.html` directly, or run:

```bash
python -m http.server 8080
```
