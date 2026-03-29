# Gym Membership Management System

This is a full-stack web application for managing gym memberships. Users can register, login, view available gym plans, and join a plan. Admins can add and delete plans.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (Vanilla)
- **Backend:** Node.js, Express.js
- **Database:** MySQL (using `mysql2` package)
- **Authentication:** Password hashing with `bcryptjs`

## Project Structure

- `public/`: Contains the frontend HTML, CSS, and JS files.
- `server/`: Contains the main Express server logic.
- `config/`: Database connection configuration.
- `routes/`: API routes for authentication, plans, memberships, and contacts.

## How to Run

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Database Setup (SQLite, no username/password needed):**
   - SQLite database file path defaults to `data/gym.db`. Configure via `.env` with `DB_FILE` if needed.
   - Run `npm run dev` once; app auto-creates the file and enables foreign keys.
   - Alternatively run setup script against SQLite:

   ```bash
   sqlite3 data/gym.db < setup.sql
   ```

   - Table definitions are in `setup.sql` (AUTOINCREMENT and SQLite types).

3. **Environment Variables:**
   - Create a `.env` file in the root directory.
   - Add your MySQL credentials:
     ```env
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_password
     DB_NAME=gym_db
     PORT=3000
     ```

4. **Start the Server:**
   ```bash
   npm run dev
   ```

## Git Instructions

```bash
git init
git add .
git commit -m "gym project"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

## Deployment Steps

1. Set up a MySQL database on your hosting provider (e.g., AWS RDS, DigitalOcean, or a shared hosting).
2. Update the environment variables in your hosting provider's dashboard.
3. Ensure the `PORT` is set to 3000 or as required by the host.
4. Deploy the code to a platform like Heroku, Render, or Vercel (with a backend adapter).
