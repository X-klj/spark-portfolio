"use client";

import Link from "next/link";
import { useAuth } from "./AuthProvider";

export function AuthFooterLink() {
  const { user } = useAuth();
  return <Link href={user ? "/account" : "/login"}>{user ? "账户" : "登录"}</Link>;
}
