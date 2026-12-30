import { IconArrowUpRight, IconBrandGithub, IconBrandLinkedin, IconDownload } from "@tabler/icons-react";
import type { CSSProperties } from "react";
import { Artwork } from "@/components/Artwork";
import { ChessLab } from "@/components/ChessLab";
import { CopyEmail } from "@/components/CopyEmail";
import { ParticleHero } from "@/components/ParticleHero";
import { PhoneMenu } from "@/components/PhoneMenu";
import { Projects } from "@/components/Projects";
import { QuantumLab } from "@/components/QuantumLab";
import { TokenLab } from "@/components/TokenLab";
import { coursework, education, jobs, links, nirmaan, research, skills } from "@/lib/content";

const nav = [
  { href: "#work", label: "Work" },
  { href: "#play", label: "Demos" },
  { href: "#projects", label: "Projects" },
  { href: "#research", label: "Research" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];
const ribbon = skills.flatMap((s) => s.items.split(", "));
const schoolTones = ["tone-cobalt", "tone-navy", "tone-steel"];

export default function Home() {
  return (
    <>
      <header className="fixed inset-x-0 top-4 z-10 px-4" style={{ viewTransitionName: "site-menu" }}>
        <nav
          aria-label="Main"
          className="tone-night mx-auto flex h-14 w-fit items-center gap-5 rounded-full border border-line px-6 sm:gap-7"
        >
          <a href="#top" className="font-extrabold whitespace-nowrap">
            Abhiram N
          </a>
          <ul className="flex gap-6 max-md:hidden">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="py-3 font-semibold underline-offset-6 hover:underline">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <PhoneMenu items={nav} />
        </nav>
      </header>

      <main id="top">
        <section className="relative flex min-h-dvh flex-col justify-end pt-[42svh] pb-12 md:pt-24 md:pb-16">
          <div className="wrap">
            <h1 className="hero-name display pointer-events-none relative z-1 leading-[0.86]">
              <span className="block">Abhiram</span> <span className="block">Nagabothu</span>
            </h1>
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="relative z-1">
                <p className="max-w-[46ch] text-lg leading-relaxed md:text-xl">
                  Software engineer at Societe Generale in Bengaluru. Trained in electronics, drawn to language models,
                  schedulers and quantum physics.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href="#play" className="btn btn-solid">
                    Try the demos
                  </a>
                  <a href={links.resume} download className="btn">
                    <IconDownload aria-hidden size={20} /> Résumé
                  </a>
                </div>
              </div>
              <ParticleHero />
            </div>
          </div>
        </section>

        <section aria-label="Tools I use" className="relative overflow-hidden border-y border-line py-6">
          <p className="sr-only">{ribbon.join(", ")}</p>
          <div aria-hidden className="marquee flex text-xl font-semibold text-muted md:text-2xl">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0">
                {ribbon.map((item) => (
                  <span key={item} className="px-5 whitespace-nowrap md:px-7">
                    {item}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section id="work" className="pt-24 pb-32 md:pt-32 md:pb-40">
          <div className="wrap">
            <h2 className="h2 widen">Work</h2>
            <ol className="mt-12 grid gap-5 md:mt-16 md:auto-rows-fr">
              {jobs.map((job, i) => (
                <li
                  key={job.role + job.dates}
                  style={{ "--i": i } as CSSProperties}
                  className={`stack-card tone-${job.tone} flex flex-col rounded-panel p-6 sm:p-10 lg:p-12`}
                >
                  <div className="flex flex-col gap-1 md:flex-row md:justify-between md:gap-8">
                    <p className="text-lg font-bold">{job.company}</p>
                    <p className="text-lg">
                      {job.place}, {job.dates}
                    </p>
                  </div>
                  <h3 className="h3 mt-3">{job.role}</h3>
                  <div className="mt-auto grid gap-8 pt-12 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
                    <p>
                      <span className="display block text-5xl leading-none sm:text-6xl xl:text-7xl">{job.figure.value}</span>
                      <span className="mt-3 block text-lg font-bold">{job.figure.label}</span>
                    </p>
                    <div className="grid max-w-[58ch] gap-3 text-lg leading-relaxed">
                      {job.points.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div id="play">
          <section className="sheet tone-steel">
            <div className="wrap">
              <h2 className="h2">Three projects, rebuilt for your browser</h2>
              <div className="mt-16 grid items-center gap-10 md:mt-24 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
                <div className="mx-auto w-full max-w-[640px]">
                  <ChessLab />
                </div>
                <div>
                  <h3 className="h3">Chess engine</h3>
                  <p className="mt-5 max-w-[55ch] text-lg leading-relaxed">
                    My Java chess engine gives each piece its own movement logic and watches for check and checkmate.
                    This browser version adds full legal-move checks, queen promotion and a small opponent to play
                    against.
                  </p>
                  <p className="mt-4 max-w-[55ch]">Castling and en passant aren&apos;t included.</p>
                  <a href={`${links.github}/ChessEngine`} className="link mt-6">
                    Original Java code <IconArrowUpRight aria-hidden size={20} />
                  </a>
                </div>
              </div>
            </div>
          </section>

          <section className="sheet tone-paper">
            <div className="wrap">
              <h3 className="h2">How a language model sees text</h3>
              <p className="mt-8 mb-10 max-w-[62ch] text-lg leading-relaxed md:text-xl">
                For my GPT-2 project I wrote tokenizers and a sliding-window data loader. Text becomes numbers, and each
                window becomes one &ldquo;guess the next word&rdquo; exercise. This demo splits text into whole words,
                while GPT-2 uses smaller pieces. Try your own sentence.
              </p>
              <TokenLab />
            </div>
          </section>

          <section className="sheet tone-cobalt">
            <div className="wrap">
              <h3 className="h2">Watch a quantum system settle</h3>
              <p className="mt-8 mb-14 max-w-[62ch] text-lg leading-relaxed md:text-xl">
                My research confirmed that a two-level system exchanging energy with its environment settles into a state
                that doesn&apos;t depend on how it started. These curves solve the Lindblad equation live.
              </p>
              <QuantumLab />
            </div>
          </section>
        </div>

        <section id="projects" className="sheet tone-night">
          <div className="wrap">
            <h2 className="h2 widen">Projects</h2>
            <Projects />
            <a href={links.github} className="link mt-10 text-lg">
              All repositories on GitHub <IconArrowUpRight aria-hidden size={20} />
            </a>
          </div>
        </section>

        <section id="research" className="pb-36 md:pb-48">
          <div className="wrap">
            <h2 className="h2 widen">Research</h2>
            <div className="mt-12 grid gap-5 lg:grid-cols-2">
              {research.map((r) => (
                <article key={r.title} className={`art-card tone-${r.tone} flex flex-col overflow-hidden rounded-panel`}>
                  <Artwork art={r.art} className="h-60 md:h-88" />
                  <div className="flex flex-1 flex-col items-start p-6 sm:p-10">
                    <h3 className="h3">{r.title}</h3>
                    <p className="mt-2 font-bold">{r.dates}</p>
                    <p className="mt-5 mb-8 max-w-[55ch] text-lg leading-relaxed">{r.body}</p>
                    <a href={r.url} className="link mt-auto">
                      <span>
                        Read the report<span className="sr-only"> on {r.title}</span>
                      </span>{" "}
                      <IconArrowUpRight aria-hidden size={20} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="pb-36 md:pb-48">
          <div className="wrap">
            <h2 className="h2">Where I studied</h2>
            <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
              {education.map((e, i) => (
                <li
                  key={e.school}
                  className={`reveal flex flex-col rounded-panel p-6 sm:p-8 ${schoolTones[i]} ${i === 0 ? "md:max-lg:col-span-2" : ""}`}
                >
                  <p className={`display leading-[0.85] ${i === 0 ? "text-8xl md:text-9xl" : "text-6xl"}`}>{e.score}</p>
                  <p className="mt-4 font-bold">{e.unit}</p>
                  <h3 className="mt-14 text-2xl leading-tight font-extrabold tracking-tight">{e.school}</h3>
                  <p className="mt-2 mb-5 max-w-[46ch] text-lg leading-relaxed">{e.detail}</p>
                  <p className="mt-auto font-bold">{e.dates}</p>
                </li>
              ))}
            </ol>
            <div className="mt-20 grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
              <div>
                <h3 className="h3">What I work with</h3>
                <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
                  {skills.map((s) => (
                    <div key={s.group}>
                      <dt className="text-lg font-extrabold">{s.group}</dt>
                      <dd className="mt-1 text-lg leading-relaxed text-muted">{s.items}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <h3 className="h3">Coursework</h3>
                <p className="mt-8 text-lg leading-relaxed text-muted">{coursework}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="sheet tone-paper">
          <div className="wrap">
            <h2 className="h2">Vice President, Nirmaan NGO</h2>
            <p className="mt-6 text-xl font-bold">May 2024 - Jun 2025</p>
            <dl className="mt-16 grid gap-12">
              {nirmaan.map((n) => (
                <div key={n.name} className="reveal grid items-center gap-3 md:grid-cols-[1.3fr_1fr] md:gap-12">
                  <dt className="display text-4xl leading-none sm:text-5xl lg:text-6xl">{n.name}</dt>
                  <dd className="max-w-[44ch] text-lg leading-relaxed md:text-xl">{n.body}</dd>
                </div>
              ))}
            </dl>
            <a href={links.nirmaan} className="link mt-14 text-lg">
              See the Nirmaan portfolio <IconArrowUpRight aria-hidden size={20} />
            </a>
            <p className="mt-20 max-w-[48ch] text-xl leading-relaxed md:text-2xl">
              <strong>Award.</strong> In 2017 I came first at state level and third at national level in
              the OAKIQ general knowledge competition.
            </p>
          </div>
        </section>
      </main>

      <footer id="contact" className="sheet tone-hot pb-16! md:pb-20!">
        <div className="wrap">
          <h2 className="display widen text-[clamp(2.6rem,9vw,8.5rem)] leading-[0.95]">Get in touch</h2>
          <a
            href={`mailto:${links.email}`}
            className="mt-12 inline-block text-xl font-bold break-all underline decoration-3 underline-offset-8 hover:decoration-6 sm:text-4xl"
          >
            {links.email}
          </a>
          <div className="mt-10 flex flex-wrap gap-3">
            <CopyEmail email={links.email} />
            <a href={links.linkedin} className="btn">
              <IconBrandLinkedin aria-hidden size={20} /> LinkedIn
            </a>
            <a href={links.github} className="btn">
              <IconBrandGithub aria-hidden size={20} /> GitHub
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
