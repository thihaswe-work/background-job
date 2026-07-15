// // server.js
// const express = require("express");
// const emailQueue = require("./emailQueue");

// const app = express();
// app.use(express.json());

// app.post("/send-email", async (req, res) => {
//   const { email } = req.body;

//   // Add job to queue (background)
//   await emailQueue.add({ email });

//   res.json({
//     status: "queued",
//     message: `Email will be sent to ${email} in background`,
//   });
// });

// app.listen(3000, () => {
//   console.log("🚀 Server running on http://localhost:3000");
// });

const express = require("express");
const emailQueue = require("./emailQueue");
const path = require("path");
const { createBullBoard } = require("@bull-board/api");
const { BullAdapter } = require("@bull-board/api/bullAdapter");
const { ExpressAdapter } = require("@bull-board/express");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // for form data

// ===== Bull Board setup =====
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/admin/queues"); // route for dashboard

createBullBoard({
  queues: [new BullAdapter(emailQueue)],
  serverAdapter: serverAdapter,
});

// Use the adapter router directly
app.use("/admin/queues", serverAdapter.getRouter());

// Serve a simple HTML page
app.get("/", (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Send Email Test</title>
      </head>
      <body style="font-family:sans-serif; text-align:center; margin-top:50px;">
        <h1>Background Email Sender</h1>
        <form method="POST" action="/send-email">
          <input type="email" name="email" placeholder="Enter email" required style="padding:8px; width:250px;">
          <button type="submit" style="padding:8px 16px; margin-left:8px;">Send Email</button>
        </form>
      </body>
    </html>
  `);
});
// server.js POST /send-email
app.post("/send-email", async (req, res) => {
  const { email } = req.body;

  // Add job with type
  await emailQueue.add({
    type: "sendEmail", // <-- important!
    email: email,
  });

  // Respond to user
  res.send(`
    <html>
      <body style="text-align:center; margin-top:50px; font-family:sans-serif;">
        <h1>✅ Email Queued!</h1>
        <p>Email will be sent to: <strong>${email}</strong></p>
        <a href="/">Go Back</a>
      </body>
    </html>
  `);
});

const PORT = parseInt(process.env.PORT, 10) || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
