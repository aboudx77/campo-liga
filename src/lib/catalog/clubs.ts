import type { Club } from "./types";

/**
 * Ten LaLiga clubs for the 2026/27 showcase season.
 * `primaryHex` drives the JerseyImage SVG fallback and club accents.
 * `tier` only affects showcase pricing (1 = flagship, 3 = standard).
 */
export const CLUBS: Club[] = [
  {
    slug: "real-madrid",
    shortCode: "RMA",
    name: { ar: "ريال مدريد", tr: "Real Madrid" },
    city: { ar: "مدريد", tr: "Madrid" },
    primaryHex: "#FEBE10",
    secondaryHex: "#FFFFFF",
    crest: "/clubs/real-madrid.png",
    tier: 1,
  },
  {
    slug: "barcelona",
    shortCode: "FCB",
    name: { ar: "برشلونة", tr: "Barcelona" },
    city: { ar: "برشلونة", tr: "Barcelona" },
    primaryHex: "#004D98",
    secondaryHex: "#A50044",
    crest: "/clubs/barcelona.png",
    tier: 1,
  },
  {
    slug: "atletico-madrid",
    shortCode: "ATM",
    name: { ar: "أتلتيكو مدريد", tr: "Atlético Madrid" },
    city: { ar: "مدريد", tr: "Madrid" },
    primaryHex: "#CB3524",
    secondaryHex: "#1B2A4A",
    crest: "/clubs/atletico-madrid.png",
    tier: 2,
  },
  {
    slug: "sevilla",
    shortCode: "SEV",
    name: { ar: "إشبيلية", tr: "Sevilla" },
    city: { ar: "إشبيلية", tr: "Sevilla" },
    primaryHex: "#D81920",
    secondaryHex: "#FFFFFF",
    crest: "/clubs/sevilla.png",
    tier: 2,
  },
  {
    slug: "real-betis",
    shortCode: "BET",
    name: { ar: "ريال بيتيس", tr: "Real Betis" },
    city: { ar: "إشبيلية", tr: "Sevilla" },
    primaryHex: "#00954C",
    secondaryHex: "#F5F2E8",
    crest: "/clubs/real-betis.png",
    tier: 2,
  },
  {
    slug: "valencia",
    shortCode: "VAL",
    name: { ar: "فالنسيا", tr: "Valencia" },
    city: { ar: "فالنسيا", tr: "Valencia" },
    primaryHex: "#F18E00",
    secondaryHex: "#111318",
    crest: "/clubs/valencia.png",
    tier: 2,
  },
  {
    slug: "villarreal",
    shortCode: "VIL",
    name: { ar: "فياريال", tr: "Villarreal" },
    city: { ar: "فياريال", tr: "Villarreal" },
    primaryHex: "#FFE667",
    secondaryHex: "#005187",
    crest: "/clubs/villarreal.png",
    tier: 3,
  },
  {
    slug: "athletic-club",
    shortCode: "ATH",
    name: { ar: "أتلتيك بلباو", tr: "Athletic Bilbao" },
    city: { ar: "بلباو", tr: "Bilbao" },
    primaryHex: "#EE2523",
    secondaryHex: "#FFFFFF",
    crest: "/clubs/athletic-club.png",
    tier: 3,
  },
  {
    slug: "real-sociedad",
    shortCode: "RSO",
    name: { ar: "ريال سوسيداد", tr: "Real Sociedad" },
    city: { ar: "سان سيباستيان", tr: "San Sebastián" },
    primaryHex: "#0067B1",
    secondaryHex: "#FFFFFF",
    crest: "/clubs/real-sociedad.png",
    tier: 3,
  },
  {
    slug: "girona",
    shortCode: "GIR",
    name: { ar: "جيرونا", tr: "Girona" },
    city: { ar: "جيرونا", tr: "Girona" },
    primaryHex: "#CD2534",
    secondaryHex: "#FFFFFF",
    crest: "/clubs/girona.png",
    tier: 3,
  },
];

export const clubBySlug = new Map(CLUBS.map((club) => [club.slug, club]));

export function getClub(slug: string): Club | undefined {
  return clubBySlug.get(slug);
}
