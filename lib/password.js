import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
export const hash = (p, salt = randomBytes(16).toString('hex')) => salt + ':' + scryptSync(p, salt, 32).toString('hex');
export const verify = (p, stored) => timingSafeEqual(Buffer.from(hash(p, stored.split(':')[0])), Buffer.from(stored));
