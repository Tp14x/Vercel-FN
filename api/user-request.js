import { setCorsHeaders, fetchBin, putBin } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res, 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (req.method === 'GET') {
    try {
      const requests = await fetchBin(process.env.REQUEST_BIN_ID, process.env.JSONBIN_MASTER_KEY);
      const requestsList = Array.isArray(requests) ? requests : Object.values(requests);
      return res.status(200).json(requestsList);
    } catch (_) {
      return res.status(200).json([]);
    }
  }

  try {
    const { action, userId, displayName, pictureUrl, formData } = req.body;
    const key = process.env.JSONBIN_MASTER_KEY;

    if (action === 'check') {
      try {
        const requests = await fetchBin(process.env.REQUEST_BIN_ID, key);
        const requestsList = Array.isArray(requests) ? requests : Object.values(requests);
        const exists = requestsList.some(r => r.userData && r.userData.userId === userId);
        return res.status(200).json({ exists });
      } catch (_) {
        return res.status(200).json({ exists: false });
      }
    }

    if (action === 'submit') {
      const requests = await fetchBin(process.env.REQUEST_BIN_ID, key);
      const requestsList = Array.isArray(requests) ? requests : Object.values(requests);
      const existing = requestsList.find(r => r.userData && r.userData.userId === userId);
      if (existing) return res.status(200).json({ duplicate: true });

      const newRequest = {
        id: Date.now(),
        userData: { userId, displayName, pictureUrl, ...formData },
        status: 'pending',
        submittedAt: new Date().toISOString()
      };

      await putBin(process.env.REQUEST_BIN_ID, key, [...requestsList, newRequest]);
      return res.status(200).json({ success: true });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
