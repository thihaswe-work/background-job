# Background Job Example

A demo project showcasing background job processing using **Bull** (Redis-backed queue), **Express**, and **Bull Board** for queue monitoring.

## Features

- Background email job processing with simulated delay
- Recurring (cron-like) jobs every 3 seconds
- Bull Board dashboard at `/admin/queues` for real-time queue monitoring
- Configurable via environment variables
- Prisma cart cleanup prototype included

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Redis](https://redis.io/) server running locally (default: `localhost:6379`)

## Quick Start

```bash
# Install dependencies
npm install

# Create environment file (optional)
cp .env.example .env

# Start the server
npm start
```

Open [http://localhost:3000](http://localhost:3000) to submit email jobs.
Open [http://localhost:3000/admin/queues](http://localhost:3000/admin/queues) for the Bull Board dashboard.

## Configuration

Copy `.env.example` to `.env` and customize:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Server port |
| `REDIS_HOST` | `127.0.0.1` | Redis host |
| `REDIS_PORT` | `6379` | Redis port |
| `REDIS_PASSWORD` | _(none)_ | Redis password |

## Project Structure

```
├── index.js              # Entry point
├── server.js             # Express server with Bull Board dashboard
├── emailQueue.js         # Bull queue definition and worker
├── test-for-prisma.js    # Prototype: Bull queue for Prisma cart cleanup
├── .env.example          # Environment variable template
└── package.json
```

## How It Works

1. `emailQueue.js` creates a Bull queue connected to Redis
2. The queue processes jobs with concurrency 2 (two parallel jobs)
3. **`sendEmail`** jobs simulate sending an email with a 10-second delay
4. **`hourlyTask`** is a repeatable job that runs every 3 seconds (3s simulated work)
5. `server.js` serves a web form to submit email jobs and exposes the Bull Board dashboard
6. `index.js` loads environment variables and starts the server

## Prisma Cart Cleanup Prototype

`test-for-prisma.js` demonstrates how to integrate Bull with Prisma ORM. It requires `@prisma/client` and a Prisma schema with a `cart` model (not included by default). Install with:

```bash
npm install @prisma/client
npx prisma init
```

## License

ISC
