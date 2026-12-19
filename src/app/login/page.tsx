import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

function LoginFallback() {
  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
      Loading sign-in…
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
