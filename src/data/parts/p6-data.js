import { py, p, h, code, list, tip, warn, test, choice, rank, label, written, codeTask } from "../helpers.js";

export default {
  id: "data",
  title: "Data & Research",
  color: "green",
  icon: "BarChart3",
  blurb: "Research and data skills for analyst, researcher and data-quality roles on AI projects.",
  skills: [
    {
      id: "research",
      title: "Online Research",
      summary: "Finding, judging and citing reliable information quickly.",
      roles: ["Researcher", "AI evaluator"],
      minutes: 10,
      blocks: [
        p("Researchers find accurate information fast, judge whether sources are trustworthy, and cite them properly."),
        h("Search like a pro"),
        list("Use **quotes** for exact phrases: \"data annotation guidelines\"", "Use **site:** to search one website: `site:who.int malaria`", "Use **filetype:pdf** for reports and papers", "Add the **year** for recent information", "Check the **date and author** of every source"),
        h("The CRAAP test for sources"),
        list("**Currency**: is it recent enough?", "**Relevance**: does it answer your question?", "**Authority**: who wrote it; are they qualified?", "**Accuracy**: is it supported by evidence?", "**Purpose**: is it informing, or selling/persuading?"),
      ],
      tasks: [
        choice("Which search finds WHO pages about malaria only?", ["malaria WHO", "site:who.int malaria", "\"malaria\" -who", "who.int/malaria?"], 1, "`site:` limits results to one domain."),
        choice("A web page about a supplement's health benefits is written by the company that sells it. Which CRAAP check is the biggest concern?", ["Currency", "Purpose", "Relevance", "Length"], 1, "Its purpose is to sell, so it may be biased. Look for independent evidence."),
      ],
    },
    {
      id: "data-analysis",
      title: "Data Analysis with Python",
      summary: "Summarising and finding patterns in data.",
      roles: ["Data analyst", "Data scientist"],
      minutes: 15,
      blocks: [
        p("Data analysis turns raw numbers into answers. With a few lines of Python you can summarise a dataset. Try it:"),
        code(py`
import statistics as st

ratings = [4, 5, 3, 5, 2, 4, 5, 1, 4, 5]
print("count:", len(ratings))
print("mean:", st.mean(ratings))
print("median:", st.median(ratings))
print("share of 5-star:", ratings.count(5) / len(ratings))
`),
        h("Grouping"),
        code(py`
rows = [("Lagos", 120), ("Accra", 95), ("Lagos", 210), ("Nairobi", 80)]
totals = {}
for city, sales in rows:
    totals[city] = totals.get(city, 0) + sales
print(totals)
`),
        tip("Always look at the data before analysing: check for missing values, typos and outliers."),
      ],
      tasks: [
        codeTask({
          q: "Write `label_shares(labels)` that returns a dict with each label and its share of the total, rounded to 2 decimals. E.g. `[\"a\", \"a\", \"b\", \"b\"]` gives `{\"a\": 0.5, \"b\": 0.5}`.",
          starter: py`
def label_shares(labels):
    counts = {}
    # count each label, then divide by len(labels)
    return {}
`,
          hint: "Count with counts[x] = counts.get(x, 0) + 1, then {k: round(v / len(labels), 2) for k, v in counts.items()}",
          solution: py`
def label_shares(labels):
    counts = {}
    for x in labels:
        counts[x] = counts.get(x, 0) + 1
    return {k: round(v / len(labels), 2) for k, v in counts.items()}
`,
          tests: [
            test("Even split", py`assert label_shares(["a", "a", "b", "b"]) == {"a": 0.5, "b": 0.5}`),
            test("Rounded", py`assert label_shares(["x", "y", "y"]) == {"x": 0.33, "y": 0.67}, f"Got {label_shares(['x','y','y'])}"`),
          ],
        }),
      ],
    },
    {
      id: "spreadsheets",
      title: "Spreadsheets (Excel / Google Sheets)",
      summary: "Organising and calculating data in spreadsheets.",
      roles: ["Data annotator", "Operations assistant", "Analyst"],
      minutes: 10,
      blocks: [
        p("Many annotation and data jobs are done in spreadsheets. Know these essentials:"),
        list("`=SUM(B2:B20)`, `=AVERAGE(...)`, `=COUNT(...)`", "`=COUNTIF(C:C, \"Positive\")` counts cells matching a value", "`=IF(B2>=70, \"Pass\", \"Fail\")`", "`=VLOOKUP` / `=XLOOKUP` to find values in another table", "Filters, sorting, freeze panes, and **data validation** (drop-down lists that stop typos)", "Pivot tables for quick summaries by group"),
        tip("Data validation drop-downs are great for labelling work: they make it impossible to type a label that doesn't exist."),
      ],
      tasks: [
        choice("Which formula counts how many cells in column C contain “Spam”?", ["=SUM(C:C)", "=COUNTIF(C:C, \"Spam\")", "=COUNT(\"Spam\")", "=IF(C:C=\"Spam\")"], 1, "COUNTIF counts cells that match a condition."),
        choice("What does =IF(B2>=50, \"Pass\", \"Fail\") show when B2 is 49?", ["Pass", "Fail", "49", "An error"], 1, "49 is not ≥ 50, so the second value is shown."),
      ],
    },
    {
      id: "data-quality",
      title: "Data Quality Assurance",
      summary: "Reviewing datasets for errors, duplicates and inconsistency.",
      roles: ["QA reviewer", "Annotation team lead"],
      minutes: 10,
      blocks: [
        p("QA reviewers check other annotators' work and the overall dataset. Common problems:"),
        list("**Duplicates**: the same item appears twice", "**Inconsistent labels**: similar items labelled differently", "**Missing values**: empty fields", "**Format errors**: dates written different ways, extra spaces, wrong capitals (“Positive” vs “positive”)", "**Label drift**: an annotator's labels slowly change over time"),
        tip("Measure **inter-annotator agreement**: how often two annotators give the same label. Low agreement usually means the guidelines are unclear."),
      ],
      tasks: [
        label("What data-quality problem does each row show?", ["Duplicate", "Missing value", "Format error", "No problem"], [
          ["ID 104: “Great service!”, label: positive (also appears as ID 211, identical)", "Duplicate"],
          ["ID 105: “Late delivery”, label: (empty)", "Missing value"],
          ["ID 106: “Okay product”, label: “ Neutral ” (spaces, capital N; others use 'neutral')", "Format error"],
          ["ID 107: “Terrible, broke in a day”, label: negative", "No problem"],
        ], "Small format differences break computer analysis: “ Neutral ” and “neutral” count as different labels."),
      ],
    },
    {
      id: "statistics",
      title: "Statistics Basics",
      summary: "Mean, median, percentages and sampling for evaluators.",
      roles: ["Analyst", "AI evaluator"],
      minutes: 10,
      blocks: [
        p("Basic statistics help you read reports, check AI calculations and measure quality."),
        list("**Mean**: the average. Pulled up or down by extreme values.", "**Median**: the middle value. Better for incomes and prices.", "**Mode**: the most common value", "**Percentage change** = (new − old) ÷ old × 100", "**Sample**: a small part used to estimate the whole, e.g. reviewing 50 of 5,000 labels"),
        warn("Correlation is not causation: ice-cream sales and drownings both rise in summer, but one doesn't cause the other."),
      ],
      tasks: [
        choice("Salaries: 30, 32, 35, 38, 400 (thousands). Which best describes a typical salary?", ["Mean (107)", "Median (35)", "Maximum (400)", "Sum (535)"], 1, "The one very large salary drags the mean up; the median shows the typical value."),
        choice("Accuracy went from 80% to 92%. What is the percentage change?", ["12%", "15%", "92%", "8%"], 1, "(92 − 80) ÷ 80 × 100 = 15%. (It rose by 12 percentage *points*.)"),
      ],
    },
  ],
};
