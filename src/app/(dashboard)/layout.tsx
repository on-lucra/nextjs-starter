import type { ReactNode } from "react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { WorkspaceSetupForm } from "@/components/lucra/workspace-setup-form";
import { requireSession } from "@/lib/auth/server";
import { getLucraEnvironment } from "@/lib/lucra/client";
import { getBrandWorkspace } from "@/lib/lucra/workspaces";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();
  const workspace = await getBrandWorkspace(session.user.id);

  if (workspace === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 py-12">
        <WorkspaceSetupForm defaultEmail={session.user.email} />
        <div className="w-full max-w-md">
          <SignOutButton />
        </div>
      </div>
    );
  }

  return (
    <DashboardShell
      workspaceName={workspace.name}
      lucraAccountId={workspace.lucraAccountId}
      operatorEmail={session.user.email}
      environment={getLucraEnvironment()}
    >
      {children}
    </DashboardShell>
  );
}
