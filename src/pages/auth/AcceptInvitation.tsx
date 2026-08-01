import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Mail, Key, CheckCircle2, AlertCircle } from "lucide-react";
import { auth, db } from "../../lib/firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, updateDoc, arrayUnion, setDoc } from "firebase/firestore";
import { toast } from "sonner";
import { useAuth } from "../../contexts/AuthContext";

export function AcceptInvitation() {
  const [searchParams] = useSearchParams();
  const invitationId = searchParams.get("id");
  const emailParam = searchParams.get("email");
  
  const { isAuthenticated, user, updateProfile } = useAuth();
  const navigate = useNavigate();
  
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [invitationData, setInvitationData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!invitationId) {
      setError("Invalid invitation link");
      return;
    }

    const fetchInvitation = async () => {
      try {
        const docRef = doc(db, "workspace_invitations", invitationId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.status === "PENDING") {
            setInvitationData({ id: docSnap.id, ...data });
          } else {
            setError("This invitation has already been processed or expired.");
          }
        } else {
          setError("Invitation not found");
        }
      } catch (err) {
        console.error("Error fetching invitation:", err);
        setError("Failed to load invitation");
      }
    };

    fetchInvitation();
  }, [invitationId]);

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitationData) return;
    
    setIsLoading(true);
    try {
      let currentUserId = auth.currentUser?.uid;

      if (!isAuthenticated) {
        // Create new account
        if (password.length < 6) {
          toast.error("Password must be at least 6 characters");
          setIsLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, invitationData.email, password);
        currentUserId = userCredential.user.uid;
        
        // Create user profile
        await setDoc(doc(db, "users", currentUserId), {
          name: `${firstName} ${lastName}`.trim(),
          email: invitationData.email,
          jobTitle: "",
          department: "",
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          language: navigator.language || "en-US",
          region: (navigator as any).region || navigator.language.split('-')[1] || "US",
          dateFormat: "MM/DD/YYYY",
          timeFormat: "12-hour",
          themePreference: "system",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          emailVerified: false,
          status: "ACTIVE",
          onboardingCompleted: true // Skip onboarding since they are joining a workspace
        });
      }

      if (!currentUserId) throw new Error("Authentication failed");

      // Update workspace to add member
      const workspaceRef = doc(db, "workspaces", invitationData.workspaceId);
      await updateDoc(workspaceRef, {
        members: arrayUnion(currentUserId)
      });

      // (In a real app, also add to workspace_members collection to store role)
      
      // Mark invitation as accepted
      const invRef = doc(db, "workspace_invitations", invitationData.id);
      await updateDoc(invRef, {
        status: "ACCEPTED",
        acceptedAt: new Date().toISOString(),
        acceptedBy: currentUserId
      });

      toast.success("Successfully joined the workspace!");
      navigate("/");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to accept invitation");
    } finally {
      setIsLoading(false);
    }
  };

  if (error) {
    return (
      <div className="animate-in fade-in zoom-in-95 duration-500 text-center">
        <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-2">
          {error}
        </h2>
        <Link to="/">
          <Button variant="outline" className="w-full h-11 bg-white dark:bg-gray-900 mt-8">
            Return home
          </Button>
        </Link>
      </div>
    );
  }

  if (!invitationData) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-2">
          You've been invited!
        </h2>
        <p className="text-sm text-gray-500">
          You have been invited to join <strong>{invitationData.workspaceName || "a workspace"}</strong> as a {invitationData.role}.
        </p>
      </div>

      <form onSubmit={handleAccept} className="space-y-4">
        {!isAuthenticated && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">First Name</label>
                <Input
                  required
                  placeholder="Jane"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</label>
                <Input
                  required
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  disabled
                  type="email"
                  value={invitationData.email}
                  className="pl-10 bg-gray-50 dark:bg-gray-800"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Create Password</label>
              <div className="relative">
                <Key className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  required
                  type="password"
                  placeholder="••••••••"
                  className="pl-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        {isAuthenticated && (
          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 text-center mb-4">
            You will join as <strong>{user?.name}</strong> ({user?.email}).
          </div>
        )}

        <Button type="submit" className="w-full h-11" disabled={isLoading}>
          {isLoading ? "Accepting..." : "Accept Invitation"}
        </Button>
      </form>
    </div>
  );
}
