"use client";

import React, { useState } from "react";

export const PastVictoriesTimeline = ({ data }) => {
  const [openVictoryId, setOpenVictoryId] = useState(null);

  const toggleVictory = (victoryId) => {
    setOpenVictoryId((currentId) => (currentId === victoryId ? null : victoryId));
  };

  return (
    <main className="victories-page">
      <header className="victories-heading">
        <p>{data.eyebrow}</p>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
        <span>{data.instruction}</span>
      </header>

      <section className="victories-timeline" aria-label="Past campaign victories">
        {data.victories.map((victory, index) => {
          const isOpen = openVictoryId === victory.id;
          const explanationId = `${victory.id}-explanation`;

          return (
            <article
              className="victory-milestone"
              data-side={index % 2 === 0 ? "left" : "right"}
              data-open={isOpen}
              key={victory.id}
            >
              <div className="victory-year" aria-hidden="true">
                {victory.year}
              </div>
              <div className="victory-dot" aria-hidden="true" />

              <div className="victory-card">
                {victory.photo && (
                  <div className="victory-photo">
                    <img
                      src={victory.photo}
                      alt={victory.photoAlt || `${victory.title} campaign`}
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => toggleVictory(victory.id)}
                  aria-expanded={isOpen}
                  aria-controls={explanationId}
                >
                  <span className="victory-card-meta">
                    <span>{victory.category}</span>
                    <time>{victory.date}</time>
                  </span>
                  <strong>{victory.title}</strong>
                  <span className="victory-summary">{victory.summary}</span>
                  <span className="victory-action">
                    {isOpen ? "Close story" : "Read the story"}
                    <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
                  </span>
                </button>

                <div className="victory-explanation" id={explanationId} aria-hidden={!isOpen}>
                  <div>
                    <p>{victory.explanation}</p>
                    <aside>
                      <span>Outcome</span>
                      <strong>{victory.outcome}</strong>
                    </aside>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
};
