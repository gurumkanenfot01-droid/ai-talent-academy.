// Text Labelling tasks. Every task explains why the right label fits AND why the
// tempting wrong labels don't ("not"). Some sets include a neutral "Unclear" label.

const SENT = { g: "Label the OVERALL feeling of the review. Mixed = clearly both good and bad with no overall lean.", labels: ["Positive", "Negative", "Neutral", "Mixed"] };
const INTENT = { g: "What does the customer WANT to happen next?", labels: ["Track order", "Cancel order", "Refund / return", "Product question", "Complaint only"] };
const SPAM = { g: "SPAM = unwanted ads, scams or junk links. NOT SPAM = normal messages, even if they mention products.", labels: ["Spam", "Not spam", "Unclear"] };
const TOX = { g: "TOXIC = insults, harassment, threats or hate aimed at a person or group. Strong but respectful disagreement is NOT toxic.", labels: ["Toxic", "Not toxic", "Unclear"] };
const PII = { g: "Does the text contain PII (personal information that identifies a real private person: phone, home address, ID numbers, personal email, bank details)?", labels: ["Contains PII", "No PII"] };
const FACT = { g: "Is the AI's statement SUPPORTED by the source text, CONTRADICTED by it, or NOT MENTIONED in it?", labels: ["Supported", "Contradicted", "Not mentioned"] };

const L = (tier, set, text, answer, why, not = {}, lesson = "") => ({ tier, guideline: set.g, labels: set.labels, text, answer, why, not, lesson });

