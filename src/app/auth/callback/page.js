import { AuthCallback } from "@/components/auth/AuthCallback";
import { PRIVATE_ROBOTS } from "@/lib/seo";

export const metadata = { title: "Signing in", robots: PRIVATE_ROBOTS };

export default function AuthCallbackPage() {
  return <AuthCallback />;
}
