import { Suspense } from "react";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { LoadingState } from "@/components/states/loading-state";
import { requireStaff } from "@/lib/auth/guards";

// Grupo "Administración": exige isStaff/isSuperuser (D-06, D-27); si no, estado "sin permiso".
async function StaffOnly({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  return user ? children : <ForbiddenState />;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <StaffOnly>{children}</StaffOnly>
    </Suspense>
  );
}
