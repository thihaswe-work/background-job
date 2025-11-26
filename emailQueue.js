// emailQueue.js
const Queue = require("bull");

// Create queue (connects to redis on 127.0.0.1:6379 by default)
// const emailQueue = new Queue("emailQueue");

const emailQueue = new Queue("emailQueue", {
  connection: {
    host: "127.0.0.1",
    port: 6379,
    password: "", // optional
  },
});

// Worker: a background processor
// emailQueue.process(async (job) => {
//   console.log("🌐 Processing job...");
//   console.log("Sending email to:", job.data.email);

//   // simulate slow task
//   await new Promise((resolve) => setTimeout(resolve, 10000));

//   console.log("✅ Email sent to:", job.data.email);
// });

// Worker: process all jobs
emailQueue.process(2, async (job) => {
  if (job.data.type === "sendEmail") {
    console.log("🌐 Processing email job...");
    console.log("Sending email to:", job.data.email);

    // simulate slow task
    await new Promise((resolve) => setTimeout(resolve, 10000));

    console.log("✅ Email sent to:", job.data.email);
  } else if (job.data.type === "hourlyTask") {
    console.log("🌐 Running hourly task at:", new Date());

    // simulate some recurring task
    await new Promise((resolve) => setTimeout(resolve, 3000));

    console.log("✅ Hourly task completed");
  }
});

// ===== Add repeatable job =====
(async () => {
  // Remove old repeatable jobs with same jobId to ensure it runs
  const repeatableJobs = await emailQueue.getRepeatableJobs();
  for (const job of repeatableJobs) {
    if (job.id === "hourlyTask") {
      await emailQueue.removeRepeatableByKey(job.key);
      console.log("🗑 Removed old repeatable job");
    }
  }

  // Add new repeatable job every 3 seconds
  await emailQueue.add(
    { type: "hourlyTask" },
    { repeat: { every: 3000 }, jobId: "hourlyTask" }
  );

  console.log("🕒 Repeatable job added (every 3 seconds)");
})();

module.exports = emailQueue;
