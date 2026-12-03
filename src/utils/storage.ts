import { ScanResult } from '../types';
import { db } from '../lib/firebase';
import { doc, setDoc, deleteDoc, collection, getDocs, limit, query, where, or, onSnapshot, Unsubscribe } from 'firebase/firestore';

const LEGACY_SCAN_HISTORY_KEY = 'aurabio_scan_history_v1';
const USER_SCANS_PREFIX = 'aurabio_user_scans_';
const DELETED_SCANS_PREFIX = 'aurabio_deleted_scans_';
const SCANS_CLEARED_AT_KEY = 'aurabio_scans_cleared_at_v1';
const LAST_PRE_SCAN_KEY = 'aurabio_last_pre_scan';
const MAX_SCANS_LIMIT = 40;
const CLOUD_SYNC_LIMIT = 100;

function isMemberUid(uid?: string): uid is string {
  return Boolean(uid && uid !== 'guest');
}

function userScansKey(uid: string): string {
  return `${USER_SCANS_PREFIX}${uid}`;
}

/**
 * Strips huge snapshot base64 payloads if needed to keep localStorage footprint lightweight (< 200KB)
 */
function sanitizeScanForLocalStorage(scan: ScanResult, includeSnapshot: boolean = true): ScanResult {
  if (!scan) return scan;
  
  // If snapshot is a large base64 data URL, trim or remove for compact local storage if needed
  const hasLargeSnapshot = (scan.snapshotUrl && scan.snapshotUrl.length > 50000) || 
                           (scan.photoSnapshotUrl && scan.photoSnapshotUrl.length > 50000);
  
  if (!includeSnapshot || hasLargeSnapshot) {
    // If we need to keep snapshot, downsample/truncate or omit large base64 from localStorage
    const sanitized: ScanResult = { ...scan };
    if (!includeSnapshot) {
      delete sanitized.snapshotUrl;
      delete sanitized.photoSnapshotUrl;
    }
    return sanitized;
  }
  return scan;
}

/**
 * Safely writes JSON array to LocalStorage with progressive fallbacks on quota exceeded
 */
function safeSetItemWithPruning(key: string, scans: ScanResult[]): void {
  // Attempt 1: Full list
  try {
    localStorage.setItem(key, JSON.stringify(scans));
    return;
  } catch (err1) {
    console.warn(`[Storage] Quota exceeded on ${key}, attempting with 20 items...`, err1);
  }

  // Attempt 2: 20 items
  try {
    const pruned20 = scans.slice(0, 20);
    localStorage.setItem(key, JSON.stringify(pruned20));
    return;
  } catch (err2) {
    console.warn(`[Storage] Quota still exceeded, removing snapshots from records...`, err2);
  }

  // Attempt 3: Strip snapshot URLs from all items (which take 95% of space)
  try {
    const noSnapshots = scans.slice(0, 25).map(s => sanitizeScanForLocalStorage(s, false));
    localStorage.setItem(key, JSON.stringify(noSnapshots));
    return;
  } catch (err3) {
    console.warn(`[Storage] Quota still exceeded, reducing to 10 lightweight items...`, err3);
  }

  // Attempt 4: 10 lightweight items
  try {
    const ultraLight = scans.slice(0, 10).map(s => sanitizeScanForLocalStorage(s, false));
    localStorage.setItem(key, JSON.stringify(ultraLight));
    return;
  } catch (err4) {
    console.error(`[Storage] Critical LocalStorage quota exceeded. Clearing old key:`, err4);
    try {
      localStorage.removeItem(key);
      const single = scans.slice(0, 3).map(s => sanitizeScanForLocalStorage(s, false));
      localStorage.setItem(key, JSON.stringify(single));
    } catch {
      // Ignore if browser storage is completely blocked
    }
  }
}

