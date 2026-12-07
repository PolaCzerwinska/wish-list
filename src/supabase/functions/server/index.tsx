import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'HEAD', 'PUT', 'POST', 'DELETE', 'PATCH', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-User-Email', 'X-List-Code'],
}));
app.use('*', logger(console.log));

const DEFAULT_LIST_CODE = 'POLA';
const LEGACY_OWNER_EMAIL = 'pola@pola.pl';
const MIGRATION_KEY = 'meta:multi-list-migration';
const CODE_ALPHABET = '0123456789';
const LIST_THEMES = ['pink', 'violet', 'blue', 'teal', 'green', 'orange', 'yellow', 'red', 'black'] as const;
const DEFAULT_LIST_THEME = 'pink';

const normalizeTheme = (value: unknown) =>
  typeof value === 'string' && (LIST_THEMES as readonly string[]).includes(value)
    ? value
    : DEFAULT_LIST_THEME;

const normalizeEmail = (email: string | null | undefined) => (email || '').trim().toLowerCase();

const normalizeListCode = (code: string | null | undefined) =>
  (code || '').trim().toUpperCase().replace(/\s+/g, '');

const listKey = (code: string) => `list:${code}`;
const giftPrefix = (code: string) => `gift:${code}:`;

// Middleware to get user email from header
const getUserEmail = (c: any) => {
  const userEmail = c.req.header('X-User-Email');
  if (!userEmail) {
    return null;
  }
  return normalizeEmail(userEmail);
};

// Middleware to get list code from header
const getListCode = (c: any) => {
  const code = normalizeListCode(c.req.header('X-List-Code'));
  return code || null;
};

const getList = async (code: string | null) => {
  if (!code) return null;
  return await kv.get(listKey(code));
};

const getContext = async (c: any) => {
  const userEmail = getUserEmail(c);
  const listCode = getListCode(c);
  const list = await getList(listCode);
  return { userEmail, listCode, list };
};

const isListOwner = (list: any, email: string | null) =>
  !!list && !!email && normalizeEmail(list.ownerEmail) === email;

// Generate a short, human-friendly list code
const generateListCode = async () => {
  for (let attempt = 0; attempt < 10; attempt++) {
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    let code = '';
    for (const byte of bytes) {
      code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
    }
    if (!(await kv.get(listKey(code)))) {
      return code;
    }
  }
  throw new Error('Could not generate a unique list code');
};

// Move legacy single-list data into a list with a known code
let migrationPromise: Promise<void> | null = null;

const ensureMigrated = () => {
  if (!migrationPromise) {
    migrationPromise = runMigration().catch((error) => {
      migrationPromise = null;
      throw error;
    });
  }
  return migrationPromise;
};

const runMigration = async () => {
  if (await kv.get(MIGRATION_KEY)) {
    return;
  }

  const defaultList = await kv.get(listKey(DEFAULT_LIST_CODE));
  if (!defaultList) {
    await kv.set(listKey(DEFAULT_LIST_CODE), {
      code: DEFAULT_LIST_CODE,
      name: 'Lista Prezentów',
      ownerEmail: LEGACY_OWNER_EMAIL,
      theme: DEFAULT_LIST_THEME,
      createdAt: new Date().toISOString(),
    });
  }

  const legacyGifts = await kv.getByPrefix('gift:');
  for (const gift of legacyGifts) {
    if (!gift || typeof gift.id !== 'string') continue;

    const parts = gift.id.split(':');
    if (parts.length !== 2 || parts[0] !== 'gift') continue;

    const newKey = `${giftPrefix(DEFAULT_LIST_CODE)}${parts[1]}`;
    await kv.set(newKey, { ...gift, id: newKey, listCode: DEFAULT_LIST_CODE });
    await kv.del(gift.id);
  }

  await kv.set(MIGRATION_KEY, { migratedAt: new Date().toISOString() });
};

app.use('*', async (c, next) => {
  await ensureMigrated();
  await next();
});

