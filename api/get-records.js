import { setCorsHeaders, fetchBin } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res, 'GET, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    let userMap = {};
    try {
      userMap = await fetchBin(process.env.USER_BIN_ID, process.env.JSONBIN_MASTER_KEY);
    } catch (_) {}

    let oldRecords = [];
    try {
      const oldData = await fetchBin(process.env.OLD_RECORDS_BIN_ID, process.env.JSONBIN_MASTER_KEY);
      if (oldData.records) oldRecords = oldData.records;
      else if (Array.isArray(oldData)) oldRecords = oldData;
    } catch (_) {}

    let newRecords = [];
    try {
      const newData = await fetchBin(process.env.RECORDS_BIN_ID, process.env.JSONBIN_MASTER_KEY);
      if (newData.records) newRecords = newData.records;
      else if (Array.isArray(newData)) newRecords = newData;
    } catch (_) {}

    const allRecords = [...oldRecords, ...newRecords];
    const formattedRecords = allRecords.map(record => {
      let pictureUrl = null;
      if (record.userId && userMap[record.userId]?.pictureUrl) {
        pictureUrl = userMap[record.userId].pictureUrl;
      } else if (record.pictureUrl) {
        pictureUrl = record.pictureUrl;
      }
      return {
        _id: record._id || record.id || String(Date.now()),
        name: record.name || record.originalName || record.displayName || 'ไม่ระบุชื่อ',
        phone: record.phone || '-',
        car: record.car || 'ไม่ระบุ',
        mileage: record.mileage || '0',
        reason: record.reason || '-',
        totalDistance: record.totalDistance || 0,
        totalTime: record.totalTime || 0,
        timestamp: record.timestamp || new Date().toISOString(),
        destinations: record.destinations || [],
        hasPhoto: record.hasPhoto || false,
        routeText: record.routeText || '',
        pictureUrl: pictureUrl || null,
        returnStatus: record.returnStatus || 'returned'
      };
    });

    formattedRecords.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return res.status(200).json(formattedRecords);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
