import { CallProvider } from '@/lib/context/callContext'
import React from 'react'
import type { Metadata } from 'next'
import { Profile } from '../_components/ProfilePage'
import { cookies } from 'next/headers'
import LoginPromptBanner from '@/components/LoginPromptBanner'
import { getCreatorSeo, creatorMetadata, creatorJsonLd } from '@/lib/creatorSeo'

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const cleanName = (raw: string) => decodeURIComponent(raw || "").split(",")[0];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const name = cleanName(slug);
  return creatorMetadata(await getCreatorSeo(name), name, "profile");
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const seo = await getCreatorSeo(cleanName(slug));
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
      <Profile />
      {!isAuthenticated && <LoginPromptBanner />}
    </CallProvider>
  );
}