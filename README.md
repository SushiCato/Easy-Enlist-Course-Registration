# Easy Enlist

Easy Enlist is a course registration application for UAlbany students. Students can search for sections that meet their degree requirements, check prerequisites and schedule conflicts, and register for lectures with their required labs, discussions, or corequisites. My Schedule displays registered courses by semester. My Degree tracks completed courses and credits toward graduation.

The application uses React, Node.js, Express, and MongoDB. The sample catalog includes Computer Science, Physics, and Statistics majors and Astronomy, Mathematics, and Statistics minors. The application role is **student**. Students create an account with a student ID and password and select their major and optional minor.

## Setup

Use Node.js 24 and a MongoDB connection that supports transactions. Copy `server/.env.example` to `server/.env` and enter the connection string for the project database:

```dotenv
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/
MONGO_DB_NAME=easyenlist_m5
```

## Run the application

From the repository root, start the server:

```sh
cd server
npm ci
npm start
```

In a second terminal, start the client from the repository root:

```sh
cd client
npm ci
npm run dev
```

Open the URL printed by the client. The server listens on port 9000.
