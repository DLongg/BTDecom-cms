import type { Metadata } from "next";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { StatsSection } from "@/components/home/StatsSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { AboutSection } from "@/components/home/AboutSection";
import { PartnerSection } from "@/components/home/PartnerSection";
import { NewsSection } from "@/components/home/NewsSection";
import { CTASection } from "@/components/home/CTASection";
import { getAllProjects } from "@/lib/projects";
import { getFeaturedProjects, getHomeHero, getPartners } from "@/lib/cms/homepage";
import { getAllNews } from "@/lib/cms/news";
import { getCompany } from "@/lib/cms/company";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationJsonLd } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [projects, featured, news, hero, partners, company] = await Promise.all([
    getAllProjects(),
    getFeaturedProjects(),
    getAllNews(),
    getHomeHero(),
    getPartners(),
    getCompany(),
  ]);
  return (
    <>
      <JsonLd data={organizationJsonLd(company)} />
      <Header />
      <span id="main-content" tabIndex={-1} className="sr-only">Nội dung chính</span>
      <HeroSection projects={projects.slice(0, 5)} hero={hero} />
      <StatsSection projectCount={projects.length} />
      <ServicesSection />
      <ProjectsSection projects={featured} />
      <AboutSection />
      <NewsSection news={news} />
      <PartnerSection partners={partners} />
      <CTASection />
      <Footer />
    </>
  );
}
