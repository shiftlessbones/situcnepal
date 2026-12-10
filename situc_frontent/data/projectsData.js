export const projectsData = [
  {
    id: "worker-rights-education",
    code: "WRE",
    title: "Worker Rights Education Programme",
    category: "Education & Organizing",
    status: "Ongoing",
    timeframe: "2024–2026",
    location: "Nationwide",
    photo: null,
    photoAlt: "Workers participating in a rights education session",
    summary:
      "Practical labor-rights education for workers, representatives and emerging union leaders across Nepal.",
    description:
      "The programme strengthens workers’ understanding of labor rights, collective representation and workplace problem-solving through accessible learning and local organizing support.",
    objectives: [
      "Increase practical knowledge of labor rights and workplace protections.",
      "Strengthen the capacity of local representatives and emerging leaders.",
      "Connect worker education with effective organization and representation.",
    ],
    activities: [
      "Regional worker education sessions",
      "Training materials in accessible language",
      "Facilitator and union representative development",
    ],
    outcome:
      "Workers and representatives are better equipped to identify workplace issues, communicate their rights and participate in collective solutions.",
  },
  {
    id: "safe-workplaces-initiative",
    code: "SWI",
    title: "Safe Workplaces Initiative",
    category: "Health & Safety",
    status: "Ongoing",
    timeframe: "2025–2027",
    location: "Industrial Corridors",
    photo: null,
    photoAlt: "Workers reviewing occupational health and safety practices",
    summary:
      "A worker-centered initiative improving occupational safety awareness, reporting and prevention practices.",
    description:
      "The initiative works with workers and representatives to identify workplace risks, strengthen reporting procedures and support constructive dialogue on prevention and accountability.",
    objectives: [
      "Improve worker awareness of occupational health and safety standards.",
      "Strengthen workplace risk identification and reporting.",
      "Promote responsible dialogue between workers and management.",
    ],
    activities: [
      "Participatory workplace safety assessments",
      "Health and safety awareness sessions",
      "Reporting and referral guidance",
    ],
    outcome:
      "Participating workplaces have stronger safety awareness and clearer practices for identifying and communicating occupational risks.",
  },
  {
    id: "women-in-union-leadership",
    code: "WUL",
    title: "Women in Union Leadership",
    category: "Equality & Representation",
    status: "Planned",
    timeframe: "2026",
    location: "Selected Provinces",
    photo: null,
    photoAlt: "Women workers taking part in a leadership programme",
    summary:
      "Leadership development and organizing support designed to expand women’s representation in union structures.",
    description:
      "The project creates practical pathways for women workers to build leadership skills, strengthen networks and participate more fully in union planning and decision-making.",
    objectives: [
      "Expand meaningful participation of women in union leadership.",
      "Support practical leadership and negotiation skills.",
      "Build stronger networks among women workers across sectors.",
    ],
    activities: [
      "Leadership development workshops",
      "Peer mentoring and sector networks",
      "Participation and representation reviews",
    ],
    outcome:
      "Women workers have stronger leadership pathways, peer support and opportunities to shape representative structures.",
  },
];

export function getProjectById(id) {
  return projectsData.find((project) => project.id === id);
}
