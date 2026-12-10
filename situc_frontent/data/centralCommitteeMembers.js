export const centralCommitteeMembers = [
  {
    id: 1,
    priority: 1,
    name: "Committee Member One",
    position: "Chairperson",
    organization: "SITUC Nepal",
    initials: "CM",
    photo: "/logo.png",
    bio: "Provides strategic leadership to the central committee and represents the organization at the national level.",
  },
];

export const orderedCentralCommitteeMembers = [...centralCommitteeMembers].sort(
  (firstMember, secondMember) => firstMember.priority - secondMember.priority,
);

export function getCentralCommitteeMember(id) {
  return centralCommitteeMembers.find((member) => member.id === Number(id));
}
