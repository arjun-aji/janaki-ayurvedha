import { PolicyDocument } from '@/types/store';

/**
 * Store policies are now stored and managed dynamically in MongoDB (`policies` collection).
 * Manage policies via `/admin`.
 */
export const POLICIES: PolicyDocument[] = [];
