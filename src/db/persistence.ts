/** Best effort: Android WebViews may decline persistence. Never block opening
 * IndexedDB or imply a grant; backups remain the protection against data loss. */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}
