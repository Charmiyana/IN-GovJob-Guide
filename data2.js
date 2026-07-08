// Exam Calendar Events
const EXAM_CALENDAR=[
  {id:1,jobId:3,jobName:"SSC CGL",org:"SSC",dates:{notification:"Jan 2026",applicationStart:"Feb 2026",lastDate:"Mar 2026",admitCard:"May 2026",examDate:"Jun 2026",result:"Sep 2026"},status:"Ongoing"},
  {id:2,jobId:5,jobName:"Railway Group D",org:"RRB",dates:{notification:"Dec 2025",applicationStart:"Jan 2026",lastDate:"Feb 2026",admitCard:"Apr 2026",examDate:"May 2026",result:"Aug 2026"},status:"Ongoing"},
  {id:3,jobId:11,jobName:"NDA I 2026",org:"UPSC",dates:{notification:"Dec 2025",applicationStart:"Jan 2026",lastDate:"Feb 2026",admitCard:"Mar 2026",examDate:"Apr 2026",result:"Jun 2026"},status:"Ongoing"},
  {id:4,jobId:8,jobName:"IBPS PO",org:"IBPS",dates:{notification:"Jun 2026",applicationStart:"Jul 2026",lastDate:"Aug 2026",admitCard:"Sep 2026",examDate:"Oct 2026",result:"Dec 2026"},status:"Upcoming"},
  {id:5,jobId:14,jobName:"UPSC CSE Prelims",org:"UPSC",dates:{notification:"Feb 2026",applicationStart:"Feb 2026",lastDate:"Mar 2026",admitCard:"May 2026",examDate:"Jun 2026",result:"Jul 2026"},status:"Ongoing"},
  {id:6,jobId:2,jobName:"SSC CHSL",org:"SSC",dates:{notification:"Mar 2026",applicationStart:"Mar 2026",lastDate:"Apr 2026",admitCard:"Jun 2026",examDate:"Jul 2026",result:"Oct 2026"},status:"Ongoing"},
  {id:7,jobId:10,jobName:"SBI PO",org:"SBI",dates:{notification:"Jul 2026",applicationStart:"Aug 2026",lastDate:"Sep 2026",admitCard:"Oct 2026",examDate:"Nov 2026",result:"Jan 2027"},status:"Upcoming"},
  {id:8,jobId:6,jobName:"Railway NTPC",org:"RRB",dates:{notification:"Feb 2026",applicationStart:"Mar 2026",lastDate:"Apr 2026",admitCard:"Jun 2026",examDate:"Jul 2026",result:"Oct 2026"},status:"Ongoing"},
  {id:9,jobId:13,jobName:"Police Constable",org:"State Police",dates:{notification:"Apr 2026",applicationStart:"Apr 2026",lastDate:"May 2026",admitCard:"Jul 2026",examDate:"Aug 2026",result:"Oct 2026"},status:"Upcoming"},
  {id:10,jobId:19,jobName:"RBI Grade B",org:"RBI",dates:{notification:"May 2026",applicationStart:"Jun 2026",lastDate:"Jul 2026",admitCard:"Aug 2026",examDate:"Sep 2026",result:"Nov 2026"},status:"Upcoming"},
  {id:11,jobId:1,jobName:"SSC MTS",org:"SSC",dates:{notification:"Jan 2026",applicationStart:"Feb 2026",lastDate:"Mar 2026",admitCard:"Jun 2026",examDate:"Jul 2026",result:"Oct 2026"},status:"Ongoing"},
  {id:12,jobId:16,jobName:"CTET",org:"CBSE",dates:{notification:"Apr 2026",applicationStart:"May 2026",lastDate:"Jun 2026",admitCard:"Jul 2026",examDate:"Aug 2026",result:"Sep 2026"},status:"Upcoming"},
  {id:13,jobId:4,jobName:"SSC JE",org:"SSC",dates:{notification:"Apr 2026",applicationStart:"May 2026",lastDate:"Jun 2026",admitCard:"Aug 2026",examDate:"Sep 2026",result:"Dec 2026"},status:"Upcoming"},
  {id:14,jobId:9,jobName:"IBPS Clerk",org:"IBPS",dates:{notification:"Jul 2026",applicationStart:"Aug 2026",lastDate:"Sep 2026",admitCard:"Oct 2026",examDate:"Nov 2026",result:"Jan 2027"},status:"Upcoming"},
  {id:15,jobId:18,jobName:"AFCAT",org:"IAF",dates:{notification:"Apr 2026",applicationStart:"May 2026",lastDate:"Jun 2026",admitCard:"Jul 2026",examDate:"Aug 2026",result:"Oct 2026"},status:"Upcoming"}
];

