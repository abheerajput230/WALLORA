import { handleAdminLogin } from '../../server/adminBackend';

export default function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  const { password, ownerEmail } = (req.body || {}) as { password?: string; ownerEmail?: string };
  const clientIp =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'vercel';
  const result = handleAdminLogin(password || '', ownerEmail, clientIp);
  return res.status(result.status).json(result.body);
}
