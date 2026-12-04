# Money Sim desktop test build

A Windows `.exe` for trying Money Sim on other computers. It is separate from the real app: nothing under `src/` or `ios/` changes.

**Build** (on a Mac, from the project folder):

```bash
sh desktop/build.sh
```

That makes `desktop/out/MoneySim.exe`, with the latest app inside it.

**Use** (on Windows): copy `MoneySim.exe` over and double-click it. A small window opens and the app starts in the default browser. Keep the window open while playing; close it to quit. Progress is saved in that browser, so it carries over between runs.

- Windows SmartScreen will warn that the app is unrecognised, because the build is not code-signed. Choose **More info › Run anyway**.
- It serves the app on `127.0.0.1:47821`, reachable from that computer only.
- On a Mac, `node desktop/launcher.cjs` does the same after `npm run build:single`.
