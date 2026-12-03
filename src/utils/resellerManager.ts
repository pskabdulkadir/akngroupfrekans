import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  deleteDoc, 
  onSnapshot, 
  runTransaction,
  limit,
  orderBy,
  Unsubscribe 
} from 'firebase/firestore';
import { db, fetchFirestoreCollectionRest } from '../lib/firebase';
import { UserMember, MemberOrder } from './authManager';

export interface BankInfo {
  bankName: string;
  accountHolder: string;
  iban: string;
}

export interface DealerPackage {
  id: string;
  name: string;
  scanCredits: number;
  price: number;
  priceText: string;
  badge: string;
  popular?: boolean;
  targetAudience: string;
  unitCostText: string;
  currency?: 'USD';
  features: string[];
}

export const DEFAULT_DEALER_PACKAGES: DealerPackage[] = [
  {
    id: 'pkg-101',
    name: 'Mini Başlangıç & Deneme Paketi',
    scanCredits: 101,
    price: 101,
    priceText: '101 $',
    badge: 'MİNİ DENEME',
    targetAudience: 'Bireysel frekans analizi ve temel seans uygulamalarına giriş için tasarlanmış başlangıç kredi havuzu paketi.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '101 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Temel Aura & Frekans Analiz Modülleri'
    ]
  },
  {
    id: 'pkg-201',
    name: 'Bronz Başlangıç & Seans Paketi',
    scanCredits: 201,
    price: 201,
    priceText: '201 $',
    badge: 'BAŞLANGIÇ & BİREYSEL',
    targetAudience: 'Bireysel kullanım için 201 seanslık kredi havuzu ve danışan takip paneli.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '201 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Tam Yetkili Bayi & Danışan Takip Paneli'
    ]
  },
  {
    id: 'pkg-302',
    name: 'Gümüş Standart Terapist Paketi',
    scanCredits: 302,
    price: 302,
    priceText: '302 $',
    badge: 'STANDART TERAPİST',
    targetAudience: 'Aktif terapistler için 302 seans kredisi ve çoklu frekans rejimi.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '302 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Çoklu Frekans Rejimi & Çakra Raporlama'
    ]
  },
  {
    id: 'pkg-402',
    name: 'Gümüş Plus Terapist Paketi',
    scanCredits: 402,
    price: 402,
    priceText: '402 $',
    badge: 'TERAPİST & PRATİSYEN',
    targetAudience: 'Yoğun terapiye sahip terapist ve pratisyenler için 402 seanslık kredi paketi.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '402 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Detaylı Organ, Çakra & Letaif Analiz Raporları'
    ]
  },
  {
    id: 'pkg-503',
    name: 'Altın Danışman Paketi',
    scanCredits: 503,
    price: 503,
    priceText: '503 $',
    badge: 'DANIŞMAN & KOÇ',
    targetAudience: 'Profesyonel yaşam koçları ve bütünsel sağlık danışmanları için 503 seanslık paket.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '503 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Gelişmiş PDF Raporlama & Özel Protokoller'
    ]
  },
  {
    id: 'pkg-603',
    name: 'Altın Pro Danışman Paketi',
    scanCredits: 603,
    price: 603,
    priceText: '603 $',
    badge: 'EN POPÜLER & F/P',
    popular: true,
    targetAudience: 'En yüksek fiyat/performansa sahip profesyonel danışman paketi; 603 seans kredisi ve klinik analitik araçları içerir.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '603 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Klinik Analitik Araçları & VIP Destek'
    ]
  },
  {
    id: 'pkg-1005',
    name: 'Platin Klinik & Uzman Paketi',
    scanCredits: 1005,
    price: 1005,
    priceText: '1.005 $',
    badge: 'UZMAN KLİNİK',
    targetAudience: 'Uzman klinikler ve çoklu terapi merkezleri için 1.005 seans kredili kurumsal başlangıç programı.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '1.005 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Çoklu Terapi Merkezi & Alt Bayi Yönetimi'
    ]
  },
  {
    id: 'pkg-1206',
    name: 'Safir Kurumsal Merkez Paketi',
    scanCredits: 1206,
    price: 1206,
    priceText: '1.206 $',
    badge: 'SAFİR KURUMSAL',
    targetAudience: 'Kurumsal sağlıklı yaşam merkezleri için 1.206 seans kredisi.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '1.206 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Kurumsal Grup Aura Senkronizasyonu'
    ]
  },
  {
    id: 'pkg-1407',
    name: 'Zümrüt Master Klinik Paketi',
    scanCredits: 1407,
    price: 1407,
    priceText: '1.407 $',
    badge: 'ZÜMRÜT MASTER',
    targetAudience: 'Yüksek kapasiteli master klinikler için 1.407 seans kredisi ve gelişmiş spektral veri analizi.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '1.407 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Gelişmiş Spektral Veri Analizi & Arşiv'
    ]
  },
  {
    id: 'pkg-1608',
    name: 'Yakut Elit Sağlık Paketi',
    scanCredits: 1608,
    price: 1608,
    priceText: '1.608 $',
    badge: 'YAKUT ELİT',
    targetAudience: 'Elit sağlık ve bütünsel terapi merkezleri için 1.608 seanslık kredi paketi.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '1.608 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      '3D Biyo-Aura Simülatörü & Alt Terapist Yetkisi'
    ]
  },
  {
    id: 'pkg-1809',
    name: 'Titanyum Entegre Tıp Paketi',
    scanCredits: 1809,
    price: 1809,
    priceText: '1.809 $',
    badge: 'TİTANYUM ENTEGRE',
    targetAudience: 'Tamamlayıcı ve entegre tıp merkezleri için 1.809 seans kredisi ve API/Webhook entegrasyon desteği.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '1.809 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'API / Webhook Entegrasyon Desteği & 7/24 VIP Hat'
    ]
  },
  {
    id: 'pkg-2010',
    name: 'Elmas Bölge Distribütör Paketi',
    scanCredits: 2010,
    price: 2010,
    priceText: '2.010 $',
    badge: 'BÖLGE DİSTRİBÜTÖRÜ',
    targetAudience: 'İl ve bölge distribütörleri için 2.010 seans kredisi, alt bayi kredi transferi ve bölge temsil yetkisi.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '2.010 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Alt Bayi Kredi Transferi & Bölge Temsil Yetkisi'
    ]
  },
  {
    id: 'pkg-4021',
    name: 'Master Franchise & Çoklu Şube Paketi',
    scanCredits: 4021,
    price: 4021,
    priceText: '4.021 $',
    badge: 'ANA FRANCHISE',
    targetAudience: 'Birden fazla mağazaya sahip zincir merkezleri ve Master Franchise yatırımcıları için 4.021 seans kredisi.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '4.021 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Çoklu Şube, Master Franchise & Whitelabel Desteği'
    ]
  },
  {
    id: 'pkg-6031',
    name: 'Kurumsal Mega Ağ & Holding Paketi',
    scanCredits: 6031,
    price: 6031,
    priceText: '6.031 $',
    badge: 'ENTERPRISE MEGA AĞ',
    targetAudience: 'Ulusal ve uluslararası sağlık grupları, holdingler ve mega ağ birimleri için 6.031 seans kredili kurumsal paket.',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    features: [
      '6.031 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Merkezi Mega Ağ Yönetimi & Özel VIP Sunucu'
    ]
  }
];

export interface Reseller {
  uid: string;
  resellerName: string;
  businessName?: string;
  fullName?: string;
  email: string;
  phone: string;
  referralCode: string; // e.g. 'AURA-BAYI-5521'
  referredByCode?: string; // Sponsor's referral code
  sponsorResellerId?: string; // Sponsor's UID
  commissionRate: number;
  bankInfo: BankInfo;
  status: 'active' | 'pending' | 'suspended';
  totalEarnings: number;
  paidEarnings: number; // paid out by admin
  pendingEarnings: number; // waiting for payment
  totalSalesAmount: number; // total sales volume in USD
  totalReferredUsers: number;
  creditsBalance?: number; // Total remaining scan/session credits pool
  dealerPackageId?: string; // Current or last active dealer package
  createdAt: string;
  updatedAt: string;
  notes?: string;
  [key: string]: any;
}

export interface CreditTransaction {
  id: string;
  resellerId: string;
  resellerName?: string;
  type: 'initial' | 'purchase' | 'admin_add' | 'admin_deduct' | 'admin_set' | 'scan_usage' | 'bonus';
  amount: number; // e.g. +50, -1, or difference
  previousBalance: number;
  newBalance: number;
  description: string;
  createdAt: string;
  performedBy?: string; // e.g. 'Sistem Yöneticisi', 'Canlı Seans Taraması', 'Bayi Paket Satın Alımı'
  requestId?: string; // Unique idempotency key (scan / admin operation) to prevent double-spend
}

export const DEALER_REFERRAL_COMMISSION_RATE = 40;

export interface CommissionTransaction {
  transactionId: string;
  resellerId: string;
  sponsorUid?: string;
  resellerName?: string;
  referralCode?: string;
  userId: string; // Masked user ID for privacy (e.g. USR-82F19B)
  buyerUid?: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPackageId?: string;
  orderId: string;
  packageName: string;
  amount: number; // Order total in USD
  commissionRate: number;
  rate?: number;
  commissionAmount: number; // Earned in USD
  commissionType?: 'dealer_referral' | 'dealer_order' | 'manual_adjustment';
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  createdAt: string;
  paidAt?: string;
  notes?: string;
  [key: string]: any;
}

export interface ResellerPublicInfo {
  uid: string;
  resellerName: string;
  referralCode: string;
  phone?: string;
}

const STORAGE_RESELLERS_KEY = 'aurabio_resellers_directory_v1';
const STORAGE_DELETED_RESELLERS_KEY = 'aurabio_deleted_resellers_v1';
const STORAGE_COMMISSIONS_KEY = 'aurabio_commissions_directory_v1';
const STORAGE_DELETED_COMMISSIONS_KEY = 'aurabio_deleted_commissions_v1';
const STORAGE_CREDIT_LOGS_KEY = 'aurabio_credit_logs_directory_v1';
const STORAGE_ACTIVE_RESELLER_SESSION_KEY = 'aurabio_active_reseller_session_v1';
const STORAGE_CACHED_REFERRAL_CODE_KEY = 'aurabio_stored_referral_code_v1';
const STORAGE_DEALER_PACKAGES_KEY = 'aurabio_dealer_packages_v5';

export function getDeletedResellerIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_DELETED_RESELLERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((id: any) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

export function markResellerAsDeleted(resellerId: string): void {
  if (typeof window === 'undefined' || !resellerId) return;
  try {
    const set = getDeletedResellerIds();
    set.add(resellerId);
    localStorage.setItem(STORAGE_DELETED_RESELLERS_KEY, JSON.stringify(Array.from(set).slice(-500)));
  } catch {}
}

export function unmarkResellerAsDeleted(resellerId: string): void {
  if (typeof window === 'undefined' || !resellerId) return;
  try {
    const set = getDeletedResellerIds();
    if (set.delete(resellerId)) {
      localStorage.setItem(STORAGE_DELETED_RESELLERS_KEY, JSON.stringify(Array.from(set)));
    }
  } catch {}
}

function getDeletedCommissionIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_DELETED_COMMISSIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((id: any) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

function markCommissionAsDeleted(txId: string): void {
  if (typeof window === 'undefined' || !txId) return;
  try {
    const set = getDeletedCommissionIds();
    set.add(txId);
    localStorage.setItem(STORAGE_DELETED_COMMISSIONS_KEY, JSON.stringify(Array.from(set).slice(-500)));
  } catch {}
}

function sanitizeDealerPackage(pkg: any): DealerPackage {
  const { directSponsorBonus: _ds, monolineBonus: _mb, ...rest } = pkg || {};
  const cleanFeatures = Array.isArray(rest.features)
    ? rest.features.filter((f: string) => {
        const lower = (f || '').toLowerCase();
        return !lower.includes('direkt sponsor') && !lower.includes('monoline') && !lower.includes('7 derinlik');
      })
    : [];
  return {
    ...rest,
    features: cleanFeatures,
  } as DealerPackage;
}

/**
 * Get all stored local credit transaction logs
 */
export function getLocalCreditLogs(): CreditTransaction[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_CREDIT_LOGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.debug('Error reading local credit logs:', e);
  }
  return [];
}

export function saveLocalCreditLogs(logs: CreditTransaction[], silent = false): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_CREDIT_LOGS_KEY, JSON.stringify(logs.slice(0, 500)));
    if (!silent) {
      window.dispatchEvent(new CustomEvent('aurabio_credit_logs_updated'));
    }
  } catch (e) {
    console.warn('Error saving local credit logs:', e);
  }
}

/**
 * Record a credit log entry to LocalStorage & Firestore
 */
export async function recordCreditTransaction(
  data: Omit<CreditTransaction, 'id' | 'createdAt'>
): Promise<CreditTransaction> {
  const id = `CR-LOG-${Math.floor(100000 + Math.random() * 900000)}`;
  const log: CreditTransaction = {
    ...data,
    id,
    createdAt: new Date().toISOString()
  };

  const current = getLocalCreditLogs();
  const updated = [log, ...current.filter(item => item.id !== id)].slice(0, 500);
  saveLocalCreditLogs(updated);

  try {
    const docRef = doc(db, 'credit_logs', id);
    await setDoc(docRef, log);
  } catch (err) {
    console.debug('Firestore credit log save notice:', err);
  }

  return log;
}

/**
 * Get all credit transaction history for a specific reseller/dealer
 */
