export const bidhanDocuments = [
  {
    id: "IMPWO-bidhan",
    organizationId: "IMPWO",
    organizationName: "Independent Media and Printing Worker's Organization",
    shortName: "IMPWO",
    title: "Organization Statute",
    nepaliTitle: "संगठन विधान",
    revision: "Revised 2077",
    description:
      "The governing statute outlining the organization’s structure, membership and responsibilities.",
    logoUrl: "/logo.png",
    pdfUrl: "/bidhan/org-1.pdf",
  },

];

export function getBidhanDocument(id) {
  return bidhanDocuments.find((document) => document.id === id);
}
