import {
  GoogleAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  CONTENT_SECTION_IDS,
  createDefaultSiteContent,
  sanitizeSectionData,
  type ContentSectionId,
  type SiteContentState,
} from '../data/siteContentDefaults';
import { auth, db } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';

export const ADMIN_EMAILS = [
  'm91681001@gmail.com',
  'lenny.koellner@gmail.com',
] as const;

export const PRIMARY_ADMIN_EMAIL = ADMIN_EMAILS[0];

export function isAuthorizedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase() as (typeof ADMIN_EMAILS)[number]);
}

export async function signInAdminWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInAdminWithEmailPassword(
  email: string,
  password: string,
): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function sendAdminVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkUserIsAdmin(user: User | null): Promise<boolean> {
  if (!user) return false;
  if (user.emailVerified && isAuthorizedAdminEmail(user.email)) {
    return true;
  }

  const adminDocPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (msg.includes('permission') || msg.includes('insufficient')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, adminDocPath);
  }
}

export function subscribeToSiteContent(
  onSectionLoaded: <K extends ContentSectionId>(
    sectionId: K,
    data: SiteContentState[K],
  ) => void,
  onRulesStatus?: (rulesMissing: boolean) => void,
): () => void {
  let cancelled = false;
  const defaults = createDefaultSiteContent();

  async function loadAllSections() {
    try {
      const snapshots = await Promise.all(
        CONTENT_SECTION_IDS.map((sectionId) =>
          getDoc(doc(db, 'siteContent', sectionId)).then((snap) => ({
            sectionId,
            snap,
          })),
        ),
      );
      if (cancelled) return;
      onRulesStatus?.(false);

      for (const { sectionId, snap } of snapshots) {
        if (!snap.exists()) {
          onSectionLoaded(sectionId, defaults[sectionId]);
        } else {
          const raw = snap.data() as SiteContentState[typeof sectionId];
          const clean = sanitizeSectionData(sectionId, raw);
          onSectionLoaded(sectionId, clean);
        }
      }
    } catch (error) {
      if (cancelled) return;
      const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
      if (msg.includes('permission') || msg.includes('insufficient')) {
        onRulesStatus?.(true);
        return;
      }
      // Offline / network fallback keeps default editorial data active
      console.warn('SiteContent sync paused (using defaults):', msg);
    }
  }

  void loadAllSections();

  return () => {
    cancelled = true;
  };
}

export async function saveSiteContentSection<K extends ContentSectionId>(
  sectionId: K,
  data: SiteContentState[K],
): Promise<SiteContentState[K]> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Nicht angemeldet. Bitte zuerst anmelden.');
  }

  const sanitized = sanitizeSectionData(sectionId, data);
  const docPath = `siteContent/${sectionId}`;

  try {
    await setDoc(doc(db, 'siteContent', sectionId), {
      ...sanitized,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function resetSiteContentSection(
  sectionId: ContentSectionId,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Nicht angemeldet. Bitte zuerst anmelden.');
  }
  const docPath = `siteContent/${sectionId}`;
  try {
    await deleteDoc(doc(db, 'siteContent', sectionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
