import { redirect } from "next/navigation";

// Root sends to dashboard. The (app) route group owns all real surfaces;
// this top-level page exists only to forward.
export default function Home() {
  redirect("/dashboard");
}
