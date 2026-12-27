import { z } from 'zod';
import type { CertificateSchema } from '@/lib/schemas';

export type CertificateItem = z.infer<typeof CertificateSchema>;
