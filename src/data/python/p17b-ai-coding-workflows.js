// AI Coding Workflows: from cloud to local. Coding agents, models and inference providers;
// specs; context and subagents; big-brain / little-brain model routing; open agents and model
// routers; running models on your own machine; hybrid and fully local setups.
import { py, p, h, list, tip, warn, code, test, choice, label, rank, codeTask, flow } from "../helpers.js";

export default {
  id: "py-ai-coding-workflows",
  syllabus: "25B",
  title: "AI Coding Workflows: From Cloud to Local",
  color: "violet",
  icon: "Cpu",
  blurb: "Take control of how you code with AI: choose the coding agent, the model and where it runs, split work across subagents, route big and small models, and run models on your own machine.",
  skills: [
    {
      id: "py-acw-pieces",
      title: "The Three Pieces of an AI Coding Setup",
      summary: "Every AI coding setup has a coding agent, a model, and an inference provider. Each choice changes cost, privacy, speed and quality.",
      roles: ["Developer", "AI application developer"],
      minutes: 12,
      blocks: [
        h("Defaults versus choices"),
        p("Many developers start with an all-in-one coding tool such as **Claude Code** or **Codex**: you install it, sign in, and the tool picks the model and runs everything in the vendor's cloud. That's a great place to start. But you can also choose each part of the setup yourself."),
        h("The three pieces"),
        list(
          "**The coding agent** (also called the *harness*): the program on your computer that reads files, runs commands and tests, and talks to the model. Examples: Claude Code, Codex, OpenCode.",
          "**The model**: the \"brain\" that decides what to do and writes the code. Big frontier models are strong but cost more; small models are cheaper and faster but make more mistakes.",
          "**The inference provider**: where the model actually runs. The model vendor's cloud API, a **router** that gives one key for many models (like OpenRouter), or an **inference server on your own machine** (like LM Studio or Ollama).",
        ),
        flow("How a request flows", [["start", "You: a prompt"], ["process", "Coding agent: plans, reads files, runs tools"], ["io", "Inference provider: cloud API, router or local server"], ["process", "Model: thinks and writes the next step"], ["end", "Agent applies the change and runs the tests"]], "Swap any piece and the others still fit together."),
        h("What each choice affects"),
        list(
          "**Cost**: you pay per token for cloud models; a local model has no per-token bill (but needs good hardware).",
          "**Privacy**: with a local model, your code and prompts never leave your machine. For some companies that's a requirement, not a preference.",
          "**Speed**: small models answer faster; local speed depends on your computer.",
          "**Quality**: bigger models usually need less hand-holding.",
          "**Control**: you decide which agents run, what rules they follow and how work is split.",
        ),
        tip("The goal isn't one \"best\" setup. It's to learn skills that work with any tool, so you can pick the right trade-off for each job."),
        warn("This field changes month by month. Tool and model names in this module are examples; the ideas (specs, context, subagents, routing, local inference) last much longer."),
      ],
      tasks: [
        label("Which piece of the setup is this?", ["Coding agent", "Model", "Inference provider"], [
          ["The program that reads your files and runs your tests", "Coding agent"],
          ["The 'brain' that decides the next step and writes code", "Model"],
          ["A local server on your laptop that runs the model", "Inference provider"],
          ["A router that gives one API key for many models", "Inference provider"],
          ["OpenCode or Claude Code", "Coding agent"],
        ], "Agent = the harness, model = the brain, provider = where the brain runs."),
        choice("A hospital won't let any patient-related code leave its network. Which choice matters most?", ["Using the biggest frontier model", "Running the model on a server the hospital controls (local inference)", "Using a faster coding agent", "Writing longer prompts"], 1, "Local or self-hosted inference keeps code and prompts inside your own infrastructure."),
        choice("Why compare setups by building the same small app each time?", ["It's the only app agents can build", "Keeping the task fixed makes the differences in cost, speed and quality easy to see", "It saves disk space", "Agents remember the previous build"], 1, "Change one thing at a time, keep the task the same, and compare."),
      ],
    },
    {
      id: "py-acw-specs",
      title: "Specs First: Mission, Tech Stack and Roadmap",
      summary: "Write down what you're building and how, in three short files, so any agent and any model gets the same clear plan.",
      roles: ["Developer"],
      minutes: 15,
      blocks: [
        h("Why specs matter even more with AI"),
        p("An agent can only build what it understands. **Spec-driven development** means writing the goals and decisions down *before* the agent starts. A light version uses three files in a `specs/` folder:"),
        list(
          "**mission.md**: what the project is and who it's for.",
          "**tech-stack.md**: the language, frameworks and rules (e.g. Python, FastAPI, Jinja templates, Bootstrap, pytest, no database).",
          "**roadmap.md**: the work, broken into small, ordered **phases** with tasks.",
        ),
        h("Example: a feedback board app"),
        code(py`
# specs/mission.md
Feedback Board lets customers of a small shop leave short feedback
and read what others said. Simple, friendly, mobile first.

# specs/tech-stack.md
- Python 3.11+, FastAPI, Jinja2 templates, Bootstrap 5 from a CDN
- Data kept in memory (no database yet)
- Tests with pytest and FastAPI's TestClient

# specs/roadmap.md
## Phase 1: Skeleton
- Home page with a title and a link to /feedback
- Test: GET / returns 200
## Phase 2: Read feedback
- /feedback lists 3 sample entries (name, message, date)
- Test: the page shows all sample entries
## Phase 3: Add feedback
- A form at the bottom posts name + message; redirect back to /feedback
- Test: posting adds an entry that then appears on the page
`, { lang: "text", run: false }),
        h("The more a model needs help, the more the roadmap matters"),
        p("Big models forgive a vague plan. **Small and local models don't.** Small phases with clear tasks and a test for each phase are the single biggest thing you can do to help a smaller model succeed."),
        h("A repeatable experiment"),
        list(
          "Commit your specs so you have a known-good starting point.",
          "Start every run with a **new chat** (a clean context).",
          "Give the agent the same prompt: read the roadmap, build each phase, write and run the tests, then review.",
          "Check the result yourself: read the key files, run the tests, open the app.",
          "Record the numbers, then reset to the clean commit before the next run.",
        ),
        tip("Ask the agent to do the boring setup for you, e.g. \"Read specs/tech-stack.md, create requirements.txt and install it into the virtual environment.\""),
      ],
      tasks: [
        label("Which spec file should this go in?", ["mission.md", "tech-stack.md", "roadmap.md"], [
          ["Use FastAPI and pytest", "tech-stack.md"],
          ["Phase 2: list the sample entries", "roadmap.md"],
          ["A friendly app for shop customers to leave feedback", "mission.md"],
          ["No database: keep data in memory", "tech-stack.md"],
          ["Phase 3: add a form that posts new feedback", "roadmap.md"],
        ], "Mission = why and who, tech stack = how, roadmap = what, in order."),
        choice("You'll use a small local model to implement. What's the most helpful change to your specs?", ["Make the roadmap one big phase", "Split the roadmap into small phases, each with a clear test", "Remove the tech stack", "Ask for more features"], 1, "Small, testable steps are what small models handle best."),
        codeTask({
          q: "Write `phases(roadmap)` that returns a list of phase titles from roadmap text. A phase line starts with `## ` (e.g. `## Phase 1: Skeleton` gives `Phase 1: Skeleton`).",
          starter: py`
def phases(roadmap):
    pass
`,
          hint: "[line[3:].strip() for line in roadmap.splitlines() if line.startswith(\"## \")]",
          solution: py`
def phases(roadmap):
    return [line[3:].strip() for line in roadmap.splitlines() if line.startswith("## ")]
`,
          tests: [
            test("Finds phases", py`
r = "# Roadmap\n## Phase 1: Skeleton\n- home\n## Phase 2: Read\n- list\n"
assert phases(r) == ["Phase 1: Skeleton", "Phase 2: Read"], phases(r)
`),
            test("No phases", py`assert phases("just text") == []`),
          ],
        }),
      ],
    },
    {
      id: "py-acw-context",
      title: "Context, Context Rot and Subagents",
      summary: "Why long sessions get worse, and how subagents give each part of the job a fresh, focused context.",
      roles: ["Developer"],
      minutes: 15,
      blocks: [
        h("The context window"),
        p("Everything the model sees for a reply (your instructions, files it read, tool output, the conversation so far) is its **context**. It's measured in **tokens** (pieces of words). In one long session, the context keeps growing."),
        h("Context rot"),
        p("As the context gets longer and messier, answer quality tends to drop: the model may forget early instructions, miss details or repeat mistakes. This is often called **context rot**. Big frontier models cope with a lot of it. Small models have smaller windows, and a messy context can overwhelm them even when it fits."),
        h("Subagents: fresh context for each job"),
        p("A **subagent** is a helper agent the main agent starts for one task. It gets a **fresh, focused context**: just the instructions and files for that task. When it's done, it returns a short result. The main agent becomes a lean **coordinator**."),
        flow("Main agent and subagents", [["start", "Main agent reads the roadmap"], ["process", "Phase 1 → new subagent (fresh context)"], ["process", "Subagent builds, tests, reports back"], ["process", "Phase 2 → another new subagent"], ["decision", "All phases done?"], ["end", "Main agent reviews the whole app"]]),
        h("The honest trade-off"),
        list(
          "The **main agent's** context stays small and tidy.",
          "But **total** tokens, turns and tool calls often go *up*, because each subagent has to read files and get up to speed.",
          "So subagents alone may cost more. The payoff comes next: once work is split into small, clear tasks, you can give those tasks to **cheaper, smaller models**.",
        ),
        h("Measure, don't guess"),
        list(
          "**Turns**: plan → call a tool → use the result, counted once per cycle.",
          "**Tool calls**: how often the agent reads files, runs commands or tests.",
          "**Context processed**: total tokens sent to the models.",
          "**Cost** and **wall-clock time** (time is noisy, so treat it as a rough guide).",
        ),
        tip("One run is one sample. Results vary between runs, so compare trends, not single numbers."),
      ],
      tasks: [
        choice("A long AI coding session starts forgetting early instructions and making more mistakes, though the task hasn't changed. This is best described as:", ["The provider's rate limit", "The model being retrained mid-chat", "Context rot: a growing, messy context lowers quality", "The model's training cutoff"], 2, "Fresh, focused context (new chats, subagents) is the remedy."),
        choice("Why are focused subagents especially important for small local models?", ["Subagents remove the need for tests", "Small models struggle with long, messy inputs and have smaller context windows", "Subagents remember every past chat", "Subagents fix bugs automatically"], 1, "Small models do well with small, clear tasks."),
        choice("You add subagents and the total cost goes up a little. What's the most likely reason?", ["Subagents are always more expensive models", "Each subagent re-reads files to get context, so total tokens rise even though the main agent gets leaner", "The app got bigger", "Subagents run twice"], 1, "Splitting work has a coordination cost. The saving comes from giving the subtasks to cheaper models."),
        codeTask({
          q: "Write `percent_change(old, new)` that returns the percentage change rounded to the nearest whole number. Example: `percent_change(200, 250)` returns `25`; `percent_change(200, 150)` returns `-25`.",
          starter: py`
def percent_change(old, new):
    pass
`,
          hint: "round((new - old) / old * 100)",
          solution: py`
def percent_change(old, new):
    return round((new - old) / old * 100)
`,
          tests: [
            test("Increase", py`assert percent_change(200, 250) == 25`),
            test("Decrease", py`assert percent_change(200, 150) == -25`),
            test("Rounds", py`assert percent_change(3, 4) == 33`),
          ],
        }),
      ],
    },
    {
      id: "py-acw-routing",
      title: "Big Brain, Little Brain: Routing Models",
      summary: "Let a strong model plan and review while a cheaper model implements small, well-specified tasks from a clear handoff packet.",
      roles: ["Developer", "AI application developer"],
      minutes: 18,
      blocks: [
        h("Not every task needs the biggest model"),
        p("Much coding work is routine: create a file, add a route, write a test. A smaller model can do that well **if the task is small and clear**. So split the roles:"),
        list(
          "**Big brain** (strong model): reads the specs, plans each phase, writes the instructions for the implementer, and **reviews** the result.",
          "**Little brain** (cheaper, faster model): implements one small, well-defined task at a time.",
          "Optionally an even stronger model for the hardest moments: setting the architecture at the start and periodic full reviews.",
        ),
        h("The handoff packet"),
        p("The key to success is what the big brain hands the little brain: a **handoff packet**. A good one is short and specific:"),
        code(py`
TASK: Phase 2, read feedback.
FILES: edit app/main.py and app/templates/feedback.html only.
DO: add GET /feedback that renders 3 sample entries (name, message, date).
DON'T: change the home page; add a database; touch other files.
TEST: tests/test_feedback.py must check that all 3 names appear.
RUN: .venv/bin/pytest -q tests/test_feedback.py, then report the result. Don't loop on failures.
`, { lang: "text", run: false }),
        h("Review and repair"),
        p("Cheaper models make more mistakes. Ask the big brain to **review** each result, and send a focused **repair** packet when something's wrong. If the plan is vague, you can lose more time and money on fixes than the cheap model saved. A bad plan leads to a bad result."),
        h("How to set the model per role"),
        list(
          "In some agents you can say it in the prompt: \"Use a subagent running the smaller model to implement each phase.\"",
          "In others you define a **custom subagent** in a small Markdown file whose header (front matter) sets its model, a step limit, its permissions and which tools it may use.",
        ),
        code(py`
---
description: Implements one small, well-specified task
model: provider/small-fast-model
steps: 12              # stop runaway loops
tools: { write: true, edit: false, bash: true }
---
Only do the task you are given. Read each file before you change it.
Write whole files instead of partial edits. Run the given test command once
and report the result; don't try to fix failures yourself.
`, { lang: "text", run: false }),
        tip("Prompts and agent files are persuasion, not guarantees. Models sometimes ignore an instruction. Check the handoff packets and the results."),
      ],
      tasks: [
        rank("Rank these handoff packets for a small implementer, best to worst.", {
          A: "Build the feedback feature.",
          B: "Phase 3: in app/main.py add POST /feedback (name, message) that appends to the list and redirects to /feedback. Only edit app/main.py and the template. Test: tests/test_add.py posts an entry and checks it appears. Run pytest once and report.",
          C: "Add a form so people can post feedback and make sure it works with tests.",
        }, ["B", "C", "A"], "B names the files, the exact change, the limits and the test command. A small model needs that level of detail."),
        choice("What should the big brain do after the little brain finishes a task?", ["Nothing, the task is done", "Review the result and send a focused repair task if something's wrong", "Delete the subagent's files", "Rewrite everything itself"], 1, "Plan → implement → review → repair is the loop."),
        codeTask({
          q: "Write `token_cost(input_tokens, output_tokens, in_price, out_price)` that returns the cost in dollars, where prices are **per million tokens**, rounded to 4 decimal places.\nExample: 500,000 input at $3/M plus 100,000 output at $15/M = 1.5 + 1.5 = 3.0.",
          starter: py`
def token_cost(input_tokens, output_tokens, in_price, out_price):
    pass
`,
          hint: "round(input_tokens / 1_000_000 * in_price + output_tokens / 1_000_000 * out_price, 4)",
          solution: py`
def token_cost(input_tokens, output_tokens, in_price, out_price):
    return round(input_tokens / 1_000_000 * in_price + output_tokens / 1_000_000 * out_price, 4)
`,
          tests: [
            test("Example", py`assert token_cost(500_000, 100_000, 3, 15) == 3.0, token_cost(500_000, 100_000, 3, 15)`),
            test("Cheap model", py`assert token_cost(200_000, 20_000, 0.25, 1.25) == 0.075`),
          ],
        }),
        codeTask({
          q: "Write `pick_model(task)` that routes work: return `\"big\"` if the task's `kind` is `\"plan\"`, `\"review\"` or `\"architecture\"`; return `\"small\"` if the kind is `\"implement\"` and the task lists **3 or fewer** files; otherwise return `\"big\"`.\nA task is a dictionary like `{\"kind\": \"implement\", \"files\": [\"app/main.py\"]}`.",
          starter: py`
def pick_model(task):
    pass
`,
          hint: "if task[\"kind\"] == \"implement\" and len(task.get(\"files\", [])) <= 3: return \"small\" — otherwise return \"big\"",
          solution: py`
def pick_model(task):
    if task["kind"] in ("plan", "review", "architecture"):
        return "big"
    if task["kind"] == "implement" and len(task.get("files", [])) <= 3:
        return "small"
    return "big"
`,
          tests: [
            test("Plan", py`assert pick_model({"kind": "plan"}) == "big"`),
            test("Small implement", py`assert pick_model({"kind": "implement", "files": ["a.py", "b.html"]}) == "small"`),
            test("Big implement", py`assert pick_model({"kind": "implement", "files": ["a", "b", "c", "d"]}) == "big"`),
          ],
        }),
      ],
    },
    {
      id: "py-acw-open-agents",
      title: "Open Coding Agents and Model Routers",
      summary: "Move beyond one vendor: an open coding agent plus a model router gives you a catalogue of models behind one API key.",
      roles: ["Developer"],
      minutes: 12,
      blocks: [
        h("Choosing the agent itself"),
        p("A vendor's own agent usually works best with that vendor's models. **Open coding agents** (OpenCode is a popular open-source example) can connect to many providers. They often come as a command-line tool, a desktop app and editor (IDE) integrations."),
        h("Model routers"),
        p("Setting up every model provider separately means many accounts, keys and bills. A **router** such as OpenRouter gives you **one account and one API key** for a large catalogue of models hosted by different providers. You pay per token from prepaid credit."),
        list(
          "Create an account and add a small amount of credit (a few dollars is plenty for practice).",
          "Create an **API key** and copy it straight away: it's usually shown only once.",
          "Ask your agent to add the router as a provider in its config, then pick a model from the list.",
          "Trim the model list in the config to the few models you actually use, and set a default reasoning level.",
        ),
        warn("An API key is like a password that spends money. Never paste it into a chat, commit it to Git, or share it. Keep it in an environment variable or your tool's secret store."),
        h("Same specs, new setup"),
        p("Because the **what** lives in your specs, you can change the **how** (agent, provider, model) and still get a similar app. Check it the same way: read key files, run the tests yourself, and use the app."),
        h("Most model APIs speak the same language"),
        p("Routers and local servers usually offer an **OpenAI-compatible API**: the same request shape, just a different base URL and model name. That's why one agent can talk to cloud and local models alike."),
        code(py`
def chat_request(model, prompt, temperature=0.2):
    # The JSON body most OpenAI-compatible endpoints accept at /v1/chat/completions
    return {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": temperature,
    }

print(chat_request("some-provider/some-model", "Say hello"))
`),
      ],
      tasks: [
        choice("What's the main benefit of a model router?", ["Models run on your laptop", "One account and API key give you access to many models from different providers", "It makes every model free", "It writes your specs"], 1, "Routers simplify keys and billing across many models."),
        choice("You've just created an API key. What should you do?", ["Paste it into the team chat so others can use it", "Commit it to the repo so you don't lose it", "Copy it once into a secure place (environment variable or secret store) and never share it", "Email it to yourself"], 2, "Keys are secrets that can spend your money."),
        codeTask({
          q: "Write `chat_request(model, prompt, system=None)` that returns an OpenAI-compatible request body: `{\"model\": model, \"messages\": [...]}`. If `system` is given, the first message is `{\"role\": \"system\", \"content\": system}`; the user message `{\"role\": \"user\", \"content\": prompt}` always comes last.",
          starter: py`
def chat_request(model, prompt, system=None):
    pass
`,
          hint: "messages = []; if system: messages.append({...system...}); messages.append({...user...}); return {\"model\": model, \"messages\": messages}",
          solution: py`
def chat_request(model, prompt, system=None):
    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})
    return {"model": model, "messages": messages}
`,
          tests: [
            test("User only", py`assert chat_request("m", "hi") == {"model": "m", "messages": [{"role": "user", "content": "hi"}]}`),
            test("With system", py`assert chat_request("m", "hi", "be brief")["messages"] == [{"role": "system", "content": "be brief"}, {"role": "user", "content": "hi"}]`),
          ],
        }),
      ],
    },
    {
      id: "py-acw-local",
      title: "Running Models on Your Own Machine",
      summary: "Inference servers, memory budgets, parameters, quantization and context length, and how to connect a local model to your agent.",
      roles: ["Developer"],
      minutes: 18,
      blocks: [
        h("\"Local\" really means \"yours\""),
        p("A local model runs on hardware **you** control: your desktop, a machine in the corner of the office, a company server or a private cloud. You need an **inference server**: software that loads the model and answers requests. Beginner-friendly options include **LM Studio** (a desktop app with chat, a model browser and a server) and **Ollama**."),
        h("Will it fit? Parameters and quantization"),
        list(
          "**Parameters**: the size of the model, e.g. 9B or 27B (billions). More parameters usually means smarter and more memory-hungry.",
          "**Quantization**: storing each parameter with fewer bits to save memory. 8-bit keeps more quality; 4-bit is about half the size with some accuracy loss.",
          "A rough rule for the model weights: **GB ≈ billions of parameters × bits ÷ 8**, plus extra for the context and your other apps.",
          "**File formats**: GGUF works on most computers; MLX is optimised for Apple Silicon Macs.",
        ),
        code(py`
def weights_gb(params_billion, bits):
    return params_billion * bits / 8

for size, bits in [(9, 8), (12, 8), (27, 4), (27, 8)]:
    print(f"{size}B at {bits}-bit ≈ {weights_gb(size, bits):.1f} GB")
`),
        h("Context length: keep it modest"),
        p("Local servers let you set the **context length**. A huge context eats memory and slows everything down. Since your subagents work on small, focused tasks, a moderate context (tens of thousands of tokens) is usually enough. Lower it if you run out of memory."),
        h("Connect it to your agent"),
        list(
          "Load the model in the inference server and **start the server**.",
          "Note the local URL (often something like `http://localhost:1234/v1`) and the **model ID**.",
          "Ask your coding agent to add the local server as a provider with that URL and model.",
          "Test with a tiny prompt. The first request is slow while the model loads; the next ones are faster.",
          "Check the server's log: you should see your requests arriving. That proves it's really local.",
        ),
        tip("Agent work is much heavier than chatting: many requests, long contexts, tool calls. A model that feels quick in chat can feel slow as an agent."),
      ],
      tasks: [
        choice("Which change most reduces the memory a local model needs, with some loss of accuracy?", ["A bigger context length", "4-bit quantization instead of 8-bit", "More parameters", "A faster internet connection"], 1, "Fewer bits per parameter means a smaller model in memory."),
        label("GGUF or MLX?", ["GGUF", "MLX"], [
          ["A Windows PC with an NVIDIA graphics card", "GGUF"],
          ["A MacBook with an Apple M-series chip (best performance)", "MLX"],
          ["A Linux server", "GGUF"],
        ], "MLX is tuned for Apple Silicon; GGUF is the common format elsewhere."),
        codeTask({
          q: "Write `fits(params_billion, bits, ram_gb, reserve_gb=4)` that returns `True` if the model weights (`params_billion * bits / 8` GB) plus `reserve_gb` for context and other apps fit within `ram_gb`.",
          starter: py`
def fits(params_billion, bits, ram_gb, reserve_gb=4):
    pass
`,
          hint: "return params_billion * bits / 8 + reserve_gb <= ram_gb",
          solution: py`
def fits(params_billion, bits, ram_gb, reserve_gb=4):
    return params_billion * bits / 8 + reserve_gb <= ram_gb
`,
          tests: [
            test("12B 8-bit in 16 GB", py`assert fits(12, 8, 16) is True`),
            test("27B 8-bit in 16 GB", py`assert fits(27, 8, 16) is False`),
            test("27B 4-bit in 32 GB", py`assert fits(27, 4, 32) is True`),
          ],
        }),
      ],
    },
    {
      id: "py-acw-hybrid",
      title: "Hybrid and Fully Local Workflows",
      summary: "Give a small local model the implementer role, add guardrails, work phase by phase with a human in the loop, then try a local big brain too.",
      roles: ["Developer"],
      minutes: 18,
      blocks: [
        h("Hybrid: cloud big brain, local little brain"),
        p("A practical first step: keep the planner and reviewer in the cloud and point the implementer subagent at your local model. Implementation, the bulk of the tokens, now costs nothing per token, and the code mostly stays on your machine."),
        h("Guardrails that help small models"),
        list(
          "**Smaller phases**: split any phase that does more than one thing (e.g. move \"add a form\" into its own phase).",
          "**A step limit** in the subagent definition, so it can't loop forever.",
          "**Tight permissions**: only the files and tools it needs.",
          "**Write whole files** instead of partial edits; small models often break edits.",
          "**Read the file first**, and don't touch content you weren't asked to change.",
          "**Don't list huge folders** (like the virtual environment); it floods the context.",
          "**Run the given test command once and report.** Don't let it loop on failures; the big brain decides the fix.",
        ),
        h("Phase by phase, with a human in the loop"),
        p("Instead of one big \"build everything\" prompt, run **one phase per prompt**. After each phase: read the handoff packet, read the review, run the tests yourself, and fix or re-run before moving on."),
        h("Fully local"),
        p("Next, try a larger local model (on a machine with more memory) as the big brain too. It must plan, write handoff packets and review, so it needs more capability than the implementer. Results vary from run to run: sometimes excellent, sometimes a test fails and needs a repair round. That's normal; small steps and tests keep you safe."),
        h("Choosing your setup"),
        list(
          "**Cloud, off the shelf**: least effort, high quality, less control, pay per token.",
          "**Cloud with routing**: a cheaper model for routine work, a strong model for planning and review.",
          "**Hybrid**: local implementer, cloud brain. Lower cost and more privacy, with more setup.",
          "**Fully local**: maximum privacy and no token bills, but needs strong hardware, careful specs and more of your time.",
        ),
        tip("Watch the coding agents (harnesses) as much as the models: harnesses designed to guide small models will make local coding much more practical."),
      ],
      tasks: [
        label("Helpful guardrail for a small implementer model?", ["Helpful", "Unhelpful"], [
          ["A limit of about 12 steps per task", "Helpful"],
          ["Permission to edit any file in the project", "Unhelpful"],
          ["Write whole files rather than small partial edits", "Helpful"],
          ["Keep re-running the tests until they pass, fixing things as you go", "Unhelpful"],
          ["List every file in the virtual environment first", "Unhelpful"],
          ["Run the given test command once and report the result", "Helpful"],
        ], "Small models need narrow scope, clear limits, and a big brain (or you) to decide fixes."),
        choice("In a hybrid setup, which role usually moves to the local model first?", ["The planner and reviewer", "The implementer subagent doing small, well-specified tasks", "The person approving the work", "The router"], 1, "Implementation is routine and token-heavy, a good fit for a small local model."),
        rank("Rank these setups from MOST to LEAST privacy for your code.", { A: "Fully local: both models on your machine", B: "Hybrid: local implementer, cloud planner", C: "Cloud only: everything through a vendor API" }, ["A", "B", "C"], "The more of the work that runs on your hardware, the less code leaves it."),
        codeTask({
          q: "Write `handoff(phase, files, task, test_cmd)` that returns a handoff packet string with exactly these four lines:\n`PHASE: <phase>`\n`FILES: <files joined with \", \">`\n`TASK: <task>`\n`TEST: run <test_cmd> once and report the result`",
          starter: py`
def handoff(phase, files, task, test_cmd):
    pass
`,
          hint: "Build four f-strings and join them with \"\\n\".",
          solution: py`
def handoff(phase, files, task, test_cmd):
    return "\n".join([
        f"PHASE: {phase}",
        f"FILES: {', '.join(files)}",
        f"TASK: {task}",
        f"TEST: run {test_cmd} once and report the result",
    ])
`,
          tests: [test("Packet", py`
out = handoff("Phase 3", ["app/main.py", "templates/feedback.html"], "Add POST /feedback", "pytest -q")
assert out == "PHASE: Phase 3\nFILES: app/main.py, templates/feedback.html\nTASK: Add POST /feedback\nTEST: run pytest -q once and report the result", repr(out)
`)],
        }),
      ],
    },
  ],
};
