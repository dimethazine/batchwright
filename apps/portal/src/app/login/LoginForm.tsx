"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";
import { input, primaryButton, card } from "@/components/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className={`${card} flex flex-col gap-4 p-8 shadow-sm`}>
      <h1 className="text-[22px] font-semibold">Sign in to the admin portal</h1>
      <p className="text-sm text-gray-600">Manage service menus for all Northwind locations.</p>
      {state.error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" defaultValue={state.email} required className={input} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={input} />
      </div>
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
