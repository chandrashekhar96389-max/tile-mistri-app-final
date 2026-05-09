import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { db } from "@/lib/firebase";
import {
  seedJobsIfEmpty,
  listenToJobs,
  updateJobStatus,
  savePartnerProfile,
} from "@/lib/firebaseService";

export interface Job {
  id: string;
  title: string;
  location: string;
  distance: string;
  payment: number;
  tileType: string;
  area: number;
  status: "available" | "active" | "completed" | "pending";
  customerName: string;
  customerPhone: string;
  postedAt: string;
  scheduledDate: string;
  description: string;
  rating?: number;
}

export interface Earning {
  id: string;
  jobId: string;
  jobTitle: string;
  amount: number;
  date: string;
  status: "paid" | "pending";
  paymentMethod: string;
}

export interface PartnerProfile {
  name: string;
  phone: string;
  city: string;
  experience: number;
  rating: number;
  totalJobs: number;
  totalEarnings: number;
  specializations: string[];
  isVerified: boolean;
  joinedDate: string;
  profilePhoto?: string;
}

export type FirebaseStatus = "connecting" | "connected" | "error" | "offline";

interface AppContextType {
  profile: PartnerProfile;
  jobs: Job[];
  earnings: Earning[];
  activeJobs: Job[];
  isLoggedIn: boolean;
  firebaseStatus: FirebaseStatus;
  login: () => void;
  logout: () => void;
  acceptJob: (jobId: string) => void;
  completeJob: (jobId: string) => void;
  totalEarningsThisMonth: number;
  pendingPayments: number;
}

const MOCK_JOBS: Job[] = [
  {
    id: "job_1",
    title: "Bathroom Tile Fitting",
    location: "Koramangala, Bangalore",
    distance: "2.3 km",
    payment: 4500,
    tileType: "Ceramic",
    area: 120,
    status: "available",
    customerName: "Rajesh Kumar",
    customerPhone: "+91 98765 43210",
    postedAt: "10 min ago",
    scheduledDate: "Tomorrow, 9:00 AM",
    description:
      "Full bathroom tile fitting including floor and walls. Customer has already purchased tiles. Need expert grouting skills.",
  },
  {
    id: "job_2",
    title: "Kitchen Floor Tiling",
    location: "Indiranagar, Bangalore",
    distance: "4.1 km",
    payment: 7200,
    tileType: "Vitrified",
    area: 200,
    status: "available",
    customerName: "Priya Sharma",
    customerPhone: "+91 87654 32109",
    postedAt: "25 min ago",
    scheduledDate: "Today, 3:00 PM",
    description:
      "Large kitchen floor area. Requires precision cutting around cabinets and appliances. Vitrified tile experience required.",
  },
  {
    id: "job_3",
    title: "Living Room Marble Work",
    location: "HSR Layout, Bangalore",
    distance: "6.8 km",
    payment: 15000,
    tileType: "Marble",
    area: 450,
    status: "available",
    customerName: "Amit Patel",
    customerPhone: "+91 76543 21098",
    postedAt: "1 hr ago",
    scheduledDate: "Day after tomorrow, 8:00 AM",
    description:
      "Premium marble flooring for large living room. Italian marble tiles provided. Need experienced marble specialist.",
  },
  {
    id: "job_4",
    title: "Balcony Anti-Skid Tiles",
    location: "Whitefield, Bangalore",
    distance: "12.5 km",
    payment: 3200,
    tileType: "Anti-Skid",
    area: 80,
    status: "available",
    customerName: "Sunita Rao",
    customerPhone: "+91 65432 10987",
    postedAt: "2 hr ago",
    scheduledDate: "This weekend, 10:00 AM",
    description:
      "Balcony floor with anti-skid tiles. Waterproofing required before tile fitting. Small but urgent job.",
  },
  {
    id: "job_5",
    title: "Terrace Waterproof Tiling",
    location: "JP Nagar, Bangalore",
    distance: "8.2 km",
    payment: 22000,
    tileType: "Terrace",
    area: 800,
    status: "active",
    customerName: "Venkat Reddy",
    customerPhone: "+91 54321 09876",
    postedAt: "Yesterday",
    scheduledDate: "In progress",
    description:
      "Large terrace tiling with waterproofing. Multiple day job. Accommodation available.",
  },
];

