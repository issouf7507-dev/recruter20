import Link from "next/link";
import Image from "next/image";

const COL_NAV = [
  {
    title: "Navigation",
    links: [
      ["Offres d'emploi", "/offres"],
      ["Fonctionnalités", "/fonctionnalites"],
      ["Ressources", "/ressources"],
      ["Tarifs", "/tarifs"],
      ["À propos", "/a-propos"],
      ["Contact", "/contact"],
    ],
  },
  {
    title: "Candidats",
    links: [
      ["Créer un compte", "/auth/candidat/register"],
      ["Charger mon CV", "/offres"],
      ["Mes candidatures", "/auth/candidat/login"],
      ["Alertes emploi", "/auth/candidat/login"],
    ],
  },
  {
    title: "Recruteurs",
    links: [
      ["Publier une offre", "/auth/recruteur/register"],
      ["Multi-diffusion", "/recruteur/multi-diffusion"],
      ["Pipeline Kanban", "/recruteur/kanban"],
      ["Espace recruteur", "/auth/recruteur/login"],
    ],
  },
];

const Footer = () => (
  <div className="p-2 md:p-3 pt-16 md:pt-24" style={{ background: "var(--y-bg)" }}>
  <footer
    className="relative overflow-hidden rounded-[24px] md:rounded-[32px]"
    style={{ background: "var(--y-bg-ink)" }}
  >
    {/* Orb violet décoratif */}
    <div className="yl-orb" style={{ width: 460, height: 460, top: -200, right: -140, background: "rgba(140,116,255,0.28)" }} />

    <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-16 pb-8">
      {/* Top : marque + newsletter */}
      <div
        className="flex flex-col lg:flex-row justify-between gap-10 pb-12"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
      >
        <div className="max-w-sm">
          <Link href="/">
            <Image
              src="/img/icon1.png"
              alt="Ylsix"
              width={90}
              height={36}
              className="h-8 w-auto"
              style={{ width: "auto", filter: "brightness(0) invert(1)" }}
            />
          </Link>
          <p
            className="mt-4 text-sm leading-relaxed"
            style={{ color: "rgba(255,255,255,0.6)" }}
          >
            Plateforme SaaS de recrutement pour l&apos;Afrique francophone — une
            seule interface pour connecter recruteurs et candidats.
          </p>
          <div className="flex gap-2 mt-5">
            {["in", "𝕏", "f"].map((icon) => (
              <a
                key={icon}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold transition-colors hover:bg-white/10"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)",
                  color: "#fff",
                }}
              >
                {icon}
              </a>
            ))}
          </div>
        </div>

        {/* Newsletter */}
        <div className="w-full lg:w-80 shrink-0">
          <p
            className="text-[11px] font-mono uppercase tracking-widest mb-2"
            style={{ color: "var(--y-lime)" }}
          >
            Newsletter
          </p>
          <p
            className="text-2xl font-medium leading-tight"
            style={{ color: "#fff", letterSpacing: "-0.03em" }}
          >
            Les meilleures offres,
            <br />
            chaque lundi matin.
          </p>
          <div
            className="mt-5 flex items-center gap-2 pl-4 pr-1.5 rounded-full"
            style={{
              height: 48,
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.16)",
              background: "rgba(255,255,255,0.04)",
            }}
          >
            <input
              placeholder="email@exemple.com"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/40"
              style={{ color: "#fff" }}
            />
            <button
              className="h-9 px-4 rounded-full text-[11px] font-mono uppercase tracking-[0.08em] font-medium shrink-0"
              style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
            >
              S&apos;abonner
            </button>
          </div>
          <p
            className="mt-2 text-[11px]"
            style={{ color: "rgba(255,255,255,0.4)" }}
          >
            Aucun spam. Désinscription en 1 clic.
          </p>
        </div>
      </div>

      {/* Colonnes de liens */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-8 pt-10">
        {COL_NAV.map(({ title, links }) => (
          <div key={title}>
            <p
              className="text-[11px] font-mono uppercase tracking-[0.18em] mb-4"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              {title}
            </p>
            <ul className="flex flex-col gap-2.5">
              {links.map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm transition-colors hover:text-white"
                    style={{ color: "rgba(255,255,255,0.72)" }}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Back to top */}
      <div className="mt-10">
        <a
          href="#"
          className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-[11px] font-mono uppercase tracking-[0.08em] transition-colors hover:bg-white/10"
          style={{
            background: "rgba(255,255,255,0.06)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)",
            color: "#fff",
          }}
        >
          ↑ Retour en haut
        </a>
      </div>

      {/* Barre du bas */}
      <div
        className="mt-8 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
        style={{
          borderTop: "1px solid rgba(255,255,255,0.1)",
          color: "rgba(255,255,255,0.45)",
        }}
      >
        <span>© 2026 Ylsix. Tous droits réservés. Fait avec ❤ à Abidjan.</span>
        <div className="flex gap-5">
          {[
            ["Mentions légales", "/mentions-legales"],
            ["CGU", "/cgu"],
            ["Confidentialité", "/confidentialite"],
          ].map(([l, h]) => (
            <Link
              key={l}
              href={h}
              className="hover:text-white transition-colors"
            >
              {l}
            </Link>
          ))}
        </div>
      </div>
    </div>

    {/* Wordmark géant en bas — signature visuelle */}
    <div aria-hidden="true" className="relative z-0 select-none pointer-events-none px-4 -mb-[3vw] overflow-hidden">
      <div
        className="text-center font-semibold leading-[0.8] tracking-[-0.06em]"
        style={{ fontSize: "clamp(96px, 24vw, 360px)", background: "linear-gradient(180deg, rgba(165,144,255,0.35) 0%, rgba(165,144,255,0) 85%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}
      >
        Ylsix
      </div>
    </div>
  </footer>
  </div>
);

export default Footer;
