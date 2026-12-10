"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, getAdminCsrfToken } from "@/components/admin/adminApi";

export default function AdminPasswordChange() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let active = true;
    adminApi("/api/admin/session")
      .catch((requestError) => {
        if (requestError.status === 401) {
          router.replace("/admin/login");
        } else if (active) {
          setError(requestError.message || "Unable to verify your admin session.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const newPassword = formData.get("newPassword");
    if (newPassword !== formData.get("confirmPassword")) {
      setError("The new passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      const csrfToken = await getAdminCsrfToken();
      await adminApi("/api/admin/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: JSON.stringify({
          currentPassword: formData.get("currentPassword"),
          newPassword,
        }),
      });
      form.reset();
      setStatus("Password changed successfully. You remain signed in.");
    } catch (requestError) {
      setError(requestError.message || "Unable to change your password.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="py-12 text-center text-sm text-slate-600">Verifying your session...</p>;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8">
      <section className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-black text-slate-900">Change password</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Confirm your current password and choose a new password that meets Django’s security requirements.
        </p>

        {error ? (
          <p className="mt-6 rounded border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        ) : null}
        {status ? (
          <p className="mt-6 rounded border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800" role="status">
            {status}
          </p>
        ) : null}

        <form className="mt-7 space-y-5 rounded border border-slate-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
          <label className="block text-sm font-semibold text-slate-700">
            Current password
            <input
              autoComplete="current-password"
              className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
              name="currentPassword"
              required
              type="password"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            New password
            <input
              autoComplete="new-password"
              className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
              minLength={8}
              name="newPassword"
              required
              type="password"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Confirm new password
            <input
              autoComplete="new-password"
              className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
              minLength={8}
              name="confirmPassword"
              required
              type="password"
            />
          </label>
          <button
            className="rounded bg-rose-700 px-5 py-3 text-sm font-bold text-white hover:bg-rose-800 disabled:opacity-50"
            disabled={saving}
            type="submit"
          >
            {saving ? "Updating password..." : "Update password"}
          </button>
        </form>
      </section>
    </main>
  );
}