// Cutoff Data (previous years)
const CUTOFF_DATA={
  3:{years:[{year:2022,general:142,obc:130,sc:120,st:108},{year:2023,general:148,obc:134,sc:123,st:112},{year:2024,general:155,obc:140,sc:127,st:116}],trend:"increasing",difficulty:"High",selectionRatio:"1:25"},
  5:{years:[{year:2022,general:70,obc:65,sc:55,st:48},{year:2023,general:72,obc:67,sc:57,st:50},{year:2024,general:75,obc:69,sc:59,st:52}],trend:"stable",difficulty:"Medium",selectionRatio:"1:8"},
  8:{years:[{year:2022,general:65,obc:58,sc:50,st:42},{year:2023,general:68,obc:61,sc:52,st:44},{year:2024,general:71,obc:63,sc:55,st:46}],trend:"increasing",difficulty:"High",selectionRatio:"1:30"},
  14:{years:[{year:2022,general:93,obc:88,sc:80,st:77},{year:2023,general:95,obc:89,sc:82,st:78},{year:2024,general:96,obc:90,sc:83,st:79}],trend:"stable",difficulty:"Very High",selectionRatio:"1:400"},
  1:{years:[{year:2022,general:52,obc:46,sc:40,st:35},{year:2023,general:54,obc:48,sc:41,st:36},{year:2024,general:56,obc:50,sc:43,st:38}],trend:"increasing",difficulty:"Medium",selectionRatio:"1:15"},
  2:{years:[{year:2022,general:125,obc:116,sc:105,st:95},{year:2023,general:130,obc:120,sc:109,st:98},{year:2024,general:135,obc:124,sc:112,st:101}],trend:"increasing",difficulty:"Medium",selectionRatio:"1:20"},
  6:{years:[{year:2022,general:68,obc:62,sc:55,st:48},{year:2023,general:70,obc:64,sc:56,st:49},{year:2024,general:73,obc:66,sc:58,st:51}],trend:"stable",difficulty:"Medium",selectionRatio:"1:10"},
  9:{years:[{year:2022,general:60,obc:54,sc:46,st:38},{year:2023,general:63,obc:56,sc:48,st:40},{year:2024,general:66,obc:58,sc:50,st:42}],trend:"increasing",difficulty:"Medium",selectionRatio:"1:15"},
  10:{years:[{year:2022,general:70,obc:63,sc:55,st:47},{year:2023,general:73,obc:66,sc:57,st:49},{year:2024,general:76,obc:68,sc:59,st:51}],trend:"increasing",difficulty:"High",selectionRatio:"1:35"},
  11:{years:[{year:2022,general:355,obc:355,sc:355,st:355},{year:2023,general:360,obc:360,sc:360,st:360},{year:2024,general:365,obc:365,sc:365,st:365}],trend:"increasing",difficulty:"High",selectionRatio:"1:50"}
};