const MOCK_EARNINGS: Earning[] = [
  { id: "e1", jobId: "j1", jobTitle: "Master Bedroom Tiles", amount: 8500, date: "Today", status: "pending", paymentMethod: "UPI" },
  { id: "e2", jobId: "j2", jobTitle: "Office Floor Tiling", amount: 18000, date: "Yesterday", status: "paid", paymentMethod: "Bank Transfer" },
  { id: "e3", jobId: "j3", jobTitle: "Apartment Bathroom", amount: 5500, date: "3 days ago", status: "paid", paymentMethod: "UPI" },
  { id: "e4", jobId: "j4", jobTitle: "Shop Floor Ceramic", amount: 12000, date: "1 week ago", status: "paid", paymentMethod: "Cash" },
  { id: "e5", jobId: "j5", jobTitle: "Duplex Flooring", amount: 35000, date: "2 weeks ago", status: "paid", paymentMethod: "Bank Transfer" },
  { id: "e6", jobId: "j6", jobTitle: "Villa Swimming Pool", amount: 45000, date: "3 weeks ago", status: "paid", paymentMethod: "Cheque" },
];

const MOCK_PROFILE: PartnerProfile = {
  name: "Suresh Tile Master",
  phone: "+91 99887 76655",
  city: "Bangalore",
  experience: 12,
  rating: 4.8,
  totalJobs: 347,
  totalEarnings: 2840000,
  specializations: ["Marble", "Vitrified", "Ceramic", "Mosaic"],
  isVerified: true,
  joinedDate: "January 2023",
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS);
  const [earnings] = useState<Earning[]>(MOCK_EARNINGS);
  const [profile] = useState<PartnerProfile>(MOCK_PROFILE);
  const [firebaseStatus, setFirebaseStatus] = useState<FirebaseStatus>("connecting");
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("tm_logged_in").then((val) => {
      if (val === "true") setIsLoggedIn(true);
    });

    // Connect Firestore directly (no auth required with open security rules)
    initFirestore();

    return () => {
      unsubscribeRef.current?.();
    };
  }, []);

  const initFirestore = async () => {
    try {
      // Seed sample jobs if Firestore is empty
      await seedJobsIfEmpty(MOCK_JOBS);

      // Save demo partner profile
      await savePartnerProfile("demo_partner", MOCK_PROFILE);

      setFirebaseStatus("connected");

      // Listen to real-time job updates
      unsubscribeRef.current = listenToJobs((firestoreJobs) => {
        if (firestoreJobs.length > 0) {
          setJobs(firestoreJobs);
        }
      });
    } catch (err: any) {
      console.warn("Firestore init error:", err?.message ?? err);
      setFirebaseStatus("offline");
      // App continues working with mock data
    }
  };

  const login = async () => {
    await AsyncStorage.setItem("tm_logged_in", "true");
    setIsLoggedIn(true);
  };

  const logout = async () => {
    await AsyncStorage.removeItem("tm_logged_in");
    setIsLoggedIn(false);
  };

  const acceptJob = async (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: "active" as const } : j))
    );
    try {
      await updateJobStatus(jobId, "active");
    } catch (e) {
      console.warn("Firestore update failed:", e);
    }
  };

  const completeJob = async (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: "completed" as const } : j))
    );
    try {
      await updateJobStatus(jobId, "completed");
    } catch (e) {
      console.warn("Firestore update failed:", e);
    }
  };

  const activeJobs = jobs.filter((j) => j.status === "active");
  const totalEarningsThisMonth = earnings
    .filter((e) => e.status === "paid")
    .reduce((sum, e) => sum + e.amount, 0);
  const pendingPayments = earnings
    .filter((e) => e.status === "pending")
    .reduce((sum, e) => sum + e.amount, 0);

  return (
    <AppContext.Provider
      value={{
        profile,
        jobs,
        earnings,
        activeJobs,
        isLoggedIn,
        firebaseStatus,
        login,
        logout,
        acceptJob,
        completeJob,
        totalEarningsThisMonth,
        pendingPayments,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
