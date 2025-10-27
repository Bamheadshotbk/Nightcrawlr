import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getCurrentlyPlaying } from "./spotify";
import { interpretRouteDescription, generateQuestStory, generateRouteWithAI } from "./openai";
import { routeGenerationRequestSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Settings endpoints
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/settings", async (req, res) => {
    try {
      const settings = await storage.updateSettings(req.body);
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/settings/voice", async (req, res) => {
    try {
      const { enabled } = req.body;
      const settings = await storage.updateSettings({ voiceNavigationEnabled: enabled });
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Music endpoints
  app.get("/api/music/now-playing", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      
      if (settings.musicService === 'spotify') {
        const nowPlaying = await getCurrentlyPlaying();
        res.json(nowPlaying);
      } else if (settings.musicService === 'apple-music') {
        // Apple Music integration would go here
        // For now, return null
        res.json(null);
      } else {
        res.json(null);
      }
    } catch (error: any) {
      console.error('Music API error:', error);
      res.json(null);
    }
  });

  // Route generation endpoint
  app.post("/api/routes/generate", async (req, res) => {
    try {
      const validatedData = routeGenerationRequestSchema.parse(req.body);
      
      // Get user settings for road preference
      const settings = await storage.getSettings();
      const roadPreference = settings.roadPreference || 'balanced';
      
      let aiInterpretation = null;
      let questStory = null;
      let routeData = null;
      let distance = 0;
      let estimatedDuration = 0;
      let navigationSteps: any[] = [];

      // Handle different modes
      if (validatedData.mode === 'classic' && validatedData.description) {
        const aiResult = await generateRouteWithAI(
          validatedData.description,
          validatedData.startLocation,
          validatedData.mode,
          undefined,
          validatedData.endLocation,
          validatedData.duration,
          roadPreference
        );
        aiInterpretation = aiResult.interpretation;
        routeData = aiResult.routeData;
        distance = aiResult.distance;
        estimatedDuration = aiResult.duration;
        navigationSteps = aiResult.steps;
      } else if (validatedData.mode === 'bpm') {
        // BPM mode - route based on music tempo
        const bpm = validatedData.musicContext?.bpm || 120;
        const aiResult = await generateRouteWithAI(
          `Route matching ${bpm} BPM - ${bpm > 140 ? 'energetic and winding' : bpm > 100 ? 'moderate pacing' : 'relaxed and flowing'}`,
          validatedData.startLocation,
          validatedData.mode,
          bpm,
          validatedData.endLocation,
          validatedData.duration,
          roadPreference
        );
        aiInterpretation = `Music-driven route (${bpm} BPM)`;
        routeData = aiResult.routeData;
        distance = aiResult.distance;
        estimatedDuration = aiResult.duration;
        navigationSteps = aiResult.steps;
      } else if (validatedData.mode === 'quest') {
        // Quest mode - generate story with local lore
        questStory = await generateQuestStory(
          validatedData.startLocation,
          validatedData.duration
        );
        const aiResult = await generateRouteWithAI(
          'Scenic route with historical points of interest',
          validatedData.startLocation,
          validatedData.mode,
          undefined,
          validatedData.endLocation,
          validatedData.duration,
          roadPreference
        );
        aiInterpretation = 'Quest route with local lore';
        routeData = aiResult.routeData;
        distance = aiResult.distance;
        estimatedDuration = aiResult.duration;
        navigationSteps = aiResult.steps;
      } else {
        // Default classic mode without description
        const aiResult = await generateRouteWithAI(
          'Scenic late night drive',
          validatedData.startLocation,
          validatedData.mode,
          undefined,
          validatedData.endLocation,
          validatedData.duration,
          roadPreference
        );
        aiInterpretation = aiResult.interpretation;
        routeData = aiResult.routeData;
        distance = aiResult.distance;
        estimatedDuration = aiResult.duration;
        navigationSteps = aiResult.steps;
      }

      // Create route name based on mode and time
      const routeName = `${validatedData.mode.charAt(0).toUpperCase() + validatedData.mode.slice(1)} Drive - ${new Date().toLocaleDateString()}`;

      // Augment routeData with navigation steps and estimated duration
      const enhancedRouteData = {
        ...routeData,
        estimatedDuration, // Mapbox's estimated duration in seconds
        navigationSteps, // Turn-by-turn navigation instructions
      };

      const route = await storage.createRoute({
        name: routeName,
        mode: validatedData.mode,
        routeType: validatedData.routeType,
        duration: validatedData.duration,
        description: validatedData.description || null,
        aiInterpretation,
        routeData: enhancedRouteData,
        distance,
        questStory,
        musicContext: validatedData.musicContext || null,
        startLocation: validatedData.startLocation,
        createdAt: new Date().toISOString(),
      });

      res.json(route);
    } catch (error: any) {
      console.error('Route generation error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Routes CRUD
  app.get("/api/routes", async (req, res) => {
    try {
      const routes = await storage.getAllRoutes();
      res.json(routes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/routes/:id", async (req, res) => {
    try {
      const route = await storage.getRoute(req.params.id);
      if (!route) {
        return res.status(404).json({ error: 'Route not found' });
      }
      res.json(route);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/routes/:id", async (req, res) => {
    try {
      await storage.deleteRoute(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
