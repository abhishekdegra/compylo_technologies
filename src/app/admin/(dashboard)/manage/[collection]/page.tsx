import { notFound } from "next/navigation";
import { CollectionManager } from "@/components/admin/collection-manager";
import { adminCollections } from "@/lib/admin-config";
import { getAdminSession } from "@/lib/auth";

export default async function ManageCollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  const config = adminCollections[collection];
  if (!config) notFound();
  const session = await getAdminSession();
  return <CollectionManager name={collection} config={config} canDelete={session?.role === "SUPER_ADMIN"} />;
}