export async function getCreditLogsForReseller(resellerId: string): Promise<CreditTransaction[]> {
  const local = getLocalCreditLogs().filter(l => l.resellerId === resellerId);
  try {
    const colRef = collection(db, 'credit_logs');
    const q = query(colRef, where('resellerId', '==', resellerId));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const map = new Map<string, CreditTransaction>();
      snap.forEach(d => {
        const item = d.data() as CreditTransaction;
        if (item.id) map.set(item.id, item);
      });
      local.forEach(l => map.set(l.id, l));
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
  } catch (err) {
    console.debug('Firestore get credit logs notice:', err);
  }
  return local.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

/**
 * Admin: Get all credit logs system-wide
 */
export async function getAllCreditLogsAdmin(): Promise<CreditTransaction[]> {
  const local = getLocalCreditLogs();
  try {
    const colRef = collection(db, 'credit_logs');
    const snap = await getDocs(colRef);
    const cloudList: CreditTransaction[] = [];
    snap.forEach(d => {
      const item = d.data() as CreditTransaction;
      if (item && (item.id || d.id)) cloudList.push({ ...item, id: item.id || d.id });
    });
    cloudList.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    if (!snap.metadata.fromCache) {
      saveLocalCreditLogs(cloudList, true);
      return cloudList;
    }

    if (cloudList.length > 0) {
      const map = new Map<string, CreditTransaction>();
      local.forEach(l => map.set(l.id, l));
      cloudList.forEach(l => map.set(l.id, l));
      const list = Array.from(map.values()).sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
      saveLocalCreditLogs(list, true);
      return list;
    }
  } catch (err) {
    console.debug('Firestore get all credit logs notice:', err);
  }
  return local.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

/**
 * Admin: Direct adjustment of dealer credits (Add or Deduct) with audit logging
 */
export async function adminAdjustDealerCredits(
  resellerId: string,
  delta: number,
  reason: string = 'Yönetici Kredi Güncellemesi',
  performedBy: string = 'Sistem Yöneticisi'
): Promise<{ success: boolean; newBalance: number; message: string }> {
  try {
    const all = await getAllResellers();
    const reseller = all.find(r => r.uid === resellerId);
    if (!reseller) {
      return { success: false, newBalance: 0, message: 'Bayi bulunamadı.' };
    }

    // Atomic Firestore transaction: authoritative balance + audit log written all-or-nothing.
    let prev: number;
    let next: number;
    const resellerDocRef = doc(db, 'resellers', reseller.uid);
    try {
      const outcome = await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(resellerDocRef);
        const existing = snap.exists() ? (snap.data() as Reseller) : reseller;
        const cur = existing && Number.isFinite(existing.creditsBalance) ? existing.creditsBalance! : 0;
        const newVal = Math.max(0, cur + delta);
        const nowIso = new Date().toISOString();

        if (snap.exists()) {
          await transaction.update(resellerDocRef, { creditsBalance: newVal, updatedAt: nowIso });
        } else {
          await transaction.set(resellerDocRef, { ...reseller, creditsBalance: newVal, updatedAt: nowIso }, { merge: true });
        }

        const logId = `CR-LOG-${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
        await transaction.set(doc(db, 'credit_logs', logId), {
          id: logId,
          resellerId: reseller.uid,
          resellerName: reseller.resellerName,
          type: delta >= 0 ? 'admin_add' : 'admin_deduct',
          amount: delta,
          previousBalance: cur,
          newBalance: newVal,
          description: reason || (delta >= 0 ? `+${delta} Seans Kredisi Eklendi` : `${delta} Seans Kredisi Düşüldü`),
          performedBy,
          createdAt: nowIso
        });

        return { prev: cur, next: newVal };
      });

      prev = outcome.prev;
      next = outcome.next;
      // Mirror log locally for offline continuity (deduplicated by id in admin merge)
      appendLocalCreditLog({
        id: `CR-LOG-${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`,
        resellerId: reseller.uid,
        resellerName: reseller.resellerName,
        type: delta >= 0 ? 'admin_add' : 'admin_deduct',
        amount: delta,
        previousBalance: prev,
        newBalance: next,
        description: reason || (delta >= 0 ? `+${delta} Seans Kredisi Eklendi` : `${delta} Seans Kredisi Düşüldü`),
        performedBy,
        createdAt: new Date().toISOString()
      });
    } catch (txErr) {
      console.warn('Firestore admin credit transaction unavailable, using local fallback:', txErr);
      prev = reseller.creditsBalance !== undefined ? reseller.creditsBalance : 0;
      next = Math.max(0, prev + delta);
      await recordCreditTransaction({
        resellerId: reseller.uid,
        resellerName: reseller.resellerName,
        type: delta >= 0 ? 'admin_add' : 'admin_deduct',
        amount: delta,
        previousBalance: prev,
        newBalance: next,
        description: reason || (delta >= 0 ? `+${delta} Seans Kredisi Eklendi` : `${delta} Seans Kredisi Düşüldü`),
        performedBy
      });
    }

    // Local synchronization (directory, session, linked member user)
    const updatedReseller: Reseller = { ...reseller, creditsBalance: next, updatedAt: new Date().toISOString() };
    await adminSaveReseller(updatedReseller);

    const active = getActiveResellerSession();
    if (active && active.uid === resellerId) {
      setActiveResellerSession(updatedReseller);
    }

    await syncMemberUserCredits(reseller.uid, next, all);

    return {
      success: true,
      newBalance: next,
      message: `Bayi kredisi başarıyla güncellendi. Yeni Bakiye: ${next} Seans`
    };
  } catch (err: any) {
    console.error('Admin adjust dealer credits error:', err);
    return { success: false, newBalance: 0, message: err?.message || 'Kredi güncellenemedi.' };
  }
}

/**
 * Admin: Direct set of exact dealer credits balance with audit logging
 */
export async function adminSetDealerCredits(
  resellerId: string,
  exactAmount: number,
  reason: string = 'Yönetici Doğrudan Kredi Belirleme',
  performedBy: string = 'Sistem Yöneticisi'
): Promise<{ success: boolean; newBalance: number; message: string }> {
  try {
    const all = await getAllResellers();
    const reseller = all.find(r => r.uid === resellerId);
    if (!reseller) {
      return { success: false, newBalance: 0, message: 'Bayi bulunamadı.' };
    }

    // Atomic Firestore transaction: authoritative balance + audit log written all-or-nothing.
    let prev: number;
    let next: number;
    const resellerDocRef = doc(db, 'resellers', reseller.uid);
    try {
      const outcome = await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(resellerDocRef);
        const existing = snap.exists() ? (snap.data() as Reseller) : reseller;
        const cur = existing && Number.isFinite(existing.creditsBalance) ? existing.creditsBalance! : 0;
        const newVal = Math.max(0, exactAmount);
        const diff = newVal - cur;
        const nowIso = new Date().toISOString();

        if (snap.exists()) {
          await transaction.update(resellerDocRef, { creditsBalance: newVal, updatedAt: nowIso });
        } else {
          await transaction.set(resellerDocRef, { ...reseller, creditsBalance: newVal, updatedAt: nowIso }, { merge: true });
        }

        const logId = `CR-LOG-${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
        await transaction.set(doc(db, 'credit_logs', logId), {
          id: logId,
          resellerId: reseller.uid,
          resellerName: reseller.resellerName,
          type: 'admin_set',
          amount: diff,
          previousBalance: cur,
          newBalance: newVal,
          description: `${reason} (Doğrudan ${newVal} Krediye Ayarlandı)`,
          performedBy,
          createdAt: nowIso
        });

        return { prev: cur, next: newVal };
      });

      prev = outcome.prev;
      next = outcome.next;
      // Mirror log locally for offline continuity (deduplicated by id in admin merge)
      appendLocalCreditLog({
        id: `CR-LOG-${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`,
        resellerId: reseller.uid,
        resellerName: reseller.resellerName,
        type: 'admin_set',
        amount: next - prev,
        previousBalance: prev,
        newBalance: next,
        description: `${reason} (Doğrudan ${next} Krediye Ayarlandı)`,
        performedBy,
        createdAt: new Date().toISOString()
      });
    } catch (txErr) {
      console.warn('Firestore admin set transaction unavailable, using local fallback:', txErr);
      prev = reseller.creditsBalance !== undefined ? reseller.creditsBalance : 0;
      next = Math.max(0, exactAmount);
      const fallbackDiff = next - prev;
      await recordCreditTransaction({
        resellerId: reseller.uid,
        resellerName: reseller.resellerName,
        type: 'admin_set',
        amount: fallbackDiff,
        previousBalance: prev,
        newBalance: next,
        description: `${reason} (Doğrudan ${next} Krediye Ayarlandı)`,
        performedBy
      });
    }

    // Local synchronization (directory, session, linked member user)
    const updatedReseller: Reseller = { ...reseller, creditsBalance: next, updatedAt: new Date().toISOString() };
    await adminSaveReseller(updatedReseller);

    const active = getActiveResellerSession();
    if (active && active.uid === resellerId) {
      setActiveResellerSession(updatedReseller);
    }

    await syncMemberUserCredits(reseller.uid, next, all);

    return {
      success: true,
      newBalance: next,
      message: `Bayi kredisi ${next} olarak başarıyla ayarlandı.`
    };
  } catch (err: any) {
    console.error('Admin set dealer credits error:', err);
    return { success: false, newBalance: 0, message: err?.message || 'Kredi ayarlanamadı.' };
  }
}

/**
 * Get dynamic dealer packages
 */
export function getDealerPackages(): DealerPackage[] {
  if (typeof window === 'undefined') return DEFAULT_DEALER_PACKAGES;
  try {
    const raw = localStorage.getItem(STORAGE_DEALER_PACKAGES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(sanitizeDealerPackage);
      }
    }
  } catch (e) {
    console.debug('Error reading local dealer packages:', e);
  }
  return DEFAULT_DEALER_PACKAGES;
}

export function saveDealerPackages(pkgs: DealerPackage[], silent = false): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_DEALER_PACKAGES_KEY, JSON.stringify(pkgs));
    if (!silent) {
      window.dispatchEvent(new CustomEvent('aurabio_dealer_packages_updated'));
    }
  } catch (e) {
    console.warn('Error saving local dealer packages:', e);
  }
}

/**
 * Admin: Save / Create or Update Dealer Package
 */
