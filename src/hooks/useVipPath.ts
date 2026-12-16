import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

// Verified creators get their own upgrade page; everyone else uses /vip
export const useVipPath = (): string => {
  const isCreator = useSelector((s: RootState) => !!(s.profile as any).creator_verified);
  return isCreator ? "/vip/creator" : "/vip";
};