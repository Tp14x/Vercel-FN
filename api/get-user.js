import { setCorsHeaders, fetchBin } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res, 'GET, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const userMap = await fetchBin(process.env.USER_BIN_ID, process.env.JSONBIN_MASTER_KEY);
    return res.status(200).json(userMap);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to load users' });
  }
}
