export type ProcessStepId = "idea" | "design" | "build" | "test" | "launch";

export type ProcessStep = { id: ProcessStepId; label: string; title: string; body: string; result: string };

/** The "How I work" card in the About section. Written for clients and recruiters, not only developers. */
export const processSteps: ProcessStep[] = [
  {
    id: "idea",
    label: "Idea",
    title: "Understand the problem",
    body: "I start with what the business needs, who will use the system, and what should become easier for them.",
    result: "A clear list of what to build first",
  },
  {
    id: "design",
    label: "Design",
    title: "Plan it before coding",
    body: "I map out the screens, the steps people take, and how the information is organised behind them.",
    result: "Screens and a data plan to agree on",
  },
  {
    id: "build",
    label: "Build",
    title: "Turn the plan into software",
    body: "I build the website or app, the system behind it, and the database, one working piece at a time.",
    result: "Working features you can try",
  },
  {
    id: "test",
    label: "Test",
    title: "Make sure it holds up",
    body: "I check the important tasks from start to finish, on phones and computers, and fix what breaks.",
    result: "Problems fixed before users meet them",
  },
  {
    id: "launch",
    label: "Launch",
    title: "Put it in people's hands",
    body: "I bring the system online, watch how it behaves in real use, and keep improving it.",
    result: "A live system people can rely on",
  },
];
