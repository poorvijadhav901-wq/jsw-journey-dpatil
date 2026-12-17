# JSW Journey – DPatil

A premium, responsive personal journey dashboard built with React and Vite.

## Journey dates
- Start: 25 October 2026 at 00:00 IST
- End: 25 October 2029 at 00:00 IST
- Timezone: Asia/Kolkata (IST)
- Duration: 1,096 calendar days, including 29 February 2028

The live clock and countdown update every second. The dashboard shows elapsed time, remaining days/hours/minutes/seconds, journey completion percentage, current journey day, completed-day count, current streak and a daily motivational quote.

## Features
- Premium charcoal, graphite and metallic visual theme with responsive layouts
- Dark and light appearance modes
- Overview dashboard and live IST countdown
- Daily calendar with manual completed-day tracking
- Daily diary with automatic local saving and editing by date
- Goals and milestones with completion toggles
- Achievement tracker
- Expense tracker in Indian Rupees (₹)
- Daily motivational quotes and activity streak
- JSON backup export and import
- Local browser storage using `localStorage`

Reports and Timeline sections are intentionally not included.

## Requirements
- Node.js 18 or newer (Node.js 20+ recommended)
- npm
- Visual Studio Code (recommended)

## Install and run locally
1. Extract the ZIP file.
2. Open the extracted `jsw-journey-dpatil` folder in Visual Studio Code.
3. Open **Terminal → New Terminal**. Make sure the terminal is in the folder containing `package.json`.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local address printed by Vite (usually `http://localhost:5173`) in Chrome.

## Production build
Run the following command to verify and create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Data and privacy
Your diary, goals, achievements, expenses, completed days and theme preference are saved in this browser on this device. The app does not upload this information to a server. Use **Settings → Export backup** regularly. To restore data, use **Settings → Import a backup**. Clearing browser storage can erase locally saved data.

## Calendar completion
Select a date in the calendar and choose **Mark day as completed**. Completed dates are saved locally and contribute to the completed-days counter and activity streak. Diary entries and completed goals also contribute to the streak.