function getScansClearedAt(): number {
  try {
    const raw = localStorage.getItem(SCANS_CLEARED_AT_KEY);
    const val = raw ? Number(raw) : 0;
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

/**
 * Get list of deleted scan IDs to prevent re-sync from cloud
 */
function getDeletedScanIds(userUid?: string): Set<string> {
  const ids = new Set<string>();
  try {
    const globalRaw = localStorage.getItem(`${DELETED_SCANS_PREFIX}global`);
    if (globalRaw) {
      const parsed = JSON.parse(globalRaw);
      if (Array.isArray(parsed)) parsed.forEach((id) => ids.add(id));
    }
    if (isMemberUid(userUid)) {
      const userRaw = localStorage.getItem(`${DELETED_SCANS_PREFIX}${userUid}`);
      if (userRaw) {
        const parsed = JSON.parse(userRaw);
        if (Array.isArray(parsed)) parsed.forEach((id) => ids.add(id));
      }
    }
  } catch {
    // Ignore
  }
  return ids;
}

function markScanAsDeleted(id: string, userUid?: string): void {
  if (!id) return;
  try {
    const keys = [`${DELETED_SCANS_PREFIX}global`];
    if (isMemberUid(userUid)) {
      keys.push(`${DELETED_SCANS_PREFIX}${userUid}`);
    }
    keys.forEach((key) => {
      const raw = localStorage.getItem(key);
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(id)) {
        list.push(id);
        localStorage.setItem(key, JSON.stringify(list.slice(-500)));
      }
    });
  } catch {
    // Ignore
  }
}

function removeScanIdsFromAllLocalCaches(idsSet: Set<string>): void {
  if (typeof localStorage === 'undefined' || idsSet.size === 0) return;
  try {
    const keysToUpdate: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith(USER_SCANS_PREFIX) || k === LEGACY_SCAN_HISTORY_KEY)) {
        keysToUpdate.push(k);
      }
    }
    keysToUpdate.forEach((key) => {
      const existing = readScanList(key);
      const filtered = existing.filter((s) => s?.id && !idsSet.has(s.id));
      if (filtered.length !== existing.length) {
        if (filtered.length === 0 && key === LEGACY_SCAN_HISTORY_KEY) {
          localStorage.removeItem(key);
        } else {
          safeSetItemWithPruning(key, filtered);
        }
      }
    });

    [LAST_PRE_SCAN_KEY, 'aurabio_last_pre_scan_v2'].forEach((preKey) => {
      try {
        const raw = localStorage.getItem(preKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.id && idsSet.has(parsed.id)) {
            localStorage.removeItem(preKey);
          }
        }
      } catch {
        // ignore
      }
    });

    try {
      const viewedRaw = sessionStorage.getItem('aurabio_last_viewed_report_v1');
      if (viewedRaw) {
        const parsed = JSON.parse(viewedRaw);
        if (parsed?.id && idsSet.has(parsed.id)) {
          sessionStorage.removeItem('aurabio_last_viewed_report_v1');
        }
      }
    } catch {
      // ignore
    }
  } catch {
    // ignore
  }
}

function readScanList(key: string): ScanResult[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScanResult[]) : [];
  } catch {
    return [];
  }
}

/**
 * Moves legacy shared-cache scans that belong to this member into the member's own store.
 * Other members' legacy entries stay in place until those members sign in.
 */
function takeLegacyScansFor(userUid: string, userEmail?: string): ScanResult[] {
  const legacy = readScanList(LEGACY_SCAN_HISTORY_KEY);
  if (legacy.length === 0) return [];
  const email = userEmail?.trim().toLowerCase();
  const owned: ScanResult[] = [];
  const rest: ScanResult[] = [];
  legacy.forEach((s) => {
    const isMine = Boolean(s && (s.userUid === userUid || s.userId === userUid || (email && s.userEmail?.toLowerCase() === email)));
    (isMine ? owned : rest).push(s);
  });
  if (owned.length === 0) return [];
  if (rest.length > 0) {
    localStorage.setItem(LEGACY_SCAN_HISTORY_KEY, JSON.stringify(rest));
  } else {
    localStorage.removeItem(LEGACY_SCAN_HISTORY_KEY);
  }
  return owned.map((s) => ({ ...s, userUid, userId: userUid, userEmail: s.userEmail || userEmail }));
}

/**
 * Merges scan lists; later lists win on duplicate IDs. Deleted IDs and pre-clear scans are dropped.
 */
function mergeScanLists(lists: ScanResult[][], deletedIds: Set<string>): ScanResult[] {
  const clearedAt = getScansClearedAt();
  const map = new Map<string, ScanResult>();
  lists.forEach((list) => list.forEach((s) => {
    if (!s?.id || deletedIds.has(s.id)) return;
    if (clearedAt > 0 && s.timestamp) {
      const ts = new Date(s.timestamp).getTime();
      if (Number.isFinite(ts) && ts <= clearedAt) return;
    }
    map.set(s.id, s);
  }));
  return Array.from(map.values())
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, MAX_SCANS_LIMIT);
}

/**
 * Save scan result to the member's local store and Firestore. Guest scans are not persisted.
 */