const STUDY_MATERIALS={
  "Quantitative Aptitude":{icon:"🔢",topics:["Number System","Percentage","Profit & Loss","Time & Work","Time & Distance","Algebra","Geometry","DI"],resources:[{type:"book",name:"RS Aggarwal — Quantitative Aptitude",link:"#"},{type:"youtube",name:"Adda247 — Complete Quant",link:"https://youtube.com/@adda247"},{type:"youtube",name:"Khan Sir — Math Tricks",link:"https://youtube.com/@khansirofficial"},{type:"platform",name:"Testbook Practice",link:"https://testbook.com"}]},
  "Reasoning Ability":{icon:"🧩",topics:["Coding-Decoding","Blood Relations","Syllogism","Seating Arrangement","Puzzles","Series","Analogy"],resources:[{type:"book",name:"RS Aggarwal — Reasoning",link:"#"},{type:"youtube",name:"Exampur — Reasoning Tricks",link:"https://youtube.com/@exampur"},{type:"platform",name:"Gradeup Tests",link:"https://gradeup.co"}]},
  "English Language":{icon:"📝",topics:["Reading Comprehension","Grammar","Vocabulary","Error Detection","Sentence Improvement","Para Jumbles"],resources:[{type:"book",name:"Wren & Martin — English Grammar",link:"#"},{type:"youtube",name:"Adda247 — English",link:"https://youtube.com/@adda247"},{type:"platform",name:"Grammarly Blog",link:"https://grammarly.com/blog"}]},
  "General Knowledge":{icon:"🌍",topics:["Indian History","Geography","Polity","Economy","Science","Current Affairs","Sports"],resources:[{type:"book",name:"Lucent GK — Complete Book",link:"#"},{type:"youtube",name:"StudyIQ — Current Affairs",link:"https://youtube.com/@studyiq"},{type:"youtube",name:"Khan Sir — GK/GS",link:"https://youtube.com/@khansirofficial"},{type:"platform",name:"GKToday.in",link:"https://www.gktoday.in"}]}
};

const PLATFORMS=[
  {name:"Sarkari Result",link:"https://www.sarkariresult.com",description:"Latest Govt job notifications",icon:"🔔"},
  {name:"FreeJobAlert",link:"https://www.freejobalert.com",description:"Free job alerts",icon:"📢"},
  {name:"Testbook",link:"https://testbook.com",description:"Mock tests & preparation",icon:"📖"},
  {name:"Adda247",link:"https://www.adda247.com",description:"Exam preparation",icon:"🎓"},
  {name:"Unacademy",link:"https://unacademy.com",description:"Online learning",icon:"🖥️"}
];

