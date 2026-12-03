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
  Unsubscribe 
} from 'firebase/firestore';
import { db, ensureFirebaseAuthUser, fetchFirestoreCollectionRest } from '../lib/firebase';

// ADMIN CREDENTIALS & CONSTANTS
export const ADMIN_EMAILS = [
  'psikologabdulkadirkan@gmail.com',
  'psikologabdulakdirkan@gmail.com',
];
export const ADMIN_PASSWORD = 'Abdulkadir1983';
export const ADMIN_SECRET_PIN = 'AKN2026';
export const ADMIN_PHONE = '+90 542 578 37 48';
export const ADMIN_PHONE_CLEAN = '905425783748';

// BANK & PAYMENT DETAILS
export const BANK_INFO = {
  bankName: 'QNB Finansbank',
  accountHolder: 'Abdulkadir Kan',
  iban: 'TR32 0015 7000 0000 0091 7751 22',
  ibanClean: 'TR320015700000000091775122'
};

export interface MembershipPackage {
  id: string;
  name: string;
  durationText: string;
  days?: number | null; // null for unlimited
  scanCredits: number;
  minutes?: number; // for demo
  price: number;
  priceText: string;
  isDemo?: boolean;
  popular?: boolean;
  badge?: string;
  targetAudience?: string;
  unitCostText?: string;
  currency?: 'USD';
  features: string[];
}

export interface CartItem {
  packageId: string;
  quantity: number;
}

export const DEFAULT_MEMBERSHIP_PACKAGES: MembershipPackage[] = [
  {
    id: 'pkg-101',
    name: 'Mini Başlangıç & Deneme Paketi',
    durationText: '101 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 101,
    days: null,
    price: 101,
    priceText: '101 $',
    badge: 'MİNİ DENEME',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Bireysel frekans analizi ve temel seans uygulamalarına giriş için tasarlanmış başlangıç kredi havuzu paketi.',
    features: [
      '101 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Temel Aura & Frekans Analiz Modülleri'
    ]
  },
  {
    id: 'pkg-201',
    name: 'Bronz Başlangıç & Seans Paketi',
    durationText: '201 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 201,
    days: null,
    price: 201,
    priceText: '201 $',
    badge: 'BAŞLANGIÇ & BİREYSEL',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Bireysel kullanım için 201 seanslık kredi havuzu ve danışan takip paneli.',
    features: [
      '201 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Tam Yetkili Bayi & Danışan Takip Paneli'
    ]
  },
  {
    id: 'pkg-302',
    name: 'Gümüş Standart Terapist Paketi',
    durationText: '302 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 302,
    days: null,
    price: 302,
    priceText: '302 $',
    badge: 'STANDART TERAPİST',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Aktif terapistler için 302 seans kredisi ve çoklu frekans rejimi.',
    features: [
      '302 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Çoklu Frekans Rejimi & Çakra Raporlama'
    ]
  },
  {
    id: 'pkg-402',
    name: 'Gümüş Plus Terapist Paketi',
    durationText: '402 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 402,
    days: null,
    price: 402,
    priceText: '402 $',
    badge: 'TERAPİST & PRATİSYEN',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Yoğun terapiye sahip terapist ve pratisyenler için 402 seanslık kredi paketi.',
    features: [
      '402 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Detaylı Organ, Çakra & Letaif Analiz Raporları'
    ]
  },
  {
    id: 'pkg-503',
    name: 'Altın Danışman Paketi',
    durationText: '503 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 503,
    days: null,
    price: 503,
    priceText: '503 $',
    badge: 'DANIŞMAN & KOÇ',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Profesyonel yaşam koçları ve bütünsel sağlık danışmanları için 503 seanslık paket.',
    features: [
      '503 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Gelişmiş PDF Raporlama & Özel Protokoller'
    ]
  },
  {
    id: 'pkg-603',
    name: 'Altın Pro Danışman Paketi',
    durationText: '603 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 603,
    days: null,
    price: 603,
    priceText: '603 $',
    popular: true,
    badge: 'EN POPÜLER & F/P',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'En yüksek fiyat/performansa sahip profesyonel danışman paketi; 603 seans kredisi ve klinik analitik araçları içerir.',
    features: [
      '603 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Klinik Analitik Araçları & VIP Destek'
    ]
  },
  {
    id: 'pkg-1005',
    name: 'Platin Klinik & Uzman Paketi',
    durationText: '1.005 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 1005,
    days: null,
    price: 1005,
    priceText: '1.005 $',
    badge: 'UZMAN KLİNİK',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Uzman klinikler ve çoklu terapi merkezleri için 1.005 seans kredili kurumsal başlangıç programı.',
    features: [
      '1.005 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Çoklu Terapi Merkezi & Alt Bayi Yönetimi'
    ]
  },
  {
    id: 'pkg-1206',
    name: 'Safir Kurumsal Merkez Paketi',
    durationText: '1.206 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 1206,
    days: null,
    price: 1206,
    priceText: '1.206 $',
    badge: 'SAFİR KURUMSAL',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Kurumsal sağlıklı yaşam merkezleri için 1.206 seans kredisi.',
    features: [
      '1.206 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Kurumsal Grup Aura Senkronizasyonu'
    ]
  },
  {
    id: 'pkg-1407',
    name: 'Zümrüt Master Klinik Paketi',
    durationText: '1.407 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 1407,
    days: null,
    price: 1407,
    priceText: '1.407 $',
    badge: 'ZÜMRÜT MASTER',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Yüksek kapasiteli master klinikler için 1.407 seans kredisi ve gelişmiş spektral veri analizi.',
    features: [
      '1.407 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Gelişmiş Spektral Veri Analizi & Arşiv'
    ]
  },
  {
    id: 'pkg-1608',
    name: 'Yakut Elit Sağlık Paketi',
    durationText: '1.608 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 1608,
    days: null,
    price: 1608,
    priceText: '1.608 $',
    badge: 'YAKUT ELİT',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Elit sağlık ve bütünsel terapi merkezleri için 1.608 seanslık kredi paketi.',
    features: [
      '1.608 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      '3D Biyo-Aura Simülatörü & Alt Terapist Yetkisi'
    ]
  },
  {
    id: 'pkg-1809',
    name: 'Titanyum Entegre Tıp Paketi',
    durationText: '1.809 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 1809,
    days: null,
    price: 1809,
    priceText: '1.809 $',
    badge: 'TİTANYUM ENTEGRE',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Tamamlayıcı ve entegre tıp merkezleri için 1.809 seans kredisi ve API/Webhook entegrasyon desteği.',
    features: [
      '1.809 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'API / Webhook Entegrasyon Desteği & 7/24 VIP Hat'
    ]
  },
  {
    id: 'pkg-2010',
    name: 'Elmas Bölge Distribütör Paketi',
    durationText: '2.010 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 2010,
    days: null,
    price: 2010,
    priceText: '2.010 $',
    badge: 'BÖLGE DİSTRİBÜTÖRÜ',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'İl ve bölge distribütörleri için 2.010 seans kredisi, alt bayi kredi transferi ve bölge temsil yetkisi.',
    features: [
      '2.010 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Alt Bayi Kredi Transferi & Bölge Temsil Yetkisi'
    ]
  },
  {
    id: 'pkg-4021',
    name: 'Master Franchise & Çoklu Şube Paketi',
    durationText: '4.021 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 4021,
    days: null,
    price: 4021,
    priceText: '4.021 $',
    badge: 'ANA FRANCHISE',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Birden fazla mağazaya sahip zincir merkezleri ve Master Franchise yatırımcıları için 4.021 seans kredisi.',
    features: [
      '4.021 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Çoklu Şube, Master Franchise & Whitelabel Desteği'
    ]
  },
  {
    id: 'pkg-6031',
    name: 'Kurumsal Mega Ağ & Holding Paketi',
    durationText: '6.031 Seans Kredisi (1,00 $ / Seans)',
    scanCredits: 6031,
    days: null,
    price: 6031,
    priceText: '6.031 $',
    badge: 'ENTERPRISE MEGA AĞ',
    unitCostText: '1,00 $ / Seans',
    currency: 'USD',
    targetAudience: 'Ulusal ve uluslararası sağlık grupları, holdingler ve mega ağ birimleri için 6.031 seans kredili kurumsal paket.',
    features: [
      '6.031 Seans Kredisi (1,00 $ / Seans)',
      'Süre Sınırı Yok (Kredileriniz Asla Yanmaz)',
      'Merkezi Mega Ağ Yönetimi & Özel VIP Sunucu'
    ]
  }
];

export const MEMBERSHIP_PACKAGES: MembershipPackage[] = DEFAULT_MEMBERSHIP_PACKAGES;

const STORAGE_CUSTOM_PACKAGES_KEY = 'aurabio_dynamic_packages_v5';

function sanitizeMembershipPackage(pkg: any): MembershipPackage {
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
  } as MembershipPackage;
}

/**
 * Get active dynamic membership packages (combining local storage & defaults)
 */
export function getMembershipPackages(): MembershipPackage[] {
  if (typeof window === 'undefined') return DEFAULT_MEMBERSHIP_PACKAGES;
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_PACKAGES_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        if (parsed.length === 0) return [];
        if (parsed.some((p: any) => p.currency === 'USD' || p.id === 'pkg-101' || (typeof p.priceText === 'string' && p.priceText.includes('$')))) {
          return parsed.map(sanitizeMembershipPackage);
        }
      }
    }
  } catch (e) {
    console.debug('Error reading local packages:', e);
  }
  return DEFAULT_MEMBERSHIP_PACKAGES;
}

/**
 * Realtime subscription to dynamic packages from Firestore & local storage
 */
export function subscribeToMembershipPackages(
  onUpdate: (packages: MembershipPackage[]) => void
): Unsubscribe {
  // Immediately call with local/cached packages
  onUpdate(getMembershipPackages());

  // Listen for local changes across tabs / components
  const handleLocalChange = () => {
    onUpdate(getMembershipPackages());
  };
  window.addEventListener('storage', handleLocalChange);
  window.addEventListener('aurabio_packages_updated', handleLocalChange);

  // Firestore live listener
  try {
    const docRef = doc(db, 'system_config', 'membership_packages');
    const unsubFs = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data && Array.isArray(data.packages)) {
            if (data.packages.length === 0) {
              localStorage.setItem(STORAGE_CUSTOM_PACKAGES_KEY, JSON.stringify([]));
              onUpdate([]);
              return;
            }
            const isUsdFormat = data.packages.some((p: any) => p.currency === 'USD' || p.id === 'pkg-101' || (typeof p.priceText === 'string' && p.priceText.includes('$')));
            if (isUsdFormat) {
              const sanitized = data.packages.map(sanitizeMembershipPackage);
              localStorage.setItem(STORAGE_CUSTOM_PACKAGES_KEY, JSON.stringify(sanitized));
              onUpdate(sanitized);
            } else {
              localStorage.setItem(STORAGE_CUSTOM_PACKAGES_KEY, JSON.stringify(DEFAULT_MEMBERSHIP_PACKAGES));
              onUpdate(DEFAULT_MEMBERSHIP_PACKAGES);
            }
          }
        }
      },
      (err) => {
        console.debug('Packages Firestore sync notice (using local active cache):', err?.message);
      }
    );

    return () => {
      window.removeEventListener('storage', handleLocalChange);
      window.removeEventListener('aurabio_packages_updated', handleLocalChange);
      unsubFs();
    };
  } catch {
    return () => {
      window.removeEventListener('storage', handleLocalChange);
      window.removeEventListener('aurabio_packages_updated', handleLocalChange);
    };
  }
}

/**
 * Admin: Create or update a membership package
 */
