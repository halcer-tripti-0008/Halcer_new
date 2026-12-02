/**
 * Site content loaders, used by server components. Each one reads from the backend database when
 * HALCER_API_URL is set, and otherwise (or if the API is down) returns the built-in content in src/data.
 */
import { apiGet } from "./api";
import { ARTICLES, getArticle as getBuiltInArticle, type Article } from "@/data/articles";
import { DOMAINS, JOB_DETAILS, ROLES, getRole as getBuiltInRole, type Domain, type JobDetail, type Role } from "@/data/careers";
import { CLIENTS, type Client } from "@/data/clients";
import { CONTACT_DEFAULTS, type ContactInfo } from "@/data/contact";
import { CASE_STUDIES, getCaseStudy as getBuiltInCaseStudy, type CaseStudy } from "@/data/projects";

/** Article card (the list endpoint leaves out the body). */
export type ArticleCardData = Omit<Article, "intro" | "sections" | "closing">;
/** Case study tile (the list endpoint leaves out the body). */
export type CaseStudyCard = Pick<CaseStudy, "slug" | "n" | "title" | "tag" | "summary" | "image" | "bg">;

/** Role as the API returns it: the card fields plus the job page details. */
interface ApiRole extends Role {
  about?: string[];
  responsibilities?: string[];
  requirements?: string[];
  nice_to_have?: string[];
}

export async function getClients(): Promise<Client[]> {
  return (await apiGet<Client[]>("/clients")) ?? CLIENTS;
}

export async function getCareers(): Promise<{ domains: Domain[]; roles: Role[] }> {
  const [domains, roles] = await Promise.all([apiGet<Domain[]>("/domains"), apiGet<Role[]>("/roles")]);
  return { domains: domains ?? DOMAINS, roles: roles ?? ROLES };
}

export async function getRoles(): Promise<Role[]> {
  return (await apiGet<Role[]>("/roles")) ?? ROLES;
}

/** One job opening with its page details; null if it's closed or doesn't exist. */
export async function getJob(slug: string): Promise<{ role: Role; detail?: JobDetail } | null> {
  const api = await apiGet<ApiRole>(`/roles/${encodeURIComponent(slug)}`);
  if (api === null) return null;
  if (api === undefined) {
    const role = getBuiltInRole(slug);
    return role ? { role, detail: JOB_DETAILS[role.slug] } : null;
  }
  const { about = [], responsibilities = [], requirements = [], nice_to_have = [], ...role } = api;
  const hasDetail = about.length || responsibilities.length || requirements.length;
  return {
    role,
    detail: hasDetail ? { about, responsibilities, requirements, niceToHave: nice_to_have.length ? nice_to_have : undefined } : undefined,
  };
}

export async function getArticles(): Promise<ArticleCardData[]> {
  return (await apiGet<ArticleCardData[]>("/articles")) ?? ARTICLES;
}

export async function getArticle(slug: string): Promise<Article | null> {
  const api = await apiGet<Article>(`/articles/${encodeURIComponent(slug)}`);
  if (api !== undefined) return api;
  return getBuiltInArticle(slug) ?? null;
}

export async function getCaseStudies(): Promise<CaseStudyCard[]> {
  const all = (await apiGet<CaseStudyCard[]>("/case-studies")) ?? CASE_STUDIES;
  return [...all].sort((a, b) => a.n - b.n); // always in case study number order
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  const api = await apiGet<CaseStudy>(`/case-studies/${encodeURIComponent(slug)}`);
  if (api !== undefined) return api;
  return getBuiltInCaseStudy(slug) ?? null;
}

/** Contact page details: the ones saved in the admin panel, else the built-in ones. */
export async function getContactInfo(): Promise<ContactInfo> {
  const api = await apiGet<ContactInfo>("/contact-info");
  return api ? { ...CONTACT_DEFAULTS, ...api } : CONTACT_DEFAULTS;
}
