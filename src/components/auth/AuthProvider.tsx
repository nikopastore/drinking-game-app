"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  Suspense,
  ReactNode,
} from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { User } from "@supabase/supabase-js";
import { useAuth } from "@/lib/auth/useAuth";
import { AuthModal } from "./AuthModal";
import { ContactSyncPrompt } from "@/components/contacts/ContactSyncPrompt";
import { FriendsFoundModal } from "@/components/contacts/FriendsFoundModal";
import { Friend, UserProfile } from "@/types";
import { useAgeGate } from "@/components/AgeGate";

type AuthStep = "idle" | "auth" | "contact-sync" | "friends-found";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  /** Request auth - opens auth modal if not logged in, returns true if logged in */
  requireAuth: () => boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return ctx;
}

interface AuthProviderProps {
  children: ReactNode;
}

// Keep query-dependent auth handling inside its own boundary, so public recipes
// retain server-rendered HTML instead of suspending the entire application.
function AuthReturn({
  user,
  profile,
  onReturn,
}: {
  user: User | null;
  profile: UserProfile | null;
  onReturn: () => void;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const { isVerified } = useAgeGate();
  useEffect(() => {
    if (
      isVerified &&
      params.get("auth") === "success" &&
      user &&
      !profile?.contacts_synced_at
    ) {
      onReturn();
      const url = new URL(window.location.href);
      url.searchParams.delete("auth");
      router.replace(url.pathname + url.search, { scroll: false });
    }
  }, [params, user, profile, router, onReturn, isVerified]);
  return null;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { isVerified, requestVerification } = useAgeGate();
  const {
    user,
    profile,
    loading,
    signOut: authSignOut,
    refreshProfile,
  } = useAuth();

  const [authStep, setAuthStep] = useState<AuthStep>("idle");
  const [foundFriends, setFoundFriends] = useState<Friend[]>([]);

  const handleAuthReturn = useCallback(() => setAuthStep("contact-sync"), []);

  const requireAuth = useCallback(() => {
    if (!isVerified) {
      requestVerification();
      return false;
    }
    if (user) {
      return true;
    }
    setAuthStep("auth");
    return false;
  }, [user, isVerified, requestVerification]);

  const handleAuthModalClose = () => {
    setAuthStep("idle");
  };

  const handleContactSyncClose = () => {
    setAuthStep("idle");
  };

  const handleContactSyncSkip = () => {
    setAuthStep("idle");
  };

  const handleFriendsFound = (friends: Friend[]) => {
    setFoundFriends(friends);
    setAuthStep("friends-found");
  };

  const handleFriendsModalClose = () => {
    setFoundFriends([]);
    setAuthStep("idle");
  };

  const handleSignOut = async () => {
    await authSignOut();
    setAuthStep("idle");
    setFoundFriends([]);
  };

  const contextValue: AuthContextValue = {
    user,
    profile,
    loading,
    isAuthenticated: !!user,
    requireAuth,
    signOut: handleSignOut,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      <Suspense fallback={null}>
        <AuthReturn user={user} profile={profile} onReturn={handleAuthReturn} />
      </Suspense>
      {children}

      {/* Auth Modal */}
      <AuthModal isOpen={authStep === "auth"} onClose={handleAuthModalClose} />

      {/* Contact Sync Prompt - shown after successful OAuth */}
      {user && (
        <ContactSyncPrompt
          isOpen={authStep === "contact-sync"}
          userId={user.id}
          onClose={handleContactSyncClose}
          onFriendsFound={handleFriendsFound}
          onSkip={handleContactSyncSkip}
        />
      )}

      {/* Friends Found Modal - shown after successful contact sync */}
      <FriendsFoundModal
        isOpen={authStep === "friends-found"}
        friends={foundFriends}
        onClose={handleFriendsModalClose}
      />
    </AuthContext.Provider>
  );
}
