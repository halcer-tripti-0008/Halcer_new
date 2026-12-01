"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="adm-form">
      <label className="adm-field">
        <span className="adm-field__label">Admin key</span>
        <input name="key" type="password" autoComplete="current-password" required autoFocus />
      </label>
      {state.error && (
        <p className="adm-alert adm-alert--error" role="alert">
          {state.error}
        </p>
      )}
      <button className="adm-btn adm-btn--primary adm-btn--block" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
