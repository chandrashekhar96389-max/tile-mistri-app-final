import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Job, PartnerProfile } from "@/context/AppContext";

const PARTNERS = "partners";
const JOBS = "jobs";

export async function savePartnerProfile(
  uid: string,
  profile: PartnerProfile
): Promise<void> {
  await setDoc(
    doc(db, PARTNERS, uid),
    { ...profile, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function seedJobsIfEmpty(jobs: Job[]): Promise<void> {
  const snap = await getDocs(query(collection(db, JOBS), limit(1)));
  if (!snap.empty) return;
  for (const job of jobs) {
    const { id, ...data } = job;
    await setDoc(doc(db, JOBS, id), {
      ...data,
      createdAt: serverTimestamp(),
    });
  }
}

export async function updateJobStatus(
  jobId: string,
  status: Job["status"]
): Promise<void> {
  await updateDoc(doc(db, JOBS, jobId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export function listenToJobs(callback: (jobs: Job[]) => void) {
  const q = query(
    collection(db, JOBS),
    where("status", "in", ["available", "active"]),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const jobs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Job));
      callback(jobs);
    },
    (err) => {
      console.warn("Firestore listener error:", err.message);
    }
  );
}
