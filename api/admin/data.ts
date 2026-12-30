import { handleGetAdminData } from '../../server/adminBackend';

export default function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  const authHeader = (req.headers['authorization'] as string) || '';
  const result = handleGetAdminData(authHeader);
  return res.status(result.status).json(result.body);
}
