import { Router } from 'express';
import { Model } from 'sequelize';
import { checkPermission } from '../middleware/rbac';

export function generateRouterForModel(def: any, model: Model) {
  const router = Router();

  // Create
  router.post('/', checkPermission(def, 'create'), async (req, res) => {
    try {
      const payload = req.body;
      // If ownerField present, set from token if available
      if (def.ownerField && req.user) {
        payload[def.ownerField] = req.user.username;
      }
      const created = await model.create(payload);
      res.status(201).json(created);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // List / query
  router.get('/', checkPermission(def, 'read'), async (req, res) => {
    const results = await model.findAll();
    res.json(results);
  });

  // Get by id
  router.get('/:id', checkPermission(def, 'read'), async (req, res) => {
    const item = await model.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  });

  // Update
  router.put('/:id', checkPermission(def, 'update', true), async (req, res) => {
    const item = await model.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    await item.update(req.body);
    res.json(item);
  });

  // Delete
  router.delete('/:id', checkPermission(def, 'delete', true), async (req, res) => {
    const item = await model.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    await item.destroy();
    res.json({ success: true });
  });

  return router;
}
