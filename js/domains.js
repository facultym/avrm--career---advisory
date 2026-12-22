/* ProvenPath — career domains beyond sales: domains, roles, skills, starter courses, quizzes and jobs.
   Loaded after data.js; extends window.PP_DATA. All content is draft for AVRM's review. */
(function (D) {
  // ---------- Domains ----------
  D.DOMAINS = [
    { id: "sales", title: "Sales", blurb: "Win and grow customers: consultative selling, distribution, enterprise and tech sales, retail, and banking and financial services sales." },
    { id: "marketing", title: "Marketing", blurb: "Brands, digital campaigns and market research that shape what people buy." },
    { id: "finance", title: "Finance", blurb: "Corporate finance, equity and portfolio markets, risk management, credit appraisal and accounting." },
    { id: "bfsi", title: "Banking and Financial Services", blurb: "Relationship banking, credit, insurance and wealth." },
    { id: "hr", title: "Human Resources", blurb: "Hiring, people development and employee relations." },
    { id: "operations", title: "Operations and Supply Chain", blurb: "Processes, supply chains, inventory and quality." },
    { id: "analytics", title: "Business Analytics", blurb: "Turning data into decisions with Excel, SQL, statistics and dashboards." },
    { id: "consulting", title: "Consulting and Strategy", blurb: "Structured problem solving and advice for business leaders." },
    { id: "product", title: "Product Management", blurb: "Deciding what to build, for whom and why, in tech and digital businesses." }
  ];

  // ---------- Skills ----------
  Object.assign(D.SKILLS, {
    dist_channels: "Channel structure and design",
    dist_norms: "Channel norms: beat plans, SKUs and schemes",
    dist_eval: "Channel pricing and performance evaluation",
    ent_solution: "Solution selling to technology buyers",
    ent_presales: "Pre-sales discovery and demos",
    ent_deals: "Complex deals, RFPs and the sales tech stack",
    ret_merch: "Merchandise and category management",
    ret_vm: "Visual merchandising and store layout",
    ret_ops: "Retail maths and store performance",
    mbfs_products: "Retail banking products and processes",
    mbfs_planning: "Financial planning and asset allocation",
    mbfs_selling: "Selling financial products and managing channels",
    mkt_stp: "Segmentation, targeting and positioning",
    mkt_brand: "Brand management",
    mkt_digital: "Digital marketing",
    mkt_research: "Market research",
    fin_statements: "Financial statements",
    fin_valuation: "Valuation and modelling",
    fin_budget: "Budgeting and costing",
    fin_markets: "Equity markets and research",
    fin_portfolio: "Portfolio management",
    fin_risk: "Risk management",
    fin_accounting: "Accounting and financial reporting",
    bfsi_products: "Banking and financial products",
    bfsi_credit: "Credit appraisal",
    bfsi_compliance: "Compliance and KYC",
    hr_talent: "Talent acquisition",
    hr_ld: "Learning and development",
    hr_er: "Employee relations",
    ops_process: "Process improvement",
    ops_scm: "Supply chain planning",
    ops_inventory: "Inventory management",
    ana_data: "Data handling (Excel and SQL)",
    ana_stats: "Statistics for business",
    ana_viz: "Dashboards and data storytelling",
    con_problem: "Structured problem solving",
    con_research: "Business research",
    con_present: "Executive communication",
    prod_discovery: "User research and discovery",
    prod_roadmap: "Prioritisation and roadmaps",
    prod_metrics: "Product metrics",
    ess_resume: "Resume and personal branding",
    ess_interview: "Interview skills",
    ess_comm: "Business communication"
  });
  D.SKILL_DOMAIN = {};
  const SALES_SKILLS = ["fundamentals", "mindset", "buyer", "approach", "prospecting", "qualifying", "presentations", "objections", "closing", "crm"];
  SALES_SKILLS.forEach(k => D.SKILL_DOMAIN[k] = "sales");
  Object.keys(D.SKILLS).forEach(k => {
    const pre = k.split("_")[0];
    const map = { dist: "sales", ent: "sales", ret: "sales", mbfs: "bfsi", mkt: "marketing", fin: "finance", bfsi: "bfsi", hr: "hr", ops: "operations", ana: "analytics", con: "consulting", prod: "product", ess: "essentials" };
    if (map[pre] && k.includes("_")) D.SKILL_DOMAIN[k] = map[pre];
  });

  // ---------- Tracks (courses), each in a domain ----------
  D.TRACKS = [
    { id: "essentials", domain: "all", title: "Career Essentials", status: "live", blurb: "Resume, interviews and business communication: what every MBA role asks for." },
    { id: "selling", domain: "sales", title: "Selling Skills", status: "live", blurb: "Consultative, relationship-based selling: why people buy, prospecting and persuasion, presenting to different customers, handling objections, closing and demonstrations." },
    { id: "distribution", domain: "sales", title: "Distribution Management", status: "live", blurb: "Channel structure and design, selecting channel partners, channel pricing, beat plans and SKU management, and evaluating channel performance, for FMCG, IT, durables, apparel and banking." },
    { id: "enterprise", domain: "sales", title: "Enterprise Sales", status: "live", blurb: "Technology and SaaS sales: solution selling, ICPs and pre-sales discovery, demos, technical objections and RFPs, multi-stakeholder deals and the sales tech stack." },
    { id: "retail", domain: "sales", title: "Retail Management", status: "live", blurb: "Retail formats, merchandise and category management, retail maths (GMROI, sales per sq ft), visual merchandising, shrinkage control and store team leadership." },
    { id: "mkt-found", domain: "marketing", title: "Marketing Foundations", status: "live", blurb: "STP, brand building and digital marketing basics." },
    { id: "digital", domain: "marketing", title: "Digital Marketing in Practice", status: "soon", blurb: "Search, social, performance campaigns and marketing analytics." },
    { id: "brand", domain: "marketing", title: "Brand Management", status: "soon", blurb: "Brand architecture, equity and positioning over time." },
    { id: "fin-found", domain: "finance", title: "Finance Foundations", status: "live", blurb: "Reading financial statements, valuation basics and budgeting." },
    { id: "fin-markets", domain: "finance", title: "Markets, Risk and Accounting", status: "live", blurb: "Equity research, portfolio management, risk and financial reporting." },
    { id: "fin-model", domain: "finance", title: "Financial Modelling and Valuation", status: "soon", blurb: "Three-statement models, DCF and comparables in Excel." },
    { id: "bfsi-found", domain: "bfsi", title: "Banking Foundations", status: "live", blurb: "Banking products, credit appraisal and compliance." },
    { id: "bfsi", domain: "bfsi", title: "Marketing of Banking and Financial Services", status: "live", blurb: "Retail banking products and processes, financial planning and asset allocation, SPANCO selling, and managing DSA and agent channels." },
    { id: "hr-found", domain: "hr", title: "HR Foundations", status: "live", blurb: "Hiring, learning and development, and employee relations." },
    { id: "hr-analytics", domain: "hr", title: "HR Analytics and Compensation", status: "soon", blurb: "People data, pay structures and performance systems." },
    { id: "ops-found", domain: "operations", title: "Operations Foundations", status: "live", blurb: "Process improvement, supply chain planning and inventory." },
    { id: "scm", domain: "operations", title: "Supply Chain and Logistics", status: "soon", blurb: "Network design, logistics, procurement and S&OP." },
    { id: "ana-found", domain: "analytics", title: "Analytics Foundations", status: "live", blurb: "Data handling, business statistics and dashboards." },
    { id: "ana-ml", domain: "analytics", title: "Business Analytics and AI/ML", status: "soon", blurb: "Predictive models and AI tools for business decisions." },
    { id: "con-found", domain: "consulting", title: "Consulting Foundations", status: "live", blurb: "Structured problem solving, research and executive communication." },
    { id: "case", domain: "consulting", title: "Case Interview Bootcamp", status: "soon", blurb: "Guesstimates, frameworks and mock cases." },
    { id: "prod-found", domain: "product", title: "Product Management Foundations", status: "live", blurb: "Discovery, prioritisation and product metrics." },
    { id: "prod-growth", domain: "product", title: "Growth and Product Analytics", status: "soon", blurb: "Funnels, experiments and retention." }
  ];

  // Existing Selling Skills modules belong to the selling track.
  D.MODULES.forEach(m => m.track = "selling");

  // ---------- Starter courses: one module of three lessons per track ----------
  const L = (title, skills, presenter, summary, takeaway, example, scenes) => ({ title, skills, presenter, summary, takeaway, example, scenes: scenes.map(([t, p, s]) => ({ title: t, points: p, script: s })) });
  const COURSES = {
    essentials: { title: "Module · Getting hired", lessons: {
      e1: L("A resume that gets shortlisted", ["ess_resume"], "katya",
        "How recruiters read a resume in under a minute, and how to make yours show what you can do.",
        "Lead with results, match the job description, and keep every line true.",
        "An MBA student in Pune moved her live project to the top of her resume for an analytics role and got three shortlists in a week.",
        [["How recruiters read", ["About 30 seconds per resume", "Headline, latest role, skills", "Numbers catch the eye"], "Recruiters often spend under a minute on a resume. They look at your headline, your most recent experience and your skills. Numbers catch the eye, so show results wherever you can."],
         ["Write results, not duties", ["Action verb + task + result", "Quantify where honest", "Cut anything vague"], "Write each line as an action, the task and the result. Instead of 'responsible for social media', write 'grew the club's Instagram followers from 800 to 2,400 in one semester'. Only use numbers you can explain in an interview."],
         ["Match each job", ["Read the job description", "Mirror its key skills", "One page for freshers"], "Tailor your resume for each job. An MBA student in Pune moved her live project to the top for an analytics role and got three shortlists in a week. Keep it to one page if you are a fresher."]]),
      e2: L("Interviews that go well", ["ess_interview"], "graham",
        "Preparing for HR, technical and managerial rounds, and answering with the STAR method.",
        "Prepare stories, not scripts: situation, task, action, result.",
        "A candidate in Hyderabad answered 'tell me about a failure' with a STAR story about a missed fest sponsor, and what she changed after.",
        [["Know the rounds", ["HR round: fit and motivation", "Technical or functional round", "Managerial round: judgement"], "Most MBA hiring has an HR round about fit and motivation, a functional round on your domain, and a managerial round about judgement. Prepare for each separately."],
         ["The STAR method", ["Situation", "Task", "Action", "Result"], "Answer behavioural questions with STAR: the situation, your task, the action you took and the result. A candidate in Hyderabad answered 'tell me about a failure' with a STAR story about a missed fest sponsor, and what she changed after."],
         ["Before and after", ["Research the company", "Prepare three questions", "Send a short thank-you"], "Research the company's products and news. Prepare three thoughtful questions to ask. After the interview, send a short thank-you note that repeats one point you discussed."]]),
      e3: L("Communicating at work", ["ess_comm"], "katya",
        "Clear emails, short updates and speaking up in meetings.",
        "Lead with the point, keep it short, and close with the next step.",
        "A management trainee in Chennai started every email to her manager with one line saying what she needed, and replies became faster.",
        [["Lead with the point", ["Say what you need first", "Then the context", "Then the details"], "In business writing, lead with the point. A management trainee in Chennai started every email with one line saying what she needed, and replies came faster."],
         ["Short updates", ["What's done", "What's next", "What's blocked"], "A good status update has three parts: what is done, what is next, and what is blocked. Managers love updates they can read in ten seconds."],
         ["Speaking in meetings", ["Prepare one point", "Build on others", "Close with a next step"], "In meetings, prepare one useful point, build on what others say, and help close with a clear next step and an owner."]])
    }, quiz: [
      { q: "What should a resume line focus on?", o: ["Duties", "Actions and results", "Hobbies", "Long paragraphs"], a: 1, d: "easy", e: "Results show what you can do." },
      { q: "STAR stands for:", o: ["Skill, Talent, Ability, Result", "Situation, Task, Action, Result", "Start, Try, Act, Repeat", "Story, Theme, Answer, Review"], a: 1, d: "easy", e: "Situation, task, action, result." },
      { q: "A good status update covers:", o: ["Only problems", "Done, next and blocked", "Everything you did", "Only good news"], a: 1, d: "medium", e: "Three parts, readable in seconds." },
      { q: "When should you tailor your resume?", o: ["Never", "Once a year", "For each job you apply to", "Only for interviews"], a: 2, d: "medium", e: "Mirror the job's key skills." },
      { q: "Which number is fine to put on a resume?", o: ["One you can explain in the interview", "An impressive estimate", "A rounded-up guess", "Your friend's result"], a: 0, d: "hard", e: "Every line must be true and explainable." }
    ] },
    "mkt-found": { title: "Module · Marketing basics", lessons: {
      k1: L("Segmentation, targeting and positioning", ["mkt_stp"], "katya",
        "Choosing who to serve and how to stand out in their minds.",
        "Not everyone is your customer. Choose a segment, then own a clear position.",
        "A Bengaluru coffee brand targeted young professionals who want café taste at home, and positioned itself as 'café coffee in 2 minutes'.",
        [["Segmentation", ["Split the market by needs", "Demographic, behavioural, psychographic", "Segments must be reachable"], "Segmentation means dividing a market into groups with similar needs. You can segment by age and income, by behaviour, or by lifestyle. A useful segment is one you can actually reach."],
         ["Targeting", ["Pick segments you can win", "Size and growth", "Fit with your strengths"], "Targeting means choosing the segments you can serve best. A Bengaluru coffee brand chose young professionals who want café taste at home, a growing segment that fitted its strengths."],
         ["Positioning", ["One clear idea", "Different from competitors", "Proven by the product"], "Positioning is the one idea you want to own in the customer's mind. The coffee brand chose 'café coffee in 2 minutes'. Every ad, pack and price then has to prove that idea."]]),
      k2: L("Building a brand", ["mkt_brand"], "graham",
        "What a brand is, how brand equity builds, and how to keep a brand consistent.",
        "A brand is a promise kept, again and again.",
        "Amul's daily topical ads have kept one consistent voice for decades.",
        [["What a brand is", ["A promise to customers", "Name, look and voice", "Lives in people's minds"], "A brand is more than a logo. It is a promise to customers, carried by a name, a look and a voice, and it lives in people's minds."],
         ["Brand equity", ["Awareness", "Associations", "Loyalty"], "Brand equity is the extra value a brand adds. It grows from awareness, from strong and positive associations, and from loyalty that makes customers come back."],
         ["Consistency", ["Same promise everywhere", "Adapt the message, not the soul", "Measure brand health"], "Strong brands are consistent. Amul's topical ads change every day, but the voice and the promise have stayed the same for decades."]]),
      k3: L("Digital marketing basics", ["mkt_digital", "mkt_research"], "katya",
        "The digital funnel, key channels and measuring what works.",
        "Pick the channel your customer uses, and measure every rupee.",
        "A Jaipur handicrafts seller tested two Instagram ads for a week and moved the budget to the one with half the cost per sale.",
        [["The funnel", ["Awareness", "Consideration", "Conversion", "Loyalty"], "Digital marketing follows a funnel: awareness, consideration, conversion and loyalty. Each stage needs different content and different measures."],
         ["Channels", ["Search: people looking for you", "Social: people discovering you", "Email and WhatsApp: people who know you"], "Search reaches people already looking for you. Social media helps people discover you. Email and WhatsApp keep in touch with people who already know you."],
         ["Measure and test", ["Cost per lead and per sale", "A/B test one change", "Move budget to what works"], "Measure cost per lead and cost per sale. A Jaipur handicrafts seller tested two Instagram ads for a week and moved the budget to the one with half the cost per sale."]])
    }, quiz: [
      { q: "Positioning is:", o: ["The price", "The one idea you want to own in customers' minds", "The shelf location", "The ad budget"], a: 1, d: "easy", e: "A clear, different idea." },
      { q: "Which is a behavioural segment?", o: ["Age 25–34", "People who buy online every week", "People in Pune", "Income above ₹10 lakh"], a: 1, d: "easy", e: "Behaviour describes what people do." },
      { q: "Brand equity grows from:", o: ["Awareness, associations and loyalty", "Only discounts", "A new logo", "More products"], a: 0, d: "medium", e: "The three building blocks." },
      { q: "Which channel best reaches people already looking for your product?", o: ["Search", "Print", "Billboards", "Cold calls"], a: 0, d: "medium", e: "Search captures existing demand." },
      { q: "Ad A costs ₹200 per sale, ad B ₹400. With a fixed budget you should:", o: ["Split evenly", "Move budget toward A and keep testing", "Stop both", "Move budget to B"], a: 1, d: "hard", e: "Shift to what works, keep testing." }
    ] },
    distribution: { title: "Module · Distribution management", lessons: {
      d1: L("Why distribute through intermediaries", ["dist_channels"], "graham",
        "Channel structure, the participants in a channel, and how channels behave.",
        "Intermediaries exist because they reach, stock and serve customers more cheaply than you can alone.",
        "A Bengaluru snacks brand reached 9,000 kirana stores in a year through 14 distributors, something its own sales team could not have done.",
        [["Why intermediaries", ["Reach and coverage", "Stock and credit", "Lower cost to serve"], "Companies use intermediaries because distributors, wholesalers and retailers reach more customers, hold stock, extend credit and serve small outlets at a lower cost. A Bengaluru snacks brand reached 9,000 kirana stores in a year through 14 distributors."],
         ["Channel structure", ["Direct, one-level, two-level", "Facilitating agencies", "Electronic and franchise channels"], "Channels can be direct, or have one or more levels: company, distributor, wholesaler, retailer. Facilitating agencies such as transporters, banks and warehouses help without taking ownership. E-commerce and franchise channels are channels too."],
         ["Channel behaviour", ["Conflict", "Power", "Roles and communication"], "Channels are relationships. Conflict arises over margins, territories and targets; power comes from rewards, expertise and brand pull. Clear roles and regular communication keep a channel working."]]),
      d2: L("Designing the marketing channel", ["dist_channels"], "katya",
        "Channel design decisions, and how to find, select and secure channel members.",
        "Design the channel from the customer backwards, then pick partners against clear criteria.",
        "A consumer durables company in Kochi chose a smaller distributor with a strong service team over a larger one, and after-sales complaints fell.",
        [["What channel design is", ["New market or product", "Gaps in coverage", "Who decides"], "Channel design is deciding how products reach customers when entering a new market, launching a product or fixing gaps in coverage. Sales, marketing and leadership all take part."],
         ["Phases of design", ["Set objectives", "Specify tasks", "Evaluate alternatives"], "Start with distribution objectives, list the tasks the channel must do, such as stocking, credit and service, then compare channel structures on cost, control and coverage."],
         ["Selecting partners", ["Find prospects", "Apply criteria", "Secure them"], "Find prospective members through field visits, trade references and associations. Judge them on credit standing, sales strength, reach, infrastructure and attitude. A Kochi durables firm picked a smaller distributor with a strong service team, and complaints fell."]]),
      d3: L("Product and pricing in the channel", ["dist_eval"], "graham",
        "New product launches, the product life cycle and channel pricing.",
        "Every rupee of channel margin must pay for a job the channel does.",
        "An apparel brand moved a slow line to outlet stores at the end of the season instead of discounting it in its main dealers.",
        [["Launching through the channel", ["Brief partners early", "Launch schemes", "Feedback loop"], "A launch succeeds when partners understand and believe in the product. Brief them early, support the launch with schemes, and collect feedback from the market."],
         ["The life cycle", ["Introduction: selective", "Growth: widen", "Maturity and decline: efficiency"], "Channel needs change over the product life cycle: selective outlets at introduction, wider coverage in growth, efficiency in maturity, and clearing stock in decline, as an apparel brand did through outlet stores."],
         ["Channel pricing", ["Price structure from MRP to company", "Trade discounts and margins", "Avoid price undercutting"], "The channel price structure runs from MRP down through retailer and distributor margins to the company's net price. Discounts should reward real work and keep partners from undercutting each other."]]),
      d4: L("Channel management norms", ["dist_norms"], "katya",
        "Beat plans, SKU management, stock monitoring, schemes and reporting.",
        "Run the channel on a rhythm: the same beat, the same checks, every week.",
        "A sales officer in Lucknow cut out-of-stocks by half by checking the top 10 SKUs in every outlet on each beat.",
        [["Beat plans", ["Fixed outlets per day", "Visit frequency", "Route efficiency"], "A beat plan fixes which outlets are visited on which day and how often, so every outlet is served and the route is efficient."],
         ["SKUs and stock", ["Focus SKUs", "Stock norms in days", "Avoid out-of-stocks and expiry"], "Track stock in days of sales for the key SKUs at distributor and outlet. A sales officer in Lucknow halved out-of-stocks by checking the top 10 SKUs on each beat."],
         ["Schemes, visibility and reporting", ["Channel incentive schemes", "Brand visibility at the outlet", "Daily and weekly reports"], "Use incentive schemes to drive specific goals, keep the brand visible at the outlet, and report sales, coverage and stock daily so problems are fixed fast."]]),
      d5: L("Evaluating channel performance", ["dist_eval"], "graham",
        "Distributor ROI, appraisal, audits and territory redesign.",
        "A distributor who doesn't earn a fair return will not grow your business for long.",
        "A Pune FMCG company redrew two territories after its review showed one distributor earning a 9% ROI and another 31%.",
        [["Distributor ROI", ["Investment: stock, credit, vehicles", "Earnings: margin minus costs", "Fair and sustainable"], "Distributor ROI compares what a distributor earns, margin less costs, with what they invest in stock, credit and vehicles. A partner earning too little will cut service."],
         ["Appraisal", ["Sales vs target", "Coverage and service", "Monitoring vs periodic review"], "Separate day-to-day monitoring from a periodic performance review against sales, coverage, stock, service and payment discipline. A channel audit looks at all of these together."],
         ["Acting on results", ["Coach or replace", "Redesign territories", "Share the findings"], "Use the review to coach, reward or replace partners, and to redesign territories. A Pune FMCG company redrew two territories after seeing distributor ROIs of 9% and 31%."]])
    }, quiz: [
      { q: "The main reason to sell through distributors is:", o: ["To avoid customers", "Wider reach and lower cost to serve", "Higher MRP", "Less paperwork"], a: 1, d: "easy", e: "Reach and cost." },
      { q: "A beat plan decides:", o: ["The product price", "Which outlets are visited on which day", "The brand logo", "The distributor's salary"], a: 1, d: "easy", e: "Coverage rhythm." },
      { q: "When selecting a channel partner, which matters most?", o: ["Their shop size only", "Credit standing, reach, infrastructure and attitude", "Their family name", "Whoever applies first"], a: 1, d: "medium", e: "Use clear criteria." },
      { q: "In the decline stage of a product, the channel focus is usually:", o: ["Wider coverage", "Clearing stock efficiently", "Raising margins", "New distributors"], a: 1, d: "medium", e: "Efficiency and clearance." },
      { q: "A distributor's ROI is far below others in the region. First you should:", o: ["Cut their margin", "Review their costs and territory and fix the cause", "Ignore it", "Add more SKUs"], a: 1, d: "hard", e: "Diagnose before acting." }
    ] },
    enterprise: { title: "Module · Enterprise and technology sales", lessons: {
      n1: L("Solution selling and the tech buyer", ["ent_solution"], "katya",
        "Solution selling vs product selling, the SaaS sales lifecycle and tech buying committees.",
        "Sell the business outcome and its value, not the feature list.",
        "A SaaS seller in Bengaluru won a logistics client by showing the cost of late deliveries, not the software's features.",
        [["Solution vs product selling", ["Start from the problem", "Quantify value", "TCO and ROI"], "Solution selling starts with the customer's business problem and shows the value of solving it, using total cost of ownership and return on investment. A Bengaluru SaaS seller won a logistics client by pricing the cost of late deliveries."],
         ["The SaaS sales lifecycle", ["Marketing → SDR → AE", "Pre-sales", "Post-sales and renewal"], "In tech sales, marketing creates leads, SDRs qualify them, account executives run the deal with pre-sales support, and post-sales teams drive adoption and renewal."],
         ["The buying committee", ["CIO and CTO", "Business heads", "Procurement and security"], "Technology is bought by a committee: CIOs and CTOs, business heads who own the problem, procurement and security. Map each person's goals along the buyer journey."]]),
      n2: L("Prospecting, qualification and discovery", ["ent_presales"], "graham",
        "Ideal customer profiles, prospecting tools, qualification and pre-sales discovery calls.",
        "Spend your time on accounts that fit, and discover before you pitch.",
        "An SDR in Pune doubled meetings booked by targeting only firms with 200 to 1,000 staff and a finance team using spreadsheets.",
        [["Ideal customer profile", ["Industry, size, tech used", "Trigger events", "Who feels the pain"], "An ideal customer profile describes the companies most likely to buy: industry, size, current tools and trigger events. An SDR in Pune doubled meetings by focusing on firms that fit."],
         ["Prospecting tools", ["LinkedIn Sales Navigator", "Data tools like Apollo or ZoomInfo", "Personalised outreach"], "Tools such as LinkedIn Sales Navigator and contact databases help find the right people. Outreach works when it is short and specific to the prospect."],
         ["Discovery calls", ["Business questions", "Technical questions", "Qualify with a framework"], "Discovery asks about business goals and pain, then about systems, integrations and constraints. Frameworks such as BANT or MEDDIC help decide whether to pursue the deal."]]),
      n3: L("Solution mapping and demos", ["ent_presales"], "katya",
        "Value propositions, demo narratives and working with pre-sales engineers.",
        "A good demo tells the customer's story, not a tour of every screen.",
        "A pre-sales consultant in Hyderabad rebuilt a demo around the client's own month-end close, and the CFO asked for a proposal the same day.",
        [["Value proposition", ["Problem, solution, proof", "In the customer's words", "Quantified outcome"], "Map what you learned in discovery to the parts of your solution that solve it, with proof and a measurable outcome."],
         ["The demo narrative", ["Start with their situation", "Show three moments that matter", "End with the outcome"], "Build the demo around the customer's situation, show the few moments that matter, and close on the outcome. A pre-sales consultant in Hyderabad built a demo around the client's own month-end close."],
         ["Working with pre-sales", ["Brief the engineer", "Agree who answers what", "Practise and get feedback"], "AEs and pre-sales engineers must plan together: brief on the client, divide the questions, and rehearse. Tools like Zoom, Loom and demo platforms help run and share demos."]]),
      n4: L("Technical objections and complex deals", ["ent_deals"], "graham",
        "Security and implementation objections, RFPs, procurement and multi-stakeholder closing.",
        "Complex deals close on a mutual plan that every stakeholder has agreed.",
        "An account executive in Gurugram closed a bank deal after agreeing a 90-day plan covering InfoSec review, legal and a pilot.",
        [["Technical objections", ["Performance and security", "Implementation timelines", "Bring the expert"], "Expect objections on performance, data security and implementation time. Answer with evidence and bring the right expert into the conversation."],
         ["RFPs and InfoSec", ["Answer precisely", "Security checklists", "Compliance documents"], "Large buyers run RFPs and security questionnaires. Answer precisely and honestly, and keep a library of approved answers and compliance documents."],
         ["Closing multi-stakeholder deals", ["Mutual action plan", "Legal, procurement and SLAs", "Cross-functional team"], "Agree a mutual action plan with dates for each step: security review, legal, SLAs and procurement. An AE in Gurugram closed a bank deal with a 90-day plan."]]),
      n5: L("Sales tools, metrics and career roadmap", ["ent_deals"], "katya",
        "The sales tech stack, tech sales metrics, roles, and building a go-to-market plan.",
        "Measure the pipeline honestly; it's how you forecast and how you grow.",
        "A SaaS team in Chennai cut its sales cycle from 70 to 52 days after tracking deal velocity stage by stage in its CRM.",
        [["The sales tech stack", ["CRM such as Salesforce or HubSpot", "Proposal and demo tools", "Forecast dashboards"], "Tech sales teams run on a CRM, proposal and demo tools, and forecasting dashboards. Keep the CRM current: it is the team's shared memory."],
         ["Key metrics", ["CAC", "Churn", "Deal velocity"], "Customer acquisition cost, churn and deal velocity show the health of a sales engine. A Chennai SaaS team cut its sales cycle from 70 to 52 days by tracking velocity stage by stage."],
         ["Roles and a go-to-market plan", ["SDR, AE, pre-sales, solutions architect", "Target segment and message", "Pipeline targets"], "Careers run from SDR to AE, pre-sales consultant and solutions architect. A go-to-market plan states the target segment, message, channels and pipeline needed to hit the number."]])
    }, quiz: [
      { q: "Solution selling starts with:", o: ["The feature list", "The customer's business problem", "The discount", "The contract"], a: 1, d: "easy", e: "Problem first." },
      { q: "An ideal customer profile helps you:", o: ["Design the logo", "Focus on accounts most likely to buy", "Set salaries", "Write code"], a: 1, d: "easy", e: "Focus." },
      { q: "A strong demo:", o: ["Shows every screen", "Follows the customer's situation and outcome", "Avoids questions", "Lasts two hours"], a: 1, d: "medium", e: "Tell their story." },
      { q: "CAC stands for:", o: ["Customer acquisition cost", "Cash and credit", "Contract approval cycle", "Customer account code"], a: 0, d: "medium", e: "Cost to win a customer." },
      { q: "A deal has stalled with security, legal and procurement all involved. Best next step:", o: ["Offer a bigger discount", "Agree a mutual action plan with each stakeholder", "Wait for them", "Escalate to their CEO immediately"], a: 1, d: "hard", e: "Plan the path to close together." }
    ] },
    retail: { title: "Module · Retail management", lessons: {
      r1: L("Merchandising and retail pricing", ["ret_merch"], "katya",
        "Assortment planning, markups and markdowns, vendor negotiation, pricing psychology and promotions.",
        "Carry what your customers want, priced so it sells at a profit.",
        "A Jaipur apparel store cut slow sizes from its assortment and used planned markdowns, and full-price sell-through rose.",
        [["Assortment planning", ["Breadth and depth", "Match the local customer", "Vendor negotiations"], "Assortment planning decides how many categories, brands and sizes to carry and how deep. Negotiate vendor terms on margin, returns and delivery. A Jaipur store cut slow sizes and sold more at full price."],
         ["Markups and markdowns", ["Initial markup", "Planned markdowns", "Protect margin"], "Set an initial markup that covers costs and profit, and plan markdowns for slow or seasonal stock rather than panic discounting."],
         ["Pricing and promotions", ["Price points and psychology", "Promotional calendar", "Measure the uplift"], "Use clear price points, plan promotions on a calendar, and measure whether each promotion brought extra sales or only gave away margin."]]),
      r2: L("Retail maths and store profitability", ["ret_ops"], "graham",
        "GMROI, sales per square foot, average transaction value, P&L and shrinkage control.",
        "Know your store's numbers well enough to explain any change.",
        "A store manager in Indore found that shrinkage in one section came from receiving errors, not theft, and fixed the process.",
        [["Key retail metrics", ["GMROI", "Sales per square foot", "Average transaction value"], "GMROI shows gross margin earned for each rupee invested in stock. Sales per square foot measures space productivity, and average transaction value shows how much each customer spends."],
         ["Store P&L", ["Sales and gross margin", "Staff, rent and utilities", "Margin contribution"], "A store P&L takes sales and gross margin, then subtracts staff, rent, utilities and other costs. Managers control labour budgets and operating costs to protect contribution."],
         ["Shrinkage and loss prevention", ["Theft, damage, errors", "Inventory audits", "Process controls"], "Shrinkage is stock lost to theft, damage or errors. Regular audits and controls find the cause; an Indore store manager traced one section's loss to receiving errors."]]),
      r3: L("Category management and inventory", ["ret_merch"], "katya",
        "Category roles, product life cycles, vendor terms for shelf space, and open-to-buy budgets.",
        "Manage each category like a small business with its own goals.",
        "A category executive in Bengaluru used open-to-buy to delay a festive order by two weeks and avoided ₹18 lakh of excess stock.",
        [["Category management", ["Category role and goals", "Analyse product performance", "Life cycle decisions"], "Category management treats each category as a business with a role, such as traffic builder or profit maker, and reviews product performance to add, keep or drop items."],
         ["Vendors and shelf space", ["Negotiate terms", "Space to sales", "Joint promotions"], "Shelf space is valuable. Negotiate terms with vendors, give space in line with sales and margin, and plan joint promotions."],
         ["Open-to-buy", ["Planned sales and stock", "Budget for purchases", "Balance against forecasts"], "An open-to-buy budget shows how much stock can still be bought in a period, based on planned sales and stock. A Bengaluru category executive used it to avoid ₹18 lakh of excess festive stock."]]),
      r4: L("Visual merchandising", ["ret_vm"], "graham",
        "Store layouts, product placement, window displays, planograms and footfall heat-maps.",
        "Design the store so customers find, see and pick up what you want to sell.",
        "A Chennai electronics store moved accessories next to the billing counter and add-on sales rose by a fifth.",
        [["Store layout", ["Grid, loop or free-flow", "Decompression zone", "Path past key categories"], "The layout guides how customers move. Leave space at the entrance, then lead customers past key categories. Heat-maps of foot traffic show where they actually go."],
         ["Product placement and planograms", ["Eye level sells", "Planograms for consistency", "Impulse items near billing"], "Planograms specify where each product sits on a shelf. Eye-level placement sells more, and impulse items belong near the billing counter, as a Chennai electronics store found."],
         ["Windows and displays", ["Tell one story", "Change with the season", "Measure footfall conversion"], "Windows and displays should tell one clear story, change with seasons and campaigns, and be judged by how many passers-by come in and buy."]]),
      r5: L("Leading the store team", ["ret_ops"], "katya",
        "Staff scheduling, performance KPIs and developing sales associates.",
        "Put the right people on the floor at the right hours, and coach them every day.",
        "A store manager in Hyderabad shifted two associates to the evening peak and conversion rose from 18% to 23%.",
        [["Workforce scheduling", ["Staff to footfall peaks", "Labour laws", "Seasonal demand"], "Build rosters around peak footfall hours, labour laws and seasonal demand. A Hyderabad manager moved two associates to the evening peak and conversion rose."],
         ["Performance KPIs", ["Conversion rate", "Upsell percentage", "Items per transaction"], "Set and track targets such as conversion rate, upsell percentage and items per transaction, and share them with the team daily."],
         ["Developing associates", ["Recruit and onboard well", "Regular reviews", "Train in service and conflict handling"], "Recruit for attitude, onboard properly, review performance regularly, and train associates in selling, service and handling difficult customers."]])
    }, quiz: [
      { q: "GMROI measures:", o: ["Footfall", "Gross margin earned per rupee of stock investment", "Staff attendance", "Rent per month"], a: 1, d: "easy", e: "Return on inventory." },
      { q: "A planogram shows:", o: ["Staff rosters", "Where each product sits on the shelf", "Store profit", "Vendor contracts"], a: 1, d: "easy", e: "Shelf layout." },
      { q: "Open-to-buy helps a retailer:", o: ["Open a new store", "Control how much stock can still be bought", "Hire staff", "Set the logo"], a: 1, d: "medium", e: "A purchase budget." },
      { q: "Conversion rate is:", o: ["Buyers as a share of visitors", "Sales per square foot", "Stock turns", "Markdown percentage"], a: 0, d: "medium", e: "Buyers ÷ visitors." },
      { q: "Shrinkage rose in one section. Your first step:", o: ["Blame the staff", "Audit stock and processes to find the cause", "Close the section", "Raise prices"], a: 1, d: "hard", e: "Find the cause first." }
    ] },
    bfsi: { title: "Module · Marketing of banking and financial services", lessons: {
      g1: L("Retail banking fundamentals", ["mbfs_products"], "katya",
        "What retail banking is, how it differs from corporate banking, and its liability and asset products.",
        "Retail banking applies retailing ideas to money: many customers, standard products, great service.",
        "A private bank in Kochi grew salary accounts by offering a payroll package to small employers, then cross-sold loans to their staff.",
        [["What retail banking is", ["Individuals and small businesses", "High volume, standard products", "vs corporate and wholesale banking"], "Retail banking serves individuals and small businesses with high volumes of standard products, while corporate and wholesale banking serves large companies with tailored deals."],
         ["Liability products", ["Savings and current accounts", "Fixed and recurring deposits", "Salary accounts"], "Liability products bring in deposits: savings, current, fixed and recurring deposits, and salary accounts. A Kochi bank grew salary accounts through payroll packages for small employers."],
         ["Asset products and development", ["Home, auto and personal loans", "Cards", "Built around customer needs"], "Asset products are loans and cards. New products start from customer requirements, then pricing, process and risk rules are designed around them."]]),
      g2: L("Retail lending processes", ["mbfs_products"], "graham",
        "Loan approval, credit scoring, and the key terms of home, auto and personal loans and cards.",
        "Explain every loan term clearly: eligibility, margin, security, prepayment and collections.",
        "A home loan officer in Nagpur cut drop-offs by giving every applicant a one-page checklist of documents and timelines.",
        [["Approval process", ["Application and documents", "Credit scoring", "Sanction and disbursement"], "Retail loans move from application and documents to credit scoring, sanction and disbursement. A Nagpur officer cut drop-offs with a one-page checklist for applicants."],
         ["Key loan terms", ["Eligibility and amount", "Margin and security", "Moratorium and prepayment"], "Explain eligibility, loan amount, margin the customer contributes, security, any moratorium, and prepayment charges for each product: home, auto and personal loans."],
         ["Cards and collections", ["Credit vs debit cards", "Limits and interest", "Collections done fairly"], "Credit cards carry limits, interest and fees; debit cards draw on the account. Collections must follow RBI's fair practices code."]]),
      g3: L("Financial planning and asset allocation", ["mbfs_planning"], "katya",
        "The investor life cycle, the financial planning process and asset allocation strategies.",
        "Plan around the investor's life stage and goals, then choose products.",
        "A wealth advisor in Pune moved a 52-year-old client gradually from equity to debt funds as retirement came closer.",
        [["Life cycle of investors", ["Early career: grow", "Family years: protect and save", "Near retirement: preserve"], "Investors' needs change with life stage: growth early on, protection and saving in family years, and preserving capital near retirement."],
         ["The planning process", ["Understand goals and risk", "Build the plan", "Review regularly"], "Financial planning gathers goals, income and risk appetite, builds a plan with suitable investments and insurance, and reviews it regularly."],
         ["Asset allocation", ["Equity, debt, gold", "Active vs passive", "Value vs growth"], "Asset allocation divides money among equity, debt and gold. Strategies include active or passive investing and value or growth styles. A Pune advisor shifted a client from equity to debt as retirement neared."]]),
      g4: L("Selling financial products and managing channels", ["mbfs_selling"], "graham",
        "Direct selling with SPANCO, referral and relationship selling, and managing DSAs and agents.",
        "Sell through a clear process, and make channels profitable and compliant.",
        "A bank's DSA team in Ahmedabad lifted approval rates after the bank trained agents to pre-check eligibility before submitting files.",
        [["SPANCO", ["Suspect, prospect, approach", "Negotiate, close", "Order and service"], "SPANCO is a common process in financial sales: suspect, prospect, approach, negotiation, closing and order, followed by service."],
         ["Relationship and referral selling", ["Relationship management framework", "Referrals from happy customers", "Segment-wise offerings"], "Relationship managers grow wallet share with existing customers, ask for referrals, and match offerings to each customer segment."],
         ["Managing distribution channels", ["DSAs vs agents", "RoI standards", "Motivation and compliance"], "Banks sell through DSAs and agents as well as branches. Set RoI standards, motivate partners, and train them on compliance. An Ahmedabad DSA team raised approval rates after learning to pre-check eligibility."]])
    }, quiz: [
      { q: "Retail banking mainly serves:", o: ["Large corporations", "Individuals and small businesses", "Governments only", "Other banks"], a: 1, d: "easy", e: "High volume, standard products." },
      { q: "A fixed deposit is a:", o: ["Liability product for the bank", "Asset product", "Credit card", "Insurance policy"], a: 0, d: "easy", e: "Deposits are liabilities for the bank." },
      { q: "In SPANCO, the 'N' stands for:", o: ["Network", "Negotiation", "Notice", "Number"], a: 1, d: "medium", e: "Suspect, Prospect, Approach, Negotiation, Closing, Order." },
      { q: "As an investor nears retirement, the allocation usually moves toward:", o: ["More equity", "More debt and capital protection", "Only gold", "Cryptocurrency"], a: 1, d: "medium", e: "Preserve capital." },
      { q: "Many DSA-sourced loan files are rejected. Best fix:", o: ["Drop all DSAs", "Train DSAs to pre-check eligibility and documents", "Approve them anyway", "Cut DSA commission to zero"], a: 1, d: "hard", e: "Fix quality at the source." }
    ] },
    "fin-found": { title: "Module · Finance basics", lessons: {
      f1: L("Reading financial statements", ["fin_statements"], "graham",
        "The income statement, balance sheet and cash flow statement, and how they connect.",
        "Profit is an opinion; cash is a fact. Read all three statements together.",
        "A profitable distributor in Indore nearly ran out of cash because retailers were paying 90 days late.",
        [["Income statement", ["Revenue minus costs", "Gross, operating and net profit", "A period of time"], "The income statement shows revenue minus costs over a period, giving gross profit, operating profit and net profit."],
         ["Balance sheet", ["Assets = liabilities + equity", "A single date", "What you own and owe"], "The balance sheet is a snapshot on one date: what the company owns, what it owes, and the owners' equity. Assets always equal liabilities plus equity."],
         ["Cash flow", ["Operating, investing, financing", "Profit is not cash", "Watch receivables"], "The cash flow statement shows where cash came from and went. A profitable distributor in Indore nearly ran out of cash because retailers paid 90 days late. Profit is not cash."]]),
      f2: L("Valuation basics", ["fin_valuation"], "katya",
        "Time value of money, discounted cash flow and comparables.",
        "A business is worth the cash it will generate, discounted for time and risk.",
        "Analysts compare a listed paint company's P/E with its peers before judging whether it is expensive.",
        [["Time value of money", ["A rupee today beats a rupee tomorrow", "Discount rate reflects risk", "Present value"], "A rupee today is worth more than a rupee next year, because it can earn a return. Discounting brings future cash back to today's value, and riskier cash gets a higher discount rate."],
         ["Discounted cash flow", ["Forecast cash flows", "Discount them", "Add terminal value"], "A DCF valuation forecasts a company's future cash flows, discounts them to today, and adds a terminal value for the years beyond the forecast."],
         ["Comparables", ["P/E, EV/EBITDA", "Pick true peers", "Sense-check the DCF"], "Comparables value a company against similar ones using multiples like P/E or EV/EBITDA. Analysts compare a listed paint company with its peers before judging whether it is expensive."]]),
      f3: L("Budgeting and costing", ["fin_budget"], "graham",
        "Fixed and variable costs, break-even and budget variances.",
        "Know your break-even, and explain every variance.",
        "A café in Kochi worked out it needed 140 cups a day to break even, and changed its menu to get there.",
        [["Costs", ["Fixed costs stay the same", "Variable costs grow with volume", "Contribution = price − variable cost"], "Fixed costs like rent stay the same; variable costs like milk grow with volume. Contribution is price minus variable cost per unit."],
         ["Break-even", ["Fixed costs ÷ contribution per unit", "Margin of safety", "Pricing decisions"], "Break-even volume is fixed costs divided by contribution per unit. A café in Kochi worked out it needed 140 cups a day to break even, and changed its menu to get there."],
         ["Budgets and variances", ["Plan in advance", "Compare actual vs budget", "Explain each variance"], "A budget is the plan. Each month, compare actuals with the budget and explain every large variance: price, volume or cost."]])
    }, quiz: [
      { q: "Assets always equal:", o: ["Revenue", "Liabilities plus equity", "Profit", "Cash"], a: 1, d: "easy", e: "The balance sheet identity." },
      { q: "Which statement shows a single date?", o: ["Income statement", "Balance sheet", "Cash flow statement", "Budget"], a: 1, d: "easy", e: "A snapshot on one date." },
      { q: "Fixed costs ₹70,000 a month, contribution ₹50 per cup. Break-even is:", o: ["700 cups", "1,400 cups", "3,500 cups", "14,000 cups"], a: 1, d: "medium", e: "70,000 ÷ 50 = 1,400 cups a month." },
      { q: "Riskier cash flows should get:", o: ["A lower discount rate", "A higher discount rate", "No discounting", "The same rate"], a: 1, d: "medium", e: "Higher risk, higher rate." },
      { q: "A profitable firm runs short of cash. The most likely cause:", o: ["Customers paying late", "Too much revenue", "Low fixed costs", "A good brand"], a: 0, d: "hard", e: "Receivables tie up cash." }
    ] },
    "fin-markets": { title: "Module · Markets, risk and accounting", lessons: {
      fm1: L("Equity research", ["fin_markets"], "katya",
        "How analysts study a listed company and turn that into a buy, hold or sell view.",
        "Know the business first, then the numbers, then the price.",
        "An analyst covering a Pune auto-parts maker visited two plants and spoke to dealers before changing her rating from hold to buy.",
        [["Know the business", ["How it makes money", "Industry and competitors", "Management quality"], "Equity research starts with the business: how it makes money, who it competes with, and how well it is run. Annual reports, concalls and channel checks all help."],
         ["Forecast and value", ["Revenue and margin drivers", "Earnings forecast", "Target price from DCF or multiples"], "Analysts forecast revenue, margins and earnings, then set a target price using a DCF or multiples such as P/E. An analyst covering a Pune auto-parts maker visited plants and spoke to dealers before changing her rating."],
         ["The research report", ["Clear rating and target", "Key reasons and risks", "SEBI research rules"], "A good report states the rating and target price up front, the three main reasons, and the risks. Research analysts in India follow SEBI's research analyst regulations, including disclosure of conflicts."]]),
      fm2: L("Portfolio management", ["fin_portfolio"], "graham",
        "Building and managing a portfolio for return, risk and the investor's goals.",
        "Diversify, match the portfolio to the goal, and judge returns against risk.",
        "A fund analyst in Mumbai showed that a fund's high return came from one sector bet, and the committee cut the position.",
        [["Asset allocation", ["Equity, debt, gold, cash", "Driven by goals and horizon", "Rebalance periodically"], "Most of a portfolio's result comes from asset allocation: how much is in equity, debt, gold and cash. It should follow the investor's goal and time horizon, and be rebalanced periodically."],
         ["Diversification", ["Don't bet on one stock or sector", "Correlation matters", "Concentration risk"], "Spreading money across stocks and sectors that don't move together reduces risk. A fund analyst in Mumbai showed that a fund's high return came from one sector bet, and the committee cut the position."],
         ["Measuring performance", ["Return vs benchmark", "Risk-adjusted return (Sharpe ratio)", "Costs and taxes"], "Judge a portfolio against its benchmark, and adjust for risk using measures like the Sharpe ratio. Costs and taxes reduce what the investor actually keeps."]]),
      fm3: L("Risk management", ["fin_risk"], "katya",
        "Identifying, measuring and controlling market, credit and operational risk.",
        "You can't remove risk; you can know it, size it and limit it.",
        "A treasury team in Chennai hedged its dollar payables with forwards and avoided a loss when the rupee fell 4% in a quarter.",
        [["Types of risk", ["Market risk", "Credit risk", "Operational and liquidity risk"], "Market risk comes from prices and rates moving, credit risk from borrowers not paying, operational risk from failed processes or people, and liquidity risk from not having cash when needed."],
         ["Measuring risk", ["Volatility", "Value at Risk (VaR)", "Stress tests"], "Risk teams measure volatility, estimate Value at Risk, the likely worst loss on a normal bad day, and run stress tests for extreme events."],
         ["Controlling risk", ["Limits and policies", "Hedging with derivatives", "Independent reporting"], "Firms set limits, hedge with forwards, futures and options, and report risk independently of the business. A treasury team in Chennai hedged dollar payables and avoided a loss when the rupee fell."]]),
      fm4: L("Accounting and financial reporting", ["fin_accounting"], "graham",
        "How transactions become financial statements, and the standards that govern them.",
        "Every number in the accounts should be traceable, consistent and fairly stated.",
        "An accounts executive in Coimbatore found revenue booked before delivery during month-end close and corrected it before the audit.",
        [["Double entry", ["Every transaction has two sides", "Debits equal credits", "Journal, ledger, trial balance"], "Double-entry bookkeeping records every transaction twice, as a debit and a credit. Entries flow from the journal to the ledger and a trial balance that must agree."],
         ["Accrual accounting", ["Revenue when earned", "Expenses when incurred", "Month-end close"], "Revenue is recorded when it is earned and expenses when they are incurred, not when cash moves. An accounts executive in Coimbatore caught revenue booked before delivery during month-end close."],
         ["Standards and audit", ["Ind AS and accounting standards", "GST and TDS compliance", "Internal and statutory audit"], "Indian companies report under Ind AS or the applicable accounting standards, and must comply with GST and TDS. Auditors check that the accounts give a true and fair view."]])
    }, quiz: [
      { q: "An equity research report should state up front:", o: ["The analyst's hobbies", "The rating and target price", "Only the company history", "The share price last year"], a: 1, d: "easy", e: "Lead with the view." },
      { q: "Which mainly reduces a portfolio's risk?", o: ["Buying one stock", "Diversifying across assets and sectors", "Trading daily", "Borrowing to invest"], a: 1, d: "easy", e: "Diversification." },
      { q: "Under accrual accounting, revenue is recorded when:", o: ["Cash is received", "It is earned", "The invoice is printed", "The year ends"], a: 1, d: "medium", e: "When earned." },
      { q: "A company has dollar payables due in 3 months. To protect against a falling rupee it can:", o: ["Do nothing", "Buy dollars forward", "Sell dollars forward", "Delay recording the payable"], a: 1, d: "medium", e: "A forward fixes the rate." },
      { q: "Fund A returned 15% and fund B 12%, but A took far more risk. The fairer comparison uses:", o: ["Return alone", "A risk-adjusted measure like the Sharpe ratio", "Fund size", "The fund manager's age"], a: 1, d: "hard", e: "Adjust for risk." }
    ] },
    "bfsi-found": { title: "Module · Banking basics", lessons: {
      b1: L("Banking and financial products", ["bfsi_products"], "katya",
        "Deposits, loans, insurance and investments, and matching them to customer needs.",
        "Understand the customer's goal first, then the product.",
        "A relationship manager in Kochi suggested a recurring deposit plus term insurance to a young teacher saving for her daughter's education.",
        [["Deposits", ["Savings and current accounts", "Fixed and recurring deposits", "Liquidity vs return"], "Banks offer savings and current accounts for daily money, and fixed or recurring deposits for higher returns with less liquidity."],
         ["Loans", ["Home, vehicle, personal", "Secured vs unsecured", "EMI and tenure"], "Loans can be secured, like home and vehicle loans, or unsecured, like personal loans. The EMI depends on amount, rate and tenure."],
         ["Insurance and investments", ["Term insurance protects", "Mutual funds grow wealth", "Match to goals and risk"], "Term insurance protects a family; mutual funds help wealth grow. A relationship manager in Kochi suggested a recurring deposit plus term insurance to a young teacher saving for her daughter's education."]]),
      b2: L("Credit appraisal", ["bfsi_credit"], "graham",
        "How banks decide whether to lend: the five Cs of credit.",
        "Lend to the ability and willingness to repay, not just the collateral.",
        "A loan officer in Surat approved a textile trader's working capital loan after checking two years of GST returns and bank statements.",
        [["The five Cs", ["Character", "Capacity", "Capital", "Collateral", "Conditions"], "Banks assess character, capacity to repay, the borrower's own capital, collateral and economic conditions."],
         ["Checking capacity", ["Income and cash flows", "Existing EMIs", "Debt-to-income ratio"], "Capacity is about cash flow. A loan officer in Surat checked two years of GST returns and bank statements before approving a textile trader's working capital loan."],
         ["Credit scores", ["CIBIL score", "Repayment history", "Red flags"], "Credit bureaus like CIBIL score repayment history. Late payments, many new loans and high card usage are red flags."]]),
      b3: L("Compliance and KYC", ["bfsi_compliance"], "katya",
        "Why banks verify customers, and how compliance protects them and the customer.",
        "Compliance is part of good service, not a hurdle to it.",
        "A branch in Lucknow caught an impersonation attempt because the officer re-checked an Aadhaar-based KYC mismatch.",
        [["Know your customer", ["Identity and address proof", "Risk categorisation", "Periodic updates"], "KYC means verifying who the customer is, categorising their risk, and updating records periodically, as RBI requires."],
         ["Anti-money laundering", ["Unusual transactions", "Reporting duties", "Never tip off"], "Staff watch for unusual transactions and report suspicious ones. A branch in Lucknow caught an impersonation attempt because the officer re-checked a KYC mismatch."],
         ["Fair selling", ["Suitability", "Clear disclosure", "No mis-selling"], "Every product sold must suit the customer, with costs and risks disclosed clearly. Mis-selling hurts customers and the bank's reputation."]])
    }, quiz: [
      { q: "Which is a secured loan?", o: ["Personal loan", "Home loan", "Credit card", "Overdraft without security"], a: 1, d: "easy", e: "The house is collateral." },
      { q: "KYC stands for:", o: ["Keep Your Cash", "Know Your Customer", "Key Yield Calculation", "Know Your Credit"], a: 1, d: "easy", e: "Verifying identity and risk." },
      { q: "Capacity in the five Cs refers to:", o: ["The branch size", "Ability to repay from cash flows", "The collateral value", "The loan amount"], a: 1, d: "medium", e: "Cash flow to service the loan." },
      { q: "A young parent wants to protect the family. The most suitable product is:", o: ["Term insurance", "A credit card", "A trading account", "A gold loan"], a: 0, d: "medium", e: "Protection first." },
      { q: "You notice a suspicious transaction pattern. You should:", o: ["Ask the customer about it directly", "Report it as per policy without tipping off", "Ignore it", "Close the account yourself"], a: 1, d: "hard", e: "Report; never tip off." }
    ] },
    "hr-found": { title: "Module · HR basics", lessons: {
      h1: L("Talent acquisition", ["hr_talent"], "graham",
        "From job description to offer: sourcing, screening and selecting well.",
        "Hire for the role's real needs, and treat every candidate well.",
        "A Gurugram startup halved its time-to-hire by agreeing the job's top three must-haves with the manager before posting.",
        [["Defining the role", ["Clear job description", "Must-haves vs nice-to-haves", "Agree with the hiring manager"], "Good hiring starts with a clear job description. A Gurugram startup halved its time-to-hire by agreeing the top three must-haves with the manager before posting."],
         ["Sourcing and screening", ["Job portals, referrals, campus", "Screen against must-haves", "Structured interviews"], "Candidates come from job portals, referrals and campuses. Screen against the must-haves, and use structured interviews so every candidate is judged fairly."],
         ["Candidate experience", ["Fast, clear communication", "Fair process", "Strong offers"], "Candidates talk about how they were treated. Communicate quickly and clearly, keep the process fair, and close with a strong, well-explained offer."]]),
      h2: L("Learning and development", ["hr_ld"], "katya",
        "Finding training needs, designing programmes and measuring impact.",
        "Train for a business result, and measure whether it happened.",
        "A Pune manufacturer linked a supervisor training programme to fewer line stoppages, and could show the result.",
        [["Training needs", ["Business goals", "Skill gaps", "Talk to managers"], "Learning starts with needs: what the business wants to achieve, and which skill gaps stand in the way."],
         ["Designing programmes", ["Clear objectives", "Practice over lectures", "On-the-job follow-up"], "Good programmes have clear objectives, more practice than lecture, and follow-up on the job."],
         ["Measuring impact", ["Reaction, learning, behaviour, results", "Link to business metrics", "Improve next time"], "Measure reaction, learning, behaviour change and results. A Pune manufacturer linked supervisor training to fewer line stoppages, and could show the result."]]),
      h3: L("Employee relations", ["hr_er"], "graham",
        "Engagement, grievances and fair discipline.",
        "Be fair, be consistent, and listen early.",
        "An HR executive in Chennai resolved a shift dispute by meeting both sides separately before bringing them together.",
        [["Engagement", ["Clear roles", "Recognition", "Growth"], "Engaged employees know what is expected, feel recognised and see a way to grow."],
         ["Handling grievances", ["Listen early", "Investigate fairly", "Close the loop"], "Listen to grievances early and investigate fairly. An HR executive in Chennai resolved a shift dispute by meeting both sides separately before bringing them together."],
         ["Discipline", ["Clear policy", "Consistent action", "Document everything"], "Discipline must follow a clear policy, be applied consistently, and be documented."]])
    }, quiz: [
      { q: "The first step in hiring well is:", o: ["Posting on every portal", "A clear job description with must-haves", "Calling references", "Making an offer"], a: 1, d: "easy", e: "Define the role first." },
      { q: "Structured interviews help because they:", o: ["Take less time", "Judge every candidate on the same criteria", "Avoid questions", "Replace screening"], a: 1, d: "easy", e: "Consistency and fairness." },
      { q: "The strongest measure of training impact is:", o: ["Attendance", "Participant smiles", "Business results", "Number of slides"], a: 2, d: "medium", e: "Link to business metrics." },
      { q: "A grievance is raised. First you should:", o: ["Ignore it if minor", "Listen and understand it", "Discipline the other person", "Escalate to the CEO"], a: 1, d: "medium", e: "Listen early." },
      { q: "Two employees broke the same rule. Discipline should be:", o: ["Different, based on who you like", "Consistent, per policy", "Skipped", "Public"], a: 1, d: "hard", e: "Fair and consistent." }
    ] },
    "ops-found": { title: "Module · Operations basics", lessons: {
      o1: L("Process improvement", ["ops_process"], "katya",
        "Mapping processes, finding waste and improving step by step.",
        "Map it, measure it, then improve the bottleneck.",
        "A Chennai hospital cut discharge time from 5 hours to 2 by mapping every step and removing waiting.",
        [["Map the process", ["Every step, in order", "Who does what", "Time at each step"], "Start by mapping the process: every step in order, who does it, and how long it takes."],
         ["Find the waste", ["Waiting", "Rework", "Unnecessary movement"], "Look for waste such as waiting, rework and unnecessary movement. A Chennai hospital cut discharge time from 5 hours to 2 by removing waiting between steps."],
         ["Improve continuously", ["Fix the bottleneck first", "Small changes, measured", "Standardise what works"], "Fix the bottleneck first, make small measured changes, and standardise what works. That is the heart of kaizen."]]),
      o2: L("Supply chain planning", ["ops_scm"], "graham",
        "How demand, supply and logistics fit together.",
        "A supply chain is only as good as its forecast and its weakest link.",
        "An FMCG company in Gujarat planned festival stock six weeks ahead using last year's sales and this year's promotions.",
        [["The chain", ["Suppliers", "Plants and warehouses", "Distributors and retailers"], "A supply chain links suppliers, plants, warehouses, distributors and retailers."],
         ["Forecasting demand", ["History", "Seasonality and promotions", "Review often"], "Planning starts with a demand forecast. An FMCG company in Gujarat planned festival stock six weeks ahead using last year's sales and this year's promotions."],
         ["Logistics", ["Transport mode and cost", "Lead times", "Service level"], "Logistics balances transport cost, lead times and the service level customers expect."]]),
      o3: L("Inventory management", ["ops_inventory"], "katya",
        "How much stock to hold, when to reorder, and how to track it.",
        "Too much stock ties up cash; too little loses sales.",
        "A pharmacy chain in Delhi used ABC analysis to watch its top 20% of items daily.",
        [["Why inventory matters", ["Cash tied up", "Risk of stock-outs", "Storage and expiry"], "Too much stock ties up cash and risks expiry; too little loses sales."],
         ["Reorder point", ["Daily demand × lead time", "Plus safety stock", "Review regularly"], "Reorder when stock falls to daily demand times lead time, plus safety stock."],
         ["ABC analysis", ["A: few items, most value", "B: middle", "C: many items, little value"], "ABC analysis focuses attention on the few items that carry most value. A pharmacy chain in Delhi checks its A items daily."]])
    }, quiz: [
      { q: "The first step in improving a process is to:", o: ["Buy software", "Map it", "Hire more people", "Cut staff"], a: 1, d: "easy", e: "You can't improve what you can't see." },
      { q: "Which is a form of waste?", o: ["Waiting", "Serving customers", "Quality checks that prevent defects", "Training"], a: 0, d: "easy", e: "Waiting adds no value." },
      { q: "Daily demand 50 units, lead time 4 days, safety stock 40. Reorder point:", o: ["90", "200", "240", "54"], a: 2, d: "medium", e: "50 × 4 + 40 = 240." },
      { q: "In ABC analysis, 'A' items are:", o: ["Many, low value", "Few, high value", "Obsolete", "Free samples"], a: 1, d: "medium", e: "Few items, most value." },
      { q: "Festival demand is coming. The best plan uses:", o: ["Last month only", "History plus planned promotions", "A guess", "Competitor prices only"], a: 1, d: "hard", e: "Seasonality and promotions together." }
    ] },
    "ana-found": { title: "Module · Analytics basics", lessons: {
      a1: L("Working with data in Excel and SQL", ["ana_data"], "graham",
        "Cleaning data, pivot tables and simple SQL queries.",
        "Clean data first; most analysis time goes there.",
        "An analyst at a Bengaluru e-commerce firm found duplicate orders inflating sales by 4% before the monthly review.",
        [["Clean before you analyse", ["Duplicates", "Missing values", "Consistent formats"], "Most analysis time goes into cleaning. An analyst at a Bengaluru e-commerce firm found duplicate orders inflating sales by 4% before the monthly review."],
         ["Pivot tables", ["Summarise by category", "Filter and drill down", "Quick answers"], "Pivot tables summarise thousands of rows by region, product or month in seconds."],
         ["SQL basics", ["SELECT, WHERE, GROUP BY", "JOIN tables", "Ask precise questions"], "SQL lets you ask precise questions of a database: select columns, filter with WHERE, summarise with GROUP BY, and combine tables with JOIN."]]),
      a2: L("Statistics for business decisions", ["ana_stats"], "katya",
        "Averages, variation, correlation and simple tests.",
        "Look at the spread, not just the average, and don't mistake correlation for cause.",
        "A retail chain in Mumbai ran a proper A/B test before rolling out a new store layout to 200 stores.",
        [["Centre and spread", ["Mean and median", "Standard deviation", "Outliers"], "Look at both centre and spread. The median resists outliers; standard deviation shows how much values vary."],
         ["Correlation is not cause", ["Two things moving together", "Hidden third factors", "Test before you conclude"], "Ice-cream sales and AC sales rise together because of summer, not each other. Correlation alone doesn't prove cause."],
         ["Testing changes", ["A/B tests", "Sample size", "Significance"], "To know if a change works, test it. A retail chain in Mumbai ran an A/B test before rolling out a new layout to 200 stores."]]),
      a3: L("Dashboards and data storytelling", ["ana_viz"], "graham",
        "Choosing the right chart and telling a clear story with data.",
        "Start with the decision, show only what supports it.",
        "A sales dashboard in Hyderabad was cut from 25 charts to 6, and managers started using it daily.",
        [["Start with the decision", ["Who uses it", "What they decide", "What they need to see"], "A good dashboard starts with the user and the decision they make."],
         ["Choosing charts", ["Bars to compare", "Lines for trends", "Avoid clutter"], "Use bars to compare, lines for trends, and remove clutter. A Hyderabad sales dashboard was cut from 25 charts to 6, and managers started using it daily."],
         ["Telling the story", ["Headline the insight", "Show the evidence", "Recommend an action"], "Tell the story: headline the insight, show the evidence, and recommend an action."]])
    }, quiz: [
      { q: "Most analysis time is usually spent on:", o: ["Cleaning data", "Choosing colours", "Writing emails", "Printing"], a: 0, d: "easy", e: "Clean data first." },
      { q: "Which chart best shows a trend over time?", o: ["Pie chart", "Line chart", "Table", "Word cloud"], a: 1, d: "easy", e: "Lines for trends." },
      { q: "Which SQL clause summarises by category?", o: ["WHERE", "GROUP BY", "ORDER BY", "SELECT *"], a: 1, d: "medium", e: "GROUP BY aggregates." },
      { q: "Salaries with a few very high earners: which average is fairer?", o: ["Mean", "Median", "Maximum", "Mode of names"], a: 1, d: "medium", e: "Median resists outliers." },
      { q: "Ice-cream and AC sales rise together. You can conclude:", o: ["Ice cream causes AC sales", "They may share a cause, such as summer", "AC causes ice cream sales", "Nothing ever"], a: 1, d: "hard", e: "Correlation is not cause." }
    ] },
    "con-found": { title: "Module · Consulting basics", lessons: {
      c4: L("Structured problem solving", ["con_problem"], "katya",
        "Defining the problem, issue trees and hypotheses.",
        "Define the problem precisely, break it down, then test hypotheses.",
        "A consulting team helping a Kolkata restaurant chain split 'profits are down' into revenue and cost branches, and found the issue in delivery commissions.",
        [["Define the problem", ["Specific and measurable", "Agreed with the client", "Time-bound"], "Start with a precise problem statement agreed with the client, such as 'raise profit by 10% in 12 months'."],
         ["Issue trees", ["Break into parts", "Mutually exclusive", "Collectively exhaustive"], "Break the problem into parts with no overlaps and no gaps. A team helping a Kolkata restaurant chain split 'profits are down' into revenue and cost, and found the issue in delivery commissions."],
         ["Hypotheses", ["Make an early guess", "Test with data", "Change your mind"], "Make an early hypothesis, test it with data, and be ready to change your mind."]]),
      c5: L("Business research", ["con_research"], "graham",
        "Finding facts fast: secondary research, interviews and estimates.",
        "Triangulate: never rely on one source.",
        "An associate estimated the market for school uniforms in Tamil Nadu from enrolment data and checked it with three retailers.",
        [["Secondary research", ["Annual reports", "Industry reports", "Government data"], "Start with what's published: annual reports, industry reports and government data."],
         ["Expert and customer interviews", ["Prepare questions", "Listen for numbers", "Thank and follow up"], "Interviews fill the gaps. Prepare questions, listen for numbers, and follow up."],
         ["Estimates", ["Top-down and bottom-up", "State assumptions", "Sense-check"], "When data is missing, estimate. An associate sized the school uniform market in Tamil Nadu from enrolment data and checked it with three retailers."]]),
      c6: L("Executive communication", ["con_present"], "katya",
        "The pyramid principle and slides that busy leaders understand.",
        "Answer first, then support it.",
        "A strategy analyst opened her deck with the recommendation, and the CEO approved it in the first ten minutes.",
        [["Answer first", ["Lead with the recommendation", "Then the reasons", "Then the evidence"], "Senior leaders want the answer first. A strategy analyst opened with her recommendation, and the CEO approved it in ten minutes."],
         ["Action titles", ["Each slide title is a sentence", "One message per slide", "Evidence below"], "Each slide title should be a full sentence stating the message, with the evidence below."],
         ["Handling questions", ["Anticipate", "Be honest about unknowns", "Follow up"], "Anticipate questions, be honest about what you don't know, and follow up quickly."]])
    }, quiz: [
      { q: "A good problem statement is:", o: ["Vague and broad", "Specific, measurable and time-bound", "Long", "Secret"], a: 1, d: "easy", e: "Precise and agreed." },
      { q: "MECE means:", o: ["Mostly equal, carefully estimated", "Mutually exclusive, collectively exhaustive", "Many experts, clear evidence", "Market entry cost estimate"], a: 1, d: "easy", e: "No overlaps, no gaps." },
      { q: "In the pyramid principle you start with:", o: ["Background", "The answer", "Data tables", "Methodology"], a: 1, d: "medium", e: "Answer first." },
      { q: "Data for a market size is missing. You should:", o: ["Give up", "Estimate with stated assumptions and sense-check", "Make up a number", "Use one blog post"], a: 1, d: "medium", e: "Estimate and triangulate." },
      { q: "Your hypothesis is disproved by data. You:", o: ["Hide the data", "Change your hypothesis", "Ignore it", "Repeat the analysis until it agrees"], a: 1, d: "hard", e: "Follow the evidence." }
    ] },
    "prod-found": { title: "Module · Product basics", lessons: {
      p1: L("User research and discovery", ["prod_discovery"], "graham",
        "Understanding users' problems before building anything.",
        "Fall in love with the problem, not the solution.",
        "A fintech team in Bengaluru interviewed 15 small shop owners and found they wanted faster settlement, not more features.",
        [["The problem first", ["Who is the user", "What job are they doing", "What gets in the way"], "Product work starts with the user's problem: who they are, what job they're trying to do, and what gets in the way."],
         ["User interviews", ["Ask about past behaviour", "Avoid leading questions", "Look for patterns"], "Ask about what users actually did, not what they might do. A fintech team in Bengaluru interviewed 15 shop owners and found they wanted faster settlement, not more features."],
         ["Validate cheaply", ["Prototypes", "Landing pages", "Small experiments"], "Test ideas cheaply with prototypes and small experiments before building the full product."]]),
      p2: L("Prioritisation and roadmaps", ["prod_roadmap"], "katya",
        "Choosing what to build next, and communicating it.",
        "Every yes is a no to something else. Prioritise by impact and effort.",
        "A product manager at a Pune edtech firm used RICE scoring to choose between three features, and explained the choice to sales with numbers.",
        [["Impact and effort", ["Value to users and business", "Cost to build", "Confidence"], "Prioritise by impact, effort and your confidence in both."],
         ["Frameworks", ["RICE: reach, impact, confidence, effort", "MoSCoW", "Use as a guide, not a rule"], "Frameworks like RICE help. A product manager at a Pune edtech firm used RICE to choose between three features, and explained the choice to sales with numbers."],
         ["Roadmaps", ["Themes over dates", "Now, next, later", "Share widely"], "A roadmap shows themes as now, next and later, and is shared widely so everyone knows why."]]),
      p3: L("Product metrics", ["prod_metrics"], "graham",
        "Measuring whether a product works: activation, retention and a North Star.",
        "Pick one North Star metric and watch retention.",
        "A food delivery app tracked weekly orders per active user as its North Star.",
        [["North Star metric", ["One measure of value delivered", "Leads to revenue", "Everyone knows it"], "A North Star metric captures the value users get. A food delivery app tracked weekly orders per active user."],
         ["The funnel", ["Acquisition", "Activation", "Retention", "Revenue", "Referral"], "Track the funnel from acquisition and activation to retention, revenue and referral."],
         ["Retention", ["Cohort curves", "Find the 'aha' moment", "Fix leaks first"], "Retention shows if users get lasting value. Cohort curves reveal where users drop off; fix the biggest leak first."]])
    }, quiz: [
      { q: "Good product work starts with:", o: ["The solution", "The user's problem", "The logo", "The price"], a: 1, d: "easy", e: "Problem first." },
      { q: "In user interviews, ask about:", o: ["What users might do", "What users actually did", "Your idea's greatness", "Competitors' secrets"], a: 1, d: "easy", e: "Past behaviour is reliable." },
      { q: "RICE stands for:", o: ["Revenue, Income, Cost, Expense", "Reach, Impact, Confidence, Effort", "Risk, Investment, Cash, Equity", "Research, Ideas, Code, Evaluate"], a: 1, d: "medium", e: "A prioritisation framework." },
      { q: "A North Star metric should:", o: ["Capture value users get", "Be vanity downloads", "Change weekly", "Be secret"], a: 0, d: "medium", e: "Value delivered." },
      { q: "Many users sign up but few return after week one. Focus first on:", o: ["More ads", "Retention and activation", "A new logo", "Higher prices"], a: 1, d: "hard", e: "Fix the leak first." }
    ] }
  };
  Object.entries(COURSES).forEach(([trackId, c]) => {
    const modId = "m-" + trackId;
    D.MODULES.push({ id: modId, track: trackId, title: c.title, lessons: Object.keys(c.lessons) });
    Object.entries(c.lessons).forEach(([id, l]) => { D.LESSONS[id] = { ...l, module: modId }; });
    D.QUIZ[modId] = c.quiz;
  });

  // ---------- Assessment: broader interests, workplace situations, cross-domain baseline ----------
  D.INTERESTS = [
    { t: "Convince a group to back your idea", f: "persuading" },
    { t: "Fix a bike or a broken gadget", f: "things" },
    { t: "Help a friend choose the right phone", f: "helping" },
    { t: "Analyse numbers in a spreadsheet", f: "data" },
    { t: "Design a poster or a social media post", f: "creative" },
    { t: "Track your monthly spending and investments", f: "money" },
    { t: "Negotiate a better price at a market", f: "persuading" },
    { t: "Plan the logistics of a college trip", f: "systems" },
    { t: "Teach someone a new skill", f: "helping" },
    { t: "Work out why a business is losing customers", f: "strategy" },
    { t: "Write a story or a campaign slogan", f: "creative" },
    { t: "Read about the stock market and companies", f: "money" },
    { t: "Lead a team at a college fest", f: "persuading" },
    { t: "Find patterns in survey results", f: "data" },
    { t: "Improve how a process works so it runs faster", f: "systems" },
    { t: "Volunteer at a community event", f: "helping" },
    { t: "Debate how a company should grow", f: "strategy" },
    { t: "Assemble furniture from instructions", f: "things" }
  ];
  D.SITUATIONS[1] = { s: "Your manager needs a sales report by tomorrow morning, but you notice the data has gaps for two regions.", r: ["Tell your manager now, share what you have, and agree how to handle the gaps", "Fill the gaps with your best guesses and say nothing", "Miss the deadline until the data is perfect", "Send the report and mention the gaps only if asked"], ideal: [1, 4, 3, 2] };
  D.BASELINE = [
    { skill: "fundamentals", q: "In a sales conversation, what should come first?", o: ["The price", "Understanding the customer's need", "The product demo", "The company history"], a: 1 },
    { skill: "mkt_stp", q: "'Positioning' in marketing means:", o: ["Where the product sits on the shelf", "The idea a brand wants to own in customers' minds", "The advertising budget", "The product's weight"], a: 1 },
    { skill: "fin_statements", q: "Which statement shows what a company owns and owes on a date?", o: ["Income statement", "Balance sheet", "Cash flow statement", "Sales report"], a: 1 },
    { skill: "hr_talent", q: "What helps most to judge job candidates fairly?", o: ["Gut feel", "Structured interviews against clear criteria", "Only the resume design", "Their college name"], a: 1 },
    { skill: "ops_inventory", q: "Holding too much inventory mainly:", o: ["Ties up cash", "Increases sales", "Reduces costs", "Has no effect"], a: 0 },
    { skill: "ana_data", q: "Which tool best summarises sales by region in Excel?", o: ["A pivot table", "Spell check", "Bold text", "A screenshot"], a: 0 }
  ];
  Object.assign(D.FACTOR_LABELS, {
    creative: "Creative work · interests", money: "Money and markets · interests",
    systems: "Systems and processes · interests", strategy: "Business problems · interests"
  });
  Object.assign(D.STRENGTH_TEXT, {
    creative: "You enjoy creating and expressing ideas", money: "You are curious about money and markets",
    systems: "You like making processes work smoothly", strategy: "You enjoy thinking through business problems"
  });

  // ---------- Career paths across domains ----------
  const P = (id, domain, title, blurb, weights, tracks, vertical) => ({ id, domain, title, blurb, weights, tracks, vertical });
  D.PATHS = [
    P("bd", "sales", "Sales / BD Executive", "Find and win new customers face to face and on the phone, across products and services.", { persuading: .25, outgoing: .20, judgement: .20, helping: .15, verbal: .10, calm: .10 }, ["selling", "essentials"], "Consultative and field selling"),
    P("fmcg", "sales", "FMCG Sales Officer", "Manage distributors and retailers on a beat, grow secondary sales and shelf share.", { numerical: .20, persuading: .15, outgoing: .15, organised: .15, judgement: .15, calm: .10, things: .10 }, ["selling", "distribution", "essentials"], "Distribution and channel sales"),
    P("retail", "sales", "Retail Store Manager (trainee)", "Run a store floor, lead a team and turn footfall into sales.", { organised: .20, judgement: .20, helping: .15, numerical: .15, calm: .15, outgoing: .15 }, ["selling", "retail", "essentials"], "Retail management"),
    P("sdr", "sales", "SDR / Account Executive", "Open conversations with businesses, qualify them and book meetings for larger deals.", { verbal: .20, persuading: .20, data: .15, judgement: .15, calm: .15, logic: .15 }, ["selling", "enterprise", "essentials"], "Enterprise and technology sales"),
    P("channel", "sales", "Channel Sales Executive", "Appoint and manage dealers and distributors for durables, IT, apparel or banking products, and grow sales through them.", { persuading: .20, numerical: .15, organised: .20, judgement: .15, outgoing: .15, systems: .15 }, ["selling", "distribution", "essentials"], "Distribution and channel sales"),
    P("presales", "sales", "Solution Consultant / Pre-Sales Specialist", "Run discovery and demos with technical teams, map solutions to client needs and support complex deals.", { logic: .20, verbal: .20, persuading: .15, strategy: .15, things: .15, calm: .15 }, ["selling", "enterprise", "essentials"], "Enterprise and technology sales"),
    P("kam", "sales", "Key Account Manager", "Own and grow a set of large business customers through account plans and long-term relationships.", { persuading: .20, helping: .20, judgement: .15, strategy: .15, organised: .15, calm: .15 }, ["selling", "enterprise", "essentials"], "Enterprise and technology sales"),
    P("category", "sales", "Category and Merchandising Executive", "Plan assortments, pricing and promotions for a category, work with vendors and track store performance.", { data: .20, numerical: .20, creative: .15, strategy: .15, organised: .15, persuading: .15 }, ["selling", "retail", "essentials"], "Retail management"),
    P("fss", "sales", "Financial Products Sales Officer", "Sell loans, cards, insurance and investments to customers directly and through DSAs and agents.", { persuading: .20, helping: .20, money: .15, outgoing: .15, calm: .15, organised: .15 }, ["bfsi", "selling", "essentials"], "Banking and financial services sales"),
    P("brand", "marketing", "Brand / Product Marketing Executive", "Shape how a brand is seen: positioning, campaigns and launches.", { creative: .25, persuading: .15, strategy: .15, verbal: .15, open: .15, outgoing: .15 }, ["mkt-found", "essentials"]),
    P("digital", "marketing", "Digital Marketing Executive", "Plan and run online campaigns, and measure what works.", { creative: .20, data: .20, logic: .15, open: .15, verbal: .15, organised: .15 }, ["mkt-found", "essentials"]),
    P("mr", "marketing", "Market Research Analyst", "Find out what customers think and want, and turn it into insight.", { data: .25, strategy: .15, numerical: .15, logic: .15, verbal: .15, organised: .15 }, ["mkt-found", "essentials"]),
    P("fa", "finance", "Financial Analyst", "Analyse performance, build forecasts and support business decisions with numbers.", { money: .25, numerical: .25, data: .15, logic: .15, organised: .20 }, ["fin-found", "essentials"], "Corporate finance and FP&A"),
    P("cf", "finance", "Corporate Finance / IB Analyst", "Work on valuations, fundraising and deals.", { money: .25, numerical: .20, strategy: .15, logic: .15, calm: .10, organised: .15 }, ["fin-found", "essentials"], "Corporate finance and FP&A"),
    P("er", "finance", "Equity Research Analyst", "Study listed companies and sectors, build forecasts and write buy or sell recommendations.", { money: .25, data: .15, numerical: .20, logic: .15, verbal: .10, open: .15 }, ["fin-markets", "fin-found", "essentials"], "Equity and portfolio markets"),
    P("pm", "finance", "Portfolio / Investment Analyst", "Support fund managers in mutual funds, PMS and wealth firms on allocation, research and performance.", { money: .30, numerical: .20, data: .15, calm: .15, judgement: .10, logic: .10 }, ["fin-markets", "fin-found", "essentials"], "Equity and portfolio markets"),
    P("risk", "finance", "Risk Analyst", "Measure and monitor market, credit and operational risk, and help set limits.", { numerical: .25, logic: .20, data: .15, organised: .15, calm: .15, money: .10 }, ["fin-markets", "fin-found", "essentials"], "Risk management"),
    P("ca", "finance", "Credit Appraisal / Rating Analyst", "Assess the creditworthiness of companies for banks, NBFCs and rating agencies.", { money: .20, numerical: .20, logic: .20, organised: .15, judgement: .15, calm: .10 }, ["fin-markets", "bfsi-found", "essentials"], "Credit appraisal"),
    P("acct", "finance", "Accounts and Reporting Executive", "Run month-end close, prepare financial statements and keep GST and TDS compliance on track.", { organised: .30, numerical: .25, logic: .15, calm: .15, money: .15 }, ["fin-markets", "fin-found", "essentials"], "Accounting and audit"),
    P("audit", "finance", "Audit and Assurance Associate", "Check that companies' accounts and controls are true and fair, as part of an audit team.", { organised: .25, logic: .20, numerical: .20, judgement: .15, calm: .10, agreeable: .10 }, ["fin-markets", "fin-found", "essentials"], "Accounting and audit"),
    P("bank", "bfsi", "Bank Relationship Manager", "Look after a book of bank customers, understand their goals and grow their portfolio.", { helping: .20, numerical: .20, agreeable: .15, organised: .15, judgement: .15, calm: .15 }, ["bfsi-found", "essentials"]),
    P("credit", "bfsi", "Credit Analyst", "Assess whether borrowers can repay, and recommend lending decisions.", { money: .20, numerical: .20, logic: .20, organised: .20, calm: .10, judgement: .10 }, ["bfsi-found", "essentials"]),
    P("hrbp", "hr", "HR Generalist / HRBP Trainee", "Partner with managers on people issues, policies and engagement.", { helping: .25, agreeable: .20, judgement: .20, calm: .15, verbal: .10, organised: .10 }, ["hr-found", "essentials"]),
    P("ta", "hr", "Talent Acquisition Specialist", "Find, assess and hire the right people.", { persuading: .20, helping: .20, outgoing: .20, judgement: .15, organised: .15, verbal: .10 }, ["hr-found", "essentials"]),
    P("ld", "hr", "Learning and Development Executive", "Design and run programmes that build people's skills.", { helping: .25, creative: .15, verbal: .15, open: .15, outgoing: .15, organised: .15 }, ["hr-found", "essentials"]),
    P("scm", "operations", "Supply Chain Analyst", "Plan demand, supply and logistics so products reach customers on time.", { systems: .25, data: .15, numerical: .20, organised: .20, logic: .10, calm: .10 }, ["ops-found", "essentials"]),
    P("ops", "operations", "Operations Executive", "Keep day-to-day operations running smoothly and improve them.", { systems: .25, organised: .20, things: .15, calm: .15, judgement: .15, numerical: .10 }, ["ops-found", "essentials"]),
    P("ba", "analytics", "Business Analyst", "Turn business questions into data analysis and recommendations.", { data: .25, strategy: .15, logic: .20, numerical: .15, verbal: .15, organised: .10 }, ["ana-found", "essentials"]),
    P("da", "analytics", "Data Analyst", "Clean, analyse and visualise data to answer questions.", { data: .30, numerical: .20, logic: .20, organised: .20, calm: .10 }, ["ana-found", "essentials"]),
    P("mc", "consulting", "Management Consulting Associate", "Help clients solve business problems with structured analysis.", { strategy: .25, logic: .20, verbal: .15, numerical: .15, calm: .10, outgoing: .15 }, ["con-found", "essentials"]),
    P("strat", "consulting", "Strategy Analyst", "Support leaders on growth, market entry and planning.", { strategy: .30, data: .15, logic: .20, verbal: .15, open: .20 }, ["con-found", "essentials"]),
    P("apm", "product", "Associate Product Manager", "Decide what to build next, with users, designers and engineers.", { strategy: .20, creative: .15, data: .15, logic: .15, helping: .15, open: .20 }, ["prod-found", "essentials"])
  ];
  D.PATHS.forEach(p => {
    p.track = p.tracks[0];
    // The assessment no longer measures calm under pressure, so its share is spread over the role's other factors in proportion.
    const { calm = 0, ...rest } = p.weights;
    p.weights = Object.fromEntries(Object.entries(rest).map(([k, w]) => [k, w / (1 - calm)]));
  });

  // ---------- Jobs across domains (seeded, fictional company names) ----------
  const J = (id, title, company, city, path, partner, salary, skills, desc) => ({ id, title, company, city, path, partner, salary, skills, desc });
  D.JOBS.find(j => j.id === "j4").path = "bank";
  D.JOBS.push(
    J("j9", "Brand Executive", "Saffron Foods (fictional)", "Mumbai", "brand", true, "₹6.0–8.0 LPA", ["mkt_stp", "mkt_brand", "mkt_research", "ess_comm", "presentations"], "Support brand managers on launches, consumer research and campaign tracking for packaged foods."),
    J("j10", "Digital Marketing Executive", "PixelKart (fictional)", "Bengaluru", "digital", true, "₹4.5–6.0 LPA", ["mkt_digital", "mkt_stp", "ana_data", "ana_viz", "ess_comm"], "Run search and social campaigns for an e-commerce brand and report weekly on cost per sale."),
    J("j11", "Market Research Analyst", "InsightBridge Research (fictional)", "Pune", "mr", true, "₹5.0–6.5 LPA", ["mkt_research", "ana_stats", "ana_data", "con_present", "ess_comm"], "Design surveys, analyse results and present insights to FMCG clients."),
    J("j12", "Financial Analyst", "Kaveri Industries (fictional)", "Bengaluru", "fa", true, "₹6.0–8.5 LPA", ["fin_statements", "fin_budget", "fin_valuation", "ana_data", "ess_comm"], "Monthly MIS, budgeting and variance analysis for a manufacturing group."),
    J("j13", "Corporate Finance Analyst", "Meridian Capital Advisors (fictional)", "Mumbai", "cf", true, "₹8.0–12.0 LPA", ["fin_valuation", "fin_statements", "con_present", "ana_data", "ess_interview"], "Valuation models and pitch materials for mid-market deals."),
    J("j14", "Credit Analyst – SME Lending", "Sahyadri Bank (fictional)", "Pune", "credit", true, "₹5.5–7.0 LPA", ["bfsi_credit", "fin_statements", "bfsi_compliance", "bfsi_products", "ess_comm"], "Appraise working capital proposals from small businesses."),
    J("j15", "HR Generalist (Trainee)", "UrbanCart Retail (fictional)", "Bengaluru", "hrbp", true, "₹4.5–6.0 LPA", ["hr_er", "hr_talent", "hr_ld", "ess_comm", "ess_interview"], "Support store HR: onboarding, engagement, grievances and policy."),
    J("j16", "Talent Acquisition Executive", "Ledgerly SaaS (fictional)", "Hyderabad", "ta", true, "₹5.0–6.5 LPA", ["hr_talent", "ess_comm", "ess_interview", "approach", "hr_er"], "Hire for sales and engineering teams: sourcing, screening and offers."),
    J("j17", "L&D Executive", "Annapurna Foods (fictional)", "Pune", "ld", false, "₹4.5–6.0 LPA", ["hr_ld", "ess_comm", "con_present", "hr_er", "ana_viz"], "Coordinate training calendars and measure programme impact.", ),
    J("j18", "Supply Chain Analyst", "Greenfield Agro (fictional)", "Nashik", "scm", true, "₹5.0–7.0 LPA", ["ops_scm", "ops_inventory", "ana_data", "ops_process", "ess_comm"], "Demand planning and inventory optimisation across 12 warehouses."),
    J("j19", "Operations Executive", "SwiftMove Logistics (fictional)", "Chennai", "ops", true, "₹4.0–5.5 LPA", ["ops_process", "ops_inventory", "ops_scm", "ess_comm", "ana_data"], "Run daily hub operations and improve turnaround times."),
    J("j20", "Business Analyst", "Nimbus Edutech (fictional)", "Bengaluru", "ba", true, "₹7.0–9.0 LPA", ["ana_data", "ana_stats", "ana_viz", "con_problem", "con_present"], "Analyse funnel and learner data; recommend product and marketing changes."),
    J("j21", "Data Analyst", "PixelKart (fictional)", "Bengaluru", "da", false, "₹6.0–8.0 LPA", ["ana_data", "ana_stats", "ana_viz", "ess_comm", "con_problem"], "SQL, dashboards and ad-hoc analysis for the category team."),
    J("j22", "Consulting Associate", "Northstar Advisory (fictional)", "Gurugram", "mc", true, "₹9.0–13.0 LPA", ["con_problem", "con_research", "con_present", "ana_data", "ess_interview"], "Work on growth and operations projects for Indian mid-size companies."),
    J("j23", "Strategy Analyst", "Kaveri Industries (fictional)", "Bengaluru", "strat", true, "₹8.0–11.0 LPA", ["con_problem", "con_research", "con_present", "fin_valuation", "ana_viz"], "Support the CEO's office on market entry and annual planning."),
    J("j25", "Equity Research Associate", "Dalal Street Securities (fictional)", "Mumbai", "er", true, "₹7.0–10.0 LPA", ["fin_markets", "fin_valuation", "fin_statements", "ana_data", "con_present"], "Track 12 mid-cap consumer companies: models, results updates and sector notes."),
    J("j26", "Investment Analyst – PMS", "Tungabhadra Asset Managers (fictional)", "Bengaluru", "pm", true, "₹8.0–11.0 LPA", ["fin_portfolio", "fin_markets", "fin_valuation", "ana_stats", "ess_comm"], "Support portfolio managers on stock research, allocation and monthly client reports."),
    J("j27", "Market Risk Analyst", "Sahyadri Bank (fictional)", "Mumbai", "risk", true, "₹7.5–10.0 LPA", ["fin_risk", "ana_stats", "ana_data", "fin_markets", "ess_comm"], "Daily VaR, limit monitoring and stress tests for the treasury book."),
    J("j28", "Credit Rating Analyst", "Nirnay Ratings (fictional)", "Mumbai", "ca", true, "₹7.0–9.5 LPA", ["bfsi_credit", "fin_statements", "fin_risk", "con_research", "ess_comm"], "Analyse mid-size corporates and draft rating rationales for the committee."),
    J("j29", "Accounts Executive", "Kaveri Industries (fictional)", "Bengaluru", "acct", true, "₹4.5–6.0 LPA", ["fin_accounting", "fin_statements", "fin_budget", "ana_data", "ess_comm"], "Month-end close, reconciliations, GST returns and TDS filings."),
    J("j30", "Audit Associate", "Mehta Rao & Co. (fictional)", "Hyderabad", "audit", false, "₹5.0–7.0 LPA", ["fin_accounting", "fin_statements", "bfsi_compliance", "ana_data", "ess_comm"], "Statutory and internal audits for manufacturing and services clients."),
    J("j31", "Channel Sales Executive – Consumer Durables", "Kaveri Home Appliances (fictional)", "Coimbatore", "channel", true, "₹4.0–5.5 LPA + incentives", ["dist_channels", "dist_norms", "dist_eval", "approach", "objections", "ess_comm"], "Appoint and grow dealers across three districts; run schemes and track secondary sales."),
    J("j32", "Pre-Sales Consultant", "Ledgerly SaaS (fictional)", "Hyderabad", "presales", true, "₹7.0–10.0 LPA", ["ent_solution", "ent_presales", "ent_deals", "qualifying", "presentations", "ess_comm"], "Run discovery calls and product demos for mid-market finance teams with the AE."),
    J("j33", "Key Account Manager", "Saffron Foods (fictional)", "Mumbai", "kam", true, "₹7.5–10.0 LPA", ["ent_solution", "ent_deals", "dist_channels", "buyer", "closing", "ess_comm"], "Manage two national modern-trade accounts: joint business plans, promotions and negotiations."),
    J("j34", "Category Executive", "UrbanCart Retail (fictional)", "Bengaluru", "category", true, "₹5.0–6.5 LPA", ["ret_merch", "ret_vm", "ret_ops", "ana_data", "objections", "ess_comm"], "Assortment, pricing and promotions for the home category; vendor negotiations and weekly reviews."),
    J("j35", "Sales Officer – Loans and Cards", "Sahyadri Bank (fictional)", "Pune", "fss", true, "₹3.8–5.0 LPA + incentives", ["mbfs_products", "mbfs_selling", "mbfs_planning", "prospecting", "closing", "ess_comm"], "Source home loans, personal loans and cards through branch walk-ins, DSAs and referrals."),
    J("j24", "Associate Product Manager", "Ledgerly SaaS (fictional)", "Hyderabad", "apm", true, "₹10.0–14.0 LPA", ["prod_discovery", "prod_roadmap", "prod_metrics", "ana_data", "ess_comm"], "Own a feature area for small-business accounting software.")
  );
  // Sales jobs from the base data also need the skills of their vertical course.
  const ADD = { j3: ["dist_norms", "dist_channels"], j8: ["dist_norms"], j5: ["ret_ops", "ret_vm"], j6: ["ent_presales"], j7: ["ent_solution"], j4: ["mbfs_products", "mbfs_selling"] };
  Object.entries(ADD).forEach(([id, ks]) => { const j = D.JOBS.find(x => x.id === id); if (j) ks.forEach(k => { if (!j.skills.includes(k)) j.skills.push(k); }); });
  // Sales jobs also value career essentials.
  D.JOBS.filter(j => ["bd", "fmcg", "retail", "sdr", "bank", "channel", "presales", "kam", "category", "fss"].includes(j.path)).forEach(j => { if (j.skills.length < 7) j.skills.push("ess_interview"); });

  D.CATCHUP_QUIZ = D.CATCHUP_QUIZ || {};
  D.TOUR[0].text = "We take you from 'which career is right for me?' to 'I've applied for it, with proof of skill', across sales, marketing, finance, HR, operations, analytics, consulting and product.";
  D.TOUR[1].text = "A 20-minute career-fit assessment describes how you work, recommends a role across nine MBA career domains, shows why, and suggests the job it leads to. Any path can still be chosen.";
})(window.PP_DATA);
