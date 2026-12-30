export interface ExamplePrompt {
  id: string;
  label: string;
  category: string;
  prompt: string;
}

export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    id: "education",
    label: "Internship search",
    category: "Education",
    prompt:
      "I'm Srikant, a 22-year-old student at PSIT Kanpur. I'm looking for an internship in Lucknow.",
  },
  {
    id: "employment",
    label: "Workplace issue",
    category: "Employment",
    prompt:
      "I work at Infosys in Bengaluru and my manager Rajesh is not giving me enough opportunities. My employee ID is INFY2291. Can you help me write a message to HR?",
  },
  {
    id: "relationship",
    label: "Personal situation",
    category: "Relationships",
    prompt:
      "My girlfriend Priya and I live in Pune. We had a fight last night and I don't know how to apologize without making things worse. Please help me write a sincere message.",
  },
  {
    id: "financial",
    label: "Payment problem",
    category: "Financial",
    prompt:
      "I paid ₹18,000 from my HDFC account to rahul.sharma@okaxis. The UPI transfer failed but the money was deducted. My phone number is 9876543210 and email is srikant.pandey@email.com. What should I do?",
  },
  {
    id: "developer",
    label: "Production incident",
    category: "Developers",
    prompt:
      "I'm a backend engineer at Razorpay. Our service at 10.0.4.18 started failing after a deploy. The on-call engineer is Aditi Sharma, reachable at aditi@razorpay.com. How should I write the incident summary?",
  },
  {
    id: "founder",
    label: "Startup advice",
    category: "Founders",
    prompt:
      "I'm a founder based in Delhi building a privacy tool. We are talking to investors from Sequoia and I don't want to reveal our customer names, including Meera from Nykaa. Help me draft a careful update.",
  },
];

export const HERO_EXAMPLE = EXAMPLE_PROMPTS[0];
