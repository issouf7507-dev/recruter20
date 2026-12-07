"use client";
import { Search } from "lucide-react";
import { PageHero, PillLink, SkyCTA, PillArrow, pillClass, pillStyle } from "@/components/public/ui";

import { motion } from "framer-motion";
import { useState, useMemo, useCallback, useEffect } from "react";
import { useOffers } from "@/lib/hooks/use-offers";
import { OffreCard } from "@/components/public/OffreCard";
import { OffrePreviewSheet } from "@/components/public/OffrePreviewSheet";

import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

// Options de filtres basées sur le schéma JobOffer
const contractTypes = [
  { label: "CDI", value: "cdi" },
  { label: "CDD", value: "cdd" },
  { label: "Stage", value: "stage" },
  { label: "Freelance", value: "freelance" },
  { label: "Temps partiel", value: "temps-partiel" },
];

export default function OffresPage() {
  // Récupérer les vraies offres depuis l'API

  const [searchQuery, setSearchQuery] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [previewOffer, setPreviewOffer] = useState<any | null>(null);

  const handleSearch = () => {
    setSubmittedSearch(searchQuery);
    setCurrentPage(1);
  };

  // Pré-remplissage depuis la recherche du Hero (/offres?q=...)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      setSearchQuery(q);
      setSubmittedSearch(q);
    }
  }, []);
  const [selectedContractTypes, setSelectedContractTypes] = useState<string[]>(
    [],
  );
  const [selectedExperience, setSelectedExperience] = useState<string>("");
  const [salaryMin, setSalaryMin] = useState<string>("");
  const [salaryMax, setSalaryMax] = useState<string>("");
  const [selectedCurrency, setSelectedCurrency] = useState<string>("Toutes");
  const [datePosted, setDatePosted] = useState<string>("N'importe quand");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  // Convertir les filtres UI en paramètres API
  const filterParams = useMemo(() => {
    const params: any = {
      page: currentPage,
      limit: itemsPerPage,
    };

    // Recherche textuelle
    if (submittedSearch) {
      params.search = submittedSearch;
    }

    // Types de contrat (utilise les valeurs du schéma: cdi, cdd, stage, freelance, temps-partiel)
    if (selectedContractTypes.length > 0) {
      params.types = selectedContractTypes;
    }

    // Salaire min/max
    if (salaryMin) {
      params.salaryMin = parseFloat(salaryMin);
    }
    if (salaryMax) {
      params.salaryMax = parseFloat(salaryMax);
    }

    // Devise (XOF, EUR, USD)
    if (selectedCurrency && selectedCurrency !== "Toutes") {
      params.salaryCurrency = selectedCurrency;
    }

    // Expérience
    if (selectedExperience) {
      const [minExp, maxExp] = selectedExperience.split("-");
      if (minExp)
        params.experienceMin = minExp === "10+" ? 10 : parseInt(minExp);
      if (maxExp && maxExp !== "+") params.experienceMax = parseInt(maxExp);
    }

    // Date de publication
    if (datePosted !== "N'importe quand") {
      params.datePosted = datePosted;
    }

    return params;
  }, [
    currentPage,
    itemsPerPage,
    submittedSearch,
    selectedContractTypes,
    salaryMin,
    salaryMax,
    selectedCurrency,
    selectedExperience,
    datePosted,
  ]);

  const { data: offersData, isLoading: isLoadingOffers } =
    useOffers(filterParams);

  // console.log("offersData", offersData);

  const pagination = offersData?.pagination;

  // Transformer les vraies offres pour correspondre au format attendu
  const jobOffers = useMemo(() => {
    if (!offersData?.items) return [];

    return offersData.items
      .filter((offer) => offer.etat === "active")
      .map((offer) => {
        // Format date relative
        const createdAt = new Date(offer.createdAt);
        const now = new Date();
        const diffInMs = now.getTime() - createdAt.getTime();
        const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
        const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));

        let postedAt = "";
        if (diffInHours < 1) {
          postedAt = "Publié il y a 5 min";
        } else if (diffInHours < 24) {
          postedAt = `Publié il y a ${diffInHours}h`;
        } else if (diffInDays === 1) {
          postedAt = "Publié il y a 1 jour";
        } else if (diffInDays < 7) {
          postedAt = `Publié il y a ${diffInDays} jours`;
        } else if (diffInDays < 14) {
          postedAt = "Publié il y a 1 semaine";
        } else {
          postedAt = `Publié il y a ${Math.floor(diffInDays / 7)} semaines`;
        }

        // Format date limite
        let dueDateFormatted = "";
        let isDueDateSoon = false;
        let isDueDateExpired = false;

        if (offer.duedate) {
          const dueDate = new Date(offer.duedate);
          const now = new Date();
          const diffInMs = dueDate.getTime() - now.getTime();
          const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

          isDueDateExpired = diffInMs < 0;
          isDueDateSoon = diffInDays >= 0 && diffInDays <= 7;

          if (isDueDateExpired) {
            dueDateFormatted = "Expiré";
          } else if (diffInDays === 0) {
            dueDateFormatted = "Aujourd'hui";
          } else if (diffInDays === 1) {
            dueDateFormatted = "Demain";
          } else if (diffInDays < 7) {
            dueDateFormatted = `Dans ${diffInDays} jours`;
          } else {
            dueDateFormatted = dueDate.toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
              year: "numeric",
            });
          }
        }

        return {
          id: offer.id,
          title: offer.title,
          salaryMin: offer.salaryMin ?? null,
          salaryMax: offer.salaryMax ?? null,
          createdAt: offer.createdAt,
          company: offer.company || "Entreprise",
          location: offer.location || "Non spécifié",
          type: offer.type || "CDI",
          salary:
            offer.salaryMin && offer.salaryMax
              ? `${offer.salaryMin.toLocaleString()}-${offer.salaryMax.toLocaleString()}`
              : offer.salaryMin
                ? `${offer.salaryMin.toLocaleString()}+`
                : "",
          experience: "Non spécifié",
          remote: offer.location ? "Sur site" : "Télétravail",
          logo: offer.logo || null,
          tags: [],
          postedAt,
          description: offer.description || "",
          urgent: false,
          rating: 4.5,
          salaryCurrency: offer.salaryCurrency || "",
          duedate: offer.duedate,
          dueDateFormatted,
          isDueDateSoon,
          isDueDateExpired,
        };
      });
  }, [offersData]);

  const toggleFilter = (
    filterArray: string[],
    setFilter: any,
    value: string,
  ) => {
    if (filterArray.includes(value)) {
      setFilter(filterArray.filter((item) => item !== value));
    } else {
      setFilter([...filterArray, value]);
    }
  };

  const clearAllFilters = () => {
    setSelectedContractTypes([]);
    setSelectedExperience("");
    setSalaryMin("");
    setSalaryMax("");
    setSelectedCurrency("Toutes");
    setDatePosted("N'importe quand");
    setSearchQuery("");
    setSubmittedSearch("");
  };

  const hasActiveFilters =
    selectedContractTypes.length > 0 ||
    selectedExperience !== "" ||
    salaryMin !== "" ||
    salaryMax !== "" ||
    selectedCurrency !== "Toutes" ||
    datePosted !== "N'importe quand" ||
    submittedSearch !== "";

  // Réinitialiser la page à 1 quand les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [
    submittedSearch,
    selectedContractTypes,
    salaryMin,
    salaryMax,
    selectedCurrency,
    selectedExperience,
    datePosted,
  ]);

  const handleNextPage = useCallback(() => {
    setCurrentPage((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);
  const handlePreviousPage = useCallback(() => {
    setCurrentPage((prev) => prev - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);


  // État de chargement initial
  if (isLoadingOffers) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center" style={{ background: "var(--y-bg)" }}>
        <div className="container mx-auto px-4 py-12 text-center">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 md:h-16 md:w-16 border-b-2 border-[#a590ff] mx-auto"></div>
          <p className="mt-4 text-sm sm:text-base md:text-lg" style={{ color: "var(--y-ink-3)" }}>
            Chargement des offres...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--y-bg)" }}>
      {/* Hero — bandeau « ciel » */}
      <PageHero
        eyebrow="Offres d'emploi"
        title="Trouvez votre emploi"
        muted="idéal"
        description="Parcourez nos dernières offres et postulez aux meilleures opportunités du moment."
        compact
      >
        <form
          onSubmit={(e) => { e.preventDefault(); handleSearch(); }}
          className="w-full max-w-2xl flex items-center gap-2 p-1.5 pl-4 rounded-full"
          style={{ background: "#fff", boxShadow: "0 20px 40px -18px rgba(30,10,100,0.55)" }}
        >
          <Search className="w-[18px] h-[18px] shrink-0" style={{ color: "var(--y-ink-3)" }} />
          <input
            type="text"
            placeholder="Rechercher un poste ou mot-clé"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 h-11 bg-transparent outline-none text-sm min-w-0"
            style={{ color: "var(--y-ink)" }}
          />
          <button type="submit" className={`${pillClass(true)} cursor-pointer`} style={pillStyle("lime")}>
            <span className="hidden sm:inline">Rechercher</span>
            <PillArrow variant="lime" />
          </button>
        </form>
      </PageHero>

      {/* Contenu : filtres en pastilles + grille d'offres */}
      <div className="max-w-7xl mx-auto px-5 md:px-12 lg:px-8 py-10 md:py-14">
        {/* Filtres */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 overflow-x-auto -mx-5 px-5 pb-1 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible">
            <span className="shrink-0 text-[11px] font-mono uppercase tracking-[0.16em] mr-1" style={{ color: "var(--y-ink-3)" }}>Contrat</span>
            {contractTypes.map((type) => {
              const active = selectedContractTypes.includes(type.value);
              return (
                <button
                  key={type.value}
                  onClick={() => toggleFilter(selectedContractTypes, setSelectedContractTypes, type.value)}
                  aria-pressed={active}
                  className="shrink-0 h-9 px-4 rounded-full text-[13px] transition-colors"
                  style={active ? { background: "var(--y-bg-ink)", color: "#fff" } : { background: "var(--y-bg-pure)", color: "var(--y-ink-2)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
                >
                  {type.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto -mx-5 px-5 pb-1 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible">
            <span className="shrink-0 text-[11px] font-mono uppercase tracking-[0.16em] mr-1" style={{ color: "var(--y-ink-3)" }}>Publiée</span>
            {["N'importe quand", "Aujourd'hui", "3 jours", "1 semaine", "1 mois"].map((d) => {
              const active = datePosted === d;
              return (
                <button
                  key={d}
                  onClick={() => setDatePosted(d)}
                  aria-pressed={active}
                  className="shrink-0 h-9 px-4 rounded-full text-[13px] transition-colors"
                  style={active ? { background: "var(--y-bg-ink)", color: "#fff" } : { background: "var(--y-bg-pure)", color: "var(--y-ink-2)", boxShadow: "inset 0 0 0 1px var(--y-line)" }}
                >
                  {d === "N'importe quand" ? "Toutes" : d === "Aujourd'hui" ? d : `Moins de ${d}`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 mb-5 flex items-center justify-between gap-3" style={{ borderTop: "1px solid var(--y-line)", paddingTop: 20 }}>
          <p className="text-[15px]" style={{ color: "var(--y-ink-2)" }}>
            <span className="font-medium" style={{ color: "var(--y-ink)" }}>{pagination?.total || 0}</span>{" "}
            offre{(pagination?.total || 0) > 1 ? "s" : ""}
            {submittedSearch && <> pour « <b style={{ color: "var(--y-ink)" }}>{submittedSearch}</b> »</>}
          </p>
          {hasActiveFilters && (
            <button onClick={clearAllFilters} className="text-[11.5px] font-mono uppercase tracking-[0.08em] hover:underline" style={{ color: "var(--y-ink-2)" }}>
              Effacer les filtres
            </button>
          )}
        </div>

        {/* Offres */}
        {!jobOffers || jobOffers.length === 0 ? (
          <div className="rounded-[28px] py-16 px-6 text-center" style={{ background: "var(--y-bg-soft)" }}>
            <span className="w-14 h-14 mx-auto rounded-full flex items-center justify-center" style={{ background: "var(--y-bg-pure)", color: "var(--y-ink-3)" }}>
              <Search className="w-6 h-6" />
            </span>
            <p className="mt-4 text-[16px] font-medium" style={{ color: "var(--y-ink)" }}>Aucune offre ne correspond</p>
            <p className="mt-1 text-[14px]" style={{ color: "var(--y-ink-3)" }}>Essayez un autre mot-clé ou élargissez vos filtres.</p>
            {hasActiveFilters && (
              <button onClick={clearAllFilters} className="mt-5 h-10 px-5 rounded-full text-[11.5px] font-mono uppercase tracking-[0.08em]" style={{ background: "var(--y-bg-ink)", color: "#fff" }}>
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {jobOffers.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.04 }}
              >
                <OffreCard offre={job} index={index} onPreview={setPreviewOffer} />
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button onClick={handlePreviousPage} disabled={currentPage === 1} aria-label="Page précédente" className="w-11 h-11 rounded-full flex items-center justify-center disabled:opacity-30" style={{ boxShadow: "inset 0 0 0 1px var(--y-line-2)", color: "var(--y-ink)" }}>
              <IconChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setCurrentPage(n)}
                className="w-11 h-11 rounded-full text-[14px] tabular-nums"
                style={n === currentPage ? { background: "var(--y-bg-ink)", color: "#fff" } : { color: "var(--y-ink-2)" }}
              >
                {n}
              </button>
            ))}
            <button onClick={handleNextPage} disabled={currentPage === pagination.totalPages} aria-label="Page suivante" className="w-11 h-11 rounded-full flex items-center justify-center disabled:opacity-30" style={{ boxShadow: "inset 0 0 0 1px var(--y-line-2)", color: "var(--y-ink)" }}>
              <IconChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* CTA — alerte emploi */}
      <SkyCTA
        className="mt-16 md:mt-24"
        eyebrow="Alertes emploi"
        title="Vous ne trouvez pas"
        muted="ce que vous cherchez ?"
        description="Créez votre compte candidat et recevez les nouvelles offres directement par email."
      >
        <PillLink href="/auth/candidat/register" variant="lime">Créer une alerte emploi</PillLink>
      </SkyCTA>

      {/* Aperçu rapide d'une offre (sheet) */}
      <OffrePreviewSheet offre={previewOffer} onClose={() => setPreviewOffer(null)} />
    </div>
  );
}
