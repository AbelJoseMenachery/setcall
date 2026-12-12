# SetCall — Manual Verification Checklist

Use this checklist after the GitHub Pages deployment completes. It is a verification guide, not an automated test suite.

## Main workflow

- [ ] Open the public site in a normal browser window.
- [ ] Enter a production name, a shoot date, a location and a general call time.
- [ ] Try to continue with a missing date, location or general call time; the details step should show a clear validation message.
- [ ] Add a scene with all required fields.
- [ ] Add another scene with an earlier scheduled time.
- [ ] Confirm the scene list reorders chronologically.
- [ ] Edit a scene and confirm only that scene changes.
- [ ] Delete a scene and confirm the browser asks before removing it.
- [ ] Add two cast members with different call times.
- [ ] Confirm cast is sorted by call time, separately from scenes.
- [ ] Edit and delete a cast member.
- [ ] Open the call sheet preview and verify date, location, general call time, scenes and cast.

## Persistence and responsive layout

- [ ] Refresh the same browser tab and confirm the draft is restored.
- [ ] Close and reopen the site in the same browser and confirm the draft remains.
- [ ] Open the site in a different browser or private window and understand that it has separate local storage.
- [ ] Test the editor at a desktop width.
- [ ] Test the call sheet at a narrow phone width (around 360–390 pixels).
- [ ] Confirm the scene descriptions and cast fields remain readable without horizontal page scrolling.

## Build and deployment

- [ ] Confirm the GitHub Actions workflow completes successfully.
- [ ] Open the deployment URL from the `github-pages` environment.
- [ ] Open browser developer tools and check that there are no failed application assets or uncaught runtime errors.

## Known scope boundary

There is intentionally no share link, server sync, print/PDF workflow, AI extraction or automated test suite in this version. The draft belongs to the browser where it was entered.
