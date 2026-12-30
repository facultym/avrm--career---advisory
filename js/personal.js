/* ProvenPath — "How you work" section of the career-fit assessment: questions, descriptions and the logic behind them.
   Learners read a written description of their personality and behaviour, never a score for it. */
(function () {
// Pairs: situation, response A, response B. The five themes repeat in the order of THEMES.
// Response A is the theme's first side in every other group of five (questions 1-5, 11-15, ...) and the second side in the rest.
const PAIRS=[
["A case discussion has just opened.","I start talking, and my view takes shape as I go.","I work out my view, then speak."],
["I pick up a company's annual report.","I look at what the figures say about this year.","I look for hints of where the company is heading."],
["A teammate's section of our report is weak.","I point out what needs fixing and why.","I first find out how they are placed, then raise it."],
["A group assignment is due in three weeks.","I suggest fixing dates and tasks at the first meeting.","I start exploring, and fix dates as the work becomes clearer."],
["A client criticises my work in front of others.","I stay even and deal with the points.","I feel it sharply and need a little time before I respond."],
["A full day of placement talks has ended.","I want an hour by myself before anything else.","I look for classmates to go over the day with."],
["I am learning a new tool or method.","I want the big idea before the steps.","I want to try the steps and let the idea follow."],
["Two candidates are close for a club post.","I think about how each would affect the team.","I rate both against the same criteria."],
["A meeting is ending without a decision.","I am comfortable leaving it open while more information comes in.","I want a decision, or a date for one."],
["My exam results are due tomorrow.","They stay on my mind all evening.","I get on with my evening as usual."],
["I am stuck on an assignment.","I call someone and talk it through.","I stay with it on my own a while longer."],
["A classmate explains a business plan.","I first ask, “What have you tested so far?”","I first ask, “What could this grow into?”"],
["A friend wants advice on a job offer.","I begin with the pros and cons.","I begin with how they feel about it."],
["Exams are a week away.","I work to a timetable.","I go by what most needs attention that day."],
["Three urgent requests arrive at once.","I take them one at a time without much fuss.","I feel the rush, and it pushes me to move fast."],
["A new project team meets for the first time.","I listen, and join in once I have a sense of the group.","I get the conversation moving."],
["I am back from a market visit.","I bring a hunch that connects the things I saw.","I bring careful notes of what I saw and heard."],
["My team is split on a choice.","I look for the option most people can live with.","I look for the option with the strongest case."],
["The project brief changes halfway through.","I enjoy reworking things as I go.","I want to re-plan properly before going on."],
["My presentation goes wrong halfway through.","My heart races and I have to gather myself.","I pause, adjust and carry on."],
["A two-hour gap opens up between classes.","I head for wherever people are sitting together.","I find a quiet corner."],
["I am choosing a summer project.","I am drawn to a clear problem with data available.","I am drawn to an open question nobody has framed yet."],
["A rule works out harshly for one person.","I lean towards keeping the rule the same for everyone.","I lean towards making room for that person's situation."],
["Someone looks at my files and notes.","They find them sorted as I went along.","They find them waiting to be sorted when I need them."],
["A customer raises their voice at me.","My own mood stays much the same.","Their mood gets to me, even if I don't show it."],
["I am preparing a presentation.","My best ideas come when I work alone.","My best ideas come when I bounce thoughts off others."],
["I have just heard a good guest lecture.","I value the new way of looking at the subject.","I value the examples I can use next week."],
["Someone gives me feedback.","I first notice how it was said and what it means between us.","I first notice whether the points hold up."],
["A client asks, “When will it be ready?”","I give a range and firm it up as work progresses.","I give a date and work back from it."],
["An interview has gone badly.","I go over it in my mind for days.","I note what to change and let it go by evening."],
["I am at an industry networking evening.","I move around and have many short conversations.","I settle into one or two longer ones."],
["I am describing a customer to my team.","I report what they bought, said and did.","I explain what I think drives them."],
["A customer's complaint is only partly justified.","I first sort out which facts are right.","I first attend to the customer's frustration."],
["I have three tasks open at once.","I close one before opening the next.","I move between them as ideas come."],
["A deadline is suddenly moved up by two days.","I settle quickly into the new timing.","I worry first, then get going."],
["My manager asks for views on a new process.","I send a written note after thinking it over.","I share my reactions in the meeting."],
["A process at work has run the same way for years.","I wonder what might replace it.","I look at which steps work and repair the rest."],
["I look back on a decision I am proud of.","It matters more that people felt respected.","It matters more that the reasoning was sound."],
["I think about my first five years at work.","I want to keep several routes open.","I want one route with milestones."],
["I am waiting for news I cannot influence.","I find it hard to think about anything else.","I put it aside until the news comes."]];
const SCALE=["Much closer to\u00a0A","A little closer to\u00a0A","About equal","A little closer to\u00a0B","Much closer to\u00a0B"];
// Ranking sets: theme order of the three statements (T taking part, L direction, C closeness), situation, statements.
// The first eight are "what I tend to do", the last eight "what I like from other people".
const SETS=[
["TLC","A new study group is forming.","I make sure I am part of what the group is doing.","I suggest how to divide the work.","I get to know one or two members properly."],
["LCT","A classmate seems to be struggling.","I propose a plan for catching up.","I ask how they are, and stay to listen.","I bring them along to whatever the rest of us are doing."],
["CTL","It is my first month in a new job.","I open up to the colleagues I work closest to.","I say yes to team lunches and side projects.","I look for a piece of work I can run."],
["TLC","My team is in a disagreement.","I keep everyone in the conversation.","I press for a decision.","I speak privately with whoever is upset."],
["LCT","We are putting on a college event.","I take charge of one part of it.","I use the work to build a few real friendships.","I go wherever most people are working together."],
["CTL","A project has just ended.","I stay in touch with the few people I grew close to.","I look for the next group to join.","I set out what we should do differently next time."],
["TLC","I am in an online class group.","I join in most of the conversations.","I settle the open points and set the next steps.","I message people one to one to ask how things are."],
["LCT","Friends are discussing a weekend trip.","I settle where and when.","I look forward to time with the people I am close to.","I am in, whatever the plan is."],
["TLC","I am joining a new team.","They ask me along from the first day.","Someone tells me clearly what is expected.","Someone takes a personal interest in me."],
["LCT","I am facing a hard decision.","An experienced person tells me which way to go.","A friend lets me talk honestly about my worries.","The group draws me in to discuss it together."],
["CTL","I have done a good piece of work.","Someone I trust tells me what it meant to them.","I am invited into the next project.","My senior tells me what to take on next."],
["TLC","I am in a team meeting.","Others ask for my view.","Someone keeps the discussion on a firm track.","People are warm and open with me."],
["LCT","My work is piling up.","Someone sets the priorities for me.","Someone notices and asks how I am coping.","Teammates invite me to work alongside them."],
["CTL","I have found a mentor.","They let me speak freely about myself.","They bring me into their circle.","They give me firm direction on next steps."],
["TLC","I am spending time with classmates.","They count me in when they make plans.","They take the lead, so that I can follow.","They confide in me."],
["LCT","I have made a mistake.","Someone tells me exactly how to put it right.","Someone close stands by me.","The group carries on treating me as one of them."]];
const RANKS=["Most like me","Next","Least like me"],LIKES=["I like this most","Next","I like this least"];
// Descriptions. ~ becomes "a little" or "clearly".
const THEMES=[
{first:"You lean ~ more towards talking things through than thinking them over first. Your views tend to take shape in conversation, so you are often among the early voices in a group. Company tends to give you energy. Quieter colleagues may need you to pause so that they can come in.",
 even:"You move between talking things through and thinking them over first. You can open a discussion or sit back and reflect, depending on the setting. People may see a different side of you in different groups.",
 second:"You lean ~ more towards thinking things over first than talking them through. You tend to listen, form a view and then speak, and time alone helps you recover your energy. Others may not realise how much you have to offer until you say it, so share a thought before it feels finished."},
{first:"You lean ~ more towards concrete detail than wider possibilities. You notice what is actually there: the facts, the figures, the steps. People can rely on you to keep a plan realistic. Now and then, ask what the details might add up to.",
 even:"You pay attention to both the detail and the bigger picture. You can check the facts and still ask where they lead. This helps you explain practical people and imaginative people to each other.",
 second:"You lean ~ more towards wider possibilities than concrete detail. You look for patterns and wonder what could come next. You often bring a fresh angle to a familiar problem. Your ideas land better when you add one or two solid facts."},
{first:"You lean ~ more towards impartial reasoning than the effect on people. You weigh the case, look for consistency and say plainly what needs fixing. People come to you for a straight view. They may take it better if you first show that you have understood their position.",
 even:"You weigh the reasoning and the people together. You can be fair and still be kind about it. Some decisions may take you longer, because you can feel the pull of both.",
 second:"You lean ~ more towards the effect on people than impartial reasoning. You notice how a decision will be felt, and you try to keep relationships whole. People tend to feel heard by you. Hard messages may be difficult to give, so plan the words beforehand."},
{first:"You lean ~ more towards a settled plan than room to adapt. You like to know what is happening and when, and to finish what you start. Teams value your reliability. A sudden change may unsettle you, so leave some slack in your plans.",
 even:"You like some structure and some freedom. You can work to a plan and change it without much fuss. It helps to tell your team which parts you see as fixed and which are open.",
 second:"You lean ~ more towards room to adapt than a settled plan. You stay open to new information and tend to be at ease when things change. You are useful when a situation is still unclear. Others may want firmer dates from you than you would choose yourself."},
{first:"You lean ~ more towards staying steady under pressure than feeling it strongly. Setbacks and sudden demands tend to pass without disturbing you much. People may look to you when things go wrong. Tell others when something matters to you, because calm can look like a lack of concern.",
 even:"You stay steady in some pressured moments and feel others strongly. What is at stake probably makes the difference. Notice which situations unsettle you, so that you can prepare for them.",
 second:"You lean ~ more towards feeling pressure strongly than staying steady under it. You care about how things turn out, and that can make you prepare well. A setback may stay with you for a while. A short pause, or a talk with someone you trust, can help before you respond."}];
const DO={join:"and",lead:"More than anything else here, you ",
 T:["join in","You like to be where things are happening, and you bring others along with you. Groups often feel more complete with you in them.","Joining a group for its own sake matters less to you than taking the lead or building close bonds."],
 L:["take the lead","You suggest a way forward, divide the work and push for a decision. Groups tend to move faster with you in them.","You are less likely to take charge than to join in or build close bonds."],
 C:["build personal bonds","You notice how people are and make time for them one to one. A few people probably know you very well.","You may take longer to open up to people than to join in or take the lead."],
 all:"You join in, take the lead and build bonds in about equal measure, and probably adjust to what the group needs."};
const LIKE={join:"as well as",lead:"What you welcome most from others is ",
 T:["being included","An invitation or a “what do you think?” means a good deal to you. You may notice quickly when you are left out.","Being invited to everything matters less to you than guidance or warmth."],
 L:["a clear lead","You tend to do well when someone experienced sets the priorities and tells you what is expected. Vague instructions may frustrate you.","You would rather be included and trusted than told what to do."],
 C:["warmth and trust","You tend to do well with people who take a personal interest in you. A purely formal workplace may feel cold to you.","You look for personal warmth from others less than for inclusion or guidance."],
 all:"You welcome being included, being guided and being cared for in about equal measure."};
const DIFF={
 T:["You join in more readily than you look for an invitation. People may not realise that you would like to be asked, too.","You like to be invited more than you put yourself forward. Others may read this as lack of interest, so let them know you are keen."],
 L:["You are more comfortable giving a lead than following one. A manager who gives you some freedom may suit you better than one who checks every step.","You value a clear lead more than you look to take the lead yourself. Leading one small piece of work could be a gentle stretch."],
 C:["You offer warmth more readily than you ask for it. Let people support you as well.","You value warmth more than you show it. A small first step from you may bring out what you hope for from others."]};

// When none of the three differs clearly, so that every report has this card.
const MATCHED="What you give and what you look for are well matched. You tend to treat others much as you like to be treated. Some people may want something different from you, so ask what would help them.";

// pairs: 0-4 (index in SCALE). Leaning per theme, from -16 (all second side) to 16 (all first side).
function leanings(pairs){
  return THEMES.map((_,k)=>pairs.reduce((sum,v,i)=>i%THEMES.length===k?sum+(2-v)*(Math.floor(i/THEMES.length)%2?-1:1):sum,0));
}
// The leanings as 0-100 factors for the fit calculation. Internal: show inWords(), not the number.
function factors(pairs){
  const [talk,detail,reason,plan,steady]=leanings(pairs),pct=x=>Math.round((x+16)/32*100);
  return{outgoing:pct(talk),open:pct(-detail),agreeable:pct(-reason),organised:pct(plan),calm:pct(steady)};
}
// For the short trial: the leaning per factor from only the pairs answered, from -1 to 1.
function lean(pairs){
  const [talk,detail,reason,plan,steady]=THEMES.map((_,k)=>{
    const got=pairs.map((v,i)=>v==null||i%THEMES.length!==k?null:(2-v)*(Math.floor(i/THEMES.length)%2?-1:1)/2).filter(x=>x!=null);
    return got.length?got.reduce((x,y)=>x+y,0)/got.length:0});
  return{outgoing:talk,open:-detail||0,agreeable:-reason||0,organised:plan,calm:steady};
}
// What the trial says about the strongest leaning, for either side of it.
const STRONG={
 outgoing:["You talk ideas through well","You think before you speak"],
 open:["You look for new possibilities","You notice the detail"],
 agreeable:["You think of the people first","You weigh things up fairly"],
 organised:["You like to plan and finish","You stay at ease when plans change"],
 calm:["You stay steady under pressure","You care how things turn out"]};
// The trial's questions, drawn afresh for each visitor: ten pairs and two ranking sets, in a mixed order.
// Each theme gets two pairs, one worded each way round, so always tapping the same side leans nowhere.
function draw(){
  const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const pick=(list,n)=>shuffle(list).slice(0,n),all=PAIRS.map((_,i)=>i),T=THEMES.length;
  const pairs=shuffle(THEMES.flatMap((_,k)=>[0,1].flatMap(way=>pick(all.filter(i=>i%T===k&&Math.floor(i/T)%2===way),1)))).map(i=>({type:"pairs",i}));
  const [first,second]=pick(SETS.map((_,i)=>i),2).map(i=>({type:"sets",i}));
  return[...pairs.slice(0,4),first,...pairs.slice(4,7),second,...pairs.slice(7)];
}
function inWords(factor){
  const x=factor/100*32-16,gap=Math.round(Math.abs(x));
  return gap<=3?"About equal":`${gap>=10?"Clearly":"A little"} ${x>0?"this way":"the other way"}`;
}
// sets: statement indexes in the order chosen, first choice first.
function describe(pairs,sets){
  const leans=leanings(pairs),work=THEMES.map((t,k)=>{
    const lean=leans[k],gap=Math.abs(lean);
    return gap<=3?t.even:(lean>0?t.first:t.second).replace("~",gap>=10?"clearly":"a little")});
  const total=from=>{const s={T:0,L:0,C:0};
    for(let i=from;i<from+8;i++)sets[i].forEach((st,place)=>s[SETS[i][0][st]]+=3-place);return s};
  const say=(s,W)=>{
    const [a,b,c]=["T","L","C"].sort((x,y)=>s[y]-s[x]);
    if(s[a]-s[c]<=2)return W.all;
    const level=s[a]-s[b]<=2, out=[level?`${W.lead}${W[a][0]} ${W.join} ${W[b][0]}, in about equal measure.`:`${W.lead}${W[a][0]}.`,W[a][1]];
    if(level)out.push(W[b][1]);
    if(s[b]-s[c]>=3)out.push(W[c][2]);
    return out.join(" ")};
  const d=total(0),l=total(8),people=[say(d,DO),say(l,LIKE)];
  const k=["T","L","C"].sort((x,y)=>Math.abs(d[y]-l[y])-Math.abs(d[x]-l[x]))[0];
  people.push(Math.abs(d[k]-l[k])>=3?DIFF[k][d[k]>l[k]?0:1]:MATCHED);
  return{work,people};
}

window.PP_PERSONAL = { PAIRS, SCALE, SETS, RANKS, LIKES, FACTORS: ["outgoing", "open", "agreeable", "organised", "calm"], factors, inWords, describe, lean, STRONG, draw };
})();
