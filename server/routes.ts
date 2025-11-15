import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLegoCreationSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Lego Creations API routes
  
  // Create a new creation
  app.post("/api/creations", async (req, res) => {
    try {
      const data = insertLegoCreationSchema.parse(req.body);
      const creation = await storage.createLegoCreation(data);
      res.json(creation);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Get all creations
  app.get("/api/creations", async (req, res) => {
    try {
      const creations = await storage.getAllLegoCreations();
      res.json(creations);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Get a single creation by ID
  app.get("/api/creations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const creation = await storage.getLegoCreation(id);
      if (!creation) {
        res.status(404).json({ error: "Creation not found" });
        return;
      }
      res.json(creation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });
  
  // Update a creation
  app.put("/api/creations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = insertLegoCreationSchema.partial().parse(req.body);
      const creation = await storage.updateLegoCreation(id, data);
      if (!creation) {
        res.status(404).json({ error: "Creation not found" });
        return;
      }
      res.json(creation);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });
  
  // Delete a creation
  app.delete("/api/creations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteLegoCreation(id);
      if (!success) {
        res.status(404).json({ error: "Creation not found" });
        return;
      }
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
