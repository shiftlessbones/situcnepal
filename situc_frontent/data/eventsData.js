export const nepaliCalendarData = {
  year: 2084,
  yearLabel: "२०८४",
  month: 1,
  monthName: "वैशाख",
  monthNameEnglish: "Baisakh",
  daysInMonth: 31,
  firstWeekday: 3,
  gregorianRange: "14 April – 14 May 2027",
  weekdays: ["आइत", "सोम", "मंगल", "बुध", "बिहि", "शुक्र", "शनि"],
};

export const eventsData = [
  {
    id: "national-workers-assembly",
    title: "National Workers’ Assembly",
    category: "National Assembly",
    status: "Registration Open",
    dateTime: "2027-05-01T10:00:00+05:45",
    nepaliDay: 18,
    nepaliDate: "१८ वैशाख २०८४",
    time: "10:00 AM – 3:30 PM",
    location: "Kathmandu, Nepal",
    venue: "SITUC National Conference Hall",
    photo: null,
    photoAlt: "Workers participating in the National Workers’ Assembly",
    summary:
      "A national gathering to discuss workers’ priorities, policy concerns and the future direction of collective action.",
    description:
      "The National Workers’ Assembly brings representatives, organizers and workers together for focused dialogue on employment, social protection, workplace rights and movement priorities.",
    agenda: [
      "National labor situation and emerging worker priorities",
      "Social security and decent work policy dialogue",
      "Sector reports and collective action planning",
    ],
    contact: "events@situc.org.np",
  },
  {
    id: "occupational-safety-workshop",
    title: "Occupational Safety Workshop",
    category: "Training",
    status: "Upcoming",
    dateTime: "2027-05-08T11:00:00+05:45",
    nepaliDay: 25,
    nepaliDate: "२५ वैशाख २०८४",
    time: "11:00 AM – 2:00 PM",
    location: "Biratnagar, Nepal",
    venue: "Provincial Workers’ Centre",
    photo: null,
    photoAlt: "Participants attending an occupational safety workshop",
    summary:
      "Practical training on identifying workplace hazards, documenting risks and strengthening prevention practices.",
    description:
      "This workshop supports workers and representatives with practical tools for recognizing occupational risks, reporting safety concerns and participating in constructive workplace prevention.",
    agenda: [
      "Identifying common occupational hazards",
      "Workplace reporting and documentation",
      "Worker participation in safety planning",
    ],
    contact: "training@situc.org.np",
  },
  {
    id: "women-workers-dialogue",
    title: "Women Workers’ Policy Dialogue",
    category: "Policy Dialogue",
    status: "Upcoming",
    dateTime: "2027-05-14T09:30:00+05:45",
    nepaliDay: 31,
    nepaliDate: "३१ वैशाख २०८४",
    time: "9:30 AM – 1:00 PM",
    location: "Pokhara, Nepal",
    venue: "Workers’ Dialogue Centre",
    photo: null,
    photoAlt: "Women workers participating in a policy dialogue",
    summary:
      "A focused dialogue on representation, workplace equality, care responsibilities and leadership.",
    description:
      "Women workers from different sectors will share experiences and develop practical recommendations for stronger representation, equal opportunity and responsive labor policy.",
    agenda: [
      "Women’s representation in workplace decision-making",
      "Equality, care work and social protection",
      "Leadership pathways and policy recommendations",
    ],
    contact: "equality@situc.org.np",
  },
];

export function getEventById(id) {
  return eventsData.find((event) => event.id === id);
}