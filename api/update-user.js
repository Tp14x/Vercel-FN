import { setCorsHeaders, fetchBin, putBin } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res, 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (req.method === 'GET') {
    const { userId } = req.query;
    if (userId) {
      try {
        const userMap = await fetchBin(process.env.USER_BIN_ID, process.env.JSONBIN_MASTER_KEY);
        return res.status(200).json(userMap[userId] || null);
      } catch (error) {
        return res.status(500).json({ error: error.message });
      }
    }
    return res.status(200).json({ status: 'ok', message: 'Update-user function is working. Use ?userId=xxx to get user data' });
  }

  try {
    const { userId, pictureUrl } = req.body;
    const key = process.env.JSONBIN_MASTER_KEY;

    const userMap = await fetchBin(process.env.USER_BIN_ID, key);
    if (userMap[userId]) {
      userMap[userId].pictureUrl = pictureUrl;
      userMap[userId].lastUpdated = new Date().toISOString();
      await putBin(process.env.USER_BIN_ID, key, userMap);
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
