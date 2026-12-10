import { Logo } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-[400px] flex-col gap-6">
        <div className="flex items-center justify-center gap-3">
          <Logo size={36} />
          <span className="text-xl font-bold">Northwind Auto Service</span>
        </div>
        <LoginForm />
        <p className="text-center text-[13px] text-gray-600">
          Demo portal. Fictional company and data. Try admin@northwind.test / password123
        </p>
      </div>
    </main>
  );
}
