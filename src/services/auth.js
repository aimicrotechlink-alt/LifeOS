/**
 * LifeOS Auth Service
 * Manages user profiles with PIN protection and profile-scoped localStorage.
 */

const PROFILES_KEY = 'lifeos_profiles';
const SESSION_KEY = 'lifeos_active_session';

// Simple hash for PINs (not crypto-grade, but prevents casual snooping)
function hashPin(pin) {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit int
  }
  return 'pin_' + Math.abs(hash).toString(36);
}

// ─── Profile CRUD ───

export function getProfiles() {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY)) || [];
  } catch {
    return [];
  }
}

function saveProfiles(profiles) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
}

export function createProfile(name, pin) {
  const profiles = getProfiles();
  if (profiles.find(p => p.name.toLowerCase() === name.toLowerCase())) {
    throw new Error('A profile with this name already exists.');
  }
  const profile = {
    id: 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    name: name.trim(),
    pinHash: hashPin(pin),
    createdAt: new Date().toISOString(),
  };
  profiles.push(profile);
  saveProfiles(profiles);
  return profile;
}

export function deleteProfile(profileId, pin) {
  const profiles = getProfiles();
  const profile = profiles.find(p => p.id === profileId);
  if (!profile) throw new Error('Profile not found.');
  if (profile.pinHash !== hashPin(pin)) throw new Error('Incorrect PIN.');
  
  // Clear all profile-scoped data
  clearProfileData(profileId);
  
  const updated = profiles.filter(p => p.id !== profileId);
  saveProfiles(updated);
  
  // If this was the active session, clear it
  const session = getActiveSession();
  if (session && session.id === profileId) {
    logout();
  }
}

// ─── Session Management ───

export function login(name, pin) {
  const profiles = getProfiles();
  const profile = profiles.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (!profile) throw new Error('Profile not found.');
  if (profile.pinHash !== hashPin(pin)) throw new Error('Incorrect PIN.');
  
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    id: profile.id,
    name: profile.name,
    loginAt: new Date().toISOString(),
  }));
  return profile;
}

export function getActiveSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session || !session.id) return null;
    // Verify the profile still exists
    const profiles = getProfiles();
    if (!profiles.find(p => p.id === session.id)) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

// ─── Profile-Scoped Storage ───

export function profileKey(key) {
  const session = getActiveSession();
  if (!session) return key; // fallback
  return `${session.id}__${key}`;
}

export function getProfileData(key, fallback = null) {
  try {
    const data = localStorage.getItem(profileKey(key));
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

export function setProfileData(key, value) {
  localStorage.setItem(profileKey(key), JSON.stringify(value));
}

export function removeProfileData(key) {
  localStorage.removeItem(profileKey(key));
}

// ─── Reset / Clear ───

export function clearChatHistory(agentId) {
  const session = getActiveSession();
  if (!session) return;
  // Chat histories are stored as one object, so we need to read, remove one agent, save
  const chats = getProfileData('chat_histories', {});
  delete chats[agentId];
  setProfileData('chat_histories', chats);
}

export function clearAllChats() {
  setProfileData('chat_histories', {});
}

export function clearProfileData(profileId) {
  // Remove all keys belonging to this profile
  const prefix = `${profileId}__`;
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(prefix)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));
}

export function resetCurrentProfile() {
  const session = getActiveSession();
  if (!session) return;
  clearProfileData(session.id);
}