export async function adminSaveMembershipPackage(pkg: MembershipPackage): Promise<boolean> {
  try {
    const current = getMembershipPackages();
    const existingIndex = current.findIndex(p => p.id === pkg.id);
    let updated: MembershipPackage[];

    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = { ...pkg };
    } else {
      updated = [...current, { ...pkg }];
    }

    // Save locally
    localStorage.setItem(STORAGE_CUSTOM_PACKAGES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('aurabio_packages_updated'));

    // Save to Firestore
    try {
      const docRef = doc(db, 'system_config', 'membership_packages');
      await setDoc(docRef, { packages: updated, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (fsErr) {
      console.warn('Admin save package Firestore notice:', fsErr);
    }

    return true;
  } catch (err) {
    console.error('Admin save package error:', err);
    return false;
  }
}

/**
 * Admin: Delete a membership package
 */
export async function adminDeleteMembershipPackage(pkgId: string): Promise<boolean> {
  try {
    const current = getMembershipPackages();
    const updated = current.filter(p => p.id !== pkgId);

    localStorage.setItem(STORAGE_CUSTOM_PACKAGES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('aurabio_packages_updated'));

    try {
      const docRef = doc(db, 'system_config', 'membership_packages');
      await setDoc(docRef, { packages: updated, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (fsErr) {
      console.warn('Admin delete package Firestore notice:', fsErr);
    }

    return true;
  } catch (err) {
    console.error('Admin delete package error:', err);
    return false;
  }
}

/**
 * Admin: Reset membership packages to system defaults
 */
export async function adminResetMembershipPackages(): Promise<boolean> {
  try {
    localStorage.setItem(STORAGE_CUSTOM_PACKAGES_KEY, JSON.stringify(DEFAULT_MEMBERSHIP_PACKAGES));
    window.dispatchEvent(new CustomEvent('aurabio_packages_updated'));

    try {
      const docRef = doc(db, 'system_config', 'membership_packages');
      await setDoc(docRef, { packages: DEFAULT_MEMBERSHIP_PACKAGES, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (fsErr) {
      console.warn('Admin reset packages Firestore notice:', fsErr);
    }

    return true;
  } catch (err) {
    console.error('Admin reset packages error:', err);
    return false;
  }
}

import { DealerDetails, DealerStatus } from '../types';

export interface UserMember {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  passwordHash?: string;
  isAllowed: boolean; // Set by admin (or true during active demo)
  isApproved?: boolean; // License approval
  expiryDate: string | null; // ISO string or null for unlimited
  selectedPackage?: string; // e.g. '3-months' or 'demo-10m'
  cart?: CartItem[];
  paymentStatus?: 'PENDING' | 'PAID' | 'REJECTED' | 'DEMO';
  demoUsed?: boolean;
  demoUsedAt?: string;
  resellerId?: string; // ID of the affiliated reseller (Mandatory requirement)
  referredByCode?: string; // Invitation code used during registration
  referralCode?: string; // Personal unique invite code for this user or dealer
  createdAt: string;
  lastLoginAt?: string;
  role?: 'customer' | 'member' | 'dealer' | 'admin';
  notes?: string;
  // Dynamic Dealer & Reseller Integration Fields (AKN Spec):
  isDealerRequested?: boolean;
  dealerStatus?: DealerStatus; // 'none' | 'pending' | 'approved' | 'rejected'
  dealerDetails?: DealerDetails;
  creditsBalance?: number; // Available scan / session credits pool
  dealerPackageId?: string; // e.g. 'pkg-101', 'pkg-603', 'pkg-1005'
  initialPackageCredited?: boolean; // Ensures initial registration package credits are only granted once
}

const STORAGE_SESSION_KEY = 'aurabio_active_session_v1';
const STORAGE_DEMO_BLACKLIST_KEY = 'aurabio_demo_used_blacklist_v1';
const STORAGE_MEMBERS_DIRECTORY_KEY = 'aurabio_members_directory_v1';
const STORAGE_DELETED_MEMBERS_KEY = 'aurabio_deleted_members_v1';

export function getDeletedMemberIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_DELETED_MEMBERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function markMemberAsDeleted(uid: string): void {
  if (typeof window === 'undefined' || !uid) return;
  try {
    const set = getDeletedMemberIds();
    set.add(uid);
    localStorage.setItem(STORAGE_DELETED_MEMBERS_KEY, JSON.stringify(Array.from(set).slice(-300)));
  } catch {
    // non-blocking
  }
}

/**
 * Local persistent directory helper for fallback offline resilience
 */
export function getLocalMembersDirectory(): UserMember[] {
  if (typeof window === 'undefined') return [];
  try {
    const deletedIds = getDeletedMemberIds();
    const raw = localStorage.getItem(STORAGE_MEMBERS_DIRECTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((m: any) => m && m.uid && !deletedIds.has(m.uid));
  } catch {
    return [];
  }
}

export function saveToLocalMembersDirectory(user: UserMember): void {
  if (typeof window === 'undefined' || !user.uid) return;
  try {
    const list = getLocalMembersDirectory();
    const userEmail = (user.email || '').toLowerCase();
    const idx = list.findIndex(m => m.uid === user.uid || (userEmail && m.email && m.email.toLowerCase() === userEmail));
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...user };
    } else {
      list.push(user);
    }
    localStorage.setItem(STORAGE_MEMBERS_DIRECTORY_KEY, JSON.stringify(list));
  } catch {
    // non-blocking
  }
}

function replaceLocalMembersDirectory(users: UserMember[]): void {
  if (typeof window === 'undefined') return;
  try {
    const deletedIds = getDeletedMemberIds();
    const cleaned = users.filter(u => u && u.uid && !deletedIds.has(u.uid));
    localStorage.setItem(STORAGE_MEMBERS_DIRECTORY_KEY, JSON.stringify(cleaned));
  } catch {
    // non-blocking
  }
}

function removeFromLocalMembersDirectory(uid: string): void {
  if (typeof window === 'undefined' || !uid) return;
  try {
    markMemberAsDeleted(uid);
    const list = getLocalMembersDirectory().filter(m => m.uid !== uid);
    localStorage.setItem(STORAGE_MEMBERS_DIRECTORY_KEY, JSON.stringify(list));
  } catch {
    // non-blocking
  }
}

/**
 * Helper to check local demo blacklist
 */
function getLocalDemoBlacklist(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_DEMO_BLACKLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addToLocalDemoBlacklist(val: string): void {
  if (typeof window === 'undefined' || !val) return;
  try {
    const list = getLocalDemoBlacklist();
    const clean = val.trim().toLowerCase();
    if (!list.includes(clean)) {
      list.push(clean);
      localStorage.setItem(STORAGE_DEMO_BLACKLIST_KEY, JSON.stringify(list));
    }
  } catch {
    // non-blocking
  }
}

/**
 * Simple password hashing for member authentication storage
 */
function hashPassword(pass: string): string {
  let hash = 0;
  for (let i = 0; i < pass.length; i++) {
    const char = pass.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return 'AKN_PWD_' + Math.abs(hash).toString(16);
}

/**
 * Helper to generate a unique member UID
 */
function generateUid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return 'USR-' + crypto.randomUUID().substring(0, 8).toUpperCase();
  }
  return 'USR-' + Math.random().toString(36).substring(2, 10).toUpperCase();
}

/**
 * Validates admin credentials (Email + Password OR direct PIN/Password)
 */
export function verifyAdminCredentials(input1: string, input2?: string): boolean {
  const clean1 = (input1 || '').trim().toLowerCase();
  const clean2 = (input2 || '').trim();

  // If user entered PIN or admin password in a single field
  if (clean1 === ADMIN_SECRET_PIN.toLowerCase() || clean1 === ADMIN_PASSWORD.toLowerCase()) {
    return true;
  }

  // If user entered email + password combo
  if (ADMIN_EMAILS.includes(clean1) && (clean2 === ADMIN_PASSWORD || clean2 === ADMIN_SECRET_PIN)) {
    return true;
  }

  return false;
}

/**
 * Checks whether a given member object holds authorized administrator privileges.
 */
export function isUserAdmin(user: UserMember | null | undefined): boolean {
  if (!user) return false;
  const email = (user.email || '').trim().toLowerCase();
  return (
    user.role === 'admin' ||
    user.uid === 'ADMIN-AKN-01' ||
    ADMIN_EMAILS.includes(email)
  );
}

/**
 * Checks whether a member record represents a dealer/reseller applicant or account.
 */
export function isDealerCandidate(user: UserMember | null | undefined): boolean {
  if (!user) return false;
  return Boolean(
    user.isDealerRequested ||
    user.role === 'dealer' ||
    user.dealerStatus === 'pending' ||
    user.dealerStatus === 'approved' ||
    user.dealerStatus === 'rejected' ||
    user.dealerDetails
  );
}

/**
 * Checks whether a dealer account is truly approved across both member and reseller state.
 * Note: Pending dealers registered via AuthModal carry role === 'dealer' with dealerStatus === 'pending'
 * and isApproved === false, so role === 'dealer' alone must NEVER be treated as approved.
 */
export function isDealerFullyApproved(
  user: UserMember | null | undefined,
  linkedResellerStatus?: string | null
): boolean {
  if (!user) return false;
  if (isUserAdmin(user)) return true;
  if (user.dealerStatus === 'rejected' || linkedResellerStatus === 'suspended') return false;
  if (linkedResellerStatus && linkedResellerStatus !== 'active') return false;
  return (
    user.dealerStatus === 'approved' &&
    user.isApproved !== false &&
    user.isAllowed !== false
  );
}

/**
 * Immediately activates and persists an authorized Admin session.
 */
export function activateAdminSession(email?: string): UserMember {
  const cleanEmail = (email || ADMIN_EMAILS[0]).trim().toLowerCase();
  const resolvedEmail = ADMIN_EMAILS.includes(cleanEmail) ? cleanEmail : ADMIN_EMAILS[0];
  const adminCode = 'AURA-BAYI-AKN01';
  const nowIso = new Date().toISOString();
  const adminUser: UserMember = {
    uid: 'ADMIN-AKN-01',
    email: resolvedEmail,
    fullName: 'Sistem Yöneticisi (AKN Global Admin)',
    phone: ADMIN_PHONE,
    isAllowed: true,
    isApproved: true,
    expiryDate: null,
    createdAt: nowIso,
    lastLoginAt: nowIso,
    role: 'admin',
    referralCode: adminCode,
    isDealerRequested: true,
    dealerStatus: 'approved',
    creditsBalance: 9999,
    dealerDetails: {
      companyName: 'AKN Global Group Merkez Yönetim',
      phone: ADMIN_PHONE,
      whatsapp: ADMIN_PHONE,
      businessField: 'Psikoloji & Biyo-Rezonans Merkezi',
      taxNumber: 'MERKEZ-01',
      taxOffice: 'Bursa / Nilüfer',
      referralCode: adminCode,
      commissionRate: 40,
      creditsBalance: 9999,
      appliedAt: nowIso,
      approvedAt: nowIso,
    },
  };
  saveToLocalMembersDirectory(adminUser);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(adminUser));
    window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: adminUser }));
  }
  return adminUser;
}

/**
 * Check if a user's phone, email, or name has already consumed the 30-minute demo
 */
export async function checkIfDemoAlreadyUsed(phone: string, email: string, fullName?: string): Promise<boolean> {
  const cleanPhone = (phone || '').replace(/[^0-9]/g, '');
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanName = (fullName || '').trim().toLowerCase();

  // 1. Check local device blacklist
  const localList = getLocalDemoBlacklist();
  if (localList.includes(cleanPhone) || localList.includes(cleanEmail) || (cleanName && localList.includes(cleanName))) {
    return true;
  }

  // 2. Check local directory
  const localMembers = getLocalMembersDirectory();
  const foundInLocal = localMembers.find(
    m => (cleanEmail && m.email && m.email.toLowerCase() === cleanEmail) || 
         (cleanPhone && m.phone && m.phone.replace(/[^0-9]/g, '') === cleanPhone)
  );
  if (foundInLocal && foundInLocal.demoUsed) {
    return true;
  }

  // 3. Query Firestore for phone/email match with demoUsed == true
  try {
    const usersCol = collection(db, 'users');
    
    // Check by email
    const qEmail = query(usersCol, where('email', '==', cleanEmail));
    const snapEmail = await getDocs(qEmail);
    for (const docSnap of snapEmail.docs) {
      const data = docSnap.data() as UserMember;
      if (data.demoUsed) return true;
    }

    // Check by phone
    if (cleanPhone) {
      const qPhone = query(usersCol, where('phone', '==', phone.trim()));
      const snapPhone = await getDocs(qPhone);
      for (const docSnap of snapPhone.docs) {
        const data = docSnap.data() as UserMember;
        if (data.demoUsed) return true;
      }
    }
  } catch (err) {
    console.warn('Check demo used warning:', err);
  }

  return false;
}

/**
 * Activates 30-minute Free Demo for a member (strictly 1 time per email/phone/name)
 */
export async function activateDemoSession(
  user: UserMember
): Promise<{ success: boolean; message: string; user?: UserMember }> {
  try {
    // Check if already used
    const alreadyUsed = user.demoUsed || await checkIfDemoAlreadyUsed(user.phone, user.email, user.fullName);
    if (alreadyUsed) {
      return {
        success: false,
        message: 'Bu telefon numarası, e-posta veya isim ile daha önce 30 dakikalık ücretsiz demo kullanılmıştır. Devam etmek için lütfen üyelik paketi satın alınız.'
      };
    }

    // Set expiry 30 minutes from now
    const now = Date.now();
    const expiryMs = now + 30 * 60 * 1000; // 30 minutes
    const expiryDateStr = new Date(expiryMs).toISOString();

    const updatedUser: UserMember = {
      ...user,
      isAllowed: true, // Active for 30 minutes
      expiryDate: expiryDateStr,
      selectedPackage: 'demo-30m',
      demoUsed: true,
      demoUsedAt: new Date().toISOString(),
      paymentStatus: 'DEMO',
    };

    // Save to Local Directory & Session immediately
    saveToLocalMembersDirectory(updatedUser);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(updatedUser));

    // Save to Firestore with auth verification
    try {
      await ensureFirebaseAuthUser(user.email);
      const docRef = doc(db, 'users', user.uid);
      await setDoc(docRef, updatedUser, { merge: true });
    } catch (fsErr) {
      console.warn('Demo session Firestore sync (cached locally):', fsErr);
    }

    // Add to local blacklist to prevent repeated demo creation
    if (user.phone) addToLocalDemoBlacklist(user.phone.replace(/[^0-9]/g, ''));
    if (user.email) addToLocalDemoBlacklist(user.email.toLowerCase());
    if (user.fullName) addToLocalDemoBlacklist(user.fullName.toLowerCase());

    return {
      success: true,
      message: '30 dakikalık ücretsiz demo hesabınız aktif edildi! Süre başladı, iyi kullanımlar dileriz.',
      user: updatedUser
    };
  } catch (err: any) {
    console.error('Activate demo error:', err);
    return {
      success: false,
      message: err?.message || 'Demo başlatılırken bir hata oluştu.'
    };
  }
}

/**
 * Returns WhatsApp chat link with multi-package CART receipt details (supports both membership and dealer packages)
 */
export function getWhatsAppCartOrderUrl(user: UserMember, cartItems: CartItem[]): string {
  const activeItems = cartItems.filter(item => item.quantity > 0);
  
  let totalPrice = 0;
  const itemsTextList: string[] = [];

  const allAvailablePackages = getMembershipPackages();

  activeItems.forEach(item => {
    const pkg = allAvailablePackages.find(p => p.id === item.packageId);
    if (pkg && !('isDemo' in pkg && pkg.isDemo)) {
      const subtotal = pkg.price * item.quantity;
      totalPrice += subtotal;
      itemsTextList.push(`• ${item.quantity} Adet x ${pkg.name} (${pkg.durationText}) = $${subtotal.toLocaleString('tr-TR')}`);
    }
  });

  const cartSummary = itemsTextList.length > 0 
    ? itemsTextList.join('\n') 
    : '• 1 Adet Standart Paket';

  const message = encodeURIComponent(
    `Merhaba AuraBio Destek Ekibi,\n\nAuraBio Frekans sistemi için sepetimdeki paketlerin ödemesini gerçekleştirdim.\n\n🛒 Sepet / Paket Detayları:\n${cartSummary}\n\n💰 Toplam Tutar: $${totalPrice.toLocaleString('tr-TR')}\n👤 Ad Soyad: ${user.fullName}\n📧 E-Posta: ${user.email}\n📱 Telefon: ${user.phone}\n🆔 Üye No: ${user.uid}\n\n💳 Ödeme Bilgileri:\nBanka: ${BANK_INFO.bankName}\nAlıcı: ${BANK_INFO.accountHolder}\nIBAN: ${BANK_INFO.iban}\n\nÖdeme dekontumu bu mesaja ek olarak iletiyorum. Lütfen ${user.isDealerRequested ? 'bayilik ve seans kredi havuzumu' : 'üyeliğimi'} onaylayınız.`
  );
  return `https://wa.me/${ADMIN_PHONE_CLEAN}?text=${message}`;
}

/**
 * Single package fallback link
 */
export function getWhatsAppPaymentReceiptUrl(user: UserMember, selectedPkg?: MembershipPackage): string {
  if (!selectedPkg || selectedPkg.isDemo) {
    selectedPkg = MEMBERSHIP_PACKAGES[1];
  }
  return getWhatsAppCartOrderUrl(user, [{ packageId: selectedPkg.id, quantity: 1 }]);
}

export function getWhatsAppMemberApprovalUrl(user: UserMember): string {
  const pkg = MEMBERSHIP_PACKAGES.find(p => p.id === user.selectedPackage) || MEMBERSHIP_PACKAGES[1];
  return getWhatsAppPaymentReceiptUrl(user, pkg);
}

/**
 * WhatsApp instant notification URL for new dealer application (AKN Global Spec)
 */
export function getWhatsAppDealerApplicationUrl(data: {
  fullName: string;
  phone: string;
  email?: string;
  packageName?: string;
  packagePriceText?: string;
  dealerDetails?: DealerDetails;
}): string {
  const company = data.dealerDetails?.companyName || 'Belirtilmedi';
  const field = data.dealerDetails?.businessField || 'Biyo-Rezonans / Holistik Terapi';
  const phone = data.dealerDetails?.whatsapp || data.phone || 'Belirtilmedi';
  const taxInfo = data.dealerDetails?.taxNumber ? `${data.dealerDetails.taxNumber} (${data.dealerDetails.taxOffice || '-'})` : 'Bireysel / Belirtilmedi';
  const address = data.dealerDetails?.address ? `\nAdres: ${data.dealerDetails.address}` : '';
  const pkgInfo = data.packageName ? `\n🏷️ Seçilen Bayilik Paketi: ${data.packageName} ${data.packagePriceText ? `(${data.packagePriceText})` : ''}` : '';

  const text = `🌟 Yeni Bayilik Başvurusu!\n👤 Ad Soyad: ${data.fullName}\n🏢 Firma: ${company}\n📱 Telefon: ${phone}\n💼 Faaliyet Alanı: ${field}\n📋 Vergi Bilgisi: ${taxInfo}${address}${pkgInfo}\n\nOnaylamak ve kredi havuzunu aktifleştirmek için Yönetici Paneline Gidin.`;

  return `https://wa.me/${ADMIN_PHONE_CLEAN}?text=${encodeURIComponent(text)}`;
}

/**
 * Register a new member (with optional dealer application & affiliate / reseller connection)
 */
export async function registerMember(
  fullName: string,
  email: string,
  phone: string,
  password: string,
  selectedPackage: string = '3-months',
  resellerId?: string,
  referredByCode?: string,
  dealerApplicationData?: DealerDetails,
  options?: { preserveSession?: boolean }
): Promise<{ success: boolean; message: string; user?: UserMember; whatsappDealerUrl?: string }> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const cleanFullName = fullName.trim();
    const cleanPhone = phone.trim();

    if (!cleanEmail || !cleanFullName || !cleanPhone || !password) {
      return { success: false, message: 'Lütfen tüm alanları doldurunuz.' };
    }

    if (password.length < 4) {
      return { success: false, message: 'Şifre en az 4 karakter olmalıdır.' };
    }

    // If registering with admin email -> automatically elevate to Admin
    if (ADMIN_EMAILS.includes(cleanEmail) && password === ADMIN_PASSWORD) {
      const adminCode = 'AURA-BAYI-AKN01';
      const adminUser: UserMember = {
        uid: 'ADMIN-AKN-01',
        email: cleanEmail,
        fullName: cleanFullName || 'Sistem Yöneticisi (AuraBio Admin)',
        phone: cleanPhone || ADMIN_PHONE,
        isAllowed: true,
        expiryDate: null,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        role: 'admin',
        referralCode: adminCode,
        dealerStatus: 'approved',
        isDealerRequested: true,
        dealerDetails: {
          companyName: 'Psikoloji Danışmanlık & Biyo-Frekans Merkezi (Merkez Bayi)',
          phone: cleanPhone || ADMIN_PHONE,
          whatsapp: cleanPhone || ADMIN_PHONE,
          businessField: 'Psikoloji & Biyo-Rezonans Merkezi',
          taxNumber: 'MERKEZ-01',
          taxOffice: 'Bursa / Nilüfer',
          referralCode: adminCode,
          commissionRate: 40,
          creditsBalance: 9999,
          appliedAt: new Date().toISOString(),
          approvedAt: new Date().toISOString(),
        }
      };
      saveToLocalMembersDirectory(adminUser);
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(adminUser));
      return { success: true, message: 'Yönetici hesabı başarıyla açıldı!', user: adminUser };
    }

    // Check if email already exists in local directory
    const localDirectory = getLocalMembersDirectory();
    if (localDirectory.some(m => m.email && m.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'Bu e-posta adresi ile zaten kayıtlı bir üye bulunmaktadır.' };
    }

    // Check if email already exists in Firestore BEFORE creating local records
    try {
      const usersCol = collection(db, 'users');
      const q = query(usersCol, where('email', '==', cleanEmail));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return { success: false, message: 'Bu e-posta adresi ile zaten kayıtlı bir bayi bulunmaktadır.' };
      }
    } catch (checkErr) {
      console.debug('Firestore duplicate check notice:', checkErr);
    }

    // Check if demo was previously used by this phone or email
    const wasDemoUsed = await checkIfDemoAlreadyUsed(cleanPhone, cleanEmail, cleanFullName);

    const uid = generateUid();
    const {
      generateUniqueReferralCode,
      adminSaveReseller,
      getResellerById,
      getResellerByCode,
      getDealerPackages,
      DEFAULT_DEALER_PACKAGES,
      DEALER_REFERRAL_COMMISSION_RATE,
      recordDealerReferralCommission,
      recordNewUserReferral
    } = await import('./resellerManager');
    const personalReferralCode = dealerApplicationData?.referralCode?.trim().toUpperCase() || generateUniqueReferralCode('AURA-BAYI');

    // Resolve sponsor reseller cleanly from either resellerId or referredByCode
    let effectiveResellerId = (resellerId || '').trim();
    let effectiveReferredByCode = (referredByCode || '').trim().toUpperCase();
    if (effectiveResellerId === 'DIRECT_CENTRAL' || effectiveReferredByCode === 'DIRECT_CENTRAL') {
      effectiveResellerId = '';
      effectiveReferredByCode = '';
    }
    if (!effectiveResellerId && effectiveReferredByCode) {
      const sponsorByCode = await getResellerByCode(effectiveReferredByCode);
      if (sponsorByCode && sponsorByCode.uid !== uid) {
        effectiveResellerId = sponsorByCode.uid;
        effectiveReferredByCode = sponsorByCode.referralCode || effectiveReferredByCode;
      }
    } else if (effectiveResellerId && !effectiveReferredByCode) {
      const sponsorById = await getResellerById(effectiveResellerId);
      if (sponsorById) {
        effectiveReferredByCode = sponsorById.referralCode || '';
      }
    }

    // Resolve chosen dealer package cleanly (credits stay 0 until admin approval)
    const activePackages = [...getMembershipPackages(), ...getDealerPackages(), ...DEFAULT_MEMBERSHIP_PACKAGES, ...DEFAULT_DEALER_PACKAGES];
    const chosenDealerPkg = activePackages.find(p => p.id === selectedPackage);

    const companyName = dealerApplicationData?.companyName?.trim() || cleanFullName + ' Frekans & Biyo-Rezonans';

    const completeDealerDetails: DealerDetails = {
      companyName,
      taxNumber: dealerApplicationData?.taxNumber?.trim() || 'Belirtilmedi',
      taxOffice: dealerApplicationData?.taxOffice?.trim() || 'Belirtilmedi',
      businessField: dealerApplicationData?.businessField || 'Biyo-Rezonans & Frekans Merkezi',
      phone: cleanPhone,
      whatsapp: dealerApplicationData?.whatsapp?.trim() || cleanPhone,
      address: dealerApplicationData?.address?.trim() || '',
      notes: dealerApplicationData?.notes?.trim() || '',
      referralCode: personalReferralCode,
      commissionRate: DEALER_REFERRAL_COMMISSION_RATE,
      creditsBalance: 0,
      dealerPackageId: selectedPackage,
      appliedAt: new Date().toISOString(),
    };

    const newUser: UserMember = {
      uid,
      email: cleanEmail,
      fullName: cleanFullName,
      phone: cleanPhone,
      passwordHash: hashPassword(password),
      isAllowed: false,
      isApproved: false,
      expiryDate: null,
      selectedPackage,
      dealerPackageId: selectedPackage,
      creditsBalance: 0,
      cart: [{ packageId: selectedPackage, quantity: 1 }],
      initialPackageCredited: false,
      paymentStatus: 'PENDING',
      demoUsed: wasDemoUsed,
      resellerId: effectiveResellerId,
      referredByCode: effectiveReferredByCode,
      referralCode: personalReferralCode,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      role: 'dealer',
      isDealerRequested: true,
      dealerStatus: 'pending',
      dealerDetails: completeDealerDetails
    };

    // 1. Save to local persistent storage immediately and notify listeners
    saveToLocalMembersDirectory(newUser);
    if (!options?.preserveSession) {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(newUser));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: newUser }));
      }
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aurabio_members_updated'));
    }

    // 2. Register into Reseller Directory as pending with 0 credits
    try {
      const nowIso = new Date().toISOString();
      const resellerProfile = {
        uid,
        email: cleanEmail,
        fullName: cleanFullName,
        phone: cleanPhone,
        whatsapp: completeDealerDetails.whatsapp,
        resellerName: companyName,
        businessName: companyName,
        referralCode: personalReferralCode,
        referredByCode: effectiveReferredByCode,
        sponsorResellerId: effectiveResellerId,
        taxNumber: completeDealerDetails.taxNumber,
        taxOffice: completeDealerDetails.taxOffice,
        commissionRate: DEALER_REFERRAL_COMMISSION_RATE,
        creditsBalance: 0,
        dealerPackageId: selectedPackage,
        status: 'pending' as const,
        joinedAt: nowIso,
        totalEarnings: 0,
        pendingEarnings: 0,
        paidEarnings: 0,
        clientsCount: 0,
        salesCount: 0,
        totalSalesAmount: 0,
        totalReferredUsers: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
        bankInfo: {
          bankName: '',
          accountHolder: cleanFullName,
          iban: ''
        }
      };
      await adminSaveReseller(resellerProfile);
    } catch (resellerSyncErr) {
      console.debug('Auto-create reseller profile notice:', resellerSyncErr);
    }

    // 3. Ensure Firebase Auth token is active (only when registering self) and sync to Firestore
    try {
      if (!options?.preserveSession) {
        await ensureFirebaseAuthUser(cleanEmail, password);
      }
      const docRef = doc(db, 'users', uid);
      await setDoc(docRef, newUser);
    } catch (firestoreSyncErr) {
      console.warn('Firestore sync notice (member stored securely in local app registry):', firestoreSyncErr);
    }

    // 3b. Automatically generate digital invoice for the registering dealer (visible in both Dealer Panel & Admin Panel)
    try {
      const { ensureRegistrationInvoiceForDealer } = await import('./invoiceManager');
      await ensureRegistrationInvoiceForDealer({
        uid,
        fullName: cleanFullName,
        companyName,
        email: cleanEmail,
        phone: cleanPhone,
        referralCode: personalReferralCode,
        taxNumber: completeDealerDetails.taxNumber,
        taxOffice: completeDealerDetails.taxOffice,
        address: completeDealerDetails.address,
        packageId: selectedPackage,
        packageName: chosenDealerPkg?.name,
        scanCredits: chosenDealerPkg?.scanCredits,
        price: chosenDealerPkg?.price,
        status: 'issued',
        paymentReference: `Bayi Kayıt #${uid}`,
      });
    } catch (invErr) {
      console.debug('Registration invoice creation notice:', invErr);
    }

    // 4. Attribute referral & create pending %40 dealer-adds-dealer commission record
    if (effectiveResellerId || effectiveReferredByCode) {
      try {
        await recordNewUserReferral(effectiveResellerId, effectiveReferredByCode, newUser);
        if (chosenDealerPkg && Number(chosenDealerPkg.price) > 0) {
          await recordDealerReferralCommission({
            buyerUid: uid,
            buyerName: companyName,
            buyerEmail: cleanEmail,
            buyerPackageId: selectedPackage,
            packageName: chosenDealerPkg.name,
            amount: Number(chosenDealerPkg.price),
            orderId: `INIT-${uid}`,
            sponsorResellerId: effectiveResellerId,
            referredByCode: effectiveReferredByCode,
            status: 'pending',
            commissionType: 'dealer_referral',
            notes: `Bayi Ekleme (%40 Bekleyen Komisyon) — ${companyName} (${chosenDealerPkg.name})`
          });
        }
      } catch (refRecordErr) {
        console.debug('Record referral attribution notice:', refRecordErr);
      }
    }

    const whatsappDealerUrl = getWhatsAppDealerApplicationUrl({
      fullName: cleanFullName,
      phone: cleanPhone,
      email: cleanEmail,
      packageName: chosenDealerPkg?.name || selectedPackage,
      packagePriceText: chosenDealerPkg?.priceText,
      dealerDetails: completeDealerDetails
    });

    return { 
      success: true, 
      message: `${companyName} bayilik başvurunuz alındı. Hesabınız yönetici onayından sonra aktifleşecek ve seçtiğiniz paket krediniz hesabınıza tek seferde tanımlanacaktır.`, 
      user: newUser,
      whatsappDealerUrl
    };
  } catch (err: any) {
    console.error('Member registration error:', err);
    return { success: false, message: err?.message || 'Üyelik oluşturulurken bir hata meydana geldi.' };
  }
}

