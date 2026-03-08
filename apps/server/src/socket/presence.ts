import { Server, Socket } from "socket.io";
import { redis } from "../lib/redis";
import type { User, ServerToClientEvents, ClientToServerEvents } from "shared-types";

const USERS_KEY = "webdrop:online_users";

export function setupPresence(
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>,
) {
  socket.on("user:join", async (name, deviceType) => {
    const user: User = {
      socketId: socket.id,
      name,
      deviceType: deviceType as User["deviceType"],
      joinedAt: Date.now(),
    };

    await redis.hset(USERS_KEY, { [socket.id]: JSON.stringify(user) });
    await redis.expire(USERS_KEY, 7200);

    socket.broadcast.emit("user:joined", user);

    const all = await redis.hgetall<Record<string, string>>(USERS_KEY);
    const users: User[] = Object.values(all || {})
      .map((v) => JSON.parse(v as string))
      .filter((u) => u.socketId !== socket.id);

    socket.emit("users:list", users);
  });

  socket.on("disconnect", async () => {
    await redis.hdel(USERS_KEY, socket.id);
    io.emit("user:left", socket.id);
  });
}
