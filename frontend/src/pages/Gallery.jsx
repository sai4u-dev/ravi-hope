import PageHtml from '../PageHtml.jsx';

const html = "\n<section class=\"hero\"><div class=\"container\"><p class=\"eyebrow\">Gallery</p><h1>Moments of service, dignity, and hope.</h1><p class=\"lead\">Filter images by program area and preview them in an accessible lightbox.</p></div></section>\n<section class=\"section\"><div class=\"container\"><div class=\"filter-tabs\" role=\"tablist\" aria-label=\"Gallery filters\"><button class=\"amount-btn active\" data-filter=\"all\">All</button><button class=\"amount-btn\" data-filter=\"education\">Education</button><button class=\"amount-btn\" data-filter=\"healthcare\">Healthcare</button><button class=\"amount-btn\" data-filter=\"children\">Child Welfare</button><button class=\"amount-btn\" data-filter=\"community\">Community</button><button class=\"amount-btn\" data-filter=\"relief\">Relief</button></div><div id=\"galleryGrid\" class=\"gallery-grid\"></div></div></section>\n\n";

export default function Gallery() {
  return <PageHtml html={html} />;
}