/**
 * Apply for dealership from active member account
 */
export async function applyForDealership(
  uid: string,
  dealerData: DealerDetails
): Promise<{ success: boolean; message: string; user?: UserMember; whatsappDealerUrl?: string }> {
  try {
    const localList = getLocalMembersDirectory();
    let user = localList.find(m => m.uid === uid) || getActiveMemberSession();
    if (!user || user.uid !== uid) {
      user = await fetchMemberProfile(uid);
    }
    if (!user) {
      return { success: false, message: 'Kullanıcı hesabı bulunamadı.' };
    }

    const {
      generateUniqueReferralCode,
      adminSaveReseller,
      DEALER_REFERRAL_COMMISSION_RATE,
    } = await import('./resellerManager');

    const resolvedReferralCode = (
      dealerData.referralCode ||
      user.dealerDetails?.referralCode ||
      (user.referralCode && user.referralCode.startsWith('AURA-BAYI') ? user.referralCode : '') ||
      generateUniqueReferralCode('AURA-BAYI')
    ).trim().toUpperCase();

    const nowIso = new Date().toISOString();
    const updatedUser: UserMember = {
      ...user,
      role: user.role === 'admin' ? 'admin' : 'dealer',
      isDealerRequested: true,
      dealerStatus: user.role === 'admin' ? 'approved' : 'pending',
      referralCode: resolvedReferralCode,
      dealerDetails: {
        ...dealerData,
        referralCode: resolvedReferralCode,
        commissionRate: dealerData.commissionRate || DEALER_REFERRAL_COMMISSION_RATE,
        appliedAt: nowIso,
      },
    };

    saveToLocalMembersDirectory(updatedUser);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(updatedUser));
    window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: updatedUser }));
    window.dispatchEvent(new CustomEvent('aurabio_members_updated'));

    try {
      const docRef = doc(db, 'users', uid);
      await setDoc(
        docRef,
        {
          role: updatedUser.role,
          isDealerRequested: true,
          dealerStatus: updatedUser.dealerStatus,
          referralCode: resolvedReferralCode,
          dealerDetails: updatedUser.dealerDetails,
          updatedAt: nowIso
        },
        { merge: true }
      );
    } catch (fsErr) {
      console.warn('Dealer application Firestore notice:', fsErr);
    }

    try {
      await adminSaveReseller({
        uid,
        resellerName: updatedUser.dealerDetails?.companyName || updatedUser.fullName || updatedUser.email,
        fullName: updatedUser.fullName,
        businessName: updatedUser.dealerDetails?.companyName || updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.dealerDetails?.whatsapp || updatedUser.phone || '',
        referralCode: resolvedReferralCode,
        referredByCode: (updatedUser.referredByCode || '').trim().toUpperCase(),
        sponsorResellerId: updatedUser.resellerId || '',
        commissionRate: DEALER_REFERRAL_COMMISSION_RATE,
        creditsBalance: Number.isFinite(updatedUser.creditsBalance) ? updatedUser.creditsBalance! : 0,
        dealerPackageId: updatedUser.dealerPackageId || updatedUser.selectedPackage || 'pkg-101',
        bankInfo: updatedUser.dealerDetails?.bankInfo || {
          bankName: '',
          accountHolder: updatedUser.fullName,
          iban: ''
        },
        status: updatedUser.role === 'admin' ? 'active' : 'pending',
        totalEarnings: 0,
        paidEarnings: 0,
        pendingEarnings: 0,
        totalSalesAmount: 0,
        totalReferredUsers: 0,
        createdAt: updatedUser.createdAt || nowIso,
        updatedAt: nowIso,
        notes: updatedUser.dealerDetails?.notes || 'Üye hesabı üzerinden bayilik başvurusu',
      });
      window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
    } catch (resSyncErr) {
      console.debug('Apply dealership reseller sync notice:', resSyncErr);
    }

    try {
      const { ensureRegistrationInvoiceForDealer } = await import('./invoiceManager');
      await ensureRegistrationInvoiceForDealer({
        uid,
        fullName: updatedUser.fullName,
        companyName: updatedUser.dealerDetails?.companyName || updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.dealerDetails?.whatsapp || updatedUser.phone,
        referralCode: updatedUser.dealerDetails?.referralCode || updatedUser.referralCode,
        taxNumber: updatedUser.dealerDetails?.taxNumber,
        taxOffice: updatedUser.dealerDetails?.taxOffice,
        address: updatedUser.dealerDetails?.address,
        packageId: updatedUser.dealerPackageId || updatedUser.selectedPackage || 'pkg-101',
        status: 'issued',
        paymentReference: `Bayilik Başvurusu #${uid}`,
      });
    } catch (invErr) {
      console.debug('Apply dealership invoice notice:', invErr);
    }

    const whatsappDealerUrl = getWhatsAppDealerApplicationUrl({
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      dealerDetails: updatedUser.dealerDetails
    });

    return {
      success: true,
      message: 'Bayilik başvurunuz başarıyla alındı! Yönetici onayından sonra Bayi Panelinize tam yetkiyle erişebileceksiniz.',
      user: updatedUser,
      whatsappDealerUrl
    };
  } catch (err: any) {
    console.error('Apply for dealership error:', err);
    return { success: false, message: err?.message || 'Başvuru gönderilirken bir hata oluştu.' };
  }
}