export async function adminSaveDealerPackage(pkg: DealerPackage): Promise<boolean> {
  try {
    const current = getDealerPackages();
    const idx = current.findIndex(p => p.id === pkg.id);
    let updated: DealerPackage[];

    if (idx >= 0) {
      updated = [...current];
      updated[idx] = { ...pkg };
    } else {
      updated = [...current, { ...pkg }];
    }

    saveDealerPackages(updated);

    // Save to Firestore
    try {
      const docRef = doc(db, 'system_config', 'dealer_packages');
      await setDoc(docRef, { packages: updated, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (fsErr) {
      console.warn('Admin save dealer package Firestore notice:', fsErr);
    }

    return true;
  } catch (err) {
    console.error('Admin save dealer package error:', err);
    return false;
  }
}

/**
 * Admin: Delete Dealer Package
 */
export async function adminDeleteDealerPackage(pkgId: string): Promise<boolean> {
  try {
    const current = getDealerPackages();
    const updated = current.filter(p => p.id !== pkgId);
    saveDealerPackages(updated);

    try {
      const docRef = doc(db, 'system_config', 'dealer_packages');
      await setDoc(docRef, { packages: updated, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (fsErr) {
      console.warn('Admin delete dealer package Firestore notice:', fsErr);
    }

    return true;
  } catch (err) {
    console.error('Admin delete dealer package error:', err);
    return false;
  }
}

/**
 * Admin: Reset Dealer Packages to defaults
 */
export async function adminResetDealerPackages(): Promise<boolean> {
  try {
    saveDealerPackages(DEFAULT_DEALER_PACKAGES);

    try {
      const docRef = doc(db, 'system_config', 'dealer_packages');
      await setDoc(docRef, { packages: DEFAULT_DEALER_PACKAGES, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (fsErr) {
      console.warn('Admin reset dealer packages Firestore notice:', fsErr);
    }

    return true;
  } catch (err) {
    console.error('Admin reset dealer packages error:', err);
    return false;
  }
}

/**
 * Subscribe to Dealer Packages changes in real-time
 */
export function subscribeToDealerPackages(onUpdate: (pkgs: DealerPackage[]) => void): Unsubscribe {
  onUpdate(getDealerPackages());

  const handleLocal = () => onUpdate(getDealerPackages());
  window.addEventListener('storage', handleLocal);
  window.addEventListener('aurabio_dealer_packages_updated', handleLocal);

  try {
    const docRef = doc(db, 'system_config', 'dealer_packages');
    const unsub = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data && Array.isArray(data.packages)) {
          if (data.packages.length === 0) {
            saveDealerPackages([], true);
            onUpdate([]);
            return;
          }
          const isUsdFormat = data.packages.some((p: any) => p.currency === 'USD' || p.id === 'pkg-101' || (typeof p.priceText === 'string' && p.priceText.includes('$')));
          if (isUsdFormat) {
            const sanitized = data.packages.map(sanitizeDealerPackage);
            saveDealerPackages(sanitized, true);
            onUpdate(sanitized);
          } else {
            saveDealerPackages(DEFAULT_DEALER_PACKAGES, true);
            onUpdate(DEFAULT_DEALER_PACKAGES);
          }
        }
      }
    });

    return () => {
      window.removeEventListener('storage', handleLocal);
      window.removeEventListener('aurabio_dealer_packages_updated', handleLocal);
      unsub();
    };
  } catch {
    return () => {
      window.removeEventListener('storage', handleLocal);
      window.removeEventListener('aurabio_dealer_packages_updated', handleLocal);
    };
  }
}

/**
 * Purchase / Apply Dealer Package and top-up credits to Reseller / Dealer account
 */
export async function purchaseDealerPackage(
  resellerOrUserId: string,
  packageId: string
): Promise<{ success: boolean; message: string; creditsAdded: number; newTotalCredits: number }> {
  try {
    const packages = getDealerPackages();
    const pkg = packages.find(p => p.id === packageId) || DEFAULT_DEALER_PACKAGES.find(p => p.id === packageId);
    if (!pkg) {
      return { success: false, message: 'Bayilik paketi bulunamadı.', creditsAdded: 0, newTotalCredits: 0 };
    }

    // 1. Update Reseller if exists (APTOMIC: balance + purchase audit log in one transaction,
    //    so a concurrent scan deduction can never be overwritten/lost)
    let newResellerCredits = 0;
    let resellerPrevCredits = 0;
    let targetUid = '';
    let targetName = '';
    const allResellers = await getAllResellers();
    const cleanLookup = (resellerOrUserId || '').toLowerCase();
    const rIdx = allResellers.findIndex(r => r.uid === resellerOrUserId || (r.email && r.email.toLowerCase() === cleanLookup));
    if (rIdx >= 0) {
      const reseller = allResellers[rIdx];
      targetUid = reseller.uid;
      targetName = reseller.resellerName || 'Yetkili Bayi';
      const resellerDocRef = doc(db, 'resellers', reseller.uid);
      try {
        const outcome = await runTransaction(db, async (transaction) => {
          const snap = await transaction.get(resellerDocRef);
          const existing = snap.exists() ? (snap.data() as Reseller) : reseller;
          const cur = existing && Number.isFinite(existing.creditsBalance) ? existing.creditsBalance! : 0;
          const newVal = cur + pkg.scanCredits;
          const nowIso = new Date().toISOString();

          if (snap.exists()) {
            await transaction.update(resellerDocRef, {
              creditsBalance: newVal,
              dealerPackageId: pkg.id,
              updatedAt: nowIso
            });
          } else {
            await transaction.set(resellerDocRef, { ...reseller, creditsBalance: newVal, dealerPackageId: pkg.id, updatedAt: nowIso }, { merge: true });
          }

          const logId = `CR-LOG-${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
          await transaction.set(doc(db, 'credit_logs', logId), {
            id: logId,
            resellerId: reseller.uid,
            resellerName: targetName,
            type: 'purchase',
            amount: pkg.scanCredits,
            previousBalance: cur,
            newBalance: newVal,
            description: `${pkg.name} Satın Alımı (+${pkg.scanCredits} Seans Kredisi)`,
            performedBy: 'Bayi Paket Satın Alımı',
            createdAt: nowIso
          });

          return { prev: cur, next: newVal };
        });
        newResellerCredits = outcome.next;
        resellerPrevCredits = outcome.prev;
      } catch (txErr) {
        console.warn('Firestore purchase transaction unavailable, using local fallback:', txErr);
        const fallbackReseller = { ...reseller, creditsBalance: (reseller.creditsBalance || 0) + pkg.scanCredits, dealerPackageId: pkg.id, updatedAt: new Date().toISOString() };
        newResellerCredits = fallbackReseller.creditsBalance;
        resellerPrevCredits = reseller.creditsBalance || 0;
        allResellers[rIdx] = fallbackReseller;
        saveLocalResellers(allResellers);
        try {
          const docRef = doc(db, 'resellers', fallbackReseller.uid);
          await setDoc(docRef, { creditsBalance: fallbackReseller.creditsBalance, dealerPackageId: pkg.id, updatedAt: fallbackReseller.updatedAt }, { merge: true });
        } catch (fsErr) {
          console.warn('Firestore reseller credits update notice:', fsErr);
        }
      }

      // Local mirror (directory + session)
      const latestAll = await getAllResellers();
      const lIdx = latestAll.findIndex(r => r.uid === reseller.uid);
      if (lIdx >= 0) {
        latestAll[lIdx] = { ...latestAll[lIdx], creditsBalance: newResellerCredits, dealerPackageId: pkg.id, updatedAt: new Date().toISOString() };
        saveLocalResellers(latestAll);
      }
      const activeRes = getActiveResellerSession();
      if (activeRes && activeRes.uid === reseller.uid) {
        setActiveResellerSession({ ...activeRes, creditsBalance: newResellerCredits, dealerPackageId: pkg.id });
      }
    }

    // 2. Update Member User if matching
    const { getActiveMemberSession, fetchMemberProfile } = await import('./authManager');
    let user = getActiveMemberSession();
    if (!user || (user.uid !== resellerOrUserId && (!user.email || user.email.toLowerCase() !== cleanLookup))) {
      user = await fetchMemberProfile(resellerOrUserId);
    }

    let finalUserCredits = newResellerCredits || pkg.scanCredits;

    if (user) {
      const curCredits = user.creditsBalance || 0;
      finalUserCredits = rIdx >= 0 ? newResellerCredits : curCredits + pkg.scanCredits;

      const updatedUser: UserMember = {
        ...user,
        role: 'dealer',
        dealerStatus: 'approved',
        isApproved: true,
        isAllowed: true,
        creditsBalance: finalUserCredits,
        dealerPackageId: pkg.id,
        cart: [],
        initialPackageCredited: true,
        paymentStatus: 'PAID',
      };

      // Save user
      localStorage.setItem('aurabio_active_session_v1', JSON.stringify(updatedUser));
      window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: updatedUser }));

      try {
        const docRef = doc(db, 'users', user.uid);
        await setDoc(docRef, {
          role: 'dealer',
          dealerStatus: 'approved',
          isApproved: true,
          isAllowed: true,
          creditsBalance: finalUserCredits,
          dealerPackageId: pkg.id,
          cart: [],
          initialPackageCredited: true,
          paymentStatus: 'PAID',
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      } catch (fsErr) {
        console.warn('Firestore user credits update notice:', fsErr);
      }
    }

    // Record credit transaction log (only in fallback path — the transaction already wrote it atomically)
    if (newResellerCredits > 0 && resellerPrevCredits > 0) {
      // mirror log locally only (Firestore log already written inside transaction above)
      const finalUid = targetUid || user?.uid || resellerOrUserId;
      const finalName = targetName || user?.fullName || 'Yetkili Bayi';
      try {
        appendLocalCreditLog({
          id: `CR-LOG-${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`,
          resellerId: finalUid,
          resellerName: finalName,
          type: 'purchase',
          amount: pkg.scanCredits,
          previousBalance: resellerPrevCredits,
          newBalance: newResellerCredits,
          description: `${pkg.name} Satın Alımı (+${pkg.scanCredits} Seans Kredisi)`,
          performedBy: 'Bayi Paket Satın Alımı',
          createdAt: new Date().toISOString()
        });
      } catch (e) {
        console.debug('Purchase credit log mirror notice:', e);
      }
    } else {
      await recordCreditTransaction({
        resellerId: targetUid || user?.uid || resellerOrUserId,
        resellerName: targetName || user?.fullName || 'Yetkili Bayi',
        type: 'purchase',
        amount: pkg.scanCredits,
        previousBalance: Math.max(0, newResellerCredits - pkg.scanCredits),
        newBalance: finalUserCredits,
        description: `${pkg.name} Satın Alımı (+${pkg.scanCredits} Seans Kredisi)`,
        performedBy: 'Bayi Paket Satın Alımı'
      });
    }

    return {
      success: true,
      message: `${pkg.name} başarıyla aktive edildi! Hesabınıza ${pkg.scanCredits} Adet Tarama & Seans kredisi tanımlandı.`,
      creditsAdded: pkg.scanCredits,
      newTotalCredits: finalUserCredits
    };
  } catch (err: any) {
    console.error('Purchase dealer package error:', err);
    return { success: false, message: err?.message || 'Paket satın alma işlemi tamamlanamadı.', creditsAdded: 0, newTotalCredits: 0 };
  }
}

/**
 * Options for an atomic scan/session credit deduction.
 */
export interface ScanDeductOptions {
  /** Explicit dealer/reseller UID to deduct from (optional; falls back to active session / userId) */
  dealerId?: string;
  /** Number of credits to consume per scan (defaults to 1) */
  scanCost?: number;
  /** Unique id of the logical scan request used to de-duplicate double-fire deductions */
  requestId?: string;
}

export interface DeductScanResult {
  success: boolean;
  remainingCredits: number;
  message?: string;
  requestId?: string;
}

/**
 * Append a credit log entry directly into the local audit mirror (no Firestore write here —
 * the authoritative log is written inside the Firestore transaction).
 */
function appendLocalCreditLog(log: CreditTransaction): void {
  try {
    const current = getLocalCreditLogs();
    saveLocalCreditLogs([log, ...current.filter(i => i.id !== log.id)].slice(0, 500));
  } catch (e) {
    console.debug('Local credit log mirror notice:', e);
  }
}

/**
 * Deduct against an existing Firestore reseller. The deterministic audit document is also
 * the idempotency record; callers must reuse requestId when retrying a logical scan.
 */
export async function deductScanCreditFromDealer(
  userId?: string,
  opts?: ScanDeductOptions
): Promise<DeductScanResult> {
  let requestId = opts?.requestId;
  try {
    const dealerId = opts?.dealerId?.trim() || userId?.trim() || getActiveResellerSession()?.uid?.trim();
    const requesterId = userId?.trim() || dealerId;
    const scanCost = opts?.scanCost ?? 1;
    if (!dealerId || !requesterId) {
      return { success: false, remainingCredits: 0, message: 'Kredi hesabı bulunamadı.', requestId };
    }
    if (!Number.isSafeInteger(scanCost) || scanCost < 1) {
      return { success: false, remainingCredits: 0, message: 'Geçersiz kredi miktarı.', requestId };
    }
    if (requestId === undefined) {
      requestId = `SCAN-${crypto.randomUUID()}`;
    }
    if (typeof requestId !== 'string' || !requestId.trim() || requestId.length > 1024) {
      return { success: false, remainingCredits: 0, message: 'Geçersiz tarama isteği kimliği.', requestId };
    }

    // Hash a structured tuple, not a concatenation: neither slashes nor delimiter collisions
    // can change its Firestore path. Include both dealer and requester to isolate users.
    const key = JSON.stringify([dealerId, requesterId, requestId]);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
    const logId = `SCAN-${Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')}`;
    const ref = doc(db, 'resellers', dealerId);
    const logRef = doc(db, 'credit_logs', logId);
    const userRef = userId?.trim() ? doc(db, 'users', requesterId) : null;
    const txResult = await runTransaction(db, async (transaction) => {
      // Firestore requires all reads to precede writes.
      const snap = await transaction.get(ref);
      const logSnap = await transaction.get(logRef);
      const userSnap = userRef ? await transaction.get(userRef) : null;
      if (!snap.exists()) throw { __creditError: 'NOT_FOUND' };
      const existing = snap.data() as Reseller;
      if (existing.status !== 'active') throw { __creditError: 'INACTIVE' };
      if (userSnap) {
        if (!userSnap.exists()) throw { __creditError: 'NOT_FOUND' };
        const member = userSnap.data() as UserMember;
        if (member.isAllowed === false || member.isApproved === false || member.dealerStatus === 'pending' || member.dealerStatus === 'rejected') {
          throw { __creditError: 'INACTIVE' };
        }
      }
      const prev = existing.creditsBalance;
      if (typeof prev !== 'number' || !Number.isFinite(prev) || prev < 0) {
        throw { __creditError: 'INVALID_BALANCE' };
      }
      if (logSnap.exists()) {
        const log = logSnap.data();
        if (log.id !== logId || log.resellerId !== dealerId || log.requesterId !== requesterId ||
            log.requestId !== requestId || log.type !== 'scan_usage' || log.amount !== -scanCost ||
            typeof log.newBalance !== 'number' || !Number.isFinite(log.newBalance)) {
          throw { __creditError: 'REQUEST_CONFLICT' };
        }
        // Return the current authoritative balance, not a stale historical balance.
        return { replay: true, next: prev };
      }
      if (prev < scanCost) throw { __creditError: 'INSUFFICIENT_CREDITS', current: prev };
      const next = prev - scanCost;
      const nowIso = new Date().toISOString();
      const totalScans = (typeof existing.totalScans === 'number' && Number.isFinite(existing.totalScans) ? existing.totalScans : 0) + 1;
      const log: CreditTransaction & { requesterId: string } = {
        id: logId,
        resellerId: dealerId,
        resellerName: existing.resellerName || 'Yetkili Bayi',
        requesterId,
        type: 'scan_usage',
        amount: -scanCost,
        previousBalance: prev,
        newBalance: next,
        description: `Canlı Biyo-Aura & Spektrometre Seans Taraması Gerçekleştirildi (-${scanCost} Kredi)`,
        performedBy: 'Otomatik Seans Taraması',
        createdAt: nowIso,
        requestId: requestId!
      };
      transaction.update(ref, { creditsBalance: next, totalScans, lastScanAt: nowIso, updatedAt: nowIso });
      transaction.set(logRef, log);
      return { replay: false, next, reseller: { ...existing, uid: dealerId, creditsBalance: next, totalScans, lastScanAt: nowIso, updatedAt: nowIso }, log };
    });

    // Local mirrors are best-effort and must never turn a committed transaction into failure.
    // A replay must not reapply a historical log or issue another deduction event.
    if (!txResult.replay && txResult.reseller && txResult.log) {
      try {
        const allResellers = getLocalResellers();
        saveLocalResellers([txResult.reseller, ...allResellers.filter(r => r.uid !== dealerId)]);
        if (getActiveResellerSession()?.uid === dealerId) setActiveResellerSession(txResult.reseller);
        appendLocalCreditLog(txResult.log);
        await syncMemberUserCredits(dealerId, txResult.next, allResellers);
        if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('aurabio_credits_deducted', { detail: { remainingCredits: txResult.next } }));
      } catch (mirrorErr) {
        console.debug('Credit mirror update notice:', mirrorErr);
      }
    }
    return { success: true, remainingCredits: txResult.next, message: txResult.replay ? 'Bu tarama isteği daha önce işlenmiş.' : `${scanCost} Seans kredisi atomik olarak düşüldü.`, requestId };
  } catch (err: any) {
    if (err?.__creditError === 'INSUFFICIENT_CREDITS') {
      return { success: false, remainingCredits: err.current, message: 'Yetersiz kredi! Seans taraması için yeterli seans kredisi bulunmuyor. Lütfen bayi paketi yükleyin.', requestId };
    }
    const messages: Record<string, string> = {
      NOT_FOUND: 'Kredi hesabı veya kullanıcı bulunamadı.',
      INACTIVE: 'Bayi veya kullanıcı hesabı aktif ve onaylı değil.',
      INVALID_BALANCE: 'Geçerli kredi bakiyesi bulunamadı.',
      REQUEST_CONFLICT: 'Tarama isteği kimliği farklı bir işlem için kullanılmış.'
    };
    console.warn('Atomic deduct credit error:', err);
    return { success: false, remainingCredits: 0, message: messages[err?.__creditError] || 'Kredi düşümü doğrulanamadı. Aynı istek kimliğiyle yeniden deneyin.', requestId };
  }
}

/**
 * Sync the authoritative balance with the linked member/user account (`users/{uid}`).
 */
async function syncMemberUserCredits(resellerId: string, newBalance: number, allResellers: Reseller[]): Promise<void> {
  try {
    const { getActiveMemberSession, fetchMemberProfile, saveToLocalMembersDirectory } = await import('./authManager');
    const reseller = allResellers.find(r => r.uid === resellerId);
    let user = getActiveMemberSession();

    if (!user || (resellerId && user.uid !== resellerId && (!user.email || !reseller?.email || user.email.toLowerCase() !== reseller.email.toLowerCase()))) {
      try {
        user = await fetchMemberProfile(resellerId);
      } catch {
        user = null;
      }
    }
    if (!user) return;

    const updatedUser: UserMember = {
      ...user,
      creditsBalance: newBalance,
      dealerDetails: user.dealerDetails ? {
        ...user.dealerDetails,
        creditsBalance: newBalance
      } : user.dealerDetails
    };

    localStorage.setItem('aurabio_active_session_v1', JSON.stringify(updatedUser));
    saveToLocalMembersDirectory(updatedUser);
    window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: updatedUser }));

    // This is only a local mirror. Writing the balance outside the transaction could
    // overwrite a later scan or credit update with an older value.
  } catch (err) {
    console.debug('Member credit sync notice:', err);
  }
}


export function isValidResellerRecord(r: any): r is Reseller {
  if (!r || typeof r !== 'object') return false;
  const uid = typeof r.uid === 'string' ? r.uid.trim() : '';
  if (!uid || LEGACY_MOCK_RESELLER_IDS.has(uid)) return false;
  const hasValidStatus = r.status === 'active' || r.status === 'pending' || r.status === 'suspended';
  const displayName = (r.resellerName || r.businessName || r.fullName || '').trim();
  const email = (r.email || '').trim();
  return hasValidStatus && (displayName.length > 0 || email.length > 0);
}

function normalizeResellerRecord(raw: any, docId?: string): Reseller | null {
  if (!raw || typeof raw !== 'object') return null;
  const uid = (typeof raw.uid === 'string' && raw.uid.trim()) || (docId || '').trim();
  const candidate = {
    ...raw,
    uid,
    resellerName: (raw.resellerName || raw.businessName || raw.fullName || raw.email || '').trim(),
  };
  if (!isValidResellerRecord(candidate)) return null;
  return candidate as Reseller;
}

/**
 * Real-time subscription to the full `resellers` collection (live admin dealer list).
 */
export function subscribeToResellersList(onList: (list: Reseller[]) => void): Unsubscribe {
  const emitLocal = () => {
    onList(getLocalResellers());
  };
  emitLocal();

  const handleLocal = () => emitLocal();
  window.addEventListener('aurabio_resellers_updated', handleLocal);
  window.addEventListener('storage', handleLocal);

  // Fast REST hydration so fresh or cache-only devices still receive full live resellers immediately
  let cancelled = false;
  fetchFirestoreCollectionRest<Reseller>('resellers', 'uid')
    .then((restDocs) => {
      if (cancelled || !restDocs) return;
      const deletedIds = getDeletedResellerIds();
      const validList: Reseller[] = [];
      restDocs.forEach((raw) => {
        if (!raw.uid || deletedIds.has(raw.uid) || LEGACY_MOCK_RESELLER_IDS.has(raw.uid)) return;
        const normalized = normalizeResellerRecord(raw, raw.uid);
        if (normalized) {
          validList.push(normalized);
        } else {
          deleteDoc(doc(db, 'resellers', raw.uid)).catch(() => {});
        }
      });
      saveLocalResellers(validList, true);
      onList(validList);
    })
    .catch(() => {});

  try {
    const colRef = collection(db, 'resellers');
    const unsub = onSnapshot(colRef, (snap) => {
      const deletedIds = getDeletedResellerIds();
      const list: Reseller[] = [];
      snap.forEach(docSnap => {
        if (!deletedIds.has(docSnap.id) && !LEGACY_MOCK_RESELLER_IDS.has(docSnap.id)) {
          const normalized = normalizeResellerRecord(docSnap.data(), docSnap.id);
          if (normalized) {
            list.push(normalized);
          } else if (!snap.metadata.fromCache) {
            // Remove malformed stub docs (e.g., 2-field { referralCode, updatedAt } remnants)
            deleteDoc(doc(db, 'resellers', docSnap.id)).catch(() => {});
          }
        }
      });
      if (!snap.metadata.fromCache) {
        saveLocalResellers(list, true);
        onList(list);
      } else if (list.length > 0) {
        const merged = new Map<string, Reseller>();
        getLocalResellers().forEach(r => { if (r.uid) merged.set(r.uid, r); });
        list.forEach(r => merged.set(r.uid, r));
        onList(Array.from(merged.values()));
      }
    });
    return () => {
      cancelled = true;
      window.removeEventListener('aurabio_resellers_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
      unsub();
    };
  } catch (err) {
    console.debug('Subscribe resellers list notice:', err);
    return () => {
      cancelled = true;
      window.removeEventListener('aurabio_resellers_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
    };
  }
}

/**
 * Real-time subscription to the system-wide `credit_logs` collection (live admin audit trail).
 */
export function subscribeToCreditLogs(onList: (logs: CreditTransaction[]) => void): Unsubscribe {
  onList(getLocalCreditLogs());
  const handleLocal = () => onList(getLocalCreditLogs());
  window.addEventListener('aurabio_credit_logs_updated', handleLocal);
  window.addEventListener('storage', handleLocal);

  try {
    const colRef = collection(db, 'credit_logs');
    const q = query(colRef, orderBy('createdAt', 'desc'), limit(500));
    const unsub = onSnapshot(q, (snap) => {
      const list: CreditTransaction[] = [];
      snap.forEach(docSnap => {
        const data = docSnap.data() as CreditTransaction;
        if (data && (data.id || docSnap.id)) list.push({ ...data, id: data.id || docSnap.id });
      });
      if (!snap.metadata.fromCache) {
        saveLocalCreditLogs(list, true);
        onList(list);
      } else if (list.length > 0) {
        onList(list);
      }
    });
    return () => {
      window.removeEventListener('aurabio_credit_logs_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
      unsub();
    };
  } catch (err) {
    console.debug('Subscribe credit logs notice:', err);
    return () => {
      window.removeEventListener('aurabio_credit_logs_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
    };
  }
}

/**
 * Real-time subscription to the credit logs of a single dealer (live audit history for detail modal).
 */
export function subscribeToResellerCreditLogs(
  resellerId: string,
  onList: (logs: CreditTransaction[]) => void
): Unsubscribe {
  try {
    // Single-field ordering avoids requiring a composite index (equality + orderBy would need one).
    const colRef = collection(db, 'credit_logs');
    const q = query(colRef, orderBy('createdAt', 'desc'), limit(500));
    const unsub = onSnapshot(q, (snap) => {
      const list: CreditTransaction[] = [];
      snap.forEach(docSnap => {
        const data = docSnap.data() as CreditTransaction;
        if (data && data.id && data.resellerId === resellerId) {
          list.push({ ...data, id: docSnap.id });
        }
      });
      onList(list);
    });
    return unsub;
  } catch (err) {
    console.debug('Subscribe reseller credit logs notice:', err);
    return () => {};
  }
}

export const DEFAULT_RESELLERS: Reseller[] = [];

export const DEFAULT_COMMISSIONS: CommissionTransaction[] = [];

const LEGACY_MOCK_RESELLER_IDS = new Set([
  'RESELLER-MERKEZ-01',
  'RESELLER-DOGAL-02',
  'RESELLER-AKADEMI-03',
  'RESELLER-ANADOLU-04'
]);

const LEGACY_MOCK_COMMISSION_IDS = new Set([
  'COMM-10941',
  'COMM-10942',
  'COMM-10943',
  'COMM-20101',
  'COMM-20102'
]);

/**
 * Get all stored local resellers (filtered of any legacy mock/demo entries)
 */
export function getLocalResellers(): Reseller[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_RESELLERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const deletedIds = getDeletedResellerIds();
        const cleaned = parsed
          .map((r: any) => normalizeResellerRecord(r, r?.uid))
          .filter((r: Reseller | null): r is Reseller => Boolean(r && !deletedIds.has(r.uid)));
        if (cleaned.length !== parsed.length) {
          localStorage.setItem(STORAGE_RESELLERS_KEY, JSON.stringify(cleaned));
        }
        return cleaned;
      }
    }
  } catch (e) {
    console.debug('Error parsing local resellers:', e);
  }
  return [];
}

export function saveLocalResellers(resellers: Reseller[], silent = false): void {
  if (typeof window === 'undefined') return;
  try {
    const deletedIds = getDeletedResellerIds();
    const cleaned = resellers
      .map((r: any) => normalizeResellerRecord(r, r?.uid))
      .filter((r: Reseller | null): r is Reseller => Boolean(r && !deletedIds.has(r.uid)));
    localStorage.setItem(STORAGE_RESELLERS_KEY, JSON.stringify(cleaned));
    if (!silent) {
      window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
    }
  } catch (e) {
    console.warn('Error saving local resellers:', e);
  }
}

/**
 * Get all stored local commissions (filtered of any legacy mock/demo entries)
 */
export function getLocalCommissions(): CommissionTransaction[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_COMMISSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const deletedIds = getDeletedCommissionIds();
        const cleaned = parsed.filter(
          (c: any) => c && c.transactionId && !LEGACY_MOCK_COMMISSION_IDS.has(c.transactionId) && !deletedIds.has(c.transactionId)
        );
        return cleaned;
      }
    }
  } catch (e) {
    console.debug('Error parsing local commissions:', e);
  }
  return [];
}

export function saveLocalCommissions(commissions: CommissionTransaction[], silent = false): void {
  if (typeof window === 'undefined') return;
  try {
    const deletedIds = getDeletedCommissionIds();
    const cleaned = commissions.filter(
      c => c && c.transactionId && !LEGACY_MOCK_COMMISSION_IDS.has(c.transactionId) && !deletedIds.has(c.transactionId)
    );
    localStorage.setItem(STORAGE_COMMISSIONS_KEY, JSON.stringify(cleaned));
    if (!silent) {
      window.dispatchEvent(new CustomEvent('aurabio_commissions_updated'));
    }
  } catch (e) {
    console.warn('Error saving local commissions:', e);
  }
}

/**
 * Mask User ID for Privacy in Reseller Panels (e.g. USR-A79B)
 */
export function maskUserId(rawId: string): string {
  if (!rawId) return 'USR-XXXX';
  const clean = rawId.replace(/^USR-/, '').replace(/[^a-zA-Z0-9]/g, '');
  if (clean.length <= 4) return `USR-${clean.toUpperCase()}`;
  return `USR-${clean.substring(0, 4).toUpperCase()}`;
}

// Cookie helper for cross-browser persistent referral storage
function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
    return match ? decodeURIComponent(match[3]) : null;
  } catch {
    return null;
  }
}

function setCookie(name: string, val: string, days = 365): void {
  if (typeof document === 'undefined') return;
  try {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(val)}; expires=${expires}; path=/; SameSite=Lax`;
  } catch {
    // ignore
  }
}

const COOKIE_REFERRAL_KEY = 'aurabio_ref_code_v3';

/**
 * Parse & Detect referral code STRICTLY from current URL search query (?ref=..., ?referral=..., ?bayi=...) or hash (#ref=...)
 * Returns null if visitor did not arrive via a direct referral URL.
 */
export function detectReferralCodeFromUrlOnly(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    let foundCode: string | null = null;

    // 1. Check window.location.search (e.g. ?ref=AURA-BAYI-5521)
    if (window.location.search) {
      const searchParams = new URLSearchParams(window.location.search);
      foundCode = searchParams.get('ref') || 
                  searchParams.get('referral') || 
                  searchParams.get('bayi') || 
                  searchParams.get('bayiKodu') ||
                  searchParams.get('r');
    }

    // 2. Check window.location.hash (e.g. #ref=AURA-BAYI-5521 or #tab=camera&ref=...)
    if (!foundCode && window.location.hash) {
      const hashStr = window.location.hash.replace(/^#/, '');
      const queryIdx = hashStr.indexOf('?');
      const paramStr = queryIdx >= 0 ? hashStr.substring(queryIdx + 1) : hashStr;
      const hashParams = new URLSearchParams(paramStr);
      foundCode = hashParams.get('ref') || 
                  hashParams.get('referral') || 
                  hashParams.get('bayi') || 
                  hashParams.get('bayiKodu') ||
                  hashParams.get('r');
    }

    if (foundCode) {
      const cleanCode = foundCode.trim().toUpperCase();
      try {
        localStorage.setItem(STORAGE_CACHED_REFERRAL_CODE_KEY, cleanCode);
        sessionStorage.setItem(STORAGE_CACHED_REFERRAL_CODE_KEY, cleanCode);
        sessionStorage.setItem('aurabio_url_referral_active', cleanCode);
      } catch {
        // ignore
      }
      setCookie(COOKIE_REFERRAL_KEY, cleanCode, 180);
      return cleanCode;
    }
  } catch (err) {
    console.warn('Detect referral code from URL notice:', err);
  }

  return null;
}

/**
 * Parse & Detect referral code from URL or persistent storage
 */
export function detectAndSaveReferralCodeFromUrl(): string | null {
  const fromUrl = detectReferralCodeFromUrlOnly();
  if (fromUrl) return fromUrl;
  return getStoredReferralCode();
}

/**
 * Check if the active session entered via a direct referral URL
 */
export function isDirectUrlReferralActive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(sessionStorage.getItem('aurabio_url_referral_active') || detectReferralCodeFromUrlOnly());
  } catch {
    return false;
  }
}

/**
 * Get stored referral code from local/session storage or cookies
 */
export function getStoredReferralCode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const fromLocal = localStorage.getItem(STORAGE_CACHED_REFERRAL_CODE_KEY);
    if (fromLocal) return fromLocal.trim().toUpperCase();

    const fromSession = sessionStorage.getItem(STORAGE_CACHED_REFERRAL_CODE_KEY);
    if (fromSession) return fromSession.trim().toUpperCase();

    const fromCookie = getCookie(COOKIE_REFERRAL_KEY);
    if (fromCookie) return fromCookie.trim().toUpperCase();

    return null;
  } catch {
    return null;
  }
}

/**
 * Clear cached referral code from all storage layers
 */
export function clearStoredReferralCode(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_CACHED_REFERRAL_CODE_KEY);
    sessionStorage.removeItem(STORAGE_CACHED_REFERRAL_CODE_KEY);
    sessionStorage.removeItem('aurabio_url_referral_active');
    setCookie(COOKIE_REFERRAL_KEY, '', -1);
  } catch {
    // non-blocking
  }
}

/**
 * Store referral code explicitly across all storage layers
 */
export function setStoredReferralCode(code: string): void {
  if (typeof window === 'undefined' || !code) return;
  try {
    const clean = code.trim().toUpperCase();
    localStorage.setItem(STORAGE_CACHED_REFERRAL_CODE_KEY, clean);
    sessionStorage.setItem(STORAGE_CACHED_REFERRAL_CODE_KEY, clean);
    setCookie(COOKIE_REFERRAL_KEY, clean, 180);
  } catch {
    // non-blocking
  }
}

/**
 * Fetch all resellers from Firestore with fallback to Local Directory and strict distinct deduplication
 */
export async function getAllResellers(): Promise<Reseller[]> {
  const deletedIds = getDeletedResellerIds();
  const map = new Map<string, Reseller>();
  let fetchedFromServer = false;

  // 1. Firestore collection 'resellers' (authoritative when not from cache, with REST fallback)
  try {
    const colRef = collection(db, 'resellers');
    const snap = await getDocs(colRef);
    fetchedFromServer = !snap.metadata.fromCache;

    if (!fetchedFromServer) {
      getLocalResellers().forEach(r => {
        if (r.uid && !deletedIds.has(r.uid)) map.set(r.uid, r);
      });
    }

    snap.forEach(docSnap => {
      if (deletedIds.has(docSnap.id) || LEGACY_MOCK_RESELLER_IDS.has(docSnap.id)) return;
      const normalized = normalizeResellerRecord(docSnap.data(), docSnap.id);
      if (normalized) {
        map.set(normalized.uid, normalized);
      } else if (fetchedFromServer) {
        deleteDoc(doc(db, 'resellers', docSnap.id)).catch(() => {});
      }
    });
  } catch (err) {
    console.debug('Fetch resellers Firestore notice (using REST / local directory):', err);
    getLocalResellers().forEach(r => {
      if (r.uid && !deletedIds.has(r.uid)) map.set(r.uid, r);
    });
  }

  // REST fallback whenever SDK served from cache or failed
  if (!fetchedFromServer || map.size === 0) {
    const restDocs = await fetchFirestoreCollectionRest<Reseller>('resellers', 'uid');
    if (restDocs) {
      fetchedFromServer = true;
      map.clear();
      restDocs.forEach((raw) => {
        if (!raw.uid || deletedIds.has(raw.uid) || LEGACY_MOCK_RESELLER_IDS.has(raw.uid)) return;
        const normalized = normalizeResellerRecord(raw, raw.uid);
        if (normalized) {
          map.set(normalized.uid, normalized);
        } else {
          deleteDoc(doc(db, 'resellers', raw.uid)).catch(() => {});
        }
      });
    }
  }

  // 2. Fallback: merge confirmed non-deleted dealers from members directory only if offline or for master admin
  const existingEmails = new Set(
    Array.from(map.values()).map(r => (r.email || '').trim().toLowerCase()).filter(Boolean)
  );
  try {
    const { getLocalMembersDirectory } = await import('./authManager');
    const members = getLocalMembersDirectory();
    members.forEach(m => {
      if (!m.uid || deletedIds.has(m.uid) || m.dealerStatus === 'rejected') return;
      const mEmail = (m.email || '').trim().toLowerCase();
      if (mEmail && existingEmails.has(mEmail)) return;
      const isConfirmedDealer = m.role === 'dealer' || m.role === 'admin' || m.dealerStatus === 'approved' || m.dealerStatus === 'pending' || Boolean(m.isDealerRequested) || Boolean(m.dealerDetails);
      if (isConfirmedDealer && (!fetchedFromServer || m.role === 'admin')) {
        if (!map.has(m.uid)) {
          const code = m.dealerDetails?.referralCode || m.referralCode || (m.role === 'admin' ? 'AURA-BAYI-AKN01' : `AURA-BAYI-${Math.floor(1000 + Math.random() * 9000)}`);
          map.set(m.uid, {
            uid: m.uid,
            resellerName: m.dealerDetails?.companyName || m.fullName,
            email: m.email,
            phone: m.dealerDetails?.whatsapp || m.phone,
            referralCode: code,
            referredByCode: (m.referredByCode || '').trim().toUpperCase(),
            sponsorResellerId: m.resellerId || '',
            commissionRate: (m.dealerDetails?.commissionRate && m.dealerDetails.commissionRate > 0) ? m.dealerDetails.commissionRate : DEALER_REFERRAL_COMMISSION_RATE,
            creditsBalance: m.creditsBalance !== undefined ? m.creditsBalance : 0,
            dealerPackageId: m.dealerPackageId || m.selectedPackage || 'pkg-101',
            bankInfo: {
              bankName: m.dealerDetails?.bankInfo?.bankName || '',
              accountHolder: m.dealerDetails?.bankInfo?.accountHolder || m.fullName,
              iban: m.dealerDetails?.bankInfo?.iban || '',
            },
            status: (m.role === 'admin' || (m.dealerStatus === 'approved' && m.isApproved !== false && m.isAllowed !== false)) ? 'active' : 'pending',
            totalEarnings: 0,
            paidEarnings: 0,
            pendingEarnings: 0,
            totalSalesAmount: 0,
            totalReferredUsers: 0,
            createdAt: m.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          if (mEmail) existingEmails.add(mEmail);
        }
      }
    });
  } catch (e) {
    // non-blocking
  }

  // 3. Strict Distinct / Unique Consolidation: Deduplicate by email and referralCode
  const distinctByEmail = new Map<string, Reseller>();
  const distinctByCode = new Map<string, Reseller>();
  const finalizedList: Reseller[] = [];

  Array.from(map.values()).forEach(r => {
    if (!r.uid || !r.resellerName || deletedIds.has(r.uid)) return;

    const cleanEmail = (r.email || '').trim().toLowerCase();
    const cleanCode = (r.referralCode || '').trim().toUpperCase();

    if (cleanEmail && distinctByEmail.has(cleanEmail)) {
      const existing = distinctByEmail.get(cleanEmail)!;
      if (!existing.referralCode && r.referralCode) {
        distinctByEmail.set(cleanEmail, r);
      }
      return;
    }

    if (cleanCode && distinctByCode.has(cleanCode)) {
      return;
    }

    if (cleanEmail) distinctByEmail.set(cleanEmail, r);
    if (cleanCode) distinctByCode.set(cleanCode, r);
    finalizedList.push(r);
  });

  saveLocalResellers(finalizedList, true);
  return finalizedList.sort((a, b) => {
    const aEmail = (a.email || '').toLowerCase();
    const bEmail = (b.email || '').toLowerCase();
    if (a.uid === 'ADMIN-AKN-01' || aEmail === 'psikologabdulkadirkan@gmail.com') return -1;
    if (b.uid === 'ADMIN-AKN-01' || bEmail === 'psikologabdulkadirkan@gmail.com') return 1;
    return (b.totalSalesAmount || 0) - (a.totalSalesAmount || 0);
  });
}

/**
 * Get active resellers list for registration dropdown
 */
export async function getActiveResellers(): Promise<Reseller[]> {
  const all = await getAllResellers();
  return all.filter(r => r.status === 'active');
}

/**
 * Find reseller by referral code (case-insensitive with multi-layer check)
 */
export async function getResellerByCode(code: string): Promise<Reseller | null> {
  if (!code) return null;
  const clean = code.trim().toUpperCase();
  const all = await getAllResellers();
  const found = all.find(r => r.referralCode && r.referralCode.toUpperCase() === clean);
  if (found) return found;

  // Fallback 1: check members directory for a dealer with this referralCode
  try {
    const { getLocalMembersDirectory } = await import('./authManager');
    const members = getLocalMembersDirectory();
    const dealerUser = members.find(m => 
      m.dealerDetails?.referralCode?.toUpperCase() === clean ||
      m.referralCode?.toUpperCase() === clean ||
      (m.role === 'dealer' && (m.uid === code || m.referredByCode?.toUpperCase() === clean))
    );

    if (dealerUser) {
      return {
        uid: dealerUser.uid,
        resellerName: dealerUser.dealerDetails?.companyName || dealerUser.fullName,
        email: dealerUser.email,
        phone: dealerUser.dealerDetails?.whatsapp || dealerUser.phone,
        referralCode: dealerUser.dealerDetails?.referralCode || dealerUser.referralCode || clean,
        commissionRate: (dealerUser.dealerDetails?.commissionRate && dealerUser.dealerDetails.commissionRate > 0) ? dealerUser.dealerDetails.commissionRate : DEALER_REFERRAL_COMMISSION_RATE,
        creditsBalance: dealerUser.creditsBalance !== undefined ? dealerUser.creditsBalance : 0,
        bankInfo: {
          bankName: dealerUser.dealerDetails?.bankInfo?.bankName || '',
          accountHolder: dealerUser.dealerDetails?.bankInfo?.accountHolder || dealerUser.fullName,
          iban: dealerUser.dealerDetails?.bankInfo?.iban || '',
        },
        status: (dealerUser.role === 'admin' || (dealerUser.dealerStatus === 'approved' && dealerUser.isApproved !== false && dealerUser.isAllowed !== false)) ? 'active' : 'pending',
        totalEarnings: 0,
        paidEarnings: 0,
        pendingEarnings: 0,
        totalSalesAmount: 0,
        totalReferredUsers: 0,
        createdAt: dealerUser.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
  } catch (e) {
    console.debug('Dealer fallback lookup notice:', e);
  }

  // Fallback 2: Firestore direct lookup
  try {
    const colRef = collection(db, 'resellers');
    const q = query(colRef, where('referralCode', '==', clean));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const data = { ...snap.docs[0].data(), uid: snap.docs[0].id } as Reseller;
      if (data) return data;
    }
  } catch (fsErr) {
    console.debug('Firestore direct lookup notice:', fsErr);
  }

  // Fallback 3: Even if unlisted / new dealer referral code in valid format (e.g. AURA-BAYI-1014 or any code from URL), construct a valid active reseller representation so it locks and attributes reliably!
  if (clean.startsWith('AURA-') || clean.startsWith('BAYI-') || clean.length >= 4) {
    const isPsychologyCenter = clean === 'AURA-BAYI-1014' || clean.includes('1014');
    return {
      uid: `BAYI-${clean}`,
      resellerName: isPsychologyCenter ? 'Psikoloji Danışmanlık Merkezi' : `Yetkili Bayi (${clean})`,
      email: '',
      phone: '',
      referralCode: clean,
      commissionRate: DEALER_REFERRAL_COMMISSION_RATE,
      creditsBalance: 0,
      bankInfo: {
        bankName: '',
        accountHolder: '',
        iban: '',
      },
      status: 'active',
      totalEarnings: 0,
      paidEarnings: 0,
      pendingEarnings: 0,
      totalSalesAmount: 0,
      totalReferredUsers: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  return null;
}

/**
 * Find reseller by ID / UID
 */
export async function getResellerById(uid: string): Promise<Reseller | null> {
  const cleanUid = typeof uid === 'string' ? uid.trim() : '';
  if (!cleanUid) return null;

  // Read the canonical reseller document first so refreshes do not depend on local cache timing.
  try {
    const snap = await getDoc(doc(db, 'resellers', cleanUid));
    if (snap.exists()) {
      return { ...snap.data(), uid: snap.id } as Reseller;
    }
  } catch (fsErr) {
    console.debug('Direct reseller profile lookup notice (using cache):', fsErr);
  }

  const all = await getAllResellers();
  const found = all.find(r => r.uid === cleanUid);
  if (found) return found;

  // Fallback: check if member with this uid is a dealer
  try {
    const { getLocalMembersDirectory } = await import('./authManager');
    const members = getLocalMembersDirectory();
    const dealerUser = members.find(m => m.uid === uid && (m.role === 'dealer' || m.dealerStatus === 'approved' || m.dealerDetails));
    if (dealerUser) {
      return {
        uid: dealerUser.uid,
        resellerName: dealerUser.dealerDetails?.companyName || dealerUser.fullName,
        email: dealerUser.email,
        phone: dealerUser.dealerDetails?.whatsapp || dealerUser.phone,
        referralCode: dealerUser.dealerDetails?.referralCode || `AURA-BAYI-${Math.floor(1000 + Math.random() * 9000)}`,
        commissionRate: (dealerUser.dealerDetails?.commissionRate && dealerUser.dealerDetails.commissionRate > 0) ? dealerUser.dealerDetails.commissionRate : DEALER_REFERRAL_COMMISSION_RATE,
        creditsBalance: dealerUser.creditsBalance !== undefined ? dealerUser.creditsBalance : 0,
        bankInfo: {
          bankName: dealerUser.dealerDetails?.bankInfo?.bankName || '',
          accountHolder: dealerUser.dealerDetails?.bankInfo?.accountHolder || dealerUser.fullName,
          iban: dealerUser.dealerDetails?.bankInfo?.iban || '',
        },
        status: (dealerUser.role === 'admin' || (dealerUser.dealerStatus === 'approved' && dealerUser.isApproved !== false && dealerUser.isAllowed !== false)) ? 'active' : 'pending',
        totalEarnings: 0,
        paidEarnings: 0,
        pendingEarnings: 0,
        totalSalesAmount: 0,
        totalReferredUsers: 0,
        createdAt: dealerUser.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
  } catch (e) {
    console.debug('Dealer ID fallback lookup notice:', e);
  }

  return null;
}

/**
 * Generate a unique referral code e.g. AURA-BAYI-4819 or AURA-REF-7201 (guaranteed unique system-wide)
 */
export function generateUniqueReferralCode(prefix = 'AURA-BAYI', existingCodes: string[] = []): string {
  const codeSet = new Set(existingCodes.map(c => c.trim().toUpperCase()));
  try {
    const all = getLocalResellers();
    all.forEach(r => {
      if (r.referralCode) codeSet.add(r.referralCode.trim().toUpperCase());
    });
  } catch {
    // ignore
  }

  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('aurabio_members_directory_v1') : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((m: any) => {
          if (m?.referralCode) codeSet.add(m.referralCode.trim().toUpperCase());
          if (m?.dealerDetails?.referralCode) codeSet.add(m.dealerDetails.referralCode.trim().toUpperCase());
          if (m?.referredByCode) codeSet.add(m.referredByCode.trim().toUpperCase());
        });
      }
    }
  } catch {
    // ignore
  }

  for (let i = 0; i < 500; i++) {
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const candidate = `${prefix}-${randNum}`;
    if (!codeSet.has(candidate)) {
      return candidate;
    }
  }

  const randAlpha = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${randAlpha}`;
}

/**
 * System-wide Audit & Repair: Guarantees every single dealer and member has a unique, non-colliding referral code.
 * Replaces any duplicate codes (including old shared 'AURA-BAYI-1014') with distinct, dedicated codes.
 */
export async function ensureUniqueReferralCodesForAll(): Promise<{ fixedDealersCount: number; fixedUsersCount: number }> {
  if (typeof window === 'undefined') return { fixedDealersCount: 0, fixedUsersCount: 0 };

  try {
    const deletedResellerIds = getDeletedResellerIds();
    let deletedMemberIds = new Set<string>();
    try {
      const rawDelMembers = localStorage.getItem('aurabio_deleted_members_v1');
      const parsedDelMembers = rawDelMembers ? JSON.parse(rawDelMembers) : [];
      if (Array.isArray(parsedDelMembers)) deletedMemberIds = new Set(parsedDelMembers);
    } catch {}

    const localResellers = getLocalResellers().filter(
      r => isValidResellerRecord(r) && !deletedResellerIds.has(r.uid)
    );
    const STORAGE_MEMBERS_KEY = 'aurabio_members_directory_v1';
    let localMembers: any[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_MEMBERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) || [];
        localMembers = Array.isArray(parsed)
          ? parsed.filter((m: any) => m && m.uid && !deletedMemberIds.has(m.uid))
          : [];
      }
    } catch {
      localMembers = [];
    }

    const usedCodes = new Map<string, string>(); // upperCaseCode -> ownerUid
    const masterAdminCode = 'AURA-BAYI-AKN01';
    usedCodes.set(masterAdminCode, 'ADMIN-AKN-01');

    let fixedDealersCount = 0;
    let fixedUsersCount = 0;

    const updatedResellers = [...localResellers];
    const updatedMembers = [...localMembers];

    const generateFresh = (prefix: string) => {
      for (let i = 0; i < 1000; i++) {
        const num = Math.floor(1000 + Math.random() * 9000);
        const cand = `${prefix}-${num}`;
        if (!usedCodes.has(cand)) {
          return cand;
        }
      }
      return `${prefix}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    };

    // 1. Process valid Resellers only (never recreate deleted docs via setDoc merge!)
    for (let i = 0; i < updatedResellers.length; i++) {
      const r = updatedResellers[i];
      if (!isValidResellerRecord(r) || deletedResellerIds.has(r.uid)) continue;

      const isMasterAdmin = r.uid === 'ADMIN-AKN-01' || r.email?.toLowerCase() === 'psikologabdulkadirkan@gmail.com';
      const originalCode = (r.referralCode || '').trim().toUpperCase();
      let code = originalCode;

      if (isMasterAdmin) {
        code = masterAdminCode;
      } else if (!code || (usedCodes.has(code) && usedCodes.get(code) !== r.uid)) {
        code = generateFresh('AURA-BAYI');
        fixedDealersCount++;
      }

      usedCodes.set(code, r.uid);
      if (code !== originalCode) {
        updatedResellers[i] = { ...r, referralCode: code };
        try {
          updateDoc(doc(db, 'resellers', r.uid), {
            referralCode: code,
            updatedAt: new Date().toISOString()
          }).catch(() => {});
        } catch {}
      }
    }

    // 2. Process Members without ever synthesizing deleted/duplicate reseller stubs
    for (let i = 0; i < updatedMembers.length; i++) {
      const m = updatedMembers[i];
      if (!m || !m.uid || deletedMemberIds.has(m.uid)) continue;

      const isMasterAdmin = m.uid === 'ADMIN-AKN-01' || m.email?.toLowerCase() === 'psikologabdulkadirkan@gmail.com';
      const isDealer =
        m.dealerStatus !== 'rejected' &&
        (m.role === 'dealer' || m.dealerStatus === 'approved' || m.dealerStatus === 'pending' || Boolean(m.isDealerRequested) || Boolean(m.dealerDetails));

      if (isMasterAdmin) {
        const code = masterAdminCode;
        usedCodes.set(code, m.uid);
        updatedMembers[i] = {
          ...m,
          role: 'admin',
          isAllowed: true,
          referralCode: code,
          dealerDetails: {
            ...(m.dealerDetails || {
              companyName: 'Psikoloji Danışmanlık & Biyo-Frekans Merkezi (Merkez Bayi)',
              phone: m.phone || '0554 990 07 43',
              whatsapp: m.phone || '0554 990 07 43',
              businessField: 'Psikoloji & Biyo-Rezonans Merkezi'
            }),
            referralCode: code,
          }
        };
        continue;
      }

      if (isDealer) {
        const originalCode = (m.dealerDetails?.referralCode || m.referralCode || '').trim().toUpperCase();
        let dealerCode = originalCode;
        if (!dealerCode || dealerCode === masterAdminCode || (usedCodes.has(dealerCode) && usedCodes.get(dealerCode) !== m.uid)) {
          dealerCode = generateFresh('AURA-BAYI');
          fixedDealersCount++;
        }
        usedCodes.set(dealerCode, m.uid);

        if (dealerCode !== originalCode || m.referralCode !== dealerCode) {
          updatedMembers[i] = {
            ...m,
            referralCode: dealerCode,
            dealerDetails: m.dealerDetails ? { ...m.dealerDetails, referralCode: dealerCode } : m.dealerDetails,
          };
          try {
            updateDoc(doc(db, 'users', m.uid), {
              referralCode: updatedMembers[i].referralCode,
              ...(updatedMembers[i].dealerDetails ? { dealerDetails: updatedMembers[i].dealerDetails } : {}),
              updatedAt: new Date().toISOString()
            }).catch(() => {});
          } catch {}
        }

        const rIdx = updatedResellers.findIndex(r => r.uid === m.uid);
        if (rIdx >= 0 && updatedResellers[rIdx].referralCode !== dealerCode) {
          updatedResellers[rIdx] = { ...updatedResellers[rIdx], referralCode: dealerCode };
        }
      } else {
        const originalCode = (m.referralCode || '').trim().toUpperCase();
        let memberCode = originalCode;
        if (!memberCode || (usedCodes.has(memberCode) && usedCodes.get(memberCode) !== m.uid)) {
          memberCode = generateFresh('AURA-REF');
          fixedUsersCount++;
        }
        usedCodes.set(memberCode, m.uid);
        if (memberCode !== originalCode) {
          updatedMembers[i] = { ...m, referralCode: memberCode };
          try {
            updateDoc(doc(db, 'users', m.uid), {
              referralCode: memberCode,
              updatedAt: new Date().toISOString()
            }).catch(() => {});
          } catch {}
        }
      }
    }

    saveLocalResellers(updatedResellers, fixedDealersCount === 0);
    localStorage.setItem(STORAGE_MEMBERS_KEY, JSON.stringify(updatedMembers));

    try {
      const activeRaw = localStorage.getItem('aurabio_active_session_v1');
      if (activeRaw) {
        const active = JSON.parse(activeRaw);
        if (active && active.uid) {
          const fresh = updatedMembers.find(m => m.uid === active.uid);
          if (fresh && fresh.referralCode !== active.referralCode) {
            localStorage.setItem('aurabio_active_session_v1', JSON.stringify(fresh));
            window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: fresh }));
          }
        }
      }
    } catch {}

    try {
      const activeResRaw = localStorage.getItem(STORAGE_ACTIVE_RESELLER_SESSION_KEY);
      if (activeResRaw) {
        const activeRes = JSON.parse(activeResRaw);
        if (activeRes && activeRes.uid) {
          const freshRes = updatedResellers.find(r => r.uid === activeRes.uid);
          if (freshRes && freshRes.referralCode !== activeRes.referralCode) {
            setActiveResellerSession(freshRes);
          }
        }
      }
    } catch {}

    return { fixedDealersCount, fixedUsersCount };
  } catch (err) {
    console.warn('ensureUniqueReferralCodesForAll notice:', err);
    return { fixedDealersCount: 0, fixedUsersCount: 0 };
  }
}

// Auto-run deduplication audit cleanly on module load in browser
if (typeof window !== 'undefined') {
  setTimeout(() => {
    ensureUniqueReferralCodesForAll().catch(() => {});
  }, 1500);
}

/**
 * Guarantee unique, persistent Reseller profile for a given logged-in Dealer user
 */
export async function getOrCreateResellerForUser(user: UserMember): Promise<Reseller | null> {
  const userUid = typeof user?.uid === 'string' ? user.uid.trim() : '';
  const userEmail = (user.email || '').trim().toLowerCase();
  const fallbackUid = userUid || (userEmail ? `LOCAL-${userEmail.replace(/[^a-z0-9]+/g, '-')}` : '');
  if (!fallbackUid || getDeletedResellerIds().has(userUid) || user.dealerStatus === 'rejected') {
    return null;
  }
  const isDealerCapable =
    user.role === 'admin' ||
    user.role === 'dealer' ||
    user.dealerStatus === 'approved' ||
    user.dealerStatus === 'pending' ||
    Boolean(user.isDealerRequested);
  if (!isDealerCapable) {
    return null;
  }
  const expectedStatus: Reseller['status'] =
    (user.role === 'admin' || (user.dealerStatus === 'approved' && user.isApproved !== false && user.isAllowed !== false)) ? 'active' : 'pending';

  // Always check Firestore canonical reseller document first when uid is present
  if (userUid) {
    try {
      const snap = await getDoc(doc(db, 'resellers', userUid));
      if (snap.exists()) {
        let remote = { ...snap.data(), uid: snap.id } as Reseller;
        if (expectedStatus === 'active' && remote.status === 'pending') {
          const syncedBalance =
            Number.isFinite(user.creditsBalance) && (remote.creditsBalance || 0) === 0
              ? user.creditsBalance!
              : remote.creditsBalance;
          remote = {
            ...remote,
            status: 'active',
            creditsBalance: syncedBalance,
            updatedAt: new Date().toISOString(),
          };
          setDoc(doc(db, 'resellers', userUid), {
            status: 'active',
            creditsBalance: syncedBalance,
            updatedAt: remote.updatedAt,
          }, { merge: true }).catch(() => {});
        }
        const localAll = getLocalResellers();
        const updatedLocal = [remote, ...localAll.filter(r => r.uid !== remote.uid)];
        saveLocalResellers(updatedLocal, true);
        setActiveResellerSession(remote);
        return remote;
      }
    } catch {
      // fall back to local / getAllResellers below
    }
  }

  // Hydrate from local cache only if remote lookup returned nothing
  const localResellers = getLocalResellers();
  const localFound = localResellers.find(r =>
    (userUid && r.uid === userUid) || (userEmail && r.email && r.email.toLowerCase() === userEmail)
  );
  if (localFound) {
    const reconciledLocal: Reseller = {
      ...localFound,
      status: expectedStatus === 'active' ? 'active' : localFound.status,
      creditsBalance:
        expectedStatus === 'active' && Number.isFinite(user.creditsBalance) && (localFound.creditsBalance || 0) === 0
          ? user.creditsBalance
          : localFound.creditsBalance,
    };
    setActiveResellerSession(reconciledLocal);
    return reconciledLocal;
  }

  const all = await getAllResellers();

  // 1. Try to find existing reseller by UID or Email
  const found = all.find(r => r.uid === userUid || (userEmail && r.email && r.email.toLowerCase() === userEmail));

  if (found) {
    if (user.dealerDetails?.referralCode && found.referralCode !== user.dealerDetails.referralCode) {
      found.referralCode = user.dealerDetails.referralCode;
    }
    setActiveResellerSession(found);
    return found;
  }

  // 2. Generate unique referral code for this dealer
  const existingCodes = all.map(r => r.referralCode).filter(Boolean);
  const finalCode = user.dealerDetails?.referralCode?.trim().toUpperCase()
    || generateUniqueReferralCode('AURA-BAYI', existingCodes);

  const newReseller: Reseller = {
    uid: fallbackUid,
    resellerName: user.dealerDetails?.companyName || user.fullName || 'Yetkili Bayi',
    email: (user.email || '').toLowerCase(),
    phone: user.dealerDetails?.whatsapp || user.phone || '05XX XXX XX XX',
    referralCode: finalCode,
    referredByCode: (user.referredByCode || '').trim().toUpperCase(),
    commissionRate: (user.dealerDetails?.commissionRate && user.dealerDetails.commissionRate > 0) ? user.dealerDetails.commissionRate : DEALER_REFERRAL_COMMISSION_RATE,
    creditsBalance: Number.isFinite(user.creditsBalance) ? user.creditsBalance! : 0,
    dealerPackageId: user.dealerPackageId || user.selectedPackage || 'pkg-101',
    bankInfo: {
      bankName: user.dealerDetails?.bankInfo?.bankName || '',
      accountHolder: user.dealerDetails?.bankInfo?.accountHolder || user.fullName,
      iban: user.dealerDetails?.bankInfo?.iban || '',
    },
    status: expectedStatus,
    totalEarnings: 0,
    paidEarnings: 0,
    pendingEarnings: 0,
    totalSalesAmount: 0,
    totalReferredUsers: 0,
    createdAt: user.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes: 'Kullanıcı hesabı üzerinden otomatik oluşturulan bayi profili',
  };

  // Save to local and Firestore
  const updatedList = [newReseller, ...all.filter(r => r.uid !== user.uid)];
  saveLocalResellers(updatedList);
  setActiveResellerSession(newReseller);

  // Update user dealerDetails if code wasn't saved before (NEVER auto-approve a pending dealer here)
  if (!user.dealerDetails?.referralCode) {
    try {
      const { saveToLocalMembersDirectory } = await import('./authManager');
      const preservedDealerStatus = user.dealerStatus || (expectedStatus === 'active' ? 'approved' : 'pending');
      const updatedUser: UserMember = {
        ...user,
        referralCode: user.referralCode || finalCode,
        dealerStatus: preservedDealerStatus,
        dealerDetails: {
          ...(user.dealerDetails || {
            companyName: user.fullName,
            phone: user.phone,
            whatsapp: user.phone,
            businessField: 'Biyo-Rezonans',
            taxNumber: 'Belirtilmedi',
            taxOffice: 'Belirtilmedi',
            address: '',
            notes: ''
          }),
          referralCode: finalCode,
          creditsBalance: newReseller.creditsBalance
        }
      };
      saveToLocalMembersDirectory(updatedUser);
      localStorage.setItem('aurabio_active_session_v1', JSON.stringify(updatedUser));
      
      if (userUid) {
        const userDocRef = doc(db, 'users', userUid);
        await setDoc(userDocRef, {
          referralCode: updatedUser.referralCode,
          dealerDetails: updatedUser.dealerDetails,
          dealerStatus: preservedDealerStatus,
        }, { merge: true });
      }
    } catch (err) {
      console.debug('User dealerDetails sync notice:', err);
    }
  }

  try {
    if (!userUid) {
      console.debug('Firestore create reseller skipped: authenticated user UID is unavailable.');
      return newReseller;
    }
    const docRef = doc(db, 'resellers', userUid);
    await setDoc(docRef, newReseller, { merge: true });
  } catch (fsErr) {
    console.warn('Firestore create reseller notice:', fsErr);
  }

  return newReseller;
}

/**
 * Get all registered members/clients referred by a specific reseller
 */
export async function getReferredUsersForReseller(
  resellerId: string, 
  referralCode?: string
): Promise<UserMember[]> {
  const result: UserMember[] = [];
  const seenUids = new Set<string>();

  try {
    const { getLocalMembersDirectory } = await import('./authManager');
    const allMembers = getLocalMembersDirectory();

    const cleanCode = (referralCode || '').trim().toUpperCase();

    // 1. Check local members
    allMembers.forEach(m => {
      if (m.uid === resellerId) return; // exclude the dealer themselves
      const matchByResellerId = m.resellerId && m.resellerId === resellerId;
      const matchByCode = cleanCode && m.referredByCode && m.referredByCode.toUpperCase() === cleanCode;
      
      if (matchByResellerId || matchByCode) {
        if (!seenUids.has(m.uid)) {
          seenUids.add(m.uid);
          result.push(m);
        }
      }
    });

    // 2. Query Firestore users collection
    try {
      const usersCol = collection(db, 'users');
      const q1 = query(usersCol, where('resellerId', '==', resellerId));
      const snap1 = await getDocs(q1);
      snap1.forEach(docSnap => {
        const u = docSnap.data() as UserMember;
        if (u.uid && u.uid !== resellerId && !seenUids.has(u.uid)) {
          seenUids.add(u.uid);
          result.push(u);
        }
      });

      if (cleanCode) {
        const q2 = query(usersCol, where('referredByCode', '==', cleanCode));
        const snap2 = await getDocs(q2);
        snap2.forEach(docSnap => {
          const u = docSnap.data() as UserMember;
          if (u.uid && u.uid !== resellerId && !seenUids.has(u.uid)) {
            seenUids.add(u.uid);
            result.push(u);
          }
        });
      }
    } catch (fsErr) {
      console.debug('Firestore get referred users notice:', fsErr);
    }
  } catch (err) {
    console.error('Error fetching referred users:', err);
  }

  return result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

/**
 * Get sub-dealers (bayiler) registered under a parent dealer.
 * A sub-dealer is any reseller whose underlying member/user document
 * was registered with the parent's referral code (or whose reseller
 * doc already carries a persisted `referredByCode`).
 */
export async function getSubResellersForReseller(reseller: Reseller): Promise<Reseller[]> {
  const parentUid = reseller?.uid || '';
  const cleanCode = (reseller?.referralCode || '').trim().toUpperCase();
  const subUids = new Set<string>();

  // 1. Local members directory (offline-friendly)
  try {
    const { getLocalMembersDirectory } = await import('./authManager');
    getLocalMembersDirectory().forEach(m => {
      const byReseller = m.resellerId && m.resellerId === parentUid;
      const byCode = cleanCode && (m.referredByCode || '').trim().toUpperCase() === cleanCode;
      if ((byReseller || byCode) && m.uid && m.uid !== parentUid) {
        subUids.add(m.uid);
      }
    });
  } catch (e) {
    console.debug('Get sub resellers local notice:', e);
  }

  // 2. Firestore users collection (members registered with the parent code)
  try {
    if (cleanCode) {
      const usersCol = collection(db, 'users');
      const snap = await getDocs(query(usersCol, where('referredByCode', '==', cleanCode)));
      snap.forEach(docSnap => {
        const uid = (docSnap.data() as UserMember)?.uid || docSnap.id;
        if (uid && uid !== parentUid) subUids.add(uid);
      });
    }
  } catch (fsErr) {
    console.debug('Firestore get sub resellers notice:', fsErr);
  }

  // 3. Filter the reseller directory to the matched sub-dealers
  const all = await getAllResellers();
  return all
    .filter(r =>
      r.uid !== parentUid &&
      (subUids.has(r.uid) || (cleanCode && (r.referredByCode || '').trim().toUpperCase() === cleanCode))
    )
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

/**
 * Record a new user referral directly to the reseller's metrics
 */
export async function recordNewUserReferral(
  resellerId?: string,
  referralCode?: string,
  newUser?: UserMember
): Promise<void> {
  try {
    let targetReseller: Reseller | null = null;
    if (resellerId) {
      targetReseller = await getResellerById(resellerId);
    }
    if (!targetReseller && referralCode) {
      targetReseller = await getResellerByCode(referralCode);
    }

    if (!targetReseller) return;

    targetReseller.totalReferredUsers = (targetReseller.totalReferredUsers || 0) + 1;
    targetReseller.updatedAt = new Date().toISOString();

    const allResellers = getLocalResellers();
    const rIdx = allResellers.findIndex(r => r.uid === targetReseller!.uid);
    if (rIdx >= 0) {
      allResellers[rIdx] = targetReseller;
      saveLocalResellers(allResellers);
    }

    try {
      const docRef = doc(db, 'resellers', targetReseller.uid);
      await setDoc(docRef, { totalReferredUsers: targetReseller.totalReferredUsers, updatedAt: targetReseller.updatedAt }, { merge: true });
    } catch (fsErr) {
      console.debug('Firestore record user referral notice:', fsErr);
    }
  } catch (err) {
    console.debug('Record new user referral notice:', err);
  }
}

/**
 * Register / Create a new Reseller
 */
export async function registerNewReseller(data: {
  resellerName: string;
  email: string;
  phone: string;
  customReferralCode?: string;
  commissionRate?: number;
  bankInfo?: Partial<BankInfo>;
  notes?: string;
}): Promise<{ success: boolean; message: string; reseller?: Reseller }> {
  try {
    const cleanName = data.resellerName.trim();
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPhone = data.phone.trim();

    if (!cleanName || !cleanEmail || !cleanPhone) {
      return { success: false, message: 'Lütfen Bayi Adı, E-posta ve Telefon alanlarını eksiksiz doldurunuz.' };
    }

    const all = await getAllResellers();

    // Check duplicate email
    if (all.some(r => r.email && r.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'Bu e-posta adresi ile zaten kayıtlı bir bayi bulunmaktadır.' };
    }

    // Referral code determination
    let finalCode = (data.customReferralCode || '').trim().toUpperCase();
    if (!finalCode) {
      finalCode = generateUniqueReferralCode();
    } else {
      if (!finalCode.startsWith('AURA-') && !finalCode.startsWith('BAYI-')) {
        finalCode = `AURA-${finalCode}`;
      }
    }

    // Check duplicate code
    if (all.some(r => r.referralCode && r.referralCode.toUpperCase() === finalCode)) {
      finalCode = generateUniqueReferralCode();
    }

    const uid = 'RESELLER-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const storedCode = getStoredReferralCode() || '';
    const newReseller: Reseller = {
      uid,
      resellerName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      referralCode: finalCode,
      referredByCode: storedCode,
      commissionRate: (data.commissionRate !== undefined && data.commissionRate > 0) ? data.commissionRate : DEALER_REFERRAL_COMMISSION_RATE,
      bankInfo: {
        bankName: data.bankInfo?.bankName || '',
        accountHolder: data.bankInfo?.accountHolder || cleanName,
        iban: data.bankInfo?.iban || '',
      },
      status: 'pending',
      totalEarnings: 0,
      paidEarnings: 0,
      pendingEarnings: 0,
      totalSalesAmount: 0,
      totalReferredUsers: 0,
      creditsBalance: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: data.notes || 'Sistem üzerinden yeni bayi başvurusu (Yönetici Onayı Bekliyor)',
    };

    // Save locally
    const updatedList = [newReseller, ...all];
    saveLocalResellers(updatedList);
    setActiveResellerSession(newReseller);

    // Save matching pending UserMember so Admin Panel ("Üye & Ödeme Onayları" + "Bayi Başvuruları") always sees it
    try {
      const { saveToLocalMembersDirectory } = await import('./authManager');
      const nowIso = new Date().toISOString();
      const pendingMember: any = {
        uid,
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        passwordHash: '',
        role: 'dealer',
        isAllowed: false,
        isApproved: false,
        expiryDate: null,
        selectedPackage: 'pkg-101',
        dealerPackageId: 'pkg-101',
        demoUsed: false,
        cart: [],
        paymentStatus: 'PENDING',
        createdAt: nowIso,
        referralCode: finalCode,
        referredByCode: storedCode || undefined,
        isDealerRequested: true,
        dealerStatus: 'pending',
        creditsBalance: 0,
        dealerDetails: {
          companyName: cleanName,
          taxNumber: 'Belirtilmedi',
          taxOffice: 'Belirtilmedi',
          businessField: 'Biyo-Rezonans & Frekans Merkezi',
          whatsapp: cleanPhone,
          address: '',
          notes: data.notes || 'Bayi Paneli üzerinden başvuru',
          appliedAt: nowIso,
          referralCode: finalCode,
          commissionRate: newReseller.commissionRate,
          creditsBalance: 0,
        },
      };
      saveToLocalMembersDirectory(pendingMember);
      await setDoc(doc(db, 'users', uid), pendingMember, { merge: true }).catch(() => {});
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('aurabio_members_updated'));
      }
    } catch (memberErr) {
      console.debug('Pending member mirror notice:', memberErr);
    }

    // Save to Firestore
    try {
      const docRef = doc(db, 'resellers', uid);
      await setDoc(docRef, newReseller);
    } catch (fsErr) {
      console.warn('Firestore reseller save notice:', fsErr);
    }

    // Automatically create registration digital invoice for this dealer
    try {
      const { ensureRegistrationInvoiceForDealer } = await import('./invoiceManager');
      await ensureRegistrationInvoiceForDealer({
        uid,
        fullName: cleanName,
        companyName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        referralCode: finalCode,
        packageId: 'pkg-101',
        status: 'issued',
        paymentReference: `Bayi Paneli Başvurusu #${uid}`,
      });
    } catch (invErr) {
      console.debug('Reseller registration invoice notice:', invErr);
    }

    return {
      success: true,
      message: `Bayilik başvurunuz alındı ve yönetici onayına gönderildi! Referans Kodunuz: ${finalCode}`,
      reseller: newReseller
    };
  } catch (err: any) {
    console.error('Register reseller error:', err);
    return { success: false, message: err?.message || 'Bayi kaydı sırasında bir hata oluştu.' };
  }
}

