import React from "react";
import Image from "next/image";

const getYouTubeEmbedUrl = (url) => {
  if (!url) {
    return null;
  }

  try {
    const parsedUrl = new URL(url);
    let videoId = "";

    if (parsedUrl.hostname === "youtu.be") {
      videoId = parsedUrl.pathname.slice(1);
    } else if (parsedUrl.pathname.startsWith("/shorts/")) {
      videoId = parsedUrl.pathname.split("/")[2];
    } else if (parsedUrl.pathname.startsWith("/embed/")) {
      videoId = parsedUrl.pathname.split("/")[2];
    } else {
      videoId = parsedUrl.searchParams.get("v") || "";
    }

    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
};

const CampaignCard = ({ campaign }) => {
  const youtubeEmbedUrl = getYouTubeEmbedUrl(campaign.youtubeUrl);

  return (
    <article className="campaign-card">
      {campaign.poster && (
        <div className="campaign-poster">
          <img
            src={campaign.poster}
            alt={campaign.posterAlt || `${campaign.title} campaign poster`}
          />
        </div>
      )}

      <div className="campaign-card-topline">
        <span>{campaign.status}</span>
        <time>{campaign.date}</time>
      </div>
      <h2>{campaign.title}</h2>
      <p>{campaign.description}</p>

      {youtubeEmbedUrl && (
        <div className="campaign-video">
          <iframe
            src={youtubeEmbedUrl}
            title={`${campaign.title} campaign video`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {campaign.link && (
        <a href={campaign.link}>
          <span>Learn More</span>
          <span aria-hidden="true">→</span>
        </a>
      )}
    </article>
  );
};

const EmptyCampaignState = ({ content }) => {
  return (
    <section className="campaign-empty" aria-live="polite">
      <div className="campaign-empty-mark" aria-hidden="true">
        <span />
        <Image alt="" height={70} src="/logo.png" width={70} />
        <span />
      </div>
      <p>Campaign Update</p>
      <h2>{content.title}</h2>
      <div className="campaign-empty-rule" />
      <p>{content.message}</p>
    </section>
  );
};

export const PoliticalCampaign = ({ data }) => {
  const hasCampaigns = data.campaigns.length > 0;

  return (
    <main className="campaign-page">
      <header className="campaign-heading">
        <p>{data.eyebrow}</p>
        <h1>{data.title}</h1>
        <p>{data.description}</p>
      </header>

      {hasCampaigns ? (
        <section className="campaign-grid" aria-label="Active political campaigns">
          {data.campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </section>
      ) : (
        <EmptyCampaignState content={data.emptyState} />
      )}
    </main>
  );
};
