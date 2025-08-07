import { 
  type Meeting, type InsertMeeting,
  type HelpRequest, type InsertHelpRequest,
  type News, type InsertNews,
  type ChatMessage, type InsertChatMessage,
  type CaptchaSession
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Meetings
  getMeetings(): Promise<Meeting[]>;
  createMeeting(meeting: InsertMeeting): Promise<Meeting>;
  getMeeting(id: string): Promise<Meeting | undefined>;

  // Help Requests
  getHelpRequests(): Promise<HelpRequest[]>;
  createHelpRequest(helpRequest: InsertHelpRequest): Promise<HelpRequest>;
  getHelpRequest(id: string): Promise<HelpRequest | undefined>;

  // News
  getNews(): Promise<News[]>;
  createNews(news: InsertNews): Promise<News>;

  // Chat Messages
  getChatMessages(chatId: string, chatType: 'meeting' | 'help'): Promise<ChatMessage[]>;
  addChatMessage(message: InsertChatMessage): Promise<ChatMessage>;

  // CAPTCHA
  createCaptchaSession(sessionId: string, session: CaptchaSession): Promise<void>;
  getCaptchaSession(sessionId: string): Promise<CaptchaSession | undefined>;
  deleteCaptchaSession(sessionId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private meetings: Map<string, Meeting> = new Map();
  private helpRequests: Map<string, HelpRequest> = new Map();
  private news: Map<string, News> = new Map();
  private chatMessages: Map<string, ChatMessage> = new Map();
  private captchaSessions: Map<string, CaptchaSession> = new Map();

  constructor() {
    // Cleanup expired CAPTCHA sessions every minute
    setInterval(() => {
      const now = Date.now();
      this.captchaSessions.forEach((session, sessionId) => {
        if (session.expires < now) {
          this.captchaSessions.delete(sessionId);
        }
      });
    }, 60000);
  }

  async getMeetings(): Promise<Meeting[]> {
    return Array.from(this.meetings.values()).sort((a, b) => 
      new Date(b.time).getTime() - new Date(a.time).getTime()
    );
  }

  async createMeeting(meeting: InsertMeeting): Promise<Meeting> {
    const id = randomUUID();
    const newMeeting: Meeting = {
      ...meeting,
      id,
      time: new Date(),
    };
    this.meetings.set(id, newMeeting);
    return newMeeting;
  }

  async getMeeting(id: string): Promise<Meeting | undefined> {
    return this.meetings.get(id);
  }

  async getHelpRequests(): Promise<HelpRequest[]> {
    return Array.from(this.helpRequests.values()).sort((a, b) => 
      new Date(b.time).getTime() - new Date(a.time).getTime()
    );
  }

  async createHelpRequest(helpRequest: InsertHelpRequest): Promise<HelpRequest> {
    const id = randomUUID();
    const newHelpRequest: HelpRequest = {
      ...helpRequest,
      id,
      time: new Date(),
    };
    this.helpRequests.set(id, newHelpRequest);
    return newHelpRequest;
  }

  async getHelpRequest(id: string): Promise<HelpRequest | undefined> {
    return this.helpRequests.get(id);
  }

  async getNews(): Promise<News[]> {
    return Array.from(this.news.values()).sort((a, b) => 
      new Date(b.time).getTime() - new Date(a.time).getTime()
    );
  }

  async createNews(news: InsertNews): Promise<News> {
    const id = randomUUID();
    const newNews: News = {
      ...news,
      id,
      time: new Date(),
    };
    this.news.set(id, newNews);
    return newNews;
  }

  async getChatMessages(chatId: string, chatType: 'meeting' | 'help'): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(msg => msg.chatId === chatId && msg.chatType === chatType)
      .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
  }

  async addChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const newMessage: ChatMessage = {
      ...message,
      id,
      time: new Date(),
    };
    this.chatMessages.set(id, newMessage);
    return newMessage;
  }

  async createCaptchaSession(sessionId: string, session: CaptchaSession): Promise<void> {
    this.captchaSessions.set(sessionId, session);
  }

  async getCaptchaSession(sessionId: string): Promise<CaptchaSession | undefined> {
    return this.captchaSessions.get(sessionId);
  }

  async deleteCaptchaSession(sessionId: string): Promise<void> {
    this.captchaSessions.delete(sessionId);
  }
}

export const storage = new MemStorage();
