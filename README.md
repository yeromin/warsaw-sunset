# Warsaw Sunset

A browser is all you need to open either edition. [JavaScript dashboard](https://yeromin.github.io/warsaw-sunset/) · [Rust dashboard](https://yeromin.github.io/warsaw-sunset-rust/)

The Rust and WebAssembly edition uses Cargo for tests and Trunk for local development and builds. [Rust setup instructions](https://github.com/yeromin/warsaw-sunset-rust#run-locally)

A self-contained sunrise, sunset and twilight tracker, with Warsaw as the default city. It fills the browser window with a live sky, countdowns and seven interactive timeline milestones. Evening and morning details sit side by side on desktop so they remain visible without scrolling; smaller screens use a stacked layout.

Choose a city in the top-left corner: Warsaw, Kraków, Kyiv, Lviv, Berlin, London, Paris, Lisbon, New York, Los Angeles, Tokyo or Sydney. Your choice is remembered locally. The live badge, solar countdowns and timeline follow the selected city. The large clock and evening routine follow Warsaw time.

Use the expand button in the top-right corner for a full-screen display. Press Escape or click the button again to leave full screen. The button is available when the browser supports full-screen mode.

## Run locally

Local development for the JavaScript edition uses Node.js 22.12 or later and npm. From the repository root, install the locked dependencies and start the Vite development server.

```sh
npm ci
npm run dev
```

Open [the local dashboard](http://localhost:5173/warsaw-sunset/).

## Build and verify

- `npm test` runs the JavaScript tests with Node.js.
- `npm run build` uses Vite to bundle the site into `dist/`.
- `npm run preview` serves the built files at [the local preview URL](http://localhost:4173/warsaw-sunset/). Build first to refresh the files in `dist/`.

Checks cover city switching, remembered selections, unavailable storage, local date rollover, daylight saving transitions, all seven milestones, summer dawn across UTC midnight and summer twilight without astronomical night. They also exercise every city throughout 2027 and every Warsaw date in 2026–2028.

## Source layout

- `index.html` and `assets/styles.css` contain the page markup and styling.
- `js/app.js` starts the timer, wires up controls and saves preferences.
- `js/view.js` renders the dashboard. One set of milestone definitions supplies the timeline and evening summary.
- `js/solar.js` and `js/evening.js` calculate the solar events and the Warsaw routine.
- `js/cities.js` and `js/time.js` hold the city data and shared time utilities.

## GitHub Pages

GitHub Actions runs `npm ci`, `npm test`, and `npm run build` for pull requests and pushes to `migration/github-pages`. The Vite build in CI verifies that the site can be bundled.

A separate GitHub Pages deployment publishes the source HTML, CSS, and JavaScript from the root of `migration/github-pages` with `.nojekyll`. The source page uses relative URLs for the stylesheet, favicon, and ES modules.

Make future changes on a separate working branch and use a pull request into the publishing branch.

## Solar calculations

Solar events are calculated in the browser for the selected city. Dates and times include local daylight saving changes, regardless of the visitor's timezone. The page refreshes every second and recalculates when the city's local date changes.

Civil twilight uses −6°, nautical twilight −12°, astronomical darkness −18°, and sunrise/sunset −0.833°. The original reference schedules for November 9–10, 2026 are preserved; other dates use the original approximate solar algorithm. Observed brightness varies with weather and local conditions. In summer, when the Sun never reaches −18°, the page displays “No full darkness” and ends its timeline at nautical dusk.

## Evening display

The large Warsaw clock and all countdowns display hours and minutes, without seconds. Solar countdowns use the selected city: dawn means civil dawn (Sun at −6°), and both dawn and sunset roll forward to tomorrow immediately after today's event. The solar timeline still describes today.

The rest card follows Europe/Warsaw. Select **Edit** to change the 21:30 wind-down and 22:00 bedtime defaults. **Save** applies both times immediately and remembers them in the current browser.

Bedtime follows wind-down in the routine that starts at 06:00. A time before 06:00 counts toward the previous evening, so a 23:30 wind-down can lead to a 00:30 bedtime. Bedtime stays active until 06:00 with the countdown at zero. The progress bar starts at 18:00 or at wind-down if it starts earlier, and ends at bedtime. When the clocks change, repeated times use the first occurrence and skipped times move forward with the clock.
