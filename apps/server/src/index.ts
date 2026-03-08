import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { setupPresence } from "./socket/presence";
import { setupSignaling } from "./socket/signaling";
import uploadRouter from "./routes/upload";
import historyRouter from "./routes/history";
import type { ServerToClientEvents, ClientToServerEvents } from "shared-types";

const app = express();
const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: { origin: process.env.FRONTEND_URL, methods: ["GET", "POST"] },
});

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(helmet());
app.use(express.json());
app.use(rateLimit({ windowMs: 60_000, limit: 120 }));

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api/upload", uploadRouter);
app.use("/api/history", historyRouter);

io.on("connection", (socket) => {
  console.log("connected:", socket.id);
  setupPresence(io, socket);
  setupSignaling(io, socket);
  socket.on("disconnect", () => console.log("disconnected:", socket.id));
});

httpServer.listen(process.env.PORT || 4000, () => {
  console.log(`Server running on port ${process.env.PORT || 4000}`);
});
