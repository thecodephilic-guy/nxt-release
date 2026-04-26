# Release Checklist Tool

A simple Next.js application to manage software releases and their deployment steps. Built with Next.js (App Router), Tailwind CSS, Drizzle ORM, and Neon PostgreSQL.

## Features
- **Single-Page Application (SPA)**: Navigation between the releases list and the details view is handled entirely via React state without full page reloads.
- View a list of all planned, ongoing, and done releases.
- Create new releases specifying a name, target date, and optional notes.
- Check and uncheck deployment steps dynamically, affecting the release's overall status.
- Update additional notes for any release.
- Delete a release.

## Tech Stack
- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL (Neon Database Serverless)
- **ORM**: Drizzle ORM

## Local Setup

1. **Clone the repository and install dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   Create a `.env` file in the root of the project:
   ```env
   DATABASE_URL=postgresql://<user>:<password>@<neon-endpoint>/<dbname>?sslmode=require
   ```

3. **Database Migration**
   Push the schema to your Neon database:
   ```bash
   npx drizzle-kit push
   ```

4. **Start the Development Server**
   ```bash
   npm run dev
   ```

5. **Open the App**
   Visit `http://localhost:3000` in your browser.

## Database Schema

We have a single table `releases`:
- `id`: UUID (Primary Key)
- `name`: Text (Not Null)
- `date`: Timestamp (Not Null)
- `info`: Text (Optional)
- `stepStates`: JSONB (Stores a mapping of step ID to boolean value. Default: `{}`)

## API Endpoints

### `GET /api/releases`
Fetches a list of all releases, ordered by date descending.
- **Response**: `200 OK` Array of Release objects.

### `POST /api/releases`
Creates a new release.
- **Body**: `{ "name": "v1.0", "date": "2026-05-01", "info": "Initial release" }`
- **Response**: `201 Created` Returns the created Release object.

### `PATCH /api/releases/:id`
Updates a release's info or step states.
- **Body**: `{ "info": "New info" }` OR `{ "stepStates": { "1": true, "2": false } }`
- **Response**: `200 OK` Returns the updated Release object.

### `DELETE /api/releases/:id`
Deletes a specific release.
- **Response**: `200 OK` Returns `{ "success": true }`.