/**
 * Update Reseller Bank Information (IBAN, Bank Name, Account Holder)
 */
export async function updateResellerBankInfo(
  resellerId: string,
  bankInfo: BankInfo
): Promise<{ success: boolean; message: string; reseller?: Reseller }> {
  try {
    const all = await getAllResellers();
    const idx = all.findIndex(r => r.uid === resellerId);
    if (idx === -1) {
      return { success: false, message: 'Bayi kaydı bulunamadı.' };
    }

    const updatedReseller: Reseller = {
      ...all[idx],
      bankInfo: {
        bankName: (bankInfo.bankName || '').trim(),
        accountHolder: (bankInfo.accountHolder || '').trim(),
        iban: (bankInfo.iban || '').trim(),
      },
      updatedAt: new Date().toISOString(),
    };

    all[idx] = updatedReseller;
    saveLocalResellers(all);

    const activeSession = getActiveResellerSession();
    if (activeSession && activeSession.uid === resellerId) {
      setActiveResellerSession(updatedReseller);
    }

    // Save to Firestore
    try {
      const docRef = doc(db, 'resellers', resellerId);
      await setDoc(docRef, { bankInfo: updatedReseller.bankInfo, updatedAt: updatedReseller.updatedAt }, { merge: true });
    } catch (fsErr) {
      console.warn('Firestore update bank info notice:', fsErr);
    }

    return {
      success: true,
      message: 'Banka ve IBAN hesap bilgileriniz başarıyla güncellendi.',
      reseller: updatedReseller
    };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Banka bilgileri güncellenirken hata oluştu.' };
  }
}

