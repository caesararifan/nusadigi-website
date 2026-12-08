import { redirect } from "next/navigation";

// Deep links enter the same client-side demo gate. Not server-side authorization.
export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  redirect("/service-desk#" + encodeURIComponent(section));
}
