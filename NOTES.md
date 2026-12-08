# Prompts used

1. **1st Task's prompt**:
3 tests are failing in `tests/test_feed.py`. Act as an experienced backend developer and make all the tests in `tests/` directory pass without editing the tests.

**CLI command to run tests from root folder:** 
`python -m pytest -q`

2. **2nd Task's prompt (Frontend Track):**
2nd Task's prompt (Frontend Track) :
In this project's root directory, build me a mobile-first Next.js web app that shows the freshers feed from `data/jobs.json` with a city filter and a search box. Default the app to dark mode on initial load with dark surfaces (e.g., charcoal/slate backgrounds), high-contrast light text, subtle dark borders, and an accessible accent color for interactive elements and filters.

**CLI command to run frontend in local server:** 
`cd frontend`
`npm run dev`

---------
## What broke? What changed? Was anything thrown away?

### What broke?
- All provided tests in `test_feed.py` were failing.

### What changed? Fixed all 3 bugs `feed.py` without modifying `test_feed.py`:
- **normalize_city** (`feed.py`): Lowercase the whitespace normalised city name when looking up CITY_ALIASES (so **Bangalore** and **bangalore** both map to **bengaluru**, and **PUNE** falls back to **Pune** via `.title()` ).
- **min_years** (`feed.py`): Return `min(int(n) for n in nums)` instead of `int(nums[-1])` so ranges like **"0-2 yrs"** and **"1-3 years"** evaluate to `0` and `1` respectively.
- **dedupe** (`feed.py`): Duplicate using a case-insensitive, whitespace trimmed key `(company. title, normalized_city)` so casing differences are URL tracking parameters (such as `?utm_source=feed`) do not produce duplicate entries.
- **load** (`feed.py`): Added `encoding="utf-8"` when opening the JSON file.
