import type { CheckQuestion } from "@/types";

export const CHECK_QUESTIONS: CheckQuestion[] = [
  {
    id: "wallet_q1",
    dimension: "wallet",
    dimensionBadge: "A · WALLET",
    dimensionTitle: "Budget Concern",
    question: "What's your biggest budget concern?",
    helperText: "Pick the statement that feels closest to where things stand right now.",
    options: [
      {
        id: "wallet_unknown_total",
        label: "I don't know the total cost.",
        sublabel: "Travel, gear, or extra fees might make the real number unclear.",
        weights: { budget_clarity: 3, more_information: 1 },
      },
      {
        id: "wallet_too_expensive",
        label: "It may be too expensive for everyone.",
        sublabel: "Worried the total spend could be a stretch for the whole group.",
        weights: { budget_clarity: 3, group_decision: 1 },
      },
      {
        id: "wallet_different_budgets",
        label: "My group has different budgets.",
        sublabel: "Some friends may be comfortable spending more than others.",
        weights: { group_decision: 2, budget_clarity: 2 },
      },
      {
        id: "wallet_need_more_info",
        label: "I need more information before deciding.",
        sublabel: "Not ready to evaluate cost until the experience details are clearer.",
        weights: { more_information: 3 },
      },
    ],
  },
  {
    id: "comfort_q1",
    dimension: "comfort",
    dimensionBadge: "B · COMFORT",
    dimensionTitle: "Personal Concerns",
    question: "What information would help you feel more informed?",
    helperText:
      "Cold Feet helps identify what you want to check — official details always come directly from the operator.",
    options: [
      {
        id: "comfort_eligibility",
        label: "Official eligibility requirements.",
        sublabel: "Published age, health, or participation prerequisites from the operator.",
        weights: { more_information: 3 },
      },
      {
        id: "comfort_safety_info",
        label: "Operator-provided safety information.",
        sublabel: "Reading documented procedures and equipment standards from the source.",
        weights: { more_information: 3 },
      },
      {
        id: "comfort_what_to_expect",
        label: "What to expect from the experience.",
        sublabel: "Understanding the step-by-step flow, duration, and environment.",
        weights: { more_information: 2, budget_clarity: 1 },
      },
      {
        id: "comfort_discuss_group",
        label: "I need to discuss it with my family or group.",
        sublabel: "Want to talk it through with others before forming a view.",
        weights: { group_decision: 3 },
      },
      {
        id: "comfort_not_comfortable",
        label: "I am not comfortable with this experience.",
        sublabel: "It may simply not be the right personal fit right now.",
        weights: { more_information: 2, group_decision: 2 },
        flagsComfortBoundary: true,
      },
    ],
  },
  {
    id: "date_q1",
    dimension: "date",
    dimensionBadge: "C · DATE",
    dimensionTitle: "Scheduling Concern",
    question: "What's getting in the way of picking a date?",
    helperText: "Timing friction is one of the most common reasons group plans stall.",
    options: [
      {
        id: "date_different_schedules",
        label: "Everyone has different schedules.",
        sublabel: "Work, classes, or travel windows haven't lined up yet.",
        weights: { scheduling_conflict: 3, group_decision: 1 },
      },
      {
        id: "date_none_selected",
        label: "We haven't selected a date.",
        sublabel: "It's still a 'someday' idea without a target weekend on the calendar.",
        weights: { scheduling_conflict: 3 },
      },
      {
        id: "date_coordinate_group",
        label: "We need to coordinate with the group.",
        sublabel: "Waiting for replies or consensus in the group chat.",
        weights: { group_decision: 3, scheduling_conflict: 1 },
      },
      {
        id: "date_official_availability",
        label: "We need official availability information.",
        sublabel: "Unsure which seasons or dates are officially open.",
        weights: { scheduling_conflict: 2, more_information: 2 },
      },
    ],
  },
  {
    id: "priority_q1",
    dimension: "priority",
    dimensionBadge: "D · DECISION POINT",
    dimensionTitle: "Main Blocker",
    question: "If you could resolve just one thing first, what would unlock the conversation?",
    helperText: "This helps pinpoint the single most useful next step for your group.",
    options: [
      {
        id: "priority_budget",
        label: "Getting clear on total cost and budget fit.",
        sublabel: "Knowing the realistic cost picture before anyone commits.",
        weights: { budget_clarity: 4 },
      },
      {
        id: "priority_info",
        label: "Reviewing official details and requirements.",
        sublabel: "Having reliable, first-hand operator information in front of us.",
        weights: { more_information: 4 },
      },
      {
        id: "priority_schedule",
        label: "Narrowing down workable dates.",
        sublabel: "Finding a real window that fits everyone's calendar.",
        weights: { scheduling_conflict: 4 },
      },
      {
        id: "priority_group",
        label: "Getting the whole group aligned on whether we're in.",
        sublabel: "Moving from scattered chat messages to a clear group check-in.",
        weights: { group_decision: 4 },
      },
    ],
  },
];

export function getQuestionById(questionId: string): CheckQuestion | undefined {
  return CHECK_QUESTIONS.find((q) => q.id === questionId);
}
