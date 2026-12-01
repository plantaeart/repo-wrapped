---
name: screenshots
description: Use when the README screenshots or demo GIF in docs/screenshots are out of date or a change touches what the user sees (home, contributor picker, story slides). Drives the real web app with the eval `browser` tool, records the story, saves the END state of every slide as a PNG, and converts the recording to a GIF with gif.sh.
---

# screenshots

Pictures of the real web app for the README. Output goes to `docs/screenshots/` (PNGs and `story.gif`); it overwrites committed files, so review them first.

## Capture

1. `just dev` (API :8080, web :5173). The API takes the GitHub token from `gh auth token`; it is never on screen (the token modal masks it), so do not open that modal for a shot.
2. In `eval` (js): `browser.open({ name: "rw", url: "http://localhost:5173/" })`, `tab.run(({page}) => page.setViewport({width: 1440, height: 900}))`, reload.
3. Use a small public repository you own: `fill` the URL, click **Load**, screenshot `home.png`; click the contributor pill, screenshot `contributors.png`; Escape, click **Wrap it**.
4. Story: one `tab.run` that clicks **Previous slide** until slide 1, starts `page.screencast({ path: "story.webm" })`, then per slide waits 5.5 s (`SLIDE_DURATION_MS` is 6 s; the animation has finished, the slide has not advanced), takes `page.screenshot` (the END frame, never the first one), clicks **Next slide**, and finally `rec.stop()`. Do not pause the story: paused slides freeze their reveal steps.
5. **Open every PNG**: look for unfinished animations, clipped text, personal data.

## GIF

```bash
bash .agents/skills/screenshots/scripts/gif.sh story.webm docs/screenshots/story.gif   # speed 1.5, 12 fps, 640 px
```

Needs `ffmpeg`; takes about a minute.
