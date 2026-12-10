import Image from "next/image";

export const IntroductionContent = ({ data }) => {
  return (
    <main className="introduction-page">
      <section className="introduction-hero">
        <div className="introduction-marker" aria-hidden="true">
          <Image
            alt=""
            height={108}
            src="/logo.png"
            width={108}
          />
        </div>

        <div className="introduction-heading">
          <p>{data.eyebrow}</p>
          <h1>{data.title}</h1>
          <p className="introduction-lead">{data.lead}</p>
        </div>
      </section>

      <section className="introduction-copy" aria-label="Introduction">
        <div className="copy-label">
          <span>Who we are</span>
        </div>
        <div className="copy-columns">
          {data.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="principles-grid" aria-label="Our principles">
        {data.principles.map((principle) => (
          <article className="principle-card" key={principle.number}>
            <span>{principle.number}</span>
            <h2>{principle.title}</h2>
            <p>{principle.description}</p>
          </article>
        ))}
      </section>

      <section className="commitment-panel">
        <div>
          <p>{data.commitment.label}</p>
          <h2>{data.commitment.title}</h2>
        </div>
        <p>{data.commitment.description}</p>
      </section>
    </main>
  );
};