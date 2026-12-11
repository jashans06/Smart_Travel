const STORAGE_KEY = "tripwiseai_user";
const LEGACY_STORAGE_KEY = "voyageai_user";

export const getStoredUser = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    return stored;
  }

  const legacyStored = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (legacyStored) {
    localStorage.setItem(STORAGE_KEY, legacyStored);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  }
  return legacyStored;
};

export const setStoredUser = (value) => {
  localStorage.setItem(STORAGE_KEY, value);
  localStorage.removeItem(LEGACY_STORAGE_KEY);
};

export const clearStoredUser = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(LEGACY_STORAGE_KEY);
};
