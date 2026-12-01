// The card at the bottom of each of the 5 step pages: what comes next, in order.
import { ArrowRight } from "lucide-react";

const STEPS = {
  2: ["#/practice", "Practise what you've learned", "Real task types with instant feedback: rating AI answers, labelling text, images and audio, and more."],
  3: ["#/assessments", "Test yourself", "Timed screening tests like the ones platforms give. Pass them before you interview."],
  4: ["#/interviews", "Do the interview", "An AI video interview built from your CV, graded answer by answer."],
  5: ["#/hired", "Get hired", "Fix your CV, set up LinkedIn, then apply to Mercor, micro1, Outlier and more."],
};

export default function NextStep({ n }) {
  const [href, title, text] = STEPS[n];
  return (
    <a className={`card step-next s${n}`} href={href}>
      <span className="grow">
        <span className="step-next-n">Next · Step {n} of 5</span>
        <b>{title}</b>
        <span className="small muted">{text}</span>
      </span>
      <span className="step-next-go" aria-hidden="true"><ArrowRight size={20} /></span>
    </a>
  );
}
