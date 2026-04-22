import { setCorsHeaders, fetchBin, putBin } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res, 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (req.method === 'GET') {
    return res.status(200).json({ status: 'ok', message: 'Log-login function is working', timestamp: new Date().toISOString() });
  }

  try {
    const loginData = req.body;
    const key = process.env.JSONBIN_MASTER_KEY;

    let logs = [];
    try {
      const data = await fetchBin(process.env.OLD_RECORDS_BIN_ID, key);
      if (data.logs) logs = data.logs;
      else if (Array.isArray(data)) logs = data;
    } catch (_) {}

    logs.unshift({ ...loginData, timestamp: new Date().toISOString() });
    if (logs.length > 1000) logs = logs.slice(0, 1000);

    try { await putBin(process.env.OLD_RECORDS_BIN_ID, key, { logs }); } catch (_) {}

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