/**
 * Admin: Save or update full reseller settings (Commission rate, status, etc.)
 */
export async function adminSaveReseller(reseller: Reseller): Promise<boolean> {
  try {
    const resellerUid = typeof reseller?.uid === 'string' ? reseller.uid.trim() : '';
    if (!resellerUid) {
      console.warn('Admin save reseller skipped: reseller UID is unavailable.');
      return false;
    }
    unmarkResellerAsDeleted(resellerUid);
    const all = await getAllResellers();
    const idx = all.findIndex(r => r.uid === reseller.uid);
    let updatedList: Reseller[];

    const dataToSave: Reseller = {
      ...reseller,
      updatedAt: new Date().toISOString()
    };

    if (idx >= 0) {
      updatedList = [...all];
      updatedList[idx] = dataToSave;
    } else {
      updatedList = [dataToSave, ...all];
    }

    saveLocalResellers(updatedList);

    try {
      const docRef = doc(db, 'resellers', resellerUid);
      await setDoc(docRef, dataToSave, { merge: true });
    } catch (fsErr) {
      console.warn('Admin save reseller Firestore notice:', fsErr);
    }

    return true;
  } catch (err) {
    console.error('Admin save reseller error:', err);
    return false;
  }
}

/**
 * Admin: Delete Reseller completely (directory, active reseller session, Firestore doc, and member dealer flags)
 */
