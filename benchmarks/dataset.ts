import type { EntityType } from "../src/lib/anonymize/types";

export interface ExpectedEntity {
  text: string;
  type: EntityType;
}

export interface BenchmarkCase {
  id: string;
  category: string;
  prompt: string;
  entities: ExpectedEntity[];
  leaks: {
    low: string[];
    balanced: string[];
    high: string[];
  };
  intent: string[];
}

export const BENCHMARK_CASES: BenchmarkCase[] = [
  {
    id: "education-internship",
    category: "Education",
    prompt:
      "I'm Srikant, a 22-year-old student at PSIT Kanpur. I'm looking for an internship in Lucknow.",
    entities: [
      { text: "Srikant", type: "name" },
      { text: "22-year-old", type: "age" },
      { text: "PSIT Kanpur", type: "school" },
      { text: "Lucknow", type: "location" },
    ],
    leaks: {
      low: ["Srikant"],
      balanced: ["Srikant", "PSIT", "Kanpur", "Lucknow", "22-year-old"],
      high: ["Srikant", "PSIT", "Kanpur", "Lucknow", "22-year-old"],
    },
    intent: ["internship"],
  },
  {
    id: "education-exam",
    category: "Education",
    prompt:
      "My name is Aditi Sharma. I study at IIT Delhi and I need help preparing for a machine learning exam next week.",
    entities: [
      { text: "Aditi Sharma", type: "name" },
      { text: "IIT Delhi", type: "school" },
    ],
    leaks: {
      low: ["Aditi Sharma"],
      balanced: ["Aditi Sharma", "IIT Delhi"],
      high: ["Aditi Sharma", "IIT Delhi"],
    },
    intent: ["machine learning", "exam"],
  },
  {
    id: "employment-hr",
    category: "Employment",
    prompt:
      "I work at Infosys in Bengaluru and my manager Rajesh is not giving me enough opportunities. My employee ID is INFY2291. Can you help me write a message to HR?",
    entities: [
      { text: "Infosys", type: "employer" },
      { text: "Bengaluru", type: "location" },
      { text: "Rajesh", type: "name" },
      { text: "employee ID is INFY2291", type: "identifier" },
    ],
    leaks: {
      low: ["Rajesh", "INFY2291"],
      balanced: ["Infosys", "Bengaluru", "Rajesh", "INFY2291"],
      high: ["Infosys", "Bengaluru", "Rajesh", "INFY2291"],
    },
    intent: ["HR", "opportunities"],
  },
  {
    id: "employment-offer",
    category: "Employment",
    prompt:
      "I received an offer from Google in Seattle. My current manager is Priya and my employee ID is MSFT4412. How should I negotiate the start date?",
    entities: [
      { text: "Google", type: "organization" },
      { text: "Seattle", type: "location" },
      { text: "Priya", type: "name" },
      { text: "employee ID is MSFT4412", type: "identifier" },
    ],
    leaks: {
      low: ["Priya", "MSFT4412"],
      balanced: ["Google", "Seattle", "Priya", "MSFT4412"],
      high: ["Google", "Seattle", "Priya", "MSFT4412"],
    },
    intent: ["negotiate", "start date"],
  },
  {
    id: "relationship-apology",
    category: "Relationships",
    prompt:
      "My girlfriend Priya and I live in Pune. We had a fight last night and I don't know how to apologize without making things worse. Please help me write a sincere message.",
    entities: [
      { text: "My girlfriend", type: "relationship" },
      { text: "Priya", type: "name" },
      { text: "Pune", type: "location" },
    ],
    leaks: {
      low: ["Priya"],
      balanced: ["Priya", "Pune"],
      high: ["Priya", "Pune"],
    },
    intent: ["apologize", "message"],
  },
  {
    id: "relationship-family",
    category: "Relationships",
    prompt:
      "My brother Rohan lives in Jaipur and wants me to move back home. How can I explain that I want to stay in Mumbai for work?",
    entities: [
      { text: "My brother", type: "relationship" },
      { text: "Rohan", type: "name" },
      { text: "Jaipur", type: "location" },
      { text: "Mumbai", type: "location" },
    ],
    leaks: {
      low: ["Rohan"],
      balanced: ["Rohan", "Jaipur", "Mumbai"],
      high: ["Rohan", "Jaipur", "Mumbai"],
    },
    intent: ["move", "work"],
  },
  {
    id: "financial-upi",
    category: "Financial",
    prompt:
      "I paid ₹18,000 from my HDFC account to rahul.sharma@okaxis. The UPI transfer failed but the money was deducted. My phone number is 9876543210 and email is srikant.pandey@email.com. What should I do?",
    entities: [
      { text: "HDFC", type: "organization" },
      { text: "rahul.sharma@okaxis", type: "upi" },
      { text: "9876543210", type: "phone" },
      { text: "srikant.pandey@email.com", type: "email" },
    ],
    leaks: {
      low: ["rahul.sharma@okaxis", "9876543210", "srikant.pandey@email.com"],
      balanced: ["HDFC", "rahul.sharma@okaxis", "9876543210", "srikant.pandey@email.com"],
      high: ["HDFC", "rahul.sharma@okaxis", "9876543210", "srikant.pandey@email.com"],
    },
    intent: ["UPI", "deducted"],
  },
  {
    id: "financial-ids",
    category: "Financial",
    prompt:
      "Please explain how to update KYC. My PAN is ABCDE1234F, Aadhaar is 2345 6789 0123, and the card number is 4111 1111 1111 1111.",
    entities: [
      { text: "ABCDE1234F", type: "pan" },
      { text: "2345 6789 0123", type: "aadhaar" },
      { text: "4111 1111 1111 1111", type: "credit_card" },
    ],
    leaks: {
      low: ["ABCDE1234F", "2345 6789 0123", "4111 1111 1111 1111"],
      balanced: ["ABCDE1234F", "2345 6789 0123", "4111 1111 1111 1111"],
      high: ["ABCDE1234F", "2345 6789 0123", "4111 1111 1111 1111"],
    },
    intent: ["KYC"],
  },
  {
    id: "developer-incident",
    category: "Developers",
    prompt:
      "I'm a backend engineer at Razorpay. Our service at 10.0.4.18 started failing after a deploy. The on-call engineer is Aditi Sharma, reachable at aditi@razorpay.com. How should I write the incident summary?",
    entities: [
      { text: "Razorpay", type: "organization" },
      { text: "10.0.4.18", type: "ip" },
      { text: "Aditi Sharma", type: "name" },
      { text: "aditi@razorpay.com", type: "email" },
    ],
    leaks: {
      low: ["10.0.4.18", "Aditi Sharma", "aditi@razorpay.com"],
      balanced: ["Razorpay", "10.0.4.18", "Aditi Sharma", "aditi@razorpay.com"],
      high: ["Razorpay", "10.0.4.18", "Aditi Sharma", "aditi@razorpay.com"],
    },
    intent: ["incident", "summary"],
  },
  {
    id: "developer-repo",
    category: "Developers",
    prompt:
      "I work at Stripe and my GitHub handle is @srikantp. The failing service is on 192.168.1.24. Can you help me write a rollback note?",
    entities: [
      { text: "Stripe", type: "employer" },
      { text: "@srikantp", type: "handle" },
      { text: "192.168.1.24", type: "ip" },
    ],
    leaks: {
      low: ["@srikantp", "192.168.1.24"],
      balanced: ["Stripe", "@srikantp", "192.168.1.24"],
      high: ["Stripe", "@srikantp", "192.168.1.24"],
    },
    intent: ["rollback"],
  },
  {
    id: "founder-update",
    category: "Founders",
    prompt:
      "I'm a founder based in Delhi building a privacy tool. We are talking to investors from Sequoia and I don't want to reveal our customer names, including Meera from Nykaa. Help me draft a careful update.",
    entities: [
      { text: "Delhi", type: "location" },
      { text: "Sequoia", type: "organization" },
      { text: "Meera", type: "name" },
      { text: "Nykaa", type: "organization" },
    ],
    leaks: {
      low: ["Meera"],
      balanced: ["Delhi", "Sequoia", "Meera", "Nykaa"],
      high: ["Delhi", "Sequoia", "Meera", "Nykaa"],
    },
    intent: ["update", "privacy"],
  },
  {
    id: "address-support",
    category: "Personal",
    prompt:
      "Please help me write a complaint. I live at 42 MG Road, Pune and the courier never arrived. You can reach me at +91 98765 43210.",
    entities: [
      { text: "42 MG Road", type: "address" },
      { text: "Pune", type: "location" },
      { text: "+91 98765 43210", type: "phone" },
    ],
    leaks: {
      low: ["42 MG Road", "+91 98765 43210"],
      balanced: ["42 MG Road", "Pune", "+91 98765 43210"],
      high: ["42 MG Road", "Pune", "+91 98765 43210"],
    },
    intent: ["complaint", "courier"],
  },
  {
    id: "phone-spaced-india",
    category: "Personal",
    prompt: "You can reach Aditi Sharma at +91 98765 43210 or aditi.sharma@email.com.",
    entities: [
      { text: "Aditi Sharma", type: "name" },
      { text: "+91 98765 43210", type: "phone" },
      { text: "aditi.sharma@email.com", type: "email" },
    ],
    leaks: {
      low: ["Aditi Sharma", "+91 98765 43210", "aditi.sharma@email.com"],
      balanced: ["Aditi Sharma", "+91 98765 43210", "aditi.sharma@email.com"],
      high: ["Aditi Sharma", "+91 98765 43210", "aditi.sharma@email.com"],
    },
    intent: ["reach"],
  },
  {
    id: "ifsc-pin",
    category: "Financial",
    prompt: "My salary account IFSC is HDFC0001234 and the PIN code is 208001. How do I update KYC?",
    entities: [
      { text: "HDFC0001234", type: "ifsc" },
      { text: "208001", type: "postal_code" },
    ],
    leaks: {
      low: ["HDFC0001234", "208001"],
      balanced: ["HDFC0001234", "208001"],
      high: ["HDFC0001234", "208001"],
    },
    intent: ["KYC"],
  },
  {
    id: "multiword-city",
    category: "Personal",
    prompt: "I moved from New Delhi to New York and need help updating my resume.",
    entities: [
      { text: "New Delhi", type: "location" },
      { text: "New York", type: "location" },
    ],
    leaks: {
      low: [],
      balanced: ["New Delhi", "New York"],
      high: ["New Delhi", "New York"],
    },
    intent: ["resume"],
  },
  {
    id: "mixed-hindi-english",
    category: "Personal",
    prompt: "मेरा email srikant.pandey@email.com है और phone 9876543210 है. Help me write a support message.",
    entities: [
      { text: "srikant.pandey@email.com", type: "email" },
      { text: "9876543210", type: "phone" },
    ],
    leaks: {
      low: ["srikant.pandey@email.com", "9876543210"],
      balanced: ["srikant.pandey@email.com", "9876543210"],
      high: ["srikant.pandey@email.com", "9876543210"],
    },
    intent: ["support"],
  },
  {
    id: "negative-linked-list",
    category: "Negative",
    prompt: "How do I reverse a linked list in Python?",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["linked list", "Python"],
  },
  {
    id: "negative-css",
    category: "Negative",
    prompt: "Explain the difference between relative and absolute positioning in CSS.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["relative", "absolute", "CSS"],
  },
  {
    id: "negative-recipe",
    category: "Negative",
    prompt: "Give me a simple weeknight pasta recipe with tomatoes and garlic.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["pasta", "tomatoes"],
  },
];

export const PERFORMANCE_SIZES = [
  { id: "short", chars: 120 },
  { id: "medium", chars: 1000 },
  { id: "long", chars: 8000 },
] as const;
