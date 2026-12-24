"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, useSessionRefresh } from "@/features/auth";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import Loader from "@/components/common/Loader";
import { Error403 } from "@/components/error";
import { useLiveNotifications } from "@/features/notifications";
import { canOpen } from "@/lib/constants/navigation";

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

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <LiveNotifications />
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header />
        {/* relative: hidden inputs must not make the document itself scroll */}
        <main className="bg-background relative flex-1 overflow-auto">
          {canOpen(pathname, user?.permissions) ? (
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
