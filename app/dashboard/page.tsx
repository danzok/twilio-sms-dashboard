"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (session) {
      router.replace("/dashboard/customers");
    }
  }, [session, router]);

  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <h2 className="text-lg font-semibold">Loading Dashboard...</h2>
        <p className="text-muted-foreground">Redirecting to customer data</p>
      </div>
    </div>
  );
}