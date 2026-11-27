import { p, h, list, tip, warn, choice, rank, label, written } from "../helpers.js";

export default {
  id: "professional",
  title: "Professional & Remote Work Skills",
  color: "amber",
  icon: "Briefcase",
  blurb: "How to get accepted, stay on projects and grow your income on AI training platforms.",
  skills: [
    {
      id: "guidelines",
      title: "Following Project Guidelines",
      summary: "Reading, applying and asking about complex instructions.",
      roles: ["Every AI platform role"],
      minutes: 10,
      blocks: [
        p("Each AI project comes with guidelines, often 20–60 pages. Following them exactly is the skill that matters most for staying on projects."),
        list("Read the whole document before starting, then keep it open", "Make your own **one-page cheat sheet** of key rules and edge cases", "Re-read after any **update notice**: guidelines change often", "When unsure, check the FAQ or project channel; ask a clear question with an example", "Keep a note of reviewer feedback and fix patterns, not just single mistakes"),
        warn("Many people are removed from projects not for lack of skill, but for ignoring one rule repeatedly."),
      ],
      tasks: [
        choice("The guidelines changed overnight, but your old habit conflicts with the new rule. What do you follow?", ["Your old habit", "The newest version of the guidelines", "Whatever other workers do", "The rule you prefer"], 1, "Always follow the current version. Check update notes daily on active projects."),
        written("Write a clear question to the project team about an unclear rule.", "Hi team, guideline 4.2 says to label sarcasm as 'negative', but what about sarcastic praise of a competitor, e.g. 'Oh great, another phone that dies by lunch, unlike this one'? Should that be negative (sarcasm) or positive (about our product)? Thanks!", ["Names the specific rule", "Gives a concrete example", "States the two options you're choosing between", "Polite and short"]),
      ],
    },
    {
      id: "remote-work",
      title: "Remote Work & Productivity",
      summary: "Managing time, quality and wellbeing as a remote freelancer.",
      roles: ["Every AI platform role"],
      minutes: 8,
      blocks: [
        p("AI platform work is usually remote, flexible and paid per task or per hour. Success needs self-management."),
        list("**Time tracking**: log real hours honestly; many platforms check", "**Focus blocks**: 45–90 minutes, then a break. Quality drops when you're tired.", "**Reliable setup**: stable internet, backup power or data, a quiet place", "**Money**: understand payment methods (PayPal, Payoneer, bank), fees, and taxes in your country", "**Several platforms**: projects end suddenly, so don't depend on one"),
        warn("Never pay to get a job. Real AI training platforms don't charge application fees. Be careful of fake recruiters on messaging apps."),
      ],
      tasks: [
        label("Real opportunity or warning sign?", ["Looks legitimate", "Warning sign"], [
          ["Apply on the company's official website, then take an online assessment.", "Looks legitimate"],
          ["A recruiter on WhatsApp asks for a $50 'registration fee' before you can start.", "Warning sign"],
          ["You're asked to share your bank login to 'receive payments'.", "Warning sign"],
          ["You get paid through Payoneer after completing tasks.", "Looks legitimate"],
        ], "Legitimate platforms never ask for fees or passwords."),
      ],
    },
    {
      id: "platform-profile",
      title: "Building Your AI Platform Profile",
      summary: "Presenting your skills honestly to get accepted on platforms.",
      roles: ["Every AI platform role"],
      minutes: 10,
      blocks: [
        p("AI training platforms recruit **AI trainers, AI evaluators, subject-matter experts, data annotators, software developers, researchers and writers**. Your profile decides which projects you're invited to."),
        h("A strong profile"),
        list("**Headline**: your strongest role, e.g. “Registered Nurse | Medical AI Evaluator | Data Annotator”", "**Education & licences**: degrees and professional qualifications (they unlock expert projects)", "**Languages** with honest levels", "**Skills** you can actually do, ideally with evidence: certificates, projects, a GitHub link", "**Availability**: hours per week and time zone"),
        tip("List skills based on your **actual proficiency**. Platforms test you, and over-claiming leads to failed assessments and fewer invitations. Use the **My CV** page in this app to build your profile from your completed modules."),
      ],
      tasks: [
        rank("Rank these profile headlines, strongest first.", {
          A: "Hardworking person looking for any job online.",
          B: "Registered Nurse (5 yrs) | Medical AI Evaluator | Fluent English & Yoruba",
          C: "Nurse who likes computers.",
        }, ["B", "C", "A"], "B is specific: profession, experience, AI role and languages. A says nothing about skills."),
        choice("You did one short Python tutorial last week. How should you list Python?", ["Expert", "Advanced", "Beginner, and keep practising", "Don't mention any level"], 2, "Honest levels build trust and match you with suitable tasks."),
      ],
    },
  ],
};
