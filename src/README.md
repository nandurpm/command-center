# Src

## Purpose

Contains the production implementation of Personal Command Center: command handling, domain rules, storage, reports, and local serving as applicable.

## Contents

- `cli.mjs` — Implements Personal Command Center's command-line interface and coordinates validation, persistence, report generation, and local serving.
- `dashboard.mjs` — Builds Personal Command Center's dashboard view model, summary presentation, and interactive HTML report.
- `plugins.mjs` — Defines Personal Command Center's widget registry, validates plugin contracts, and supplies the built-in widget set.
- `render.mjs` — Generates and serves Personal Command Center's demonstration report through a deployment-friendly HTTP host.
- `report.mjs` — Builds Personal Command Center's self-contained report artifacts and browser-side interactions from validated data.

## Responsibilities

Production behavior belongs here. Generated reports, user data, and repository documentation should remain outside this folder.

## Important Notes

- This folder is part of **Personal Command Center** and should be kept consistent with the commands and architecture documented in the root README.
- Paths and file roles listed above reflect the current repository implementation.

