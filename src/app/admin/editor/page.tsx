import { getServerSession } from "next-auth";
import { authOptions, getAdminConfiguration } from "@/lib/auth";
import { getPublicPortfolio } from "@/lib/public-portfolio";
import { AdminConfigNotice } from "@/components/admin-config-notice";
import { AdminLayoutShell } from "@/components/admin-layout-shell";
import { AdminSignIn } from "@/components/admin-sign-in";
import { AdminVisualEditor } from "@/components/admin-visual-editor";

export const dynamic = "force-dynamic";

export default async function AdminEditorPage() {
  const configuration = getAdminConfiguration();
  if (!configuration.ready) return <AdminConfigNotice missing={configuration.missing} />;
  const session = await getServerSession(authOptions);
  if (!session?.user) return <AdminSignIn />;
  const portfolio = await getPublicPortfolio();
  return <AdminLayoutShell currentPath="/admin/editor"><AdminVisualEditor initialPortfolio={portfolio} /></AdminLayoutShell>;
}
