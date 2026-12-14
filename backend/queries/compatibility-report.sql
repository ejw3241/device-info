-- Run in the authenticated Cloudflare D1 Console. No public read endpoint.
-- Replace 1 with the submission ID to inspect.
SELECT
  id, submitted_at, viewport,
  json_extract(compatibility_json, '$.orientation') AS orientation,
  json_extract(compatibility_json, '$.pixelDensity') AS pixel_density,
  json_extract(compatibility_json, '$.touch') AS touch,
  json_extract(compatibility_json, '$.hover') AS hover,
  json_extract(compatibility_json, '$.saveData') AS data_saver,
  json_extract(compatibility_json, '$.webgl1') AS webgl1,
  webgl2,
  json_extract(compatibility_json, '$.wasm') AS webassembly,
  json_extract(compatibility_json, '$.webAudio') AS web_audio,
  json_extract(compatibility_json, '$.gamepad') AS gamepad_api
FROM playtest_diagnostics
WHERE id = 1;
