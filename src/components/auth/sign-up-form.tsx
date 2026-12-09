"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { ArrowRight, Loader } from "@/components/ui/icons";
import { authClient } from "@/lib/auth/client";
import { signUpSchema } from "@/validations/auth";

export function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    const parsed = signUpSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details.");
      return;
    }

    setPending(true);
    try {
      const result = await authClient.signUp.email({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (result.error !== null) {
        setError(result.error.message ?? "Could not create account.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        void submit(event);
      }}
      className="space-y-4"
    >
      {error !== null ? <Alert>{error}</Alert> : null}

      <div className="space-y-1.5">
        <Label htmlFor="sign-up-name">Your name</Label>
        <Input
          id="sign-up-name"
          type="text"
          autoComplete="name"
          required
          placeholder="Alex Morgan"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="sign-up-email">Work email</Label>
        <Input
          id="sign-up-email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@brand.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="sign-up-password">Password</Label>
        <Input
          id="sign-up-password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="At least 8 characters"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? (
          <>
            <Loader size={16} stroke={1.75} trigger="loop" />
            Creating account…
          </>
        ) : (
          <>
            Continue
            <ArrowRight size={16} stroke={1.75} />
          </>
        )}
      </Button>

      <p className="text-center text-xs text-zinc-500">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-medium text-zinc-900 underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  );
}