const ASSISTANT_INTENTS=[
  {patterns:["hello","hi","hey","namaste"],response:"Hello! Welcome to InGov Job Guide.\n\nI can help you with:\n• Finding eligible jobs by qualification\n• Exam details and preparation tips\n• Salary and career information\n• Age limits and relaxation rules\n\nTry asking: \"Jobs for B.Tech\" or \"Tell me about SSC CGL\""},
  {patterns:["10th","tenth","matric","10th pass"],action:"filter",filterParams:{qualification:"10th"}},
  {patterns:["inter","12th","intermediate","+2"],action:"filter",filterParams:{qualification:"12th"}},
  {patterns:["degree","graduate","graduation"],action:"filter",filterParams:{qualification:"degree"}},
  {patterns:["b.tech","btech","engineering"],action:"filter",filterParams:{qualification:"b.tech"}},
  {patterns:["b.sc","bsc","science"],action:"filter",filterParams:{qualification:"b.sc"}},
  {patterns:["b.com","bcom","commerce"],action:"filter",filterParams:{qualification:"b.com"}},
  {patterns:["banking","bank","ibps","sbi"],response:"Banking Exams:\n\n• IBPS PO — Degree, age 20-30, ₹42-52K\n• IBPS Clerk — Degree, age 20-28, ₹28-35K\n• SBI PO — Degree, age 21-30, ₹45-58K\n• RBI Grade B — Degree, age 21-30, ₹65-85K\n\nPreparation: Focus on Quant, Reasoning & Current Affairs. Practice mock tests daily."},
  {patterns:["ssc","staff selection"],response:"SSC Exams:\n\n• MTS — 10th, age 18-25, ₹18-22K\n• CHSL — 12th, age 18-27, ₹25-35K\n• CGL — Degree, age 18-32, ₹35-65K\n• JE — B.Tech, age 18-32, ₹35-55K\n\nRS Aggarwal books are the gold standard for SSC preparation."},
  {patterns:["railway","rrb","train"],response:"Railway Exams:\n\n• Group D — 10th, age 18-33, ₹18-22K\n• NTPC — 12th+, age 18-33, ₹25-55K\n• ALP — 12th+ITI, age 18-30, ₹25-35K\n\nLargest vacancies in India. Physical fitness important for Group D."},
  {patterns:["defence","army","navy","nda","cds"],response:"Defence Jobs:\n\n• NDA — 12th PCM, Male, age 16.5-19.5\n• CDS — Degree, age 19-25\n• AFCAT — Degree/B.Tech, age 20-26\n• Navy SSR — 12th PCM, Male, age 17-20\n\nPhysical fitness and SSB interview preparation are essential."},
  {patterns:["upsc","ias","ips","civil services"],response:"UPSC Civil Services:\n\nIndia's most prestigious examination.\n\n• Eligibility: Any Degree, age 21-32\n• Posts: IAS, IPS, IFS, IRS\n• Salary: ₹56,000 to ₹2,50,000+\n• Attempts: Gen-6, OBC-9, SC/ST-Unlimited\n\nStart with NCERT books. Dedicate 1-2 years for preparation."},
  {patterns:["salary","pay","kitna"],response:"Government Job Salaries:\n\n• SSC MTS: ₹18-22K\n• SSC CGL: ₹35-65K\n• Banking PO: ₹42-58K\n• UPSC IAS: ₹56K-2.5L\n• RBI Grade B: ₹65-85K\n\nAdditional benefits: DA, HRA, Medical, Pension, Job Security."},
  {patterns:["prepare","study","tips","strategy"],response:"Preparation Strategy:\n\n1. Download syllabus from official site\n2. RS Aggarwal for Quant & Reasoning\n3. Wren & Martin for English\n4. Lucent GK for General Awareness\n5. Solve previous year papers\n6. Take daily mock tests\n7. Current affairs — StudyIQ YouTube\n\nConsistency is more important than intensity."},
  {patterns:["age","age limit","relaxation"],response:"Age Relaxation by Category:\n\n• General: No relaxation\n• OBC: +3 years\n• SC/ST: +5 years\n• EWS: No relaxation\n• PwD: +10 years\n\nNote: Defence exams (NDA, CDS) have no category relaxation."},
  {patterns:["thank","thanks"],response:"You're welcome! Best of luck with your preparation.\n\nRemember: Consistency and discipline are the keys to cracking government exams."},
  {patterns:["help","what can you do","features"],response:"I can help you with:\n\n1. Find jobs by qualification\n2. Exam information and dates\n3. Preparation strategies\n4. Salary details\n5. Age limit rules\n6. Career guidance\n\nJust type your question or your qualification."}
];

