"use client";

import { AuthLoading, Authenticated } from "convex/react";
import React from "react";
import { PageSkeleton } from "@/components/shared/states";
import { useStoreUser } from "@/hooks/use-store-user";

// Queries need the user row to exist, so wait for it (matters on first sign-in).
function WhenUserStored({ children }) {
  const { isAuthenticated } = useStoreUser();
  return isAuthenticated ? children : <PageSkeleton />;
}

const MainLayout = ({ children }) => {
  return (
    <div className="page-shell pb-28 pt-24 md:pb-20">
      <AuthLoading>
        <PageSkeleton />
      </AuthLoading>
      <Authenticated>
        <WhenUserStored>{children}</WhenUserStored>
      </Authenticated>
    </div>
  );
};

export default MainLayout;
