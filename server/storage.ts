import { users, type User, type InsertUser, legoCreations, type LegoCreation, type InsertLegoCreation } from "@shared/schema";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, desc } from "drizzle-orm";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Lego creations
  createLegoCreation(creation: InsertLegoCreation): Promise<LegoCreation>;
  getLegoCreation(id: number): Promise<LegoCreation | undefined>;
  getAllLegoCreations(): Promise<LegoCreation[]>;
  updateLegoCreation(id: number, creation: Partial<InsertLegoCreation>): Promise<LegoCreation | undefined>;
  deleteLegoCreation(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private legoCreations: Map<number, LegoCreation>;
  currentUserId: number;
  currentCreationId: number;

  constructor() {
    this.users = new Map();
    this.legoCreations = new Map();
    this.currentUserId = 1;
    this.currentCreationId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  async createLegoCreation(creation: InsertLegoCreation): Promise<LegoCreation> {
    const id = this.currentCreationId++;
    const now = new Date();
    const legoCreation: LegoCreation = {
      id,
      name: creation.name,
      bricksData: creation.bricksData,
      createdAt: now,
      updatedAt: now,
    };
    this.legoCreations.set(id, legoCreation);
    return legoCreation;
  }
  
  async getLegoCreation(id: number): Promise<LegoCreation | undefined> {
    return this.legoCreations.get(id);
  }
  
  async getAllLegoCreations(): Promise<LegoCreation[]> {
    return Array.from(this.legoCreations.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }
  
  async updateLegoCreation(id: number, creation: Partial<InsertLegoCreation>): Promise<LegoCreation | undefined> {
    const existing = this.legoCreations.get(id);
    if (!existing) return undefined;
    
    const updated: LegoCreation = {
      ...existing,
      ...creation,
      id,
      updatedAt: new Date(),
    };
    this.legoCreations.set(id, updated);
    return updated;
  }
  
  async deleteLegoCreation(id: number): Promise<boolean> {
    return this.legoCreations.delete(id);
  }
}

// Database storage implementation
export class DbStorage implements IStorage {
  private db: ReturnType<typeof drizzle>;

  constructor() {
    const sql = neon(process.env.DATABASE_URL!);
    this.db = drizzle(sql);
  }
  
  async getUser(id: number): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(insertUser).returning();
    return result[0];
  }
  
  async createLegoCreation(creation: InsertLegoCreation): Promise<LegoCreation> {
    const result = await this.db.insert(legoCreations).values(creation).returning();
    return result[0];
  }
  
  async getLegoCreation(id: number): Promise<LegoCreation | undefined> {
    const result = await this.db.select().from(legoCreations).where(eq(legoCreations.id, id));
    return result[0];
  }
  
  async getAllLegoCreations(): Promise<LegoCreation[]> {
    const result = await this.db.select().from(legoCreations).orderBy(desc(legoCreations.createdAt));
    return result;
  }
  
  async updateLegoCreation(id: number, creation: Partial<InsertLegoCreation>): Promise<LegoCreation | undefined> {
    const result = await this.db
      .update(legoCreations)
      .set({ ...creation, updatedAt: new Date() })
      .where(eq(legoCreations.id, id))
      .returning();
    return result[0];
  }
  
  async deleteLegoCreation(id: number): Promise<boolean> {
    const result = await this.db.delete(legoCreations).where(eq(legoCreations.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DbStorage();
