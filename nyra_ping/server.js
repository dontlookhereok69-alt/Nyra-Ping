import express from "express";
import webpush from "web-push";
import fs from "node:fs";

const app = express();
app.use(express.json());
app.use(express.static("public"));

const PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;

if (!PUBLIC_KEY || !PRIVATE_KEY) {
  console.error("Missing VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY.");
  console.error("Run: npm run generate-vapid");
  process.exit(1);
}

webpush.setVapidDetails(
  "mailto:replace-with-your-email@example.com",
  PUBLIC_KEY,
  PRIVATE_KEY
);

const DB = "./subscriptions.json";
let subscriptions = fs.existsSync(DB)
  ? JSON.parse(fs.readFileSync(DB, "utf8"))
  : [];

function save() {
  fs.writeFileSync(DB, JSON.stringify(subscriptions, null, 2));
}

app.get("/api/public-key", (_, res) => res.json({ publicKey: PUBLIC_KEY }));

app.post("/api/subscribe", (req, res) => {
  const sub = req.body;
  if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
    return res.status(400).json({ error: "Invalid subscription" });
  }
  if (!subscriptions.some(x => x.endpoint === sub.endpoint)) {
    subscriptions.push(sub);
    save();
  }
  res.json({ ok: true });
});

app.post("/api/ping", async (req, res) => {
  const text = String(req.body?.text || "").trim().slice(0, 180);
  if (!text) return res.status(400).json({ error: "Message is empty" });

  const payload = JSON.stringify({
    title: "Nyra Ping",
    body: text,
    url: "/"
  });

  const results = await Promise.allSettled(
    subscriptions.map(sub => webpush.sendNotification(sub, payload))
  );

  const dead = [];
  results.forEach((r, i) => {
    if (r.status === "rejected" && [404, 410].includes(r.reason?.statusCode)) {
      dead.push(i);
    }
  });

  subscriptions = subscriptions.filter((_, i) => !dead.includes(i));
  save();

  res.json({
    ok: true,
    deliveredTo: subscriptions.length
  });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Nyra Ping running on http://localhost:" + (process.env.PORT || 3000));
});