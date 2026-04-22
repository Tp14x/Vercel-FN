import { setCorsHeaders, fetchBin, putBin } from './_helpers.js';

export default async function handler(req, res) {
  setCorsHeaders(res, 'POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { userId, displayName, pictureUrl, formData } = req.body;
    const key = process.env.JSONBIN_MASTER_KEY;

    const userMap = await fetchBin(process.env.USER_BIN_ID, key);
    if (userMap[userId]) {
      return res.status(200).json({ success: false, exists: true });
    }

    userMap[userId] = {
      userId, displayName, pictureUrl,
      name: formData.fullName,
      phone: formData.phone,
      department: formData.department,
      role: 'pending',
      status: 'pending',
      registeredAt: new Date().toISOString()
    };

    await putBin(process.env.USER_BIN_ID, key, userMap);

    const requests = await fetchBin(process.env.REQUEST_BIN_ID, key);
    const requestsList = Array.isArray(requests) ? requests : Object.values(requests);
    const newRequest = {
      id: Date.now(),
      userData: { userId, displayName, pictureUrl, ...formData },
      status: 'pending',
      submittedAt: new Date().toISOString()
    };

    await putBin(process.env.REQUEST_BIN_ID, key, [...requestsList, newRequest]);
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
