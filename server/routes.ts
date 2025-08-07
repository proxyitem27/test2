import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertMeetingSchema, 
  insertHelpRequestSchema, 
  insertNewsSchema,
  insertChatMessageSchema,
  type CaptchaSession
} from "@shared/schema";
import { randomBytes } from "crypto";

function randomInt(a: number, b: number): number {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all data
  app.get("/api/data", async (req, res) => {
    try {
      const meetings = await storage.getMeetings();
      const helpRequests = await storage.getHelpRequests();
      const news = await storage.getNews();
      
      // Get chat messages for each meeting and help request
      const meetingChats: Record<string, any[]> = {};
      const helpChats: Record<string, any[]> = {};
      
      for (const meeting of meetings) {
        meetingChats[meeting.id] = await storage.getChatMessages(meeting.id, 'meeting');
      }
      
      for (const helpRequest of helpRequests) {
        helpChats[helpRequest.id] = await storage.getChatMessages(helpRequest.id, 'help');
      }
      
      res.json({ meetings, helpRequests, news, meetingChats, helpChats });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch data" });
    }
  });

  // Create meeting
  app.post("/api/meeting", async (req, res) => {
    try {
      const meetingData = insertMeetingSchema.parse(req.body);
      const meeting = await storage.createMeeting(meetingData);
      res.json(meeting);
    } catch (error) {
      res.status(400).json({ error: "Invalid meeting data" });
    }
  });

  // Create help request
  app.post("/api/help", async (req, res) => {
    try {
      const helpData = insertHelpRequestSchema.parse(req.body);
      const helpRequest = await storage.createHelpRequest(helpData);
      res.json(helpRequest);
    } catch (error) {
      res.status(400).json({ error: "Invalid help request data" });
    }
  });

  // Create news
  app.post("/api/news", async (req, res) => {
    try {
      const newsData = insertNewsSchema.parse(req.body);
      const news = await storage.createNews(newsData);
      res.json(news);
    } catch (error) {
      res.status(400).json({ error: "Invalid news data" });
    }
  });

  // Generate CAPTCHA
  app.get("/api/captcha", async (req, res) => {
    try {
      const a = randomInt(10, 99);
      const b = randomInt(10, 99);
      const operators = ['+', '-', '*'];
      const op = operators[randomInt(0, 2)];
      
      let answer: number;
      if (op === '+') answer = a + b;
      else if (op === '-') answer = a - b;
      else answer = a * b;
      
      const sessionId = randomBytes(16).toString('hex');
      const session: CaptchaSession = {
        answer,
        expires: Date.now() + 10 * 60 * 1000 // 10 minutes
      };
      
      await storage.createCaptchaSession(sessionId, session);
      
      res.json({ 
        challenge: `What is ${a} ${op} ${b}?`, 
        sessionId 
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate CAPTCHA" });
    }
  });

  // Verify CAPTCHA
  app.post("/api/verify-captcha", async (req, res) => {
    try {
      const { sessionId, userAnswer } = req.body;
      
      const session = await storage.getCaptchaSession(sessionId);
      if (!session) {
        return res.json({ ok: false, message: "CAPTCHA expired or invalid." });
      }
      
      if (parseInt(userAnswer) === session.answer) {
        await storage.deleteCaptchaSession(sessionId);
        res.json({ ok: true });
      } else {
        res.json({ ok: false, message: "Incorrect answer." });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to verify CAPTCHA" });
    }
  });

  // Meeting chat (requires CAPTCHA verification)
  app.post("/api/meeting-chat/:id", async (req, res) => {
    try {
      const { user, text, captchaSessionId } = req.body;
      const meetingId = req.params.id;
      
      if (!captchaSessionId) {
        return res.status(403).json({ error: "CAPTCHA required" });
      }
      
      // Check if CAPTCHA session exists (should be deleted after successful verification)
      const session = await storage.getCaptchaSession(captchaSessionId);
      if (session) {
        return res.status(403).json({ error: "CAPTCHA not solved" });
      }
      
      // Verify meeting exists
      const meeting = await storage.getMeeting(meetingId);
      if (!meeting) {
        return res.status(404).json({ error: "Meeting not found" });
      }
      
      const messageData = insertChatMessageSchema.parse({
        chatId: meetingId,
        chatType: 'meeting',
        user,
        text
      });
      
      const message = await storage.addChatMessage(messageData);
      res.json({ ok: true, message });
    } catch (error) {
      res.status(400).json({ error: "Failed to send message" });
    }
  });

  // Help chat (no CAPTCHA required)
  app.post("/api/help-chat/:id", async (req, res) => {
    try {
      const { user, text } = req.body;
      const helpId = req.params.id;
      
      // Verify help request exists
      const helpRequest = await storage.getHelpRequest(helpId);
      if (!helpRequest) {
        return res.status(404).json({ error: "Help request not found" });
      }
      
      const messageData = insertChatMessageSchema.parse({
        chatId: helpId,
        chatType: 'help',
        user,
        text
      });
      
      const message = await storage.addChatMessage(messageData);
      res.json({ ok: true, message });
    } catch (error) {
      res.status(400).json({ error: "Failed to send message" });
    }
  });

  // Get chat messages for a specific chat
  app.get("/api/chat/:type/:id", async (req, res) => {
    try {
      const { type, id } = req.params;
      if (type !== 'meeting' && type !== 'help') {
        return res.status(400).json({ error: "Invalid chat type" });
      }
      
      const messages = await storage.getChatMessages(id, type);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat messages" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
