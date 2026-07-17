import PageHtml from '../PageHtml.jsx';

const html = "<section class=\"hero\"><div class=\"container\"><p class=\"eyebrow\">News & Events</p><h1>Latest updates and upcoming gatherings.</h1></div></section><section class=\"section\"><div class=\"container grid grid-3\"><article class=\"card\"><span class=\"badge\">Update</span><h3>New scholarship cycle opens for 250 students</h3><p>Applications are open for our next education sponsorship cycle across three districts.</p></article><article class=\"card\"><span class=\"badge\">Event</span><h3>Global Compassion Sunday</h3><p>Churches, donors, and partners worldwide gather online for stories and giving.</p></article><article class=\"card\"><span class=\"badge\">Report</span><h3>Annual impact report now available</h3><p>Download the annual summary of projects, finances, partners, and audited outcomes.</p><a href=\"reports/annual-report-placeholder.pdf\">Download PDF</a></article></div></section>";

export default function News() {
  return <PageHtml html={html} />;
}
