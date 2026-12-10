import React from "react";

const DocumentIcon = () => {
  return (
    <svg viewBox="0 0 72 88" aria-hidden="true">
      <path d="M8 3h38l18 18v64H8V3Z" fill="#FFFFFF" stroke="#171717" strokeWidth="3" />
      <path d="M46 3v19h18" fill="#FFEE8C" stroke="#171717" strokeWidth="3" />
      <path
        d="M20 39h32M20 50h32M20 61h23"
        stroke="#90DEFF"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="18" y="69" width="36" height="10" fill="#DC143C" />
    </svg>
  );
};

export const ConstitutionViewer = ({ document, embedded = false }) => {
  const hasPdf = Boolean(document.pdfUrl);

  return (
    <section
      className={`constitution-page${embedded ? " constitution-page--embedded" : ""}`}
      aria-label="SITUC Nepal Constitution"
    >
      <header className="constitution-heading">
        <div className="constitution-title">
          {document.eyebrow && <p>{document.eyebrow}</p>}
          <h1>{document.title}</h1>
          <h2>{document.nepaliTitle}</h2>
          <p>{document.description}</p>
        </div>

        <div className="constitution-document-mark">
          <DocumentIcon />
          <div>
            <span>{document.documentType}</span>
            <strong>{document.revision}</strong>
          </div>
        </div>
      </header>

      <section className="constitution-toolbar" aria-label="Document information and actions">
        <dl>
          <div>
            <dt>Published</dt>
            <dd>{document.publishedDate}</dd>
          </div>
          <div>
            <dt>Language</dt>
            <dd>{document.language}</dd>
          </div>
          <div>
            <dt>Format</dt>
            <dd>{document.documentType}</dd>
          </div>
        </dl>

        {hasPdf && (
          <div className="constitution-actions">
            <a href={document.pdfUrl} target="_blank" rel="noreferrer">
              Open PDF
            </a>
            <a href={document.pdfUrl} download={document.fileName}>
              Download
            </a>
          </div>
        )}
      </section>

      <section className="constitution-reader" aria-label={`${document.title} PDF`}>
        {hasPdf ? (
          <iframe src={`${document.pdfUrl}#view=FitH`} title={document.title} />
        ) : (
          <div className="constitution-empty">
            <div className="constitution-empty-icon">
              <DocumentIcon />
            </div>
            <p>Official Constitution</p>
            <h2>{document.emptyState.title}</h2>
            <span />
            <p>{document.emptyState.message}</p>
          </div>
        )}
      </section>
    </section>
  );
};