/**
 * Admin: Approve dealer application and grant 'dealer' role + exact purchased package credits ONCE
 */
export async function adminApproveDealer(
  uid: string,
  referralCode?: string,
  commissionRate: number = 40
): Promise<{ success: boolean; message: string; user?: UserMember }> {
  try {
    const {
      generateUniqueReferralCode,
      adminSaveReseller,
      getResellerById,
      getDealerPackages,
      DEFAULT_DEALER_PACKAGES,
      getActiveResellerSession,
      setActiveResellerSession,
      recordCreditTransaction,
      DEALER_REFERRAL_COMMISSION_RATE,
      recordDealerReferralCommission
    } = await import('./resellerManager');

    const localList = getLocalMembersDirectory();
    let user = localList.find(m => m.uid === uid) || getActiveMemberSession();
    if (!user || user.uid !== uid) {
      user = await fetchMemberProfile(uid);
    }
    const existingReseller = await getResellerById(uid);

    if (!user && existingReseller) {
      user = {
        uid: existingReseller.uid,
        email: existingReseller.email || '',
        fullName: existingReseller.fullName || existingReseller.resellerName || 'Yetkili Bayi',
        phone: existingReseller.phone || '',
        isAllowed: false,
        isApproved: false,
        expiryDate: null,
        selectedPackage: existingReseller.dealerPackageId || 'pkg-101',
        dealerPackageId: existingReseller.dealerPackageId || 'pkg-101',
        creditsBalance: existingReseller.creditsBalance ?? 0,
        cart: [],
        initialPackageCredited: (existingReseller.creditsBalance ?? 0) > 0,
        paymentStatus: 'PENDING',
        role: 'dealer',
        isDealerRequested: true,
        dealerStatus: 'pending',
        referralCode: existingReseller.referralCode,
        referredByCode: existingReseller.referredByCode,
        resellerId: existingReseller.sponsorResellerId,
        createdAt: existingReseller.createdAt || new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        dealerDetails: {
          companyName: existingReseller.resellerName || existingReseller.businessName || 'Yetkili Bayi',
          phone: existingReseller.phone || '',
          whatsapp: existingReseller.whatsapp || existingReseller.phone || '',
          businessField: 'Biyo-Rezonans & Frekans Kliniği',
          taxNumber: existingReseller.taxNumber || 'Belirtilmedi',
          taxOffice: existingReseller.taxOffice || 'Belirtilmedi',
          referralCode: existingReseller.referralCode,
          commissionRate: existingReseller.commissionRate || DEALER_REFERRAL_COMMISSION_RATE,
          creditsBalance: existingReseller.creditsBalance ?? 0,
          dealerPackageId: existingReseller.dealerPackageId || 'pkg-101',
        }
      };
    }

    if (!user) {
      return { success: false, message: 'Kullanıcı hesabı bulunamadı.' };
    }

    const effectiveCommissionRate = commissionRate > 0 ? commissionRate : DEALER_REFERRAL_COMMISSION_RATE;
    const code = (referralCode || user.dealerDetails?.referralCode || user.referralCode || existingReseller?.referralCode || generateUniqueReferralCode('AURA-BAYI')).trim().toUpperCase();

    // Resolve chosen package credits & price strictly ONCE (never double credit!)
    const allPkgs = [...getMembershipPackages(), ...getDealerPackages(), ...DEFAULT_MEMBERSHIP_PACKAGES, ...DEFAULT_DEALER_PACKAGES];
    let creditsToGrant = 0;
    let initialOrderPrice = 0;
    let initialOrderPackageName = 'Bayi Başlangıç Paketi';
    let initialOrderPackageId = user.selectedPackage || user.dealerPackageId || user.dealerDetails?.dealerPackageId || '';

    if (Array.isArray(user.cart) && user.cart.length > 0) {
      user.cart.forEach(item => {
        const pkg = allPkgs.find(p => p.id === item.packageId);
        if (pkg && !('isDemo' in pkg && pkg.isDemo)) {
          const qty = Math.max(1, Number(item.quantity) || 1);
          initialOrderPrice += (Number(pkg.price) || 0) * qty;
          initialOrderPackageName = pkg.name;
          initialOrderPackageId = pkg.id;
          if (user!.initialPackageCredited !== true) {
            creditsToGrant += (Number(pkg.scanCredits) || 0) * qty;
          }
        }
      });
    }

    if (initialOrderPrice <= 0) {
      const pkgId = user.selectedPackage || user.dealerPackageId || user.dealerDetails?.dealerPackageId;
      const matched = pkgId ? allPkgs.find(p => p.id === pkgId) : undefined;
      if (matched && !('isDemo' in matched && matched.isDemo)) {
        initialOrderPrice = Number(matched.price) || 0;
        initialOrderPackageName = matched.name;
        initialOrderPackageId = matched.id;
        if (user.initialPackageCredited !== true && creditsToGrant <= 0) {
          creditsToGrant = Number(matched.scanCredits) || 0;
        }
      }
    }

    const baseCredits = Math.max(
      0,
      Number.isFinite(user.creditsBalance)
        ? Number(user.creditsBalance)
        : (Number.isFinite(existingReseller?.creditsBalance) ? Number(existingReseller!.creditsBalance) : 0)
    );

    // Guard against double-crediting if package credits were already placed on user.creditsBalance prior to full approval
    const alreadyHadInitialPackageCredits =
      user.initialPackageCredited !== true &&
      creditsToGrant > 0 &&
      baseCredits >= creditsToGrant &&
      (user.paymentStatus === 'PAID' || user.isAllowed === true);

    const actualCreditsAdded = alreadyHadInitialPackageCredits ? 0 : creditsToGrant;
    const newCredits = baseCredits + actualCreditsAdded;
    const nowIso = new Date().toISOString();

    const updatedUser: UserMember = {
      ...user,
      role: 'dealer',
      dealerStatus: 'approved',
      isDealerRequested: true,
      isApproved: true,
      isAllowed: true,
      paymentStatus: 'PAID',
      referralCode: code,
      creditsBalance: newCredits,
      cart: [],
      initialPackageCredited: true,
      dealerPackageId: user.dealerPackageId || user.selectedPackage || existingReseller?.dealerPackageId,
      dealerDetails: {
        ...(user.dealerDetails || {
          companyName: user.fullName,
          phone: user.phone,
          whatsapp: user.phone,
          businessField: 'Biyo-Rezonans & Frekans Kliniği',
          taxNumber: 'Belirtilmedi',
          taxOffice: 'Belirtilmedi',
          address: '',
          notes: ''
        }),
        referralCode: code,
        commissionRate: effectiveCommissionRate,
        approvedAt: nowIso,
        creditsBalance: newCredits,
        dealerPackageId: user.dealerPackageId || user.selectedPackage || existingReseller?.dealerPackageId
      }
    };

    saveToLocalMembersDirectory(updatedUser);
    const active = getActiveMemberSession();
    if (active && active.uid === uid) {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(updatedUser));
      window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: updatedUser }));
    }

    // Sync full approval state to Firestore users/{uid}
    try {
      const docRef = doc(db, 'users', uid);
      await setDoc(
        docRef,
        {
          role: 'dealer',
          dealerStatus: 'approved',
          isDealerRequested: true,
          isApproved: true,
          isAllowed: true,
          paymentStatus: 'PAID',
          referralCode: code,
          creditsBalance: newCredits,
          cart: [],
          initialPackageCredited: true,
          dealerPackageId: updatedUser.dealerPackageId || '',
          dealerDetails: updatedUser.dealerDetails,
          updatedAt: nowIso
        },
        { merge: true }
      );
    } catch (fsErr) {
      console.warn('Admin approve dealer Firestore notice:', fsErr);
    }

    // Directly upsert the canonical resellers/{uid} record so status & credits are synced instantaneously
    let sponsorCommissionNotice = '';
    try {
      const sponsorCode = (updatedUser.referredByCode || existingReseller?.referredByCode || '').trim().toUpperCase();
      const sponsorId = updatedUser.resellerId || existingReseller?.sponsorResellerId || '';
      const syncedReseller = {
        ...(existingReseller || {}),
        uid,
        resellerName: updatedUser.dealerDetails?.companyName || updatedUser.fullName,
        fullName: updatedUser.fullName,
        businessName: updatedUser.dealerDetails?.companyName || updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.dealerDetails?.whatsapp || updatedUser.phone || '',
        referralCode: code,
        referredByCode: sponsorCode,
        sponsorResellerId: sponsorId,
        commissionRate: effectiveCommissionRate,
        creditsBalance: newCredits,
        dealerPackageId: updatedUser.dealerPackageId || 'pkg-101',
        bankInfo: existingReseller?.bankInfo || {
          bankName: '',
          accountHolder: updatedUser.dealerDetails?.companyName || updatedUser.fullName,
          iban: ''
        },
        status: 'active' as const,
        totalEarnings: existingReseller?.totalEarnings || 0,
        paidEarnings: existingReseller?.paidEarnings || 0,
        pendingEarnings: existingReseller?.pendingEarnings || 0,
        totalSalesAmount: existingReseller?.totalSalesAmount || 0,
        totalReferredUsers: existingReseller?.totalReferredUsers || 0,
        createdAt: existingReseller?.createdAt || updatedUser.createdAt || nowIso,
        updatedAt: nowIso,
        notes: existingReseller?.notes || `AKN Bayilik Onaylandı. Faaliyet: ${updatedUser.dealerDetails?.businessField || 'Genel'}`
      };

      await adminSaveReseller(syncedReseller);

      const activeRes = getActiveResellerSession();
      if (activeRes && activeRes.uid === uid) {
        setActiveResellerSession(syncedReseller);
      }

      if (actualCreditsAdded > 0) {
        await recordCreditTransaction({
          resellerId: uid,
          resellerName: syncedReseller.resellerName,
          type: 'initial',
          amount: actualCreditsAdded,
          previousBalance: baseCredits,
          newBalance: newCredits,
          description: `Bayi Onayı & İlk Paket Kredi Yüklemesi (+${actualCreditsAdded} Seans)`,
          performedBy: 'Sistem Yöneticisi',
          requestId: `INIT-${uid}`
        });
      }

      // Trigger or promote %40 Sponsor Commission when a dealer added this dealer
      if ((sponsorId || sponsorCode) && initialOrderPrice > 0) {
        const commTx = await recordDealerReferralCommission({
          buyerUid: uid,
          buyerName: syncedReseller.resellerName,
          buyerEmail: updatedUser.email,
          buyerPackageId: initialOrderPackageId,
          packageName: initialOrderPackageName,
          amount: initialOrderPrice,
          orderId: `INIT-${uid}`,
          sponsorResellerId: sponsorId,
          referredByCode: sponsorCode,
          status: 'approved',
          commissionType: 'dealer_referral',
          notes: `Bayi Ekleme (%40) Komisyonu — ${syncedReseller.resellerName} bayilik onayı`
        });
        if (commTx) {
          sponsorCommissionNotice = ` | Üst bayiye +$${commTx.commissionAmount.toLocaleString('tr-TR')} (%${commTx.commissionRate}) komisyon tanımlandı.`;
        }
      }

      try {
        const { ensureRegistrationInvoiceForDealer } = await import('./invoiceManager');
        await ensureRegistrationInvoiceForDealer({
          uid,
          fullName: updatedUser.fullName,
          companyName: syncedReseller.resellerName,
          email: updatedUser.email,
          phone: syncedReseller.phone,
          referralCode: code,
          taxNumber: updatedUser.dealerDetails?.taxNumber,
          taxOffice: updatedUser.dealerDetails?.taxOffice,
          address: updatedUser.dealerDetails?.address,
          packageId: initialOrderPackageId || updatedUser.dealerPackageId || 'pkg-101',
          packageName: initialOrderPackageName,
          scanCredits: creditsToGrant > 0 ? creditsToGrant : newCredits,
          price: initialOrderPrice > 0 ? initialOrderPrice : undefined,
          status: 'paid',
          paymentReference: `Bayi Onayı #${uid}`,
        });
      } catch (invErr) {
        console.debug('Dealer approval invoice notice:', invErr);
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
      }
    } catch (rErr) {
      console.warn('Reseller sync notice:', rErr);
    }

    return {
      success: true,
      message: `${user.fullName} bayiliği onaylandı${actualCreditsAdded > 0 ? ` ve +${actualCreditsAdded} seans kredisi tanımlandı` : ''}. (Güncel Bakiye: ${newCredits} Seans)${sponsorCommissionNotice}`,
      user: updatedUser
    };
  } catch (err: any) {
    console.error('Admin approve dealer error:', err);
    return { success: false, message: err?.message || 'Bayi onaylanırken hata oluştu.' };
  }
}

