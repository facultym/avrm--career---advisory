/* ProvenPath — course, assessment and job content.
   All content here is draft content for review before learners see it. */
window.PP_DATA = (function () {
  const SKILLS = {
    fundamentals: "Sales fundamentals",
    mindset: "Sales mindset",
    buyer: "Buyer behaviour",
    approach: "Sales approach and opening",
    prospecting: "Prospecting",
    qualifying: "Qualifying prospects",
    presentations: "Sales presentations",
    objections: "Objection handling",
    closing: "Closing",
    crm: "CRM tools"
  };

  const TRACKS = [
    { id: "selling", title: "Selling Skills", status: "live", blurb: "The foundations of selling: how buyers think, how to open, present, handle objections and close." },
    { id: "distribution", title: "Distribution Management", status: "soon", blurb: "Channel partners, distributor economics, beat planning and secondary sales." },
    { id: "enterprise", title: "Enterprise Sales", status: "soon", blurb: "Complex, multi-stakeholder deals, account planning and long sales cycles." },
    { id: "retail", title: "Retail Management", status: "soon", blurb: "Store operations, merchandising, footfall conversion and team leadership." },
    { id: "bfsi", title: "Marketing of Banking and Financial Services", status: "soon", blurb: "Relationship banking, financial products and compliant advice." }
  ];

  const PRESENTERS = {
    katya: { name: "Katya", face: "👩🏽‍💼", voice: "female" },
    graham: { name: "Graham", face: "👨🏻‍💼", voice: "male" }
  };

  // Each lesson: 3 scenes. Scene = { title, points, script }.
  const MODULES = [
    { id: "m1", title: "Module 1 · Foundations of selling", lessons: ["l1", "l2", "l3"] },
    { id: "m2", title: "Module 2 · Opening the conversation", lessons: ["l4", "l5", "l6"] },
    { id: "m3", title: "Module 3 · Presenting with purpose", lessons: ["l7", "l8", "l9"] },
    { id: "m4", title: "Module 4 · Winning the sale", lessons: ["l10", "l11", "l12"] }
  ];

  const LESSONS = {
    l1: {
      title: "What selling really is", module: "m1", skills: ["fundamentals", "mindset"], presenter: "katya",
      summary: "Selling is helping people make good decisions about real needs. This lesson covers what a salesperson does, why the role matters, and common myths about selling.",
      takeaway: "Selling is helping: find the need first, then match the product to it.",
      example: "A kirana store owner in Pune stocks a new biscuit brand because the salesperson first asked which packs his customers ask for and he can't supply.",
      scenes: [
        { title: "Selling is helping", points: ["A sale solves a real need", "Good selling is a two-way conversation", "Trust is built before the pitch"],
          script: "Selling is not about pushing a product on someone. It is about helping a customer make a good decision about a real need. Think of a kirana store owner in Pune. A good salesperson first asks which packs his customers ask for and he can't supply, then shows how a product fills that gap." },
        { title: "What a salesperson actually does", points: ["Finds and qualifies prospects", "Understands needs by asking and listening", "Presents, handles concerns and follows up"],
          script: "A salesperson's day is mostly finding the right people, asking good questions and listening. The pitch is a small part of the job. The best salespeople listen more than they talk, and they follow up after the sale so the customer comes back." },
        { title: "Myths about selling", points: ["Myth: you must be an extrovert", "Myth: good products sell themselves", "Myth: selling means pressure"],
          script: "Many people believe you must be loud and outgoing to sell. In fact, careful listeners often do better, because they understand what the customer really needs. Good products still need someone to explain them, and pressure loses repeat customers." }
      ]
    },
    l2: {
      title: "What makes a good salesperson", module: "m1", skills: ["mindset"], presenter: "katya",
      summary: "The habits and attitudes that separate strong salespeople: curiosity, resilience, honesty and discipline.",
      takeaway: "Skills can be learned; resilience and honesty are habits you build every day.",
      example: "An FMCG sales officer in Indore keeps a simple daily log of calls and learns from every 'no'.",
      scenes: [
        { title: "Curiosity and listening", points: ["Ask open questions", "Listen for the real reason", "Take notes"],
          script: "A good salesperson is curious about the customer. Open questions such as 'how do your customers usually choose?' reveal far more than a pitch ever will. Listening for the real reason behind a request is a habit you can practise." },
        { title: "Resilience", points: ["Rejection is normal", "Separate the 'no' from yourself", "Learn one thing from every call"],
          script: "Most sales calls end without a sale, and that is normal. An FMCG sales officer in Indore keeps a simple log of every call and writes down one lesson from each 'no'. Over a month, those small lessons add up." },
        { title: "Honesty and discipline", points: ["Never over-promise", "Plan your day", "Keep commitments"],
          script: "Customers remember promises. Never promise a delivery date you cannot meet. Plan your day the evening before, and keep every small commitment, because trust is what brings repeat business." }
      ]
    },
    l3: {
      title: "Why people buy", module: "m1", skills: ["buyer"], presenter: "graham",
      summary: "The needs, emotions and logic behind buying decisions, and how to spot them.",
      takeaway: "People buy for their reasons, not yours. Find the reason before you present.",
      example: "A family in Chennai buys a costlier washing machine because the salesperson noticed their worry about water use.",
      scenes: [
        { title: "Needs and wants", points: ["A need is a problem to solve", "A want is a preferred solution", "Both matter"],
          script: "Every purchase starts with a need: a problem the customer wants solved. The want is the solution they imagine. A salesperson helps connect the two, sometimes by showing a better solution than the one the customer first imagined." },
        { title: "Emotion and logic", points: ["Emotion starts the decision", "Logic justifies it", "Address both"],
          script: "People usually decide with emotion and justify with logic. A family in Chennai was worried about their water bill. The salesperson noticed that worry, and the water-saving feature became the reason they chose a costlier washing machine." },
        { title: "Buying signals", points: ["Questions about price or delivery", "Handling the product", "Bringing in another decision maker"],
          script: "Watch for buying signals. When a customer asks about delivery dates, holds the product for longer, or calls a family member over, they are moving toward a decision. That is the moment to help, not to keep talking." }
      ]
    },
    l4: {
      title: "Space, barriers and power in a sales conversation", module: "m2", skills: ["approach"], presenter: "graham",
      summary: "How physical space, body language and the balance of power shape a sales conversation.",
      takeaway: "Remove barriers, respect space, and let the customer feel in control.",
      example: "A retail associate in Bengaluru steps beside the customer at the display instead of behind the counter.",
      scenes: [
        { title: "Personal space", points: ["Respect comfortable distance", "Side-by-side beats face-to-face", "Read discomfort early"],
          script: "People need comfortable personal space. Standing side by side at a display feels more cooperative than facing someone across a counter. A retail associate in Bengaluru steps beside the customer, and the conversation becomes a shared look at the product." },
        { title: "Barriers", points: ["Counters and desks create distance", "Phones and brochures can block", "Open posture invites talk"],
          script: "Desks, counters, even a brochure held up between you, can become barriers. Open posture and a relaxed tone invite the customer to talk. Remove what you can, and keep your hands visible and still." },
        { title: "Balance of power", points: ["Customer should feel in control", "Avoid pressure tactics", "Offer choices"],
          script: "When a customer feels pushed, they resist. Offer choices instead of demands: 'would you like to see the five-kilo or the ten-kilo pack?' The customer stays in control, and decisions come more easily." }
      ]
    },
    l5: {
      title: "The art of persuasion", module: "m2", skills: ["presentations", "buyer"], presenter: "katya",
      summary: "Ethical persuasion: credibility, reasons that matter to the buyer, and social proof.",
      takeaway: "Persuasion works when it is honest, relevant and backed by proof.",
      example: "A distributor in Jaipur wins a new retailer by sharing sales figures from three nearby shops.",
      scenes: [
        { title: "Credibility first", points: ["Know your product", "Admit what you don't know", "Be consistent"],
          script: "People are persuaded by people they trust. Know your product well, admit when you don't know something, and follow up with the answer. Credibility is built in small, consistent moments." },
        { title: "Reasons that matter", points: ["Link features to benefits", "Use the customer's own words", "One strong reason beats five weak ones"],
          script: "A feature is what the product has. A benefit is what it does for this customer. Use their own words: if they said 'my shelf space is limited', show how the compact pack fits more units per shelf." },
        { title: "Social proof", points: ["Real examples from similar customers", "Numbers, not adjectives", "Never invent proof"],
          script: "A distributor in Jaipur won a new retailer by sharing actual sales figures from three nearby shops. Real examples from similar customers are powerful. Never invent proof, because one false claim ends the relationship." }
      ]
    },
    l6: {
      title: "From suspects to prospects: planning the approach", module: "m2", skills: ["prospecting", "qualifying"], presenter: "graham",
      summary: "Finding the right people to sell to, qualifying them, and planning the first contact.",
      takeaway: "Spend your time on qualified prospects, and plan every first contact.",
      example: "A BD executive in Hyderabad shortlists 20 clinics from 200 by checking size, budget and who decides.",
      scenes: [
        { title: "Suspects and prospects", points: ["A suspect might buy", "A prospect has need, budget and authority", "Qualify before you pitch"],
          script: "A suspect is anyone who might buy. A prospect has a real need, the budget, and the authority to decide. A BD executive in Hyderabad started with 200 clinics and shortlisted 20 by checking size, budget and who makes the decision." },
        { title: "Where prospects come from", points: ["Referrals from happy customers", "Industry lists and events", "Inbound enquiries"],
          script: "The best prospects often come from referrals. Ask satisfied customers who else might benefit. Industry lists, trade events and inbound enquiries fill the rest of the pipeline." },
        { title: "Planning the approach", points: ["Research before contact", "Set one goal for the call", "Prepare an opening question"],
          script: "Before the first call, learn a little about the prospect's business. Set one clear goal, such as getting a fifteen-minute meeting, and prepare an opening question about their business rather than your product." }
      ]
    },
    l7: {
      title: "Presentation objectives and situational selling", module: "m3", skills: ["presentations"], presenter: "katya",
      summary: "Setting a clear objective for each presentation and adapting your style to the buyer.",
      takeaway: "Every presentation needs one objective, and every buyer needs a slightly different approach.",
      example: "An SDR in Gurugram shortens the demo for a busy CFO and goes deeper for the operations head.",
      scenes: [
        { title: "One clear objective", points: ["Decide the next step you want", "Structure around it", "End by asking for it"],
          script: "Before any presentation, decide the one next step you want, such as a trial order or a second meeting. Structure the talk around that step, and end by asking for it clearly." },
        { title: "Reading the buyer", points: ["Driver: wants results fast", "Analyst: wants detail", "Relater: wants trust"],
          script: "Buyers differ. Some want results fast, some want every detail, some want to trust you first. An SDR in Gurugram shortens the demo for a busy CFO and goes deeper into process for the operations head." },
        { title: "Adapting live", points: ["Watch reactions", "Ask check-in questions", "Drop what isn't landing"],
          script: "During a presentation, watch the buyer's reactions and ask short check-in questions such as 'is this the part that matters most to you?'. If a section isn't landing, move on." }
      ]
    },
    l8: {
      title: "Handling objections", module: "m3", skills: ["objections"], presenter: "graham",
      summary: "Treating objections as questions, and a simple method for answering them.",
      takeaway: "Listen, acknowledge, ask, answer, then check.",
      example: "A customer at a Mumbai electronics store says 'I'll think about it', and the salesperson asks what they would want to think through.",
      scenes: [
        { title: "Objections are questions", points: ["An objection shows interest", "Don't argue", "Find the real concern"],
          script: "An objection usually means the customer is interested but has a concern. Don't argue with it. Treat it as a question that needs a good answer." },
        { title: "A simple method", points: ["Listen fully", "Acknowledge", "Ask a clarifying question", "Answer, then check"],
          script: "Listen fully, acknowledge the concern, ask a clarifying question, answer it, and check it is resolved. When a customer at a Mumbai electronics store says 'I'll think about it', ask what they would want to think through. Often it is price or a doubt you can clear." },
        { title: "Price objections", points: ["Talk value, not cost", "Break price into daily use", "Offer a fitting option"],
          script: "When the objection is price, talk about value. A water purifier at 12,000 rupees is about 11 rupees a day over three years, less than bottled water. If it still doesn't fit, offer a model that does." }
      ]
    },
    l9: {
      title: "Selling across the customer spectrum", module: "m3", skills: ["buyer", "qualifying"], presenter: "katya",
      summary: "Selling to individuals, small shops and large companies, and what changes each time.",
      takeaway: "Who decides, how long it takes, and what they value changes with the customer type.",
      example: "A packaging salesperson sells to a single sweet shop in Kolkata in one visit, and to a food company over three months.",
      scenes: [
        { title: "Retail customers", points: ["One decision maker", "Short decision time", "Emotion matters"],
          script: "With individual customers, one person usually decides quickly, and emotion plays a big part. Make it easy to say yes." },
        { title: "Small businesses", points: ["Owner decides", "Cash flow matters", "Relationship is everything"],
          script: "A sweet shop owner in Kolkata decides on the spot, but cares about cash flow and credit terms. Regular visits and reliability matter more than a polished pitch." },
        { title: "Large companies", points: ["Many stakeholders", "Long cycles", "Process and proof"],
          script: "A food company buying packaging involves purchase, quality and finance teams, and can take three months. Map who decides, who influences, and what proof each needs." }
      ]
    },
    l10: {
      title: "Closing the sale", module: "m4", skills: ["closing"], presenter: "graham",
      summary: "Recognising when to close, and simple closing techniques that keep the customer in control.",
      takeaway: "Closing is simply asking for the decision when the customer is ready.",
      example: "A car showroom executive in Lucknow asks 'shall we book the test drive for Saturday?' when the family starts discussing colours.",
      scenes: [
        { title: "When to close", points: ["Watch for buying signals", "Concerns are answered", "Don't wait too long"],
          script: "Close when the customer shows buying signals and their concerns are answered. When a family at a Lucknow car showroom starts discussing colours, it's time to suggest the next step." },
        { title: "Simple closes", points: ["Assumptive: 'shall we book Saturday?'", "Choice: 'red or silver?'", "Summary: recap benefits, then ask"],
          script: "Simple closes work best. The assumptive close: 'shall we book the test drive for Saturday?'. The choice close: 'red or silver?'. The summary close: recap the benefits they agreed with, then ask for the decision." },
        { title: "If the answer is no", points: ["Ask what's holding them back", "Agree a next step", "Stay helpful"],
          script: "If the answer is no, ask what is holding them back, and agree a next step. Stay helpful. Many sales close on the second or third conversation." }
      ]
    },
    l11: {
      title: "Why sales are lost", module: "m4", skills: ["fundamentals", "closing"], presenter: "katya",
      summary: "The common reasons deals fall through, and how to prevent them.",
      takeaway: "Most lost sales come from poor qualifying, poor listening or poor follow-up.",
      example: "A software SDR in Pune lost a deal because no one followed up after the demo for two weeks.",
      scenes: [
        { title: "Poor qualifying", points: ["Wrong person", "No budget", "No real need"],
          script: "Many lost deals were never real deals. Selling to the wrong person, or to someone with no budget, wastes time for both sides." },
        { title: "Talking too much", points: ["Pitching before understanding", "Ignoring signals", "Not asking"],
          script: "Salespeople often talk past the sale. They pitch before understanding the need, miss buying signals, and forget to ask for the decision." },
        { title: "No follow-up", points: ["Follow up within 48 hours", "Bring something useful", "Keep notes"],
          script: "A software SDR in Pune lost a promising deal because no one followed up after the demo for two weeks. Follow up within 48 hours, bring something useful, and keep notes of every promise." }
      ]
    },
    l12: {
      title: "Demonstrations and follow-up", module: "m4", skills: ["presentations", "closing"], presenter: "graham",
      summary: "Running a demonstration that proves value, and following up after the sale.",
      takeaway: "Show, don't tell, and keep the relationship going after the sale.",
      example: "A tractor dealer in Punjab lets the farmer drive on his own field, then calls after the first harvest.",
      scenes: [
        { title: "Show, don't tell", points: ["Let the customer try", "Demonstrate their use case", "Keep it short"],
          script: "A demonstration proves what words cannot. A tractor dealer in Punjab lets the farmer drive on his own field. Show the customer's own use case, and keep it short." },
        { title: "Handling the demo", points: ["Prepare and test", "Invite questions", "Link back to their needs"],
          script: "Prepare and test the demo beforehand. Invite questions as you go, and link every feature back to a need the customer mentioned." },
        { title: "Follow-up after the sale", points: ["Check satisfaction", "Ask for referrals", "Plan the next sale"],
          script: "The sale is the start of the relationship. The tractor dealer calls after the first harvest to check everything went well, and asks if a neighbour might need one too." }
      ]
    },
    // Catch-up lessons
    c1: {
      title: "Selling as helping: a second look", catchup: true, skills: ["fundamentals"], presenter: "graham",
      summary: "A short catch-up on Lesson 1: selling as helping people, through three questions you can use with any customer.",
      takeaway: "Ask about the need, listen, then help. Three questions you can use tomorrow.",
      example: "A medical representative in Ahmedabad asks a doctor what patients struggle with before mentioning any product.",
      scenes: [
        { title: "Why this was added", points: ["Your check-in showed sales fundamentals needs another look", "This lesson takes a different angle", "About 4 minutes"],
          script: "This lesson was added because your last check-in showed that sales fundamentals needs another look. We'll take a different angle with three questions you can use with any customer." },
        { title: "Three helping questions", points: ["What are you trying to achieve?", "What's getting in the way?", "What would a good result look like?"],
          script: "Ask what the customer is trying to achieve, what is getting in the way, and what a good result would look like. A medical representative in Ahmedabad asks a doctor what patients struggle with before mentioning any product." },
        { title: "Putting it together", points: ["Need first, product second", "Listen more than you talk", "Help even if it's not a sale today"],
          script: "Need first, product second. Listen more than you talk, and help even when it is not a sale today. That is what selling really is." }
      ]
    },
    c2: {
      title: "Objections, one more time", catchup: true, skills: ["objections"], presenter: "katya",
      summary: "A catch-up on handling objections, with three common ones worked through.",
      takeaway: "Every objection has a real concern underneath. Find it, then answer it.",
      example: "A retailer in Nagpur says 'your margin is too low', and the salesperson shows faster stock turns.",
      scenes: [
        { title: "Why this was added", points: ["Objection handling needs more practice", "Three common objections", "About 4 minutes"],
          script: "This lesson was added because objection handling needs more practice. We'll work through three objections you will hear every week." },
        { title: "'It's too expensive' and 'I'll think about it'", points: ["Ask: compared to what?", "Ask: what would you think through?", "Answer the real concern"],
          script: "For 'it's too expensive', ask: compared to what? For 'I'll think about it', ask what they would want to think through. Both questions uncover the real concern." },
        { title: "'Your margin is too low'", points: ["Talk total earnings", "Show stock turns", "Use real numbers"],
          script: "A retailer in Nagpur says the margin is too low. The salesperson shows that the product sells three times faster, so total monthly earnings are higher. Use real numbers." }
      ]
    },
    c3: {
      title: "Closing without pressure", catchup: true, skills: ["closing"], presenter: "graham",
      summary: "A catch-up on closing: asking for the decision naturally.",
      takeaway: "If you have helped well, asking for the decision is the natural next step.",
      example: "A bank relationship manager in Kochi asks 'shall I set up the SIP from next month?' after agreeing the goals.",
      scenes: [
        { title: "Why this was added", points: ["Closing needs another look", "Closing is asking, not pushing", "About 4 minutes"],
          script: "This lesson was added because closing needs another look. Closing is simply asking for the decision, not pushing for it." },
        { title: "Natural closes", points: ["Summarise what was agreed", "Suggest the next step", "Stay quiet and let them answer"],
          script: "Summarise what the customer agreed with, suggest the next step, and then stay quiet. A relationship manager in Kochi asks 'shall I set up the SIP from next month?' after agreeing the customer's goals." },
        { title: "Practice", points: ["Write your own summary close", "Say it aloud", "Use it this week"],
          script: "Write your own summary close for a product you know, say it aloud a few times, and use it this week." }
      ]
    }
  };
  const CATCHUP_FOR = { fundamentals: "c1", objections: "c2", closing: "c3" };

  const PRACTICE = [
    "Role-play: open a conversation with a kirana store owner",
    "Write a benefit statement for three features of a product you use",
    "Handle five common objections in writing",
    "Plan a prospect list of 20 businesses in your city"
  ];
  const CAPSTONE = "Capstone: a recorded 10-minute sales call with a mock customer, scored against the course rubric.";

  // Quiz banks per module (5 questions each; easy, medium, hard).
  const QUIZ = {
    m1: [
      { q: "What is the best description of selling?", o: ["Persuading anyone to buy", "Helping people make good decisions about real needs", "Talking about product features", "Offering discounts"], a: 1, d: "easy", e: "Selling is helping: find the need, then match the product to it." },
      { q: "Which habit matters most in the first part of a sales conversation?", o: ["Pitching early", "Listening and asking questions", "Quoting the price", "Handing over a brochure"], a: 1, d: "easy", e: "Understanding the need comes first; the pitch is a small part." },
      { q: "A customer keeps asking about delivery dates. This is most likely:", o: ["A buying signal", "An objection", "A complaint", "Small talk"], a: 0, d: "medium", e: "Questions about delivery or price usually mean the customer is moving toward a decision." },
      { q: "Which statement about introverts in sales is most accurate?", o: ["They cannot succeed", "Careful listeners often do well", "They should only sell online", "They must change their personality"], a: 1, d: "medium", e: "Listening skills are a strength in selling." },
      { q: "People usually decide with ___ and justify with ___.", o: ["logic, emotion", "price, brand", "emotion, logic", "habit, price"], a: 2, d: "hard", e: "Emotion starts the decision; logic justifies it." }
    ],
    m2: [
      { q: "Which setup feels most cooperative to a customer?", o: ["Across a counter", "Side by side at the display", "From behind a desk", "Over the phone"], a: 1, d: "easy", e: "Side by side removes barriers." },
      { q: "A prospect is someone with:", o: ["A phone number", "Need, budget and authority", "Interest in your brand", "A business card"], a: 1, d: "easy", e: "Qualifying checks need, budget and authority." },
      { q: "What is a benefit?", o: ["What the product has", "What the product does for this customer", "The price", "The brand"], a: 1, d: "medium", e: "Features describe the product; benefits describe the customer's gain." },
      { q: "The best goal for a first cold call is usually:", o: ["Close the sale", "Get a short meeting", "Send a price list", "Talk for as long as possible"], a: 1, d: "medium", e: "Set one realistic next step." },
      { q: "Which is ethical social proof?", o: ["Made-up testimonials", "Actual sales figures from similar shops", "Saying 'everyone buys this'", "Exaggerated reviews"], a: 1, d: "hard", e: "Real, relevant proof builds trust; invented proof destroys it." }
    ],
    m3: [
      { q: "A customer says 'I'll think about it'. The most useful first response is:", o: ["Offer a discount", "Ask what they would want to think through", "Say the offer ends today", "Leave politely"], a: 1, d: "easy", e: "Find the real concern before answering." },
      { q: "An objection usually shows:", o: ["No interest", "Interest with a concern", "Anger", "A lost sale"], a: 1, d: "easy", e: "Objections are questions in disguise." },
      { q: "A busy CFO in a demo most likely wants:", o: ["Every technical detail", "The result and the cost, briefly", "A long story", "A factory tour"], a: 1, d: "medium", e: "Adapt to drivers by being brief and results-focused." },
      { q: "Selling to a large company usually involves:", o: ["One decision maker", "Several stakeholders and a longer cycle", "Instant decisions", "No proof needed"], a: 1, d: "medium", e: "Map who decides and who influences." },
      { q: "A purifier costs ₹12,000 and lasts three years. Roughly how much is that a day?", o: ["₹4", "₹11", "₹33", "₹100"], a: 1, d: "hard", e: "12,000 / 1,095 days ≈ ₹11 a day." }
    ],
    m4: [
      { q: "When should you close?", o: ["At the start", "When buying signals appear and concerns are answered", "Only when the customer asks", "Never directly"], a: 1, d: "easy", e: "Close when the customer is ready." },
      { q: "'Red or silver?' is an example of:", o: ["An assumptive close", "A choice close", "A summary close", "An objection"], a: 1, d: "easy", e: "A choice close offers two good options." },
      { q: "After a demo, follow up within:", o: ["48 hours", "Two weeks", "A month", "Only if they call"], a: 0, d: "medium", e: "Fast, useful follow-up keeps the deal alive." },
      { q: "The most common reason sales are lost is:", o: ["Bad weather", "Poor qualifying, listening or follow-up", "Too many questions", "Low prices"], a: 1, d: "medium", e: "Most losses trace back to the basics." },
      { q: "After a 'no', the best next step is to:", o: ["Argue", "Ask what is holding them back and agree a next step", "Drop the customer", "Lower the price immediately"], a: 1, d: "hard", e: "Stay helpful and keep the door open." }
    ]
  };
  const CATCHUP_QUIZ = { c1: "m1", c2: "m3", c3: "m4" };

  // ---------- Assessment ----------
  const APTITUDE = [
    { area: "numerical", q: "A distributor buys biscuits at ₹40 and sells at ₹46. What is the margin as a percentage of the selling price?", o: ["13%", "15%", "6%", "87%"], a: 0 },
    { area: "numerical", q: "Your monthly target is ₹1,20,000. After 18 days of a 30-day month you have sold ₹72,000. What daily average do you need for the rest of the month?", o: ["₹3,000", "₹4,000", "₹4,800", "₹2,400"], a: 1 },
    { area: "verbal", q: "Choose the word closest in meaning to 'reluctant'.", o: ["Eager", "Hesitant", "Angry", "Certain"], a: 1 },
    { area: "verbal", q: "Persuade is to convince as decline is to:", o: ["Accept", "Refuse", "Argue", "Explain"], a: 1 },
    { area: "logic", q: "What comes next: 3, 6, 12, 24, ...?", o: ["30", "36", "48", "60"], a: 2 },
    { area: "logic", q: "Every kirana store on the list stocks Brand A. Ravi's shop does not stock Brand A. Which must be true?", o: ["Ravi's shop is on the list", "Ravi's shop is not on the list", "Ravi's shop stocks Brand B", "It cannot be known"], a: 1 }
  ];
  // Mini-IPIP (public domain, International Personality Item Pool). r = reverse-keyed.
  const INTERESTS = [
    { t: "Convince a group to back your idea", f: "persuading" },
    { t: "Fix a bike or a broken gadget", f: "things" },
    { t: "Help a friend choose the right phone", f: "helping" },
    { t: "Analyse numbers in a spreadsheet", f: "data" },
    { t: "Negotiate a better price at a market", f: "persuading" },
    { t: "Assemble furniture from instructions", f: "things" },
    { t: "Teach someone a new skill", f: "helping" },
    { t: "Research and compare data for a report", f: "data" },
    { t: "Lead a team at a college fest", f: "persuading" },
    { t: "Work with tools in a workshop", f: "things" },
    { t: "Volunteer at a community event", f: "helping" },
    { t: "Keep records and files in order", f: "data" }
  ];
  const INTEREST_SCALE = ["Dislike a lot", "Dislike a little", "Not sure", "Like a little", "Like a lot"];
  // Rank responses 1 (best) to 4 (worst); ideal gives the expert ranking. show, where given, is the order on screen, so the best answer is not always first.
  const SITUATIONS = [
    { s: "An angry customer at an electronics store says the TV they bought 10 days ago has stopped working.", r: ["Listen fully, apologise for the trouble and start the warranty steps with them right now", "Explain that faults happen and it's the manufacturer's problem", "Give them the service centre number and ask them to call", "Offer a discount on their next purchase to calm them down"], ideal: [1, 4, 3, 2], show: [2, 0, 3, 1] },
    { s: "A kirana store owner says: 'I already stock a competitor's biscuits.'", r: ["Ask what sells well and where your product could fill a gap", "Point out the competitor's flaws", "Offer a small trial pack with a display", "Leave a brochure and come back next month"], ideal: [1, 4, 2, 3] },
    { s: "You work in HR. An employee tells you that their manager shouts at them in meetings, and asks you not to tell anyone.", r: ["Promise to keep it secret and leave it there", "Give them the written complaint procedure and ask them to come back if they wish", "Listen, explain what you can and can't keep private, and agree the next step together", "Go straight to the manager and repeat what the employee said"], ideal: [3, 2, 1, 4] },
    { s: "You run a shift at a warehouse. The packing machine stops at 2 p.m., and 300 orders must leave by 6 p.m.", r: ["Wait for the machine to be repaired, then see how many orders can still go", "Start packing by hand, send the most urgent orders first and tell the delivery team what may be late", "Skip the final checks so that every order leaves on time", "Call the repair team and leave the unpacked orders for the evening shift"], ideal: [3, 1, 4, 2] },
    { s: "As a trainee store manager, you notice a team member arriving late for the third time this week.", r: ["Speak privately, ask what's happening and agree a fix", "Correct them in front of the team", "Report them to the area manager straight away", "Change their shift without discussing it"], ideal: [1, 4, 3, 2], show: [1, 3, 0, 2] }
  ];
  const BASELINE = [
    { skill: "objections", q: "A customer says 'I'll think about it'. What is the most useful first response?", o: ["'This offer ends today.'", "'Of course. What would you want to think through?'", "'I can give you 10% off.'", "'OK, here's my card.'"], a: 1 },
    { skill: "prospecting", q: "Which is the best source of new prospects?", o: ["Random cold calls", "Referrals from satisfied customers", "Social media likes", "Waiting for walk-ins"], a: 1 },
    { skill: "closing", q: "The customer is asking about delivery and colours. What should you do?", o: ["Explain more features", "Suggest the next step and ask for the decision", "Wait for them to ask", "Offer a discount"], a: 1 },
    { skill: "fundamentals", q: "What should come first in a sales conversation?", o: ["The price", "Understanding the customer's need", "The product demo", "The company history"], a: 1 },
    { skill: "buyer", q: "Why do most people buy?", o: ["Because of the salesperson's pitch", "To solve a need, often driven by emotion", "Only because of price", "Because of advertising"], a: 1 }
  ];

  // ---------- Career paths ----------
  // Factor weights sum to 1. Factors are scored 0-100 from the assessment.
  const FACTOR_LABELS = {
    persuading: "Persuading and leading · interests",
    helping: "Helping people · interests",
    things: "Working with things · interests",
    data: "Working with data · interests",
    outgoing: "Talking things through · how you work",
    agreeable: "Effect on people · how you work",
    organised: "A settled plan · how you work",
    calm: "Steady under pressure · how you work",
    open: "Wider possibilities · how you work",
    verbal: "Words · aptitude",
    numerical: "Numbers · aptitude",
    logic: "Logic · aptitude",
    judgement: "Judgement at work · situations"
  };
  const PATHS = [
    { id: "bd", title: "Sales / BD Executive", blurb: "Find and win new customers face to face and on the phone, across products and services.",
      weights: { persuading: .25, outgoing: .20, judgement: .20, helping: .15, verbal: .10, calm: .10 }, track: "selling" },
    { id: "fmcg", title: "FMCG Sales Officer", blurb: "Manage distributors and retailers on a beat, grow secondary sales and shelf share.",
      weights: { numerical: .20, persuading: .15, outgoing: .15, organised: .15, judgement: .15, calm: .10, things: .10 }, track: "distribution" },
    { id: "bank", title: "Bank Relationship Manager", blurb: "Look after a book of bank customers, understand their goals and grow their portfolio over time.",
      weights: { helping: .20, numerical: .20, agreeable: .15, organised: .15, judgement: .15, calm: .15 }, track: "bfsi" },
    { id: "retail", title: "Retail Store Manager (trainee)", blurb: "Run a store floor, lead a team and turn footfall into sales.",
      weights: { organised: .20, judgement: .20, helping: .15, numerical: .15, calm: .15, outgoing: .15 }, track: "retail" },
    { id: "sdr", title: "SDR / Account Executive", blurb: "Open conversations with businesses by phone and email, qualify them and book meetings for larger deals.",
      weights: { verbal: .20, persuading: .20, data: .15, judgement: .15, calm: .15, logic: .15 }, track: "enterprise" }
  ];
  const STRENGTH_TEXT = {
    persuading: "You enjoy persuading and leading",
    helping: "You enjoy helping and guiding people",
    things: "You like working hands-on with things",
    data: "You like working carefully with data",
    outgoing: "You think well in conversation with other people",
    agreeable: "You notice how decisions affect people",
    organised: "You like a settled plan and finishing what you start",
    calm: "You stay steady under pressure",
    open: "You look for new possibilities",
    verbal: "You work well with words",
    numerical: "You are quick with numbers",
    logic: "You reason clearly through problems",
    judgement: "You show good judgement in work situations"
  };

  // ---------- Jobs (seeded partner jobs; company names are fictional) ----------
  const JOBS = [
    { id: "j1", title: "Business Development Executive", company: "Nimbus Edutech (fictional)", city: "Bengaluru", path: "bd", partner: true, salary: "₹4.0–5.5 LPA + incentives",
      skills: ["prospecting", "presentations", "objections", "closing", "fundamentals", "crm"], desc: "Grow admissions partnerships with colleges and coaching centres across Bengaluru. Field and phone selling, weekly targets, CRM reporting." },
    { id: "j2", title: "Sales Executive", company: "Kaveri Home Appliances (fictional)", city: "Bengaluru", path: "bd", partner: true, salary: "₹3.2–4.2 LPA + incentives",
      skills: ["fundamentals", "buyer", "objections", "closing", "presentations", "approach"], desc: "Sell home appliances to dealers and institutional buyers. Demonstrations, dealer visits and follow-up." },
    { id: "j3", title: "FMCG Sales Officer", company: "Annapurna Foods (fictional)", city: "Pune", path: "fmcg", partner: true, salary: "₹3.5–4.5 LPA + TA/DA",
      skills: ["prospecting", "objections", "closing", "fundamentals", "buyer", "crm"], desc: "Manage a beat of 60 retailers and two distributors. Drive secondary sales, visibility and new outlets." },
    { id: "j4", title: "Relationship Manager – Retail Banking", company: "Sahyadri Bank (fictional)", city: "Mumbai", path: "bank", partner: true, salary: "₹4.5–6.0 LPA",
      skills: ["buyer", "qualifying", "presentations", "objections", "closing", "crm"], desc: "Look after a portfolio of retail customers, understand their goals and recommend suitable products." },
    { id: "j5", title: "Store Manager Trainee", company: "UrbanCart Retail (fictional)", city: "Bengaluru", path: "retail", partner: true, salary: "₹3.6–4.8 LPA",
      skills: ["fundamentals", "buyer", "approach", "closing", "objections", "presentations"], desc: "A 12-month programme leading to store manager. Floor sales, team rostering and visual merchandising." },
    { id: "j6", title: "Sales Development Representative", company: "Ledgerly SaaS (fictional)", city: "Hyderabad", path: "sdr", partner: true, salary: "₹5.0–7.0 LPA",
      skills: ["prospecting", "qualifying", "presentations", "objections", "crm", "approach"], desc: "Open conversations with finance teams at mid-size companies by phone and email, and book qualified meetings." },
    { id: "j7", title: "Inside Sales Executive", company: "Tarang Telecom (fictional)", city: "Remote", path: "sdr", partner: false, salary: "₹3.0–4.0 LPA", url: "https://www.example.com/jobs/inside-sales",
      skills: ["approach", "objections", "closing", "fundamentals", "presentations", "crm"], desc: "Phone-based selling of business broadband plans to small firms." },
    { id: "j8", title: "Territory Sales Executive", company: "Greenfield Agro (fictional)", city: "Nashik", path: "fmcg", partner: false, salary: "₹3.0–4.0 LPA", url: "https://www.example.com/jobs/territory-sales",
      skills: ["prospecting", "buyer", "presentations", "closing", "fundamentals", "approach"], desc: "Sell seeds and crop solutions through dealers in Nashik district." }
  ];

  // Student testimonials. Add real quotes only, with each student's permission.
  // { name: "Full name", batch: "MBA 2019–21, CMS Business School", role: "Area Sales Manager, Company", quote: "In their words…", linkedin: "https://www.linkedin.com/in/name" (optional), photo: "assets/testimonials/name.jpg" (optional) }
  const TESTIMONIALS = [
    // From the student's video message, tidied for grammar and shortened.
    { name: "Venkata Rao Mynampati", role: "Business Solutions Specialist, Aspen Global Incorporated, Mauritius", batch: "MBA batch 2009–2011", linkedin: "https://www.linkedin.com/in/venkata-rao-mynampati", video: "assets/testimonials/venkata-rao-mynampati.mp4?v=202612282110", poster: "assets/testimonials/venkata-rao-mynampati.jpg", length: "0:37", line: "The main thing I learned from you is persistence and resilience: not to lose them at any point, and to keep learning.", captions: "assets/testimonials/venkata-rao-mynampati.vtt?v=202612281100", quote: "You really helped me gain knowledge, both personally and professionally. The main thing I learned from you is persistence and resilience: not to lose them at any point, and to keep learning. That helped us really well. Thank you so much." },
    { name: "Manvitha Kassetti", role: "Finance Associate, Dr. Reddy's", batch: "MBA batch 2023–2025", quote: "One of the most valuable learnings I got from Dr. Mahadev is understanding my strengths through my personality assessment. He helped me connect those to my career aspirations and understand how to position myself in the corporate world. I got this clarity through his guidance.", linkedin: "https://www.linkedin.com/in/manvithakassetti", video: "assets/testimonials/manvitha-kassetti.mp4?v=202612282110", poster: "assets/testimonials/manvitha-kassetti.jpg", length: "0:42", line: "He helped me connect my strengths to my career aspirations and understand how to position myself in the corporate world.", captions: "assets/testimonials/manvitha-kassetti.vtt?v=202612281100" },
    { name: "Shyam Sudharsan R", role: "Assistant Sales Manager, IVY Homes", batch: "MBA batch 2023–2025", linkedin: "https://www.linkedin.com/in/shyamsudharsan2019", quote: "One of the biggest things I learned from Mahadev sir is that before choosing a career path, you have to understand yourself. Initially, I was interested in core finance. With his help, I realized that I am people-oriented, empathetic and able to build rapport, so I understood I had to start my career in sales. Even today, whenever I have any confusion in my career, I contact him and seek his guidance.", video: "assets/testimonials/shyam-sudharsan-r.mp4?v=202612282110", poster: "assets/testimonials/shyam-sudharsan-r.jpg", length: "0:52", line: "One of the biggest things I learned from Mahadev sir is that before choosing a career path, you have to understand yourself.", captions: "assets/testimonials/shyam-sudharsan-r.vtt?v=202612281100" },
    { name: "Vikash Sharma", role: "Senior Project Delivery Manager, 66degrees", batch: "MBA batch 2010–2012", quote: "Dr. Mahadev not only taught me about sales and marketing. The most important part was what he taught us: create a bond with the customer and create trust with them, so that you can retain them for a very long time. This has been helping me a lot in my personal life and also my professional life.", line: "The most important part was what he taught us: create a bond with the customer and create trust with them, so that you can retain them for a very long time.", linkedin: "https://www.linkedin.com/in/vikash-sharma-219ab923", video: "assets/testimonials/vikash-sharma.mp4?v=202612282110", poster: "assets/testimonials/vikash-sharma.jpg", length: "0:56", captions: "assets/testimonials/vikash-sharma.vtt?v=202612281740" },
    { name: "Jyoti Gurchan", role: "Account Manager, Cloud Solution Sales, Cyfuture India Private Limited", batch: "MBA batch 2023–2025", quote: "Sir asked us to evaluate ourselves to understand what we actually like, what we need to improve, and what kind of work will actually make us happy. This advice of his has stayed with me. The way I explored and chose my career in sales was shaped by his guidance.", line: "Sir asked us to evaluate ourselves to understand what we actually like, what we need to improve, and what kind of work will actually make us happy.", linkedin: "https://www.linkedin.com/in/jyoti-gurchan", video: "assets/testimonials/jyoti-gurchan.mp4?v=202612282215", poster: "assets/testimonials/jyoti-gurchan.jpg", length: "1:15", captions: "assets/testimonials/jyoti-gurchan.vtt?v=202612282215" },
    { name: "Adithya Shyam Sunder", role: "Customer Success Manager, Color Tokens Inc", batch: "MBA batch 2010–2012", quote: "Mahadev Sir's case studies and marketing assignments took us beyond classroom theories and helped us understand customers and businesses. He guided us to identify our strengths, map our skills to industry and job role expectations, and make informed career choices.", line: "He guided us to identify our strengths, map our skills to industry and job role expectations, and make informed career choices.", linkedin: "https://www.linkedin.com/in/adithya-shyam-sunder", video: "assets/testimonials/adithya-shyam-sunder.mp4?v=202612282230", poster: "assets/testimonials/adithya-shyam-sunder.jpg", length: "0:43", captions: "assets/testimonials/adithya-shyam-sunder.vtt?v=202612282230" },
    { name: "Anup Rai", role: "Executive Manager, PepsiCo", batch: "MBA batch 2011–2013", quote: "He always encouraged us to look at things from different perspectives, rather than simply accepting what was written in the book. You didn't just teach us concepts, you taught us how to think differently.", line: "He always encouraged us to look at things from different perspectives, rather than simply accepting what was written in the book.", linkedin: "https://www.linkedin.com/in/anup-rai-a4648b68", video: "assets/testimonials/anup-rai.mp4?v=202612301745", poster: "assets/testimonials/anup-rai.jpg", length: "1:22", captions: "assets/testimonials/anup-rai.vtt?v=202612301745" },
    { name: "Suhail Panali", role: "Sr. Marketing Manager, ThinkOn", batch: "MBA batch 2014–2016", quote: "Sir has been instrumental in helping me pick the right career path. He helped me understand my skills, my strengths, and gave me a realistic picture of what a career in marketing would look like. Even after 10 years, I still reach out to him today.", line: "He helped me understand my skills, my strengths, and gave me a realistic picture of what a career in marketing would look like.", linkedin: "https://ca.linkedin.com/in/suhail-panali", video: "assets/testimonials/suhail-panali.mp4?v=202612310845", poster: "assets/testimonials/suhail-panali.jpg", length: "0:48", captions: "assets/testimonials/suhail-panali.vtt?v=202612310845" },
    { name: "Rinzing Yangzom", role: "Brand Partnerships and Promotions, multiple US-based brands", batch: "MBA batch 2024–2026", quote: "The one thing that I truly appreciate about him is how he encouraged me to step out of my comfort zone. Being somebody who is naturally reserved, he always encouraged me to express my opinions, put myself out there, and speak up. It has helped me both professionally and personally.", line: "The one thing that I truly appreciate about him is how he encouraged me to step out of my comfort zone.", linkedin: "https://in.linkedin.com/in/rinzing-yangzom", video: "assets/testimonials/rinzing-yangzom.mp4?v=202612310930", poster: "assets/testimonials/rinzing-yangzom.jpg", length: "0:57", captions: "assets/testimonials/rinzing-yangzom.vtt?v=202612310930" },
    { name: "P S S Lohith", role: "Bid Manager, ValueLabs", batch: "MBA batch 2014–2016", quote: "The art of storytelling is what I've learned from Dr. Mahadev sir. I have never thought that marketing is so interesting until I have been a student of you. It is helping me in my corporate journey every day.", line: "The art of storytelling is what I've learned from Dr. Mahadev sir.", linkedin: "https://www.linkedin.com/in/psslohith", video: "assets/testimonials/lohith.mp4?v=202701020841", poster: "assets/testimonials/lohith.jpg", length: "1:38", captions: "assets/testimonials/lohith.vtt?v=202701020841" }
  ];

  const TOUR = [
    { icon: "🧭", title: "Welcome to ProvenPath", text: "We take you from 'which sales job is right for me?' to 'I've applied for it, with proof of skill'." },
    { icon: "🎯", title: "Know where you fit", text: "A 20-minute career-fit assessment recommends a sales path, shows exactly why, and suggests the job it leads to. Any path can still be chosen." },
    { icon: "🗓️", title: "Learn only what you need", text: "Your week-by-week plan is built from your skills, goal date and study time. Strong results let you skip ahead; weak ones add a short catch-up." },
    { icon: "🎥", title: "Practise with an AI coach", text: "Short video lessons with captions and a transcript. Pause any lesson to ask a doubt, by text or face to face with the presenter." },
    { icon: "📈", title: "Watch your readiness grow", text: "A live job-readiness score tracks the job you were matched to, and shows exactly how it is made." },
    { icon: "✅", title: "Apply with proof of skill", text: "Verifiable certificates, a resume that updates itself, best-fit jobs, AI resume tailoring and an application tracker." }
  ];

  return { SKILLS, TRACKS, PRESENTERS, MODULES, LESSONS, CATCHUP_FOR, PRACTICE, CAPSTONE, QUIZ, CATCHUP_QUIZ,
    APTITUDE, INTERESTS, INTEREST_SCALE, SITUATIONS, BASELINE,
    FACTOR_LABELS, PATHS, STRENGTH_TEXT, JOBS, TOUR, TESTIMONIALS };
})();
