import express from 'express';
import SiteContent from '../models/SiteContent.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const DEFAULT_DATA = {
  "org": {
    "name": "Dwell For Christ",
    "fullName": "Dwell For Christ — Hope to Millions | South India Mission",
    "tagline": "Preaching the gospel where Christ is not known... — Romans 15:20",
    "shortTagline": "Hope to Millions Ministry, South India",
    "email": "southindiamission@gmail.com",
    "email2": "dwellforchrist@gmail.com",
    "phone": "+91-9182580729",
    "phone2": "+91-9885674515",
    "whatsapp": "919182580729",
    "address": "Pathamaguluru Village, Santhamaguluru Mandal, Prakasam District, Andhra Pradesh, South India — Pin Code 523302",
    "mapShort": "Pathamaguluru, Prakasam District, Andhra Pradesh 523302",
    "facebook": "http://www.facebook.com/roony.talluri",
    "socials": {
      "facebook": "http://www.facebook.com/roony.talluri",
      "instagram": "#",
      "x": "#",
      "linkedin": "#",
      "youtube": "#"
    },
    "logoText": "Dwell For Christ",
    "biblePdfUrl": "https://dn760103.eu.archive.org/0/items/NewRevisedStandardVersionBible/New%20Revised%20Standard%20Version%20Bible.pdf",
    "heroScripture": "For I was hungry and you gave me something to eat, I was thirsty and you gave me something to drink... — Matthew 25:35-36",
    "donationScripture": "The gospel shall be preached in all the world for a witness unto all nations. — Matthew 24:14"
  },
  "hero": {
    "eyebrow": "South India Mission • Since 1980s • Prakasam District, Andhra Pradesh",
    "title": "Dwell For Christ — preaching where Christ is not yet known.",
    "subtitle": "Founded by Talluri Joseph in the 1980s and carried forward by Talluri Suresh Paul & Talluri Roni Joseph. We plant churches, drill bore wells, feed the hungry, clothe the poor, equip widows, give Bibles and train pastors across tribal and remote villages.",
    "ctaPrimary": "Donate Now",
    "ctaSecondary": "Explore Our Mission",
    "images": []
  },
  "pillars": [
    "Love God",
    "Connect Poor",
    "Feed Hungry",
    "Spread the Word"
  ],
  "serviceTimes": [
    {
      "day": "Sunday",
      "items": [
        "9:30 AM – 10:30 AM Sunday School",
        "12:00 PM – 2:00 PM Inaugural Service"
      ]
    },
    {
      "day": "Wednesday",
      "items": [
        "5:30 AM – 6:30 AM Bible Study",
        "7:00 PM – 8:00 PM Teen Church"
      ]
    }
  ],
  "impact": [
    {
      "label": "Villages Reached",
      "value": 120,
      "suffix": "+"
    },
    {
      "label": "Bore Wells Gifted",
      "value": 48,
      "suffix": "+"
    },
    {
      "label": "Bibles Distributed",
      "value": 15000,
      "suffix": "+"
    },
    {
      "label": "Families Clothed & Fed",
      "value": 25000,
      "suffix": "+"
    }
  ],
  "programs": [
    {
      "key": "bore-wells",
      "title": "Bore Wells — Clean Water",
      "icon": "💧",
      "description": "Free bore wells for poor churches & villages in Andhra Pradesh. Water is life — your gift gives hundreds safe water.",
      "image": ""
    },
    {
      "key": "blankets",
      "title": "Blankets & Winter Relief",
      "icon": "🧣",
      "description": "Blankets, mosquito nets and sweaters for elderly, widows, orphans and remote tribal families each winter.",
      "image": ""
    },
    {
      "key": "children",
      "title": "Children & Orphan Care",
      "icon": "🧒",
      "description": "Food, clothing, shelter, schooling and love for orphans, poor and daily-labour families. Many church members are children in need.",
      "image": ""
    },
    {
      "key": "bibles",
      "title": "Telugu Bibles",
      "icon": "📖",
      "description": "Bibles for the poor, elderly, widows, handicapped and newly baptized believers who cannot afford one.",
      "image": ""
    },
    {
      "key": "sewing",
      "title": "Sewing Machines for Widows",
      "icon": "🧵",
      "description": "A sewing machine gives a destitute widow dignity — repair clothes, earn a living, support her children.",
      "image": ""
    },
    {
      "key": "church-work",
      "title": "Church Planting & Village Work",
      "icon": "⛪",
      "description": "Gospel to unreached places, strengthening churches spiritually and morally, serving orphans, poor and labourers.",
      "image": ""
    },
    {
      "key": "conference",
      "title": "Pastors Bible Conference",
      "icon": "🤝",
      "description": "Unity, training and deepening of God's Word so pastors better serve communities and spread salvation.",
      "image": ""
    }
  ],
  "projects": [
    {
      "title": "Bore Wells for Churches & Villages",
      "status": "Current",
      "category": "Bore Wells",
      "progress": 72,
      "image": "",
      "description": "Water is life, yet many have no clean water. We drill free bore wells for needy churches in Andhra Pradesh. Contact us to sponsor a well."
    },
    {
      "title": "Winter Blankets, Nets & Sweaters",
      "status": "Current",
      "category": "Blankets",
      "progress": 64,
      "image": "",
      "description": "Each winter we visit elderly, widows, orphans and tribal hamlets with blankets, mosquito nets and sweaters — plus the Word of God. New or used clothes welcome."
    },
    {
      "title": "Care for Children, Orphans & Elderly",
      "status": "Current",
      "category": "Children",
      "progress": 58,
      "image": "",
      "description": "Food, clothing, shelter and schooling for orphans, poor children and elderly. Evangelizing the unreached, caring for persecuted Christians."
    },
    {
      "title": "Telugu Bibles for New Believers",
      "status": "Current",
      "category": "Bibles",
      "progress": 81,
      "image": "",
      "description": "Everyone deserves a Bible. We give Telugu Bibles to the poor, aged, widows, handicapped and newly baptized. Help bring hope through your donation."
    },
    {
      "title": "Sewing Machines for Widows",
      "status": "Current",
      "category": "Sewing Machines",
      "progress": 47,
      "image": "",
      "description": "Widows left without support receive a sewing machine — a way to repair clothes and earn a living by sewing for others."
    },
    {
      "title": "Village Church Work & Outreach",
      "status": "Current",
      "category": "Church Work",
      "progress": 69,
      "image": "",
      "description": "Following God's righteousness to unreached places. Strengthening the Lord's work spiritually and morally among orphans, poor and labourers."
    },
    {
      "title": "Pastors Bible Conference",
      "status": "Completed",
      "category": "Bible Conference",
      "progress": 100,
      "image": "",
      "description": "Pastors sharpen skills, deepen understanding of God's Word and unite to serve communities and spread salvation. Completed with joy — next edition planned."
    }
  ],
  "beliefs": [
    {
      "title": "Faith in God",
      "verse": "2 Corinthians 5:7 — For we walk by faith, not by sight.",
      "desc": "We trust God as ultimate source of wisdom, guidance and provision, seeking His will in all things."
    },
    {
      "title": "Honesty & Integrity",
      "verse": "Proverbs 11:3 — The integrity of the upright guides them.",
      "desc": "We do ministry with transparency, fairness and ethical conduct toward donors, partners and villagers."
    },
    {
      "title": "Service & Stewardship",
      "verse": "1 Peter 4:10 — Use whatever gift you have received to serve others.",
      "desc": "Like Jesus the servant-leader, we steward talents, time and finances to serve the least."
    },
    {
      "title": "Love & Compassion",
      "verse": "John 13:34 — Love one another. As I have loved you, so you must love one another.",
      "desc": "Empathy, kindness and forgiveness — reflecting God's unconditional love to tribal and poor families."
    },
    {
      "title": "Excellence & Diligence",
      "verse": "Colossians 3:23 — Whatever you do, work at it with all your heart, as working for the Lord.",
      "desc": "Our bore wells, Bibles, conferences and relief are done with best effort as offering to God."
    },
    {
      "title": "Humility & Teachability",
      "verse": "Proverbs 15:33 — Humility comes before honor.",
      "desc": "We keep learning, welcome correction and seek wisdom from pastors, elders and partners."
    },
    {
      "title": "Gratitude & Contentment",
      "verse": "1 Thessalonians 5:18 — Give thanks in all circumstances.",
      "desc": "Content, thankful, free from greed — acknowledging God's provision in scarcity and abundance."
    },
    {
      "title": "Unity & Collaboration",
      "verse": "Psalm 133:1 — How good and pleasant it is when God's people live together in unity!",
      "desc": "We build with individual members, ministries, congregations and unreached villages together."
    },
    {
      "title": "Perseverance & Resilience",
      "verse": "Galatians 6:9 — Let us not become weary in doing good...",
      "desc": "Through loss, hardship and discrimination since 1987, we press on trusting God's faithfulness."
    },
    {
      "title": "Hope & Eternal Perspective",
      "verse": "Romans 15:13 — May the God of hope fill you with all joy and peace...",
      "desc": "Our work is temporary, our hope eternal — preparing the bride for Christ's return."
    }
  ],
  "vision": {
    "title": "What We Do",
    "intro": "Our Mission is to share the Gospel of Jesus Christ to all people: by working with individual members, ministries, congregations and unreached places to strengthen morally and also strengthen the Lord's work in spiritual way where the Gospel is not known.",
    "paragraphs": [
      "As Christians, we have a deep conviction to share the transformative message of Jesus Christ with people all around the world — disregarding barriers of background, culture or geography. Every individual is created in the image of God and deserves to hear the life-changing Gospel.",
      "The Bible reassures us in 1 John 4:19 that our love stems from the fact that God loved us first. Our goal is that the Word of God reaches unreached places, to save the lost, bring souls into God's kingdom, and prepare the bride for the second coming of Christ.",
      "Acts 17:30-31 underscores the Final Command — God commands all people to repent because He will judge the world with justice through Jesus, raised from the dead. And Jesus commissions us in Matthew 28:19-20: “Go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit...”",
      "We humbly acknowledge it is God alone who saves, not our efforts. We trust Him to draw people to Himself through our service and witness.",
      "Jesus reminds us in Mark 14:7 — “The poor you will always have with you.” Our attitude toward the poor, orphans, widows, the untouchable and elderly reflects our love for God. Matthew 25:40 teaches: whatever we do for the least, we do for Jesus Himself.",
      "Because we have experienced Christ's love firsthand, we serve marginalized communities so they grasp how immense God's love is. Salvation is by grace alone — and we trust God to draw people through the services we provide."
    ],
    "invitationTitle": "An Invitation",
    "invitationText": "Will you join us as we seek to “share not only the gospel of God but also our own selves” (1 Thessalonians 2:8)? We need daily prayer support as well as financial support to make this mission a reality. Thank you for visiting — we wish you deep joy in the love of Christ!",
    "verses": [
      "1 John 4:19",
      "Acts 17:30-31",
      "Matthew 28:19-20",
      "Mark 14:7",
      "Matthew 25:40",
      "1 Thessalonians 2:8"
    ]
  },
  "about": {
    "historyTitle": "Welcome to the South India Church Mission",
    "historyText": "Welcome to Hope to Millions Ministry, a beacon of hope initiated by the visionary leadership of Talluri Joseph in the 1980s. A High School headmaster with a heart for the marginalized, he recognized the need for compassion and spiritual guidance in nearby villages, inspired by Matthew 25:35-36. Tragedy struck on September 27th, 1987 with his passing — beginning years of hardship, setbacks and financial struggle. His son Talluri Suresh Paul carried the mantle with Isaiah 41:10 — 'Do not fear, for I am with you.' In 2012, Talluri Roni Joseph joined, expanding outreach to tribal, remote and forested lands where Christ was not known, through special programs, Bible studies and practical support. Being Christian in India (2.3% of population) is challenging — yet Hope to Millions shines light, offering hope, healing and the gospel, per Matthew 28:19-20.",
    "vision": "To see every unreached village in South India hear the Gospel, own a Bible, drink clean water, and gather in a thriving local church — morally strengthened and spiritually alive.",
    "mission": "To share the Gospel of Jesus Christ with all mankind, to strengthen morally and also strengthen the Lord's work in spiritual way — preaching where Christ is not known, serving orphans, widows, poor and elderly in love.",
    "leaders": [
      {
        "name": "Talluri Joseph (Founder, 1980s–1987)",
        "role": "Visionary Founder",
        "bio": "High School headmaster who began village compassion and gospel outreach. Inspired by Matthew 25:35-36."
      },
      {
        "name": "Talluri Suresh Paul",
        "role": "Senior Pastor & Director",
        "bio": "Carried the ministry through hardship after 1987 with unwavering faith (Isaiah 41:10). Leads churches, bore wells and relief."
      },
      {
        "name": "Talluri Roni Joseph (Rooney Talluri)",
        "role": "Mission Director",
        "bio": "Joined 2012. Expands to tribal/remote/forest regions, conferences, youth and digital outreach."
      }
    ],
    "values": [
      {
        "title": "Love God",
        "desc": "First commandment — worship, prayer and obedience shape every project."
      },
      {
        "title": "Connect Poor",
        "desc": "We go to remote, tribal and poor hamlets others overlook."
      },
      {
        "title": "Feed Hungry",
        "desc": "Food, blankets, wells and practical help in Jesus' name."
      },
      {
        "title": "Spread the Word",
        "desc": "Bibles, church planting and pastor training where Christ is not known."
      }
    ]
  },
  "testimonials": [
    {
      "name": "Village Pastor, Prakasam",
      "role": "Partner Pastor",
      "quote": "The bore well you gave our church serves 300 families daily. Children drink safe water and hear God's Word every Sunday."
    },
    {
      "name": "Widow Sister, Tribal Hamlet",
      "role": "Sewing Machine Recipient",
      "quote": "After my husband passed I had nothing. The sewing machine lets me feed my children with dignity. Thank you and God bless you."
    },
    {
      "name": "New Believer",
      "role": "Telugu Bible Recipient",
      "quote": "I was baptized last year and wept when I received my own Telugu Bible. Now I read daily and share with neighbours."
    }
  ],
  "gallery": [],
  "news": [
    {
      "title": "Winter Blanket Outreach — elderly, widows & tribal hamlets served",
      "date": "2025-12-18",
      "type": "Outreach",
      "excerpt": "Our team distributed blankets, mosquito nets and sweaters across remote villages, sharing the Word alongside practical help."
    },
    {
      "title": "New bore well dedicated for village church",
      "date": "2025-11-02",
      "type": "Water",
      "excerpt": "Clean safe water now flows for hundreds — free bore well gifted to a needy church in Prakasam District."
    },
    {
      "title": "Pastors Bible Conference unites servants of God",
      "date": "2025-08-24",
      "type": "Event",
      "excerpt": "Pastors sharpened skills, deepened the Word and united to better serve communities and spread salvation."
    }
  ],
  "faqs": [
    {
      "q": "How can I donate from outside India?",
      "a": "Use our secure PayPal Donate page (one-time, monthly or yearly). Or call +91-9182580729 / email southindiamission@gmail.com for bank/wire guidance. Every gift brings us closer to preaching where Christ is not known (Matthew 24:14)."
    },
    {
      "q": "Where does my donation go?",
      "a": "Choose: Bore Wells, Blankets, Children, Bibles, Sewing Machines, Church Work, Bible Conference or General Fund. 100% of designated gifts go to that program."
    },
    {
      "q": "Can I mail a gift or send clothes/blankets?",
      "a": "Yes. Mail to: Dwell for Christ, Pathamaguluru Village, Santhamaguluru Mandal, Prakasam District, Andhra Pradesh, Pin 523302, South India. We welcome new or used clothes, blankets and mosquito nets."
    },
    {
      "q": "What do you believe?",
      "a": "We are a Christian ministry rooted in Scripture — see What We Believe (faith, integrity, service, love, excellence, humility, gratitude, unity, perseverance, hope). We serve all backgrounds with love."
    },
    {
      "q": "How can my church partner or visit?",
      "a": "Email dwellforchrist@gmail.com to plan prayer, giving or a visit. We need daily prayer and financial partners (1 Thessalonians 2:8)."
    }
  ],
  "contact": {
    "mapQuery": "Pathamaguluru, Prakasam District, Andhra Pradesh 523302"
  },
  "donateInfo": {
    "eyebrow": "Secure • PayPal Protected",
    "title": "Welcome to our donation page!",
    "text": "We are a ministry committed to spreading the gospel and helping those in need — to fulfil God's desire that the gospel 'shall be preached in all the world for a witness unto all nations' (Matthew 24:14). We evangelize the unreached, plant churches, drill bore wells, care for orphans and elderly, distribute Telugu Bibles, help persecuted Christians and assist the poor. Every gift brings us one step closer. No donation is too small — every dollar counts.",
    "phoneNote": "To give, donate online via PayPal, call +91-9885674515 / +91-9182580729, or email dwellforchrist@gmail.com. To mail: Dwell for Christ, Santhamaguluru, Prakasam District, Andhra Pradesh 523302.",
    "tiers": [
      { "amount": "$10", "label": "Telugu Bible" },
      { "amount": "$25", "label": "Blanket kit" },
      { "amount": "$50", "label": "Sewing share" },
      { "amount": "$100", "label": "Bore well share" }
    ],
    "amounts": ["10", "25", "50", "100"],
    "purposes": [
      "General Fund",
      "Bore Wells — Clean Water",
      "Blankets & Winter Relief",
      "Children & Orphan Care",
      "Telugu Bibles",
      "Sewing Machines for Widows",
      "Church Planting & Village Work",
      "Pastors Bible Conference"
    ],
    "formTitle": "Donate",
    "paypalHeading": "PayPal Checkout",
    "secureLabel": "🔒 Secure",
    "invalidNote": "Complete required fields to enable PayPal.",
    "recurringNote": "Recurring gifts use PayPal Subscriptions.",
    "stepsTitle": "What happens next",
    "steps": [
      "Pay securely via PayPal",
      "Payment captured instantly",
      "Receipt emailed to you"
    ],
    "monthlyTitle": "Monthly Gift",
    "monthlyText": "$25/month supports ongoing care and ministry.",
    "monthlyButton": "Choose $25 Monthly",
    "helpTitle": "Need help?",
    "demoSummary": "Save without PayPal (demo)",
    "demoButton": "Save Donation Record",
    "savingButton": "Saving…"
  },
  "pages": {
    "home": {
      "serviceEyebrow": "Join us in person",
      "serviceTitle": "Service Times",
      "serviceButton": "Lets Hope to Jesus",
      "missionEyebrow": "Our Mission",
      "missionTitle": "Share the Gospel. Strengthen the Church. Serve the poor.",
      "missionText": "Our mission is to share the gospel of Jesus Christ with all mankind — to strengthen morally and also strengthen the Lord's work in spiritual way.",
      "visionButton": "Our Vision",
      "beliefsButton": "What We Believe",
      "ministriesEyebrow": "Ministries",
      "ministriesTitle": "Seven ways your love reaches villages",
      "ministriesText": "Bore wells, blankets, children, Bibles, sewing machines, church work & Bible conferences.",
      "ministriesButton": "All Ministries →",
      "programLinkText": "Learn more →",
      "testimonialsEyebrow": "Voices",
      "testimonialsTitle": "Fruit from the field",
      "scriptureEyebrow": "Scripture",
      "scriptureNote": "No donation is too small. Every dollar preaches, feeds, clothes and waters in Jesus' name.",
      "scriptureButton": "Contact"
    },
    "about": {
      "eyebrow": "About Us — South India Church Mission",
      "lead": "Hope to Millions Ministry — a beacon of hope & compassion initiated by Talluri Joseph in the 1980s, carried by Talluri Suresh Paul, expanded by Talluri Roni Joseph since 2012.",
      "storyTitle": "Our Story",
      "scriptures": [
        "“So do not fear, for I am with you... I will strengthen you and help you.” — Isaiah 41:10",
        "“Therefore go and make disciples of all nations...” — Matthew 28:19-20"
      ],
      "storyNote": "Being a Christian where Christianity is only 2.3% is challenging — yet we shine light in darkness with hope, healing and the gospel. Thank you for standing with us.",
      "visionTitle": "Vision",
      "missionTitle": "Mission",
      "leadershipTitle": "Leadership",
      "leadershipEmpty": "Leadership profiles coming soon.",
      "valuesEyebrow": "Love God • Connect Poor • Feed Hungry • Spread the Word",
      "valuesTitle": "What guides our work.",
      "valuesEmpty": "Values coming soon.",
      "ctaTitle": "Partner with a village church today",
      "ctaText": "Bore wells, Bibles, blankets, sewing machines — every gift preaches where Christ is not known.",
      "ctaButton": "Read Our Vision"
    },
    "programs": {
      "eyebrow": "Ministries — Seven expressions of love",
      "title": "From wells to Bibles to widows: practical gospel.",
      "lead": "Each ministry serves poor churches & villages in Andhra Pradesh — spiritually and morally strengthening where the Gospel is not known.",
      "ctaTitle": "Ready to fund hope?",
      "ctaText": "Choose Bore Wells, Blankets, Children, Bibles, Sewing Machines, Church Work or Bible Conference on the donation page.",
      "empty": "Ministries loading… if empty, publish from Admin → Content → Programs.",
      "detailLearnMore": "Learn more →",
      "detailBack": "← All Ministries",
      "detailDonateButton": "Donate to This Ministry",
      "detailContactButton": "Contact Us",
      "detailNotFoundTitle": "Program not found",
      "detailNotFoundText": "This ministry could not be found. Browse all ministries from the Programs page.",
      "detailNotFoundButton": "View All Ministries"
    },
    "projects": {
      "eyebrow": "Projects — Past, present & next wells",
      "title": "Current campaigns and completed impact.",
      "lead": "Blankets • Children • Bore Wells • Bibles • Sewing Machines • Church Work • Bible Conference. Every campaign is donor-funded, field-verified and prayerfully reported.",
      "currentTitle": "Current Projects",
      "currentNote": "Your donation can make a difference in hundreds of lives.",
      "currentEmpty": "No current projects yet. Add one from Admin → Content → Projects.",
      "completedTitle": "Completed & Ongoing Celebrations",
      "completedEmpty": "Completed stories will appear here."
    },
    "gallery": {
      "eyebrow": "Gallery — Moments of service & dignity",
      "title": "See love in action across South India.",
      "lead": "Bore wells, blanket outreaches, Bible gifts, sewing machines, village churches & conferences. Click any image to view. Every image editable from admin.",
      "empty": "No images in this category yet."
    },
    "news": {
      "eyebrow": "Updates — News, reports & prayer letters",
      "title": "Stewardship means honest, timely stories.",
      "lead": "Wells dedicated, blankets shared, pastors united — follow the fruit of your prayers and gifts.",
      "empty": "No news yet. Publish from Admin → Content → News.",
      "readMore": "Ask about this →",
      "faqsTitle": "Frequently asked",
      "faqsNote": "Mail gifts to:",
      "faqsEmpty": "FAQs loading…"
    },
    "beliefs": {
      "eyebrow": "What We Believe — Core Beliefs and Values",
      "title": "Rooted in the timeless wisdom of the Bible.",
      "lead": "Our guiding principles shape every well we drill, every Bible we give, every widow we equip. Faith-based philosophy for ministry & life.",
      "empty": "Beliefs loading… publish from Admin → Content → Beliefs.",
      "joinEyebrow": "Join us",
      "joinTitle": "Come find out how you can be part of this vision.",
      "joinText": "Plan your first visit by emailing",
      "joinButtonVision": "Read Our Vision",
      "joinButtonContact": "Contact Us"
    },
    "vision": {
      "eyebrow": "Our Vision — What We Do",
      "callTitle": "The Call",
      "callScripture": "“Our love stems from the fact that God loved us first.” — 1 John 4:19",
      "leastTitle": "Serving the Least",
      "leastScripture": "“Whatever you did for the least... you did for me.” — Matthew 25:40",
      "inviteButton": "Email Us",
      "empty": "Vision text loading…"
    },
    "contact": {
      "eyebrow": "Contact Us",
      "title": "Send us an email — we reply at our earliest convenience.",
      "lead": "For donations, partnerships, prayer requests, church collaborations and media — call, email or visit Pathamaguluru.",
      "formTitle": "Send a Message",
      "findTitle": "Find Us",
      "responseNote": "Response < 48h",
      "secureNote": "PayPal Secure"
    },
    "volunteer": {
      "eyebrow": "Serve — Prayer • Giving • Going",
      "title": "Share not only the gospel, but your very self. (1 Thess 2:8)",
      "lead": "Volunteers support bore-well dedications, blanket outreaches, Bible distribution, sewing training, children care, conferences, media, prayer and fundraising — side by side with village pastors.",
      "waysTitle": "Ways to serve",
      "waysText": "Prayer Partner · Bore-Well Sponsor · Bible Giver · Blanket Drive · Sewing Trainer · Teacher · Medical Help · Media & Translation · Conference Volunteer",
      "formTitle": "Volunteer Registration",
      "skills": [
        "Prayer Support",
        "Bore Wells",
        "Blanket Outreach",
        "Children Care",
        "Bible Distribution",
        "Sewing Training",
        "Teaching",
        "Healthcare",
        "Media / Translation",
        "Fundraising"
      ]
    },
    "success": {
      "title": "Thank you for your generosity.",
      "text": "Your donation was completed successfully. PayPal has emailed your receipt, and we'll send a field update soon.",
      "scripture": "“Each of you should give what you have decided in your heart to give, not reluctantly…” — 2 Corinthians 9:7",
      "homeButton": "Return Home",
      "projectsButton": "See Projects →"
    },
    "cancel": {
      "title": "Donation was cancelled.",
      "text": "No payment was processed. You can return whenever you're ready — your heart to give is already a blessing.",
      "contactButton": "Talk to Us"
    },
    "footer": {
      "description": "Hope to Millions Ministry serving churches & communities in need with clean water, Bibles, food, clothing and the Gospel.",
      "trust": ["🔒 PayPal Secure", "✓ Since 1980s"],
      "ministryTitle": "Ministry",
      "serviceTimesTitle": "Service Times",
      "findUsTitle": "Find Us",
      "rights": "All Rights Reserved.",
      "pillarsLine": "Love God • Connect Poor • Feed Hungry • Spread the Word"
    }
  },
  "seo": {
    "siteTitle": "Dwell For Christ — Hope to Millions | South India Mission",
    "description": "Preaching the gospel where Christ is not known. Bore wells, Bibles, blankets, children care, sewing machines, church planting and pastors conferences in Andhra Pradesh, India."
  }
};

