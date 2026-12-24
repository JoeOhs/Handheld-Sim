# Handheld Sim

Local SF3000 menu simulator. Run with Node 22.15+ (tested on 26) from this folder. No package installation required.

    node server.cjs

Open http://127.0.0.1:3038 and stop the server with Ctrl+C.
The default input is ../Handheld-Arcade/cubegm. To use a different complete stock folder, set CUBEGM before launching. Optional ART_ROOT points to the parent of system folders such as GBA/images and PS/images (default ..). Restart after changing assets.

The server decodes the stock UI_Res, resource and ui_en CPDs in memory. It reads loose English labels, sound effects, catalog metadata and optional PNG covers. It has no ROM loader or filesystem write endpoint. Keep all content outside this repository. Favorites, history and settings live in browser storage.

## Controls

- Arrows browse. Q/E (L1/R1) change pages or jump ten titles. Enter selects, Esc returns.
- X toggles favorite. Y opens search. Type a query, then Tab to results and Enter to preview. Backspace deletes. The virtual controls work too. Start switches search focus.
- Space opens the pause menu from a preview. Choose Resume or Quit.
- Z/C press L2/R2. The rear buttons light while held, without changing menus. Search keeps letter keys for typing. Standard gamepads use buttons 4/5 for L1/R1 and triggers 6/7 for L2/R2. Gameplay is not emulated.
- Standard browser gamepads use the left stick or D-pad, face buttons, shoulders and Start. Click the page and press a gamepad button first.
- Use the fullscreen button for display only. Escape exits browser fullscreen.

This is a visual simulation. Page order, timing, button behavior and battery level are approximations. Media playback, Downloads, language switching, remapping, save states and game execution are outside this build. Factory reset affects browser preferences only. Scaling mode stores a preference for the simulated game screen.

## Scarlett startup preview

Launch with node server.cjs. For a second instance in PowerShell, set $env:PORT=3039 before starting. Open http://127.0.0.1:3039/ for that instance. Append ?stock to use the original menu.

The cabinet and TreeFrogUI previews show the avacado labs splash from `../Scarlett-Intro/avacado-labs/preview.png` for 1.6 seconds, then play `../Scarlett-Intro/SD-Intro2/intro.mp4` with its original stereo audio at the simulator volume. If the browser blocks audio autoplay, click Play with sound or press Enter to start from the beginning. Press Start or click Skip intro to go straight to the menu. Replay startup resets the current page. Use Start on the home screen for settings.

The launcher reads ../TreeFrogUI-SF3000HD-NoHDMI/SD-Root/frogui artwork and font files and lists ../Curated-8GB/Library/roms filenames and PNG artwork. The local server does not serve game binaries. Search and game preview screens retain stock simulator behavior. No firmware executes here.

## Interactive cabinet

The right panel shows the selected game's local artwork after 180 ms without scrolling. Missing artwork falls back to a system icon and “NO PREVIEW”. The search keyboard temporarily takes the artwork space. Switch to results to see previews again.

The CRT shows seven games at a time. Up/down moves one title and wraps at either end. Hold a direction on the gamepad to repeat, or scroll with the mouse wheel. Left/right jumps one page. L1/R1 (Q/E) moves between initial letters in sorted console lists. L2/R2 (Z/C) skips 50 titles and stops at either end. Favorites, recents and saved slots retain their own order, so letter jumps there follow consecutive groups. Click a row to select it and click the selected row to open it.

Use Y to search. Type directly or choose letters with the D-pad and A. Start or Tab switches between the keyboard and results. Escape or B closes search.

Place cabinet.png and systems.png in ../Scarlett-Intro. Restart the server. With the curated library present, the cabinet is the default. The interface selector or ?frog and ?stock keep the earlier previews available. For a separate session set $env:PORT=3040 before running node server.cjs.

Left/right or dragging the stick browses systems. Up selects Settings. Down selects Favorites, then Saved States. A opens, B backs out. Start opens the quick menu. X jumps to Favorites on the cabinet or toggles a game in a list. Y searches the selected system. From a game preview, Start then Save preview slot stores the title in browser storage. X removes a slot in the Saved States list. No emulator state or game data is saved.
