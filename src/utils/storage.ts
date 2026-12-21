import { PortfolioData, PortfolioRevision, UserAccount, SubscriptionTier } from '../types';
import { INITIAL_PORTFOLIO } from '../data/mockPortfolio';
import { getMaxRevisions } from './tierRules';

const STORAGE_KEYS = {
  CURRENT_USER_ID: 'jigsy_active_user_id_v2',
  USERS_TABLE: 'jigsy_users_table_v2',
  PORTFOLIOS_TABLE: 'jigsy_portfolios_table_v2',
  REVISIONS_TABLE: 'jigsy_revisions_table_v2',
};

// Seed default users (Student and Founder)
const SEED_USERS: UserAccount[] = [
  {
    id: 'usr-student-01',
    username: 'student_developer',
    email: 'student@example.edu',
    tier: 'free',
    createdAt: '2025-01-15T10:00:00.000Z',
    editsUsed: 0,
    isInitialSaveDone: false,
    customSlug: 'student-dev',
  },
  {
    id: 'usr-jigyasu-founder',
    username: 'jigyasu_vatsa',
    email: 'jigsy25@gmail.com',
    tier: 'diamond',
    createdAt: '2024-01-01T08:00:00.000Z',
    editsUsed: 12,
    isInitialSaveDone: true,
    customSlug: 'jigyasu-vatsa',
  },
];

/**
 * Returns all registered users from the client database.
 */
export function getAllRegisteredUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS_TABLE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USERS_TABLE, JSON.stringify(SEED_USERS));
      return SEED_USERS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed reading users table, returning seeds:', err);
    return SEED_USERS;
  }
}

/**
 * Saves the entire users list.
 */
export function saveAllUsers(users: UserAccount[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS_TABLE, JSON.stringify(users));
  } catch (err) {
    console.error('Failed saving users table:', err);
  }
}

/**
 * Loads the current active logged-in user.
 */
export function loadUserAccount(): UserAccount {
  try {
    const users = getAllRegisteredUsers();
    const activeId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
    if (activeId) {
      const match = users.find((u) => u.id === activeId);
      if (match) return match;
    }
    // Default to first user if none selected
    const fallback = users[0] || SEED_USERS[0];
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, fallback.id);
    return fallback;
  } catch (err) {
    console.warn('Failed reading active user, fallback:', err);
    return SEED_USERS[0];
  }
}

/**
 * Sets the active user session.
 */
export function setActiveUserSession(user: UserAccount): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, user.id);
    // Also ensure this user exists / is updated in users table
    const users = getAllRegisteredUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
      users[idx] = user;
    } else {
      users.push(user);
    }
    saveAllUsers(users);
  } catch (err) {
    console.error('Failed setting active user session:', err);
  }
}

/**
 * Registers a new user in the client-side database.
 */
export function registerNewUser(params: {
  username: string;
  email: string;
  tier?: SubscriptionTier;
  customSlug?: string;
}): { success: boolean; user?: UserAccount; error?: string } {
  const users = getAllRegisteredUsers();
  const cleanUsername = params.username.trim().toLowerCase();
  const cleanEmail = params.email.trim().toLowerCase();

  if (users.some((u) => u.username.toLowerCase() === cleanUsername)) {
    return { success: false, error: `Username "${params.username}" is already registered.` };
  }

  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { success: false, error: `Email address "${params.email}" is already registered.` };
  }

  const newUser: UserAccount = {
    id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    username: params.username.trim(),
    email: params.email.trim(),
    tier: params.tier || 'free',
    createdAt: new Date().toISOString(),
    editsUsed: 0,
    isInitialSaveDone: false,
    customSlug: params.customSlug || cleanUsername,
  };

  users.push(newUser);
  saveAllUsers(users);
  setActiveUserSession(newUser);

  // Initialize their starting portfolio
  const startingPortfolio: PortfolioData = {
    ...INITIAL_PORTFOLIO,
    id: `portfolio-${newUser.id}`,
    userSlug: newUser.customSlug || cleanUsername,
    personal: {
      ...INITIAL_PORTFOLIO.personal,
      fullName: params.username,
      email: params.email,
    },
    updatedAt: new Date().toISOString(),
  };
  savePortfolioForUser(newUser.id, startingPortfolio);

  // Sync with Master Server Registry in background
  try {
    fetch('/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: newUser.username,
        email: newUser.email,
        tier: newUser.tier,
        customSlug: newUser.customSlug,
      }),
    }).catch((e) => console.warn('Background server register sync:', e));
  } catch (_) {}

  return { success: true, user: newUser };
}

/**
 * Logs in a user by username or email.
 */
export function authenticateUser(identifier: string): { success: boolean; user?: UserAccount; error?: string } {
  const users = getAllRegisteredUsers();
  const clean = identifier.trim().toLowerCase();
  const match = users.find((u) => u.username.toLowerCase() === clean || u.email.toLowerCase() === clean);

  if (!match) {
    return { success: false, error: 'User not found. Please verify your credentials or register.' };
  }

  setActiveUserSession(match);
  return { success: true, user: match };
}

/**
 * Delete a user and their portfolio.
 */
