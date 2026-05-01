"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/actions/auth";

const initialState: LoginState = { error: null };

type LoginFormProps = {
  defaultUsername: string;
  defaultPassword: string;
};

export function LoginForm({ defaultUsername, defaultPassword }: LoginFormProps) {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-100 p-4">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-zinc-900">Sign in</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Defaults match <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs">SEED_USERNAME</code>{" "}
          and <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs">SEED_PASSWORD</code> in{" "}
          <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs">.env</code> — each defaults to{" "}
          <span className="font-medium text-zinc-700">user</span> if unset.
        </p>

        <form action={action} className="mt-6 space-y-4">
          <div className="space-y-1">
            <label htmlFor="username" className="text-sm font-medium text-zinc-700">
              Username
            </label>
            <input
              id="username"
              name="username"
              defaultValue={defaultUsername}
              autoComplete="username"
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none placeholder:text-zinc-400 ring-indigo-500 focus:ring-2"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="password" className="text-sm font-medium text-zinc-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              defaultValue={defaultPassword}
              autoComplete="current-password"
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none placeholder:text-zinc-400 ring-indigo-500 focus:ring-2"
            />
          </div>

          {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
