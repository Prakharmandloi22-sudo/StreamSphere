export const openapiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'StreamSphere Streaming & Entitlements API',
    version: '1.0.0',
    description: `StreamSphere Core REST API providing high-throughput Video Content Catalog, Playback Entitlements, Cryptographically Signed Streaming URLs, Concurrent Device Heartbeats, and Subscription Tier Management.`
  },
  servers: [
    { url: 'http://localhost:5000', description: 'Local Development Server' },
    { url: 'https://api.streamsphere.tv', description: 'Production Gateway' }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Provide JWT token in Authorization header: Bearer <token>'
      }
    },
    schemas: {
      ApiResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          data: { type: 'object' },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: { type: 'object' }
            }
          },
          meta: { type: 'object' }
        }
      }
    }
  },
  paths: {
    '/health': {
      get: {
        summary: 'Service Health Check',
        tags: ['System'],
        responses: { 200: { description: 'Service is healthy' } }
      }
    },
    '/api/v1/auth/login': {
      post: {
        summary: 'User Login',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'viewer@streamsphere.tv' },
                  password: { type: 'string', example: 'Password123!' },
                  deviceId: { type: 'string', example: 'device-macbook-pro' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Authenticated successfully with tokens' },
          401: { description: 'Invalid credentials' }
        }
      }
    },
    '/api/v1/catalog': {
      get: {
        summary: 'Browse Catalog Media',
        tags: ['Catalog'],
        parameters: [
          { name: 'type', in: 'query', schema: { type: 'string', enum: ['MOVIE', 'SERIES', 'EPISODE'] } },
          { name: 'tier', in: 'query', schema: { type: 'string', enum: ['FREE', 'BASIC', 'STANDARD', 'PREMIUM'] } },
          { name: 'genre', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } }
        ],
        responses: { 200: { description: 'Paginated media catalog list' } }
      }
    },
    '/api/v1/playback/authorize': {
      post: {
        summary: 'Authorize Video Playback Session',
        tags: ['Playback & Entitlements'],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['mediaItemId'],
                properties: {
                  mediaItemId: { type: 'string' },
                  deviceId: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Playback authorized with signed token and stream URL' },
          403: { description: 'Subscription required, expired, or higher tier required' },
          429: { description: 'Concurrent screen limit exceeded' }
        }
      }
    },
    '/api/v1/playback/heartbeat': {
      post: {
        summary: 'Playback Heartbeat & Progress Sync',
        tags: ['Playback & Entitlements'],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['sessionToken', 'positionSeconds'],
                properties: {
                  sessionToken: { type: 'string' },
                  positionSeconds: { type: 'number' },
                  durationSeconds: { type: 'number' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Heartbeat acknowledged' },
          403: { description: 'Revoked mid-stream due to subscription expiry or invalidation' }
        }
      }
    },
    '/api/v1/subscriptions/plans': {
      get: {
        summary: 'List Subscription Plans',
        tags: ['Subscriptions'],
        responses: { 200: { description: 'Available subscription tiers and limits' } }
      }
    },
    '/api/v1/subscriptions/upgrade': {
      post: {
        summary: 'Upgrade / Change Subscription Plan',
        tags: ['Subscriptions'],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['planCode'],
                properties: {
                  planCode: { type: 'string', example: 'premium' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Subscription upgraded' } }
      }
    },
    '/api/v1/playlists': {
      get: {
        summary: 'List User Playlists',
        tags: ['Playlists'],
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: 'User playlists' } }
      }
    }
  }
};
