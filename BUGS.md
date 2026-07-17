# Bug Tracking Log

> Tracked during Phase 12 — Polish, Performance & Testing

---

## Priority Legend
- 🔴 **Critical** — App crashes
- 🟠 **High** — Feature not working
- 🟡 **Medium** — Wrong data shown
- 🟢 **Low** — UI misalignment, minor issues

---

## Bugs Found & Fixed

### Bug #001
- **Screen:** All screens
- **Priority:** 🟡 Medium
- **Description:** HuggingFace embedding API URL was returning 404
- **Root Cause:** HF deprecated the old `api-inference` endpoint
- **Fix:** Updated to `router.huggingface.co/hf-inference/models/` endpoint
- **Status:** ✅ Fixed

### Bug #002
- **Screen:** All screens
- **Priority:** 🟠 High
- **Description:** Schemes table returned 0 rows via anon key
- **Root Cause:** RLS policies were enabled but no SELECT policy existed
- **Fix:** Added `Allow public read` policies on schemes, categories, and documents
- **Status:** ✅ Fixed

### Bug #003
- **Screen:** Seed scripts
- **Priority:** 🟡 Medium
- **Description:** `npx tsx` commands failed with `ERR_MODULE_NOT_FOUND`
- **Root Cause:** User ran commands from parent directory instead of project root
- **Fix:** Documented correct working directory (`namma-thittam/`)
- **Status:** ✅ Fixed

---

## Known Limitations (Low Priority)

### Limitation #001
- **Description:** Chatbot keyword fallback less accurate than vector search
- **Impact:** If HuggingFace API is down, search quality degrades
- **Workaround:** Vector search works 99% of the time

### Limitation #002
- **Description:** Voice input (expo-speech-recognition) not yet wired into chatbot UI
- **Impact:** Users must type — voice mic button is placeholder
- **Workaround:** Type questions instead

### Limitation #003
- **Description:** Push notifications only work on physical devices, not Expo Go simulator
- **Impact:** Cannot demo push notifications in simulator
- **Workaround:** Demo on physical device

### Limitation #004
- **Description:** Some govt portals may block WebView loading
- **Impact:** Floating bot screen shows error
- **Workaround:** Falls back to system browser with message