// Public: GET /api/content
router.get('/', async (req, res, next) => {
  try {
    let doc = await SiteContent.findOne({ key: 'main' });
    if (!doc) {
      doc = await SiteContent.create({ key: 'main', data: DEFAULT_DATA });
    }
    // Merge stored content over defaults so newly added fields
    // (beliefs, vision, pillars, donateInfo, etc.) appear for older databases.
    const data = deepMerge(DEFAULT_DATA, doc.data || {});
    res.json({ data, updatedAt: doc.updatedAt });
  } catch (err) { next(err); }
});

// Protected: PUT /api/content  (admin can update everything)
router.put('/', requireAuth, async (req, res, next) => {
  try {
    const newData = req.body.data || req.body;
    if (!newData || typeof newData !== 'object') return res.status(400).json({ message: 'Invalid content data' });
    let doc = await SiteContent.findOne({ key: 'main' });
    if (!doc) doc = await SiteContent.create({ key: 'main', data: newData });
    else {
      doc.data = newData;
      await doc.save();
    }
    res.json({ ok: true, data: doc.data });
  } catch (err) { next(err); }
});

// Recursive merge used to fill in fields missing from older stored content.
function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function deepMerge(base, override) {
  if (!isPlainObject(base)) return override;
  const out = { ...base };
  if (!isPlainObject(override)) return out;
  for (const key of Object.keys(override)) {
    const baseVal = base[key];
    const overrideVal = override[key];
    if (isPlainObject(baseVal) && isPlainObject(overrideVal)) {
      out[key] = deepMerge(baseVal, overrideVal);
    } else if (overrideVal !== undefined) {
      out[key] = overrideVal;
    }
  }
  return out;
}

// PATCH for partial updates (e.g., just org, hero, etc.)
router.patch('/', requireAuth, async (req, res, next) => {
  try {
    let doc = await SiteContent.findOne({ key: 'main' });
    if (!doc) doc = await SiteContent.create({ key: 'main', data: DEFAULT_DATA });
    const patch = req.body;
    doc.data = deepMerge(doc.data, patch);
    doc.markModified('data');
    await doc.save();
    res.json({ ok: true, data: doc.data });
  } catch (err) { next(err); }
});

export { DEFAULT_DATA };
export default router;
