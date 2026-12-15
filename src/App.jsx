import CommandPalette from './CommandPalette';
import Landscape from './Landscape';

const github = 'https://github.com/3durfey';
const linkedin = 'https://www.linkedin.com/in/peter-durfey-5665a1124';
const email = 'pdurfey@proton.me';

const sections = [
  { id: 'projects', title: 'Projects' },
  { id: 'background', title: 'Background' },
  { id: 'experience', title: 'Experience' },
  { id: 'contact', title: 'Contact' },
];

const projects = [
  {
    id: 'property-management',
    title: 'Property Management System',
    icon: 'building',
    description: 'A full-stack platform for managing leases, payments, and maintenance requests, with separate workflows for tenants, owners, and administrators.',
    tags: ['Node.js', 'Express', 'MySQL'],
  },
  {
    id: 'temperature-aggregation',
    title: 'Temperature Aggregation over CTP',
    icon: 'network',
    description: 'A TinyOS application that averages sensor readings within the network, cutting transmissions by up to 95% in TOSSIM simulations.',
    tags: ['nesC', 'TinyOS', 'TOSSIM'],
  },
  {
    id: 'mastodon-reposter',
    title: 'Instagram to Mastodon Reposter',
    icon: 'repeat',
    description: 'A scheduled tool that collects the previous day’s Instagram posts and republishes them through the Mastodon API.',
    tags: ['Node.js', 'Masto.js', 'cron'],
  },
];

const destinations = [...sections, ...projects];

const paths = {
  building: 'M3 21h18M5 21V3h10v18m0-13h5v13M8 7h1m2 0h1m-4 4h1m2 0h1m-4 4h1m2 0h1m-2 3v3',
  network: 'M9 2h6v6H9zM2 16h6v6H2zm14 0h6v6h-6zM12 8v4M5 16v-4h14v4',
  repeat: 'M17 2l4 4-4 4M21 6H8a5 5 0 0 0-5 5M7 22l-4-4 4-4m-4 4h13a5 5 0 0 0 5-5',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  mail: 'M2 5h20v14H2zM2 6l10 7L22 6',
  external: 'M5 19 19 5M6 5h13v13',
  down: 'M12 3v18m-7-7 7 7 7-7',
};

function Icon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

export default function App() {
  return (
    <div className="shell" id="top">
      <header>
        <a className="mark" href="#top" aria-label="Peter Durfey home"><span>&gt;_</span> pd</a>
        <nav aria-label="Primary">
          {sections.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
        </nav>
        <CommandPalette destinations={destinations} />
      </header>
      <main>
        <section className="hero" aria-labelledby="name">
          <Landscape />
          <div className="intro">
            <div className="location"><Icon name="pin" /> Indianapolis, IN</div>
            <h1 id="name">Peter Durfey<span>.</span></h1>
            <p>I’m a software developer building full-stack web applications and automation tools.</p>
            <div className="actions">
              <a href="#projects">View projects <Icon name="down" /></a>
              <a href={`mailto:${email}`}><Icon name="mail" /> Get in touch</a>
            </div>
          </div>
        </section>
        <section id="projects" tabIndex={-1}>
          <div className="heading">
            <h2>Projects</h2>
            <a href={github}>GitHub <Icon name="external" /></a>
          </div>
          <div className="grid">
            {projects.map(({ id, title, icon, description, tags }) => (
              <article key={id} id={id} tabIndex={-1}>
                <Icon name={icon} />
                <h3>{title}</h3>
                <p>{description}</p>
                <ul>{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>
        <section className="split" id="background" tabIndex={-1}>
          <h2>Background</h2>
          <div>
            <p>I earned my degree in computer science at Indiana University. I’m interested in how software moves data, from small networks of temperature sensors to web applications that people use every day.</p>
            <p>Most of my work is in JavaScript, React, Node.js, and SQL. I also use Python for machine learning.</p>
          </div>
        </section>
        <section className="split" id="experience" tabIndex={-1}>
          <h2>Work experience</h2>
          <div className="roles">
            <h3>Software developer</h3>
            <p>I’ve spent several years building full-stack web applications, connecting React interfaces to Node.js APIs and relational databases.</p>
            <h3>Teaching assistant · Machine learning</h3>
            <p>I supported a graduate-level machine learning course using Python, NumPy, and scikit-learn.</p>
          </div>
        </section>
        <section className="split" id="contact" tabIndex={-1}>
          <h2>Contact</h2>
          <div className="links">
            <a href={`mailto:${email}`}>{email} <Icon name="mail" /></a>
            <a href={github}>GitHub <Icon name="external" /></a>
            <a href={linkedin}>LinkedIn <Icon name="external" /></a>
          </div>
        </section>
      </main>
      <footer>© {new Date().getFullYear()} Peter Durfey <a href="#top">Back to top ↑</a></footer>
    </div>
  );
}
