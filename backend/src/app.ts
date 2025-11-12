import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { initDynamicModels } from './dynamic/modelManager';
import { adminRouter } from './controllers/adminController';
import { authenticate } from './middleware/auth';
import path from 'path';

export const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(authenticate);
// Admin routes for model editor + publish
app.use('/admin', adminRouter);

// Basic auth-protected area for testing; dynamic models will register routes under /api
(async () => {
  // init dynamic models and register their routes
  await initDynamicModels(app);
})();

// health
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Simple demo login (not secure for production)
app.post('/login', (req, res) => {
  // For quick demo: accept username and role
  const { username, role } = req.body;
  if (!username || !role) return res.status(400).json({ error: 'username + role required' });
  // create a JWT
  const jwt = require('jsonwebtoken');
  const token = jwt.sign({ username, role }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '8h' });
  res.json({ token });
});
