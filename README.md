# Forge Fit — personal iPhone workout tracker

A mobile-friendly five-day hypertrophy workout Progressive Web App (PWA), built with plain HTML, CSS and JavaScript.

## Features
- Workouts Tuesday–Saturday, rest Monday and Sunday
- Ab finishers Tuesday, Thursday, Saturday
- Set-by-set tracking with optional weight and rep entries, exercise illustrations and technique guides
- Tap either picture to enlarge it. Switch between Start and Finish to compare the equipment and movement in each position.
- Use **Undo last set** to reopen a set and cancel rest. To correct an older set, open **List → View sets** or expand the exercise in the overview. **Uncheck workout** clears completion for the day. These actions keep the recorded weights and reps.
- A workout progress bar and an exercise list for jumping ahead or reviewing completed sets
- Tap an exercise in the workout overview to change the movement or planned sets, or to remove it. Beginner mode caps each exercise at two sets.
- Progress tracks completed sets by week, shows the last five sessions for each exercise and saves daily goals. Select a date to review that day's checklist. Finishing a scheduled workout checks it off automatically.
- Rest timer, previous weight hints, workout history, beginner two-set mode and JSON export/import
- Saves on-device in browser localStorage; no account or backend required

## Deploy automatically with Cloudflare Pages
1. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git**.
2. Select this repository and branch `main`.
3. Set build command to blank, framework to **None**, and build output directory to `.`.
4. Deploy. Subsequent commits to `main` will automatically deploy.

For iPhone installation, open the HTTPS site in Safari, tap Share → Add to Home Screen → Add.

**Important:** Data is stored per browser and origin (domain). Moving to a new Pages URL will not transfer workout history automatically. Export your backup on the old URL and import it on the new URL. Export regularly.

Tutorial buttons open YouTube search results and need internet. Stop any movement that causes pain.

## Local development
Run `python3 -m http.server 8000` in the repository root, then visit http://localhost:8000.

## Browser checks before release
Use a separate browser profile with sample data. Keep the console open and check for uncaught errors throughout.

1. Open Today, Plan, Progress, History and Settings. Check a rest day and a training day.
2. Start Tuesday’s workout at a compact iPhone viewport. Check that the inputs, exercise list link and both finish actions fit without scrolling.
3. Jump to the incline press. Enter a decimal weight and reps, then finish the set. Adjust the timer in both directions. Reload and reopen Tuesday. Check that the timer resumes and the next set is still the incline press.
4. Skip rest, finish without the timer and check that the next exercise opens. Let a timer expire, then finish the workout, including the skipped exercises.
5. Check the set counts in History. Export a backup, import it into the test profile and verify the settings and recorded values.
6. After the service worker activates, go offline, reload and log a set. Check that the exercise illustration loads and the set survives a reload.
7. Tap an exercise row, change its set count, swap the exercise and reload. Check that the changes persist and other rows still have their original settings.
8. Add a daily goal, check it off and reload. Select another date and return to today. Verify the goal status, workout bar, weekly totals and exercise history. Check that a backup restores goals too.
9. Enlarge both movement pictures offline. Undo a set during rest, then an earlier set through the list. Verify the values survive a reload. Undo the final set of a complete workout and check the goal and History totals.

When changing a cached asset, update the cache name in `sw.js`. Include new offline assets in `FILES`. Workout data uses the separate `forge-fit-v1` localStorage key.
