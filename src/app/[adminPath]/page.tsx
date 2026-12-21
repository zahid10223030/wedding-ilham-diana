import { AdminApp } from "@/components/admin/AdminApp";

/** Halaman admin diprerender hanya untuk satu slug unik dari env. */
export const dynamicParams = false;

export function generateStaticParams() {
  const slug = (process.env.NEXT_PUBLIC_ADMIN_PATH ?? "admin").replace(/^\/+|\/+$/g, "");
  return [{ adminPath: slug || "admin" }];
}

export default function AdminPage() {
  return <AdminApp />;
}