/**
 * Admin: Create Dealer Account Directly (Manual Admin Dealer Creation with Firebase Auth & Credits Pool)
 */
export async function adminCreateDealerDirectly(data: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  companyName: string;
  taxNumber?: string;
  taxOffice?: string;
  businessField?: string;
  initialCredits?: number;
  customReferralCode?: string;
  commissionRate?: number;
  dealerPackageId?: string;
  sponsorResellerId?: string;
  referredByCode?: string;
  notes?: string;
}): Promise<{ success: boolean; message: string; user?: UserMember; referralCode?: string }> {
  try {
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanFullName = data.fullName.trim();
    const cleanPhone = data.phone.trim();
    const cleanCompany = data.companyName.trim();
    const cleanPassword = data.password.trim();

    if (!cleanEmail || !cleanFullName || !cleanPhone || !cleanCompany || !cleanPassword) {
      return { success: false, message: 'Lütfen Ad Soyad, E-posta, Şifre, Telefon ve Firma Adı alanlarını doldurunuz.' };
    }

    if (cleanPassword.length < 4) {
      return { success: false, message: 'Şifre en az 4 karakter olmalıdır.' };
    }

    const localList = getLocalMembersDirectory();
    if (localList.some(m => m.email && m.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'Bu e-posta adresi ile kayıtlı bir kullanıcı zaten mevcuttur.' };
    }

    const uid = generateUid();
    const initialCredits = Number(data.initialCredits) || 0;
    const {
      generateUniqueReferralCode,
      adminSaveReseller,
      DEALER_REFERRAL_COMMISSION_RATE,
      getDealerPackages,
      DEFAULT_DEALER_PACKAGES,
      recordDealerReferralCommission,
      recordNewUserReferral
    } = await import('./resellerManager');
    const referralCode = (data.customReferralCode || '').trim().toUpperCase() || generateUniqueReferralCode('AURA-BAYI');
    const commissionRate = (data.commissionRate !== undefined && Number(data.commissionRate) > 0)
      ? Number(data.commissionRate)
      : DEALER_REFERRAL_COMMISSION_RATE;
    const sponsorId = (data.sponsorResellerId || '').trim();
    const sponsorCode = (data.referredByCode || '').trim().toUpperCase();

    const newDealerUser: UserMember = {
      uid,
      email: cleanEmail,
      fullName: cleanFullName,
      phone: cleanPhone,
      passwordHash: hashPassword(cleanPassword),
      isAllowed: true, // Directly approved by admin
      isApproved: true,
      expiryDate: null, // Unlimited access
      selectedPackage: data.dealerPackageId || 'pkg-603',
      paymentStatus: 'PAID',
      role: 'dealer',
      dealerStatus: 'approved',
      isDealerRequested: true,
      referralCode,
      creditsBalance: initialCredits,
      cart: [],
      initialPackageCredited: true,
      dealerPackageId: data.dealerPackageId || 'pkg-603',
      dealerDetails: {
        companyName: cleanCompany,
        taxNumber: data.taxNumber || '',
        taxOffice: data.taxOffice || '',
        businessField: data.businessField || 'Biyo-Rezonans & Frekans Kliniği',
        whatsapp: cleanPhone,
        referralCode,
        commissionRate,
        creditsBalance: initialCredits,
        dealerPackageId: data.dealerPackageId || 'pkg-603',
        appliedAt: new Date().toISOString(),
        approvedAt: new Date().toISOString(),
        notes: data.notes || 'Yönetici tarafından doğrudan tanımlandı.',
      },
      resellerId: sponsorId || uid,
      referredByCode: sponsorCode || referralCode,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      notes: data.notes || 'Yönetici tarafından doğrudan oluşturulmuş onaylı bayi hesabı.',
    };

    // Save to Local Directory
    saveToLocalMembersDirectory(newDealerUser);

    // Save to Firestore
    try {
      const docRef = doc(db, 'users', uid);
      await setDoc(docRef, newDealerUser);
    } catch (fsErr) {
      console.warn('Admin create dealer Firestore notice:', fsErr);
    }

    // Directly save into Reseller Directory using the same canonical UID
    try {
      const nowIso = new Date().toISOString();
      await adminSaveReseller({
        uid,
        resellerName: cleanCompany || cleanFullName,
        fullName: cleanFullName,
        businessName: cleanCompany,
        email: cleanEmail,
        phone: cleanPhone,
        referralCode,
        referredByCode: sponsorCode,
        sponsorResellerId: sponsorId,
        commissionRate,
        creditsBalance: initialCredits,
        dealerPackageId: data.dealerPackageId || 'pkg-603',
        status: 'active',
        totalEarnings: 0,
        paidEarnings: 0,
        pendingEarnings: 0,
        totalSalesAmount: 0,
        totalReferredUsers: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
        notes: `Yönetici tarafından oluşturuldu. Başlangıç Kredisi: ${initialCredits}`,
        bankInfo: {
          bankName: 'Belirtilmedi',
          accountHolder: cleanCompany || cleanFullName,
          iban: 'TR',
        }
      });

      if (sponsorId || sponsorCode) {
        await recordNewUserReferral(sponsorId, sponsorCode, newDealerUser);
        const pkgs = [...getDealerPackages(), ...DEFAULT_DEALER_PACKAGES];
        const pkg = pkgs.find(p => p.id === (data.dealerPackageId || 'pkg-603'));
        const pkgPrice = pkg ? Number(pkg.price) : initialCredits;
        if (pkgPrice > 0) {
          await recordDealerReferralCommission({
            buyerUid: uid,
            buyerName: cleanCompany || cleanFullName,
            buyerEmail: cleanEmail,
            buyerPackageId: data.dealerPackageId || 'pkg-603',
            packageName: pkg?.name || 'Bayi Başlangıç Paketi',
            amount: pkgPrice,
            orderId: `INIT-${uid}`,
            sponsorResellerId: sponsorId,
            referredByCode: sponsorCode,
            status: 'approved',
            commissionType: 'dealer_referral',
            notes: `Yönetici tarafından eklenen alt bayi (%40) komisyonu — ${cleanCompany}`
          });
        }
      }

      try {
        const { ensureRegistrationInvoiceForDealer } = await import('./invoiceManager');
        const pkgs = [...getDealerPackages(), ...DEFAULT_DEALER_PACKAGES];
        const pkg = pkgs.find(p => p.id === (data.dealerPackageId || 'pkg-603'));
        await ensureRegistrationInvoiceForDealer({
          uid,
          fullName: cleanFullName,
          companyName: cleanCompany || cleanFullName,
          email: cleanEmail,
          phone: cleanPhone,
          referralCode,
          taxNumber: data.taxNumber,
          taxOffice: data.taxOffice,
          packageId: data.dealerPackageId || 'pkg-603',
          packageName: pkg?.name,
          scanCredits: pkg?.scanCredits || initialCredits || undefined,
          price: pkg?.price || (initialCredits > 0 ? initialCredits : undefined),
          status: 'paid',
          paymentReference: `Yönetici Bayi Tanımlama #${uid}`,
        });
      } catch (invErr) {
        console.debug('Direct dealer invoice creation notice:', invErr);
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
      }
    } catch (rErr) {
      console.warn('Reseller directory sync notice:', rErr);
    }

    return {
      success: true,
      message: `Bayi hesabı başarıyla oluşturuldu! Belirlenen şifre ile anında giriş yapabilir. Kredi Havuzu: ${initialCredits} Seans, Referans Kodu: ${referralCode}`,
      user: newDealerUser,
      referralCode
    };
  } catch (err: any) {
    console.error('Admin create dealer error:', err);
    return { success: false, message: err?.message || 'Bayi hesabı oluşturulurken bir hata meydana geldi.' };
  }
}

