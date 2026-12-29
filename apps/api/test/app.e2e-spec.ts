import { Test } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import { Mailer } from '@nestjs/mail';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { GithubClient, type GithubApiRepo } from '../src/github/github.client.js';

const ADMIN = { email: 'admin@example.test', password: 'correct-horse-battery' };
const ORIGIN = 'http://localhost:3000';

function repo(id: number, name: string, extra: Partial<GithubApiRepo> = {}): GithubApiRepo {
  return {
    id,
    name,
    full_name: `someone/${name}`,
    description: `${name} description`,
    html_url: `https://github.com/someone/${name}`,
    homepage: null,
    language: 'TypeScript',
    topics: ['nestjs'],
    stargazers_count: 1,
    forks_count: 0,
    fork: false,
    archived: false,
    private: false,
    pushed_at: '2026-12-01T00:00:00Z',
    created_at: '2026-11-01T00:00:00Z',
    ...extra,
  };
}

// A year of days; every third day has 2 contributions.
const calendar = Array.from({ length: 365 }, (_, i) => ({
  date: new Date(Date.UTC(2026, 0, 1) + i * 86_400_000).toISOString().slice(0, 10),
  count: i % 3 === 0 ? 2 : 0,
}));
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32)]);

const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');

describe('Portfolio API (e2e)', () => {
  let app: NestExpressApplication;
  let cookie: string[];
  const githubRepos: GithubApiRepo[] = [repo(1, 'alpha'), repo(2, 'beta')];
  const sent: unknown[] = [];
  let mailShouldFail = false;

  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .overrideProvider(GithubClient)
      .useValue({ listPublicRepos: async () => githubRepos, contributionCalendar: async () => ({ source: 'profile', days: calendar }) })
      .overrideProvider(Mailer)
      .useValue({
        send: async (m: unknown) => {
          if (mailShouldFail) throw new Error('SMTP down');
          sent.push(m);
          return {};
        },
      })
      .compile();
    app = configureApp(moduleRef.createNestApplication<NestExpressApplication>());
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  describe('auth', () => {
    it('rejects admin routes without a session', async () => {
      for (const path of ['/admin/overview', '/admin/messages', '/admin/repos', '/admin/cvs', '/admin/experience', '/auth/me']) {
        await http().get(path).expect(401);
      }
    });

    it('rejects a wrong password and an unknown email the same way', async () => {
      await http().post('/auth/login').set('Origin', ORIGIN).send({ email: ADMIN.email, password: 'nope-nope-nope' }).expect(401);
      await http().post('/auth/login').set('Origin', ORIGIN).send({ email: 'who@example.test', password: 'nope-nope-nope' }).expect(401);
    });

    it('signs the seeded admin in with a session cookie', async () => {
      const res = await http().post('/auth/login').set('Origin', ORIGIN).send(ADMIN).expect(200);
      cookie = res.get('Set-Cookie') ?? [];
      expect(cookie.join(';')).toMatch(/HttpOnly/i);
      const me = await http().get('/auth/me').set('Cookie', cookie).expect(200);
      expect(me.body.email).toBe(ADMIN.email);
    });
  });

  describe('change password', () => {
    const NEW = 'a-brand-new-password-42';

    it('rejects a wrong current password and a too-short new one', async () => {
      await http().post('/auth/password').set('Cookie', cookie).set('Origin', ORIGIN).send({ currentPassword: 'wrong-wrong', newPassword: NEW }).expect(400);
      await http().post('/auth/password').set('Cookie', cookie).set('Origin', ORIGIN).send({ currentPassword: ADMIN.password, newPassword: 'short' }).expect(400);
    });

    it('changes it, ends other sessions, and keeps this one signed in', async () => {
      const other = (await http().post('/auth/login').set('Origin', ORIGIN).send(ADMIN).expect(200)).get('Set-Cookie') ?? [];
      const res = await http().post('/auth/password').set('Cookie', cookie).set('Origin', ORIGIN).send({ currentPassword: ADMIN.password, newPassword: NEW }).expect(204);
      // The response clears the old cookie, then sets the new session; a browser keeps the last one.
      const setCookies = res.get('Set-Cookie') ?? [];
      const fresh = setCookies.slice(-1);
      expect(fresh[0]).toMatch(/^sid=[^;]+/);
      await http().get('/auth/me').set('Cookie', other).expect(401);
      await http().get('/auth/me').set('Cookie', fresh).expect(200);
      // (The login limit is 5 a minute per IP, so this is the last sign-in this file can afford.)
      await http().post('/auth/login').set('Origin', ORIGIN).send({ email: ADMIN.email, password: NEW }).expect(200);
      cookie = fresh;
    });
  });

  describe('public content', () => {
    it('serves the seeded hero, summary and experience', async () => {
      const res = await http().get('/content').expect(200);
      expect(res.body.hero.role).toBeTruthy();
      expect(res.body.summary.paragraphs.length).toBeGreaterThan(0);
      expect(res.body.experience.length).toBeGreaterThanOrEqual(2);
    });

    it('hides experience marked invisible', async () => {
      const created = await http()
        .post('/admin/experience')
        .set('Cookie', cookie)
        .set('Origin', ORIGIN)
        .send({ organization: 'Hidden Org', role: 'Role', period: '2026', visible: false })
        .expect(201);
      const pub = await http().get('/content').expect(200);
      expect(pub.body.experience.map((e: { id: string }) => e.id)).not.toContain(created.body.id);
    });
  });

  describe('messages', () => {
    it('validates the contact form', async () => {
      const res = await http().post('/messages').send({ name: 'A', email: 'nope', phone: 'abc', message: 'short' }).expect(400);
      expect(JSON.stringify(res.body)).toMatch(/email/i);
    });

    it('stores a message, emails it with reply-to, and lists it for the admin', async () => {
      await http()
        .post('/messages')
        .send({ name: 'Visitor One', email: 'one@example.test', phone: '+251 911 000 000', message: 'Hello, I would like to talk about a project.' })
        .expect(202);
      await vi.waitFor(() => expect(sent).toHaveLength(1));
      expect(sent[0]).toMatchObject({ replyTo: { address: 'one@example.test' } });
      const list = await http().get('/admin/messages').set('Cookie', cookie).expect(200);
      expect(list.body[0]).toMatchObject({ name: 'Visitor One', phone: '+251 911 000 000', read: false });
      await vi.waitFor(async () => {
        const again = await http().get('/admin/messages').set('Cookie', cookie);
        expect(again.body[0].emailSent).toBe(true);
      });
    });

    it('keeps the message when the email fails', async () => {
      mailShouldFail = true;
      await http().post('/messages').send({ name: 'Visitor Two', email: 'two@example.test', message: 'The mail server is down right now.' }).expect(202);
      await new Promise((r) => setTimeout(r, 200));
      mailShouldFail = false;
      const list = await http().get('/admin/messages').set('Cookie', cookie).expect(200);
      expect(list.body.find((m: { name: string }) => m.name === 'Visitor Two')).toMatchObject({ emailSent: false });
    });

    it('accepts but silently drops honeypot submissions', async () => {
      await http().post('/messages').send({ name: 'Bot', email: 'bot@example.test', message: 'Buy cheap things now!!!', website: 'spam.example' }).expect(202);
      const list = await http().get('/admin/messages?filter=all').set('Cookie', cookie).expect(200);
      expect(list.body.some((m: { name: string }) => m.name === 'Bot')).toBe(false);
    });

    it('rate-limits a visitor after 5 submissions in 10 minutes', async () => {
      // 4 attempts above (1 invalid + 3 accepted) count toward the limit.
      await http().post('/messages').send({ name: 'Visitor Three', email: 'three@example.test', message: 'Fifth message in the window.' }).expect(202);
      await http().post('/messages').send({ name: 'Visitor Four', email: 'four@example.test', message: 'Sixth message in the window.' }).expect(429);
    });
  });

  describe('GitHub sync', () => {
    it('adds new repositories as unpublished drafts', async () => {
      const res = await http().post('/admin/repos/sync').set('Cookie', cookie).set('Origin', ORIGIN).expect(200);
      expect(res.body).toMatchObject({ total: 2, added: 2 });
      const repos = await http().get('/admin/repos?status=new').set('Cookie', cookie).expect(200);
      const synced = repos.body.filter((r: { githubId: number | null }) => r.githubId !== null);
      expect(synced).toHaveLength(2);
      expect(synced.every((r: { status: string; isNew: boolean }) => r.status === 'DRAFT' && r.isNew)).toBe(true);
      await http().get('/projects/github').expect(200, []);
    });

    it('shows only published repositories publicly, and keeps the choice across syncs', async () => {
      const repos = await http().get('/admin/repos').set('Cookie', cookie).expect(200);
      const alpha = repos.body.find((r: { name: string }) => r.name === 'alpha');
      await http()
        .patch(`/admin/repos/${alpha.id}`)
        .set('Cookie', cookie)
        .set('Origin', ORIGIN)
        .send({ status: 'PUBLISHED', title: 'Alpha Project', isNew: false })
        .expect(200);

      githubRepos.push(repo(3, 'gamma'));
      githubRepos[0] = { ...githubRepos[0], description: 'changed on GitHub' };
      const sync = await http().post('/admin/repos/sync').set('Cookie', cookie).set('Origin', ORIGIN).expect(200);
      expect(sync.body).toMatchObject({ total: 3, added: 1 });

      const pub = await http().get('/projects/github').expect(200);
      expect(pub.body).toHaveLength(1);
      expect(pub.body[0]).toMatchObject({ name: 'alpha', title: 'Alpha Project', summary: 'changed on GitHub' });
      const fresh = await http().get('/admin/repos?status=new').set('Cookie', cookie).expect(200);
      expect(fresh.body.filter((r: { githubId: number | null }) => r.githubId !== null).map((r: { name: string }) => r.name).sort()).toEqual(['beta', 'gamma']);
    });
  });

  describe('seeded projects', () => {
    it('start as drafts, off the site, with their showcase details', async () => {
      const list = await http().get('/admin/repos').set('Cookie', cookie).expect(200);
      const seeded = list.body.filter((p: { id: string }) => p.id.startsWith('seed_'));
      expect(seeded.map((p: { title: string }) => p.title)).toEqual([
        'Kayon Trading Website',
        'Inventory Management System',
        'Project Management System',
        'Hospital Management System',
        'Legal Case Management System',
      ]);
      expect(seeded.every((p: { status: string; workflows: string[] }) => p.status === 'DRAFT' && p.workflows.length >= 3)).toBe(true);
      const pub = await http().get('/projects/github').expect(200);
      expect(pub.body.some((p: { id: string }) => p.id.startsWith('seed_'))).toBe(false);
    });

    it('appear once published, and take edits', async () => {
      await http().patch('/admin/repos/seed_kayon').set('Cookie', cookie).set('Origin', ORIGIN).send({ status: 'PUBLISHED', tagline: 'Live', period: '' }).expect(200);
      const pub = await http().get('/projects/github').expect(200);
      expect(pub.body[0]).toMatchObject({ id: 'seed_kayon', source: 'manual', homepage: 'https://kayontrading.com', category: 'Commerce & Ops', preview: 'kayon', tagline: 'Live', period: null });
    });
  });

  describe('projects added by hand', () => {
    const send = (method: 'post' | 'patch' | 'delete', path: string) => http()[method](path).set('Cookie', cookie).set('Origin', ORIGIN);
    const uploadTo = (projectId: string, body = PNG) => send('post', `/admin/repos/${projectId}/images`).attach('file', body, { filename: 'shot.png', contentType: 'image/png' });
    let id: string;

    it('validates the title and allows only http(s) links', async () => {
      await send('post', '/admin/repos').send({ title: ' ' }).expect(400);
      await send('post', '/admin/repos').send({ title: 'X', homepage: 'javascript:alert(1)' }).expect(400);
      await http().post('/admin/repos').set('Origin', ORIGIN).send({ title: 'X' }).expect(401);
    });

    it('creates a draft without a repository', async () => {
      const res = await send('post', '/admin/repos').send({ title: 'Client System', summary: 'Private work', homepage: '' }).expect(201);
      expect(res.body).toMatchObject({ githubId: null, name: 'Client System', status: 'DRAFT', isNew: false, htmlUrl: null, homepage: null, images: [] });
      id = res.body.id;
    });

    it('serves pictures publicly only once the project is published', async () => {
      await uploadTo(id, Buffer.from('GIF89a not allowed')).expect(400);
      const first = (await uploadTo(id).expect(201)).body.id;
      const second = (await uploadTo(id).expect(201)).body.id;
      await http().get(`/projects/images/${first}`).expect(404);
      await http().get(`/admin/repos/${id}/images/${first}`).expect(401);
      await http().get(`/admin/repos/${id}/images/${first}`).set('Cookie', cookie).expect(200);

      await send('patch', `/admin/repos/${id}`).send({ status: 'PUBLISHED' }).expect(200);
      const img = await http().get(`/projects/images/${first}`).expect(200);
      expect(img.headers['content-type']).toBe('image/png');
      const pub = await http().get('/projects/github').expect(200);
      expect(pub.body.find((p: { id: string }) => p.id === id)).toMatchObject({ source: 'manual', htmlUrl: null, images: [first, second] });

      await send('delete', `/admin/repos/${id}/images/${first}`).expect(204);
      await http().get(`/projects/images/${first}`).expect(404);
    });

    it('survives a GitHub sync, stays out of the activity card, and can be deleted', async () => {
      await send('post', '/admin/repos/sync').expect(200);
      const list = await http().get('/admin/repos').set('Cookie', cookie).expect(200);
      expect(list.body.find((p: { id: string }) => p.id === id)).toMatchObject({ missing: false, status: 'PUBLISHED' });
      const activity = await http().get('/projects/github/activity').expect(200);
      expect(activity.body.recent.map((r: { title: string }) => r.title)).not.toContain('Client System');

      const alpha = list.body.find((p: { name: string }) => p.name === 'alpha');
      await send('delete', `/admin/repos/${alpha.id}`).expect(400);
      await send('patch', `/admin/repos/${alpha.id}`).send({ homepage: 'https://example.test' }).expect(400);
      await send('delete', `/admin/repos/${id}`).expect(204);
      await send('delete', `/admin/repos/${id}`).expect(404);
    });
  });

  describe('GitHub activity', () => {
    it('serves the calendar with totals, and names only published repos', async () => {
      const res = await http().get('/projects/github/activity').expect(200);
      expect(res.body.days).toHaveLength(365);
      expect(res.body.total).toBe(calendar.reduce((s, d) => s + d.count, 0));
      expect(res.body.activeDays).toBe(122);
      expect(res.body.languages[0]).toMatchObject({ name: 'TypeScript', share: 1 });
      // alpha was published above; beta and gamma are drafts and must not appear.
      expect(res.body.recent.map((r: { title: string }) => r.title)).toEqual(['Alpha Project']);
    });
  });

  describe('logo', () => {
    it('uses the original until one is uploaded, and again after a reset', async () => {
      const auth = (r: request.Test) => r.set('Cookie', cookie).set('Origin', ORIGIN);
      expect((await http().get('/content').expect(200)).body.logo).toBeNull();
      await http().get('/logo').expect(404);
      await http().get('/admin/logo').expect(401);
      await http().put('/admin/logo').set('Origin', ORIGIN).attach('file', PNG, 'logo.png').expect(401);

      await auth(http().put('/admin/logo')).attach('file', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>'), 'x.svg').expect(400);
      await auth(http().put('/admin/logo')).attach('file', PNG, 'logo.png').expect(200);
      const img = await http().get('/logo').expect(200);
      expect(img.headers['content-type']).toBe('image/png');
      expect(img.headers['x-content-type-options']).toBe('nosniff');
      expect((await http().get('/content').expect(200)).body.logo.updatedAt).toBeTruthy();
      expect((await auth(http().get('/admin/logo')).expect(200)).body.logo).toMatchObject({ mimeType: 'image/png', size: PNG.length });

      await auth(http().delete('/admin/logo')).expect(204);
      await auth(http().delete('/admin/logo')).expect(204);
      expect((await http().get('/content').expect(200)).body.logo).toBeNull();
    });
  });

  describe('hero panel and portrait', () => {
    const putPanel = (body: unknown) => http().put('/admin/content/heroPanel').set('Cookie', cookie).set('Origin', ORIGIN).send(body);

    it('defaults to GitHub activity without a photo', async () => {
      const res = await http().get('/content').expect(200);
      expect(res.body.heroPanel).toEqual({ showPhoto: false, showGithubActivity: true });
      expect(res.body.portrait).toBeNull();
    });

    it('validates the setting and refuses the photo before one exists', async () => {
      await putPanel({ showPhoto: 'yes' }).expect(400);
      await putPanel({ showPhoto: true, showGithubActivity: true }).expect(400);
    });

    it('accepts only real images', async () => {
      await http().put('/admin/portrait').set('Cookie', cookie).set('Origin', ORIGIN).attach('file', Buffer.from('GIF89a not allowed'), 'x.png').expect(400);
      await http().get('/portrait').expect(404);
    });

    it('shows the photo once uploaded and switched on; removing it switches it off', async () => {
      await http().put('/admin/portrait').set('Cookie', cookie).set('Origin', ORIGIN).attach('file', PNG, { filename: 'me.png', contentType: 'image/png' }).expect(200);
      const img = await http().get('/portrait').expect(200);
      expect(img.headers['content-type']).toBe('image/png');
      expect(img.headers['x-content-type-options']).toBe('nosniff');

      await putPanel({ showPhoto: true, showGithubActivity: true }).expect(200);
      const on = await http().get('/content').expect(200);
      expect(on.body.heroPanel).toEqual({ showPhoto: true, showGithubActivity: true });
      expect(on.body.portrait.alt).toBeTruthy();

      await http().patch('/admin/portrait').set('Cookie', cookie).set('Origin', ORIGIN).send({ alt: 'Arsema at work' }).expect(200);
      await http().delete('/admin/portrait').set('Cookie', cookie).set('Origin', ORIGIN).expect(204);
      const off = await http().get('/content').expect(200);
      expect(off.body.heroPanel).toEqual({ showPhoto: false, showGithubActivity: true });
      expect(off.body.portrait).toBeNull();
      const admin = await http().get('/admin/content').set('Cookie', cookie).expect(200);
      expect(admin.body.heroPanel.showPhoto).toBe(false);
    });
  });

  describe('visits', () => {
    const visit = (id: string, ua = 'Mozilla/5.0 Firefox/140.0') => http().post('/visits').set('User-Agent', ua).send({ visitorId: id });
    const [a, b] = ['a'.repeat(32), 'b'.repeat(32)];

    it('counts each browser once, ignores bots, and is private to the admin', async () => {
      await http().get('/admin/visits').expect(401);
      await visit('nope').expect(400);
      await visit(a).expect(204);
      await visit(a).expect(204);
      await visit(b).expect(204);
      await visit('c'.repeat(32), 'Mozilla/5.0 (compatible; Googlebot/2.1)').expect(204);
      const res = await http().get('/admin/visits').set('Cookie', cookie).expect(200);
      expect(res.body).toMatchObject({ today: 2, week: 2, month: 2, total: 2, views: 3 });
      expect(res.body.days).toHaveLength(30);
      expect(res.body.days.at(-1)).toMatchObject({ visitors: 2, views: 3 });
      expect(res.body.days[0]).toMatchObject({ visitors: 0, views: 0 });
    });

    it('records country, device, source and personal link, and keeps the first source', async () => {
      const id = 'd'.repeat(32);
      const ua = 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36';
      const open = (body: object) => http().post('/visits').set('User-Agent', ua).set('CF-IPCountry', 'ET').send({ visitorId: id, ...body }).expect(204);
      await open({ referrer: 'https://www.linkedin.com/feed/' });
      await open({ referrer: 'https://github.com/', ref: ' Acme HR ' });
      const res = await http().get('/admin/visits').set('Cookie', cookie).expect(200);
      expect(res.body.recent[0]).toMatchObject({ country: 'ET', device: 'Phone · Android · Chrome', source: 'LinkedIn', ref: 'Acme HR', views: 2, returning: false });
    });
  });

  describe('CVs', () => {
    const upload = (label: string, body = PDF) =>
      http().post('/admin/cvs').set('Cookie', cookie).set('Origin', ORIGIN).field('label', label).attach('file', body, { filename: `${label}.pdf`, contentType: 'application/pdf' });

    it('rejects files that are not PDFs', async () => {
      await upload('fake', Buffer.from('<html>not a pdf</html>')).expect(400);
    });

    it('keeps exactly one CV published and serves it as a download', async () => {
      await http().get('/cv').expect(200, { cv: null });
      await http().get('/cv/file').expect(404);
      const a = (await upload('CV A').expect(201)).body;
      const b = (await upload('CV B').expect(201)).body;
      await http().post(`/admin/cvs/${a.id}/publish`).set('Cookie', cookie).set('Origin', ORIGIN).expect(200);
      await http().post(`/admin/cvs/${b.id}/publish`).set('Cookie', cookie).set('Origin', ORIGIN).expect(200);
      const list = await http().get('/admin/cvs').set('Cookie', cookie).expect(200);
      expect(list.body.filter((c: { published: boolean }) => c.published).map((c: { id: string }) => c.id)).toEqual([b.id]);

      const pub = await http().get('/cv').expect(200);
      expect(pub.body.cv).toMatchObject({ id: b.id, label: 'CV B' });
      const file = await http().get('/cv/file?download=1').expect(200);
      expect(file.headers['content-type']).toBe('application/pdf');
      expect(file.headers['content-disposition']).toMatch(/^attachment/);
    });
  });
});