// Create a new wish list (public)
app.post('/make-server-8ad449ec/lists', async (c) => {
  try {
    const body = await c.req.json();
    const userEmail = normalizeEmail(body.email);
    const name = (body.name || '').trim();
    const description = (body.description || '').trim();
    const requestedCode = normalizeListCode(body.code);
    const theme = normalizeTheme(body.theme);

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(userEmail)) {
      return c.json({ error: 'Podaj poprawny email' }, 400);
    }

    if (requestedCode && !/^[A-Z0-9]{3,20}$/.test(requestedCode)) {
      return c.json({ error: 'Kod listy może zawierać tylko litery i cyfry (3-20 znaków)' }, 400);
    }

    if (requestedCode && (await kv.get(listKey(requestedCode)))) {
      return c.json({ error: 'Ten kod listy jest już zajęty' }, 409);
    }

    const code = requestedCode || (await generateListCode());
    const list = {
      code,
      name: name || `Lista ${userEmail.split('@')[0]}`,
      description,
      ownerEmail: userEmail,
      theme,
      createdAt: new Date().toISOString(),
    };

    await kv.set(listKey(code), list);

    return c.json({ success: true, list });
  } catch (error: any) {
    console.error('Error creating list:', error);
    return c.json({ error: error.message || 'Failed to create list' }, 500);
  }
});

// Get list info by code (used by the login screen)
app.get('/make-server-8ad449ec/lists/:code', async (c) => {
  try {
    const code = normalizeListCode(c.req.param('code'));
    const list = await getList(code);

    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }

    return c.json({ list });
  } catch (error: any) {
    console.error('Error fetching list:', error);
    return c.json({ error: error.message || 'Failed to fetch list' }, 500);
  }
});

// Get all gifts of a list (for owner only - does NOT show reservation status)
app.get('/make-server-8ad449ec/gifts', async (c) => {
  try {
    const { userEmail, listCode, list } = await getContext(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }
    if (!listCode) {
      return c.json({ error: 'List code required' }, 400);
    }
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }
    if (!isListOwner(list, userEmail)) {
      return c.json({ error: 'Only the list owner can view all gifts' }, 403);
    }

    const allGifts = await kv.getByPrefix(giftPrefix(listCode));

    // Remove reservedBy field so owner can't see who reserved
    const giftsWithoutReservation = allGifts.map((gift: any) => {
      const { reservedBy, ...giftWithoutReserved } = gift;
      return giftWithoutReserved;
    });

    return c.json({ gifts: giftsWithoutReservation, list });
  } catch (error: any) {
    console.error('Error fetching gifts:', error);
    return c.json({ error: error.message || 'Failed to fetch gifts' }, 500);
  }
});

// Get available gifts (for guests - only unreserved or reserved by them)
app.get('/make-server-8ad449ec/gifts/available', async (c) => {
  try {
    const { userEmail, listCode, list } = await getContext(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }
    if (!listCode) {
      return c.json({ error: 'List code required' }, 400);
    }
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }
    if (isListOwner(list, userEmail)) {
      return c.json({ error: 'Owner should use /gifts endpoint' }, 403);
    }

    const allGifts = await kv.getByPrefix(giftPrefix(listCode));

    // Filter to show only gifts that are not reserved, or reserved by this user
    const availableGifts = allGifts.filter((gift: any) =>
      !gift.reservedBy || gift.reservedBy === userEmail
    );

    return c.json({ gifts: availableGifts, list });
  } catch (error: any) {
    console.error('Error fetching available gifts:', error);
    return c.json({ error: error.message || 'Failed to fetch gifts' }, 500);
  }
});

// Add new gift (list owner only)
app.post('/make-server-8ad449ec/gifts', async (c) => {
  try {
    const { userEmail, listCode, list } = await getContext(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }
    if (!listCode) {
      return c.json({ error: 'List code required' }, 400);
    }
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }
    if (!isListOwner(list, userEmail)) {
      return c.json({ error: 'Only the list owner can add gifts' }, 403);
    }

    const body = await c.req.json();
    const { name, link, company, price, imageUrl, description } = body;

    if (!name) {
      return c.json({ error: 'Gift name is required' }, 400);
    }

    const giftId = `${giftPrefix(listCode)}${crypto.randomUUID()}`;
    const gift = {
      id: giftId,
      listCode,
      name,
      link: link || '',
      company: company || '',
      price: price || '',
      imageUrl: imageUrl || '',
      description: description || '',
      reservedBy: null,
    };

    await kv.set(giftId, gift);

    return c.json({ success: true, gift });
  } catch (error: any) {
    console.error('Error adding gift:', error);
    return c.json({ error: error.message || 'Failed to add gift' }, 500);
  }
});

