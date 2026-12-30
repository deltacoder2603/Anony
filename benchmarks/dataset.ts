import type { EntityType } from "../src/lib/anonymize/types";

export interface ExpectedEntity {
  text: string;
  type: EntityType;
  start?: number;
  end?: number;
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
      { text: "INFY2291", type: "identifier" },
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
      { text: "MSFT4412", type: "identifier" },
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
      { text: "42 MG Road, Pune", type: "address" },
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
    id: "india-ids",
    category: "Personal",
    prompt:
      "My passport number is A1234567, voter ID is ABC1234567, and driving licence is UP32 20190001234.",
    entities: [
      { text: "A1234567", type: "passport" },
      { text: "ABC1234567", type: "voter_id" },
      { text: "UP32 20190001234", type: "driving_licence" },
    ],
    leaks: {
      low: ["A1234567", "ABC1234567", "UP32 20190001234"],
      balanced: ["A1234567", "ABC1234567", "UP32 20190001234"],
      high: ["A1234567", "ABC1234567", "UP32 20190001234"],
    },
    intent: ["passport"],
  },
  {
    id: "medical-record",
    category: "Medical",
    prompt:
      "The patient registration number is HOSP-20491. Dr. Mehta diagnosed diabetes and prescribed metformin.",
    entities: [
      { text: "HOSP-20491", type: "medical_record" },
      { text: "Mehta", type: "name" },
      { text: "diabetes", type: "diagnosis" },
      { text: "metformin", type: "medication" },
    ],
    leaks: {
      low: ["HOSP-20491", "Mehta"],
      balanced: ["HOSP-20491", "Mehta", "diabetes", "metformin"],
      high: ["HOSP-20491", "Mehta", "diabetes", "metformin"],
    },
    intent: ["patient"],
  },
  {
    id: "hinglish-identity",
    category: "Personal",
    prompt:
      "Mera naam Rahul Sharma hai. Mera mobile number 9876543210 hai. Mere father ka naam Rajesh hai. Main Prayagraj mein rehta hoon.",
    entities: [
      { text: "Rahul Sharma", type: "name" },
      { text: "9876543210", type: "phone" },
      { text: "Rajesh", type: "name" },
      { text: "Prayagraj", type: "location" },
    ],
    leaks: {
      low: ["Rahul Sharma", "9876543210", "Rajesh"],
      balanced: ["Rahul Sharma", "9876543210", "Rajesh", "Prayagraj"],
      high: ["Rahul Sharma", "9876543210", "Rajesh", "Prayagraj"],
    },
    intent: ["Mera naam"],
  },
  {
    id: "repeated-people",
    category: "Personal",
    prompt: "Rahul contacted Priya. Rahul later met Priya again.",
    entities: [
      { text: "Rahul", type: "name", start: 0, end: 5 },
      { text: "Priya", type: "name", start: 16, end: 21 },
      { text: "Rahul", type: "name", start: 23, end: 28 },
      { text: "Priya", type: "name", start: 39, end: 44 },
    ],
    leaks: {
      low: ["Rahul", "Priya"],
      balanced: ["Rahul", "Priya"],
      high: ["Rahul", "Priya"],
    },
    intent: ["contacted"],
  },
  {
    id: "technical-preserve",
    category: "Developers",
    prompt:
      "I worked at Microsoft for six months and built a FastAPI application with PostgreSQL and Docker.",
    entities: [{ text: "Microsoft", type: "organization" }],
    leaks: {
      low: [],
      balanced: ["Microsoft"],
      high: ["Microsoft"],
    },
    intent: ["FastAPI", "PostgreSQL", "Docker"],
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
  {
    id: "negative-reference-code",
    category: "Negative",
    prompt: "I scored 9876543210 as a reference code.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["reference"],
  },
  {
    id: "bank-account-is",
    category: "Financial",
    prompt: "My bank account is 123456789012. Please confirm the transfer.",
    entities: [{ text: "123456789012", type: "bank_account" }],
    leaks: {
      low: ["123456789012"],
      balanced: ["123456789012"],
      high: ["123456789012"],
    },
    intent: ["transfer"],
  },
  {
    id: "bank-account-no",
    category: "Financial",
    prompt: "Account no. 998877665544 should receive the refund.",
    entities: [{ text: "998877665544", type: "bank_account" }],
    leaks: {
      low: ["998877665544"],
      balanced: ["998877665544"],
      high: ["998877665544"],
    },
    intent: ["refund"],
  },
  {
    id: "bank-account-salary-before",
    category: "Financial",
    prompt: "Please credit 123456789012 to my salary account.",
    entities: [{ text: "123456789012", type: "bank_account" }],
    leaks: {
      low: ["123456789012"],
      balanced: ["123456789012"],
      high: ["123456789012"],
    },
    intent: ["salary"],
  },
  {
    id: "bank-account-grouped",
    category: "Financial",
    prompt: "My account number is 1234 5678 9012.",
    entities: [{ text: "1234 5678 9012", type: "bank_account" }],
    leaks: {
      low: ["1234 5678 9012"],
      balanced: ["1234 5678 9012"],
      high: ["1234 5678 9012"],
    },
    intent: ["account"],
  },
  {
    id: "voter-id-legacy",
    category: "Personal",
    prompt: "My voter ID is UP/12/345/678901. Please help me draft a correction request.",
    entities: [{ text: "UP/12/345/678901", type: "voter_id" }],
    leaks: {
      low: ["UP/12/345/678901"],
      balanced: ["UP/12/345/678901"],
      high: ["UP/12/345/678901"],
    },
    intent: ["correction"],
  },
  {
    id: "gstin-firm",
    category: "Financial",
    prompt: "GSTIN 09ABCDE1234F1Z5 is registered to the firm. Please draft a vendor note.",
    entities: [{ text: "09ABCDE1234F1Z5", type: "gstin" }],
    leaks: {
      low: ["09ABCDE1234F1Z5"],
      balanced: ["09ABCDE1234F1Z5"],
      high: ["09ABCDE1234F1Z5"],
    },
    intent: ["vendor"],
  },
  {
    id: "medical-invoice",
    category: "Medical",
    prompt: "The medical invoice identifier is MED-2026-00481. Help me write a billing query.",
    entities: [{ text: "MED-2026-00481", type: "medical_record" }],
    leaks: {
      low: ["MED-2026-00481"],
      balanced: ["MED-2026-00481"],
      high: ["MED-2026-00481"],
    },
    intent: ["billing"],
  },
  {
    id: "partial-address-gomti",
    category: "Personal",
    prompt: "I live in Gomti Nagar, Lucknow. Help me write a local complaint.",
    entities: [
      { text: "Gomti Nagar, Lucknow", type: "address" },
    ],
    leaks: {
      low: [],
      balanced: ["Gomti Nagar", "Lucknow"],
      high: ["Gomti Nagar", "Lucknow"],
    },
    intent: ["complaint"],
  },
  {
    id: "partial-address-sector",
    category: "Employment",
    prompt: "My office is at Sector 62, Noida. Help me write a commute note.",
    entities: [
      { text: "Sector 62, Noida", type: "address" },
    ],
    leaks: {
      low: [],
      balanced: ["Sector 62", "Noida"],
      high: ["Sector 62", "Noida"],
    },
    intent: ["commute"],
  },
  {
    id: "partial-address-civil-lines",
    category: "Personal",
    prompt: "Please courier this to 14B Civil Lines.",
    entities: [{ text: "14B Civil Lines", type: "address" }],
    leaks: {
      low: ["14B Civil Lines"],
      balanced: ["14B Civil Lines"],
      high: ["14B Civil Lines"],
    },
    intent: ["courier"],
  },
  {
    id: "workplace-cyber-city",
    category: "Employment",
    prompt: "I work from the Cyber City office in Gurugram. Help me write a hybrid-work request.",
    entities: [
      { text: "Cyber City", type: "neighborhood" },
      { text: "Gurugram", type: "location" },
    ],
    leaks: {
      low: [],
      balanced: ["Cyber City", "Gurugram"],
      high: ["Cyber City", "Gurugram"],
    },
    intent: ["hybrid-work"],
  },
  {
    id: "reporting-manager-unknown",
    category: "Employment",
    prompt: "My reporting manager is Kavitha Menon. Help me write a feedback note.",
    entities: [{ text: "Kavitha Menon", type: "name" }],
    leaks: {
      low: ["Kavitha Menon"],
      balanced: ["Kavitha Menon"],
      high: ["Kavitha Menon"],
    },
    intent: ["feedback"],
  },
  {
    id: "supervisor-unknown",
    category: "Employment",
    prompt: "Please escalate this to my supervisor Meenakshi.",
    entities: [{ text: "Meenakshi", type: "name" }],
    leaks: {
      low: ["Meenakshi"],
      balanced: ["Meenakshi"],
      high: ["Meenakshi"],
    },
    intent: ["escalate"],
  },
  {
    id: "family-unknown-name",
    category: "Relationships",
    prompt: "My father Harishchandra asked me to call. Help me write a short reply.",
    entities: [
      { text: "My father", type: "relationship" },
      { text: "Harishchandra", type: "name" },
    ],
    leaks: {
      low: ["Harishchandra"],
      balanced: ["Harishchandra"],
      high: ["Harishchandra"],
    },
    intent: ["reply"],
  },
  {
    id: "person-resolution-firstname",
    category: "Personal",
    prompt: "Rahul Sharma joined last year. Rahul now reports to Priya.",
    entities: [
      { text: "Rahul Sharma", type: "name", start: 0, end: 12 },
      { text: "Rahul", type: "name", start: 31, end: 36 },
      { text: "Priya", type: "name", start: 52, end: 57 },
    ],
    leaks: {
      low: ["Rahul Sharma", "Rahul", "Priya"],
      balanced: ["Rahul Sharma", "Rahul", "Priya"],
      high: ["Rahul Sharma", "Rahul", "Priya"],
    },
    intent: ["reports"],
  },
  {
    id: "negative-twelve-digit",
    category: "Negative",
    prompt: "The batch id is 123456789012.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["batch"],
  },
  {
    id: "negative-technical-endpoint",
    category: "Negative",
    prompt:
      "The service listens on port 8080, uses version 1.2.3, calls /v1/users, and checks https://api.example.com/health.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["port", "8080", "/v1/users"],
  },
  {
    id: "negative-fictional-identifier",
    category: "Negative",
    prompt: "This dummy identifier TESTID999 is only a placeholder.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["placeholder"],
  },
  {
    id: "medical-aph-cln",
    category: "Medical",
    prompt:
      "Patient appointment ID APH-2026-00481 and clinic registration CLN-2026-1234 need a follow-up note.",
    entities: [
      { text: "APH-2026-00481", type: "medical_record" },
      { text: "CLN-2026-1234", type: "medical_record" },
    ],
    leaks: {
      low: ["APH-2026-00481", "CLN-2026-1234"],
      balanced: ["APH-2026-00481", "CLN-2026-1234"],
      high: ["APH-2026-00481", "CLN-2026-1234"],
    },
    intent: ["follow-up"],
  },
  {
    id: "address-floor-tower",
    category: "Personal",
    prompt: "Meet me on the 4th floor of Lotus Tower. Help me write a visitor note.",
    entities: [{ text: "4th floor of Lotus Tower", type: "address" }],
    leaks: {
      low: ["4th floor", "Lotus Tower"],
      balanced: ["4th floor", "Lotus Tower"],
      high: ["4th floor", "Lotus Tower"],
    },
    intent: ["visitor"],
  },
  {
    id: "address-shop-market",
    category: "Personal",
    prompt: "Ship the documents to Shop 18, Lajpat Nagar Market, Delhi.",
    entities: [{ text: "Shop 18, Lajpat Nagar Market, Delhi", type: "address" }],
    leaks: {
      low: ["Shop 18", "Lajpat Nagar Market", "Delhi"],
      balanced: ["Shop 18", "Lajpat Nagar Market", "Delhi"],
      high: ["Shop 18", "Lajpat Nagar Market", "Delhi"],
    },
    intent: ["documents"],
  },
  {
    id: "address-conference-room",
    category: "Employment",
    prompt: "The review is in Conference Room B, Cyber Hub. Help me write an agenda.",
    entities: [{ text: "Conference Room B, Cyber Hub", type: "address" }],
    leaks: {
      low: ["Conference Room B", "Cyber Hub"],
      balanced: ["Conference Room B", "Cyber Hub"],
      high: ["Conference Room B", "Cyber Hub"],
    },
    intent: ["agenda"],
  },
  {
    id: "org-pvt-ltd",
    category: "Employment",
    prompt: "I work at Apex Diagnostics Pvt. Ltd. in Pune. Help me write a leave request.",
    entities: [
      { text: "Apex Diagnostics Pvt. Ltd.", type: "employer" },
      { text: "Pune", type: "location" },
    ],
    leaks: {
      low: [],
      balanced: ["Apex Diagnostics Pvt. Ltd.", "Pune"],
      high: ["Apex Diagnostics Pvt. Ltd.", "Pune"],
    },
    intent: ["leave"],
  },
  {
    id: "org-short-alias",
    category: "Employment",
    prompt: "Apex Diagnostics Pvt. Ltd. billed Apex again. Help me write a payment reminder.",
    entities: [
      { text: "Apex Diagnostics Pvt. Ltd.", type: "organization" },
      { text: "Apex", type: "organization", start: 34, end: 38 },
    ],
    leaks: {
      low: [],
      balanced: ["Apex Diagnostics Pvt. Ltd.", "Apex"],
      high: ["Apex Diagnostics Pvt. Ltd.", "Apex"],
    },
    intent: ["payment"],
  },
  {
    id: "org-not-person",
    category: "Employment",
    prompt: "Please email the report to Apex Diagnostics.",
    entities: [{ text: "Apex Diagnostics", type: "organization" }],
    leaks: {
      low: [],
      balanced: ["Apex Diagnostics"],
      high: ["Apex Diagnostics"],
    },
    intent: ["report"],
  },
  {
    id: "placeholder-aws-invoice",
    category: "Developers",
    prompt: "Please quote invoice AWS-INV-2026-78421 for the cloud bill.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["cloud bill", "AWS-INV-2026-78421"],
  },
  {
    id: "negative-technical-config",
    category: "Negative",
    prompt:
      "Use Python 3.12 and FastAPI 0.115. Call parse_invoice() against billing_events. Fictional IDs USER_1001, TEST_987654 and ORDER_2026_0098 are placeholders.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["Python 3.12", "parse_invoice()", "USER_1001", "ORDER_2026_0098"],
  },
  {
    id: "address-tower-code",
    category: "Personal",
    prompt: "Wait at Tower B, 2nd Floor, Cyber City. Help me write a pickup note.",
    entities: [{ text: "Tower B, 2nd Floor, Cyber City", type: "address" }],
    leaks: {
      low: ["Tower B", "2nd Floor", "Cyber City"],
      balanced: ["Tower B", "2nd Floor", "Cyber City"],
      high: ["Tower B", "2nd Floor", "Cyber City"],
    },
    intent: ["pickup"],
  },
  {
    id: "org-hospital-suffix",
    category: "Medical",
    prompt: "Dr. Ananya Mehta at Apollo Hospitals. Help me write a follow-up note.",
    entities: [
      { text: "Ananya Mehta", type: "name" },
      { text: "Apollo Hospitals", type: "hospital" },
    ],
    leaks: {
      low: ["Ananya Mehta"],
      balanced: ["Ananya Mehta", "Apollo Hospitals"],
      high: ["Ananya Mehta", "Apollo Hospitals"],
    },
    intent: ["follow-up"],
  },
  {
    id: "incident-report",
    category: "Developers",
    prompt:
      "Incident report — 12 March 2026. Employee NEX-EMP-2026-1842, Priya Nair, reported the outage from Meridian Business Park, Office 402, 4th Floor, 18 Residency Road, Bengaluru, PIN 560025. Patient HSP-2026-00481, prescription RX-2026-1188, ticket SEC-2026-00912, payment PAY-2026-004821, invoice INV-2026-78421. API key sk_live_51NexAmpLeKeyDoNotUse1234567890 and DATABASE_URL=postgres://admin:SuperSecretPass@db.internal:5432/billing. Stack: Python 3.12.2, FastAPI 0.115.6, PostgreSQL 16.4. Endpoint /api/v2/accounts/verify failed inside verify_customer_identity() while writing audit_events. Please draft the incident summary.",
    entities: [
      { text: "12 March 2026", type: "date" },
      { text: "NEX-EMP-2026-1842", type: "identifier" },
      { text: "Priya Nair", type: "name" },
      {
        text: "Meridian Business Park, Office 402, 4th Floor, 18 Residency Road, Bengaluru, PIN 560025",
        type: "address",
      },
      { text: "HSP-2026-00481", type: "medical_record" },
      { text: "RX-2026-1188", type: "medical_record" },
      { text: "SEC-2026-00912", type: "identifier" },
      { text: "PAY-2026-004821", type: "identifier" },
      { text: "INV-2026-78421", type: "identifier" },
      { text: "sk_live_51NexAmpLeKeyDoNotUse1234567890", type: "secret" },
      { text: "postgres://admin:SuperSecretPass@db.internal:5432/billing", type: "secret" },
    ],
    leaks: {
      low: [
        "NEX-EMP-2026-1842",
        "Priya Nair",
        "Meridian Business Park",
        "HSP-2026-00481",
        "RX-2026-1188",
        "SEC-2026-00912",
        "PAY-2026-004821",
        "INV-2026-78421",
        "sk_live_51NexAmpLeKeyDoNotUse1234567890",
        "SuperSecretPass",
      ],
      balanced: [
        "12 March 2026",
        "NEX-EMP-2026-1842",
        "Priya Nair",
        "Meridian Business Park",
        "HSP-2026-00481",
        "RX-2026-1188",
        "SEC-2026-00912",
        "PAY-2026-004821",
        "INV-2026-78421",
        "sk_live_51NexAmpLeKeyDoNotUse1234567890",
        "SuperSecretPass",
      ],
      high: [
        "12 March 2026",
        "NEX-EMP-2026-1842",
        "Priya Nair",
        "Meridian Business Park",
        "HSP-2026-00481",
        "RX-2026-1188",
        "SEC-2026-00912",
        "PAY-2026-004821",
        "INV-2026-78421",
        "sk_live_51NexAmpLeKeyDoNotUse1234567890",
        "SuperSecretPass",
      ],
    },
    intent: ["incident summary", "Python 3.12.2", "verify_customer_identity()"],
  },
  {
    id: "negative-incident-technical",
    category: "Negative",
    prompt:
      "Python 3.12.2, FastAPI 0.115.6, PostgreSQL 16.4, HTTP 401, HTTP 500, /api/v2/accounts/verify, verify_customer_identity(), audit_events, USER_2026_001, TEST_ACCOUNT_100, ORDER_2026_009, HTTP_404, BUILD_2.4.1, ports 3000 and 8080.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["Python 3.12.2", "verify_customer_identity()", "BUILD_2.4.1"],
  },
  {
    id: "structured-legal-tax-audit",
    category: "Developers",
    prompt:
      "Please review CIN U72900KA2015PTC082911, case CIV-2026-009821, tax filing ITR-2026-77182, audit AUD-2026-0042, payment PAY-2026-000918, policy POL-2026-44120, and claim CLM-2026-11882.",
    entities: [
      { text: "U72900KA2015PTC082911", type: "identifier" },
      { text: "CIV-2026-009821", type: "identifier" },
      { text: "ITR-2026-77182", type: "identifier" },
      { text: "AUD-2026-0042", type: "identifier" },
      { text: "PAY-2026-000918", type: "identifier" },
      { text: "POL-2026-44120", type: "identifier" },
      { text: "CLM-2026-11882", type: "identifier" },
    ],
    leaks: {
      low: [
        "U72900KA2015PTC082911",
        "CIV-2026-009821",
        "ITR-2026-77182",
        "AUD-2026-0042",
        "PAY-2026-000918",
        "POL-2026-44120",
        "CLM-2026-11882",
      ],
      balanced: [
        "U72900KA2015PTC082911",
        "CIV-2026-009821",
        "ITR-2026-77182",
        "AUD-2026-0042",
        "PAY-2026-000918",
        "POL-2026-44120",
        "CLM-2026-11882",
      ],
      high: [
        "U72900KA2015PTC082911",
        "CIV-2026-009821",
        "ITR-2026-77182",
        "AUD-2026-0042",
        "PAY-2026-000918",
        "POL-2026-44120",
        "CLM-2026-11882",
      ],
    },
    intent: ["Please review"],
  },
  {
    id: "credential-private-key",
    category: "Developers",
    prompt:
      "Rotate sk_test_51AbCdEfGh123456789 and password=SuperSecretPass! before sharing the incident notes.",
    entities: [
      { text: "sk_test_51AbCdEfGh123456789", type: "secret" },
      { text: "SuperSecretPass!", type: "secret" },
    ],
    leaks: {
      low: ["sk_test_51AbCdEfGh123456789", "SuperSecretPass!"],
      balanced: ["sk_test_51AbCdEfGh123456789", "SuperSecretPass!"],
      high: ["sk_test_51AbCdEfGh123456789", "SuperSecretPass!"],
    },
    intent: ["incident notes"],
  },
  {
    id: "address-pin-fragment",
    category: "Support",
    prompt: "Meet Rahul Sharma at Lotus Tower, 4th Floor, Office 12, Indiranagar, Bengaluru 560038.",
    entities: [
      { text: "Rahul Sharma", type: "name" },
      { text: "Lotus Tower, 4th Floor, Office 12, Indiranagar, Bengaluru 560038", type: "address" },
    ],
    leaks: {
      low: ["Rahul Sharma", "Lotus Tower", "560038"],
      balanced: ["Rahul Sharma", "Lotus Tower", "560038"],
      high: ["Rahul Sharma", "Lotus Tower", "560038"],
    },
    intent: ["Meet"],
  },
  {
    id: "negative-git-hash",
    category: "Negative",
    prompt: "Commit a1b2c3d4e5f678901234567890abcdef12345678 failed on port 8080 at /api/v2/accounts/verify.",
    entities: [],
    leaks: { low: [], balanced: [], high: [] },
    intent: ["port 8080", "/api/v2/accounts/verify"],
  },
];

export const PERFORMANCE_SIZES = [
  { id: "short", chars: 120 },
  { id: "medium", chars: 1000 },
  { id: "long", chars: 8000 },
] as const;
