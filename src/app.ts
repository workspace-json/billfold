import express from "express";
import { requestId } from "./middleware/request-id.ts";
import { createCheckout } from "./routes/checkout.ts";
import { readCheckoutAttempt } from "./webhooks/stripe.ts";

export const app = express();
app.use(express.json());
app.use(requestId);

app.post("/checkout", (request, response) => response.status(201).json(createCheckout(request.body)));
app.post("/webhooks/stripe", (request, response) => response.json(readCheckoutAttempt(request.body.idempotencyKey)));
