CREATE TABLE IF NOT EXISTS playtest_diagnostics (
  id INTEGER PRIMARY KEY,
  submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  viewport TEXT NOT NULL CHECK (viewport IN ('small','medium','large')),
  webgl2 INTEGER NOT NULL CHECK (webgl2 IN (0,1))
);
