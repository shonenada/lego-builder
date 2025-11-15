import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Lego creations table
export const legoCreations = pgTable("lego_creations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  bricksData: jsonb("bricks_data").notNull(), // Store array of placed bricks
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertLegoCreationSchema = createInsertSchema(legoCreations).pick({
  name: true,
  bricksData: true,
});

export type InsertLegoCreation = z.infer<typeof insertLegoCreationSchema>;
export type LegoCreation = typeof legoCreations.$inferSelect;
