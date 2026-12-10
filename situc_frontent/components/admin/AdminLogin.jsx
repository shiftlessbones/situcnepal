"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { adminApi, getAdminCsrfToken } from "@/components/admin/adminApi";

export const AdminLogin = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const credentials = {
      username: formData.get("username"),
      password: formData.get("password"),
    };

    try {
      const csrfToken = await getAdminCsrfToken();
      await adminApi("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: JSON.stringify(credentials),
      });
      router.replace("/admin");
    } catch (requestError) {
      setError(requestError.message || "Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-identity">
        <div className="admin-login-brand">
          <Image
            alt="SITUC logo"
            height={48}
            src="/logo.png"
            width={48}
          />
          <div>
            <strong>SITUC Nepal</strong>
            <small>Content Administration</small>
          </div>
        </div>

        <div className="admin-login-message">
          <p>Secure Administration</p>
          <h1>Manage the information that serves Nepal’s workers.</h1>
          <p>
            A secure workspace for reviewing contact messages and membership applications submitted
            through the SITUC website.
          </p>
        </div>

        <footer>
          <span />
          Authorized personnel only
        </footer>
      </section>

      <section className="admin-login-form-panel">
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <header>
            <p>Administrator Access</p>
            <h2>Sign in to continue</h2>
            <span>Enter your authorized Django administration credentials.</span>
          </header>

          <label>
            <span>Username</span>
            <input
              type="text"
              name="username"
              autoComplete="username"
              placeholder="Enter your username"
              required
            />
          </label>

          <label>
            <span>Password</span>
            <div className="admin-password-field">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {error ? (
            <p className="admin-login-error" role="alert">
              {error}
            </p>
          ) : null}

          <button className="admin-login-submit" type="submit" disabled={isSubmitting}>
            <span>{isSubmitting ? "Signing in..." : "Sign in securely"}</span>
            <span aria-hidden="true">→</span>
          </button>

          <p className="admin-login-help">
            Need access? Contact the SITUC Nepal system administrator.
          </p>
        </form>
      </section>
    </main>
  );
};
