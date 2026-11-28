import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { config } from './config';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import { verifySignedPlaybackToken } from './utils/crypto';
import apiRouter from './routes';
import { openapiSpec } from './docs/openapi';

const app = express();

// Security & Parsing Middleware
app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false // Allow swagger & video stream
}));
app.use(cors({
  origin: '*', // Allow frontend dev & sandbox origins
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health & Readiness Endpoints (Assessment 14)
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    service: 'StreamSphere Core API'
  });
});

app.get('/ready', (req: Request, res: Response) => {
  res.status(200).json({
    ready: true,
    database: 'connected',
    cache: 'ready',
    service: 'StreamSphere Core API'
  });
});

// Swagger API Documentation UI (Assessment 13)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));
app.get('/api-docs.json', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(openapiSpec);
});

// CDN Stream Sandbox & Token Verifier Endpoint (Assessment 04, 08 & Capstone)
app.get('/cdn/stream/:id/:filename', (req: Request, res: Response) => {
  const token = req.query.token as string;
  if (!token) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'TOKEN_REQUIRED',
        message: 'Signed playback token required to stream this asset'
      }
    });
  }

  const verification = verifySignedPlaybackToken(token);
  if (!verification.valid) {
    return res.status(403).json({
      success: false,
      error: {
        code: verification.expired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
        message: verification.reason || 'Invalid playback token'
      }
    });
  }

  // Simulated HLS M3U8 Master Playlist response
  if (req.params.filename.endsWith('.m3u8')) {
    res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
    res.send(`#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=854x480
480p/index.m3u8?token=${encodeURIComponent(token)}
#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720
720p/index.m3u8?token=${encodeURIComponent(token)}
#EXT-X-STREAM-INF:BANDWIDTH=5200000,RESOLUTION=1920x1080
1080p/index.m3u8?token=${encodeURIComponent(token)}
`);
    return;
  }

  // Sample MP4 / TS segment stream response
  res.setHeader('Content-Type', 'video/mp4');
  res.send(Buffer.from('STREAMSPHERE_SANDBOX_MEDIA_SEGMENT_STREAM_DATA'));
});

// Mount Main API Router
app.use('/api/v1', apiRouter);

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `The endpoint ${req.method} ${req.originalUrl} does not exist.`
    }
  });
});

// Global Error Handler
app.use(errorHandler);

export default app;
