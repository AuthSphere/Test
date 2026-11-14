import { ProoflineClient, ProoflineError } from "@proofline/sdk";

const token = process.env.PROOFLINE_TOKEN;
const orgId = process.env.PROOFLINE_ORGANIZATION_ID;

if (!token || !orgId) {
  console.error("Missing PROOFLINE_TOKEN or PROOFLINE_ORGANIZATION_ID in environment.");
  process.exit(1);
}

const client = new ProoflineClient({
  baseUrl: process.env.PROOFLINE_BASE_URL || "https://proofline.sh",
  token,
});

async function listPendingReviews() {
  console.log(`Checking reviews that need attention for org ${orgId}...`);
  const reviews = client.iterReviews({
    path: { org_id: orgId },
    query: { attention: "needed" },
  });

  let found = 0;
  for await (const review of reviews) {
    found++;
    console.log(`- ${review.id} (${review.status}) [${review.kind || "review"}]`);
  }

  if (found === 0) {
    console.log("No reviews currently need attention.");
  }
}

async function checkReview(reviewId) {
  let targetId = reviewId;

  if (!targetId) {
    console.log("No review ID provided, finding latest review...");
    const page = await client.listReviews({
      path: { org_id: orgId },
      query: { limit: 1 },
    });

    const latest = page.items?.[0];
    if (!latest) {
      console.log("No reviews found for this organization.");
      return;
    }
    targetId = latest.id;
  }

  console.log(`Waiting for review ${targetId}...`);
  const result = await client.waitForReview(orgId, targetId, {
    timeoutMs: 15 * 60 * 1000,
  });

  console.log(`Status: ${result.status}`);
  if (result.reviewUrl) {
    console.log(`URL: ${result.reviewUrl}`);
  }

  if (result.status === "COMPLETED") {
    console.log("Review passed.");
    process.exit(0);
  }

  if (result.status === "INCOMPLETE") {
    console.warn("Review finished with evidence gaps:");
    for (const gap of result.gaps || []) {
      const reasons = gap.reasonCodes?.length ? gap.reasonCodes.join(", ") : "no reason specified";
      console.warn(`- Assessment ${gap.assessmentId || "unknown"}: ${reasons}`);
    }
    process.exit(1);
  }

  console.error(`Review did not pass: ${result.status}`);
  process.exit(1);
}

// Simple CLI runner
const arg = process.argv[2];

try {
  if (arg === "--list") {
    await listPendingReviews();
  } else {
    // Treat first argument as an optional review ID (e.g. node check.js rev_123)
    await checkReview(arg);
  }
} catch (error) {
  if (error instanceof ProoflineError) {
    console.error(`Proofline error (${error.status}):`, error.detail || error.type);
    if (error.refusal?.reason) {
      console.error(`Refusal reason: ${error.refusal.reason}`);
    }
  } else {
    console.error("Failed to run check:", error.message || error);
  }
  process.exit(1);
}
