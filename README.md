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

The preview displays ../Scarlett-Intro/182.png for 1.6 seconds, plays Scarletts-Arcade.mp4 from the same directory, then opens a browser recreation of the red vertical TreeFrogUI menu. Press Start or click Skip intro to go straight to the menu. Replay startup resets the current page. Use Start on the home screen for settings.

The launcher reads ../TreeFrogUI-SF3000HD-NoHDMI/SD-Root/frogui artwork and font files and lists ../Curated-8GB/Library/roms filenames and PNG artwork. The local server does not serve game binaries. Search and game preview screens retain stock simulator behavior. No firmware executes here.
