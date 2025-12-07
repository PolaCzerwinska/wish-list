import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const OWNER_EMAIL = 'pola@pola.pl';

// Middleware to get user email from header
const getUserEmail = (c: any) => {
  const userEmail = c.req.header('X-User-Email');
  if (!userEmail) {
    return null;
  }
  return userEmail.toLowerCase();
};

// Check if user is owner
const isOwner = (email: string) => {
  return email === OWNER_EMAIL;
};

// Get all gifts (for owner only - does NOT show reservation status)
app.get('/make-server-8ad449ec/gifts', async (c) => {
  try {
    const userEmail = getUserEmail(c);

    if (!userEmail || !isOwner(userEmail)) {
      return c.json({ error: 'Only owner can view all gifts' }, 403);
    }

    const allGifts = await kv.getByPrefix('gift:');
    
    // Remove reservedBy field so owner can't see who reserved
    const giftsWithoutReservation = allGifts.map((gift: any) => {
      const { reservedBy, ...giftWithoutReserved } = gift;
      return giftWithoutReserved;
    });

    return c.json({ gifts: giftsWithoutReservation });
  } catch (error: any) {
    console.error('Error fetching gifts:', error);
    return c.json({ error: error.message || 'Failed to fetch gifts' }, 500);
  }
});

// Get available gifts (for guests - only unreserved or reserved by them)
app.get('/make-server-8ad449ec/gifts/available', async (c) => {
  try {
    const userEmail = getUserEmail(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }

    if (isOwner(userEmail)) {
      return c.json({ error: 'Owner should use /gifts endpoint' }, 403);
    }

    const allGifts = await kv.getByPrefix('gift:');
    
    // Filter to show only gifts that are not reserved, or reserved by this user
    const availableGifts = allGifts.filter((gift: any) => 
      !gift.reservedBy || gift.reservedBy === userEmail
    );

    return c.json({ gifts: availableGifts });
  } catch (error: any) {
    console.error('Error fetching available gifts:', error);
    return c.json({ error: error.message || 'Failed to fetch gifts' }, 500);
  }
});

// Add new gift (owner only)
app.post('/make-server-8ad449ec/gifts', async (c) => {
  try {
    const userEmail = getUserEmail(c);

    if (!userEmail || !isOwner(userEmail)) {
      return c.json({ error: 'Only owner can add gifts' }, 403);
    }

    const body = await c.req.json();
    const { name, link, company, price, imageUrl, description } = body;

    if (!name) {
      return c.json({ error: 'Gift name is required' }, 400);
    }

    const giftId = `gift:${crypto.randomUUID()}`;
    const gift = {
      id: giftId,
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

// Update gift (owner only)
app.put('/make-server-8ad449ec/gifts/:id', async (c) => {
  try {
    const userEmail = getUserEmail(c);

    if (!userEmail || !isOwner(userEmail)) {
      return c.json({ error: 'Only owner can update gifts' }, 403);
    }

    const giftId = c.req.param('id');
    const existingGift = await kv.get(giftId);

    if (!existingGift) {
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

// Delete gift (owner only)
app.delete('/make-server-8ad449ec/gifts/:id', async (c) => {
  try {
    const userEmail = getUserEmail(c);

    if (!userEmail || !isOwner(userEmail)) {
      return c.json({ error: 'Only owner can delete gifts' }, 403);
    }

    const giftId = c.req.param('id');
    const existingGift = await kv.get(giftId);

    if (!existingGift) {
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
    const userEmail = getUserEmail(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }

    if (isOwner(userEmail)) {
      return c.json({ error: 'Owner cannot reserve gifts' }, 403);
    }

    const giftId = c.req.param('id');
    const gift = await kv.get(giftId);

    if (!gift) {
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
    const userEmail = getUserEmail(c);

    if (!userEmail) {
      return c.json({ error: 'Email required' }, 400);
    }

    if (isOwner(userEmail)) {
      return c.json({ error: 'Owner cannot unreserve gifts' }, 403);
    }

    const giftId = c.req.param('id');
    const gift = await kv.get(giftId);

    if (!gift) {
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