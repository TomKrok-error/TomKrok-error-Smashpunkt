# Smashpunkt prototype

Prototype website using Express, EJS and MySQL. The public registration form stores only the fields needed for the registration exercise. The reception page is protected with HTTP Basic authentication and lets reception staff view, edit and delete member records.

## Requirements

- Node.js and npm
- MySQL Server

## Setup on Windows

1. Open a terminal in this project folder.
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Copy `.env.example` to `.env` and set the MySQL credentials and a strong reception password.
4. In MySQL Workbench or the MySQL command line, run `database/schema.sql`.
   If the table already exists, run `database/add-endret-dato.sql` once instead to add the edit timestamp.
5. Grant the application account only the table permissions it needs:

   ```sql
   GRANT SELECT, INSERT, UPDATE, DELETE
     ON smashpunkt.registrerte_brukere
     TO 'smashpunkt_app'@'localhost';
   ```

6. Start the server:

   ```powershell
   npm start
   ```

7. Open `http://localhost:3000`. The reception page is at `/resepsjon`; the browser prompts for the configured username and password.

The database user should have only the permissions needed by the application (SELECT, INSERT, UPDATE and DELETE on `smashpunkt.registrerte_brukere`). Do not use the MySQL root account for the app. HTTP Basic authentication must only be used over HTTPS outside a local development environment.

## Project structure

- `server.js` configures Express and the shared error handlers.
- `database/connection.js` creates the MySQL connection pool.
- `routes/public.js` contains public website and registration routes.
- `routes/reception.js` contains authenticated member-management routes.
- `middleware/` contains receptionist authentication and CSRF protection.
- `utils/member.js` normalizes and validates member form data.

This is a school prototype, not a production-ready service. Before real use, review the privacy notice and lawful basis, retention and deletion process, HTTPS, authentication, rate limiting, backups and operational access controls.
