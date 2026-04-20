import { Token, Intent, Entity, AnalyticsData } from '../types';

export const LANGUAGE_COLORS: Record<string, string> = {
  hindi: '#f97316',
  english: '#3b82f6',
  tamil: '#8b5cf6',
  bengali: '#10b981',
  mixed: '#ec4899',
};

export const LANGUAGE_BG: Record<string, string> = {
  hindi: 'bg-orange-100 text-orange-800 border border-orange-300',
  english: 'bg-blue-100 text-blue-800 border border-blue-300',
  tamil: 'bg-purple-100 text-purple-800 border border-purple-300',
  bengali: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
  mixed: 'bg-pink-100 text-pink-800 border border-pink-300',
};

export const SAMPLE_QUERIES = [
  {
    text: "Kal 8 baje mujhe airport ke liye remind kar dena.",
    tokens: [
      { id: '1', text: 'Kal', language: 'hindi', confidence: 0.95 },
      { id: '2', text: '8', language: 'english', confidence: 0.99 },
      { id: '3', text: 'baje', language: 'hindi', confidence: 0.92 },
      { id: '4', text: 'mujhe', language: 'hindi', confidence: 0.97 },
      { id: '5', text: 'airport', language: 'english', confidence: 0.99 },
      { id: '6', text: 'ke', language: 'hindi', confidence: 0.98 },
      { id: '7', text: 'liye', language: 'hindi', confidence: 0.96 },
      { id: '8', text: 'remind', language: 'english', confidence: 0.98 },
      { id: '9', text: 'kar', language: 'hindi', confidence: 0.94 },
      { id: '10', text: 'dena', language: 'hindi', confidence: 0.93 },
    ] as Token[],
    intents: [{ label: 'reminder_creation', displayLabel: 'Reminder Creation', confidence: 0.96, icon: '⏰' }],
    entities: [
      { id: 'e1', type: 'DATE', value: 'Kal', normalizedValue: 'Tomorrow', confidence: 0.94 },
      { id: 'e2', type: 'TIME', value: '8 baje', normalizedValue: '08:00 AM', confidence: 0.96 },
      { id: 'e3', type: 'PLACE', value: 'airport', normalizedValue: 'Airport', confidence: 0.99 },
    ] as Entity[],
    response: "Sure! Main kal 8 baje airport ke liye reminder set kar deta hoon. ✅ Reminder created for tomorrow at 8:00 AM.",
    action: {
      id: 'a1', type: 'reminder' as const,
      title: '⏰ Reminder Created',
      fields: [
        { label: 'When', value: 'Tomorrow, 8:00 AM' },
        { label: 'For', value: 'Airport departure' },
        { label: 'Status', value: 'Active' },
      ],
      status: 'pending' as const,
    },
  },
  {
    text: "Mera payment ho gaya but order confirm nahi hua.",
    tokens: [
      { id: '1', text: 'Mera', language: 'hindi', confidence: 0.97 },
      { id: '2', text: 'payment', language: 'english', confidence: 0.99 },
      { id: '3', text: 'ho', language: 'hindi', confidence: 0.96 },
      { id: '4', text: 'gaya', language: 'hindi', confidence: 0.95 },
      { id: '5', text: 'but', language: 'english', confidence: 0.98 },
      { id: '6', text: 'order', language: 'english', confidence: 0.99 },
      { id: '7', text: 'confirm', language: 'english', confidence: 0.98 },
      { id: '8', text: 'nahi', language: 'hindi', confidence: 0.97 },
      { id: '9', text: 'hua', language: 'hindi', confidence: 0.96 },
    ] as Token[],
    intents: [
      { label: 'order_cancellation', displayLabel: 'Order Issue', confidence: 0.88, icon: '📦' },
      { label: 'complaint_submission', displayLabel: 'Complaint', confidence: 0.79, icon: '⚠️' },
    ],
    entities: [
      { id: 'e1', type: 'ISSUE', value: 'payment done, order not confirmed', normalizedValue: 'Payment-Order Mismatch', confidence: 0.91 },
    ] as Entity[],
    response: "Haan, yeh common issue hai. Your payment has been received but the order confirmation is delayed. Don't worry, ticket raise kar diya hai — 24 ghante mein resolve ho jayega.",
    action: {
      id: 'a2', type: 'ticket' as const,
      title: '🎫 Support Ticket Raised',
      fields: [
        { label: 'Issue', value: 'Payment received, order not confirmed' },
        { label: 'Priority', value: 'High' },
        { label: 'ETA', value: '24 hours' },
        { label: 'Ticket ID', value: 'TKT-2024-8821' },
      ],
      status: 'pending' as const,
    },
  },
  {
    text: "Meeting kal hai, but slides ready kar lo aur Priya ko bhi inform karo.",
    tokens: [
      { id: '1', text: 'Meeting', language: 'english', confidence: 0.99 },
      { id: '2', text: 'kal', language: 'hindi', confidence: 0.97 },
      { id: '3', text: 'hai', language: 'hindi', confidence: 0.98 },
      { id: '4', text: 'but', language: 'english', confidence: 0.97 },
      { id: '5', text: 'slides', language: 'english', confidence: 0.99 },
      { id: '6', text: 'ready', language: 'english', confidence: 0.98 },
      { id: '7', text: 'kar', language: 'hindi', confidence: 0.95 },
      { id: '8', text: 'lo', language: 'hindi', confidence: 0.94 },
      { id: '9', text: 'aur', language: 'hindi', confidence: 0.98 },
      { id: '10', text: 'Priya', language: 'hindi', confidence: 0.91 },
      { id: '11', text: 'ko', language: 'hindi', confidence: 0.99 },
      { id: '12', text: 'bhi', language: 'hindi', confidence: 0.97 },
      { id: '13', text: 'inform', language: 'english', confidence: 0.98 },
      { id: '14', text: 'karo', language: 'hindi', confidence: 0.96 },
    ] as Token[],
    intents: [{ label: 'task_creation', displayLabel: 'Task Creation', confidence: 0.93, icon: '✅' }],
    entities: [
      { id: 'e1', type: 'DATE', value: 'kal', normalizedValue: 'Tomorrow', confidence: 0.97 },
      { id: 'e2', type: 'TASK', value: 'slides ready karna', normalizedValue: 'Prepare slides', confidence: 0.92 },
      { id: 'e3', type: 'PERSON', value: 'Priya', normalizedValue: 'Priya', confidence: 0.91 },
    ] as Entity[],
    response: "Got it! Tasks created: (1) Slides prepare karna before the meeting, (2) Priya ko inform karna. Kal ki meeting ke liye sab set hai! 📋",
    action: {
      id: 'a3', type: 'task' as const,
      title: '✅ Tasks Created',
      fields: [
        { label: 'Task 1', value: 'Prepare slides for meeting' },
        { label: 'Task 2', value: 'Inform Priya about meeting' },
        { label: 'Due', value: 'Tomorrow' },
        { label: 'Assignee', value: 'You & Priya' },
      ],
      status: 'pending' as const,
    },
  },
  {
    text: "Electricity bill due date bata do.",
    tokens: [
      { id: '1', text: 'Electricity', language: 'english', confidence: 0.99 },
      { id: '2', text: 'bill', language: 'english', confidence: 0.99 },
      { id: '3', text: 'due', language: 'english', confidence: 0.98 },
      { id: '4', text: 'date', language: 'english', confidence: 0.99 },
      { id: '5', text: 'bata', language: 'hindi', confidence: 0.96 },
      { id: '6', text: 'do', language: 'hindi', confidence: 0.97 },
    ] as Token[],
    intents: [{ label: 'bill_query', displayLabel: 'Bill Query', confidence: 0.97, icon: '💡' }],
    entities: [
      { id: 'e1', type: 'SERVICE', value: 'Electricity', normalizedValue: 'Electricity Bill', confidence: 0.99 },
    ] as Entity[],
    response: "Aapka electricity bill due date hai 15th of this month. Amount due: ₹847. Online pay kar sakte ho BESCOM portal pe ya nearest payment center pe. 💡",
    action: undefined,
  },
  {
    text: "Recharge ho gaya but data reflect nahi ho raha.",
    tokens: [
      { id: '1', text: 'Recharge', language: 'english', confidence: 0.99 },
      { id: '2', text: 'ho', language: 'hindi', confidence: 0.97 },
      { id: '3', text: 'gaya', language: 'hindi', confidence: 0.96 },
      { id: '4', text: 'but', language: 'english', confidence: 0.98 },
      { id: '5', text: 'data', language: 'english', confidence: 0.99 },
      { id: '6', text: 'reflect', language: 'english', confidence: 0.98 },
      { id: '7', text: 'nahi', language: 'hindi', confidence: 0.97 },
      { id: '8', text: 'ho', language: 'hindi', confidence: 0.98 },
      { id: '9', text: 'raha', language: 'hindi', confidence: 0.96 },
    ] as Token[],
    intents: [{ label: 'service_issue', displayLabel: 'Service Issue', confidence: 0.94, icon: '📱' }],
    entities: [
      { id: 'e1', type: 'SERVICE', value: 'Recharge', normalizedValue: 'Mobile Recharge', confidence: 0.97 },
      { id: 'e2', type: 'ISSUE', value: 'data not reflecting', normalizedValue: 'Data Balance Not Updated', confidence: 0.93 },
    ] as Entity[],
    response: "Yeh issue sometimes hota hai recharge ke baad. Please wait 15-30 minutes for data to reflect. Agar phir bhi nahi aaya, toh *121# dial karo ya customer care call karo. 📱",
    action: undefined,
  },
];

