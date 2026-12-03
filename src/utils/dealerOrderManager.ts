import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  getDocs,
  query,
  onSnapshot,
  where,
  limit,
  Unsubscribe
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DealerPackage } from './resellerManager';
import { BANK_INFO } from './authManager';

export interface DealerPackageOrder {
  id: string;
  resellerId: string;
  resellerName: string;
  resellerEmail: string;
  resellerPhone?: string;
  packageId: string;
  packageName: string;
  scanCredits: number;
  price: number;
  priceText: string;
  status: 'pending' | 'approved' | 'rejected';
  paymentMethod: 'bank_transfer' | 'manual';
  paymentReference?: string;
  adminNote?: string;
  createdAt: string;
  approvedAt?: string;
  rejectedAt?: string;
}

const STORAGE_DEALER_ORDERS_KEY = 'aurabio_dealer_package_orders_v1';

export function getLocalDealerOrders(): DealerPackageOrder[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_DEALER_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalDealerOrders(orders: DealerPackageOrder[], silent = false): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_DEALER_ORDERS_KEY, JSON.stringify(orders));
    if (!silent) {
      window.dispatchEvent(new CustomEvent('aurabio_dealer_orders_updated'));
    }
  } catch (e) {
    console.warn('Save local dealer orders error:', e);
  }
}

/**
 * Fetch all dealer package purchase requests
 */
export async function getAllDealerPackageOrders(): Promise<DealerPackageOrder[]> {
  try {
    const colRef = collection(db, 'dealer_package_orders');
    const snapshot = await getDocs(colRef);
    const list: DealerPackageOrder[] = [];
    snapshot.forEach(docSnap => {
      list.push({ ...(docSnap.data() as DealerPackageOrder), id: docSnap.id });
    });
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (!snapshot.metadata.fromCache) {
      saveLocalDealerOrders(list, true);
      return list;
    }
    if (list.length > 0) {
      saveLocalDealerOrders(list, true);
      return list;
    }
  } catch (err) {
    console.debug('Firestore get dealer package orders fallback:', err);
  }
  return getLocalDealerOrders();
}

/**
 * Real-time listener for dealer package purchase orders
 */
export function subscribeToDealerPackageOrders(
  onUpdate: (orders: DealerPackageOrder[]) => void,
  resellerFilter?: string
): Unsubscribe {
  const cleanFilter = (resellerFilter || '').trim().toLowerCase();
  const matches = (order: DealerPackageOrder) => {
    if (!cleanFilter) return true;
    return [order.resellerId, order.resellerEmail, order.resellerName]
      .some(value => (value || '').trim().toLowerCase() === cleanFilter);
  };
  const emitLocal = () => onUpdate(getLocalDealerOrders().filter(matches));
  emitLocal();

  const handleLocal = () => emitLocal();
  window.addEventListener('storage', handleLocal);
  window.addEventListener('aurabio_dealer_orders_updated', handleLocal);

  try {
    const rawFilter = (resellerFilter || '').trim();
    const source = collection(db, 'dealer_package_orders');
    const orderQuery = cleanFilter
      ? query(source, where('resellerId', '==', rawFilter), limit(100))
      : query(source, limit(500));
    const unsub = onSnapshot(orderQuery, (snapshot) => {
      const list = snapshot.docs.map(docSnap => ({ ...docSnap.data(), id: docSnap.id } as DealerPackageOrder))
        .filter(matches)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      if (!cleanFilter && !snapshot.metadata.fromCache) {
        saveLocalDealerOrders(list, true);
      }
      onUpdate(list);
    }, (err) => console.debug('Firestore dealer orders live sync notice:', err));

    return () => {
      window.removeEventListener('storage', handleLocal);
      window.removeEventListener('aurabio_dealer_orders_updated', handleLocal);
      unsub();
    };
  } catch {
    return () => {
      window.removeEventListener('storage', handleLocal);
      window.removeEventListener('aurabio_dealer_orders_updated', handleLocal);
    };
  }
}

/**
 * Reseller creates a package purchase order (PENDING ADMIN APPROVAL)
 */