// Update gift (list owner only)
app.put('/make-server-8ad449ec/gifts/:id', async (c) => {
  try {
    const { userEmail, listCode, list } = await getContext(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }
    if (!listCode) {
      return c.json({ error: 'List code required' }, 400);
    }
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }
    if (!isListOwner(list, userEmail)) {
      return c.json({ error: 'Only the list owner can update gifts' }, 403);
    }

    const giftId = c.req.param('id');
    const existingGift = await kv.get(giftId);

    if (!existingGift || !giftId.startsWith(giftPrefix(listCode))) {
      return c.json({ error: 'Gift not found' }, 404);
    }

    const body = await c.req.json();
    const { name, link, company, price, imageUrl, description } = body;

    if (!name) {
      return c.json({ error: 'Gift name is required' }, 400);
    }

    const updatedGift = {
      ...existingGift,
      name,
      link: link || '',
      company: company || '',
      price: price || '',
      imageUrl: imageUrl || '',
      description: description || '',
    };

    await kv.set(giftId, updatedGift);

    return c.json({ success: true, gift: updatedGift });
  } catch (error: any) {
    console.error('Error updating gift:', error);
    return c.json({ error: error.message || 'Failed to update gift' }, 500);
  }
});

// Delete gift (list owner only)
app.delete('/make-server-8ad449ec/gifts/:id', async (c) => {
  try {
    const { userEmail, listCode, list } = await getContext(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }
    if (!listCode) {
      return c.json({ error: 'List code required' }, 400);
    }
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }
    if (!isListOwner(list, userEmail)) {
      return c.json({ error: 'Only the list owner can delete gifts' }, 403);
    }

    const giftId = c.req.param('id');
    const existingGift = await kv.get(giftId);

    if (!existingGift || !giftId.startsWith(giftPrefix(listCode))) {
      return c.json({ error: 'Gift not found' }, 404);
    }

    await kv.del(giftId);

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting gift:', error);
    return c.json({ error: error.message || 'Failed to delete gift' }, 500);
  }
});

// Reserve gift (guests only)
app.post('/make-server-8ad449ec/gifts/:id/reserve', async (c) => {
  try {
    const { userEmail, listCode, list } = await getContext(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }
    if (!listCode) {
      return c.json({ error: 'List code required' }, 400);
    }
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }
    if (isListOwner(list, userEmail)) {
      return c.json({ error: 'Owner cannot reserve gifts' }, 403);
    }

    const giftId = c.req.param('id');
    const gift = await kv.get(giftId);

    if (!gift || !giftId.startsWith(giftPrefix(listCode))) {
      return c.json({ error: 'Gift not found' }, 404);
    }

    if (gift.reservedBy && gift.reservedBy !== userEmail) {
      return c.json({ error: 'Gift already reserved by someone else' }, 400);
    }

    const updatedGift = {
      ...gift,
      reservedBy: userEmail,
    };

    await kv.set(giftId, updatedGift);

    return c.json({ success: true, gift: updatedGift });
  } catch (error: any) {
    console.error('Error reserving gift:', error);
    return c.json({ error: error.message || 'Failed to reserve gift' }, 500);
  }
});

// Unreserve gift (guests only)
app.post('/make-server-8ad449ec/gifts/:id/unreserve', async (c) => {
  try {
    const { userEmail, listCode, list } = await getContext(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }
    if (!listCode) {
      return c.json({ error: 'List code required' }, 400);
    }
    if (!list) {
      return c.json({ error: 'List not found' }, 404);
    }
    if (isListOwner(list, userEmail)) {
      return c.json({ error: 'Owner cannot unreserve gifts' }, 403);
    }

    const giftId = c.req.param('id');
    const gift = await kv.get(giftId);

    if (!gift || !giftId.startsWith(giftPrefix(listCode))) {
      return c.json({ error: 'Gift not found' }, 404);
    }

    if (gift.reservedBy !== userEmail) {
      return c.json({ error: 'You can only unreserve gifts you reserved' }, 400);
    }

    const updatedGift = {
      ...gift,
      reservedBy: null,
    };

    await kv.set(giftId, updatedGift);

    return c.json({ success: true, gift: updatedGift });
  } catch (error: any) {
    console.error('Error unreserving gift:', error);
    return c.json({ error: error.message || 'Failed to unreserve gift' }, 500);
  }
});

Deno.serve(app.fetch);