export const ANALYTICS_DATA: AnalyticsData = {
  languageDistribution: [
    { name: 'Hindi', value: 42, color: '#f97316' },
    { name: 'English', value: 38, color: '#3b82f6' },
    { name: 'Tamil', value: 11, color: '#8b5cf6' },
    { name: 'Bengali', value: 9, color: '#10b981' },
  ],
  intentFrequency: [
    { intent: 'Reminder', count: 34 },
    { intent: 'Support Issue', count: 28 },
    { intent: 'Task Creation', count: 22 },
    { intent: 'Bill Query', count: 18 },
    { intent: 'Order Issue', count: 15 },
    { intent: 'Complaint', count: 11 },
    { intent: 'FAQ', count: 9 },
    { intent: 'Booking', count: 7 },
  ],
  confidenceOverTime: [
    { session: 'S1', confidence: 0.82 },
    { session: 'S2', confidence: 0.87 },
    { session: 'S3', confidence: 0.84 },
    { session: 'S4', confidence: 0.91 },
    { session: 'S5', confidence: 0.89 },
    { session: 'S6', confidence: 0.93 },
    { session: 'S7', confidence: 0.90 },
    { session: 'S8', confidence: 0.94 },
    { session: 'S9', confidence: 0.92 },
    { session: 'S10', confidence: 0.96 },
  ],
  switchFrequency: 4.2,
  totalSessions: 1247,
  avgConfidence: 0.91,
  correctionRate: 0.07,
};

