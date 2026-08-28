import "dotenv/config";
import { Inngest } from "inngest";
import express from 'express'
import { serve } from "inngest/express";

const app = express()

const PORT = process.env.PORT || 3000;
const INNGEST_APP_ID = process.env.INNGEST_APP_ID || "ingest-app-test";
const INNGEST_SIGNING_KEY = process.env.INNGEST_SIGNING_KEY;
const INNGEST_EVENT_KEY = process.env.INNGEST_EVENT_KEY;

// Create a client to send and receive events
export const inngest = new Inngest({
  id: INNGEST_APP_ID,
  eventKey: INNGEST_EVENT_KEY,
});

// Your new function:
const helloWorld = inngest.createFunction(
  { id: "hello-world", triggers: [{ event: "test/hello.world" }] },
  async ({ event, step }) => {
    await step.sleep("wait-a-moment", "1s");
    if(!event.data.email) throw new Error("Invalid email")
    return { message: `Hello ${event.data.email}!` };
  },
);

app.use(express.json());
app.use(
  // Expose the middleware on our recommended path at `/api/inngest`.
  "/api/inngest",
  serve({
    client: inngest,
    functions: [helloWorld],
    signingKey: INNGEST_SIGNING_KEY,
  })
);

app.listen(PORT, () => console.log(`Server running at port ${PORT}`))
