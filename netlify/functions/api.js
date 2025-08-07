const { createServer } = require('http');
const express = require('express');
const serverless = require('serverless-http');
const path = require('path');

// Import your server setup
const app = express();

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Simple API routes for Netlify Functions
app.get('/api/data', (req, res) => {
  res.json({
    meetings: [],
    helpRequests: [],
    news: [],
    meetingChats: {},
    helpChats: {},
    captchaSessions: {},
    systemStatus: {
      cpu: Math.floor(Math.random() * 30) + 20,
      memory: Math.floor(Math.random() * 40) + 40,
      network: Math.floor(Math.random() * 20) + 80,
      uptime: Date.now()
    }
  });
});

app.post('/api/news', (req, res) => {
  res.json({ id: Date.now().toString(), ...req.body, createdAt: new Date().toISOString() });
});

app.post('/api/meetings', (req, res) => {
  res.json({ id: Date.now().toString(), ...req.body, createdAt: new Date().toISOString() });
});

app.post('/api/help-requests', (req, res) => {
  res.json({ id: Date.now().toString(), ...req.body, createdAt: new Date().toISOString(), status: 'open' });
});

app.post('/api/captcha/generate', (req, res) => {
  const a = Math.floor(Math.random() * 10) + 1;
  const b = Math.floor(Math.random() * 10) + 1;
  const sessionId = Date.now().toString();
  res.json({ sessionId, challenge: `${a} + ${b}`, answer: a + b });
});

app.post('/api/captcha/verify', (req, res) => {
  res.json({ verified: true });
});

module.exports.handler = serverless(app);