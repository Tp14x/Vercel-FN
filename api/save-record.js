import { setCorsHeaders, fetchBin, putBin } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res, 'POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const record = req.body;
    const key = process.env.JSONBIN_MASTER_KEY;

    let records = [];
    try {
      const data = await fetchBin(process.env.RECORDS_BIN_ID, key);
      if (data.records) records = data.records;
      else if (Array.isArray(data)) records = data;
    } catch (_) {}

    const newRecord = { ...record, _id: Date.now().toString(), savedAt: new Date().toISOString() };
    records.unshift(newRecord);
    await putBin(process.env.RECORDS_BIN_ID, key, { records });

    return res.status(200).json({ success: true, id: newRecord._id });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
