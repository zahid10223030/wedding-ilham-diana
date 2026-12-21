"use client";

import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { isAllowedAdminEmail, observeAuth } from "@/lib/firebase/auth";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => observeAuth((next) => {
    setUser(next);
    setLoading(false);
  }), []);

  return { user, loading, isAdmin: isAllowedAdminEmail(user?.email) };
}
