"use client";

import { useParams } from "next/navigation";
import CreatorPageView from "../_components/CreatorPageView";

export default function Page() {
  const params = useParams<{ creator_page_id: string }>();
  const id = params?.creator_page_id?.split(",")[0] || "";
  if (!id) return null;
  return <CreatorPageView creatorPageId={id} />;
}