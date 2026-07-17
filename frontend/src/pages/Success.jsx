import PageHtml from '../PageHtml.jsx';

const html = "<section class=\"hero\"><div class=\"container cta-band\"><h1>Thank you for your generosity.</h1><p>Your PayPal donation was completed successfully. A confirmation receipt will be sent by PayPal.</p><a class=\"btn btn-gold\" href=\"/\">Return Home</a></div></section>";

export default function Success() {
  return <PageHtml html={html} />;
}
