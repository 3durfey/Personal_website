import { useEffect, useState } from 'react';
import { loadProjects, loadPushes, username } from './github';
import CommandPalette from './CommandPalette';
import Landscape from './Landscape';
import resumeUrl from './peterDurfeyResume.pdf?url';

const github = `https://github.com/${username}`;
const linkedin = 'https://www.linkedin.com/in/peter-durfey-5665a1124';
const email = 'pdurfey@proton.me';

const sections = [
  { id: 'projects', title: 'Projects' },
  { id: 'background', title: 'Background' },
  { id: 'experience', title: 'Experience' },
  { id: 'certificates', title: 'Certificates' },
  { id: 'contact', title: 'Contact' },
];

const certificates = [
  { id: 'java-foundations', title: 'Java Foundations Certified Junior Associate' },
  { id: 'iccp-acs', title: 'ICCP Associate Computer Specialist' },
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
  award: 'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM8 15 7 22l5-3 5 3-1-7M9 9l2 2 4-4',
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
  const destinations = [...sections, ...certificates, ...projects];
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
        <section className="split" id="certificates" tabIndex={-1}>
          <h2>Certificates</h2>
          <div className="certificates">
            {certificates.map(({ id, title }) => (
              <h3 key={id} id={id} tabIndex={-1}>
                {id === 'java-foundations' ? (
                  <svg aria-hidden="true" viewBox="0 0 48 48" fill="currentColor">
                    <path fill="#ff8050" d="M26 1c6 11-21 11-6 23C11 13 35 12 26 1Zm8 8c-15 5-17 9-10 14 2 2 0 4-1 5 11-6-9-8 11-19Z" />
                    <path d="M17 23C-5 28 17 33 34 26c-16 3-35 1-17-3Zm-2 7c-11 5 9 7 16 3l-3-2c-7 2-17 1-13-1Zm2 6c-9 5 9 7 14 2l-4-2c-6 2-13 1-10 0Zm17-12c10-4 9 6-2 11 14-3 16-17 2-11ZM9 38c-18 6 12 11 30 3-16 4-45 2-30-3Zm4 8c14 3 30-1 31-6-5 5-19 7-31 6Z" />
                  </svg>
                ) : <Icon name="award" />}
                {title}
              </h3>
            ))}
          </div>
        </section>
        <section className="split" id="contact" tabIndex={-1}>
          <h2>Contact</h2>
          <div className="links">
            <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
              View résumé (PDF) <Icon name="external" />
            </a>
            <a className="profile-card proton-card" href={`mailto:${email}`}>
              <span className="profile-avatar"><Icon name="mail" /></span>
              <span className="profile-details">
                <strong>Proton Mail</strong>
                <span>{email}</span>
              </span>
              <span className="profile-link">Send email <Icon name="external" /></span>
            </a>
            <a className="profile-card github-card" href={github} referrerPolicy="no-referrer">
              <span className="profile-avatar">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12Z" />
                </svg>
              </span>
              <span className="profile-details">
                <strong>Peter Durfey · @{username}</strong>
                <span>Full-stack web applications and automation tools</span>
                <span>JavaScript · React · Node.js · Python · SQL</span>
              </span>
              <span className="profile-link">View on GitHub <Icon name="external" /></span>
            </a>
            <a className="profile-card linkedin-card" href={linkedin} referrerPolicy="no-referrer">
              <span className="profile-avatar">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="4" cy="4" r="2.4" />
                  <path d="M2 8h4v14H2zM9 8h4v1.9c.8-1.4 2.3-2.3 4.3-2.3 4.1 0 5.2 2.6 5.2 6.4v8h-4.2v-7.1c0-1.7-.1-3.6-2.4-3.6s-2.7 1.8-2.7 3.5V22H9z" />
                </svg>
              </span>
              <span className="profile-details">
                <strong>Peter Durfey</strong>
                <span>Software developer · Indianapolis, IN</span>
                <span>MS in Computer Science · Indiana University Indianapolis</span>
              </span>
              <span className="profile-link">View on LinkedIn <Icon name="external" /></span>
            </a>
          </div>
        </section>
      </main>
      <footer>© {new Date().getFullYear()} Peter Durfey <a href="#top">Back to top ↑</a></footer>
    </div>
  );
}