/**
 * Admin: Reject dealer application
 */
export async function adminRejectDealer(
  uid: string,
  reason?: string
): Promise<{ success: boolean; message: string; user?: UserMember }> {
  try {
    const localList = getLocalMembersDirectory();
    let user = localList.find(m => m.uid === uid) || getActiveMemberSession();
    if (!user || user.uid !== uid) {
      user = await fetchMemberProfile(uid);
    }
    if (!user) {
      return { success: false, message: 'Kullanıcı hesabı bulunamadı.' };
    }

    const updatedUser: UserMember = {
      ...user,
      dealerStatus: 'rejected',
      isApproved: false,
      isAllowed: false,
      notes: reason ? `${user.notes || ''} [Bayilik Red: ${reason}]` : user.notes,
    };

    saveToLocalMembersDirectory(updatedUser);
    const active = getActiveMemberSession();
    if (active && active.uid === uid) {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(updatedUser));
      window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: updatedUser }));
    }

    try {
      const docRef = doc(db, 'users', uid);
      await setDoc(
        docRef,
        {
          dealerStatus: 'rejected',
          isApproved: false,
          isAllowed: false,
          notes: updatedUser.notes,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
    } catch (fsErr) {
      console.warn('Admin reject dealer Firestore notice:', fsErr);
    }

    try {
      const { getResellerById, adminSaveReseller, getActiveResellerSession, setActiveResellerSession } = await import('./resellerManager');
      const existingRes = await getResellerById(uid);
      if (existingRes) {
        const suspendedRes = {
          ...existingRes,
          status: 'suspended' as const,
          updatedAt: new Date().toISOString()
        };
        await adminSaveReseller(suspendedRes);
        const activeRes = getActiveResellerSession();
        if (activeRes && activeRes.uid === uid) {
          setActiveResellerSession(suspendedRes);
        }
        window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
      }
    } catch {
      // non-blocking
    }

    return {
      success: true,
      message: `${user.fullName} bayilik başvurusu reddedildi.`,
      user: updatedUser
    };
  } catch (err: any) {
    console.error('Admin reject dealer error:', err);
    return { success: false, message: err?.message || 'İşlem başarısız.' };
  }
}

/**
 * Update member's cart
 */
export async function updateMemberCart(uid: string, cart: CartItem[]): Promise<boolean> {
  try {
    const current = getActiveMemberSession();
    if (current && current.uid === uid) {
      current.cart = cart;
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(current));
      saveToLocalMembersDirectory(current);
    }
    
    try {
      const docRef = doc(db, 'users', uid);
      await updateDoc(docRef, { cart });
    } catch (fsErr) {
      console.debug('Update cart Firestore sync notice:', fsErr);
    }
    
    return true;
  } catch (err) {
    console.warn('Update cart warning:', err);
    return false;
  }
}

export interface MemberOrder {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhone?: string;
  packageId?: string;
  packageName: string;
  durationText: string;
  amount: number;
  paymentStatus: 'PAID' | 'PENDING' | 'REJECTED' | 'DEMO';
  date: string;
  referenceNumber?: string;
  paymentMethod?: string;
  notes?: string;
  items?: { packageId: string; name: string; quantity: number; price: number }[];
}

const STORAGE_ORDERS_KEY = 'aurabio_member_orders_history_v1';

/**
 * Update member's chosen package
 */
export async function updateMemberSelectedPackage(uid: string, packageId: string): Promise<boolean> {
  try {
    const current = getActiveMemberSession();
    if (current && current.uid === uid) {
      current.selectedPackage = packageId;
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(current));
      saveToLocalMembersDirectory(current);
    }
    
    try {
      const docRef = doc(db, 'users', uid);
      await updateDoc(docRef, { selectedPackage: packageId });
    } catch (fsErr) {
      console.debug('Update selected package Firestore sync notice:', fsErr);
    }
    
    return true;
  } catch (err) {
    console.warn('Update selected package warning:', err);
    return false;
  }
}

/**
 * Update Member Profile information (Name, Email, Phone, Password)
 */
export async function updateMemberProfile(
  uid: string,
  data: {
    fullName?: string;
    email?: string;
    phone?: string;
    newPassword?: string;
  }
): Promise<{ success: boolean; message: string; user?: UserMember }> {
  try {
    const localList = getLocalMembersDirectory();
    let user = localList.find(m => m.uid === uid) || getActiveMemberSession();

    if (!user || user.uid !== uid) {
      // Try to fetch from firestore if not in local
      user = await fetchMemberProfile(uid);
    }

    if (!user) {
      return { success: false, message: 'Kullanıcı hesabı bulunamadı.' };
    }

    const cleanFullName = data.fullName !== undefined ? data.fullName.trim() : user.fullName;
    const cleanEmail = data.email !== undefined ? data.email.trim().toLowerCase() : user.email;
    const cleanPhone = data.phone !== undefined ? data.phone.trim() : user.phone;

    if (!cleanFullName || !cleanEmail || !cleanPhone) {
      return { success: false, message: 'Ad Soyad, E-posta ve Telefon alanları boş bırakılamaz.' };
    }

    // Check if new email conflicts with another user
    if (cleanEmail !== user.email) {
      const conflict = localList.find(m => m.uid !== uid && m.email && m.email.toLowerCase() === cleanEmail);
      if (conflict) {
        return { success: false, message: 'Bu e-posta adresi başka bir üye tarafından kullanılmaktadır.' };
      }
    }

    const updatedUser: UserMember = {
      ...user,
      fullName: cleanFullName,
      email: cleanEmail,
      phone: cleanPhone,
    };

    if (data.newPassword && data.newPassword.trim().length >= 4) {
      updatedUser.passwordHash = hashPassword(data.newPassword.trim());
    }

    // Save to Local directory & active session
    saveToLocalMembersDirectory(updatedUser);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(updatedUser));
    window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: updatedUser }));

    // Sync to Firestore
    try {
      const docRef = doc(db, 'users', uid);
      const updatePayload: Record<string, any> = {
        fullName: cleanFullName,
        email: cleanEmail,
        phone: cleanPhone,
        updatedAt: new Date().toISOString(),
      };
      if (updatedUser.passwordHash) {
        updatePayload.passwordHash = updatedUser.passwordHash;
      }
      await setDoc(docRef, updatePayload, { merge: true });
    } catch (fsErr) {
      console.warn('Profile Firestore update notice:', fsErr);
    }

    return {
      success: true,
      message: 'Profil ve hesap bilgileriniz başarıyla güncellendi.',
      user: updatedUser,
    };
  } catch (err: any) {
    console.error('Update profile error:', err);
    return {
      success: false,
      message: err?.message || 'Profil güncellenirken bir hata meydana geldi.',
    };
  }
}

/**
 * Record a member order/transaction to LocalStorage and Firestore
 */
export async function recordMemberOrder(order: MemberOrder, user?: UserMember): Promise<boolean> {
  try {
    // 1. Save to LocalStorage
    let orders: MemberOrder[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
      orders = raw ? JSON.parse(raw) : [];
    } catch {
      orders = [];
    }

    const updated = [order, ...orders.filter(o => o.id !== order.id)].slice(0, 100);
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('aurabio_orders_updated'));

    // 2. Save to Firestore collection 'orders'
    try {
      const docRef = doc(db, 'orders', order.id);
      await setDoc(docRef, { ...order, syncedAt: new Date().toISOString() }, { merge: true });
    } catch (fsErr) {
      console.debug('Firestore order record notice:', fsErr);
    }

    // 3. Trigger Affiliate Commission Record
    try {
      const activeUser = user || getActiveMemberSession();
      if (activeUser && order.amount > 0 && order.paymentStatus !== 'DEMO') {
        import('./resellerManager').then(m => {
          m.recordCommissionForOrder(order, activeUser);
        }).catch(() => {});
      }
    } catch {
      // non-blocking
    }

    return true;
  } catch (err) {
    console.warn('Record order error:', err);
    return false;
  }
}

/**
 * Retrieve past orders/purchases for a member
 */
export async function getMemberOrders(uid: string): Promise<MemberOrder[]> {
  const localOrders: MemberOrder[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (raw) {
      const parsed: MemberOrder[] = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        localOrders.push(...parsed.filter(o => o.userId === uid || (o.userEmail && uid.includes(o.userEmail))));
      }
    }
  } catch {
    // non-blocking
  }

  // Also query Firestore collection 'orders'
  try {
    const colRef = collection(db, 'orders');
    const q = query(colRef, where('userId', '==', uid));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const map = new Map<string, MemberOrder>();
      snap.forEach(d => {
        const item = d.data() as MemberOrder;
        if (item.id) map.set(item.id, item);
      });
      localOrders.forEach(o => map.set(o.id, o));
      const merged = Array.from(map.values()).sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(merged));
      return merged;
    }
  } catch (fsErr) {
    console.debug('Firestore getMemberOrders notice:', fsErr);
  }

  return localOrders.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
}

/**
 * Login existing member or administrator
 */
