import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createDatabase, hashPassword, verifyPassword } from '../src/lib/server/db';
import { signSessionToken, verifySessionToken } from '../src/lib/server/auth';

test('Password hashing and session tokens work securely', () => {
  const hash = hashPassword('KhumaloSecure2026!');
  assert.equal(verifyPassword('KhumaloSecure2026!', hash), true);
  assert.equal(verifyPassword('WrongPassword', hash), false);

  const token = signSessionToken(42);
  assert.equal(verifySessionToken(token), 42);
  assert.equal(verifySessionToken(token + 'tampered'), null);
});

test('Database seeds JCI Khumalo data and completely excludes Golf 2027', () => {
  const db = createDatabase(':memory:');
  const events = db.prepare('SELECT title, slug, summary, description FROM events').all() as Array<
    Record<string, string>
  >;
  const projects = db.prepare('SELECT title, slug, summary, description FROM projects').all() as Array<
    Record<string, string>
  >;
  const news = db.prepare('SELECT title, slug, excerpt, content FROM news_posts').all() as Array<
    Record<string, string>
  >;

  assert.ok(events.length >= 6);
  assert.ok(projects.length >= 5);
  assert.ok(news.length >= 4);

  const combined = JSON.stringify({ events, projects, news }).toLowerCase();
  assert.equal(combined.includes('golf'), false, 'Golf should be completely removed');
  assert.equal(combined.includes('2027'), false, 'Golf 2027 should be completely removed');
  db.close();
});

test('Production SvelteKit server serves pages, APIs, auth, RBAC, and excludes Golf 2027', async () => {
  const buildDir = path.resolve(process.cwd(), 'build');
  assert.equal(fs.existsSync(path.join(buildDir, 'index.js')), true, 'Run npm run build before tests');

  const port = 4321;
  const serverProc = spawn('node', ['build'], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
    stdio: 'pipe',
  });

  try {
    // Wait for server readiness
    const base = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch(`${base}/api/health`);
        if (res.ok) {
          ready = true;
          break;
        }
      } catch {
        // retry
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    assert.equal(ready, true, 'SvelteKit production server did not start in time');

    // Verify public pages and absence of Golf 2027
    for (const route of ['/', '/who-we-are', '/what-we-do', '/events', '/our-projects', '/news', '/our-gallery', '/contact-us', '/login', '/sign-up']) {
      const r = await fetch(`${base}${route}`);
      assert.equal(r.status, 200, `Route ${route} should return 200`);
      const html = await r.text();
      assert.equal(html.toLowerCase().includes('golf 2027'), false, `${route} must not mention Golf 2027`);
      assert.equal(html.toLowerCase().includes('golf-tournament'), false, `${route} must not link to golf-tournament`);
    }

    // Verify /golf-tournament is removed (404)
    const golfRes = await fetch(`${base}/golf-tournament`);
    assert.equal(golfRes.status, 404);

    // Verify guest contact submission
    const contactRes = await fetch(`${base}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: 'Test Citizen',
        email: 'citizen@bulawayo.zw',
        subject: 'Chapter Inquiry',
        inquiry_type: 'Membership',
        message: 'Testing JCI Khumalo local software contact submission.',
      }),
    });
    assert.equal(contactRes.status, 201);

    // Verify newsletter subscription
    const nlRes = await fetch(`${base}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'subscriber@jcikhumalo.org.zw' }),
    });
    assert.equal(nlRes.status, 201);

    // Member login & RBAC check
    const memberLogin = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'member@jcikhumalo.org.zw', password: 'KhumaloMember2026!' }),
    });
    assert.equal(memberLogin.status, 200);
    const memberCookie = memberLogin.headers.get('set-cookie')!.split(';')[0];

    const memberDash = await fetch(`${base}/api/member/dashboard`, {
      headers: { Cookie: memberCookie },
    });
    assert.equal(memberDash.status, 200);

    // Member must be forbidden from admin overview
    const forbiddenAdmin = await fetch(`${base}/api/admin/overview`, {
      headers: { Cookie: memberCookie },
    });
    assert.equal(forbiddenAdmin.status, 403);

    // Admin login & overview access
    const adminLogin = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'president@jcikhumalo.org.zw', password: 'KhumaloAdmin2026!' }),
    });
    assert.equal(adminLogin.status, 200);
    const adminCookie = adminLogin.headers.get('set-cookie')!.split(';')[0];

    const adminOverview = await fetch(`${base}/api/admin/overview`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(adminOverview.status, 200);
    const overviewData = (await adminOverview.json()) as {
      metrics: { activeMembers: number };
      spiPillars: Array<{ code: string }>;
    };
    assert.ok(overviewData.metrics.activeMembers >= 5);
    assert.equal(overviewData.spiPillars.length, 7);
  } finally {
    serverProc.kill();
  }
});
