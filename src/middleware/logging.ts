import { Request, Response, NextFunction } from 'express';

export function loggingMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();

  console.log(`[${req.method}] ${req.url} ${req.ip}`);

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`Request completed in ${duration}ms`);
  });

  next();
}

