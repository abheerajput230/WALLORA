import { handleUpdatePasscode } from '../../server/adminBackend';

export default function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  const authHeader = (req.headers['authorization'] as string) || '';
  const { nextPassword } = (req.body || {}) as { nextPassword?: string };
  const result = handleUpdatePasscode(authHeader, nextPassword || '');
  return res.status(result.status).json(result.body);
}
