"use client";

import { Suspense, useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import { RatingModal } from "@/components/RatingModal";
import { AuthProvider } from "@/components/auth";
import { SidebarProvider } from "@/components/Sidebar";
import { ModeProvider } from "@/contexts/ModeContext";
import { FavoritesProvider } from "@/components/favorites";
import { AgeGate, useAgeGate } from "@/components/AgeGate";
import { useRouter } from "next/navigation";

function VerifiedRating({ children }: { children: React.ReactNode }) {
  return useAgeGate().isVerified ? children : null;
}
function ProvidersContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { pendingRating, setPendingRating, checkExpiredSession } =
    useAppStore();
  const [showRatingModal, setShowRatingModal] = useState(false);

  // Check for expired session on app load
  useEffect(() => {
    // Small delay to ensure hydration is complete
    const timer = setTimeout(() => {
      checkExpiredSession();
    }, 500);

    return () => clearTimeout(timer);
  }, [checkExpiredSession]);

  // Show rating modal when there's a pending rating
  useEffect(() => {
    if (pendingRating) {
      setShowRatingModal(true);
    }
  }, [pendingRating]);

  const handleRatingComplete = () => {
    const slug = pendingRating?.slug;
    setPendingRating(null);
    setShowRatingModal(false);
    if (slug) {
      router.push(`/games/${slug}`);
    }
  };

  const handleRatingSkip = () => {
    const slug = pendingRating?.slug;
    setPendingRating(null);
    setShowRatingModal(false);
    if (slug) router.push(`/games/${slug}`);
  };

  return (
    <AgeGate>
      <AuthProvider>
        <FavoritesProvider>
          <ModeProvider>
            <SidebarProvider>
              {children}
              {pendingRating && (
                <VerifiedRating>
                  <RatingModal
                    key={pendingRating.slug}
                    isOpen={showRatingModal}
                    gameName={pendingRating.name}
                    gameSlug={pendingRating.slug}
                    onComplete={handleRatingComplete}
                    onSkip={handleRatingSkip}
                  />
                </VerifiedRating>
              )}
            </SidebarProvider>
          </ModeProvider>
        </FavoritesProvider>
      </AuthProvider>
    </AgeGate>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-dark-900" />}>
      <ProvidersContent>{children}</ProvidersContent>
    </Suspense>
  );
}