const ROADMAP_TEMPLATES={
  "10th":[{step:1,age:"15-17",title:"Immediate Options",action:"Apply for Railway Group D, SSC MTS, Police Constable",icon:"📌"},{step:2,age:"17-18",title:"Continue Education",action:"Complete 12th. Choose MPC for Defence, BiPC for Medical.",icon:"📖"},{step:3,age:"18+",title:"Apply Now",action:"SSC MTS, Railway Group D, FCI Watchman",icon:"📝"},{step:4,age:"18-20",title:"Next Goal",action:"Complete 12th to unlock CHSL, NDA, NTPC",icon:"🎯"}],
  "inter_mpc":[{step:1,age:"16-19",title:"Defence Opportunity",action:"Apply for NDA immediately if male. Navy SSR/AA. Strict age limit.",icon:"🎖️"},{step:2,age:"18+",title:"SSC & Railway",action:"SSC CHSL, Railway NTPC, Railway ALP",icon:"📝"},{step:3,age:"18-21",title:"Higher Education",action:"Pursue B.Tech/B.Sc for GATE and PSU jobs",icon:"🎓"},{step:4,age:"21+",title:"Graduate Level",action:"SSC CGL, Banking, UPSC, CDS — all doors open",icon:"🎯"}],
  "inter_bipc":[{step:1,age:"17-18",title:"Current Options",action:"SSC CHSL, Railway NTPC. Consider Nursing/Pharmacy.",icon:"📌"},{step:2,age:"18-21",title:"Higher Education",action:"B.Sc Biology/Nursing/Pharmacy for specialized jobs",icon:"🎓"},{step:3,age:"21+",title:"After Degree",action:"SSC CGL, Banking, UPSC, Teaching (CTET)",icon:"📝"},{step:4,age:"25+",title:"Long-term",action:"UPSC / State PSC for top positions",icon:"🎯"}],
  "inter_mec":[{step:1,age:"17-18",title:"Current Options",action:"SSC CHSL, Railway NTPC",icon:"📌"},{step:2,age:"18-21",title:"Higher Education",action:"B.Com / BBA for banking & commerce jobs",icon:"🎓"},{step:3,age:"21+",title:"Banking & SSC",action:"IBPS PO/Clerk, SBI PO, SSC CGL",icon:"🏦"},{step:4,age:"25+",title:"Premium Goals",action:"RBI Grade B, UPSC, State PSC",icon:"🎯"}],
  "degree":[{step:1,age:"21+",title:"Start Applying",action:"SSC CGL, IBPS PO/Clerk, SBI PO",icon:"📌"},{step:2,age:"21-25",title:"Defence Option",action:"CDS for Armed Forces. AFCAT for Air Force.",icon:"⚔️"},{step:3,age:"21-30",title:"Banking Career",action:"IBPS PO, SBI PO, RBI Grade B",icon:"🏦"},{step:4,age:"21-32",title:"Ultimate Goal",action:"UPSC CSE for IAS/IPS. 1-2 years preparation needed.",icon:"🎯"}],
  "b.tech":[{step:1,age:"21+",title:"Engineering Jobs",action:"SSC JE, Railway JE, State JE exams",icon:"⚙️"},{step:2,age:"21+",title:"GATE Exam",action:"GATE for PSU jobs (NTPC, BHEL, ONGC, ISRO, DRDO)",icon:"🔬"},{step:3,age:"21-30",title:"General Exams",action:"SSC CGL, Banking, AFCAT",icon:"📝"},{step:4,age:"21-32",title:"Top Goal",action:"UPSC CSE (IAS) or Indian Engineering Services (IES)",icon:"🎯"}],
  "b.sc":[{step:1,age:"21+",title:"Start Now",action:"SSC CGL, Banking, State PSC",icon:"📌"},{step:2,age:"21-30",title:"Teaching Career",action:"CTET/TET for govt schools. B.Ed needed.",icon:"📚"},{step:3,age:"21-25",title:"Defence",action:"CDS, AFCAT (Technical Branch)",icon:"🎖️"},{step:4,age:"21-32",title:"Premium Goal",action:"UPSC with Science optional — very scoring!",icon:"🎯"}]
};

const QUALIFICATIONS=[{value:"10th",label:"10th Pass (SSC/Matric)",icon:"📄"},{value:"12th",label:"12th / Intermediate",icon:"📃"},{value:"degree",label:"Degree (BA/B.Com/BBA)",icon:"🎓"},{value:"b.tech",label:"B.Tech / Engineering",icon:"⚙️"},{value:"b.sc",label:"B.Sc (Science)",icon:"🔬"},{value:"b.com",label:"B.Com (Commerce)",icon:"📊"}];
const STREAMS={"12th":[{value:"mpc",label:"MPC (Math, Physics, Chemistry)",icon:"📐"},{value:"bipc",label:"BiPC (Biology, Physics, Chemistry)",icon:"🧬"},{value:"mec",label:"MEC (Math, Economics, Commerce)",icon:"📈"},{value:"cec",label:"CEC (Civics, Economics, Commerce)",icon:"⚖️"},{value:"all",label:"Other / General",icon:"📋"}]};
const CATEGORIES=[{value:"General",label:"General"},{value:"OBC",label:"OBC"},{value:"SC",label:"SC"},{value:"ST",label:"ST"},{value:"EWS",label:"EWS"}];
const GENDERS=[{value:"male",label:"Male"},{value:"female",label:"Female"}];