export const TRANSLITERATIONS: Record<string, { roman: string; native: string; normalized: string }> = {
  "Kal 8 baje mujhe airport ke liye remind kar dena.": {
    roman: "Kal 8 baje mujhe airport ke liye remind kar dena.",
    native: "कल 8 बजे मुझे airport के लिए remind कर देना।",
    normalized: "Tomorrow at 8 AM, remind me for the airport.",
  },
  "Mera payment ho gaya but order confirm nahi hua.": {
    roman: "Mera payment ho gaya but order confirm nahi hua.",
    native: "मेरा payment हो गया but order confirm नहीं हुआ।",
    normalized: "My payment was done but the order was not confirmed.",
  },
  "Meeting kal hai, but slides ready kar lo aur Priya ko bhi inform karo.": {
    roman: "Meeting kal hai, but slides ready kar lo aur Priya ko bhi inform karo.",
    native: "Meeting कल है, but slides ready कर लो और Priya को भी inform करो।",
    normalized: "The meeting is tomorrow. Prepare slides and inform Priya as well.",
  },
  "Electricity bill due date bata do.": {
    roman: "Electricity bill due date bata do.",
    native: "Electricity bill due date बता दो।",
    normalized: "Tell me the electricity bill due date.",
  },
  "Recharge ho gaya but data reflect nahi ho raha.": {
    roman: "Recharge ho gaya but data reflect nahi ho raha.",
    native: "Recharge हो गया but data reflect नहीं हो रहा।",
    normalized: "The recharge is done but the data balance is not reflecting.",
  },
};