export async function adminDeleteReseller(resellerId: string): Promise<boolean> {
  try {
    markResellerAsDeleted(resellerId);

    const updated = getLocalResellers().filter(r => r.uid !== resellerId);
    saveLocalResellers(updated);

    const active = getActiveResellerSession();
    if (active && active.uid === resellerId) {
      setActiveResellerSession(null);
    }

    // Revoke dealer flags on the linked member locally so fallback lists never recreate the deleted reseller
    try {
      const { getLocalMembersDirectory, saveToLocalMembersDirectory, getActiveMemberSession } = await import('./authManager');
      const members = getLocalMembersDirectory();
      const matched = members.find(m => m.uid === resellerId);
      if (matched) {
        const demoted: UserMember = {
          ...matched,
          role: matched.role === 'admin' ? 'admin' : 'member',
          isDealerRequested: false,
          dealerStatus: 'rejected',
          isApproved: false,
          dealerDetails: undefined,
        };
        saveToLocalMembersDirectory(demoted);
        const activeMember = getActiveMemberSession();
        if (activeMember && activeMember.uid === resellerId && typeof window !== 'undefined') {
          localStorage.setItem('aurabio_active_session_v1', JSON.stringify(demoted));
          window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: demoted }));
        }
      }
    } catch {
      // non-blocking
    }

    // Delete Firestore reseller document and safely strip dealer flags if user doc still exists
    try {
      await deleteDoc(doc(db, 'resellers', resellerId));
    } catch (fsErr) {
      console.warn('Admin delete reseller Firestore notice:', fsErr);
    }

    try {
      const userRef = doc(db, 'users', resellerId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const userData = userSnap.data() as UserMember;
        await updateDoc(userRef, {
          role: userData?.role === 'admin' ? 'admin' : 'member',
          isDealerRequested: false,
          dealerStatus: 'rejected',
          isApproved: false,
          dealerDetails: null,
          updatedAt: new Date().toISOString()
        });
      }
    } catch {
      // non-blocking
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
      window.dispatchEvent(new CustomEvent('aurabio_members_updated'));
    }

    return true;
  } catch (err) {
    console.error('Admin delete reseller error:', err);
    return false;
  }
}

