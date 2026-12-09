import { notFound, redirect } from "next/navigation";
import { CollectionManager } from "@/components/admin/collection-manager";
import { readAdminCollection } from "@/lib/admin-collections";
import { adminCollections } from "@/lib/admin-config";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ManageCollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin-compylo-technology/login");
  const { collection } = await params;
  const config = adminCollections[collection];
  if (!config) notFound();
  const rows = await readAdminCollection(collection).catch(() => []);
  const initialItems = JSON.parse(JSON.stringify(rows));
  return <CollectionManager key={collection} name={collection} config={config} canDelete={session.role === "SUPER_ADMIN"} initialItems={initialItems} />;
}
