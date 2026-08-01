
import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { db } from "../lib/firebase";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
  doc,
  setDoc,
  updateDoc,
  addDoc,
  getDocs,
  arrayUnion,
  arrayRemove,
  where,
} from "firebase/firestore";
import { useAuth } from "./AuthContext";
import {
  SupportTicket,
  ProductInsight,
  RoadmapItem,
  ReleaseNote,
  ProductAnnouncement,
  FeedbackItem as Feedback,
  HelpArticle as DocArticle,
  OnboardingState,
} from "../types";

interface ProductGrowthContextType {
  onboarding: OnboardingState | null;
  roadmap: RoadmapItem[];
  releaseNotes: ReleaseNote[];
  announcements: ProductAnnouncement[];
  feedback: Feedback[];
  articles: DocArticle[];
  categories: any[];
  faqs: any[];
  supportTickets: SupportTicket[];
  healthMetrics: any[];
  productInsights: ProductInsight[];
  analytics: any[];
  diagnostics: any[];

  // Operations
  completeOnboardingStep: (stepId: string) => Promise<void>;
  skipOnboarding: () => Promise<void>;
  submitFeedback: (feedback: any) => Promise<void>;
  voteOnRoadmap: (itemId: string) => Promise<void>;
  voteOnFeedback: (feedbackId: string) => Promise<void>;
  submitSupportTicket: (ticket: any) => Promise<void>;
  addTicketMessage: (ticketId: string, content: string, role: "user" | "assistant") => Promise<void>;
  dismissAnnouncement: (announcementId: string) => Promise<void>;
  searchDocs: (query: string) => DocArticle[];
}

const ProductGrowthContext = createContext<ProductGrowthContextType | undefined>(undefined);

