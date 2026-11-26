import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = {
  title: "Login | Pinnor",
};

function LoginFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white">
      <p className="text-[#707070]">
        Loading...
      </p>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
