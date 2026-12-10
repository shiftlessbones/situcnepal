import Image from "next/image";

const PortraitPlaceholder = ({ leader }) => {
  if (leader.photo) {
    return (
      <Image
        src={leader.photo}
        alt={`Portrait of ${leader.name}`}
        fill
        sizes="(max-width: 760px) 100vw, 32vw"
        className="object-cover"
      />
    );
  }

  return (
    <div className="portrait-placeholder" aria-label={`${leader.role} photo placeholder`}>
      <span>{leader.role === "President" ? "P" : "VP"}</span>
      <small>Photo</small>
    </div>
  );
};

export const LeadershipMessage = ({ leader, reverse = false }) => {
  return (
    <main className="leadership-messages">
      <article className={`leadership-message${reverse ? " leadership-message--reverse" : ""}`}>
        <aside className="leader-identity">
          <div className="leader-portrait">
            <PortraitPlaceholder leader={leader} />
          </div>
          <div className="leader-caption">
            <p>{leader.role}</p>
            <h2>{leader.name}</h2>
            <span>SITUC Nepal</span>
          </div>
        </aside>

        <section className="message-copy" aria-labelledby={`${leader.id}-message-title`}>
          <p className="message-eyebrow">Message from the {leader.role}</p>
          <h1 id={`${leader.id}-message-title`}>Working together with purpose and solidarity</h1>
          <p className="salutation">{leader.salutation}</p>

          <div className="message-paragraphs">
            {leader.message.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="message-signature">
            <p>{leader.closing}</p>
            <strong>{leader.name}</strong>
            <span>{leader.role}, SITUC Nepal</span>
          </div>
        </section>
      </article>
    </main>
  );
};
