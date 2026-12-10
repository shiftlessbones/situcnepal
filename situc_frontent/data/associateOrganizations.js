export const associateOrganizations = [
  {
    id: "IMPWO",
    name: "Independent Media and Printing Worker's Organization",
    sector: "Media & Printing",
    description:
      "Advancing dignity, social justice and fair working conditions for workers across Nepal.",
    shortName: "IMPWO",
    logo: "/logo.png",
  },
];

export function getAssociateOrganization(id) {
  return associateOrganizations.find((organization) => organization.id === id);
}
