# Personal Command Center

**Personal Command Center** is a portable, local-first browser dashboard. It combines time, calendar, links, notes, tasks, lightweight browser status, and a calculator launcher in a configurable widget layout. Preferences and content are stored in the browser; the generated local server binds only to `127.0.0.1`.

> **Data boundary:** The dashboard does not create an account, collect data in the background, or upload notes, tasks, links, or configuration. Exported configuration is sanitized and rejects credential-like property names, including tokens, passwords, secrets, cookies, API keys, and authorization fields.

## Widgets

| Widget | Default state | Local behavior |
|---|---:|---|
| Clock and calendar | Enabled | Uses the browser’s current local date and time. |
| Quick links | Enabled | Stores up to 30 browser-local HTTP(S) links. |
| Notes and tasks | Enabled | Stores browser-local notes and up to 100 tasks. |
| System and network status | Enabled | Displays browser capability and online/offline signals only; neither is a health or reachability guarantee. |
| Calculator launcher | Enabled | Runs the local Ohm’s-law relation `V = I × R`. |
| Focus demo | Enabled | Demonstrates a first-party plugin widget contract. |
| Weather adapter | Disabled | Makes a user-triggered public forecast request only after enablement and a manual refresh. |
| GitHub adapter | Disabled | Makes a user-triggered request for public profile data only after enablement and a manual refresh. |

The weather adapter sends only user-entered latitude and longitude to Open-Meteo’s forecast endpoint when the user presses **Refresh weather**. The GitHub adapter accepts only a public username and requests a public user profile when the user presses **Refresh public profile**. Neither widget accepts or stores a token, cannot access private data, and has no automatic refresh loop. The dashboard’s request fields and display behavior follow the providers’ published documentation.[1][2]

## Local Linux and Windows use

Install **Node.js 22+** and pnpm.

| Task | Linux / macOS shell | Windows PowerShell or Command Prompt |
|---|---|---|
| Generate local dashboard | `./run-local.sh demo --out reports/demo` | `run-local.cmd demo --out reports\demo` |
| Serve the generated dashboard | `./run-local.sh serve reports/demo --port=4081` | `run-local.cmd serve reports\demo --port=4081` |
| Validate a sanitized configuration | `./run-local.sh validate-config config.json` | `run-local.cmd validate-config config.json` |

The local serving port is configurable; replace `4081` with any available port. There is no hosted site URL for this repository.

## Configure, reorder, import, and export

The sidebar offers enable/disable controls and arrow-based ordering. Browser storage persists the layout, widget settings, quick links, notes, and tasks locally. Export produces a versioned JSON configuration without credentials. Import validates the version, registered widget IDs, unique ordering, safe links, text limits, task limits, and sensitive-field rule before any data is written locally.

Import/export is designed for user-controlled migration between browsers or devices. It is not cloud synchronization, version control, encrypted backup, identity management, or shared collaboration. Review exported content before sharing it because notes, task labels, and quick-link labels can still contain personal information even though credentials are rejected.

## Plugin developer guide

First-party demo widgets are registered in `src/plugins.mjs`. A widget needs a lowercase slug ID, title, description, `defaultConfig`, and `render(context)` function.

```js
registry.register({
  id: "focus",
  title: "Focus demo",
  description: "Example first-party plugin widget.",
  defaultConfig: { message: "Choose one meaningful task." },
  render: ({ config }) => config.message
});
```

The registry rejects malformed or duplicate IDs. Rendering is isolated: a throwing widget reports a safe error result rather than taking down the rest of the registry. For security, the browser dashboard **does not load plugin code** from imported configuration, local storage, or a remote URL. Add and review source-controlled first-party plugins only, then extend the local UI renderer intentionally.

## Validation

```bash
pnpm install
pnpm test
pnpm check
pnpm demo
```

The automated suite covers widget registration, duplicate rejection, render failure isolation, local configuration persistence, safe import/export, sensitive-field rejection, and browser-widget/adaptor contract rendering.

## References

[1]: https://open-meteo.com/en/docs "Open-Meteo Forecast API documentation"
[2]: https://docs.github.com/rest/repos/repos "GitHub REST API documentation"

## License

MIT.

## Live Render Demo

A responsive, synthetic/demo report is available at [https://command-center-3dwl.onrender.com](https://command-center-3dwl.onrender.com). The hosted view is read-only and preserves the repository's documented local-first boundaries.

<!-- render-live-url:https://command-center-3dwl.onrender.com -->

<!-- clear-use-guide -->
## Clear use guide

### Install

Use Node.js 22 or newer, clone this repository, and install its dependencies:

```bash
git clone https://github.com/nandurpm/command-center.git
cd command-center
pnpm install
```

### Open it locally

Start the local web/report server:

```bash
pnpm start
```

Then open the URL printed by the terminal. The production report hosts use http://localhost:4080 unless a different PORT value is set. To choose another port, use PORT=5050 pnpm start on Linux/macOS or set PORT=5050 && pnpm start in Windows Command Prompt.


### Use the hosted version

**Live URL:** [https://command-center-3dwl.onrender.com](https://command-center-3dwl.onrender.com)

The hosted version is a browser-friendly report or application view. It runs on Render’s free tier, so the first request after inactivity can take longer while the instance starts.

### Windows and Linux

The same Node.js commands work in Windows PowerShell, Windows Command Prompt, and a Linux terminal. Use the platform-specific port command above only when you need a non-default local port.

### Important scope

This project follows its existing local-first and read-only boundaries. Demo/report content is generated or supplied through the documented local workflow; a hosted page does not provide hidden access to your device, private files, hardware, accounts, or network.

## Project structure

| Path | Responsibility |
|---|---|
| [`notes/`](notes/README.md) | Contains design verification notes and screenshots that support maintainers but are not loaded by the application at runtime. |
| [`src/`](src/README.md) | Contains the production implementation of Personal Command Center: command handling, domain rules, storage, reports, and local serving as applicable. |
| [`tests/`](tests/README.md) | Contains automated regression tests for Personal Command Center's public behavior and important safety constraints. |

Important root files include `package.json` for supported commands, `run-local.sh` and `run-local.cmd` where present for platform launchers, and this README as the primary developer entry point.

## Documentation map

- [`notes/README.md`](notes/README.md) — Contains design verification notes and screenshots that support maintainers but are not loaded by the application at runtime.
- [`src/README.md`](src/README.md) — Contains the production implementation of Personal Command Center: command handling, domain rules, storage, reports, and local serving as applicable.
- [`tests/README.md`](tests/README.md) — Contains automated regression tests for Personal Command Center's public behavior and important safety constraints.

