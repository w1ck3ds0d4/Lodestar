# Lodestar release smoke test

A ~5-minute manual pass to run on a **packaged build** (not just `cargo`/`vite`)
before shipping. CI only compiles and unit-tests; it cannot catch runtime issues
like window freezes, multi-window regressions, or a broken key round-trip, so do
this on the real app.

## Build

- [ ] `pnpm install` is clean.
- [ ] `pnpm tauri build` succeeds; an installer/exe is produced under
      `src-tauri/target/release/bundle/`.
- [ ] Launch the built app (not `tauri dev`).

## Launch & startup

- [ ] The Lodestar **splash appears immediately**, no blank or frozen window.
- [ ] The splash fades to the **Assistant** view within a second or two.
- [ ] The top bar shows the **Assistant** and **Settings** tabs; switching between
      them does not drop a live session.

## Profile

- [ ] In a profile, **Import file** puts the text of a PDF into the resume field, and then the text of
      a Word file (.docx). A library can work in the unit tests and still fail here, because the
      packaged app freezes `Object.prototype`.

## Answering

- [ ] Type a question into **Ask** and send it -> a streamed answer renders as
      Markdown (code blocks / math where relevant).
- [ ] Switch the model in the top-bar picker -> the menu lists Opus 5, Sonnet 5,
      Haiku 4.5, and Fable 5.1, and the selection sticks.
- [ ] Change the answer style (Auto / Concise / STAR / Code) -> the next answer's
      shape follows it.
- [ ] **Settings -> Answers -> Answer speed**: toggling **Fast mode** and
      **Predicted follow-ups** persists across a relaunch.

## Live listen (if audio is set up)

- [ ] A **Listen** session writes down what is said, once with Deepgram and once on-device;
      the dialog shows You/Them attribution and per-line timestamps.
- [ ] The **delivery coach** in the dialog header shows talk time / pace / filler
      count while you speak, and clears when you stop.
- [ ] When the other party asks something, an **auto-answer** streams in.

## Context capture

- [ ] **Read full page** (button or `Alt+Shift+R`) attaches the focused page's
      text; the Activity log shows the chars captured, and a second click reports
      it as already attached (deduped).
- [ ] On a **Microsoft Edge** tab specifically, Read full page returns the page
      text (not empty) - this was the v0.3.0 reader fix.
- [ ] **Answer screen** / **Snip** answer what is visible on the display.

## Accuracy & review

- [ ] **Settings -> Accuracy**: with the overclaim guard on and a saved profile,
      an answer that claims experience the profile lacks shows a flag under it;
      a well-supported answer shows none.
- [ ] **Settings -> Review -> Debrief**: "Refresh debrief" analyses saved sessions
      and lists topics worst-first (or the empty state if no sessions are saved).
- [ ] Save a session, then run its review pass -> a coach summary renders.
- [ ] **Usage & cost** shows a Claude token/cost estimate and the Deepgram balance.

## Overlay & stealth

- [ ] **Always on top** (Overlay): with it on, raise another always-on-top window
      (e.g. Task Manager); Lodestar returns to the front within ~1s and does not
      steal your keyboard focus.
- [ ] `Alt+Shift+H` hides / shows the window every time, not only the first; so does a double
      click on MB5. After each hide, a click on the tray icon brings it back.
- [ ] Minimize the window: one press of `Alt+Shift+H` brings it back. A press of MB4 does not.
- [ ] With the opacity turned down, it comes back from each of those just as see-through.
- [ ] In capture mode, `Alt+Shift+C` hides / shows the panels every time. A double click on a
      panel's bar changes nothing.
- [ ] "Hide from screen capture" removes the window from a Zoom/Meet/Teams share.
- [ ] The window stays out of the taskbar and Alt+Tab (a hidden owner keeps it
      under Task Manager's Background processes).

## Custom title bar (borderless window)

- [ ] Drag the window by the top bar. A double click on it changes nothing.
- [ ] The minimize and close buttons work. Resize from each edge and corner.

## Secrets at rest (DPAPI encryption)

- [ ] After setting Claude / Deepgram keys, the assistant and listening still work
      (keys decrypt correctly).
- [ ] In `lodestar.db` (the `settings` table), secret values are stored as
      `dpapi:...` ciphertext, **not** plaintext.
      DB path (Windows): `%APPDATA%\com.wickitlab.lodestar\lodestar.db`.
- [ ] Keys saved as plaintext by older builds still work without re-entry (legacy
      plaintext is tolerated and re-encrypted on the next save).

## Data from the old app identifier

- [ ] With data in `%APPDATA%\com.w1ck3ds0d4.jobradar` and no `lodestar.db` in
      `%APPDATA%\com.wickitlab.lodestar`, the first launch copies it: the profile, sessions
      and settings are all there, and the old folder is unchanged.
- [ ] A second launch does not copy again.

## Phone remote (if used)

- [ ] **Settings -> Phone control**: start the LAN server, scan the QR / enter the
      PIN on a phone; the transcript and answers mirror and the remote tiles drive
      Listen / Screen / Read & Answer.

---

When a step fails, capture what you did + the symptom and file it before
shipping. Keep this list updated as features land.
