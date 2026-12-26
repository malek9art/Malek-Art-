import { 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc, 
  getDoc,
  updateDoc,
  onSnapshot,
  query,
  where
} from "firebase/firestore";
import { db } from "./firebase";
import { Project, Service, Skill, ContactMessage, SiteConfig, ClientReview, CustomFontData } from "../types";

// Helper to convert Firebase query snapshot to list
async function getCollectionData<T>(collectionName: string): Promise<T[]> {
  try {
    const colRef = collection(db, collectionName);
    const snapshot = await getDocs(colRef);
    const items: T[] = [];
    snapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as unknown as T);
    });
    return items;
  } catch (error) {
    console.warn(`[Offline/Sync Notice] Could not fetch collection ${collectionName}:`, error);
    throw error;
  }
}

// 1. Projects DB Functions
export async function getProjectsDB(): Promise<Project[]> {
  return getCollectionData<Project>("projects");
}

export async function saveProjectDB(project: Project): Promise<void> {
  try {
    const docRef = doc(db, "projects", project.id);
    await setDoc(docRef, project);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error saving project:", error);
    throw error;
  }
}

export async function deleteProjectDB(id: string): Promise<void> {
  try {
    const docRef = doc(db, "projects", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error deleting project:", error);
    throw error;
  }
}

// 2. Services DB Functions
export async function getServicesDB(): Promise<Service[]> {
  return getCollectionData<Service>("services");
}

export async function saveServiceDB(service: Service): Promise<void> {
  try {
    const docRef = doc(db, "services", service.id);
    await setDoc(docRef, service);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error saving service:", error);
    throw error;
  }
}

export async function deleteServiceDB(id: string): Promise<void> {
  try {
    const docRef = doc(db, "services", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error deleting service:", error);
    throw error;
  }
}

// 3. Skills DB Functions
export async function getSkillsDB(): Promise<Skill[]> {
  return getCollectionData<Skill>("skills");
}

export async function saveSkillDB(skill: Skill): Promise<void> {
  try {
    const docRef = doc(db, "skills", skill.id);
    await setDoc(docRef, skill);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error saving skill:", error);
    throw error;
  }
}

export async function deleteSkillDB(id: string): Promise<void> {
  try {
    const docRef = doc(db, "skills", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error deleting skill:", error);
    throw error;
  }
}

// 4. Reviews DB Functions
export async function getReviewsDB(): Promise<ClientReview[]> {
  return getCollectionData<ClientReview>("reviews");
}

export async function saveReviewDB(review: ClientReview): Promise<void> {
  try {
    const docRef = doc(db, "reviews", review.id);
    await setDoc(docRef, review);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error saving review:", error);
    throw error;
  }
}

export async function deleteReviewDB(id: string): Promise<void> {
  try {
    const docRef = doc(db, "reviews", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error deleting review:", error);
    throw error;
  }
}

// 5. Config DB Functions
export async function getConfigDB(): Promise<SiteConfig | null> {
  try {
    const docRef = doc(db, "config", "site_config");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as SiteConfig;
    }
    return null;
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error fetching site config:", error);
    throw error;
  }
}

export async function saveConfigDB(config: SiteConfig): Promise<void> {
  try {
    const docRef = doc(db, "config", "site_config");
    await setDoc(docRef, config);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error saving site config:", error);
    throw error;
  }
}

// 6. Contact Messages DB Functions
export async function getMessagesDB(): Promise<ContactMessage[]> {
  return getCollectionData<ContactMessage>("messages");
}

export async function saveMessageDB(message: ContactMessage): Promise<void> {
  try {
    const docRef = doc(db, "messages", message.id);
    await setDoc(docRef, message);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error saving message:", error);
    throw error;
  }
}

export async function deleteMessageDB(id: string): Promise<void> {
  try {
    const docRef = doc(db, "messages", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error deleting message:", error);
    throw error;
  }
}

// 9. Real-time Subscription Functions for live instant updates on all devices
export function subscribeConfig(onUpdate: (config: SiteConfig) => void): () => void {
  const docRef = doc(db, "config", "site_config");
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      onUpdate(docSnap.data() as SiteConfig);
    }
  }, (error) => {
    console.warn("Error in live config subscription:", error);
  });
}

export function subscribeProjects(onUpdate: (projects: Project[]) => void): () => void {
  const colRef = collection(db, "projects");
  return onSnapshot(colRef, (snapshot) => {
    // An empty result read from the local cache (offline, or Firestore blocked
    // by the network) is not real data: keep what the app already shows.
    if (snapshot.empty && snapshot.metadata.fromCache) return;
    const items: Project[] = [];
    snapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as unknown as Project);
    });
    // Sort projects by sortOrder if available
    items.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    onUpdate(items);
  }, (error) => {
    console.warn("Error in live projects subscription:", error);
  });
}