export function saveScanResult(result: ScanResult, userInfo?: { uid?: string; email?: string; fullName?: string }): void {
  try {
    const targetUid = userInfo?.uid || result.userUid || result.userId;
    if (!isMemberUid(targetUid)) return;

    const enrichedResult: ScanResult = {
      ...result,
      userUid: targetUid,
      userId: targetUid,
      userEmail: userInfo?.email || result.userEmail || '',
      userName: userInfo?.fullName || result.userName || 'Misafir Danışan',
    };

    const existing = getUserScanHistory(targetUid);
    const updated = [enrichedResult, ...existing.filter((s) => s.id !== result.id)].slice(0, MAX_SCANS_LIMIT);
    safeSetItemWithPruning(userScansKey(targetUid), updated);
    window.dispatchEvent(new CustomEvent('aurabio_scans_updated'));

    try {
      const docRef = doc(db, 'scan_records', result.id);
      const payload = {
        ...enrichedResult,
        syncedAt: new Date().toISOString()
      };
      setDoc(docRef, payload, { merge: true }).catch((err) => {
        console.debug('Firestore scan save notice (saved to local cache):', err?.message);
      });
    } catch (fsErr) {
      console.debug('Firestore scan write notice:', fsErr);
    }
  } catch (err) {
    console.error('Failed to save scan history to LocalStorage/Firestore:', err);
  }
}

/**
 * Get scan history belonging EXCLUSIVELY to a specific member. Returns [] without a member id.
 */
export function getUserScanHistory(userUid?: string): ScanResult[] {
  if (!isMemberUid(userUid)) return [];
  try {
    const owned = readScanList(userScansKey(userUid)).filter((s) => s?.userUid === userUid);
    return mergeScanLists([owned], getDeletedScanIds(userUid));
  } catch (err) {
    console.error('Failed to get user scan history:', err);
    return [];
  }
}

/**
 * Reads the active member session (if any) from localStorage without introducing a circular import.
 */
function getActiveSessionMember(): { uid?: string; email?: string } | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem('aurabio_active_session_v1');
    if (!raw) return null;
    return JSON.parse(raw) as { uid?: string; email?: string };
  } catch {
    return null;
  }
}

/**
 * Get scan history for the given user (or currently active member session).
 */
export function getScanHistory(userUid?: string): ScanResult[] {
  const uid = userUid || getActiveSessionMember()?.uid;
  return getUserScanHistory(uid);
}

/**
 * Fetch and synchronize scans for a SPECIFIC user from Firestore cloud database.
 * The owner filter runs in the query itself so the result limit applies only to this member's records.
 */
export async function syncUserScansFromFirestore(userUid: string, userEmail?: string): Promise<ScanResult[]> {
  if (!isMemberUid(userUid)) return [];

  const email = userEmail?.trim().toLowerCase() || undefined;
  const deletedIds = getDeletedScanIds(userUid);
  const cloud: ScanResult[] = [];
  try {
    const ownerClauses = [where('userUid', '==', userUid), where('userId', '==', userUid)];
    if (email) ownerClauses.push(where('userEmail', '==', email));
    const snap = await getDocs(query(collection(db, 'scan_records'), or(...ownerClauses), limit(CLOUD_SYNC_LIMIT)));
    snap.forEach((docSnap) => {
      const data = docSnap.data() as ScanResult;
      if (data?.id && data.timestamp) {
        cloud.push({ ...data, userUid, userId: userUid, userEmail: email || data.userEmail });
      }
    });
  } catch (err) {
    console.debug('Firestore user scan fetch notice:', err);
  }

  const merged = mergeScanLists(
    [cloud, takeLegacyScansFor(userUid, email), getUserScanHistory(userUid)],
    deletedIds
  );
  safeSetItemWithPruning(userScansKey(userUid), merged);
  window.dispatchEvent(new CustomEvent('aurabio_scans_updated'));
  return merged;
}

/**
 * Synchronize scans from Firestore for the given or currently active member.
 */
export async function syncScansFromFirestore(userUid?: string, userEmail?: string): Promise<ScanResult[]> {
  const session = getActiveSessionMember();
  const uid = userUid || session?.uid;
  if (!isMemberUid(uid)) return [];
  return syncUserScansFromFirestore(uid, userEmail || session?.email);
}

/**
 * Subscribe in real-time to a member's cloud scans so admin deletions propagate immediately
 */
