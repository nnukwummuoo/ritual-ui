import { CallProvider } from '@/lib/context/callContext'
import React from 'react'
import type { Metadata } from 'next'
import { Profile } from '../_components/ProfilePage'
import ProfileSummary from '../_components/ProfileSummary'
import { cookies } from 'next/headers'
import LoginPromptBanner from '@/components/LoginPromptBanner'
import { getCreatorSeo, creatorMetadata, creatorJsonLd } from '@/lib/creatorSeo'
import { getUserPublicPosts } from '@/lib/publicFeed'

export const dynamic = 'force-dynamic';

const SITE = "https://mmeko.com";
const PER_PAGE = 20;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
};

const cleanName = (raw: string) => decodeURIComponent(raw || "").split(",")[0];
const pageOf = async (sp: Props["searchParams"]) => Math.max(parseInt((await sp)?.page || "1") || 1, 1);

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await pageOf(searchParams);
  const name = cleanName(slug);
  const seo = await getCreatorSeo(name);
  const md = creatorMetadata(seo, name, "profile");
  if (seo && page > 1) {
    return {
      ...md,
      title: `${String(md.title)} – page ${page}`,
      alternates: { canonical: `${SITE}/${seo.username}?page=${page}` },
    };
  }
  return md;
}

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = await pageOf(searchParams);
  const name = cleanName(slug);
  const seo = await getCreatorSeo(name);
  const { posts, total } = seo ? await getUserPublicPosts(name, page, PER_PAGE) : { posts: [], total: 0 };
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
          seo ? <ProfileSummary seo={seo} posts={posts} total={total} page={page} perPage={PER_PAGE} /> : undefined
        }
      />
      {!isAuthenticated && <LoginPromptBanner />}
    </CallProvider>
  );
}