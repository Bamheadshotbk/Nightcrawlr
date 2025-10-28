import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Route schema for saved late night drives
export const routes = pgTable("routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  mode: text("mode").notNull(), // 'classic', 'bpm', 'quest'
  routeType: text("route_type").notNull(), // 'loop', 'out-and-back'
  duration: integer("duration").notNull(), // in minutes
  description: text("description"), // user's scenic/vibe description
  aiInterpretation: text("ai_interpretation"), // how AI interpreted the prompt
  routeData: jsonb("route_data").notNull(), // GeoJSON or route coordinates
  distance: integer("distance"), // in meters
  questStory: text("quest_story"), // Quest mode narrative
  musicContext: jsonb("music_context"), // track info, BPM when route was created
  startLocation: jsonb("start_location").notNull(), // { lat, lng, address }
  createdAt: text("created_at").notNull(),
});

export const insertRouteSchema = createInsertSchema(routes).omit({
  id: true,
});

export type InsertRoute = z.infer<typeof insertRouteSchema>;
export type Route = typeof routes.$inferSelect;

// User settings
export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  voiceNavigationEnabled: boolean("voice_navigation_enabled").notNull().default(true),
  musicService: text("music_service").notNull().default('spotify'), // 'spotify', 'apple-music', 'none'
  units: text("units").notNull().default('mph'), // 'mph', 'kph'
  mapStyle: text("map_style").notNull().default('dark'), // 'dark', 'satellite', 'minimal'
  roadPreference: text("road_preference").notNull().default('balanced'), // 'balanced', 'backroads'
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
});

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;

// Type for route generation request
export const routeGenerationRequestSchema = z.object({
  startLocation: z.object({
    lat: z.number(),
    lng: z.number(),
    address: z.string().optional(),
  }),
  endLocation: z.object({
    lat: z.number(),
    lng: z.number(),
    address: z.string().optional(),
  }).optional(),
  mode: z.enum(['classic', 'bpm', 'quest']),
  routeType: z.enum(['loop', 'out-and-back']),
  duration: z.number().min(15).max(120), // 15-120 minutes
  description: z.string().max(300).optional(), // user's scenic/vibe description
  roadPreference: z.enum(['balanced', 'backroads']).optional(), // road type preference (defaults to balanced)
  musicContext: z.object({
    trackName: z.string().optional(),
    artist: z.string().optional(),
    bpm: z.number().optional(),
    energy: z.number().optional(),
  }).optional(),
});

export type RouteGenerationRequest = z.infer<typeof routeGenerationRequestSchema>;

// Type for AI interpretation response
export const aiInterpretationSchema = z.object({
  interpretation: z.string(),
  roadTypes: z.array(z.string()),
  sceneryPreferences: z.array(z.string()),
  characteristics: z.array(z.string()),
});

export type AIInterpretation = z.infer<typeof aiInterpretationSchema>;
