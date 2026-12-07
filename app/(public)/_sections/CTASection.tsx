"use client";

import { PillLink, SkyCTA } from "@/components/public/ui";

export function CTASection() {
  return (
    <SkyCTA
      className="mt-24 md:mt-32"
      eyebrow="Prêt à démarrer ?"
      title="Créez votre compte gratuit"
      muted="et trouvez votre match"
      description="Rejoignez 2 100+ recruteurs et 38 000 candidats en Afrique francophone."
    >
      <PillLink href="/auth/candidat/register" variant="lime">Je cherche un emploi</PillLink>
      <PillLink href="/auth/recruteur/register" variant="glass">Je recrute</PillLink>
    </SkyCTA>
  );
}