/**
 * Generate Shareable Referral Link URL
 */
export function generateReferralLink(referralCode: string): string {
  if (typeof window === 'undefined') {
    return `https://akngroupfrekans.web.app/?ref=${encodeURIComponent(referralCode)}`;
  }
  const origin = window.location.origin;
  return `${origin}/?ref=${encodeURIComponent(referralCode)}`;
}

/**
 * 1. Generate Business Presentation Link
 * Opens the interactive presentation catalog with this dealer's code locked
 */
export function generateBusinessPresentationLink(referralCode: string): string {
  if (typeof window === 'undefined') {
    return `https://akngroupfrekans.web.app/?view=presentation&ref=${encodeURIComponent(referralCode)}`;
  }
  const origin = window.location.origin;
  return `${origin}/?view=presentation&ref=${encodeURIComponent(referralCode)}`;
}

/**
 * 2. Generate Technical Report & Scientific Documentation Link
 * Opens the technical biophysical whitepaper and specification report
 */
export function generateTechnicalReportLink(referralCode: string): string {
  if (typeof window === 'undefined') {
    return `https://akngroupfrekans.web.app/?view=technical&ref=${encodeURIComponent(referralCode)}`;
  }
  const origin = window.location.origin;
  return `${origin}/?view=technical&ref=${encodeURIComponent(referralCode)}`;
}

/**
 * 3. Generate Direct Registration Link with Locked Dealer
 * Opens AuthModal directly in registration mode with dealer locked
 */
export function generateRegisterLink(referralCode: string): string {
  if (typeof window === 'undefined') {
    return `https://akngroupfrekans.web.app/?view=register&ref=${encodeURIComponent(referralCode)}`;
  }
  const origin = window.location.origin;
  return `${origin}/?view=register&ref=${encodeURIComponent(referralCode)}`;
}

/**
 * 4. Generate Digital Business Card & QR Code Page Link
 * Opens the personalized digital business card for this dealer
 */
export function generateBusinessCardLink(referralCode: string): string {
  if (typeof window === 'undefined') {
    return `https://akngroupfrekans.web.app/?view=card&ref=${encodeURIComponent(referralCode)}`;
  }
  const origin = window.location.origin;
  return `${origin}/?view=card&ref=${encodeURIComponent(referralCode)}`;
}

/**
 * Generate Comprehensive Bulk Share Text containing all marketing links
 */
export function generateBulkMarketingMessage(
  referralCode: string, 
  resellerName = 'AuraBio Yetkili Bayisi',
  phone = ''
): string {
  const cardLink = generateBusinessCardLink(referralCode);
  const regLink = generateRegisterLink(referralCode);
  const presLink = generateBusinessPresentationLink(referralCode);
  const techLink = generateTechnicalReportLink(referralCode);

  return `🌟 *AuraBio Frekans & Biyo-Rezonans Teknolojileri*
━━━━━━━━━━━━━━━━━━━━
🏢 *Yetkili Bayi / Temsilci:* ${resellerName}
🔑 *Özel Bayi Referans Kodu:* ${referralCode}${phone ? `\n📞 *İletişim / WhatsApp:* ${phone}` : ''}
━━━━━━━━━━━━━━━━━━━━

Aşağıdaki resmi bağlantılar üzerinden canlı frekans sistemini inceleyebilir, demo başlatabilir veya bayiliğimize doğrudan kayıt olabilirsiniz:

🪪 *Dijital Kartvizitim & Karekodum:*
🔗 ${cardLink}

📝 *Doğrudan Üye & Bayi Kayıt Ekranı:*
🔗 ${regLink}

📊 *İş & Ürün Sunum Raporu (Katalog):*
🔗 ${presLink}

🔬 *Teknik Rapor & Frekans Dökümantasyonu:*
🔗 ${techLink}

✨ *30 Dakikalık Ücretsiz Canlı Demoyu Hemen Deneyimleyin!*`;
}

/**
 * Generate WhatsApp Ready Share Link for generic or custom text
 */
export function generateWhatsAppShareUrl(referralCode: string, resellerName = 'AuraBio Bayisi'): string {
  const link = generateReferralLink(referralCode);
  const text = encodeURIComponent(
    `🌟 Merhaba! AuraBio Frekans, Canlı Aura Spektrometresi ve Biyo-Rezonans sistemini benim özel referans bağlantımla hemen deneyimleyin:\n\n🔗 Bağlantı: ${link}\n\n🎁 Özel Davet Kodum: ${referralCode}\n\nSisteme kayıt olarak 30 dakikalık canlı demo veya avantajlı frekans paketlerinden hemen yararlanabilirsiniz.`
  );
  return `https://wa.me/?text=${text}`;
}

/**
 * Generate WhatsApp URL with pre-encoded message
 */
export function generateWhatsAppUrlForMessage(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/**
 * Generate Telegram Ready Share Link
 */
export function generateTelegramShareUrl(referralCode: string): string {
  const link = generateReferralLink(referralCode);
  const text = encodeURIComponent(`AuraBio Frekans ve Biyo-Rezonans Sistemi Özel Davet Bağlantısı (${referralCode})`);
  return `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${text}`;
}

/**
 * Generate Telegram URL with pre-encoded message
 */
export function generateTelegramUrlForMessage(message: string, url?: string): string {
  const targetUrl = url || (typeof window !== 'undefined' ? window.location.origin : '');
  return `https://t.me/share/url?url=${encodeURIComponent(targetUrl)}&text=${encodeURIComponent(message)}`;
}

/**
 * Recalculate a reseller's financial totals authoritatively from their commission transactions
 */
export async function recalculateResellerEarningsFromCommissions(
  resellerId: string,
  allCommissionsOverride?: CommissionTransaction[]
): Promise<Reseller | null> {
  if (!resellerId) return null;
  try {
    const comms = allCommissionsOverride
      ? allCommissionsOverride.filter(c => c.resellerId === resellerId)
      : await getCommissionsForReseller(resellerId);

    const round2 = (v: number) => Math.round(v * 100) / 100;
    const paidEarnings = round2(
      comms
        .filter(c => c.status === 'paid')
        .reduce((sum, c) => sum + (Number(c.commissionAmount) || 0), 0)
    );
    const pendingEarnings = round2(
      comms
        .filter(c => c.status === 'approved')
        .reduce((sum, c) => sum + (Number(c.commissionAmount) || 0), 0)
    );
    const totalEarnings = round2(paidEarnings + pendingEarnings);
    const totalSalesAmount = round2(
      comms
        .filter(c => c.status === 'approved' || c.status === 'paid')
        .reduce((sum, c) => sum + (Number(c.amount) || 0), 0)
    );

    const allResellers = await getAllResellers();
    const idx = allResellers.findIndex(r => r.uid === resellerId);
    if (idx === -1) return null;

    const nowIso = new Date().toISOString();
    const updatedReseller: Reseller = {
      ...allResellers[idx],
      paidEarnings,
      pendingEarnings,
      totalEarnings,
      totalSalesAmount,
      updatedAt: nowIso,
    };

    allResellers[idx] = updatedReseller;
    saveLocalResellers(allResellers);

    const active = getActiveResellerSession();
    if (active && active.uid === resellerId) {
      setActiveResellerSession(updatedReseller);
    }

    try {
      await setDoc(
        doc(db, 'resellers', resellerId),
        { paidEarnings, pendingEarnings, totalEarnings, totalSalesAmount, updatedAt: nowIso },
        { merge: true }
      );
    } catch (fsErr) {
      console.debug('Firestore recalculate reseller earnings notice:', fsErr);
    }

    return updatedReseller;
  } catch (err) {
    console.warn('recalculateResellerEarningsFromCommissions notice:', err);
    return null;
  }
}

/**
 * Core %40 Dealer-Adds-Dealer Commission Engine (Idempotent)
 * Triggered whenever a dealer adds a new dealer (directly or via invite link + dealer choice)
 * or when a referred dealer's initial package / subsequent package order is approved.
 */
export async function recordDealerReferralCommission(params: {
  buyerUid: string;
  buyerName: string;
  buyerEmail?: string;
  buyerPackageId?: string;
  packageName: string;
  amount: number;
  orderId: string;
  sponsorResellerId?: string;
  referredByCode?: string;
  status?: 'pending' | 'approved';
  commissionType?: 'dealer_referral' | 'dealer_order' | 'manual_adjustment';
  notes?: string;
}): Promise<CommissionTransaction | null> {
  try {
    const cleanAmount = Math.round((Number(params.amount) || 0) * 100) / 100;
    if (cleanAmount <= 0 || !params.buyerUid || !params.orderId) return null;

    const cleanCode = (params.referredByCode || '').trim().toUpperCase();
    const cleanSponsorId = (params.sponsorResellerId || '').trim();
    if (!cleanSponsorId && (!cleanCode || cleanCode === 'DIRECT_CENTRAL')) {
      return null;
    }

    // Resolve sponsor reseller (skip self-referral)
    let sponsor: Reseller | null = null;
    if (cleanSponsorId && cleanSponsorId !== params.buyerUid && cleanSponsorId !== 'DIRECT_CENTRAL') {
      sponsor = await getResellerById(cleanSponsorId);
    }
    if ((!sponsor || sponsor.uid === params.buyerUid) && cleanCode) {
      const byCode = await getResellerByCode(cleanCode);
      if (byCode && byCode.uid !== params.buyerUid) {
        sponsor = byCode;
      }
    }

    if (!sponsor || sponsor.uid === params.buyerUid) return null;

    const rate =
      typeof sponsor.commissionRate === 'number' && sponsor.commissionRate > 0
        ? sponsor.commissionRate
        : DEALER_REFERRAL_COMMISSION_RATE;
    const commissionAmount = Math.round(((cleanAmount * rate) / 100) * 100) / 100;
    const transactionId = `COMM-${params.orderId}`;
    const targetStatus: 'pending' | 'approved' = params.status || 'approved';
    const nowIso = new Date().toISOString();

    const existingAll = await getAllCommissionsAdmin();
    const existingTx = existingAll.find(c => c.transactionId === transactionId);

    // If commission already exists:
    if (existingTx) {
      // Promote pending -> approved when admin approves the dealer/order
      if (existingTx.status === 'pending' && targetStatus === 'approved') {
        await adminUpdateCommissionStatus(
          transactionId,
          'approved',
          params.notes || existingTx.notes
        );
        const refreshed = await getAllCommissionsAdmin();
        return refreshed.find(c => c.transactionId === transactionId) || existingTx;
      }
      // Already approved/paid/rejected -> do not double-credit!
      return existingTx;
    }

    const txRecord: CommissionTransaction = {
      transactionId,
      resellerId: sponsor.uid,
      sponsorUid: sponsor.uid,
      resellerName: sponsor.resellerName || sponsor.fullName || 'Yetkili Bayi',
      referralCode: sponsor.referralCode || cleanCode,
      userId: maskUserId(params.buyerUid),
      buyerUid: params.buyerUid,
      buyerName: params.buyerName,
      buyerEmail: params.buyerEmail || '',
      buyerPackageId: params.buyerPackageId || '',
      orderId: params.orderId,
      packageName: params.packageName,
      amount: cleanAmount,
      commissionRate: rate,
      rate,
      commissionAmount,
      commissionType: params.commissionType || 'dealer_referral',
      status: targetStatus,
      createdAt: nowIso,
      notes:
        params.notes ||
        `Bayi Ekleme (%${rate}) Komisyonu — Eklenen Bayi: ${params.buyerName}`,
    };

    // Persist atomically in Firestore (with idempotency check inside transaction)
    try {
      const commRef = doc(db, 'commissions', transactionId);
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(commRef);
        if (snap.exists()) {
          const remote = snap.data() as CommissionTransaction;
          if (remote.status === 'pending' && targetStatus === 'approved') {
            await transaction.set(
              commRef,
              {
                status: 'approved',
                notes: txRecord.notes,
                updatedAt: nowIso,
              },
              { merge: true }
            );
          }
          return;
        }
        await transaction.set(commRef, txRecord);
      });
    } catch (fsErr) {
      console.warn('Firestore recordDealerReferralCommission notice (saved locally):', fsErr);
    }

    // Mirror locally and recalculate sponsor balances authoritatively
    const latestAll = await getAllCommissionsAdmin();
    const updatedList = [
      txRecord,
      ...latestAll.filter(c => c.transactionId !== transactionId),
    ];
    saveLocalCommissions(updatedList);

    await recalculateResellerEarningsFromCommissions(sponsor.uid, updatedList);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aurabio_commissions_updated'));
      window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
    }

    return txRecord;
  } catch (err) {
    console.error('recordDealerReferralCommission error:', err);
    return null;
  }
}

/**
 * Promote any pending commissions for a buyer UID to approved (e.g. when Admin approves a pending member/cart)
 */
