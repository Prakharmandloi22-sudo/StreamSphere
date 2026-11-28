import request from 'supertest';
import app from '../src/app';
import { inMemoryDB } from '../src/services/database';

describe('Assessment 02 & 04: Catalog & RBAC Operations', () => {
  let viewerToken: string;
  let editorToken: string;

  beforeEach(async () => {
    inMemoryDB.reset();

    const viewerLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'viewer@streamsphere.tv', password: 'Password123!' });
    viewerToken = viewerLogin.body.data.accessToken;

    const editorLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'editor@streamsphere.tv', password: 'Password123!' });
    editorToken = editorLogin.body.data.accessToken;
  });

  it('should return catalog items with pagination', async () => {
    const res = await request(app).get('/api/v1/catalog');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.meta.total).toBeDefined();
  });

  it('should filter catalog by genre', async () => {
    const res = await request(app).get('/api/v1/catalog?genre=Sci-Fi');
    expect(res.status).toBe(200);
    expect(res.body.data.every((item: any) => item.genres.includes('Sci-Fi'))).toBe(true);
  });

  it('should retrieve a single media item by slug', async () => {
    const res = await request(app).get('/api/v1/catalog/interstellar-odyssey');
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Interstellar Odyssey');
    expect(res.body.data.renditions.length).toBeGreaterThan(0);
  });

  it('should allow CONTENT_EDITOR to create new media item', async () => {
    const res = await request(app)
      .post('/api/v1/catalog')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        title: 'Solar Flares 2030',
        description: 'Documentary explaining solar storm impacts on orbital arrays',
        releaseYear: 2026,
        type: 'MOVIE',
        contentTier: 'STANDARD',
        genres: ['Documentary', 'Science']
      });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('Solar Flares 2030');
  });

  it('should reject VIEWER from creating media items with 403 Forbidden', async () => {
    const res = await request(app)
      .post('/api/v1/catalog')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        title: 'Unauthorized Video',
        description: 'Should be rejected',
        releaseYear: 2025
      });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
});
