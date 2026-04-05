import { Server as SocketIOServer } from "socket.io";
import type { Server as HttpServer } from "node:http";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

export let io: SocketIOServer;

export interface StudioSocket {
  userId: string;
  role: string;
}

export function setupSocketIO(server: HttpServer): SocketIOServer {
  io = new SocketIOServer(server, {
    cors: {
      origin: env.CORS_ORIGIN,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  const studio = io.of("/studio");

  // JWT auth middleware
  studio.use((socket, next) => {
    const token =
      socket.handshake.auth?.token as string | undefined ||
      socket.handshake.headers?.authorization?.replace("Bearer ", "");

    if (!token) {
      return next(new Error("Authentication token required"));
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as {
        sub: string;
        role: string;
      };
      (socket.data as StudioSocket).userId = decoded.sub;
      (socket.data as StudioSocket).role = decoded.role;
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  studio.on("connection", (socket) => {
    const { userId, role } = socket.data as StudioSocket;
    logger.info({ userId, role }, "Socket.IO client connected to /studio");

    socket.join(`user:${userId}`);

    socket.on("subscribe:execution", (executionId: string) => {
      socket.join(`execution:${executionId}`);
    });

    socket.on("unsubscribe:execution", (executionId: string) => {
      socket.leave(`execution:${executionId}`);
    });

    socket.on("disconnect", () => {
      logger.info({ userId }, "Socket.IO client disconnected");
    });
  });

  return io;
}

export function emitToAll(event: string, data: unknown): void {
  if (!io) {
    logger.warn("Socket.IO not initialized — skipping emit");
    return;
  }
  io.of("/studio").emit(event, data);
}

export function emitToExecution(
  executionId: string,
  event: string,
  data: unknown,
): void {
  if (!io) return;
  io.of("/studio").to(`execution:${executionId}`).emit(event, data);
}
