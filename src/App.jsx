import { useEffect, useState } from 'react';
import { loadProjects, loadPushes, username } from './github';
import CommandPalette from './CommandPalette';
import Landscape from './Landscape';

const github = `https://github.com/${username}`;
const linkedin = 'https://www.linkedin.com/in/peter-durfey-5665a1124';
const email = 'pdurfey@proton.me';

const sections = [
  { id: 'projects', title: 'Projects' },
  { id: 'background', title: 'Background' },
  { id: 'experience', title: 'Experience' },
  { id: 'contact', title: 'Contact' },
];

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

function useGitHub(load) {
  const [result, setResult] = useState({ loading: true });
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(data => setResult({ data })).catch(() => {
      if (!controller.signal.aborted) setResult({ error: true });
    });
    return () => controller.abort();
  }, [load]);
  return result;
}

function PushCalendar() {
  const { data: days, error } = useGitHub(loadPushes);
  if (error) return <p>Public push activity is unavailable.</p>;
  if (!days) return null;
  const total = days.reduce((sum, day) => sum + day.count, 0);
  return (
    <div className="activity">
      <div className="calendar" role="list" aria-label="Daily public pushes, Sunday to Saturday">
        {days.map(({ date, weekday, count }) => {
          const label = `${date}: ${count} ${count === 1 ? 'push' : 'pushes'}`;
          return <span key={date} role="listitem" aria-label={label} title={label}
            style={{ gridRow: weekday + 1 }} data-level={Math.min(count, 4)} />;
        })}
      </div>
      <div>
        <strong>{total} public {total === 1 ? 'push' : 'pushes'} in the last 30 days</strong>
        <p>From GitHub’s recent events · UTC</p>
        <p className="legend">0 {[0, 1, 2, 3, 4].map(level => <span key={level} data-level={level} />)} 4+</p>
      </div>
    </div>
  );
}

const paths = {

  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  mail: 'M2 5h20v14H2zM2 6l10 7L22 6',
  external: 'M5 19 19 5M6 5h13v13',
  down: 'M12 3v18m-7-7 7 7 7-7',
};

function Icon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

export default function App() {
  const { data: projects = [], loading, error } = useGitHub(loadProjects);
  const destinations = [...sections, ...projects];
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
          <PushCalendar />
          {loading && <p role="status">Loading repositories…</p>}
          {error && <p role="status">Couldn’t load projects. Use the GitHub link above to browse repositories.</p>}
          {!loading && !error && !projects.length && <p>No public repositories yet.</p>}
          <div className="grid">
            {projects.map(({ id, title, url, description, pushed }) => (
              <article key={id} id={id} tabIndex={-1}>
                <h3><a href={url}>{title} <Icon name="external" /></a></h3>
                {description && <p>{description}</p>}
                {pushed && <div className="push-date">Last push: <time dateTime={pushed}>{dateFormat.format(new Date(pushed))}</time></div>}
              </article>
            ))}
          </div>
        </section>
        <section className="split" id="background" tabIndex={-1}>
          <h2>Background</h2>
          <div>
            <p>I earned my Master of Science in Computer Science from the Luddy School of Informatics, Computing, and Engineering at Indiana University Indianapolis. I focused on software development and conducted research on artificial intelligence and software testing.</p>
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
