ALTER TABLE playtest_diagnostics ADD COLUMN compatibility_json TEXT CHECK (compatibility_json IS NULL OR json_valid(compatibility_json));
