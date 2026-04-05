import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "@aadp/db";

/**
 * Middleware factory that restricts access to users with one of the given roles.
 * Must be used after `requireAuth`.
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = req.user;

    if (!user) {
      res.status(401).json({ success: false, error: "Not authenticated" });
      return;
    }

    if (!roles.includes(user.role)) {
      res.status(403).json({
        success: false,
        error: `Access denied. Required role: ${roles.join(" or ")}`,
      });
      return;
    }

    next();
  };
}
