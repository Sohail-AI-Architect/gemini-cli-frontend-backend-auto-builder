# Three-entry giveaway API

Accept up to three unique entries and draw one winner without publishing contact details.

[![CI](https://github.com/Sohail-AI-Architect/gemini-cli-frontend-backend-auto-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/Sohail-AI-Architect/gemini-cli-frontend-backend-auto-builder/actions/workflows/ci.yml) ![Express](https://img.shields.io/badge/Express-155e75?style=flat-square) ![SQLite](https://img.shields.io/badge/SQLite-374151?style=flat-square)

[Check runs](https://github.com/Sohail-AI-Architect/gemini-cli-frontend-backend-auto-builder/actions) · [Report an issue](https://github.com/Sohail-AI-Architect/gemini-cli-frontend-backend-auto-builder/issues)

## How it works

Express validates each submission. SQLite reserves a slot in an immediate transaction and stores the entry in a local database. GET /winner returns only name and city.

## Run locally

Use Node.js 24 and npm.

~~~sh
git clone https://github.com/Sohail-AI-Architect/gemini-cli-frontend-backend-auto-builder.git
cd gemini-cli-frontend-backend-auto-builder
npm ci
npm start
~~~

This API-only demo uses Node 24 built-in SQLite. POST JSON to /submit on port 3000 with name, city, email and dob in YYYY-MM-DD format. Use synthetic data. The database is created at startup. No service keys are required.

## Verify changes

~~~sh
npm run lint
npm run build
npm test
~~~
