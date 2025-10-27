import { type Route, type InsertRoute, type Settings, type InsertSettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Routes
  getRoute(id: string): Promise<Route | undefined>;
  getAllRoutes(): Promise<Route[]>;
  createRoute(route: InsertRoute): Promise<Route>;
  deleteRoute(id: string): Promise<void>;
  
  // Settings
  getSettings(): Promise<Settings>;
  updateSettings(updates: Partial<Settings>): Promise<Settings>;
}

export class MemStorage implements IStorage {
  private routes: Map<string, Route>;
  private settings: Settings;

  constructor() {
    this.routes = new Map();
    // Initialize with default settings
    this.settings = {
      id: randomUUID(),
      voiceNavigationEnabled: true,
      musicService: 'spotify',
      units: 'mph',
      mapStyle: 'dark',
      roadPreference: 'balanced',
    };
  }

  async getRoute(id: string): Promise<Route | undefined> {
    return this.routes.get(id);
  }

  async getAllRoutes(): Promise<Route[]> {
    return Array.from(this.routes.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createRoute(insertRoute: InsertRoute): Promise<Route> {
    const id = randomUUID();
    const route: Route = {
      id,
      name: insertRoute.name,
      mode: insertRoute.mode,
      routeType: insertRoute.routeType,
      duration: insertRoute.duration,
      description: insertRoute.description ?? null,
      aiInterpretation: insertRoute.aiInterpretation ?? null,
      routeData: insertRoute.routeData,
      distance: insertRoute.distance ?? null,
      questStory: insertRoute.questStory ?? null,
      musicContext: insertRoute.musicContext ?? null,
      startLocation: insertRoute.startLocation,
      createdAt: new Date().toISOString(),
    };
    this.routes.set(id, route);
    return route;
  }

  async deleteRoute(id: string): Promise<void> {
    this.routes.delete(id);
  }

  async getSettings(): Promise<Settings> {
    return this.settings;
  }

  async updateSettings(updates: Partial<Settings>): Promise<Settings> {
    this.settings = { ...this.settings, ...updates };
    return this.settings;
  }
}

export const storage = new MemStorage();