export function subscribeToUserScans(
  userUid: string,
  userEmail: string | undefined,
  onUpdate: (scans: ScanResult[]) => void
): Unsubscribe {
  if (!isMemberUid(userUid)) return () => {};
  const email = userEmail?.trim().toLowerCase() || undefined;
  try {
    const ownerClauses = [where('userUid', '==', userUid), where('userId', '==', userUid)];
    if (email) ownerClauses.push(where('userEmail', '==', email));
    const q = query(collection(db, 'scan_records'), or(...ownerClauses), limit(CLOUD_SYNC_LIMIT));
    return onSnapshot(q, (snap) => {
      const deletedIds = getDeletedScanIds(userUid);
      const clearedAt = getScansClearedAt();
      const cloud: ScanResult[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as ScanResult;
        const scanId = docSnap.id || data?.id;
        if (!scanId || !data?.timestamp || deletedIds.has(scanId)) return;
        if (clearedAt > 0) {
          const ts = new Date(data.timestamp).getTime();
          if (Number.isFinite(ts) && ts <= clearedAt) return;
        }
        cloud.push({ ...data, id: scanId, userUid, userId: userUid, userEmail: email || data.userEmail });
      });
      cloud.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      // When server confirms current cloud state, replace local user cache authoritatively
      if (!snap.metadata.fromCache) {
        safeSetItemWithPruning(userScansKey(userUid), cloud.slice(0, MAX_SCANS_LIMIT));
        onUpdate(cloud.slice(0, MAX_SCANS_LIMIT));
      } else {
        const merged = mergeScanLists([cloud, getUserScanHistory(userUid)], deletedIds);
        onUpdate(merged);
      }
    }, (err) => {
      console.debug('User scans live sync notice:', err?.message);
    });
  } catch (err) {
    console.debug('Subscribe user scans notice:', err);
    return () => {};
  }
}

/**
 * Delete a scan result from both LocalStorage and Firestore
 */
export async function deleteScanResult(id: string, userUid?: string): Promise<void> {
  try {
    markScanAsDeleted(id, userUid);
    removeScanIdsFromAllLocalCaches(new Set([id]));

    window.dispatchEvent(new CustomEvent('aurabio_scans_updated', { detail: { deletedIds: [id] } }));

    try {
      const docRef = doc(db, 'scan_records', id);
      await deleteDoc(docRef);
    } catch (fsErr: any) {
      console.debug('Firestore delete scan notice:', fsErr?.message);
    }
  } catch (err) {
    console.error('Failed to delete scan item:', err);
  }
}

/**
 * Clear all scan history for a member
 */
export function clearScanHistory(userUid?: string): void {
  const uid = isMemberUid(userUid) ? userUid : getActiveSessionMember()?.uid;
  if (!isMemberUid(uid)) return;
  try {
    const existing = getUserScanHistory(uid);
    const idsSet = new Set<string>();
    existing.forEach((s) => {
      if (s?.id) {
        idsSet.add(s.id);
        markScanAsDeleted(s.id, uid);
        deleteDoc(doc(db, 'scan_records', s.id)).catch(() => {});
      }
    });
    removeScanIdsFromAllLocalCaches(idsSet);
    localStorage.removeItem(userScansKey(uid));
    window.dispatchEvent(new CustomEvent('aurabio_scans_updated', { detail: { clearedAll: true, userUid: uid } }));
  } catch (err) {
    console.error('Failed to clear scan history:', err);
  }
}

/**
 * Removes this device's cached scans for a member and the pending pre-scan.
 * Cloud copies are restored by syncUserScansFromFirestore on the next sign-in.
 */
export function clearLocalScanCache(userUid?: string): void {
  if (isMemberUid(userUid)) localStorage.removeItem(userScansKey(userUid));
  localStorage.removeItem(LAST_PRE_SCAN_KEY);
  window.dispatchEvent(new CustomEvent('aurabio_scans_updated'));
}

export function getStorageUsageInfo(userUid?: string): { count: number; maxLimit: number; estimatedKb: number } {
  try {
    const scans = getUserScanHistory(userUid);
    const data = JSON.stringify(scans);
    return {
      count: scans.length,
      maxLimit: MAX_SCANS_LIMIT,
      estimatedKb: Math.round((data.length * 2) / 1024),
    };
  } catch {
    return { count: 0, maxLimit: MAX_SCANS_LIMIT, estimatedKb: 0 };
  }
}

export function saveLastPreScan(scan: ScanResult | null): void {
  try {
    if (scan) {
      const sanitized = sanitizeScanForLocalStorage(scan, false);
      localStorage.setItem(LAST_PRE_SCAN_KEY, JSON.stringify(sanitized));
    } else {
      localStorage.removeItem(LAST_PRE_SCAN_KEY);
    }
  } catch {
    // Ignore quota errors
  }
}

