import { Server, Socket } from "socket.io";
import type { ServerToClientEvents, ClientToServerEvents } from "shared-types";

export function setupSignaling(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>,
) {
  socket.on("transfer:request", (payload) => {
    io.to(payload.toSocketId).emit("transfer:request", payload);
  });

  socket.on("transfer:accept", ({ transferId, fromSocketId }) => {
    io.to(fromSocketId).emit("transfer:accepted", transferId);
  });

  socket.on("transfer:reject", ({ transferId, fromSocketId }) => {
    io.to(fromSocketId).emit("transfer:rejected", transferId);
  });

  socket.on("transfer:cancel", ({ transferId, toSocketId }) => {
    io.to(toSocketId).emit("transfer:cancelled", transferId);
  });

  socket.on("signal:offer", (payload) => {
    io.to(payload.to).emit("signal:offer", payload);
  });

  socket.on("signal:answer", (payload) => {
    io.to(payload.to).emit("signal:answer", payload);
  });

  socket.on("signal:ice", (payload) => {
    io.to(payload.to).emit("signal:ice", payload);
  });
}