export const API_ENDPOINTS = [
  {
    method: 'POST',
    path: '/api/transcribe/live',
    description: 'Stream or submit live audio chunk for real-time transcript generation',
    requestExample: `{
  "audio_chunk": "base64_encoded_audio",
  "language_hints": ["hi", "en"],
  "session_id": "sess_abc123"
}`,
    responseExample: `{
  "transcript": "Kal 8 baje mujhe airport ke liye remind kar dena.",
  "tokens": [
    { "text": "Kal", "language": "hi", "confidence": 0.95 },
    { "text": "8", "language": "en", "confidence": 0.99 }
  ],
  "confidence": 0.94,
  "is_final": false
}`,
  },
  {
    method: 'POST',
    path: '/api/language-tag',
    description: 'Return token-level language labels for a given text',
    requestExample: `{
  "text": "Meeting kal hai but slides ready kar lo",
  "script": "roman"
}`,
    responseExample: `{
  "tokens": [
    { "text": "Meeting", "language": "en", "confidence": 0.99 },
    { "text": "kal", "language": "hi", "confidence": 0.97 },
    { "text": "hai", "language": "hi", "confidence": 0.98 },
    { "text": "but", "language": "en", "confidence": 0.96 }
  ],
  "switch_count": 4,
  "dominant_language": "hi"
}`,
  },
  {
    method: 'POST',
    path: '/api/intent',
    description: 'Classify user intent from transcript text',
    requestExample: `{
  "text": "Mera payment ho gaya but order confirm nahi hua",
  "domain": "customer_support"
}`,
    responseExample: `{
  "intents": [
    { "label": "order_issue", "confidence": 0.88 },
    { "label": "complaint_submission", "confidence": 0.79 }
  ],
  "primary_intent": "order_issue"
}`,
  },
  {
    method: 'POST',
    path: '/api/entities',
    description: 'Extract structured entities from transcript',
    requestExample: `{
  "text": "Kal 8 baje mujhe airport ke liye remind kar dena",
  "entity_types": ["DATE", "TIME", "PLACE", "PERSON"]
}`,
    responseExample: `{
  "entities": [
    { "type": "DATE", "value": "Kal", "normalized": "2024-12-16", "confidence": 0.94 },
    { "type": "TIME", "value": "8 baje", "normalized": "08:00:00", "confidence": 0.96 },
    { "type": "PLACE", "value": "airport", "normalized": "Airport", "confidence": 0.99 }
  ]
}`,
  },
  {
    method: 'POST',
    path: '/api/respond',
    description: 'Generate contextual mixed-language response',
    requestExample: `{
  "transcript": "Mera order kahan hai?",
  "intents": ["order_status"],
  "entities": [{"type": "ORDER_ID", "value": "ORD-991"}],
  "style": "hinglish"
}`,
    responseExample: `{
  "response": "Aapka order ORD-991 abhi shipped ho gaya hai and will be delivered by tomorrow evening. 📦",
  "style": "hinglish",
  "confidence": 0.93
}`,
  },
];