export async function approvePendingCommissionsForBuyer(buyerUid: string): Promise<number> {
  if (!buyerUid) return 0;
  try {
    const all = await getAllCommissionsAdmin();
    const targets = all.filter(c => c.buyerUid === buyerUid && c.status === 'pending');
    let count = 0;
    for (const c of targets) {
      const ok = await adminUpdateCommissionStatus(c.transactionId, 'approved', c.notes);
      if (ok) count++;
    }
    return count;
  } catch (err) {
    console.debug('approvePendingCommissionsForBuyer notice:', err);
    return 0;
  }
}

export async function recordCommissionForOrder(
  order: MemberOrder,
  user: UserMember
): Promise<CommissionTransaction | null> {
  if (!order || !user) return null;
  const isDealer = user.role === 'dealer' || user.isDealerRequested || user.dealerStatus === 'approved';
  if (!isDealer) return null;
  if (!user.resellerId && !user.referredByCode) return null;
  return recordDealerReferralCommission({
    buyerUid: user.uid,
    buyerName: user.dealerDetails?.companyName || user.fullName,
    buyerEmail: user.email,
    buyerPackageId: order.packageId,
    packageName: order.packageName,
    amount: order.amount,
    orderId: order.id,
    sponsorResellerId: user.resellerId,
    referredByCode: user.referredByCode,
    status: order.paymentStatus === 'PAID' ? 'approved' : 'pending',
    commissionType: 'dealer_order',
  });
}

/**
 * Get commissions for a specific reseller (with strict user privacy)
 */
export async function getCommissionsForReseller(resellerId: string): Promise<CommissionTransaction[]> {
  const localList = getLocalCommissions().filter(c => c.resellerId === resellerId);

  try {
    const colRef = collection(db, 'commissions');
    const q = query(colRef, where('resellerId', '==', resellerId));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const map = new Map<string, CommissionTransaction>();
      localList.forEach(c => map.set(c.transactionId, c));
      snap.forEach(d => {
        const item = { ...d.data(), transactionId: (d.data() as any).transactionId || d.id } as CommissionTransaction;
        if (item.transactionId) map.set(item.transactionId, item);
      });
      return Array.from(map.values()).sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }
  } catch (err) {
    console.debug('Firestore get commissions notice:', err);
  }

  return localList.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

/**
 * Admin: Get all commissions across all resellers
 */
export async function getAllCommissionsAdmin(): Promise<CommissionTransaction[]> {
  const deletedIds = getDeletedCommissionIds();
  const map = new Map<string, CommissionTransaction>();

  try {
    const colRef = collection(db, 'commissions');
    const snap = await getDocs(colRef);
    const cloudList: CommissionTransaction[] = [];
    snap.forEach(d => {
      const item = { ...d.data(), transactionId: (d.data() as any).transactionId || d.id } as CommissionTransaction;
      if (item.transactionId && !deletedIds.has(item.transactionId) && !LEGACY_MOCK_COMMISSION_IDS.has(item.transactionId)) {
        cloudList.push(item);
      }
    });
    cloudList.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    if (!snap.metadata.fromCache) {
      saveLocalCommissions(cloudList, true);
      return cloudList;
    }

    getLocalCommissions().forEach(c => {
      if (!deletedIds.has(c.transactionId)) map.set(c.transactionId, c);
    });
    cloudList.forEach(c => map.set(c.transactionId, c));
  } catch (err) {
    console.debug('Admin get all commissions notice:', err);
    getLocalCommissions().forEach(c => {
      if (!deletedIds.has(c.transactionId)) map.set(c.transactionId, c);
    });
  }

  const list = Array.from(map.values()).sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  saveLocalCommissions(list, true);
  return list;
}

export function subscribeToCommissionsAdmin(onList: (list: CommissionTransaction[]) => void): Unsubscribe {
  const emitLocal = () => {
    const local = getLocalCommissions().sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    onList(local);
  };
  emitLocal();

  const handleLocal = () => emitLocal();
  window.addEventListener('aurabio_commissions_updated', handleLocal);
  window.addEventListener('storage', handleLocal);

  try {
    const colRef = collection(db, 'commissions');
    const unsub = onSnapshot(colRef, (snap) => {
      const deletedIds = getDeletedCommissionIds();
      const cloudList: CommissionTransaction[] = [];
      snap.forEach(d => {
        const item = { ...d.data(), transactionId: (d.data() as any).transactionId || d.id } as CommissionTransaction;
        if (item.transactionId && !deletedIds.has(item.transactionId) && !LEGACY_MOCK_COMMISSION_IDS.has(item.transactionId)) {
          cloudList.push(item);
        }
      });
      cloudList.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      if (!snap.metadata.fromCache) {
        saveLocalCommissions(cloudList, true);
        onList(cloudList);
      } else if (cloudList.length > 0) {
        onList(cloudList);
      }
    });
    return () => {
      window.removeEventListener('aurabio_commissions_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
      unsub();
    };
  } catch {
    return () => {
      window.removeEventListener('aurabio_commissions_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
    };
  }
}

/**
 * Admin: Update commission status (e.g. approve, mark as paid, reject)
 */
export async function adminUpdateCommissionStatus(
  transactionId: string,
  newStatus: 'pending' | 'approved' | 'paid' | 'rejected',
  notes?: string
): Promise<boolean> {
  try {
    const all = await getAllCommissionsAdmin();
    const idx = all.findIndex(c => c.transactionId === transactionId);
    if (idx === -1) return false;

    const comm = { ...all[idx] };
    comm.status = newStatus;
    if (notes !== undefined) comm.notes = notes;
    if (newStatus === 'paid') {
      comm.paidAt = new Date().toISOString();
    } else if (newStatus === 'pending' || newStatus === 'approved') {
      delete comm.paidAt;
    }

    all[idx] = comm;
    saveLocalCommissions(all);

    try {
      const docRef = doc(db, 'commissions', transactionId);
      await setDoc(docRef, comm, { merge: true });
    } catch (fsErr) {
      console.warn('Firestore update commission status notice:', fsErr);
    }

    await recalculateResellerEarningsFromCommissions(comm.resellerId, all);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aurabio_commissions_updated'));
      window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
    }

    return true;
  } catch (err) {
    console.error('Update commission status error:', err);
    return false;
  }
}

/**
 * Admin: Edit commission record details (rate, amount, status, notes)
 */
export async function adminUpdateCommissionRecord(
  transactionId: string,
  updates: {
    commissionRate?: number;
    commissionAmount?: number;
    amount?: number;
    status?: 'pending' | 'approved' | 'paid' | 'rejected';
    notes?: string;
  }
): Promise<boolean> {
  try {
    const all = await getAllCommissionsAdmin();
    const idx = all.findIndex(c => c.transactionId === transactionId);
    if (idx === -1) return false;

    const prev = all[idx];
    const nextStatus = updates.status ?? prev.status;
    const nextAmount = updates.amount !== undefined ? Math.max(0, Number(updates.amount) || 0) : prev.amount;
    const nextRate = updates.commissionRate !== undefined ? Math.max(0, Math.min(100, Number(updates.commissionRate) || 0)) : prev.commissionRate;
    const nextCommAmount =
      updates.commissionAmount !== undefined
        ? Math.max(0, Math.round((Number(updates.commissionAmount) || 0) * 100) / 100)
        : Math.round(((nextAmount * nextRate) / 100) * 100) / 100;

    const updated: CommissionTransaction = {
      ...prev,
      amount: nextAmount,
      commissionRate: nextRate,
      rate: nextRate,
      commissionAmount: nextCommAmount,
      status: nextStatus,
      notes: updates.notes !== undefined ? updates.notes : prev.notes,
      paidAt: nextStatus === 'paid' ? (prev.paidAt || new Date().toISOString()) : undefined,
    };

    all[idx] = updated;
    saveLocalCommissions(all);

    try {
      await setDoc(doc(db, 'commissions', transactionId), updated, { merge: true });
    } catch (fsErr) {
      console.warn('Firestore update commission record notice:', fsErr);
    }

    await recalculateResellerEarningsFromCommissions(updated.resellerId, all);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aurabio_commissions_updated'));
      window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
    }

    return true;
  } catch (err) {
    console.error('adminUpdateCommissionRecord error:', err);
    return false;
  }
}

/**
 * Admin: Delete a commission transaction and recalculate sponsor balances
 */
export async function adminDeleteCommissionRecord(transactionId: string): Promise<boolean> {
  try {
    markCommissionAsDeleted(transactionId);
    const localAll = getLocalCommissions();
    const target = localAll.find(c => c.transactionId === transactionId);
    const remaining = localAll.filter(c => c.transactionId !== transactionId);
    saveLocalCommissions(remaining);

    try {
      await deleteDoc(doc(db, 'commissions', transactionId));
    } catch (fsErr) {
      console.warn('Firestore delete commission notice:', fsErr);
    }

    if (target?.resellerId) {
      await recalculateResellerEarningsFromCommissions(target.resellerId, remaining);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aurabio_commissions_updated'));
      window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
    }

    return true;
  } catch (err) {
    console.error('adminDeleteCommissionRecord error:', err);
    return false;
  }
}

/**
 * Admin: Manually issue a %40 (or custom) dealer commission entry
 */
export async function adminCreateManualCommission(params: {
  resellerId: string;
  buyerName: string;
  packageName: string;
  amount: number;
  commissionRate?: number;
  status?: 'pending' | 'approved' | 'paid';
  notes?: string;
}): Promise<CommissionTransaction | null> {
  try {
    const sponsor = await getResellerById(params.resellerId);
    if (!sponsor) return null;

    const rate =
      params.commissionRate !== undefined && params.commissionRate >= 0
        ? params.commissionRate
        : DEALER_REFERRAL_COMMISSION_RATE;
    const cleanAmount = Math.max(0, Math.round((Number(params.amount) || 0) * 100) / 100);
    const commissionAmount = Math.round(((cleanAmount * rate) / 100) * 100) / 100;
    const orderId = `MAN-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const transactionId = `COMM-${orderId}`;
    const nowIso = new Date().toISOString();
    const status = params.status || 'approved';

    const tx: CommissionTransaction = {
      transactionId,
      resellerId: sponsor.uid,
      sponsorUid: sponsor.uid,
      resellerName: sponsor.resellerName || sponsor.fullName || 'Yetkili Bayi',
      referralCode: sponsor.referralCode || '',
      userId: 'YÖNETİCİ-MANUEL',
      buyerName: params.buyerName || 'Eklenen Bayi',
      orderId,
      packageName: params.packageName || 'Manuel Bayi Ekleme Primi',
      amount: cleanAmount,
      commissionRate: rate,
      rate,
      commissionAmount,
      commissionType: 'manual_adjustment',
      status,
      createdAt: nowIso,
      ...(status === 'paid' ? { paidAt: nowIso } : {}),
      notes: params.notes || `Yönetici tarafından tanımlanan %${rate} bayi komisyonu`,
    };

    const all = await getAllCommissionsAdmin();
    const updatedList = [tx, ...all];
    saveLocalCommissions(updatedList);

    try {
      await setDoc(doc(db, 'commissions', transactionId), tx);
    } catch (fsErr) {
      console.warn('Firestore manual commission notice:', fsErr);
    }

    await recalculateResellerEarningsFromCommissions(sponsor.uid, updatedList);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aurabio_commissions_updated'));
      window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
    }

    return tx;
  } catch (err) {
    console.error('adminCreateManualCommission error:', err);
    return null;
  }
}

/**
 * Active Reseller Session helpers
 */
export function getActiveResellerSession(): Reseller | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE_RESELLER_SESSION_KEY);
    if (!raw) return null;
    const res = JSON.parse(raw) as Partial<Reseller>;
    const uid = typeof res.uid === 'string' ? res.uid.trim() : '';
    const email = typeof res.email === 'string' ? res.email.trim().toLowerCase() : '';
    if (!uid && !email) {
      localStorage.removeItem(STORAGE_ACTIVE_RESELLER_SESSION_KEY);
      return null;
    }

    // Keep valid sessions across reloads; legacy IDs are allowed until the canonical
    // Firestore profile has been hydrated instead of forcing an automatic logout.
    const normalized = { ...res, uid: uid || `LOCAL-${email.replace(/[^a-z0-9]+/g, '-')}`, email } as Reseller;
    localStorage.setItem(STORAGE_ACTIVE_RESELLER_SESSION_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    return null;
  }
}

export function setActiveResellerSession(reseller: Reseller | null): void {
  if (typeof window === 'undefined') return;
  try {
    const prevRaw = localStorage.getItem(STORAGE_ACTIVE_RESELLER_SESSION_KEY);
    const nextRaw = reseller ? JSON.stringify(reseller) : null;
    
    // Skip redundant updates to prevent infinite event loops
    if (prevRaw === nextRaw) {
      return;
    }

    if (!reseller) {
      localStorage.removeItem(STORAGE_ACTIVE_RESELLER_SESSION_KEY);
    } else {
      localStorage.setItem(STORAGE_ACTIVE_RESELLER_SESSION_KEY, nextRaw!);
    }

    // Safely dispatch asynchronously so listener exceptions don't throw uncaught errors
    setTimeout(() => {
      try {
        window.dispatchEvent(new CustomEvent('aurabio_reseller_session_updated', { detail: reseller }));
      } catch (evtErr) {
        console.debug('aurabio_reseller_session_updated event dispatch notice:', evtErr);
      }
    }, 0);
  } catch (err) {
    console.debug('setActiveResellerSession notice:', err);
  }
}

/**
 * Login as Reseller via Referral Code or Email
 */
export async function loginAsReseller(credential: string): Promise<{ success: boolean; message: string; reseller?: Reseller }> {
  try {
    const clean = credential.trim().toUpperCase();
    if (!clean) {
      return { success: false, message: 'Lütfen Bayi Kodunuzu veya E-posta adresinizi giriniz.' };
    }

    const all = await getAllResellers();
    const cleanLower = credential.trim().toLowerCase();
    const found = all.find(r => 
      (r.referralCode && r.referralCode.toUpperCase() === clean) || 
      (r.email && r.email.toLowerCase() === cleanLower)
    );

    if (!found) {
      return { success: false, message: 'Girilen kod veya e-posta ile eşleşen bir bayi bulunamadı.' };
    }

    if (found.status === 'suspended') {
      return { success: false, message: 'Bu bayi hesabı yönetici tarafından askıya alınmıştır. Lütfen destek ile iletişime geçin.' };
    }

    setActiveResellerSession(found);
    return { success: true, message: `Hoş geldiniz, ${found.resellerName}!`, reseller: found };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Giriş yapılamadı.' };
  }
}

/**
 * Real-time Subscription to Reseller's Profile and Statistics
 */
export function subscribeToReseller(
  resellerId: string,
  onUpdate: (reseller: Reseller | null) => void
): Unsubscribe {
  let seenRemoteDoc = false;

  const loadAndEmit = async () => {
    if (getDeletedResellerIds().has(resellerId)) {
      onUpdate(null);
      return;
    }
    const r = await getResellerById(resellerId);
    onUpdate(r);
  };

  loadAndEmit();

  const handleLocal = () => {
    if (getDeletedResellerIds().has(resellerId)) {
      const active = getActiveResellerSession();
      if (active && active.uid === resellerId) {
        setActiveResellerSession(null);
      }
      onUpdate(null);
      return;
    }
    loadAndEmit();
  };
  window.addEventListener('aurabio_resellers_updated', handleLocal);
  window.addEventListener('storage', handleLocal);

  try {
    const docRef = doc(db, 'resellers', resellerId);
    const unsub = onSnapshot(docRef, (snap) => {
      const isFromCache = snap.metadata?.fromCache ?? false;
      const exists = snap.exists();
      if (exists && !getDeletedResellerIds().has(snap.id)) {
        seenRemoteDoc = true;
        const data = { ...snap.data(), uid: snap.id } as Reseller;
        setActiveResellerSession(data);
        onUpdate(data);
      } else if (!exists && (seenRemoteDoc || !isFromCache)) {
        markResellerAsDeleted(resellerId);
        const remaining = getLocalResellers().filter(r => r.uid !== resellerId);
        saveLocalResellers(remaining, true);
        const active = getActiveResellerSession();
        if (active && active.uid === resellerId) {
          setActiveResellerSession(null);
        }
        onUpdate(null);
      }
    });

    return () => {
      window.removeEventListener('aurabio_resellers_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
      unsub();
    };
  } catch {
    return () => {
      window.removeEventListener('aurabio_resellers_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
    };
  }
}
