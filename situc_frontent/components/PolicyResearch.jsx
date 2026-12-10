import React from "react";
import { ConstitutionViewer } from "./ConstitutionViewer";

const PolicyPoint = ({ point }) => {
  return (
    <article className="policy-point">
      <div className="policy-point-heading">
        <h3>{point.title}</h3>
        <span>{point.reference}</span>
      </div>
      <p>{point.description}</p>
      {point.clause && <small>{point.clause}</small>}
    </article>
  );
};

export const PolicyResearch = ({ data, constitution }) => {
  return (
    <main className="policy-page">
      <header className="policy-hero">
        <p>{data.eyebrow}</p>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
      </header>

      <div className="policy-layout">
        <aside className="policy-index">
          <p>On this page</p>
          <nav aria-label="Policy and research sections">
            {data.sections.map((section) => (
              <a href={`#${section.id}`} key={section.id}>
                <span>{section.number}</span>
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        <div className="policy-sections">
          {data.sections.map((section) => (
            <section className="policy-section" id={section.id} key={section.id}>
              <header className="policy-section-heading">
                <span>{section.number}</span>
                <div>
                  <p>{section.nepaliTitle}</p>
                  <h2>{section.title}</h2>
                  <p>{section.introduction}</p>
                </div>
              </header>

              <div className="policy-points">
                {section.points.map((point) => (
                  <PolicyPoint key={point.title} point={point} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      {constitution && <ConstitutionViewer document={constitution} embedded />}
    </main>
  );
};
