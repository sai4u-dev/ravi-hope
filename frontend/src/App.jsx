import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Programs from './pages/Programs.jsx';
import Projects from './pages/Projects.jsx';
import Gallery from './pages/Gallery.jsx';
import News from './pages/News.jsx';
import Success from './pages/Success.jsx';
import Cancel from './pages/Cancel.jsx';
import Donate from './pages/Donate.jsx';
import Contact from './pages/Contact.jsx';
import Volunteer from './pages/Volunteer.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import ContentEditor from './pages/admin/ContentEditor.jsx';
import DonationsAdmin from './pages/admin/DonationsAdmin.jsx';
import FormsAdmin from './pages/admin/FormsAdmin.jsx';
import VisitsAdmin from './pages/admin/VisitsAdmin.jsx';

export default function App() {
  return <BrowserRouter>
    <Routes>
      {/* Admin routes without main layout */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="content" element={<ContentEditor />} />
        <Route path="donations" element={<DonationsAdmin />} />
        <Route path="forms" element={<FormsAdmin />} />
        <Route path="visits" element={<VisitsAdmin />} />
      </Route>

      {/* Public site with layout */}
      <Route path="/*" element={<Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/volunteer" element={<Volunteer />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/news" element={<News />} />
          <Route path="/success" element={<Success />} />
          <Route path="/cancel" element={<Cancel />} />
        </Routes>
      </Layout>} />
    </Routes>
  </BrowserRouter>;
}