export async function loginMember(
  email: string,
  password: string
): Promise<{ success: boolean; message: string; user?: UserMember }> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      return { success: false, message: 'E-posta ve şifre giriniz.' };
    }

    // 1. Direct Admin Login Check (admin email / password)
    if (ADMIN_EMAILS.includes(cleanEmail) && (cleanPassword === ADMIN_PASSWORD || cleanPassword === ADMIN_SECRET_PIN)) {
      const adminCode = 'AURA-BAYI-AKN01';
      const adminUser: UserMember = {
        uid: 'ADMIN-AKN-01',
        email: cleanEmail,
        fullName: 'Sistem Yöneticisi (AuraBio Admin)',
        phone: ADMIN_PHONE,
        isAllowed: true,
        isApproved: true,
        expiryDate: null,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        role: 'admin',
        referralCode: adminCode,
        isDealerRequested: true,
        dealerStatus: 'approved',
        creditsBalance: 9999,
        dealerDetails: {
          companyName: 'Psikoloji Danışmanlık & Biyo-Frekans Merkezi (Merkez Bayi)',
          phone: ADMIN_PHONE,
          whatsapp: ADMIN_PHONE,
          businessField: 'Psikoloji & Biyo-Rezonans Merkezi',
          taxNumber: 'MERKEZ-01',
          taxOffice: 'Bursa / Nilüfer',
          referralCode: adminCode,
          commissionRate: 40,
          creditsBalance: 9999,
          appliedAt: new Date().toISOString(),
          approvedAt: new Date().toISOString(),
        }
      };
      saveToLocalMembersDirectory(adminUser);
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(adminUser));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: adminUser }));
      }

      // Activate Master Dealer session for Admin
      try {
        const { setActiveResellerSession, adminSaveReseller } = await import('./resellerManager');
        const adminNowIso = new Date().toISOString();
        const adminReseller = {
          uid: 'ADMIN-AKN-01',
          email: cleanEmail,
          fullName: 'Sistem Yöneticisi (AuraBio Admin)',
          phone: ADMIN_PHONE,
          whatsapp: ADMIN_PHONE,
          resellerName: 'AuraBio Merkez Bayilik & Yönetim',
          businessName: 'AuraBio Merkez Bayilik & Yönetim',
          referralCode: adminCode,
          taxNumber: 'MERKEZ-01',
          taxOffice: 'Bursa / Nilüfer',
          commissionRate: 40,
          creditsBalance: 9999,
          status: 'active' as const,
          joinedAt: adminNowIso,
          totalEarnings: 0,
          pendingEarnings: 0,
          paidEarnings: 0,
          clientsCount: 0,
          salesCount: 0,
          totalSalesAmount: 0,
          totalReferredUsers: 0,
          createdAt: adminNowIso,
          updatedAt: adminNowIso,
          bankInfo: {
            bankName: BANK_INFO.bankName,
            accountHolder: BANK_INFO.accountHolder,
            iban: BANK_INFO.iban
          }
        };
        await adminSaveReseller(adminReseller);
        setActiveResellerSession(adminReseller);
      } catch (adminResErr) {
        console.debug('Admin master reseller session notice:', adminResErr);
      }

      return { success: true, message: 'Yönetici & Bayi Yetkili girişi başarılı!', user: adminUser };
    }

    // 2. Try Firestore lookup with auth assurance
    let userData: UserMember | null = null;
    try {
      await ensureFirebaseAuthUser(cleanEmail, cleanPassword);
      const usersCol = collection(db, 'users');
      const q = query(usersCol, where('email', '==', cleanEmail));
      const snap = await getDocs(q);

      if (!snap.empty) {
        const userDoc = snap.docs[0];
        // Firestore document data may not contain uid in legacy records; the document ID is authoritative.
        userData = { ...userDoc.data(), uid: userDoc.id } as UserMember;
      }
    } catch (fsErr) {
      console.debug('Firestore lookup notice:', fsErr);
    }

    // 3. Fallback to local members directory if Firestore unavailable
    if (!userData) {
      const localList = getLocalMembersDirectory();
      const localMatch = localList.find(m => m.email && m.email.toLowerCase() === cleanEmail);
      if (localMatch) {
        userData = localMatch;
      }
    }

    if (!userData) {
      return { success: false, message: 'Bu e-posta adresine ait kayıt bulunamadı.' };
    }

    // Verify password
    if (userData.passwordHash && userData.passwordHash !== hashPassword(cleanPassword)) {
      return { success: false, message: 'Hatalı şifre girdiniz. Lütfen tekrar deneyin.' };
    }

    // Preserve real approval & credit state; reconcile with canonical resellers/{uid} if admin approved via reseller profile
    let reconciledFromReseller = false;
    try {
      const { getResellerById, getOrCreateResellerForUser, setActiveResellerSession } = await import('./resellerManager');
      const liveReseller = await getResellerById(userData.uid);

      if (liveReseller && liveReseller.status === 'active' && userData.role !== 'admin') {
        userData.role = 'dealer';
        userData.isDealerRequested = true;
        userData.dealerStatus = 'approved';
        userData.isApproved = true;
        userData.isAllowed = true;
        userData.paymentStatus = 'PAID';
        if (typeof liveReseller.creditsBalance === 'number') {
          userData.creditsBalance = liveReseller.creditsBalance;
        }
        reconciledFromReseller = true;
      }

      if (typeof userData.creditsBalance !== 'number') {
        userData.creditsBalance = 0;
      }

      const resProfile = liveReseller || await getOrCreateResellerForUser(userData);
      if (resProfile) {
        setActiveResellerSession(resProfile);
      }
    } catch (rErr) {
      console.debug('Login reseller sync notice:', rErr);
    }

    // Update lastLoginAt
    userData.lastLoginAt = new Date().toISOString();
    saveToLocalMembersDirectory(userData);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(userData));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: userData }));
    }

    try {
      const updatePayload: Record<string, any> = {
        lastLoginAt: userData.lastLoginAt,
      };
      if (reconciledFromReseller) {
        updatePayload.role = userData.role;
        updatePayload.dealerStatus = 'approved';
        updatePayload.isApproved = true;
        updatePayload.isAllowed = true;
        updatePayload.paymentStatus = 'PAID';
        updatePayload.creditsBalance = userData.creditsBalance ?? 0;
      }
      await updateDoc(doc(db, 'users', userData.uid), updatePayload);
    } catch {
      // non-blocking
    }

    return { success: true, message: 'Bayi girişi başarılı!', user: userData };
  } catch (err: any) {
    console.error('Member login error:', err);
    return { success: false, message: err?.message || 'Giriş yapılırken bir hata oluştu.' };
  }
}

/**
 * Returns locally active session user
 */
export function getActiveMemberSession(): UserMember | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(STORAGE_SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<UserMember>;
    const email = typeof parsed.email === 'string' ? parsed.email.trim().toLowerCase() : '';
    const uid = typeof parsed.uid === 'string' ? parsed.uid.trim() : '';
    const normalizedUid = uid || (email ? `LOCAL-${email.replace(/[^a-z0-9]+/g, '-')}` : '');
    if (!normalizedUid || !email) return null;

    const normalized = { ...parsed, uid: normalizedUid, email } as UserMember;
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    return null;
  }
}

/**
 * Log out active member
 */
export function logoutMemberSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_SESSION_KEY);
  localStorage.removeItem('aurabio_active_reseller_session_v1');
  sessionStorage.removeItem('aurabio_reseller_manual_logged_out');
  window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: null }));
  window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
}

/**
 * Fetch latest user document from Firestore
 */
export async function fetchMemberProfile(uid: string): Promise<UserMember | null> {
  if (uid === 'ADMIN-AKN-01') {
    return getActiveMemberSession();
  }

  // 1. Try local cache first
  const localList = getLocalMembersDirectory();
  const localUser = localList.find(m => m.uid === uid);

  try {
    const docRef = doc(db, 'users', uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      // Always hydrate uid from the document path so legacy documents remain usable.
      const data = { ...snap.data(), uid: snap.id } as UserMember;
      saveToLocalMembersDirectory(data);
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(data));
      return data;
    }
  } catch (err) {
    console.warn('Fetch member profile Firestore notice (using local session):', err);
  }

  return localUser || getActiveMemberSession();
}

/**
 * Real-time Live Subscription to Member's Approval & Expiry Status
 */
export function subscribeToMemberStatus(
  uid: string,
  onUpdate: (user: UserMember | null) => void
): Unsubscribe {
  if (uid === 'ADMIN-AKN-01') {
    const admin = getActiveMemberSession();
    onUpdate(admin);
    return () => {};
  }

  try {
    const docRef = doc(db, 'users', uid);
    let seenRemoteDoc = false;

    return onSnapshot(
      docRef,
      (snap) => {
        const isFromCache = snap.metadata?.fromCache ?? false;
        if (snap.exists()) {
          seenRemoteDoc = true;
          const data = { ...snap.data(), uid: snap.id } as UserMember;
          saveToLocalMembersDirectory(data);
          localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(data));
          window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: data }));
          onUpdate(data);
        } else if (seenRemoteDoc || !isFromCache) {
          removeFromLocalMembersDirectory(uid);
          const active = getActiveMemberSession();
          if (active && active.uid === uid) {
            logoutMemberSession();
          }
          onUpdate(null);
        }
      },
      (err) => {
        console.debug('Realtime member subscription notice (using local active cache):', err?.message);
        const active = getActiveMemberSession();
        if (active && active.uid === uid) {
          onUpdate(active);
        }
      }
    );
  } catch {
    return () => {};
  }
}

/**
 * Evaluates whether a user currently has access permissions to the application.
 */
