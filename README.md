# Kalisi

**Watch together, wherever you are.** Kalisi is a free browser watch party for up to five people, with synchronized playback, live chat, voice, video, screen sharing, and games. No account is needed.

**Site:** [vinuthan01.github.io/kalisi](https://vinuthan01.github.io/kalisi/) · **Source:** [github.com/vinuthan01/kalisi](https://github.com/vinuthan01/kalisi)

## Screenshots

<p align="center">
  <img src="./screenshots/home.png" alt="Kalisi home page and interactive watch-party preview" width="48%">
  <img src="./screenshots/features.png" alt="Playback, queue, chat, and games feature cards" width="48%">
</p>
<p align="center">
  <img src="./screenshots/rooms.png" alt="Four public rooms, each showing its current seat count" width="70%">
</p>

## What Kalisi does

- **Private watch rooms:** create a room and share its link. A room has five seats total, including its host.
- **Public rooms:** join one of the four rooms on the home page. Their current occupancy is shown when the room service is reachable.
- **Synchronized playback:** every room member can share play/pause and seeking controls with the room. The host can optionally restrict playback controls to themselves.
- **Video choices:** load YouTube links, supported HTTPS video files (MP4, WebM, or HLS/M3U8), a compatible website video with the optional extension, or a local video file.
- **Queue and skip votes:** add links to the queue, reorder the list, play a queued item next, and vote to skip the current video.
- **Watch-party communication:** text chat, typing indicators, emoji reactions, shared cursor indicators, voice chat, camera, and screen sharing.
- **Local profile and theme:** save a display name and light/dark theme preference on this device. The name is used when joining rooms.
- **Eight built-in games:** seven multiplayer games and a solo Minesweeper board.
- **Optional browser extension:** synchronize compatible HTML5 videos on websites such as Cinejoy, including timeline duration and seek updates, with room-wide playback controls and an optional chat overlay.
- **Handwritten typography:** the site uses Kalam, an open-source typeface distributed under the SIL Open Font License 1.1.
- **Interactive visual design:** responsive feature cards, a pointer-reactive watch-stage preview, and a subtle headline tilt. Motion effects respect the reduced-motion preference.

## Home page

- **Create a private room** makes a new room link; **Join room** accepts a room code.
- **Public rooms** lists Room 1–4. Select a room to join it; the seat count updates as people join or leave.
- The **About** section contains small interactive previews of the playback controls, queue, reactions, and game picker.
- The watch-stage preview has its own play/pause and fullscreen controls. It is a demo, not a live room.
- **Profile** saves or clears the display name for this browser. Names are limited to 20 characters.
- **Dark/Light** switches the theme and saves the choice locally.
- **Quick actions** opens a searchable command menu. Use Ctrl+K (Windows/Linux) or ⌘K (Mac), then search or move with ↑/↓ and press Enter.

## Inside a room

### Joining and inviting

Create a room or enter its code, then choose a display name. Share the room using the invite dialog: copy the link, show its QR code, or send it through WhatsApp. The first person in the room is the host. The **Watching now** panel shows the people and ready status.

### Video and playback

- Paste a YouTube link, HTTPS video-file URL, or HTTPS website URL into the top field and choose **Bring it up**. **Queue** adds it to the playlist instead. Clear the field and press **Bring it up** to stop and clear the current reel.
- Direct video URLs work when the browser can play their format. HLS/M3U8 playback uses Hls.js where supported. YouTube videos must allow embedding; some videos or sites may block playback.
- To play a local file, double-click the idle video stage or choose **More → Open local video**. The uploader's browser streams it to the room; other members do not receive a download of the original file.
- Use the timeline to seek. The transport controls include play/pause, 10-second back/forward, mute, and volume. They stay in one row; on narrow screens, scroll the row horizontally. **Sync** corrects playback drift.
- **Up next** opens the queue. Drag items to reorder them or select an item to play it next. **Skip vote** advances when enough room members vote.
- **Share screen** opens the browser's screen/tab picker and streams the selected tab or screen. Select tab audio in the browser picker if sound should be included. When a website is loaded in another tab, **Share this tab** provides the same fallback directly from the room card.
- If an HTTPS website is not directly playable, use the optional extension below or share that tab. The extension syncs accessible HTML5 videos; browser/site restrictions still apply.

### Chat, voice, camera, and room controls

- Send text in **Live chat**; use **React** for ❤️, 😂, 😮, 👏, or 🍿. Chat also supports typing indicators.
- Turn on **Mic** to talk, or hold **V** for push-to-talk. **Camera** shares your camera after you grant permission.
- Camera previews stack in a vertical strip over the stage so the player keeps its width; camera name labels stay compact in fullscreen.
- The host can select another person in **Watching now** to mute their microphone or remove them from the room.
- **Ready** marks your seat as ready. The host can switch playback permissions between **Everyone** and **Host only**.
- In fullscreen, controls fade after inactivity; moving or interacting brings them back. **Chat pinned** keeps the chat panel visible; **Auto-hide chat** lets it fade after five seconds of inactivity and show again when a new message arrives. **Chat opacity** adjusts its transparency.
- **Get remote control** opens the extension instructions. **Help** opens the booth manual and guided tour. **Leave** exits the room.

### Room control reference

| Control | What it does |
| --- | --- |
| Bring it up | Load the link in the video field; clear the field and press again to clear the reel |
| Queue | Add the link to the room queue |
| Share screen | Share a browser tab or screen |
| Play / Pause | Control playback for the room using the play/pause icon |
| « 10s / 10s » | Jump backward or forward ten seconds |
| Mute / Volume | Adjust playback sound |
| Mic / Camera | Start or stop your microphone/camera |
| React | Send an emoji reaction |
| Chat pinned / Auto-hide chat | Keep fullscreen chat visible or let it fade while idle and wake on new messages |
| Full screen | Expand the room stage |
| Skip vote | Vote to move to the next queued video |
| Sync | Re-align the video timeline |
| Up next | View, reorder, or select queued videos |
| Ready | Toggle your ready status |
| Everyone / Host only | Let everyone control playback or restrict it to the host |
| Chat opacity | Adjust fullscreen chat transparency |
| Leave room | Exit using the leave icon |
| Open local video | Select a video file from the device |

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| Ctrl+K / ⌘K | Open quick actions |
| Space | Play or pause |
| F | Toggle fullscreen |
| M | Mute or unmute |
| R | Re-sync playback |
| Enter | Focus the chat input |
| ← / → | Seek five seconds backward/forward |
| C | Toggle chat |
| 1–5 | Send one of the five reactions |
| Hold V | Push-to-talk while held |

The **Help** dialog includes these shortcuts and can start the guided tour. Button sounds can be muted there too.

## Games

Select a game in the room's **Games** panel. Games are turn-based and synchronize through the room. A game provides **Hide**, **Leave**, and **End for all** actions; completed rounds can be continued or restarted.

| Game | Players |
| --- | ---: |
| Ludo | 2–4 |
| Chess | 2 |
| Tic Tac Toe | 2 |
| Connect Four | 2 |
| Dots and Boxes | 2–5 |
| Reversi | 2 |
| Snakes and Ladders | 2–5 |
| Minesweeper | 1 |

Minesweeper is solo: reveal cells, switch to flag mode (or right-click a cell), and clear the board without opening a mine. Chess enforces legal moves and supports castling, en passant, and automatic queen promotion.

## Optional Kalisi Sync extension

The extension is only needed for compatible HTML5 videos on other websites; built-in room playback and screen sharing do not require it.

1. **Chrome/Edge:** open `chrome://extensions` or `edge://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the `extension/` folder.
2. **Firefox:** open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and select `extension/manifest.json`.
3. Keep the Kalisi room open. Load the video's HTTPS page URL in the room, open that page in another tab, then open the extension popup on the video tab and choose **Control this tab**. Reload the page first if prompted.
4. Friends can control the room reel with the normal Play/Pause, back, forward, and timeline controls. For each friend's local copy to follow the room, install the extension and choose **Control this tab** in that browser too.

The extension synchronizes play, pause, seek, and playback speed when it can access a standard HTML5 video element. Its popup also has a toggle for the chat overlay on video pages. If the page is incompatible, use **Share screen** instead.

**Permission note:** the current extension manifest grants access to all sites so it can work on arbitrary video pages. Review `extension/manifest.json` before installing, and narrow its host permissions/matches if you only want specific sites. It does not bypass site protections or capture restrictions.

## Run locally

Kalisi is a static site: there is no build step, package installation, API key, or Kalisi server to configure. From the project root, start a local HTTP server:

```powershell
py -m http.server 8000
```

Open <http://localhost:8000>. Do not open `index.html` directly as a `file://` URL. Internet access is needed for room connections and the external services/assets used by the page (PeerJS, YouTube, Hls.js, QR code, icons, and Kalam from Google Fonts). Kalam is licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/).

## Requirements and limitations

- Use a current browser with WebRTC/media support. Camera, microphone, and screen sharing require permission and a secure context: HTTPS or localhost. Screen sharing generally requires a desktop browser.
- Rooms use PeerJS's public signaling service and peer connections; an internet connection is required. There is no account or dedicated Kalisi backend to configure.
- YouTube embedding depends on the video owner's settings. A site's HTML5 video may be inaccessible to the extension; use screen sharing as a fallback.
- Local-file playback depends on browser codec support. The person who selected the file must stay connected and share it with the room.
- The browser extension is optional and has broad site access in its current manifest; review its permissions before use.

## Project files

- `index.html` — home page, room interface, dialogs, and script loading.
- `style.css`, `games.css` — responsive site and game styling.
- `js/` — room sync, video playback, public rooms, chat, media sharing, UI, and games.
- `extension/` — Kalisi Sync extension source.
- `kalisi-extension.zip` — packaged extension download.
- `screenshots/` — README screenshots.
- `404.html` — GitHub Pages project-site fallback.

## Contributing and license

See [CONTRIBUTING.md](./CONTRIBUTING.md). Room changes should be checked with at least two browser tabs or devices. Kalisi is released under the [MIT License](./LICENSE).
