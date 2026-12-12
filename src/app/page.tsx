import Image from "next/image";
import { Effects } from "@/components/effects";
import { Nav } from "@/components/nav";
import { Onion } from "@/components/onion";
import {
  CERTIFICATION,
  EXPERIENCE,
  LINKS,
  PROFILE,
  PROJECTS,
  PUBLICATIONS,
  SKILLS,
  TIMELINE,
  type Project,
} from "@/data/portfolio";

const ext = (href: string) => (href.startsWith("http") || (href.endsWith(".pdf") && href !== PROFILE.resume) ? { target: "_blank", rel: "noopener noreferrer" } : {});

function Ghosted({ children, as: Tag = "h2" }: { children: React.ReactNode; as?: "h2" }) {
  return (
    <Tag className="gh" data-ghost>
      <span className="ghost" aria-hidden="true">{children}</span>
      <span className="ghost" aria-hidden="true">{children}</span>
      <span className="gh-text">{children}</span>
    </Tag>
  );
}

function ProjectRow({ p, i }: { p: Project; i: number }) {
  const open = i === 0;
  const moreId = `more-${p.id}`;
  return (
    <article className={`proj${p.small ? " small" : ""}${open ? " open" : ""}`} id={`p-${p.id}`}>
      <span className="kf" aria-hidden="true" />
      <div className="proj-top mono">
        <span className="num">{String(i + 1).padStart(2, "0")}</span>
        <span className="badge" data-s={p.status}>{p.status}</span>
      </div>
      <h3 className="proj-name">
        <button type="button" data-toggle aria-expanded={open} aria-controls={moreId}>
          <span>{p.name}</span>
          <span className="plus" aria-hidden="true" />
          <span className="sr-only"> details</span>
        </button>
      </h3>
      <p className="proj-sub serif-i">{p.sub}</p>
      <p className="proj-line">{p.line}</p>
      {p.stats.length > 0 && (
        <dl className="stats">
          {p.stats.map(([v, l]) => (
            <div key={l}>
              <dt>{v}</dt>
              <dd>{l}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="more" id={moreId}>
        <div>
          {p.shot && (
            <a className="shot" href={p.shot.href} {...ext(p.shot.href)}>
              <Image src={p.shot.src} alt={p.shot.alt} width={p.shot.w} height={p.shot.h} sizes="(max-width: 760px) 90vw, 1100px" />
              <span className="mono">{p.shot.caption} ↗</span>
            </a>
          )}
          <div className="more-grid">
            <div>
              <ul className="details">
                {p.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              {p.next && (
                <p className="next">
                  <span className="mono">Next</span>
                  {p.next}
                </p>
              )}
              {p.note && <p className="note-s">{p.note}</p>}
            </div>
            {(p.figures || p.placeholder) && (
              <div className="figs">
                {p.placeholder && <div className="ph mono">{p.placeholder}</div>}
                {p.figures && (
                  <div className="pair">
                    {p.figures.map((f) => (
                      <figure key={f.src}>
                        <Image src={f.src} alt={f.alt} width={f.w} height={f.h} sizes="(max-width: 760px) 45vw, 240px" />
                        <figcaption className="mono">{f.caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <ul className="tags mono" aria-label="Stack">
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      {p.links.length > 0 && (
        <div className="plinks">
          {p.links.map((l) => (
            <a key={l.href} href={l.href} className={l.primary ? "primary" : ""} {...ext(l.href)}>
              {l.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

const SPAN: [number, number] = [2022, 2027];
const pos = (y: number) => ((y - SPAN[0]) / (SPAN[1] - SPAN[0])) * 100;

function Track() {
  const years = Array.from({ length: SPAN[1] - SPAN[0] + 1 }, (_, i) => SPAN[0] + i);
  // rows above the axis: the last key on its own row, the rest share one; keys past 60% anchor right
  const last = TIMELINE.length - 1;
  return (
    <div className="track" data-reveal aria-hidden="true">
      <div className="axis" />
      {years.map((y) => (
        <div key={y} className="tick" style={{ left: `${pos(y)}%` }}>
          <span>{y}</span>
        </div>
      ))}
      {TIMELINE.map(([y, label], i) => (
        <div
          key={label}
          className={`key${pos(y) > 60 ? " right" : ""}${i === last ? " row0" : " row1"}`}
          style={{ left: `${pos(y)}%`, ["--d" as string]: `${i * 0.18}s` } as React.CSSProperties}
        >
          <span className="kfl">{label}</span>
          <span className="stem" />
          <span className="kfd" />
        </div>
      ))}
    </div>
  );
}

export default function Page() {
  const words = PROFILE.bio.split(" ");
  return (
    <>
      <Nav />
      <Effects />
      <main id="top">
        <header className="hero" id="hero">
          <h1 className="sr-only">
            {PROFILE.name}. {PROFILE.headline}
          </h1>
          <Onion variant="hero" />
          <div className="hint mono" aria-hidden="true">
            <span className="fine">Move through the letters</span>
            <span className="coarse">Drag through the letters</span>
            <span>Scroll</span>
          </div>
        </header>

        <section className="pad about" id="about" aria-labelledby="about-k">
          <div className="kicker mono" id="about-k">About</div>
          <p className="bio" data-steps>
            {words.map((w, i) => (
              <span key={i}>
                <span className="w">{w}</span>{" "}
              </span>
            ))}
          </p>
          <dl className="facts" data-reveal>
            <div>
              <dt className="mono">Now</dt>
              <dd>{PROFILE.current}</dd>
            </div>
            <div>
              <dt className="mono">Based in</dt>
              <dd>{PROFILE.location}</dd>
            </div>
            <div>
              <dt className="mono">Open to</dt>
              <dd>{PROFILE.openTo}</dd>
            </div>
          </dl>
        </section>

        <section className="pad work" id="work" aria-labelledby="work-h">
          <div className="kicker mono">Work</div>
          <div id="work-h">
            <Ghosted>
              Things in <em>motion.</em>
            </Ghosted>
          </div>
          <div className="list">
            {PROJECTS.map((p, i) => (
              <ProjectRow key={p.id} p={p} i={i} />
            ))}
          </div>
        </section>

        <section className="pad" id="experience" aria-labelledby="exp-h">
          <div className="kicker mono">Experience</div>
          <div id="exp-h">
            <Ghosted>Keyframes.</Ghosted>
          </div>
          <Track />
          <div className="cols">
            <div>
              {EXPERIENCE.map((e) => (
                <div className="exp" key={e.role}>
                  <div className="mono when">{e.when}</div>
                  <div>
                    <h3>{e.role}</h3>
                    <div className="org serif-i">{e.org}</div>
                    {e.points.length > 0 && (
                      <ul>
                        {e.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div>
              <h3 className="kicker mono sub-k">Writing</h3>
              {PUBLICATIONS.map((p) => (
                <div className="pub" key={p.title}>
                  <span className="mono">{p.status}</span>
                  {p.href ? (
                    <a href={p.href} {...ext(p.href)}>
                      {p.title} <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <span>{p.title}</span>
                  )}
                  <span className="serif-i venue">{p.venue}</span>
                  {p.pdf && (
                    <a className="cert mono" href={p.pdf} target="_blank" rel="noopener">
                      Paper (PDF)
                    </a>
                  )}
                  {p.cert && (
                    <a className="cert mono" href={p.cert} target="_blank" rel="noopener">
                      Certificate of publication
                    </a>
                  )}
                </div>
              ))}
              <h3 className="kicker mono sub-k">Certification</h3>
              <div className="pub">
                <a href={CERTIFICATION.href} target="_blank" rel="noopener">
                  {CERTIFICATION.title} <span aria-hidden="true">↗</span>
                </a>
                <span className="serif-i venue">{CERTIFICATION.by}</span>
              </div>
              <h3 className="kicker mono sub-k">Skills</h3>
              {SKILLS.map(([k, v]) => (
                <div className="skill" key={k}>
                  <span className="mono">{k}</span>
                  <p>{v}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="pad contact" id="contact" aria-labelledby="contact-h">
          <div className="kicker mono">Contact</div>
          <h2 className="sr-only" id="contact-h">Say hello.</h2>
          <Onion variant="hello" />
          <p className="open-to">{PROFILE.openTo}</p>
          <div className="links">
            {LINKS.map((l) => (
              <a
                key={l.label}
                className="clink"
                href={l.href}
                {...ext(l.href)}
                {...(l.download ? { download: "Vipul_Parmar_Resume.pdf" } : {})}
              >
                <span className="mono">{l.label}</span>
                <b>{l.text}</b>
              </a>
            ))}
          </div>
          <footer className="foot mono">
            <span>© 2026 {PROFILE.name}</span>
            <span>{PROFILE.location}</span>
          </footer>
        </section>
      </main>
    </>
  );
}