export function checkMemberAccess(user: UserMember | null): {
  isLoggedIn: boolean;
  isAdmin: boolean;
  isAllowed: boolean;
  isExpired: boolean;
  isPending: boolean;
  isDemo: boolean;
  remainingDays: number;
  remainingSeconds: number;
  remainingText: string;
  statusBadge: string;
} {
  if (!user) {
    return {
      isLoggedIn: false,
      isAdmin: false,
      isAllowed: false,
      isExpired: false,
      isPending: false,
      isDemo: false,
      remainingDays: 0,
      remainingSeconds: 0,
      remainingText: 'Giriş Yapılmadı',
      statusBadge: 'GİRİŞ GEREKLİ',
    };
  }

  // Super-admin user role
  if (user.role === 'admin' || user.uid === 'ADMIN-AKN-01' || ADMIN_EMAILS.includes(user.email)) {
    return {
      isLoggedIn: true,
      isAdmin: true,
      isAllowed: true,
      isExpired: false,
      isPending: false,
      isDemo: false,
      remainingDays: 9999,
      remainingSeconds: 999999,
      remainingText: 'Yönetici Hesabı (Sınırsız)',
      statusBadge: 'YÖNETİCİ',
    };
  }

  // 2. Dealer / Reseller User Access
  const isDealerAccount = user.role === 'dealer' || 
                          user.dealerStatus === 'approved' || 
                          Boolean(user.dealerDetails) ||
                          (typeof user.selectedPackage === 'string' && user.selectedPackage.includes('dealer')) ||
                          Boolean(user.isDealerRequested);

  if (isDealerAccount) {
    const dealerApproved = user.dealerStatus === 'approved' && user.isApproved !== false && user.isAllowed !== false;
    if (!dealerApproved) {
      return {
        isLoggedIn: true,
        isAdmin: false,
        isAllowed: false,
        isExpired: false,
        isPending: true,
        isDemo: false,
        remainingDays: 0,
        remainingSeconds: 0,
        remainingText: 'Yönetici onayı bekleniyor',
        statusBadge: 'ONAY BEKLİYOR',
      };
    }
    const credits = typeof user.creditsBalance === 'number' ? user.creditsBalance : 0;
    return {
      isLoggedIn: true,
      isAdmin: false,
      isAllowed: true, // Dealer accounts have full access to the app & dealer portal
      isExpired: false,
      isPending: false,
      isDemo: false,
      remainingDays: 999,
      remainingSeconds: 999999,
      remainingText: `${credits} Seans Kredisi (Yetkili Bayi)`,
      statusBadge: `${credits} SEANS`,
    };
  }

  // If credit system is active on user
  const credits = typeof user.creditsBalance === 'number' ? user.creditsBalance : undefined;

  if (credits !== undefined) {
    if (credits > 0) {
      return {
        isLoggedIn: true,
        isAdmin: false,
        isAllowed: true,
        isExpired: false,
        isPending: false,
        isDemo: false,
        remainingDays: 999,
        remainingSeconds: 999999,
        remainingText: `${credits} Seans Kredisi Kaldı`,
        statusBadge: `${credits} SEANS`,
      };
    } else if (user.isAllowed && credits === 0) {
      return {
        isLoggedIn: true,
        isAdmin: false,
        isAllowed: false,
        isExpired: true,
        isPending: false,
        isDemo: false,
        remainingDays: 0,
        remainingSeconds: 0,
        remainingText: '0 Seans Kredisi (Kredi Satın Alınız)',
        statusBadge: 'KREDİ BİTTİ',
      };
    }
  }

  // If not allowed yet
  if (!user.isAllowed) {
    return {
      isLoggedIn: true,
      isAdmin: false,
      isAllowed: false,
      isExpired: false,
      isPending: true,
      isDemo: false,
      remainingDays: 0,
      remainingSeconds: 0,
      remainingText: 'Ödeme Onayı Bekleniyor',
      statusBadge: 'ONAY BEKLİYOR',
    };
  }

  // If expiryDate is null, access is unlimited / indefinite
  if (!user.expiryDate) {
    return {
      isLoggedIn: true,
      isAdmin: false,
      isAllowed: true,
      isExpired: false,
      isPending: false,
      isDemo: false,
      remainingDays: 999,
      remainingSeconds: 999999,
      remainingText: credits !== undefined ? `${credits} Seans Kredisi` : 'Süresiz Lisans',
      statusBadge: credits !== undefined ? `${credits} SEANS` : 'AKTİF',
    };
  }

  const now = Date.now();
  const expTime = new Date(user.expiryDate).getTime();
  const diffMs = expTime - now;

  const isDemo = user.selectedPackage === 'demo-30m' || user.selectedPackage === 'demo-10m' || user.paymentStatus === 'DEMO';

  if (diffMs <= 0) {
    return {
      isLoggedIn: true,
      isAdmin: false,
      isAllowed: false,
      isExpired: true,
      isPending: false,
      isDemo,
      remainingDays: 0,
      remainingSeconds: 0,
      remainingText: isDemo ? 'Demo Süresi Doldu (Paket Satın Alınız)' : 'Süre Doldu (Kredi Alınız)',
      statusBadge: isDemo ? 'DEMO BİTTİ' : 'SÜRESİ BİTTİ',
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let remainingText = '';
  if (days > 0) {
    remainingText = `${days} Gün Kaldı`;
  } else if (hours > 0) {
    remainingText = `${hours}s ${minutes}dk Kaldı`;
  } else {
    // Less than 1 hour (e.g. demo)
    remainingText = `${minutes}dk ${seconds}sn Kaldı ${isDemo ? '(DEMO)' : ''}`;
  }

  return {
    isLoggedIn: true,
    isAdmin: false,
    isAllowed: true,
    isExpired: false,
    isPending: false,
    isDemo,
    remainingDays: days,
    remainingSeconds: totalSeconds,
    remainingText,
    statusBadge: isDemo ? 'DEMO AKTİF' : 'AKTİF',
  };
}

/**
 * Admin: Add / Top-up Scan & Session Credits to a Member or Dealer
 */
export async function adminAddCreditsToMember(
  uid: string,
  creditsToAdd: number
): Promise<{ success: boolean; newBalance: number; message: string }> {
  try {
    const localList = getLocalMembersDirectory();
    let user = localList.find(m => m.uid === uid) || getActiveMemberSession();
    if (!user || user.uid !== uid) {
      user = await fetchMemberProfile(uid);
    }
    if (!user) {
      return { success: false, newBalance: 0, message: 'Kullanıcı bulunamadı.' };
    }

    const currentBalance = Number(user.creditsBalance) || 0;
    const newBalance = Math.max(0, currentBalance + creditsToAdd);
    const shouldApprove = newBalance > 0;

    const updatedUser: UserMember = {
      ...user,
      creditsBalance: newBalance,
      isAllowed: shouldApprove ? true : user.isAllowed,
      isApproved: shouldApprove ? true : user.isApproved,
      dealerStatus: shouldApprove && (user.role === 'dealer' || user.isDealerRequested) ? 'approved' : user.dealerStatus,
      paymentStatus: shouldApprove ? 'PAID' : user.paymentStatus,
      cart: shouldApprove ? [] : user.cart,
      initialPackageCredited: shouldApprove ? true : user.initialPackageCredited,
      dealerDetails: user.dealerDetails
        ? { ...user.dealerDetails, creditsBalance: newBalance }
        : user.dealerDetails,
    };

    saveToLocalMembersDirectory(updatedUser);
    const active = getActiveMemberSession();
    if (active && active.uid === uid) {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(updatedUser));
      window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: updatedUser }));
    }

    try {
      const docRef = doc(db, 'users', uid);
      await setDoc(docRef, {
        creditsBalance: newBalance,
        isAllowed: updatedUser.isAllowed,
        isApproved: updatedUser.isApproved,
        dealerStatus: updatedUser.dealerStatus,
        paymentStatus: updatedUser.paymentStatus,
        cart: updatedUser.cart || [],
        initialPackageCredited: updatedUser.initialPackageCredited || false,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (fsErr) {
      console.warn('Admin add credits Firestore notice:', fsErr);
    }

    // Keep resellers/{uid} synced as well (create if missing for dealer accounts)
    try {
      const { getResellerById, adminSaveReseller, getActiveResellerSession, setActiveResellerSession, getOrCreateResellerForUser } = await import('./resellerManager');
      let res = await getResellerById(uid);
      if (!res && isDealerCandidate(updatedUser)) {
        res = await getOrCreateResellerForUser(updatedUser);
      }
      if (res) {
        const updatedRes = {
          ...res,
          creditsBalance: newBalance,
          status: shouldApprove ? ('active' as const) : res.status,
          updatedAt: new Date().toISOString(),
        };
        await adminSaveReseller(updatedRes);
        const activeRes = getActiveResellerSession();
        if (activeRes && activeRes.uid === uid) {
          setActiveResellerSession(updatedRes);
        }
        window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
      }
    } catch {
      // non-blocking
    }

    return {
      success: true,
      newBalance,
      message: `${user.fullName} kullanıcısına ${creditsToAdd > 0 ? `+${creditsToAdd}` : creditsToAdd} seans kredisi tanımlandı. Yeni Bakiye: ${newBalance} Seans`
    };
  } catch (err: any) {
    console.error('Admin add credits error:', err);
    return { success: false, newBalance: 0, message: err?.message || 'Kredi tanımlanırken hata oluştu.' };
  }
}

function mergeWithRecentLocalMembers(cloudList: UserMember[], deletedIds: Set<string>): UserMember[] {
  const map = new Map<string, UserMember>();
  const nowMs = Date.now();
  getLocalMembersDirectory().forEach((localMember) => {
    if (!localMember?.uid || deletedIds.has(localMember.uid)) return;
    const createdMs = new Date(localMember.createdAt || 0).getTime();
    if (Number.isFinite(createdMs) && nowMs - createdMs <= 120000) {
      map.set(localMember.uid, localMember);
    }
  });
  cloudList.forEach((cloudMember) => {
    if (cloudMember?.uid && !deletedIds.has(cloudMember.uid)) {
      map.set(cloudMember.uid, cloudMember);
    }
  });
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

/**
 * Admin: Real-time live subscription to all `users` documents
 */
export function subscribeToAllMembersAdmin(
  onList: (list: UserMember[]) => void
): Unsubscribe {
  const emitLocal = () => {
    const list = getLocalMembersDirectory().sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    onList(list);
  };

  emitLocal();

  const handleLocal = () => emitLocal();
  window.addEventListener('aurabio_members_updated', handleLocal);
  window.addEventListener('storage', handleLocal);

  // Fast HTTPS REST hydration so Admin Panel never shows (0) on cache-only or slow WebChannel connections
  let cancelled = false;
  fetchFirestoreCollectionRest<UserMember>('users', 'uid')
    .then((restList) => {
      if (cancelled || !restList) return;
      const deletedIds = getDeletedMemberIds();
      const filtered = restList.filter((m) => m && m.uid && !deletedIds.has(m.uid));
      const merged = mergeWithRecentLocalMembers(filtered, deletedIds);
      replaceLocalMembersDirectory(merged);
      onList(merged);
    })
    .catch(() => {});

  try {
    const colRef = collection(db, 'users');
    const unsub = onSnapshot(colRef, (snap) => {
      const deletedIds = getDeletedMemberIds();
      const cloudList: UserMember[] = [];
      snap.forEach((d) => {
        if (!deletedIds.has(d.id)) {
          cloudList.push({ ...d.data(), uid: d.id } as UserMember);
        }
      });

      if (!snap.metadata.fromCache) {
        const merged = mergeWithRecentLocalMembers(cloudList, deletedIds);
        replaceLocalMembersDirectory(merged);
        onList(merged);
      } else if (cloudList.length > 0) {
        const mergedMap = new Map<string, UserMember>();
        getLocalMembersDirectory().forEach(m => { if (m.uid && !deletedIds.has(m.uid)) mergedMap.set(m.uid, m); });
        cloudList.forEach(m => mergedMap.set(m.uid, m));
        onList(Array.from(mergedMap.values()).sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()));
      }
    }, (err) => {
      console.debug('Subscribe all members notice:', err);
    });

    return () => {
      cancelled = true;
      window.removeEventListener('aurabio_members_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
      unsub();
    };
  } catch {
    return () => {
      cancelled = true;
      window.removeEventListener('aurabio_members_updated', handleLocal);
      window.removeEventListener('storage', handleLocal);
    };
  }
}

/**
 * Admin: Get all members from Firestore & local persistent directory
 */
export async function adminGetAllMembers(): Promise<UserMember[]> {
  const deletedIds = getDeletedMemberIds();
  const memberMap = new Map<string, UserMember>();

  // 1. Load local directory
  getLocalMembersDirectory().forEach(m => {
    if (m.uid && !deletedIds.has(m.uid)) memberMap.set(m.uid, m);
  });

  // 2. Query Firestore SDK
  let fetchedFromServer = false;
  try {
    const colRef = collection(db, 'users');
    const snap = await getDocs(colRef);
    const cloudList: UserMember[] = [];
    snap.forEach((d) => {
      const data = { ...d.data(), uid: d.id } as UserMember;
      if (data.uid && !deletedIds.has(data.uid)) {
        cloudList.push(data);
      }
    });

    if (!snap.metadata.fromCache) {
      fetchedFromServer = true;
      const merged = mergeWithRecentLocalMembers(cloudList, deletedIds);
      replaceLocalMembersDirectory(merged);
      return merged;
    }

    cloudList.forEach((data) => {
      memberMap.set(data.uid, data);
      saveToLocalMembersDirectory(data);
    });
  } catch (err) {
    console.debug('Admin get all members Firestore query notice (trying REST / local list):', err);
  }

  // 3. REST fallback if SDK returned from cache or had no records
  if (!fetchedFromServer || memberMap.size === 0) {
    const restList = await fetchFirestoreCollectionRest<UserMember>('users', 'uid');
    if (restList) {
      const filtered = restList.filter((m) => m && m.uid && !deletedIds.has(m.uid));
      const merged = mergeWithRecentLocalMembers(filtered, deletedIds);
      replaceLocalMembersDirectory(merged);
      return merged;
    }
  }

  const list = Array.from(memberMap.values());
  return list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

/**
 * Admin: Set member access permission and duration (days)
 */
export async function adminSetMemberAccess(
  uid: string,
  isAllowed: boolean,
  durationDays?: number | null
): Promise<boolean> {
  try {
    let expiryDateStr: string | null = null;

    if (isAllowed) {
      if (durationDays && durationDays > 0) {
        const exp = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
        expiryDateStr = exp.toISOString();
      } else {
        expiryDateStr = null; // Indefinite / Unlimited
      }
    }

    // Resolve member from local directory or Firestore
    const localList = getLocalMembersDirectory();
    let userToUpdate = localList.find(m => m.uid === uid);
    if (!userToUpdate) {
      userToUpdate = (await fetchMemberProfile(uid)) || undefined;
    }

    // If approving access for a dealer candidate, perform full atomic dealer approval across users + resellers
    if (isAllowed && userToUpdate && isDealerCandidate(userToUpdate) && !isDealerFullyApproved(userToUpdate)) {
      const res = await adminApproveDealer(
        uid,
        userToUpdate.dealerDetails?.referralCode || userToUpdate.referralCode
      );
      if (res.success) return true;
    }

    if (userToUpdate) {
      userToUpdate.isAllowed = isAllowed;
      userToUpdate.isApproved = isAllowed;
      userToUpdate.expiryDate = expiryDateStr;
      userToUpdate.paymentStatus = isAllowed ? 'PAID' : 'REJECTED';
      if (isAllowed && isDealerCandidate(userToUpdate)) {
        userToUpdate.dealerStatus = 'approved';
      }
      saveToLocalMembersDirectory(userToUpdate);
    }

    // If updating current active session
    const current = getActiveMemberSession();
    if (current && current.uid === uid) {
      current.isAllowed = isAllowed;
      current.isApproved = isAllowed;
      current.expiryDate = expiryDateStr;
      current.paymentStatus = isAllowed ? 'PAID' : 'REJECTED';
      if (isAllowed && isDealerCandidate(current)) {
        current.dealerStatus = 'approved';
      }
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(current));
      window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: current }));
    }

    // Update in Firestore
    try {
      const docRef = doc(db, 'users', uid);
      const payload: Record<string, any> = {
        uid,
        isAllowed,
        isApproved: isAllowed,
        expiryDate: expiryDateStr,
        paymentStatus: isAllowed ? 'PAID' : 'REJECTED',
        updatedAt: new Date().toISOString(),
      };
      if (isAllowed && userToUpdate && isDealerCandidate(userToUpdate)) {
        payload.dealerStatus = 'approved';
      }
      await setDoc(docRef, payload, { merge: true });
    } catch (fsErr) {
      console.warn('Admin set member access Firestore update notice:', fsErr);
    }

    // Keep resellers/{uid} synced as well
    try {
      const { getResellerById, adminSaveReseller, getActiveResellerSession, setActiveResellerSession, approvePendingCommissionsForBuyer } = await import('./resellerManager');
      const existingRes = await getResellerById(uid);
      if (existingRes) {
        const nextStatus = isAllowed ? ('active' as const) : ('suspended' as const);
        if (existingRes.status !== nextStatus) {
          const updatedRes = { ...existingRes, status: nextStatus, updatedAt: new Date().toISOString() };
          await adminSaveReseller(updatedRes);
          const activeRes = getActiveResellerSession();
          if (activeRes && activeRes.uid === uid) {
            setActiveResellerSession(updatedRes);
          }
          window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
        }
      }
      if (isAllowed) {
        await approvePendingCommissionsForBuyer(uid);
      }
    } catch (commErr) {
      console.debug('Promote pending commissions notice:', commErr);
    }

    return true;
  } catch (err) {
    console.error('Admin set member access error:', err);
    return false;
  }
}

/**
 * Admin: Delete member record completely (users doc, active session, and linked reseller profile)
 */
export async function adminDeleteMember(uid: string): Promise<boolean> {
  try {
    removeFromLocalMembersDirectory(uid);

    // If the currently active session in browser was this user, clear it immediately and notify listeners
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_SESSION_KEY);
        if (raw) {
          const activeUser = JSON.parse(raw);
          if (activeUser && activeUser.uid === uid) {
            localStorage.removeItem(STORAGE_SESSION_KEY);
            window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: null }));
          }
        }
      } catch {
        // non-blocking
      }
    }

    try {
      const docRef = doc(db, 'users', uid);
      await deleteDoc(docRef);
    } catch (fsErr) {
      console.warn('Admin delete member Firestore notice:', fsErr);
    }

    // Also remove any linked reseller entry so the deleted dealer does not linger in Bayiler
    try {
      const { adminDeleteReseller } = await import('./resellerManager');
      await adminDeleteReseller(uid);
    } catch {
      // non-blocking
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aurabio_members_updated'));
      window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
    }

    return true;
  } catch (err) {
    console.error('Admin delete member error:', err);
    return false;
  }
}
