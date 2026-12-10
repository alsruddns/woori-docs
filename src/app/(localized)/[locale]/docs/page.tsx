import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentIndex } from "@/components/document-workspace";
import { categoryNames, documents, locales, publishedLocales, localizedDescription, localizedDocumentTitle, ui, type Locale } from "@/lib/registry";
import { docsAlternates, docsPath } from "@/lib/urls";
import { buildLibraryContent, localizedCategoryDescription } from "@/lib/document-content";
import { getLocalePayload } from "@/lib/locale-payload";

type Props = { params: Promise<{ locale: string }> };
export function generateStaticParams() { return publishedLocales.map((locale) => ({ locale })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) return {};
  const lang = locale as Locale;
  const description=buildLibraryContent(lang,categoryNames[lang].work).intro;
  const title = ui[lang].brand;
  return { title, description, alternates: { canonical: docsPath(lang), languages: docsAlternates(publishedLocales) }, openGraph: { url: docsPath(lang), title, description, type: "website" } };
}
export default async function Page({ params }: Props) {
  const { locale } = await params; if (!locales.includes(locale as Locale)) notFound(); const lang=locale as Locale;
  const localePayload = getLocalePayload(lang);
  const publicDocs=documents.filter(doc=>doc.isPublic&&doc.supportedLocales.includes(lang)); const recentSlugs=new Set(publicDocs.slice(-4).map(doc=>doc.slug));
  const catalog=publicDocs.map(doc=>({slug:doc.slug,title:localizedDocumentTitle(doc,lang),description:localizedDescription(doc,lang),category:doc.category,categoryLabel:categoryNames[lang][doc.category],kind:doc.kind,keywords:doc.keywords,recent:recentSlugs.has(doc.slug)}));
  const sidebarCatalog=catalog.map(({slug,title,description,category,categoryLabel})=>({slug,title,description,category,categoryLabel}));
  const categoryDescriptions=Object.fromEntries(Object.entries(categoryNames[lang]).map(([category,label])=>[category,localizedCategoryDescription(lang,label)]));
  return <DocumentIndex locale={lang} catalog={catalog} sidebarCatalog={sidebarCatalog} library={buildLibraryContent(lang,categoryNames[lang].work)} categoryDescriptions={categoryDescriptions} {...localePayload}/>;
}