export async function requestDealerPackagePurchase(
  resellerId: string,
  resellerName: string,
  resellerEmail: string,
  resellerPhone: string | undefined,
  pkg: DealerPackage,
  paymentReference?: string
): Promise<{ success: boolean; message: string; order?: DealerPackageOrder }> {
  try {
    const orderId = `DORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const newOrder: DealerPackageOrder = {
      id: orderId,
      resellerId,
      resellerName,
      resellerEmail,
      resellerPhone: resellerPhone || '',
      packageId: pkg.id,
      packageName: pkg.name,
      scanCredits: pkg.scanCredits,
      price: pkg.price,
      priceText: pkg.priceText || `$${pkg.price.toLocaleString('tr-TR')}`,
      status: 'pending',
      paymentMethod: 'bank_transfer',
      paymentReference: paymentReference || '',
      createdAt: new Date().toISOString(),
    };

    const currentOrders = getLocalDealerOrders();
    const updatedOrders = [newOrder, ...currentOrders.filter(o => o.id !== orderId)];
    saveLocalDealerOrders(updatedOrders);

    try {
      const docRef = doc(db, 'dealer_package_orders', orderId);
      await setDoc(docRef, newOrder);
    } catch (fsErr) {
      console.warn('Firestore create dealer package order notice:', fsErr);
    }

    return {
      success: true,
      message: `Siparişiniz (${orderId}) başarıyla oluşturuldu. Banka havaleniz yönetici tarafından kontrol edilip onaylandıktan sonra ${pkg.scanCredits} seans kredisi bayi hesabınıza yüklenecektir.`,
      order: newOrder
    };
  } catch (err: any) {
    console.error('Request dealer package purchase error:', err);
    return {
      success: false,
      message: err?.message || 'Sipariş oluşturulurken bir hata oluştu.'
    };
  }
}

/**
 * Admin approves dealer package order -> ACTUALLY ADDS CREDITS TO DEALER / RESELLER
 */
export async function adminApproveDealerPackageOrder(
  orderId: string,
  adminNote?: string
): Promise<{ success: boolean; message: string; newTotalCredits?: number }> {
  try {
    const allOrders = await getAllDealerPackageOrders();
    const orderIndex = allOrders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) {
      return { success: false, message: 'Sipariş bulunamadı.' };
    }

    const order = allOrders[orderIndex];
    if (order.status === 'approved') {
      return { success: false, message: 'Bu sipariş daha önce onaylanmıştır.' };
    }

    // 1. Credit Reseller / Dealer
    const { getAllResellers, saveLocalResellers, getActiveResellerSession, setActiveResellerSession, generateUniqueReferralCode } = await import('./resellerManager');
    const resellers = await getAllResellers();
    const cleanEmail = (order.resellerEmail || '').trim().toLowerCase();
    const cleanPhone = (order.resellerPhone || '').replace(/[^0-9]/g, '');
    
    let rIdx = resellers.findIndex(r => 
      (order.resellerId && r.uid === order.resellerId) || 
      (cleanEmail && r.email && r.email.toLowerCase() === cleanEmail) ||
      (cleanPhone && r.phone && r.phone.replace(/[^0-9]/g, '') === cleanPhone)
    );
    
    let updatedCredits = order.scanCredits;

    if (rIdx >= 0) {
      const res = resellers[rIdx];
      const curCredits = typeof res.creditsBalance === 'number' ? res.creditsBalance : 0;
      updatedCredits = curCredits + order.scanCredits;
      res.creditsBalance = updatedCredits;
      res.dealerPackageId = order.packageId;
      res.status = 'active';
      res.updatedAt = new Date().toISOString();
      resellers[rIdx] = res;
      saveLocalResellers(resellers);

      const activeRes = getActiveResellerSession();
      if (activeRes && (activeRes.uid === res.uid || (activeRes.email && activeRes.email.toLowerCase() === cleanEmail))) {
        setActiveResellerSession(res);
      }

      try {
        const docRef = doc(db, 'resellers', res.uid);
        await setDoc(docRef, { 
          creditsBalance: updatedCredits, 
          dealerPackageId: order.packageId,
          status: 'active',
          updatedAt: res.updatedAt 
        }, { merge: true });
      } catch (e) {
        console.debug('Firestore update reseller after approval notice:', e);
      }
    } else {
      // Create new Reseller record if it didn't exist in resellers table
      const newResellerUid = order.resellerId || `RESELLER-${Date.now()}`;
      const newReferralCode = generateUniqueReferralCode();
      const newResellerObj = {
        uid: newResellerUid,
        resellerName: order.resellerName || 'Bayi',
        email: order.resellerEmail || '',
        phone: order.resellerPhone || '',
        referralCode: newReferralCode,
        commissionRate: 40,
        creditsBalance: order.scanCredits,
        dealerPackageId: order.packageId,
        bankInfo: {
          bankName: '',
          accountHolder: order.resellerName || '',
          iban: ''
        },
        status: 'active' as const,
        totalEarnings: 0,
        paidEarnings: 0,
        pendingEarnings: 0,
        totalSalesAmount: 0,
        totalReferredUsers: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes: `Paket siparişi (${order.id}) ile otomatik oluşturuldu.`
      };
      resellers.push(newResellerObj);
      saveLocalResellers(resellers);

      try {
        const docRef = doc(db, 'resellers', newResellerUid);
        await setDoc(docRef, newResellerObj, { merge: true });
      } catch (e) {
        console.debug('Firestore create reseller notice:', e);
      }
    }

    // 2. Also credit User Member profile if exists
    const { getActiveMemberSession, fetchMemberProfile, getLocalMembersDirectory, saveToLocalMembersDirectory } = await import('./authManager');
    const localMembers = getLocalMembersDirectory();
    let user = localMembers.find(m => 
      (order.resellerId && m.uid === order.resellerId) ||
      (cleanEmail && m.email && m.email.toLowerCase() === cleanEmail) ||
      (cleanPhone && m.phone && m.phone.replace(/[^0-9]/g, '') === cleanPhone)
    ) || getActiveMemberSession();

    if (!user && order.resellerId) {
      user = await fetchMemberProfile(order.resellerId);
    }

    if (user) {
      const curUserCredits = typeof user.creditsBalance === 'number' ? user.creditsBalance : 0;
      const finalCredits = curUserCredits + order.scanCredits;
      user.creditsBalance = finalCredits;
      user.dealerPackageId = order.packageId;
      user.role = 'dealer';
      user.dealerStatus = 'approved';
      user.isApproved = true;
      user.isAllowed = true;
      user.paymentStatus = 'PAID';
      user.cart = [];
      user.initialPackageCredited = true;
      if (user.dealerDetails) {
        user.dealerDetails.creditsBalance = finalCredits;
        user.dealerDetails.companyName = order.resellerName || user.dealerDetails.companyName;
      }

      saveToLocalMembersDirectory(user);
      const activeMember = getActiveMemberSession();
      if (activeMember && activeMember.uid === user.uid) {
        localStorage.setItem('aurabio_active_session_v1', JSON.stringify(user));
        window.dispatchEvent(new CustomEvent('aurabio_session_updated', { detail: user }));
      }

      try {
        const docRef = doc(db, 'users', user.uid);
        await setDoc(docRef, {
          creditsBalance: finalCredits,
          dealerPackageId: order.packageId,
          role: 'dealer',
          dealerStatus: 'approved',
          isApproved: true,
          isAllowed: true,
          paymentStatus: 'PAID',
          cart: [],
          initialPackageCredited: true,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (e) {
        console.debug('Firestore update user after approval notice:', e);
      }
    }

    // 3. Mark order approved
    order.status = 'approved';
    order.approvedAt = new Date().toISOString();
    if (adminNote) order.adminNote = adminNote;

    allOrders[orderIndex] = order;
    saveLocalDealerOrders(allOrders);

    try {
      const docRef = doc(db, 'dealer_package_orders', orderId);
      await setDoc(docRef, order, { merge: true });
    } catch (fsErr) {
      console.warn('Firestore approve dealer order notice:', fsErr);
    }

    // 4. Auto-generate official Digital E-Invoice for this dealer order
    try {
      const { createInvoiceForDealerOrder } = await import('./invoiceManager');
      await createInvoiceForDealerOrder(order, rIdx >= 0 ? resellers[rIdx] : undefined);
    } catch (invErr) {
      console.debug('Auto invoice generation notice:', invErr);
    }

    // 5. Credit %40 Dealer-Adds-Dealer Commission to sponsor reseller (if applicable)
    let sponsorCommissionNotice = '';
    try {
      const buyerReseller = rIdx >= 0 ? resellers[rIdx] : undefined;
      const sponsorId = buyerReseller?.sponsorResellerId || user?.resellerId || '';
      const sponsorCode = buyerReseller?.referredByCode || user?.referredByCode || '';
      if ((sponsorId || sponsorCode) && order.price > 0) {
        const { recordDealerReferralCommission } = await import('./resellerManager');
        const comm = await recordDealerReferralCommission({
          buyerUid: buyerReseller?.uid || user?.uid || order.resellerId,
          buyerName: order.resellerName || user?.fullName || 'Yetkili Bayi',
          buyerEmail: order.resellerEmail || user?.email || '',
          buyerPackageId: order.packageId,
          packageName: order.packageName,
          amount: order.price,
          orderId: order.id,
          sponsorResellerId: sponsorId,
          referredByCode: sponsorCode,
          status: 'approved',
          commissionType: 'dealer_order',
          notes: `Bayi Paket Siparişi (%${40}) Komisyonu — ${order.resellerName} (#${order.id})`,
        });
        if (comm) {
          sponsorCommissionNotice = ` Üst bayiye +$${comm.commissionAmount.toLocaleString('tr-TR')} (%${comm.commissionRate}) komisyon işlendi.`;
        }
      }
    } catch (commErr) {
      console.debug('Dealer order sponsor commission notice:', commErr);
    }

    // Broadcast globally
    window.dispatchEvent(new CustomEvent('aurabio_reseller_session_updated'));
    window.dispatchEvent(new CustomEvent('aurabio_dealer_orders_updated'));
    window.dispatchEvent(new CustomEvent('aurabio_resellers_updated'));
    window.dispatchEvent(new CustomEvent('aurabio_commissions_updated'));
    window.dispatchEvent(new CustomEvent('aurabio_invoices_updated'));

    return {
      success: true,
      message: `Sipariş onaylandı! ${order.resellerName} bayisine +${order.scanCredits} seans kredisi yüklendi. (Yeni Kredi Bakiyesi: ${updatedCredits})${sponsorCommissionNotice}`,
      newTotalCredits: updatedCredits
    };
  } catch (err: any) {
    console.error('Admin approve dealer order error:', err);
    return { success: false, message: err?.message || 'Sipariş onaylanırken hata oluştu.' };
  }
}

/**
 * Admin rejects dealer package order
 */
export async function adminRejectDealerPackageOrder(
  orderId: string,
  adminNote?: string
): Promise<{ success: boolean; message: string }> {
  try {
    const allOrders = await getAllDealerPackageOrders();
    const orderIndex = allOrders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) {
      return { success: false, message: 'Sipariş bulunamadı.' };
    }

    const order = allOrders[orderIndex];
    order.status = 'rejected';
    order.rejectedAt = new Date().toISOString();
    if (adminNote) order.adminNote = adminNote;

    allOrders[orderIndex] = order;
    saveLocalDealerOrders(allOrders);

    try {
      const docRef = doc(db, 'dealer_package_orders', orderId);
      await setDoc(docRef, order, { merge: true });
    } catch (fsErr) {
      console.warn('Firestore reject dealer order notice:', fsErr);
    }

    window.dispatchEvent(new CustomEvent('aurabio_dealer_orders_updated'));

    return {
      success: true,
      message: `Sipariş (#${orderId}) reddedildi.`
    };
  } catch (err: any) {
    console.error('Admin reject dealer order error:', err);
    return { success: false, message: err?.message || 'Sipariş reddedilirken hata oluştu.' };
  }
}
