import { CallProvider } from '@/lib/context/callContext'
import React from 'react'
import type { Metadata } from 'next'
import { Profile } from '../_components/ProfilePage'
import ProfileSummary from '../_components/ProfileSummary'
import { cookies } from 'next/headers'
import LoginPromptBanner from '@/components/LoginPromptBanner'
import { getCreatorSeo, creatorMetadata, creatorJsonLd } from '@/lib/creatorSeo'
import { getUserPublicPosts, getUserPublicRituals } from '@/lib/publicFeed'

export const dynamic = 'force-dynamic';

const SITE = "https://mmeko.com";
const PER_PAGE = 20;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; rpage?: string }>;
};

const cleanName = (raw: string) => decodeURIComponent(raw || "").split(",")[0];
const num = (v?: string) => Math.max(parseInt(v || "1") || 1, 1);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const page = num(sp?.page);
  const rpage = num(sp?.rpage);
  const name = cleanName(slug);
  const seo = await getCreatorSeo(name);
  const md = creatorMetadata(seo, name, "profile");
  if (seo && (page > 1 || rpage > 1)) {
    const q: string[] = [];
    if (page > 1) q.push(`page=${page}`);
    if (rpage > 1) q.push(`rpage=${rpage}`);
    return {
      ...md,
      title: `${String(md.title)} – page ${Math.max(page, rpage)}`,
      alternates: { canonical: `${SITE}/${seo.username}?${q.join("&")}` },
    };
  }
  return md;
}

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = num(sp?.page);
  const rpage = num(sp?.rpage);
  const name = cleanName(slug);
  const seo = await getCreatorSeo(name);

  const [postData, ritualData] = seo
    ? await Promise.all([getUserPublicPosts(name, page, PER_PAGE), getUserPublicRituals(name, rpage, PER_PAGE)])
    : [{ posts: [], total: 0 }, { rituals: [], total: 0 }];

  const cookieStore = await cookies();
  const isAuthenticated = !!cookieStore.get('session')?.value;

  return (
    <CallProvider>
      {seo && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: creatorJsonLd(seo, "profile") }}
        />
      )}
      <Profile
        fallback={
          seo ? (
            <ProfileSummary
              seo={seo}
              posts={postData.posts}
              total={postData.total}
              page={page}
              perPage={PER_PAGE}
              rituals={ritualData.rituals}
              ritualTotal={ritualData.total}
              ritualPage={rpage}
            />
          ) : undefined
        }
      />
      {!isAuthenticated && <LoginPromptBanner />}
    </CallProvider>
  );
}