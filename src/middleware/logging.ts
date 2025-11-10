import { Request, Response, NextFunction } from 'express';

export function loggingMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();
  const isHealthCheck = req.url === '/health';

  // Skip logging health check requests initially
  if (!isHealthCheck) {
    console.log(`[${req.method}] ${req.url} ${req.ip}`);
  }

  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    
    // Only log health checks if there's an error (non-200 status)
    if (isHealthCheck) {
      if (statusCode !== 200) {
        console.log(`[${req.method}] ${req.url} ${req.ip} - ${statusCode} - ${duration}ms`);
      }
      return;
    }
    
    console.log(`Request completed in ${duration}ms`);
  });

  next();
}


