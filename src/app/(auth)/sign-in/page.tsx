import type { Metadata } from "next";

import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function SignInPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-base font-semibold tracking-tight text-zinc-900">Sign in</h1>
        <p className="text-xs text-zinc-500">Access your brand workspace.</p>
      </div>
      <SignInForm />
    </div>
  );
}
