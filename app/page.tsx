import { redirect } from "next/navigation";

export default function Home() {
  // Proxy leitet unauthentifiziert bereits auf /login. Authentifiziert → Dashboard.
  redirect("/dashboard");
}
