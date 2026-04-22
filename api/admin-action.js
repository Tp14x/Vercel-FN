import { setCorsHeaders, fetchBin, putBin } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res, 'POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const body = req.body;
    const { action, requestingUserId } = body;

    if (requestingUserId !== process.env.ADMIN_USER_ID) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const key = process.env.JSONBIN_MASTER_KEY;

    if (action === 'load') {
      const userMap = await fetchBin(process.env.USER_BIN_ID, key);
      let requests = [];
      try {
        const rawRequests = await fetchBin(process.env.REQUEST_BIN_ID, key);
        requests = Array.isArray(rawRequests) ? rawRequests : Object.values(rawRequests);
      } catch (_) {}
      return res.status(200).json({ userMap, requests });
    }

    if (action === 'approve') {
      const { userId, userData } = body;
      const userMap = await fetchBin(process.env.USER_BIN_ID, key);
      userMap[userId] = { ...userMap[userId], ...userData, status: 'active', approvedAt: new Date().toISOString() };
      await putBin(process.env.USER_BIN_ID, key, userMap);

      const rawRequests = await fetchBin(process.env.REQUEST_BIN_ID, key);
      const requests = Array.isArray(rawRequests) ? rawRequests : Object.values(rawRequests);
      const updated = requests.map(r =>
        r?.userData?.userId === userId ? { ...r, status: 'approved' } : r
      );
      await putBin(process.env.REQUEST_BIN_ID, key, updated);
      return res.status(200).json({ success: true });
    }

    if (action === 'reject') {
      const { userId } = body;
      const rawRequests = await fetchBin(process.env.REQUEST_BIN_ID, key);
      const requests = Array.isArray(rawRequests) ? rawRequests : Object.values(rawRequests);
      const updated = requests.map(r =>
        r?.userData?.userId === userId ? { ...r, status: 'rejected' } : r
      );
      await putBin(process.env.REQUEST_BIN_ID, key, updated);
      return res.status(200).json({ success: true });
    }

    if (action === 'save') {
      const { userId, userData } = body;
      const userMap = await fetchBin(process.env.USER_BIN_ID, key);
      userMap[userId] = { ...(userMap[userId] || {}), ...userData, updatedAt: new Date().toISOString() };
      await putBin(process.env.USER_BIN_ID, key, userMap);
      return res.status(200).json({ success: true });
    }

    if (action === 'toggle') {
      const { userId } = body;
      const userMap = await fetchBin(process.env.USER_BIN_ID, key);
      if (!userMap[userId]) throw new Error('User not found');
      const current = userMap[userId].status || 'active';
      userMap[userId].status = current === 'active' ? 'inactive' : 'active';
      await putBin(process.env.USER_BIN_ID, key, userMap);
      return res.status(200).json({ success: true, newStatus: userMap[userId].status });
    }

    return res.status(400).json({ error: 'Invalid action' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
