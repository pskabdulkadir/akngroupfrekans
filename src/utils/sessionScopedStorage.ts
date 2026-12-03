const SESSION_SCOPED_KEYS = [
  'aurabio_mindspace_sessions_v1',
  'aurabio_navigation_state_v2',
  'aurabio_active_treatment_v2',
  'aurabio_last_pre_scan_v2',
  'aurabio_digital_invoices_v1',
];

const SESSION_SCOPED_PREFIXES = ['aurabio_journey_'];

export function clearSessionScopedStorage(): void {
  const keys = new Set<string>(SESSION_SCOPED_KEYS);
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && SESSION_SCOPED_PREFIXES.some((prefix) => key.startsWith(prefix))) keys.add(key);
    }
  } catch {
    // storage erişilemezse temizlenecek anahtar yok
  }
  keys.forEach((key) => {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // erişilemeyen depolama alanı atlanır
    }
  });
}
