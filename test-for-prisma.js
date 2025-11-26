// cleanCartQueue.js
const Queue = require("bull");
const { PrismaClient } = require("@prisma/client"); // example with Prisma
const prisma = new PrismaClient();

const cleanCartQueue = new Queue("cleanCartQueue", {
  connection: { host: "127.0.0.1", port: 6379 },
});

// Worker to process the job
cleanCartQueue.process(async (job) => {
  console.log("🗑 Running clean cart job at", new Date());

  try {
    // Delete all items older than 5 minutes (example)
    const deleted = await prisma.cart.deleteMany({
      where: {
        createdAt: { lt: new Date(Date.now() - 5 * 60 * 1000) },
      },
    });
    console.log(`✅ Deleted ${deleted.count} items from cart`);
  } catch (err) {
    console.error("❌ Error deleting cart items", err);
  }
});

// Repeatable job every 5 minutes
(async () => {
  const existingJobs = await cleanCartQueue.getRepeatableJobs();
  const jobExists = existingJobs.some((j) => j.id === "cleanCartJob");

  if (!jobExists) {
    await cleanCartQueue.add(
      {},
      { repeat: { every: 5 * 60 * 1000 }, jobId: "cleanCartJob" } // 5 minutes
    );
    console.log("🕒 Clean cart repeatable job scheduled every 5 minutes");
  }
})();

module.exports = cleanCartQueue;
