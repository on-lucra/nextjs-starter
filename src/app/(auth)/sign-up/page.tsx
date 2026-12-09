import type { Metadata } from "next";

import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignUpPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-base font-semibold tracking-tight text-zinc-900">Create account</h1>
        <p className="text-xs text-zinc-500">
          Set up an operator login, then create or link your Lucra brand.
        </p>
      </div>
      <SignUpForm />
    </div>
  );
}
