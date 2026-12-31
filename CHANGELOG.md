# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

- Auto-answer no longer ignores a question written in a non-Latin script such as Russian, Chinese
  or Japanese. It was treated as filler like "okay" and never sent.

## [0.4.1] - 2026-12-22

- On-device transcription writes what is said. In every release so far it wrote nonsense such as
  "(humming)" for clear speech. Auto-answer still needs Deepgram: it does not react to on-device
  lines yet.
- Importing a Word file as a resume works. In every release so far it failed with an error, and only
  PDF and text files worked.
- Security: the app no longer trusts certificates from the emSign intermediates whose private keys
  are public. Someone on the network path could have used one to pose as Anthropic or Deepgram and
  read what the app sends, API keys included (RUSTSEC-2026-0381, RUSTSEC-2026-0382).
- Security: seven more libraries with published advisories are updated, among them SQLite and the
  JSON parser. The phone companion compares the PIN in constant time.
- `Alt+Shift+H`, the tray's Hide and `Alt+Shift+C` hide the window or panels every time. After the
  shortcut had brought them back, the next press did nothing.
- One press of `Alt+Shift+H` brings a minimized window back. It took two. Using MB4 no longer brings
  it back by accident.
- A tray click brings the window back after a double click on MB5 hid it.
- The opacity setting survives hiding and showing. The window used to come back solid.
- A double click on the bar of a capture panel no longer makes it vanish or fill the screen.
- Tauri 2.13, and newer versions of the libraries that capture the screen, read pages and open PDF
  files.

## [0.4.0] - 2026-11-25

- Phone companion hardened: pairing and the local connection are tightened for public use.
- Key storage fails closed: if the system credential store is unavailable, keys are not written to disk.
- App id renamed, with a one-time copy of existing data to the new location.
- Release workflow builds the installers on a clean runner and publishes SHA256 checksums.
- Docs rewritten for public users.

## [0.3.0] - 2026-09-16

- Assistant-only rebuild: Search, Tracker and Study features removed, scope fixed to the
  live interview copilot (#106, #107).
- Delivery coach, fast mode, predicted follow-ups, overclaim guard, and session debrief.
- README rewritten for the assistant-only interview copilot; smoke test updated.

## [0.2.1] - 2026-07-08

- The MB5 recall shortcut raises the overlay to the front without stealing focus.

## [0.2.0] - 2026-07-06

- App renamed from JobRadar to Lodestar.
- Discreet always-on-top overlay window with a live-answer toolbar and timer.
- Richer assistant answers: approach, commented code and steps.
- Keyboard-shortcuts reference, capture-safe dropdowns, and no native title tooltips.
- Live GPU-temperature tray icon and background launch by default.
- Claude Sonnet 5 added to the model list.

## [0.1.1] - 2026-06-30

- Deep dive answer style and a style picker in capture mode.
- Code-steps answer style.

## [0.1.0] - 2026-06-29

- Initial release, when Lodestar was a local-first job-market search tool.
