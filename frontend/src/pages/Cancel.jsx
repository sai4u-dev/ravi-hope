import PageHtml from '../PageHtml.jsx';

const html = "<section class=\"hero\"><div class=\"container\"><h1>Donation was cancelled.</h1><p class=\"lead\">No payment was processed. You can return to the donation page whenever you are ready.</p><a class=\"btn btn-primary\" href=\"/donate\">Try Again</a></div></section>";

export default function Cancel() {
  return <PageHtml html={html} />;
}
