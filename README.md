# RecompOS — Personal iPhone Fitness & Macro PWA

All-in-one iPhone home-screen web app tailored to your 4-day Upper/Lower (+ optional Day 5) body recomposition plan, plantar-fasciitis accommodations, and vegetarian + eggs/chicken macro targets.

## Features Included
- **Today Dashboard:** Auto-suggests your next workout, live calorie/protein bars, plantar fasciitis foot check-in, and daily habits checklist.
- **Active Workout Mode:** Pre-loaded with Upper A, Lower A, Upper B, Lower B, and Day 5 Stamina/Mobility, desk-worker warm-ups, Week 1 Light Mode (2-set ramp) toggle, set/rep/weight logging with previous-session memory, and a wall-clock accurate **auto Rest Timer** with chime.
- **Macros Tab:** 2,050 kcal / 135g protein targets with 1-tap vegetarian + eggs/chicken staples, custom meal logging, and save-as-staple support.
- **Progress Tab:** Morning weight 7-day rolling average chart, waist trend chart, dynamic Recomp Coach feedback, and workout history.
- **Offline & Private:** Works offline via Service Worker, stores all data locally on your iPhone, and supports 1-tap JSON backup/restore.

## Put It on Your iPhone Home Screen (2 Minutes)

iPhone Safari requires an **HTTPS URL** for full offline PWA mode. Pick whichever deployment method is fastest for you:

### Option A: Zero-CLI Drag & Drop (Fastest — 30 seconds)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop) in your browser.
2. Drag this entire `recomp-tracker` folder onto the page to get a private HTTPS link.
3. Open that link in **iPhone Safari** → tap **Share** (square with arrow) → **Add to Home Screen** → **Add**.

### Option B: Vercel or Cloudflare Pages
```bash
cd /Users/sakshamkhetan/.gemini/antigravity/scratch/recomp-tracker
npx vercel --prod
```
*(Or push this folder to a GitHub repo and enable **GitHub Pages**.)*

### Option C: Preview Locally on Your Mac Right Now
```bash
cd /Users/sakshamkhetan/.gemini/antigravity/scratch/recomp-tracker
python3 -m http.server 8080
```
Then open `http://localhost:8080` on your Mac (or `http://<your-mac-local-ip>:8080` on your iPhone on the same Wi-Fi).