export function deleteRegisteredUser(userId: string): { success: boolean; error?: string } {
  const users = getAllRegisteredUsers();
  if (users.length <= 1) {
    return { success: false, error: 'Cannot delete the only remaining user account.' };
  }

  const filtered = users.filter((u) => u.id !== userId);
  saveAllUsers(filtered);

  // If deleted user was active, switch to first available user
  const currentActiveId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
  if (currentActiveId === userId) {
    setActiveUserSession(filtered[0]);
  }
  return { success: true };
}

/**
 * Portfolio storage per user.
 */
export function loadPortfolioForUser(userId: string): PortfolioData {
  try {
    const rawAll = localStorage.getItem(STORAGE_KEYS.PORTFOLIOS_TABLE);
    const table: Record<string, PortfolioData> = rawAll ? JSON.parse(rawAll) : {};

    if (table[userId]) {
      return table[userId];
    }

    // If no portfolio yet, create from template
    const users = getAllRegisteredUsers();
    const user = users.find((u) => u.id === userId);
    const initial: PortfolioData = {
      ...INITIAL_PORTFOLIO,
      id: `portfolio-${userId}`,
      userSlug: user?.customSlug || user?.username || 'user',
      personal: {
        ...INITIAL_PORTFOLIO.personal,
        fullName: user?.username || 'Student User',
        email: user?.email || 'student@jigsy.in',
      },
      updatedAt: new Date().toISOString(),
    };

    savePortfolioForUser(userId, initial);
    return initial;
  } catch (err) {
    console.warn('Failed reading user portfolio, returning default:', err);
    return INITIAL_PORTFOLIO;
  }
}

/**
 * Saves portfolio data specifically for the given user.
 */
export function savePortfolioForUser(userId: string, data: PortfolioData): void {
  try {
    const rawAll = localStorage.getItem(STORAGE_KEYS.PORTFOLIOS_TABLE);
    const table: Record<string, PortfolioData> = rawAll ? JSON.parse(rawAll) : {};
    table[userId] = data;
    localStorage.setItem(STORAGE_KEYS.PORTFOLIOS_TABLE, JSON.stringify(table));
  } catch (err) {
    console.error('Failed saving user portfolio:', err);
  }
}

// Backward-compatible wrappers
export function loadPortfolioData(): PortfolioData {
  const activeUser = loadUserAccount();
  return loadPortfolioForUser(activeUser.id);
}

export function savePortfolioData(data: PortfolioData): void {
  const activeUser = loadUserAccount();
  savePortfolioForUser(activeUser.id, data);
}

/**
 * Revisions per user.
 */
export function loadRevisionsForUser(userId: string): PortfolioRevision[] {
  try {
    const rawAll = localStorage.getItem(STORAGE_KEYS.REVISIONS_TABLE);
    const table: Record<string, PortfolioRevision[]> = rawAll ? JSON.parse(rawAll) : {};
    return table[userId] || [];
  } catch (err) {
    console.warn('Failed loading revisions:', err);
    return [];
  }
}

export function loadRevisions(): PortfolioRevision[] {
  const activeUser = loadUserAccount();
  return loadRevisionsForUser(activeUser.id);
}

export function addRevision(newData: PortfolioData, tier: SubscriptionTier): PortfolioRevision[] {
  const maxLimit = getMaxRevisions(tier);
  if (maxLimit <= 0) return [];

  const activeUser = loadUserAccount();
  const existing = loadRevisionsForUser(activeUser.id);

  const newRev: PortfolioRevision = {
    id: `rev-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    revisionNumber: existing.length + 1,
    summary: newData.personal.headline || 'Saved Snapshot',
    data: JSON.parse(JSON.stringify(newData)),
  };

  const updated = [newRev, ...existing].slice(0, maxLimit);

  try {
    const rawAll = localStorage.getItem(STORAGE_KEYS.REVISIONS_TABLE);
    const table: Record<string, PortfolioRevision[]> = rawAll ? JSON.parse(rawAll) : {};
    table[activeUser.id] = updated;
    localStorage.setItem(STORAGE_KEYS.REVISIONS_TABLE, JSON.stringify(table));
  } catch (err) {
    console.error('Failed saving revisions:', err);
  }

  return updated;
}

export function resetToDemoPortfolio(): PortfolioData {
  const activeUser = loadUserAccount();
  savePortfolioForUser(activeUser.id, INITIAL_PORTFOLIO);
  return INITIAL_PORTFOLIO;
}

export function exportPortfolioAsJson(data: PortfolioData): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `${data.userSlug || 'my-portfolio'}-backup.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Storage diagnostics and inspection details.
 */
export function getStorageDiagnostics() {
  const users = getAllRegisteredUsers();
  const activeUser = loadUserAccount();
  let totalBytes = 0;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      const val = localStorage.getItem(key) || '';
      totalBytes += key.length + val.length;
    }
  }

  return {
    storageMechanism: 'Browser LocalStorage & IndexedDB (Client-Authoritative)',
    storageLocation: 'HTML5 Web Storage API (Domain: jigsy.in / github.io)',
    keysUsed: Object.values(STORAGE_KEYS),
    totalUsersCount: users.length,
    activeUserId: activeUser.id,
    activeUsername: activeUser.username,
    approxStorageBytes: totalBytes,
    isOfflineCapable: true,
    zeroHostingCostCertified: true,
  };
}
