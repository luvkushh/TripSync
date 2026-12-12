import { CHECK_QUESTIONS } from "@/data/questions";
import type {
  CheckAnswerInput,
  ComputedInsight,
  PrimaryHesitationLabel,
  ResultCategory,
} from "@/types";

export const RESULT_META: Record<
  ResultCategory,
  {
    label: PrimaryHesitationLabel;
    shortTagline: string;
    baseExplanation: string;
    nextStepTitle: string;
    nextStepBody: string;
    checklist: string[];
  }
> = {
  budget_clarity: {
    label: "Budget Clarity Needed",
    shortTagline: "Uncertainty around total cost is holding the plan back.",
    baseExplanation:
      "Your answers point primarily to cost uncertainty rather than a lack of interest. When total expenses—such as base fees, travel, gear, or add-ons—aren't clear upfront, friend groups naturally pause before committing.",
    nextStepTitle: "Gather the full cost picture before asking anyone to commit",
    nextStepBody:
      "Review the official experience details on Bucketlistt to see what is typically included and note any extra travel or shared costs, then share a realistic range with your group.",
    checklist: [
      "Consult official experience pricing and inclusions directly from the listing.",
      "List any shared group expenses (transport, stay, meals) separately.",
      "Ask your group privately for a comfortable spending ceiling before picking dates.",
    ],
  },
  more_information: {
    label: "More Information Needed",
    shortTagline: "You want official, first-hand details before deciding.",
    baseExplanation:
      "Your hesitation is rooted in wanting clearer, trustworthy information about what the experience involves, official eligibility criteria, or operator-provided safety documentation. Gathering facts first is a smart way to decide.",
    nextStepTitle: "Consult official operator details and eligibility guidelines",
    nextStepBody:
      "Look up the official listing on Bucketlistt and read the operator's published participation requirements, what-to-expect overview, and documented safety practices before making any decision.",
    checklist: [
      "Review official age, health, and participation requirements published by the operator.",
      "Read operator-provided safety briefings and what the day typically looks like.",
      "Share the official link with anyone in your group who still has open questions.",
    ],
  },
  scheduling_conflict: {
    label: "Scheduling Conflict",
    shortTagline: "Finding a real date window is the main bottleneck.",
    baseExplanation:
      "Interest is there, but the plan is stuck in 'someday' mode because schedules haven't lined up or official seasonal availability hasn't been checked yet.",
    nextStepTitle: "Narrow it down to two concrete weekend options",
    nextStepBody:
      "Check official seasonal or date availability on Bucketlistt first, then propose 2–3 realistic dates in your group chat instead of asking an open-ended 'when are you free?'",
    checklist: [
      "Check official open dates or seasonal operating windows for this experience.",
      "Propose 2–3 specific weekends to your group rather than leaving dates open-ended.",
      "Confirm everyone's travel window before moving any further.",
    ],
  },
  group_decision: {
    label: "Group Decision Pending",
    shortTagline: "Your group needs a quick alignment check before moving forward.",
    baseExplanation:
      "No single logistical question is the only blocker—your responses highlight mixed group budgets, conversations still happening with friends or family, or waiting on consensus before taking the next step.",
    nextStepTitle: "Run a quick, low-pressure alignment check with your group",
    nextStepBody:
      "Share your Squad Receipt in the group chat to name the real blocker openly. Letting everyone voice their budget, comfort level, or timing preference early prevents plans from fading out.",
    checklist: [
      "Share the Squad Receipt summary so everyone sees what needs to be clarified.",
      "Agree that opting out is completely fine if someone isn't comfortable.",
      "Decide who is genuinely interested before checking dates or details together.",
    ],
  },
};

export function getResultMeta(category: ResultCategory) {
  return RESULT_META[category];
}

export function computeColdFeetInsight(answers: CheckAnswerInput[]): ComputedInsight {
  const scores: Record<ResultCategory, number> = {
    budget_clarity: 0,
    more_information: 0,
    scheduling_conflict: 0,
    group_decision: 0,
  };

  let hasComfortBoundary = false;
  const contributingAnswers: ComputedInsight["contributingAnswers"] = [];

  for (const ans of answers) {
    const question = CHECK_QUESTIONS.find(
      (q) => q.id === ans.questionId || q.dimension === ans.dimension
    );
    if (!question) continue;

    const option = question.options.find(
      (o) => o.id === ans.optionId || o.label === ans.answer
    );

    contributingAnswers.push({
      dimension: question.dimension,
      dimensionTitle: question.dimensionTitle,
      question: question.question,
      answer: option ? option.label : ans.answer,
    });

    if (option) {
      if (option.flagsComfortBoundary) {
        hasComfortBoundary = true;
      }
      for (const [cat, weight] of Object.entries(option.weights)) {
        const key = cat as ResultCategory;
        scores[key] = (scores[key] ?? 0) + (weight ?? 0);
      }
    }
  }

  // Deterministic tie-breaking order prioritizes explicit priority choice, then
  // information/comfort transparency, budget clarity, scheduling, and group alignment.
  const orderedCategories: ResultCategory[] = [
    "more_information",
    "budget_clarity",
    "scheduling_conflict",
    "group_decision",
  ];

  let winningCategory: ResultCategory = "more_information";
  let highestScore = -1;

  for (const cat of orderedCategories) {
    if (scores[cat] > highestScore) {
      highestScore = scores[cat];
      winningCategory = cat;
    }
  }

  const meta = RESULT_META[winningCategory];

  let explanation = meta.baseExplanation;
  let nextStepTitle = meta.nextStepTitle;
  let nextStepBody = meta.nextStepBody;
  let checklist = [...meta.checklist];

  if (hasComfortBoundary) {
    explanation = `${meta.baseExplanation} You also indicated that you are not comfortable with this experience right now—and that is completely valid. No quiz can assess personal readiness or activity safety, and it is always okay to skip an experience or choose a different group activity.`;
    nextStepTitle = "Respect your personal comfort boundary first";
    nextStepBody =
      "Let your group know early if this experience isn't right for you. You can still look over official information if you're curious, or suggest an alternative activity everyone feels comfortable exploring.";
    checklist = [
      "Share openly with your group if you prefer to sit this experience out.",
      "Never feel pressured into participating—only consult official operator details if you genuinely want to learn more.",
      "Consider exploring a different experience that fits everyone's comfort level.",
    ];
  }

  return {
    resultType: winningCategory,
    primaryHesitation: meta.label,
    shortTagline: hasComfortBoundary
      ? "Personal comfort and clear information come before any decision."
      : meta.shortTagline,
    explanation,
    nextStepTitle,
    nextStepBody,
    checklist,
    contributingAnswers,
    hasComfortBoundary,
    scores,
  };
}