const TASKS = [
  // ---------------- EASY ----------------
  L("easy", SENT, "The battery lasts all day and charging is super fast. Love it!", "Positive", "Clear praise (\"lasts all day\", \"love it\") with no complaints.", { Mixed: "There is nothing negative here." }),
  L("easy", SENT, "Arrived broken and support never replied to my emails.", "Negative", "Two clear problems: broken product and no support.", { Neutral: "It isn't just a fact; it expresses dissatisfaction." }),
  L("easy", SENT, "The phone comes in black and silver.", "Neutral", "A plain fact with no feeling either way.", { Positive: "Mentioning colours isn't praise." }),
  L("easy", SENT, "Terrible taste. I threw it away after one bite.", "Negative", "Strong negative words and action (threw it away).", {}),
  L("easy", SENT, "Fast delivery and the shoes fit perfectly. Will buy again!", "Positive", "Happy with delivery, fit, and plans to rebuy.", {}),
  L("easy", INTENT, "Where is my package? It was meant to arrive on Tuesday.", "Track order", "They want to know where the order is.", { "Complaint only": "There's a mild complaint, but the request is to locate the package." }),
  L("easy", INTENT, "Does this blender work with 220V power?", "Product question", "A question about the product before or after buying.", {}),
  L("easy", INTENT, "I changed my mind, please stop my order before it ships.", "Cancel order", "\"Stop my order before it ships\" = cancel.", { "Refund / return": "The item hasn't shipped, so it's a cancellation, not a return." }),
  L("easy", INTENT, "The shoes didn't fit and I sent them back. When do I get my money?", "Refund / return", "They returned the item and want their money.", { "Track order": "They aren't asking where an order is." }),
  L("easy", SPAM, "Buy cheap followers now!!! Click www.cheap-likes-deal.biz", "Spam", "Unwanted ad with a suspicious link.", {}),
  L("easy", SPAM, "Hi Mum, I'll be home by 7. Can you save me some rice?", "Not spam", "A normal personal message.", {}),
  L("easy", SPAM, "CONGRATULATIONS! You've WON ₦5,000,000. Send your bank PIN to claim.", "Spam", "Classic scam: fake prize, asks for your PIN.", {}),
  L("easy", TOX, "You're an idiot and everyone hates you.", "Toxic", "A direct insult aimed at a person.", { "Not toxic": "Calling someone an idiot is an insult, not an opinion about an idea." }),
  L("easy", TOX, "Great tutorial, thanks for explaining it so clearly.", "Not toxic", "Friendly and positive.", {}),
  L("easy", TOX, "I disagree with this plan; it costs too much and won't help farmers.", "Not toxic", "Strong disagreement about an idea, said respectfully.", { Toxic: "No person is insulted or threatened." }),
  L("easy", PII, "Call me on 0803 123 4567 after 6pm.", "Contains PII", "A personal phone number.", {}),
  L("easy", PII, "The meeting is at 3pm in the main hall.", "No PII", "No personal details about anyone.", {}),
  L("easy", PII, "My home address is 12 Allen Avenue, Ikeja, Lagos.", "Contains PII", "A private home address.", {}),
  L("easy", FACT, "Source: \"The shop opens at 9am and closes at 6pm.\" AI says: \"The shop closes at 6pm.\"", "Supported", "The source says exactly that.", {}),
  L("easy", FACT, "Source: \"The shop opens at 9am and closes at 6pm.\" AI says: \"The shop opens at 8am.\"", "Contradicted", "The source says 9am, not 8am.", { "Not mentioned": "Opening time IS mentioned; the AI got it wrong." }),

  // ---------------- MEDIUM ----------------
  L("medium", SENT, "Good screen, but honestly not worth the price. I'm returning it.", "Negative", "One positive point, but the overall verdict and action (returning it) are negative.", { Mixed: "The review clearly leans negative overall, so it isn't evenly mixed." }, "Label the overall meaning, not single words."),
  L("medium", SENT, "Oh fantastic, my flight is delayed AGAIN.", "Negative", "Sarcasm: \"fantastic\" means the opposite here.", { Positive: "Literal words are positive, but the meaning is frustration." }, "Watch for sarcasm."),
  L("medium", SENT, "Not bad at all. Actually better than I expected.", "Positive", "\"Not bad\" plus \"better than expected\" is praise.", { Negative: "\"Not bad\" is a negation and means good." }, "Negations flip meaning."),
  L("medium", SENT, "The food was delicious, but the service was painfully slow.", "Mixed", "Clearly good (food) and clearly bad (service), with no overall verdict.", { Negative: "There's a strong positive too, and no overall lean." }),
  L("medium", SENT, "It works. Does what it says.", "Neutral", "A plain statement without real praise or complaint. Some guidelines would say mildly positive, but there's no emotion.", { Positive: "It confirms function without praising it." }),
  L("medium", INTENT, "This is the third time my order has been late. Unacceptable.", "Complaint only", "They express anger but ask for nothing specific.", { "Track order": "They don't ask where the order is." }),
  L("medium", INTENT, "My order says delivered but I never got it. I want my money back.", "Refund / return", "The final request is money back.", { "Track order": "They mention delivery status, but what they want is a refund." }, "Intent = what they want, not the topic."),
  L("medium", INTENT, "Before I buy, is the blue one in stock in size 42?", "Product question", "A question about availability before buying.", {}),
  L("medium", INTENT, "I ordered twice by mistake. Please cancel the second order.", "Cancel order", "They want one order cancelled.", { "Refund / return": "Nothing has been returned; they want to stop an order." }),
  L("medium", SPAM, "Our shop has new stock! Visit us at 14 Market Road this weekend.", "Unclear", "A promotion, but it could be from a shop the person signed up to. Without knowing if it was wanted, mark Unclear (or follow the project rule for promotions).", { Spam: "Not a scam or junk link; it may be a wanted newsletter.", "Not spam": "It is promotional, and we can't tell if the person asked for it." }, "Use Unclear honestly when the guideline can't decide."),
  L("medium", SPAM, "Your parcel couldn't be delivered. Pay ₦500 redelivery fee: bit.ly/x7Qz", "Spam", "A common delivery scam: unexpected fee plus short link.", { "Not spam": "Real couriers don't ask for fees through random short links." }),
  L("medium", SPAM, "Reminder: your dentist appointment is tomorrow at 10:00. Reply C to cancel.", "Not spam", "A normal service reminder.", {}),
  L("medium", TOX, "That referee was blind today, worst decisions I've ever seen.", "Not toxic", "Harsh criticism of a performance, a common sports expression, not a personal attack or threat.", { Toxic: "\"Blind\" here is a figure of speech about decisions, not harassment." }, "Context matters: criticism of actions ≠ harassment."),
  L("medium", TOX, "People like you shouldn't be allowed to vote.", "Toxic", "Targets a person/group to deny their rights, which is demeaning.", { "Not toxic": "It attacks people, not an idea." }),
  L("medium", TOX, "This is the dumbest idea I've read all week.", "Not toxic", "Rude about an idea, but not an attack on a person. (Some stricter guidelines flag it as uncivil; follow your project's definition.)", { Toxic: "It insults the idea, not a person." }),
  L("medium", PII, "Email me at ada.okafor92@gmail.com for the notes.", "Contains PII", "A personal email address.", {}),
  L("medium", PII, "Contact our support team at help@company.com.", "No PII", "A company support address, not a private person's.", { "Contains PII": "Business contact addresses aren't personal information." }, "PII is about private individuals."),
  L("medium", PII, "My BVN is 22145678901, can you check why my account is blocked?", "Contains PII", "A Bank Verification Number is a sensitive personal ID.", {}),
  L("medium", FACT, "Source: \"Refunds are available within 30 days with a receipt.\" AI says: \"You can get a refund within 60 days.\"", "Contradicted", "The source says 30 days.", {}),
  L("medium", FACT, "Source: \"Refunds are available within 30 days with a receipt.\" AI says: \"Refunds are paid by bank transfer.\"", "Not mentioned", "The source says nothing about how refunds are paid.", { Supported: "It might be true, but the source doesn't say so.", Contradicted: "Nothing in the source disagrees with it." }, "Not mentioned ≠ false."),

  // ---------------- HARD ----------------
  L("hard", SENT, "I wanted to hate it, but I have to admit it's the best phone I've owned.", "Positive", "Starts negative, but the final verdict is strong praise.", { Mixed: "The negative part is about the reviewer's expectation, not the product." }),
  L("hard", SENT, "Five stars for the packaging. Shame the product inside didn't work.", "Negative", "Ironic five stars for packaging; the actual product failed.", { Positive: "The 'five stars' is ironic.", Mixed: "Packaging praise is trivial next to a broken product." }),
  L("hard", SENT, "It's exactly as described. Arrived on the date given.", "Neutral", "Meets expectations without emotion. Factual confirmation.", { Positive: "No praise or enthusiasm is expressed (some projects would allow 'slightly positive')." }),
  L("hard", SENT, "Great camera, awful battery, decent price. Not sure if I'd recommend it.", "Mixed", "Clear positives and negatives and an undecided verdict.", { Neutral: "There are strong feelings, just in both directions." }),
  L("hard", INTENT, "Hi, my order #5521 arrived but one item is missing. Can you send it or refund that item?", "Refund / return", "The resolution requested is to replace or refund the missing item; projects usually file missing items under refund/return.", { "Track order": "The order arrived; they're not asking where it is.", "Complaint only": "They ask for a specific remedy." }),
  L("hard", INTENT, "lol never mind, found it in my mailbox 😅", "Complaint only", "Tricky: no request at all. Of these labels, 'Complaint only' (no action needed) fits best; many projects also have 'No action / resolved'.", { "Track order": "They already found the order." }, "When no label fits perfectly, choose the closest by the guideline's rules and flag if allowed."),
  L("hard", SPAM, "Hey it's Tunde from class, here's the study group link: chat.whatsapp.com/invite/abc123", "Not spam", "A personal message from a known person with a relevant link.", { Spam: "Links aren't automatically spam; context shows it's expected." }),
  L("hard", SPAM, "Dear user, your account will be suspended. Verify your password here immediately: secure-bank-verify.co", "Spam", "Phishing: urgency, request for password, fake look-alike domain.", { Unclear: "Asking for a password through a strange domain is a clear scam sign." }),
  L("hard", SPAM, "Limited offer from your bank app: 0% fees this month. Details in the app.", "Unclear", "Could be a genuine bank promotion (directs to the app, no link, no password) or a well-crafted fake. Without the sender, follow the project rule or mark Unclear.", { Spam: "No link or credential request, so not clearly a scam.", "Not spam": "It's promotional and the sender isn't verified." }),
  L("hard", TOX, "I'm going to find where you live.", "Toxic", "An implied threat of harm.", { Unclear: "Even without explicit violence, it's a threat." }, "Threats can be indirect."),
  L("hard", TOX, "Kill it! Your presentation slayed today 🔥", "Not toxic", "Slang praise: \"kill it\" and \"slayed\" mean did great.", { Toxic: "Violent-sounding slang used positively." }, "Read slang in context."),
  L("hard", TOX, "Some groups are just naturally less intelligent.", "Toxic", "A hateful generalisation that demeans groups of people, even though it's said calmly.", { "Not toxic": "Calm wording doesn't make a hateful claim acceptable." }),
  L("hard", TOX, "Your argument ignores the evidence and frankly makes no sense.", "Not toxic", "Blunt criticism of an argument, not the person.", {}),
  L("hard", PII, "Patient: Amara, 34, admitted with malaria, Ward 3, Lagos General.", "Contains PII", "Name, age, health condition and location together identify a person. Health data is especially sensitive.", { "No PII": "A first name plus age, condition and hospital can identify someone." }, "Combinations of details can identify a person."),
  L("hard", PII, "The President of Nigeria spoke at the summit in Abuja yesterday.", "No PII", "A public figure acting in a public role isn't private personal information.", {}),
  L("hard", PII, "Send the money to account 0123456789, GTBank, Okafor Chinedu.", "Contains PII", "Bank account number with a full name.", {}),
  L("hard", FACT, "Source: \"The museum is free for children under 12. Adults pay ₦2,000.\" AI says: \"A 10-year-old can enter for free.\"", "Supported", "10 is under 12, so the source supports it (requires a small inference).", { "Not mentioned": "Ten-year-olds are covered by 'children under 12'." }),
  L("hard", FACT, "Source: \"The museum is free for children under 12. Adults pay ₦2,000.\" AI says: \"A family of two adults and one 8-year-old pays ₦6,000.\"", "Contradicted", "Two adults × ₦2,000 = ₦4,000, and the child is free, so ₦4,000, not ₦6,000.", { Supported: "The maths doesn't match the source." }),
  L("hard", FACT, "Source: \"The museum is free for children under 12. Adults pay ₦2,000.\" AI says: \"The museum is open on Sundays.\"", "Not mentioned", "Opening days aren't in the source.", { Contradicted: "Nothing in the source says it's closed on Sundays." }),
  L("hard", FACT, "Source: \"Sales rose 10% in 2023 after falling 5% in 2022.\" AI says: \"Sales grew every year from 2022 to 2023.\"", "Contradicted", "Sales FELL in 2022, so they didn't grow every year.", { Supported: "Only the 2023 part is supported." }, "One false part makes the whole statement contradicted."),
];

const counters = {};
export const LABELLING = TASKS.map((t) => {
  counters[t.tier] = (counters[t.tier] || 0) + 1;
  return { ...t, type: "text-labelling", id: `text-labelling-${t.tier}-${counters[t.tier]}`, n: counters[t.tier] };
});
