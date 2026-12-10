export async function adminApi(url, options) {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response. Please try again.");
  }
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new Error("The server returned an invalid response. Please try again.");
  }
  if (!response.ok) {
    const error = new Error(
      typeof result.error === "string"
        ? result.error
        : "Unable to complete the request. Please try again.",
    );
    error.status = response.status;
    throw error;
  }
  return result;
}

export async function getAdminCsrfToken() {
  const result = await adminApi("/api/admin/csrf");
  if (typeof result.csrfToken !== "string") {
    throw new Error("The server did not provide a security token. Please try again.");
  }
  return result.csrfToken;
}
