"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminApi, getAdminCsrfToken } from "@/components/admin/adminApi";

function emptyForm(dataset) {
  return Object.fromEntries(
    (dataset?.fields || [])
      .filter((field) => !field.primaryKey)
      .map((field) => [field.name, field.type === "json" ? "[]" : ""]),
  );
}

function recordKey(dataset, record) {
  const primaryKey = dataset.fields.find((field) => field.primaryKey);
  return primaryKey ? String(record[primaryKey.name]) : String(dataset.recordId);
}

function recordTitle(dataset, record) {
  const titleField = dataset.fields.find((field) =>
    ["title", "name", "organizationName"].includes(field.name),
  );
  return titleField && record[titleField.name]
    ? String(record[titleField.name])
    : `Record ${recordKey(dataset, record)}`;
}

function isImageSource(value) {
  return typeof value === "string" && /\.(png|jpe?g|webp)(?:[?#].*)?$/i.test(value);
}

function isPdfSource(value) {
  return typeof value === "string" && /\.pdf(?:[?#].*)?$/i.test(value);
}

function imageAltText(dataset, form, field) {
  const altField = dataset.fields.find((item) =>
    [`${field.name}Alt`, "imageAlt", "photoAlt"].includes(item.name),
  );
  return (altField && form[altField.name]) || `${field.label} preview`;
}

function toInputDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function toForm(dataset, record) {
  return Object.fromEntries(
    dataset.fields
      .filter((field) => !field.primaryKey)
      .map((field) => {
        const value = record[field.name];
        if (field.type === "json") {
          return [field.name, JSON.stringify(value ?? [], null, 2)];
        }
        if (field.type === "datetime") {
          return [field.name, toInputDate(value)];
        }
        return [field.name, value ?? ""];
      }),
  );
}

export default function AdminContentManager({ datasetSlug }) {
  const router = useRouter();
  const [dataset, setDataset] = useState(null);
  const [selectedRecordId, setSelectedRecordId] = useState("");
  const [form, setForm] = useState({});
  const [newRecordId, setNewRecordId] = useState("");
  const [importText, setImportText] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [canUpload, setCanUpload] = useState(false);

  const isNewRecord = selectedRecordId === "";
  const loadDataset = useCallback(async () => {
    const result = await adminApi(`/api/admin/content/${datasetSlug}`);
    setDataset(result);
    setCanUpload(result.canUpload);
    return result;
  }, [datasetSlug]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const result = await adminApi(`/api/admin/content/${datasetSlug}`);
        if (active) {
          setDataset(result);
          setCanUpload(result.canUpload);
          if (result.records.length) {
            const record = result.records[0];
            setSelectedRecordId(recordKey(result, record));
            setForm(toForm(result, record));
          }
        }
      } catch (requestError) {
        if (requestError.status === 401) {
          router.replace("/admin/login");
        } else if (active) {
          setError(requestError.message || "Unable to load this content dataset.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [datasetSlug, router]);

  const handleSelectRecord = (value) => {
    setSelectedRecordId(value);
    setStatus("");
    if (!value) {
      setNewRecordId("");
      setForm(emptyForm(dataset));
    } else {
      const record = dataset.records.find(
        (item) => recordKey(dataset, item) === value,
      );
      if (record) setForm(toForm(dataset, record));
      setNewRecordId("");
    }
  };

  const handleUpload = async (fieldName, file) => {
    if (!file) return;
    setStatus("");
    setError("");
    setIsSaving(true);
    try {
      const csrfToken = await getAdminCsrfToken();
      const body = new FormData();
      body.append("file", file);
      const uploaded = await adminApi("/api/admin/uploads", {
        method: "POST",
        headers: { "X-CSRFToken": csrfToken },
        body,
      });
      setForm((current) => ({ ...current, [fieldName]: uploaded.url }));
      setStatus(`Uploaded ${uploaded.name}. Its URL has been added to the form.`);
    } catch (requestError) {
      setError(requestError.message || "Unable to upload this file.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!dataset) return;
    setStatus("");
    setError("");
    setIsSaving(true);
    try {
      const values = { ...form };
      if (isNewRecord) {
        const primaryKey = dataset.fields.find((field) => field.primaryKey);
        if (primaryKey && newRecordId) {
          values[primaryKey.name] =
            primaryKey.type === "number" ? Number(newRecordId) : newRecordId;
        }
      }

      for (const field of dataset.fields) {
        if (field.type === "json" && field.name in values) {
          values[field.name] = JSON.parse(values[field.name]);
        } else if (field.type === "number" && field.name in values && values[field.name] !== "") {
          values[field.name] = Number(values[field.name]);
        } else if (field.type === "datetime" && values[field.name]) {
          values[field.name] = new Date(values[field.name]).toISOString();
        }
      }

      const csrfToken = await getAdminCsrfToken();
      const isUpdate = !isNewRecord || !dataset.collection;
      const query = isUpdate && dataset.collection
        ? `?id=${encodeURIComponent(selectedRecordId)}`
        : "";
      const saved = await adminApi(
        `/api/admin/content/${dataset.slug}${query}`,
        {
          method: isUpdate ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfToken,
          },
          body: JSON.stringify(values),
        },
      );
      const updatedDataset = await loadDataset();
      const primaryKey = dataset.fields.find((field) => field.primaryKey);
      if (primaryKey && saved[primaryKey.name] !== undefined) {
        setSelectedRecordId(String(saved[primaryKey.name]));
      } else {
        setSelectedRecordId(String(dataset.recordId));
      }
      const updatedRecord = updatedDataset?.records.find(
        (record) => recordKey(updatedDataset, record) === String(saved[primaryKey?.name] ?? dataset.recordId),
      );
      if (updatedRecord) setForm(toForm(updatedDataset, updatedRecord));
      setStatus("Content saved.");
    } catch (requestError) {
      setError(requestError.message || "Unable to save this content.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (recordId = selectedRecordId) => {
    if (!dataset || !recordId) return;
    const record = dataset.records.find(
      (item) => recordKey(dataset, item) === String(recordId),
    );
    const title = record ? recordTitle(dataset, record) : `Record ${recordId}`;
    if (!window.confirm(`Delete "${title}" from the live website? This cannot be undone.`)) return;
    setIsSaving(true);
    setStatus("");
    setError("");
    try {
      const csrfToken = await getAdminCsrfToken();
      await adminApi(
        `/api/admin/content/${dataset.slug}?id=${encodeURIComponent(recordId)}`,
        { method: "DELETE", headers: { "X-CSRFToken": csrfToken } },
      );
      const updatedDataset = await loadDataset();
      if (String(selectedRecordId) === String(recordId)) {
        const nextRecord = updatedDataset.records[0];
        if (nextRecord) {
          setSelectedRecordId(recordKey(updatedDataset, nextRecord));
          setForm(toForm(updatedDataset, nextRecord));
        } else {
          setSelectedRecordId("");
          setForm(emptyForm(updatedDataset));
        }
      }
      setStatus("Content record removed from the live website.");
    } catch (requestError) {
      setError(requestError.message || "Unable to delete this content.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImport = async (event) => {
    event.preventDefault();
    if (!dataset) return;
    setStatus("");
    setError("");
    setIsSaving(true);
    try {
      const csrfToken = await getAdminCsrfToken();
      const payload = JSON.parse(importText);
      const result = await adminApi(`/api/admin/content/${dataset.slug}/import`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: JSON.stringify({ data: payload }),
      });
      await loadDataset();
      setStatus(`Imported ${result.imported} record${result.imported === 1 ? "" : "s"}.`);
    } catch (requestError) {
      setError(requestError.message || "Unable to import this JSON.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <p className="py-12 text-center text-sm text-slate-500">Loading content datasets...</p>;
  }

  if (!dataset) {
    return (
      <div className="rounded border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900" role="alert">
        {error || "This content dataset is unavailable."}
        <Link className="ml-2 font-bold underline" href="/admin/content">Back to datasets</Link>
      </div>
    );
  }

  const primaryKeyField = dataset?.fields.find((field) => field.primaryKey);
  const canSave = isNewRecord
    ? dataset?.collection
      ? dataset.permissions.add
      : dataset?.permissions.change
    : dataset?.permissions.change;
  const canImport = dataset?.collection
    ? dataset.permissions.add && dataset.permissions.change && dataset.permissions.delete
    : dataset?.permissions.change;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-rose-700">Dedicated content page</p>
          <h2 className="mt-1 text-2xl font-black text-slate-900">{dataset.name}</h2>
        </div>
        <Link className="text-sm font-bold text-rose-700 hover:underline" href="/admin/content">
          All content pages
        </Link>
      </div>
      {error ? (
        <p className="rounded border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">{error}</p>
      ) : null}
      {dataset.collection && dataset.permissions.view ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Currently published records</h3>
              <p className="mt-1 text-sm text-slate-600">
                Review the content currently shown on the website. Delete removes a record from the live site.
              </p>
            </div>
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
              {dataset.records.length} {dataset.records.length === 1 ? "record" : "records"}
            </span>
          </div>
          {dataset.records.length ? (
            <div className="space-y-4">
              {dataset.records.map((record) => {
                const key = recordKey(dataset, record);
                return (
                  <article className="rounded border border-slate-200 bg-white p-5 shadow-sm" key={key}>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <h4 className="font-bold text-slate-900">{recordTitle(dataset, record)}</h4>
                      <div className="flex flex-wrap gap-2">
                        <button
                          className="rounded border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                          onClick={() => handleSelectRecord(key)}
                          type="button"
                        >
                          View / edit
                        </button>
                        {dataset.permissions.delete ? (
                          <button
                            className="rounded border border-rose-300 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                            disabled={isSaving}
                            onClick={() => handleDelete(key)}
                            type="button"
                          >
                            Delete
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                      {dataset.fields.filter((field) => !field.primaryKey).map((field) => (
                        <div className="min-w-0" key={field.name}>
                          <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            {field.label}
                          </dt>
                          <dd className="mt-1 break-words text-sm text-slate-700">
                            {field.uploadable && isImageSource(record[field.name]) ? (
                              <div>
                                <Image
                                  alt={imageAltText(dataset, record, field)}
                                  className="max-h-36 w-auto rounded border border-slate-200 bg-white object-contain p-2"
                                  height={144}
                                  src={record[field.name]}
                                  unoptimized
                                  width={240}
                                />
                                <span className="mt-1 block break-all text-xs text-slate-500">
                                  {record[field.name]}
                                </span>
                              </div>
                            ) : field.type === "json" ? (
                              <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-2 text-xs">
                                {JSON.stringify(record[field.name] ?? [], null, 2)}
                              </pre>
                            ) : (
                              String(record[field.name] ?? "—")
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="rounded border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-sm text-slate-500">
              No records have been published in this dataset yet.
            </p>
          )}
        </section>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
      <section className="rounded border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 max-w-md">
          <label className="text-sm font-semibold text-slate-700">
            Record
            <select
              className="mt-2 w-full rounded border border-slate-300 bg-white px-3 py-2"
              onChange={(event) => handleSelectRecord(event.target.value)}
              value={selectedRecordId}
            >
              <option value="">Create new record</option>
              {(dataset?.records || []).map((record) => {
                const key = recordKey(dataset, record);
                const labelField = dataset.fields.find((field) =>
                  ["title", "name", "organizationName"].includes(field.name),
                );
                return (
                  <option key={key} value={key}>
                    {labelField && record[labelField.name] ? `${record[labelField.name]} · ` : ""}{key}
                  </option>
                );
              })}
            </select>
          </label>
        </div>

        {!dataset?.permissions.view ? (
          <p className="rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Your account needs view permission for this dataset. Ask a Django superuser to grant it.
          </p>
        ) : (
          <form className="space-y-4" onSubmit={handleSave}>
            {isNewRecord && primaryKeyField ? (
              <label className="block text-sm font-semibold text-slate-700">
                {primaryKeyField.label} (record ID)
                <input
                  className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
                  onChange={(event) => setNewRecordId(event.target.value)}
                  required
                  type={primaryKeyField.type === "number" ? "number" : "text"}
                  value={newRecordId}
                />
              </label>
            ) : null}
            {dataset?.fields.filter((field) => !field.primaryKey).map((field) => {
              const inputId = `content-field-${field.name}`;
              const uploadId = `content-upload-${field.name}`;
              const currentValue = form[field.name];
              return (
                <div key={field.name} className="block text-sm font-semibold text-slate-700">
                  <label htmlFor={inputId}>
                    {field.label}{field.required ? " *" : ""}
                  </label>
                  {field.type === "json" ? (
                    <textarea
                      className="mt-2 min-h-32 w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs font-normal"
                      id={inputId}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                      required={field.required}
                      value={currentValue ?? "[]"}
                    />
                  ) : field.type === "boolean" ? (
                    <input
                      checked={Boolean(currentValue)}
                      className="ml-3 h-4 w-4 accent-rose-700"
                      id={inputId}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.checked }))}
                      type="checkbox"
                    />
                  ) : (
                    <input
                      className="mt-2 w-full rounded border border-slate-300 px-3 py-2 font-normal"
                      id={inputId}
                      onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                      required={field.required}
                      type={field.type === "number" ? "number" : field.type === "datetime" ? "datetime-local" : "text"}
                      value={currentValue ?? ""}
                    />
                  )}
                  {field.uploadable ? (
                    <div className="mt-3 grid gap-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 sm:grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)]">
                      <div className="flex min-h-36 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-white p-3">
                        {isImageSource(currentValue) ? (
                          <Image
                            alt={imageAltText(dataset, form, field)}
                            className="max-h-48 w-auto object-contain"
                            height={192}
                            src={currentValue}
                            unoptimized
                            width={256}
                          />
                        ) : isPdfSource(currentValue) ? (
                          <a
                            className="rounded border border-slate-200 px-4 py-3 text-sm font-bold text-rose-700 hover:bg-rose-50"
                            href={currentValue}
                            rel="noreferrer"
                            target="_blank"
                          >
                            View current PDF
                          </a>
                        ) : (
                          <p className="px-3 text-center text-xs text-slate-500">
                            {currentValue ? "Preview is not available for this file." : "No photo or file selected yet."}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-start justify-center gap-2">
                        <p className="font-bold text-slate-800">
                          Upload or replace this {field.uploadType === "image" ? "photo" : "PDF"}
                        </p>
                        <label
                          className={`inline-flex cursor-pointer items-center rounded bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800 ${
                            isSaving || !canUpload ? "cursor-not-allowed opacity-50" : ""
                          }`}
                          htmlFor={uploadId}
                        >
                          {field.uploadType === "image" ? "Choose photo" : "Choose PDF"}
                        </label>
                        <input
                          accept={field.uploadType === "image"
                            ? "image/png,image/jpeg,image/webp"
                            : "application/pdf,.pdf"}
                          className="sr-only"
                          disabled={isSaving || !canUpload}
                          id={uploadId}
                          onChange={(event) => handleUpload(field.name, event.target.files?.[0])}
                          type="file"
                        />
                        <p className="text-xs font-normal text-slate-500">
                          {field.uploadType === "image"
                            ? "PNG, JPEG, or WebP · maximum 10 MB."
                            : "PDF · maximum 10 MB."}
                        </p>
                        {currentValue ? (
                          <p className="break-all text-xs font-normal text-slate-600">
                            Current file: {currentValue}
                          </p>
                        ) : null}
                        {!canUpload ? (
                          <p className="text-xs font-normal text-amber-800">
                            Upload permission required from a Django superuser.
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}

            {status ? <p className="text-sm font-semibold text-emerald-700" role="status">{status}</p> : null}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                className="rounded bg-rose-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-800 disabled:opacity-50"
                disabled={isSaving || !canSave}
                type="submit"
              >
                {isSaving ? "Saving..." : isNewRecord && dataset?.collection ? "Create record" : "Save changes"}
              </button>
              {dataset?.collection && selectedRecordId && dataset.permissions.delete ? (
                <button
                  className="rounded border border-rose-300 px-5 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  disabled={isSaving}
                  onClick={handleDelete}
                  type="button"
                >
                  Delete record
                </button>
              ) : null}
            </div>
          </form>
        )}
      </section>

      <section className="rounded border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-extrabold text-slate-900">JSON import</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Paste an array of records for a collection or one object for a single-record dataset.
        </p>
        <form className="mt-4 space-y-4" onSubmit={handleImport}>
          <textarea
            className="min-h-72 w-full rounded border border-slate-300 px-3 py-2 font-mono text-xs"
            onChange={(event) => setImportText(event.target.value)}
            placeholder={dataset?.collection ? '[{"id":"...","title":"..."}]' : '{"title":"..."}'}
            value={importText}
          />
          {dataset?.collection ? (
            <p className="text-xs leading-5 text-amber-800">
              Import replaces the entire dataset. Existing records not included in the array will be removed.
            </p>
          ) : null}
          <button
            className="rounded border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            disabled={isSaving || !canImport}
            type="submit"
          >
            Validate and import JSON
          </button>
        </form>
      </section>
      </div>
    </div>
  );
}
