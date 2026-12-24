"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, useSessionRefresh } from "@/features/auth";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import Loader from "@/components/common/Loader";
import { Error403 } from "@/components/error";
import { useLiveNotifications } from "@/features/notifications";
import { canOpen, isShareable } from "@/lib/constants/navigation";
import { loginPath } from "@/lib/returnTo";

/** Runs only while somebody is signed in */
function LiveNotifications() {
  useLiveNotifications();
  return null;
}

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useSessionRefresh();

  // Whoever signs out here does not leave this page to the next user
  const wasSignedIn = useRef(false);
  useEffect(() => {
    if (isAuthenticated) wasSignedIn.current = true;
    else if (!isLoading)
      router.push(wasSignedIn.current ? "/login" : loginPath());
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <a
        href="#content"
        className="bg-background focus-visible:ring-ring sr-only z-50 rounded-md px-4 py-2 text-sm font-medium focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus-visible:ring-2"
      >
        Skip to content
      </a>
      <LiveNotifications />
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header />
        {/* relative: hidden inputs must not make the document itself scroll */}
        <main
          id="content"
          tabIndex={-1}
          className="bg-background relative flex-1 overflow-auto outline-none"
        >
          {canOpen(pathname, user?.permissions) || isShareable(pathname) ? (
            // Pages read their filters from the URL, which needs a boundary
            <Suspense fallback={<Loader />}>{children}</Suspense>
          ) : (
            <Error403 />
          )}
        </main>
      </div>
    </div>
  );
}
