import express from 'express';
import SiteContent from '../models/SiteContent.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const DEFAULT_DATA = {
  org: {
    name: "HopeBridge International",
    tagline: "Serving with faith, compassion, prayer, and practical care.",
    email: "hello@hopebridge.org",
    phone: "+1 (555) 018-2040",
    whatsapp: "+15550182040",
    address: "120 Grace Avenue, Global Outreach District",
    socials: { facebook: "#", instagram: "#", x: "#", linkedin: "#", youtube: "#" },
    logoText: "HopeBridge",
    biblePdfUrl: "https://dn760103.eu.archive.org/0/items/NewRevisedStandardVersionBible/New%20Revised%20Standard%20Version%20Bible.pdf",
    heroScripture: "Let all that you do be done in love. — 1 Corinthians 16:14",
    donationScripture: "It is more blessed to give than to receive. — Acts 20:35",
  },
  hero: {
    eyebrow: "Faith • Hope • Service",
    title: "Sharing Christ-like compassion through practical help.",
    subtitle: "HopeBridge International serves children, widows, families, and communities through education, healthcare, food support, prayerful care, and emergency relief.",
    ctaPrimary: "Donate Now",
    ctaSecondary: "Serve as Volunteer",
    images: [
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=500&q=70",
      "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=500&q=70",
      "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=500&q=70",
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=500&q=70",
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=500&q=70",
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=500&q=70"
    ]
  },
  impact: [
    { label: "Children Supported", value: 12800, suffix: "+" },
    { label: "Meals Delivered", value: 95000, suffix: "+" },
    { label: "Medical Camps", value: 340, suffix: "+" },
    { label: "Countries Donating", value: 42, suffix: "+" },
  ],
  programs: [
    { key: "education", title: "Education", icon: "📚", description: "Scholarships, school supplies, digital learning, and mentoring for children.", image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=80" },
    { key: "healthcare", title: "Healthcare", icon: "⚕️", description: "Mobile clinics, medicine support, health awareness, and emergency care.", image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=80" },
    { key: "children", title: "Child Welfare", icon: "🧒", description: "Nutrition, protection, counseling, and safe spaces for vulnerable children.", image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80" },
    { key: "community", title: "Community Development", icon: "🤝", description: "Clean water, livelihood training, women empowerment, and local resilience.", image: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1000&q=80" },
    { key: "relief", title: "Emergency Relief", icon: "🕊️", description: "Fast response for food, shelter, trauma care, and rebuilding after crises.", image: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=80" },
  ],
  projects: [
    { title: "Bright Futures Learning Center", status: "Current", category: "Education", progress: 68, image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80", description: "A safe learning hub serving 400 children with tutoring, meals, and digital access." },
    { title: "Village Health Outreach", status: "Current", category: "Healthcare", progress: 54, image: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80", description: "Monthly mobile clinics offering checkups, medicines, and maternal health support." },
    { title: "Emergency Food Response", status: "Current", category: "Emergency Relief", progress: 82, image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=80", description: "Rapid delivery of family food kits and hygiene supplies during disaster situations." },
    { title: "Clean Water Well Program", status: "Completed", category: "Community Development", progress: 100, image: "https://images.unsplash.com/photo-1541919329513-35f7af297129?auto=format&fit=crop&w=1200&q=80", description: "Completed wells and sanitation training for three rural communities." },
  ],
  testimonials: [
    { name: "Mary Johnson", role: "Monthly Donor, UK", quote: "The updates are transparent, prayerful, and practical. I know exactly how my giving is helping families." },
    { name: "Pastor Daniel Kim", role: "Partner Organization", quote: "HopeBridge works with humility and excellence. Their field teams are deeply trusted by local communities." },
    { name: "Amina Yusuf", role: "Program Beneficiary", quote: "My children returned to school and received meals every week. It changed our home with hope." },
  ],
  gallery: [
    { category: "education", src: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=80", alt: "Children studying in a classroom" },
    { category: "healthcare", src: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=80", alt: "Healthcare volunteer assisting patient" },
    { category: "children", src: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80", alt: "Children receiving community support" },
    { category: "community", src: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1000&q=80", alt: "Community volunteers working together" },
    { category: "relief", src: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=80", alt: "Emergency relief supplies" },
    { category: "education", src: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80", alt: "Graduating students celebrating" },
  ],
  news: [
    { title: "New scholarship cycle opens for 250 students", date: "2026-06-10", type: "Update", excerpt: "Applications are open for our next education sponsorship cycle across three districts." },
    { title: "Global Compassion Sunday", date: "2026-07-21", type: "Event", excerpt: "Churches, donors, and partners worldwide gather online for stories and giving." },
    { title: "Annual impact report now available", date: "2026-05-22", type: "Report", excerpt: "Download the annual summary of projects, finances, partners, and audited outcomes." },
  ],
  faqs: [
    { q: "Are donations tax-deductible?", a: "Tax treatment depends on your country. Please consult your local tax advisor. We can provide official receipts for all completed donations." },
    { q: "Can I choose where my donation goes?", a: "Yes. Choose Education, Healthcare, Child Welfare, General Fund, or Emergency Relief on the donation page." },
    { q: "Do you accept international donations?", a: "Yes. PayPal supports secure international checkout in many countries and currencies." },
    { q: "Is this a Christian organization?", a: "Yes. Our work is inspired by Christian values of love, mercy, service, prayer, and compassion. We welcome supporters and beneficiaries from all backgrounds." },
  ],
  about: {
    historyTitle: "Our History",
    historyText: "Founded by community leaders and faith-inspired volunteers, HopeBridge was created to serve vulnerable families through practical help, transparent donations, and long-term development programs. Today, we work with local partners across education, healthcare, child welfare, community development, and emergency relief.",
    vision: "A world where every child and family has access to dignity, opportunity, safety, and hope.",
    mission: "To mobilize compassionate supporters worldwide and deliver high-impact programs through trusted local partnerships.",
    values: [
      { title: "Compassion", desc: "We serve people with empathy, respect, and care." },
      { title: "Integrity", desc: "We report honestly and steward donations responsibly." },
      { title: "Community", desc: "We build with local leaders, not around them." },
      { title: "Service", desc: "We welcome supporters from every background to do good together." }
    ]
  },
  contact: {
    mapQuery: "New York City"
  },
  seo: {
    siteTitle: "HopeBridge International — Christian Giving & Service",
    description: "Faith-inspired nonprofit serving children and families worldwide."
  }
};

// Public: GET /api/content
router.get('/', async (req, res, next) => {
  try {
    let doc = await SiteContent.findOne({ key: 'main' });
    if (!doc) {
      doc = await SiteContent.create({ key: 'main', data: DEFAULT_DATA });
    }
    res.json({ data: doc.data, updatedAt: doc.updatedAt });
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

// Helper: deep merge one level for objects (preserves nested fields like org.socials)
function deepMerge(target, patch){
  const out = { ...target };
  for(const k of Object.keys(patch)){
    const pVal = patch[k];
    const tVal = target[k];
    if(pVal && typeof pVal === 'object' && !Array.isArray(pVal) && tVal && typeof tVal === 'object' && !Array.isArray(tVal)){
      out[k] = { ...tVal, ...pVal };
      // handle 2-level nested (e.g., org.socials)
      for(const nk of Object.keys(pVal)){
        if(pVal[nk] && typeof pVal[nk]==='object' && !Array.isArray(pVal[nk]) && tVal[nk] && typeof tVal[nk]==='object'){
          out[k][nk] = { ...tVal[nk], ...pVal[nk] };
        }
      }
    } else {
      out[k]=pVal;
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
