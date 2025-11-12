import { Request, Response, NextFunction } from 'express';
import { Express } from 'express';

type ModelDef = {
  name: string;
  fields: any[];
  ownerField?: string;
  rbac?: Record<string, string[]>; // role -> permissions
};

function hasPermissionFor(def: ModelDef, role: string | undefined, op: string) {
  if (!def.rbac) return false;
  if (!role) return false;
  const perms = def.rbac[role];
  if (!perms) return false;
  if (perms.includes('all')) return true;
  return perms.includes(op);
}

export function checkPermission(def: ModelDef, op: 'create'|'read'|'update'|'delete', needsOwnershipCheck = false) {
  return (req: any, res: Response, next: NextFunction) => {
    // req.user may be undefined (anonymous)
    const role = req.user?.role;
    // admin always allowed if in rbac as Admin: ['all']
    if (hasPermissionFor(def, role, op)) {
      // if ownership required: if user is admin or owner or ownerField not specified -> allow
      if (needsOwnershipCheck && def.ownerField) {
        // fetch owner of the resource
        // resource id in req.params.id
        const model = (req as any).baseModel || (req as any).__model; // not used, we attach nothing here
        // We'll do ownership enforcement at route handler level: here just check role has op permission
        // The route handler will also check owner field before update/delete
      }
      return next();
    }
    console.log('RBAC denied:', { role, op, rbac: def.rbac });
    return res.status(403).json({ error: 'forbidden' });
  };
}
