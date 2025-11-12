import { Router } from 'express';
import { publishModel, loadModelFiles } from '../dynamic/modelManager';
import { authenticate } from '../middleware/auth';

export const adminRouter = Router();

// public for demo but in real app protect this with admin-only check
adminRouter.post('/publish', authenticate, async (req: any, res) => {
  const def = req.body;
  if (!def?.name) return res.status(400).json({ error: 'model name required' });
  // simple validation
  await publishModel(req.app, def);
  res.json({ success: true, model: def.name });
});

adminRouter.get('/models', authenticate, async (req: any, res) => {
  const defs = await loadModelFiles();
  res.json(defs);
});