export function getLastPreScan(): ScanResult | null {
  try {
    const raw = localStorage.getItem(LAST_PRE_SCAN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * ADMIN: Fetch the full scan history across all members/dealers from Firestore (`scan_records`).
 */
export async function getAllScanRecordsAdmin(): Promise<ScanResult[]> {
  const deletedIds = getDeletedScanIds('global');
  const clearedAt = getScansClearedAt();
  try {
    const scansCol = collection(db, 'scan_records');
    const snap = await getDocs(scansCol);
    const list: ScanResult[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as ScanResult;
      const scanId = docSnap.id || data?.id;
      if (!data || !scanId || deletedIds.has(scanId)) return;
      if (clearedAt > 0 && data.timestamp) {
        const ts = new Date(data.timestamp).getTime();
        if (Number.isFinite(ts) && ts <= clearedAt) return;
      }
      list.push({ ...data, id: scanId });
    });
    list.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
    return list;
  } catch (err) {
    console.debug('Fetch all scan records notice:', err);
    return [];
  }
}

/**
 * ADMIN: Real-time live subscription to the whole `scan_records` collection
 * (new scans appear and deleted scans disappear instantly in the admin history panel).
 */
export function subscribeToScanRecords(onList: (list: ScanResult[]) => void): Unsubscribe {
  try {
    const scansCol = collection(db, 'scan_records');
    const unsub = onSnapshot(scansCol, (snap) => {
      const list: ScanResult[] = [];
      const deletedIds = getDeletedScanIds('global');
      const clearedAt = getScansClearedAt();
      snap.forEach((docSnap) => {
        const data = docSnap.data() as ScanResult;
        const scanId = docSnap.id || data?.id;
        if (!data || !scanId || deletedIds.has(scanId)) return;
        if (clearedAt > 0 && data.timestamp) {
          const ts = new Date(data.timestamp).getTime();
          if (Number.isFinite(ts) && ts <= clearedAt) return;
        }
        list.push({ ...data, id: scanId });
      });
      list.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
      onList(list);
    });
    return unsub;
  } catch (err) {
    console.debug('Subscribe scan records notice:', err);
    return () => {};
  }
}

/**
 * ADMIN: Bulk-delete a set of scan records from Firestore + all local storages.
 */
export async function deleteScanRecordsByIds(ids: string[], userUid?: string): Promise<number> {
  if (!ids || ids.length === 0) return 0;
  const idsSet = new Set(ids);
  ids.forEach((id) => markScanAsDeleted(id, userUid));
  removeScanIdsFromAllLocalCaches(idsSet);
  window.dispatchEvent(new CustomEvent('aurabio_scans_updated', { detail: { deletedIds: ids } }));

  let deleted = 0;
  const BATCH = 40;
  for (let i = 0; i < ids.length; i += BATCH) {
    const chunk = ids.slice(i, i + BATCH);
    await Promise.all(
      chunk.map(async (id) => {
        try {
          await deleteDoc(doc(db, 'scan_records', id));
          deleted++;
        } catch (err) {
          console.debug('Bulk delete scan Firestore notice:', err);
        }
      })
    );
  }
  return deleted;
}

/**
 * ADMIN: Clear EVERY scan record in the system (whole `scan_records` Firestore collection + all user caches).
 */
export async function clearAllScanRecords(): Promise<number> {
  let deleted = 0;
  try {
    localStorage.setItem(SCANS_CLEARED_AT_KEY, String(Date.now()));
    const keysToRemove: string[] = [
      LEGACY_SCAN_HISTORY_KEY,
      LAST_PRE_SCAN_KEY,
      'aurabio_last_pre_scan_v2',
    ];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(USER_SCANS_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    sessionStorage.removeItem('aurabio_last_viewed_report_v1');
    sessionStorage.removeItem('aurabio_last_comparison_pair_v1');
  } catch {
    // ignore
  }

  try {
    const scansCol = collection(db, 'scan_records');
    const snap = await getDocs(scansCol);
    const ids = snap.docs.map(d => d.id);
    const BATCH = 50;
    for (let i = 0; i < ids.length; i += BATCH) {
      const chunk = ids.slice(i, i + BATCH);
      await Promise.all(chunk.map(async (id) => {
        try {
          await deleteDoc(doc(db, 'scan_records', id));
          markScanAsDeleted(id, 'global');
          deleted++;
        } catch (err) {
          console.debug('Delete scan record notice:', err);
        }
      }));
    }
  } catch (err) {
    console.debug('Clear all scan records Firestore notice:', err);
  }
  window.dispatchEvent(new CustomEvent('aurabio_scans_updated', { detail: { clearedAll: true } }));
  return deleted;
}
