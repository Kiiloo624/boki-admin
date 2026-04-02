import { redirect } from "next/navigation";

// Root → admin dashboard
export default function RootPage() {
  redirect("/dashboard");
}
