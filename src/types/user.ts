export interface User {
  id: string;
  name: string;
  image: string;
  username?: string;
  canmessage: boolean;
  creator_page_id: string;
  following: boolean;
  isVip?: boolean;
  vipEndDate?: string | null;
}