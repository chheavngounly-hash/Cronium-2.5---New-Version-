/**
 * Payload-First Security Test Specification for Cronium Firestore Rules.
 * Verifies all "Dirty Dozen" adversarial payloads must be denied with PERMISSION_DENIED.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

const VALID_BASE_PROFILE = {
  uid: 'user_alice',
  userName: 'Alice Vance',
  userTitle: 'Systems Architect',
  userBio: 'Building distributed networks.',
  userOrganization: 'Cronium Core',
  coverUrl: 'https://images.unsplash.com/photo-1494500764479-0c8f2919a3d8?w=1200',
  customUploadedCoverUrl: '',
  avatarUrl: 'https://example.com/avatar.jpg',
  avatarFrame: 'none',
  workEmail: 'alice@cronium.network',
  linkedinUrl: 'linkedin.com/in/alice',
  githubUrl: 'github.com/alice',
  socialLinks: [],
  achievements: [],
  achievementMetrics: { honors: '1st', patents: '2', contributor: 'Top 1%' },
  profileMetricsOverride: {},
  deletedPostIds: [],
  userPlan: 'free',
  darkMode: false,
  lastDeviceName: 'iPhone Safari',
  createdAt: '__SERVER_TIMESTAMP__',
  updatedAt: '__SERVER_TIMESTAMP__',
};

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read of User Profile',
    operation: 'get',
    path: '/users/user_alice',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Create Attempt',
    operation: 'create',
    path: '/users/user_alice',
    auth: { uid: 'user_alice', email: 'alice@cronium.network', email_verified: false },
    payload: VALID_BASE_PROFILE,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-User PII Read Attempt',
    operation: 'get',
    path: '/users/user_alice',
    auth: { uid: 'user_bob', email: 'bob@cronium.network', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Collection-Level User Enumeration (List)',
    operation: 'list',
    path: '/users',
    auth: { uid: 'user_alice', email: 'alice@cronium.network', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity Spoofing (uid mismatch)',
    operation: 'create',
    path: '/users/user_alice',
    auth: { uid: 'user_alice', email: 'alice@cronium.network', email_verified: true },
    payload: { ...VALID_BASE_PROFILE, uid: 'user_bob' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection (Ghost Field isAdmin)',
    operation: 'update',
    path: '/users/user_alice',
    auth: { uid: 'user_alice', email: 'alice@cronium.network', email_verified: true },
    payload: { ...VALID_BASE_PROFILE, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immutable Field Tampering (createdAt changed)',
    operation: 'update',
    path: '/users/user_alice',
    auth: { uid: 'user_alice', email: 'alice@cronium.network', email_verified: true },
    payload: { ...VALID_BASE_PROFILE, createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-Forged Timestamp (updatedAt != request.time)',
    operation: 'update',
    path: '/users/user_alice',
    auth: { uid: 'user_alice', email: 'alice@cronium.network', email_verified: true },
    payload: { ...VALID_BASE_PROFILE, updatedAt: '2099-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Value & Enum Poisoning (invalid avatarFrame & oversized userName)',
    operation: 'update',
    path: '/users/user_alice',
    auth: { uid: 'user_alice', email: 'alice@cronium.network', email_verified: true },
    payload: { ...VALID_BASE_PROFILE, avatarFrame: 'super_admin', userName: 'A'.repeat(250) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Array Overflow & Element Type Poisoning',
    operation: 'update',
    path: '/users/user_alice',
    auth: { uid: 'user_alice', email: 'alice@cronium.network', email_verified: true },
    payload: { ...VALID_BASE_PROFILE, socialLinks: ['not-a-map'] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Path ID Poisoning on Devices Subcollection',
    operation: 'create',
    path: '/users/user_alice/devices/invalid$device..id',
    auth: { uid: 'user_alice', email: 'alice@cronium.network', email_verified: true },
    payload: {
      deviceId: 'invalid$device..id',
      ownerId: 'user_alice',
      name: 'Evil Client',
      type: 'phone',
      os: 'iOS',
      createdAt: '__SERVER_TIMESTAMP__',
      lastSeenAt: '__SERVER_TIMESTAMP__',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Orphaned Device Write (parent /users/user_alice does not exist)',
    operation: 'create',
    path: '/users/user_orphan/devices/dev_1',
    auth: { uid: 'user_orphan', email: 'orphan@cronium.network', email_verified: true },
    payload: {
      deviceId: 'dev_1',
      ownerId: 'user_orphan',
      name: 'iPhone',
      type: 'phone',
      os: 'iOS 18',
      createdAt: '__SERVER_TIMESTAMP__',
      lastSeenAt: '__SERVER_TIMESTAMP__',
    },
    expected: 'PERMISSION_DENIED',
  },
];
