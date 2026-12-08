import type { Metadata } from "next";
import PostClient from "./PostClient";
import { getPublicPost } from "@/lib/publicFeed";

const SITE = "https://mmeko.com";

type Props = { params: Promise<{ postId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { postId } = await params;
  const post = await getPublicPost(postId);

  // Not a public creator text post (fan post, exclusive, opted out...): keep out of search
  if (!post) return { title: "Mmeko", robots: { index: false, follow: false } };

  const excerpt = post.content.replace(/\s+/g, " ").trim();
  const title = `${post.name} (@${post.username}) on Mmeko: "${excerpt.slice(0, 60)}${excerpt.length > 60 ? "…" : ""}"`;
  const description = excerpt.slice(0, 160);
  const url = `${SITE}/post/${post.id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
   openGraph: {
      title, description, url, type: "article", siteName: "Mmeko",
      ...(post.image ? { images: [{ url: post.image }] } : {}),
    },
    twitter: {
      card: post.image ? "summary_large_image" : "summary",
      title, description,
      ...(post.image ? { images: [post.image] } : {}),
    },
  };
}

export default async function Page({ params }: Props) {
  const { postId } = await params;
  const post = await getPublicPost(postId);

  const jsonLd = post
    ? JSON.stringify({
        "@context": "https://schema.org",
        "@type": "SocialMediaPosting",
        url: `${SITE}/post/${post.id}`,
        headline: post.content.replace(/\s+/g, " ").trim().slice(0, 110),
        articleBody: post.content,
        ...(post.image ? { image: post.image } : {}),
        datePublished: post.createdAt,
        interactionStatistic: [
          {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/LikeAction",
            userInteractionCount: post.likeCount,
          },
          {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/CommentAction",
            userInteractionCount: post.commentCount,
          },
        ],
        commentCount: post.commentCount,
        comment: (post.comments || []).map((c) => ({
          "@type": "Comment",
          text: c.content,
          dateCreated: c.createdAt,
        })),
        author: {
          "@type": "Person",
          name: post.name,
          alternateName: `@${post.username}`,
          url: `${SITE}/portfolio/${post.username}`,
        },
      }).replace(/</g, "\\u003c")
    : null;

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <PostClient />
    </>
  );
}