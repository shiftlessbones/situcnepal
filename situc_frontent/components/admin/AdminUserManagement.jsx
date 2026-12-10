"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, getAdminCsrfToken } from "@/components/admin/adminApi";

export default function AdminUserManagement() {
  const router = useRouter();
  const [canAddUsers, setCanAddUsers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = await adminApi("/api/admin/users");
        if (active) setCanAddUsers(result.canAdd);
      } catch (requestError) {
        if (requestError.status === 401) {
          router.replace("/admin/login");
        } else if (active) {
          setError(requestError.message || "Unable to check user-management permission.");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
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
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      const csrfToken = await getAdminCsrfToken();
      const result = await adminApi("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: JSON.stringify({
          username: formData.get("username"),
          email: formData.get("email"),
          password,
        }),
      });
      form.reset();
      setStatus(`Staff account "${result.user.username}" was created.`);
    } catch (requestError) {
      setError(requestError.message || "Unable to create this user.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="py-12 text-center text-sm text-slate-600">Loading user permissions...</p>;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8">
      <section className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-black text-slate-900">Add staff user</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Create a staff login for the SITUC administration panel. New accounts are not superusers;
          grant only the needed content permissions in Django Admin.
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

        {!canAddUsers ? (
          <p className="mt-6 rounded border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            Your account needs the Django <code>auth.add_user</code> permission to create staff users.
          </p>
        ) : (
          <form className="mt-7 space-y-5 rounded border border-slate-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
            <label className="block text-sm font-semibold text-slate-700">
              Username
              <input
                autoComplete="username"
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
                maxLength={150}
                name="username"
                required
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Email
              <input
                autoComplete="email"
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
                name="email"
                type="email"
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Temporary password
              <input
                autoComplete="new-password"
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
                minLength={8}
                name="password"
                required
                type="password"
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Confirm password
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
              {saving ? "Creating account..." : "Create staff account"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
