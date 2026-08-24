# Local visual verification

The generated dashboard at `http://127.0.0.1:4093` rendered its clock, calendar, quick links, notes, tasks, system status, network status, calculator launcher, focus demo, configuration sidebar, safe import/export controls, and first-party plugin guide. The initial desktop layout used a sidebar plus multi-column widget grid and the calculator launcher displayed the expected `24 V` result for `2 A × 12 Ω`.

The weather and GitHub adapters were listed in the ordering controls but disabled by default. Explicitly enabling the weather adapter displayed its coordinate inputs, manual **Refresh weather** action, clear no-credential boundary, and `No request made` state; enabling alone did not make a network request.

A `390 × 844` narrow-viewport capture saved as `notes/screenshots/mobile-390.png` showed the hero, local-data boundary, and widgets stacking into a readable single-column layout without horizontal clipping. The sidebar controls follow the dashboard content at the responsive breakpoint.