export function ProductGrowthProvider({ children }: { children: ReactNode }) {
  const [onboarding, setOnboarding] = useState<OnboardingState | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>([]);
  const [releaseNotes, setReleaseNotes] = useState<ReleaseNote[]>([]);
  const [announcements, setAnnouncements] = useState<ProductAnnouncement[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [articles, setArticles] = useState<DocArticle[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [healthMetrics, setHealthMetrics] = useState<any[]>([]);
  const [productInsights, setProductInsights] = useState<ProductInsight[]>([]);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [diagnostics, setDiagnostics] = useState<any[]>([]);

  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const unsubs: (() => void)[] = [];

    // Onboarding
    const onboardingRef = doc(db, "onboarding", user.id);
    unsubs.push(
      onSnapshot(onboardingRef, (snap) => {
        if (snap.exists()) {
          setOnboarding(snap.data() as OnboardingState);
        } else {
          // Initialize onboarding if not exists
          const initialState: OnboardingState = {
            userId: user.id,
            steps: [
              { id: "welcome", title: "Welcome Experience", description: "Get started with Sophisticated Work", isCompleted: false, order: 1 },
              { id: "setup", title: "Workspace Setup", description: "Configure your enterprise environment", isCompleted: false, order: 2 },
              { id: "project", title: "Create First Project", description: "Start organizing your work", isCompleted: false, order: 3 },
              { id: "team", title: "Create First Team", description: "Invite your collaborators", isCompleted: false, order: 4 },
              { id: "profile", title: "Complete Profile", description: "Help others recognize you", isCompleted: false, order: 5 },
            ],
            progress: 0,
            isTourCompleted: false,
          };
          setDoc(onboardingRef, initialState);
        }
      })
    );

    // Roadmap
    unsubs.push(
      onSnapshot(query(collection(db, "roadmap"), orderBy("votes", "desc")), (snap) => {
        setRoadmap(snap.docs.map(d => ({ id: d.id, ...d.data() } as RoadmapItem)));
      })
    );

    // Release Notes
    unsubs.push(
      onSnapshot(query(collection(db, "releaseNotes"), orderBy("publishedAt", "desc")), (snap) => {
        setReleaseNotes(snap.docs.map(d => ({ id: d.id, ...d.data() } as ReleaseNote)));
      })
    );

    // Announcements
    unsubs.push(
      onSnapshot(query(collection(db, "announcements"), orderBy("createdAt", "desc")), (snap) => {
        setAnnouncements(snap.docs.map(d => ({ id: d.id, ...d.data() } as ProductAnnouncement)));
      })
    );

    // Feedback
    unsubs.push(
      onSnapshot(query(collection(db, "feedback"), orderBy("createdAt", "desc")), (snap) => {
        setFeedback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Feedback)));
      })
    );

    // Docs
    unsubs.push(
      onSnapshot(collection(db, "docArticles"), (snap) => {
        setArticles(snap.docs.map(d => ({ id: d.id, ...d.data() } as DocArticle)));
      })
    );
    unsubs.push(
      onSnapshot(collection(db, "docCategories"), (snap) => {
        setCategories(snap.docs.map(d => ({ id: d.id, ...d.data() } as any)));
      })
    );
    unsubs.push(
      onSnapshot(query(collection(db, "faqs"), orderBy("order", "asc")), (snap) => {
        setFaqs(snap.docs.map(d => ({ id: d.id, ...d.data() } as any)));
      })
    );

    // Support
    unsubs.push(
      onSnapshot(query(collection(db, "supportTickets"), where("userId", "==", user.id), orderBy("updatedAt", "desc")), (snap) => {
        setSupportTickets(snap.docs.map(d => ({ id: d.id, ...d.data() } as SupportTicket)));
      })
    );

    // Health & Insights (Admin view or per-user?)
    unsubs.push(
      onSnapshot(collection(db, "healthMetrics"), (snap) => {
        setHealthMetrics(snap.docs.map(d => ({ id: d.id, ...d.data() } as any)));
      })
    );
    unsubs.push(
      onSnapshot(collection(db, "productInsights"), (snap) => {
        setProductInsights(snap.docs.map(d => ({ id: d.id, ...d.data() } as ProductInsight)));
      })
    );

    // Analytics & Diagnostics
    unsubs.push(
      onSnapshot(query(collection(db, "analytics"), orderBy("date", "desc"), limit(30)), (snap) => {
        setAnalytics(snap.docs.map(d => ({ id: d.id, ...d.data() } as any)));
      })
    );
    unsubs.push(
      onSnapshot(collection(db, "diagnostics"), (snap) => {
        setDiagnostics(snap.docs.map(d => ({ id: d.id, ...d.data() } as any)));
      })
    );

    return () => unsubs.forEach(u => u());
  }, [user]);

  const completeOnboardingStep = async (stepId: string) => {
    if (!onboarding) return;
    const steps = onboarding.steps.map(s => s.id === stepId ? { ...s, isCompleted: true } : s);
    const progress = Math.round((steps.filter(s => s.isCompleted).length / steps.length) * 100);
    await updateDoc(doc(db, "onboarding", user!.id), {
      steps,
      progress,
      lastStepCompletedAt: new Date().toISOString(),
    });
  };

  const skipOnboarding = async () => {
    await updateDoc(doc(db, "onboarding", user!.id), { isTourCompleted: true });
  };

  const submitFeedback = async (f: any) => {
    await addDoc(collection(db, "feedback"), {
      ...f,
      userId: user!.id,
      userName: user!.name,
      userEmail: user!.email,
      status: "OPEN",
      votes: 0,
      voterIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const voteOnRoadmap = async (itemId: string) => {
    const ref = doc(db, "roadmap", itemId);
    const item = roadmap.find(r => r.id === itemId);
    if (item?.voterIds.includes(user!.id)) {
      await updateDoc(ref, {
        votes: item.votes - 1,
        voterIds: arrayRemove(user!.id),
      });
    } else {
      await updateDoc(ref, {
        votes: (item?.votes || 0) + 1,
        voterIds: arrayUnion(user!.id),
      });
    }
  };

  const voteOnFeedback = async (feedbackId: string) => {
    const ref = doc(db, "feedback", feedbackId);
    const item = feedback.find(f => f.id === feedbackId);
    if (item?.voterIds.includes(user!.id)) {
      await updateDoc(ref, {
        votes: item.votes - 1,
        voterIds: arrayRemove(user!.id),
      });
    } else {
      await updateDoc(ref, {
        votes: (item?.votes || 0) + 1,
        voterIds: arrayUnion(user!.id),
      });
    }
  };

  const submitSupportTicket = async (t: any) => {
    await addDoc(collection(db, "supportTickets"), {
      ...t,
      userId: user!.id,
      status: "OPEN",
      messages: [
        { id: "msg-1", role: "user", content: t.description, timestamp: new Date().toISOString() }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const addTicketMessage = async (ticketId: string, content: string, role: "user" | "assistant") => {
    const ref = doc(db, "supportTickets", ticketId);
    await updateDoc(ref, {
      messages: arrayUnion({
        id: "msg-" + Date.now(),
        role,
        content,
        timestamp: new Date().toISOString(),
      }),
      updatedAt: new Date().toISOString(),
    });
  };

  const dismissAnnouncement = async (announcementId: string) => {
    // This could be stored in user preferences or a separate collection
    setAnnouncements(prev => prev.map(a => a.id === announcementId ? { ...a, isDismissed: true } : a));
  };

  const searchDocs = (q: string) => {
    const term = q.toLowerCase();
    return articles.filter(a => 
      a.title.toLowerCase().includes(term) || 
      a.content.toLowerCase().includes(term) ||
      a.tags.some(t => t.toLowerCase().includes(term))
    );
  };

  return (
    <ProductGrowthContext.Provider
      value={{
        onboarding,
        roadmap,
        releaseNotes,
        announcements,
        feedback,
        articles,
        categories,
        faqs,
        supportTickets,
        healthMetrics,
        productInsights,
        analytics,
        diagnostics,
        completeOnboardingStep,
        skipOnboarding,
        submitFeedback,
        voteOnRoadmap,
        voteOnFeedback,
        submitSupportTicket,
        addTicketMessage,
        dismissAnnouncement,
        searchDocs,
      }}
    >
      {children}
    </ProductGrowthContext.Provider>
  );
}

export function useProductGrowth() {
  const context = useContext(ProductGrowthContext);
  if (context === undefined) {
    throw new Error("useProductGrowth must be used within a ProductGrowthProvider");
  }
  return context;
}