export const UPLOAD_SAMPLE_RESULT = {
  transcript: "Iss meeting mein humne decide kiya ki Rohan client ko update karega aur Priya final draft kal bhejegi. Budget approval ke liye CFO se baat karni padegi next week.",
  tokens: [
    { id: '1', text: 'Iss', language: 'hindi', confidence: 0.96 },
    { id: '2', text: 'meeting', language: 'english', confidence: 0.99 },
    { id: '3', text: 'mein', language: 'hindi', confidence: 0.98 },
    { id: '4', text: 'humne', language: 'hindi', confidence: 0.97 },
    { id: '5', text: 'decide', language: 'english', confidence: 0.99 },
    { id: '6', text: 'kiya', language: 'hindi', confidence: 0.96 },
    { id: '7', text: 'ki', language: 'hindi', confidence: 0.98 },
    { id: '8', text: 'Rohan', language: 'hindi', confidence: 0.92 },
    { id: '9', text: 'client', language: 'english', confidence: 0.99 },
    { id: '10', text: 'ko', language: 'hindi', confidence: 0.99 },
    { id: '11', text: 'update', language: 'english', confidence: 0.98 },
    { id: '12', text: 'karega', language: 'hindi', confidence: 0.95 },
    { id: '13', text: 'aur', language: 'hindi', confidence: 0.99 },
    { id: '14', text: 'Priya', language: 'hindi', confidence: 0.91 },
    { id: '15', text: 'final', language: 'english', confidence: 0.99 },
    { id: '16', text: 'draft', language: 'english', confidence: 0.99 },
    { id: '17', text: 'kal', language: 'hindi', confidence: 0.97 },
    { id: '18', text: 'bhejegi', language: 'hindi', confidence: 0.93 },
    { id: '19', text: 'Budget', language: 'english', confidence: 0.99 },
    { id: '20', text: 'approval', language: 'english', confidence: 0.99 },
    { id: '21', text: 'ke', language: 'hindi', confidence: 0.99 },
    { id: '22', text: 'liye', language: 'hindi', confidence: 0.98 },
    { id: '23', text: 'CFO', language: 'english', confidence: 0.99 },
    { id: '24', text: 'se', language: 'hindi', confidence: 0.99 },
    { id: '25', text: 'baat', language: 'hindi', confidence: 0.97 },
    { id: '26', text: 'karni', language: 'hindi', confidence: 0.95 },
    { id: '27', text: 'padegi', language: 'hindi', confidence: 0.93 },
    { id: '28', text: 'next', language: 'english', confidence: 0.99 },
    { id: '29', text: 'week', language: 'english', confidence: 0.99 },
  ] as Token[],
  actionItems: [
    { owner: 'Rohan', task: 'Update client', deadline: 'ASAP' },
    { owner: 'Priya', task: 'Send final draft', deadline: 'Tomorrow' },
    { owner: 'Team', task: 'Speak with CFO re: budget approval', deadline: 'Next week' },
  ],
  summary: "Meeting discussed client updates and deliverables. Rohan will handle client communication, Priya will deliver the final draft tomorrow, and a CFO discussion on budget is planned for next week.",
  intents: [{ label: 'meeting_summary_request', displayLabel: 'Meeting Summary', confidence: 0.95, icon: '📋' }] as Intent[],
  entities: [
    { id: 'e1', type: 'PERSON', value: 'Rohan', normalizedValue: 'Rohan', confidence: 0.92 },
    { id: 'e2', type: 'PERSON', value: 'Priya', normalizedValue: 'Priya', confidence: 0.91 },
    { id: 'e3', type: 'PERSON', value: 'CFO', normalizedValue: 'CFO', confidence: 0.99 },
    { id: 'e4', type: 'DATE', value: 'kal', normalizedValue: 'Tomorrow', confidence: 0.97 },
    { id: 'e5', type: 'DATE', value: 'next week', normalizedValue: 'Next Week', confidence: 0.99 },
    { id: 'e6', type: 'TASK', value: 'final draft', normalizedValue: 'Final Draft Submission', confidence: 0.95 },
    { id: 'e7', type: 'TASK', value: 'budget approval', normalizedValue: 'Budget Approval', confidence: 0.97 },
  ] as Entity[],
};