export function subscribeServices(onUpdate: (services: Service[]) => void): () => void {
  const colRef = collection(db, "services");
  return onSnapshot(colRef, (snapshot) => {
    // An empty result read from the local cache (offline, or Firestore blocked
    // by the network) is not real data: keep what the app already shows.
    if (snapshot.empty && snapshot.metadata.fromCache) return;
    const items: Service[] = [];
    snapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as unknown as Service);
    });
    onUpdate(items);
  }, (error) => {
    console.warn("Error in live services subscription:", error);
  });
}

export function subscribeSkills(onUpdate: (skills: Skill[]) => void): () => void {
  const colRef = collection(db, "skills");
  return onSnapshot(colRef, (snapshot) => {
    // An empty result read from the local cache (offline, or Firestore blocked
    // by the network) is not real data: keep what the app already shows.
    if (snapshot.empty && snapshot.metadata.fromCache) return;
    const items: Skill[] = [];
    snapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as unknown as Skill);
    });
    onUpdate(items);
  }, (error) => {
    console.warn("Error in live skills subscription:", error);
  });
}

export function subscribeReviews(
  onUpdate: (reviews: ClientReview[]) => void,
  includePending = false
): () => void {
  // Visitors may read approved reviews only (see firestore.rules), so they must
  // ask for exactly those; signed-in staff also get the pending ones to moderate.
  const colRef = collection(db, "reviews");
  const source = includePending ? colRef : query(colRef, where("status", "==", "approved"));
  return onSnapshot(source, (snapshot) => {
    // An empty result read from the local cache (offline, or Firestore blocked
    // by the network) is not real data: keep what the app already shows.
    if (snapshot.empty && snapshot.metadata.fromCache) return;
    const items: ClientReview[] = [];
    snapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as unknown as ClientReview);
    });
    onUpdate(items);
  }, (error) => {
    console.warn("Error in live reviews subscription:", error);
  });
}

export function subscribeMessages(onUpdate: (messages: ContactMessage[]) => void): () => void {
  const colRef = collection(db, "messages");
  return onSnapshot(colRef, (snapshot) => {
    // An empty result read from the local cache (offline, or Firestore blocked
    // by the network) is not real data: keep what the app already shows.
    if (snapshot.empty && snapshot.metadata.fromCache) return;
    const items: ContactMessage[] = [];
    snapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() } as unknown as ContactMessage);
    });
    // Sort messages by timestamp or date if available
    items.sort((a, b) => new Date(b.date || "").getTime() - new Date(a.date || "").getTime());
    onUpdate(items);
  }, (error) => {
    console.warn("Error in live messages subscription:", error);
  });
}

// 7. Custom Uploaded Font Functions (stored under config/custom_font, which is
//    covered by the existing `match /config/{id}` security rule — public read,
//    authenticated write — so no rules redeploy is required).
export async function getCustomFontDB(): Promise<CustomFontData | null> {
  try {
    const docRef = doc(db, "config", "custom_font");
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap.data() as CustomFontData) : null;
  } catch (error) {
    console.warn("[Offline/Sync Notice] Could not fetch custom font:", error);
    return null;
  }
}

export async function saveCustomFontDB(font: CustomFontData): Promise<void> {
  try {
    const docRef = doc(db, "config", "custom_font");
    await setDoc(docRef, font);
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error saving custom font:", error);
    throw error;
  }
}

export async function clearCustomFontDB(): Promise<void> {
  try {
    await deleteDoc(doc(db, "config", "custom_font"));
  } catch (error) {
    console.warn("[Offline/Sync Notice] Error clearing custom font:", error);
  }
}

export function subscribeCustomFont(onUpdate: (font: CustomFontData | null) => void): () => void {
  const docRef = doc(db, "config", "custom_font");
  return onSnapshot(
    docRef,
    (docSnap) => {
      // A missing doc read from the local cache (offline / not synced yet) is
      // not a deletion: keep the cached font until the server confirms.
      if (docSnap.metadata.fromCache && !docSnap.exists()) return;
      onUpdate(docSnap.exists() ? (docSnap.data() as CustomFontData) : null);
    },
    (error) => {
      console.warn("Error in live custom font subscription:", error);
    }
  );
}

