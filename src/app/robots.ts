import type { MetadataRoute } from "next";

const SITE = "https://mmeko.com";

const PRIVATE = [
  "/api/",
  "/auth/",
  "/message",
  "/quickchat",
  "/notifications",
  "/settings",
  "/goldstat",
  "/gold",
  "/buy-gold",
  "/upload",
  "/upload-ritual",
  "/verify-creators",
  "/mmeko",
  "/createcreator",
  "/creators/create-creator",
  "/creators/editcreatorportfolio",
  "/following",
  "/banned",
  "/offline",
  "/test-middleware",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        // search engines + AI search / assistant crawlers, all with the same rules
        userAgent: [
          "*",
          "Googlebot",
          "Bingbot",
          "Applebot",
          "Applebot-Extended",
          "Google-Extended",
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-User",
          "PerplexityBot",
          "Perplexity-User",
          "CCBot",
          "Meta-ExternalAgent",
        ],
        allow: "/",
        disallow: PRIVATE,
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}