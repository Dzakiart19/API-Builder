import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Public API Endpoints
  
  // GET /api/public/messages
  app.get(api.publicMessages.list.path, async (req, res) => {
    const messages = await storage.getPublicMessages();
    res.json(messages);
  });

  // POST /api/public/messages
  app.post(api.publicMessages.create.path, async (req, res) => {
    try {
      const input = api.publicMessages.create.input.parse(req.body);
      const message = await storage.createPublicMessage(input);
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Seed data if empty
  const existing = await storage.getPublicMessages();
  if (existing.length === 0) {
    await storage.createPublicMessage({
      sender: "System",
      content: "Welcome to the public API! This is the first message."
    });
    await storage.createPublicMessage({
      sender: "Developer",
      content: "You can fetch these messages using GET /api/public/messages"
    });
  }

  return httpServer;
}
