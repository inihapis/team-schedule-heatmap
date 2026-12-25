import crypto from 'node:crypto';

const TTL_SECONDS = 60 * 60 * 24 * 90; // 90 hari

function randomId(len = 8) {
  return crypto.randomBytes(len).toString('base64url').slice(0, len);
}

export default async function handler(req, res) {
  const restUrl = process.env.KV_REST_API_URL;
  const writeToken = process.env.KV_REST_API_TOKEN;
  const readToken = process.env.KV_REST_API_READ_ONLY_TOKEN || writeToken;

  if (!restUrl || !writeToken) {
    return res.status(500).json({ error: 'KV environment variables not configured' });
  }

  if (req.method === 'POST') {
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || !Array.isArray(body.members)) {
        return res.status(400).json({ error: 'Invalid payload: members array required' });
      }
      const id = randomId(8);
      const payload = JSON.stringify({
        members: body.members,
        startHour: body.startHour ?? 7,
        endHour: body.endHour ?? 22,
        createdAt: Date.now()
      });

      const resp = await fetch(`${restUrl}/set/share:${id}?EX=${TTL_SECONDS}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${writeToken}` },
        body: payload
      });
      if (!resp.ok) throw new Error('Failed to save to Redis');
      return res.status(200).json({ id });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Internal error' });
    }
  }

  if (req.method === 'GET') {
    const id = String(req.query?.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id) return res.status(400).json({ error: 'Missing id' });
    try {
      const resp = await fetch(`${restUrl}/get/share:${id}`, {
        headers: { Authorization: `Bearer ${readToken}` }
      });
      if (!resp.ok) throw new Error('Failed to read from Redis');
      const json = await resp.json();
      if (!json?.result) return res.status(404).json({ error: 'Schedule not found' });
      const data = typeof json.result === 'string' ? JSON.parse(json.result) : json.result;
      return res.status(200).json(data);
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Internal error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
