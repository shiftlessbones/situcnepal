export const leadershipMessages = [
  {
    id: "president",
    role: "President",
    name: "President Name",
    photo: null,
    salutation: "Dear colleagues, partners and members,",
    message: [
      "It is an honour to serve a movement built on the strength, courage and solidarity of working people. SITUC Nepal exists because workers across sectors and communities believe that a fairer future can be achieved when we organize and speak with one voice.",
      "Our responsibility is to protect dignity at work while preparing our movement for a changing world. We must continue to strengthen representation, support young workers, promote equality and ensure that every member can participate meaningfully in the decisions that shape their livelihood.",
      "Together, we will continue building a democratic, inclusive and accountable trade union movement that delivers practical progress for workers throughout Nepal.",
    ],
    closing: "In solidarity,",
  },
  {
    id: "vice-president",
    role: "Vice President",
    name: "Vice President Name",
    photo: null,
    salutation: "Respected members and friends,",
    message: [
      "Our shared work is rooted in listening to workers and turning their experiences into collective action. Every workplace challenge reminds us why strong organization, informed leadership and mutual support remain essential.",
      "As Vice President, I am committed to supporting our affiliates, expanding participation and helping the organization respond effectively to the needs of workers in every region and sector.",
      "The progress we seek depends on trust, cooperation and consistent effort. I look forward to working alongside each of you as we advance decent work and social justice.",
    ],
    closing: "With respect and solidarity,",
  },
];

export const presidentMessage = leadershipMessages.find((leader) => leader.id === "president");
export const vicePresidentMessage = leadershipMessages.find(
  (leader) => leader.id === "vice-president",
);
