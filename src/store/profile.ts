/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { PayloadAction } from "@reduxjs/toolkit";
import { URL } from "../api/config";
import axios from "axios";
import { ProfileState, Notification } from "@/types/profile";
import { RootState } from "@/store/store";

// Define types for API responses
interface FollowData {
  followers: Array<any>;
  following: Array<any>;
}


interface CollectionData {
  allcontent: Array<any>;
  allcrush: Array<any>;
}
// import { saveImage } from "../../../api/sendImage";
// import { deleteImage } from "../../../api/sendImage";

// Typed error helpers
const getErrorMessage = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.message ?? err.message ?? "Unknown Axios error";
  }
  if (err instanceof Error) return err.message;
  return typeof err === "string" ? err : "Unknown error";
};

// Thunk payload types
type PostExclusiveContentPayload = {
  contentname: string;
  price: number;
  content_type: string;
  userid: string;
  token: string;
  contentlink?: Blob | File;
  thumbnaillink?: Blob | File;
};

type PostExclusiveImgPayload = {
  imagelink: { name: string } | File;
  thumbnaillink: { name: string } | File;
};

const getErrorMessageWithNetworkFallback = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    const msg = err.response?.data?.message ?? err.message ?? "";
    return msg || "check internet connection";
  }
  if (err instanceof Error) return err.message || "Unknown error";
  return typeof err === "string" && err ? err : "Unknown error";
};

const initialState = {
  userId: "",
  firstname: "",
  lastname: "",
  email: "",
  username: "",
  active: false,
  State: "",
  country: "",
  balance: "",
  pending: "0",
  earnings: "0",
  admin: false,
  witdrawable: "",
  creator: "false",
  status: "idle",
  error: "",
  creator_portfolio_id: "",
  creatorphotolink: "",
  creatorname: "",
  hosttype: "Fan meet",
  photolink: "",
  bio: "",
  createdAt: "",
  history_stats: "idle",
  history_message: "",
  historys: {},
  monthly_history_stats: "idle",
  monthly_history_messege: "",
  monthly: [] as any[],
  deposit_stats: "idle",
  deposit_message: "",
  creator_verified: false,
  fan_verified: false,
  Creator_Application_status: "none" as string,
  fan_application_status: "none" as string,
  follow_stats: "idle",
  unfollow_stats: "idle",
  getfollow_data: {} as FollowData,
  getfollow_stats: "idle",
  fllowmsg: "",
  getAllUsers_stats: "idle",
  getAllUsers_data: [] as any[],
  fan_verification_stats: "idle",
  postexIMG: "",
  fan_verification_message: "",
  thumbimg: "",
  posteximgStats: "idle",
  postexstats: "idle",
  buyexstats: "idle",
  deleteexstats: "idle",
  collectionstats: "idle",
  deletecolstats: "idle",
  listofcontent: [] as any[],
  listofcrush: [] as any[],
  thumbdelstats: "idle",
  deleteaccstats: "idle",
  listofblockuser: [] as any[],
  blockuserstats: "idle",
  removeblockstats: "idle",
  updatesettingstats: "idle",
  emailnote: false,
  pushnote: false,
  lastnote: 0,
  lastmessagenote: 0,
  searchstats: "idle",
  search_users: [] as any[],
  testmsg: "",
  closedraw: false,
  checkApplicationStatus: "",
  notifications: [] as Notification[],
  notifications_stats: "idle",
  notifications_message: "",
  mark_notifications_stats: "idle",
  ratings: [] as any[],
  ratings_stats: "idle",
 ratings_message: "",
  ratings_locked: false, // true when the viewer is not VIP/admin (server decides)
  totalRatings: 0,
  averageRating: 0,
  ratingCounts: {},
  // Fan ratings (ratings received by fans from creators)
  fanRatings: [] as any[],
  fanRatings_stats: "idle",
  fanRatings_message: "",
  totalFanRatings: 0,
  averageFanRating: 0,
  fanRatingCounts: {},
  delete_notification_stats: "idle",
};

export const getprofile = createAsyncThunk<
  { profile: any },
  { userid: string; token: string },
  { rejectValue: { message: string; code?: number } }
>(
  "profile/getprofile",
  async (data, thunkAPI) => {
    try {
      // Enhanced logging for profile data fetching

      const response = await axios.post(`${URL}/getprofile`, data);


      return response.data;
    } catch (err) {
      // Surface backend message and status for graceful UI
      if (axios.isAxiosError(err)) {
        const network = !err.response; // no response => likely ECONNREFUSED / CORS / offline
        const code = err.response?.status ?? (err as any)?.code;
        const backendMsg = (err.response?.data as any)?.message;
        const message = network
          ? "Cannot reach server. Please check your connection or start the backend."
          : backendMsg || err.message || "Unable to load profile";
        if (process.env.NODE_ENV !== "production") {
          // eslint-disable-next-line no-console
          try {
            const summary = JSON.stringify({
              code,
              message,
              network,
              statusText: err.response?.statusText,
              url: err.config?.url,
              method: err.config?.method,
            });
            console.warn("[getprofile] axios warning", summary);
          } catch {
            // eslint-disable-next-line no-console
            console.warn("[getprofile] axios warning", String(message));
          }
        }
        return thunkAPI.rejectWithValue({ message, code });
      }
      const message = getErrorMessage(err);
      if (process.env.NODE_ENV !== "production") {
        // eslint-disable-next-line no-console
        console.warn("[getprofile] unknown error", message, err);
      }
      return thunkAPI.rejectWithValue({ message });
    }
  }
);

export const getsearch = createAsyncThunk("profile/getsearch", async () => {
  try {
    //console.log('ontop get profile')
    let response = await axios.post(`${URL}/searchuser`);
    // console.log('under get profile')

    return response.data;
  } catch (err: any) {
    // console.log('erro get profile')
    throw getErrorMessage(err);
  }
});

export const updatesetting = createAsyncThunk<{ message: string }, { userid: string; token: string; emailnot: boolean; pushnot: boolean }>(
  "profile/updatesetting",
  async (data) => {
    try {
      //console.log('ontop get profile')
      let response = await axios.post(`${URL}/setting`, data);
      // console.log('under get profile')

      return response.data;
    } catch (err: any) {
      // console.log('erro get profile')
      throw getErrorMessage(err);
    }
  }
);

export const deleteblockedUsers = createAsyncThunk<{ message: string }, { userid: string; token: string }>(
  "profile/deleteblockedUsers",
  async (data) => {
    try {
      //console.log('ontop get profile')
      let response = await axios.patch(`${URL}/deleteaccount`, data);
      // console.log('under get profile')

      return response.data;
    } catch (err: any) {
      // console.log('erro get profile')
      throw getErrorMessage(err);
    }
  }
);

// export const deleteprofile = createAsyncThunk<any, void, { state: RootState }>(
//   "profile/deleteprofile",
//   async (_, { getState }) => {
//     const state = getState();
//     const userId = state.profile.userId;  // 👈 safely read from Redux

//     const res = await axios.delete(
//       `${process.env.NEXT_PUBLIC_API}/deleteaccount`,
//       {
//         data: { userid: userId },
//         withCredentials: true,
//       }
//     );
//     return res.data;
//   }
// );

export const deleteprofile = createAsyncThunk<
  any,
  void,
  { state: RootState; rejectValue: { message: string } }
>(
  "profile/deleteprofile",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const userId = state.profile.userId;
      const token = state.register.accesstoken;

      if (!userId) {
        return rejectWithValue({ message: "User ID not found" });
      }

      console.log("🗑️ [deleteprofile] Deleting account for userId:", userId);

      const response = await axios.delete(
        `${URL}/deleteaccount`,
        {
          data: { userid: userId },
          headers: token ? {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          } : {
            'Content-Type': 'application/json'
          },
          withCredentials: true,
        }
      );

      console.log("✅ [deleteprofile] Account deleted successfully:", response.data);

      return response.data;
    } catch (err) {
      console.error("❌ [deleteprofile] Error:", err);

      if (axios.isAxiosError(err)) {
        const message = err.response?.data?.message || err.message || "Failed to delete account";
        return rejectWithValue({ message });
      }

      const message = getErrorMessage(err);
      return rejectWithValue({ message });
    }
  }
);

export const getcollection = createAsyncThunk<{ data: CollectionData }, { userid: string; token: string }>(
  "profile/getcollection",
  async (data) => {
    try {
      let response = await axios.put(`${URL}/exclusivecontent`, data);
      return response.data;
    } catch (err: any) {
      throw getErrorMessage(err);
    }
  }
);

export const getblockedUsers = createAsyncThunk<{ users: any[] }, { userid: string; token: string }>(
  "profile/getblockedUsers",
  async (data) => {
    try {
      //console.log('ontop get profile')
      let response = await axios.put(`${URL}/deleteaccount`, data);
      // console.log('under get profile')

      return response.data;
    } catch (err: any) {
      // console.log('erro get profile')
      throw getErrorMessage(err);
    }
  }
);

export const deletecollection = createAsyncThunk<{ message: string }, { userid: string; token: string; contentid: string }>(
  "profile/deletecollection",
  async (data) => {
    try {
      //console.log('ontop get profile')
      let response = await axios.post(`${URL}/exclusivecontent`, data);
      // console.log('under get profile')

      return response.data;
    } catch (err: any) {
      // console.log('erro get profile')
      throw getErrorMessage(err);
    }
  }
);

export const post_exclusive_content = createAsyncThunk<
  { message: string },
  PostExclusiveContentPayload
>(
  "profile/post_exclusive_content",
  async (data: PostExclusiveContentPayload) => {
    try {
      // Send data as a FormData
      let formData = new FormData();

      // Prepare the post form data
      const postData = {
        contentname: data.contentname,
        price: data.price,
        content_type: data.content_type,
        // contentlink: data.imagelink,
        // thumblink: data.thumbnaillink,
        userid: data.userid,
        // token: data.token,
      };

      formData.append("data", JSON.stringify(postData));
      formData.append("token", data.token);
      if (data.contentlink) {
        formData.append("contentlink", data.contentlink);
      }
      if (data.thumbnaillink) {
        formData.append("thumbnaillink", data.thumbnaillink);
      }


      let response = await axios.put(`${URL}/exclusive`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.status !== 200) {
        // Post was not successfully created
        throw "Error creating your verifying your creator";
      }

      return response.data;
    } catch (err: any) {
      // console.log('erro get profile')
      throw getErrorMessage(err);
    }
  }
);

export const buy_exclusive_content = createAsyncThunk<{ message: string }, { userid: string; token: string; contentid: string }>(
  "profile/buy_exclusive_content",
  async (data) => {
    try {
      let response = await axios.post(`${URL}/exclusive`, data);
      return response.data;
    } catch (err) {
      throw getErrorMessage(err);
    }
  }
);

export const delete_exclusive_content = createAsyncThunk<{ message: string }, { userid: string; token: string; contentid: string }>(
  "profile/delete_exclusive_content",
  async (data) => {
    try {
      let response = await axios.patch(`${URL}/exclusive`, data);
      return response.data;
    } catch (err) {
      throw getErrorMessage(err);
    }
  }
);

export const get_my_history = createAsyncThunk<{ history: any[] }, { userid: string; token: string }>(
  "profile/get_my_history",
  async (data) => {
    try {
      //console.log('ontop get profile')
      let response = await axios.post(`${URL}/statistics`, data);
      // console.log('under get profile')

      // return response.data;
      return response.data.history;
    } catch (err: any) {
      // console.log('erro get profile')
      throw getErrorMessageWithNetworkFallback(err);
    }
  }
);

export const get_monthly_history = createAsyncThunk<{ Month: any[] }, { userid: string; token: string }>(
  "profile/get_monthly_history",
  async (data) => {
    try {
      let response = await axios.post(`${URL}/statistics/monthly`, data);
      return response.data;
    } catch (err) {
      throw getErrorMessageWithNetworkFallback(err);
    }
  }
);

export const deposit = createAsyncThunk<{ message: string }, { userid: string; token: string; amount: number }>("profile/deposit", async (data) => {
  try {
    let response = await axios.post(`${URL}/topup`, data);
    // console.log('under get profile')

    return response.data;
  } catch (err: any) {
    // console.log('erro get profile')
    throw getErrorMessageWithNetworkFallback(err);
  }
});

export const follow = createAsyncThunk<
  { message: string },
  { userid: string; followerid: string; token: string }
>("profile/follow", async (data) => {
  try {

    // Send only userid and followerid in body (backend doesn't expect authentication)
    const requestBody = {
      userid: data.userid,
      followerid: data.followerid
    };


    let response = await axios.post(`${URL}/follow`, requestBody, {
      headers: {
        'Content-Type': 'application/json'
      }
    });


    return response.data;
  } catch (err: any) {
    console.error("❌ [follow] Error details:", {
      message: err.message,
      status: err.response?.status,
      statusText: err.response?.statusText,
      data: err.response?.data,
      config: {
        url: err.config?.url,
        method: err.config?.method,
        data: err.config?.data,
        headers: err.config?.headers
      }
    });

    // Log the specific error data from backend
    if (err.response?.data) {
      console.error("🔍 [follow] Backend error response:", JSON.stringify(err.response.data, null, 2));
    }
    throw getErrorMessageWithNetworkFallback(err);
  }
});

export const unfollow = createAsyncThunk<
  { message: string },
  { userid: string; followerid: string; token: string }
>("profile/unfollow", async (data) => {
  try {

    // Send only userid and followerid in body (backend doesn't expect authentication)
    const requestBody = {
      userid: data.userid,
      followerid: data.followerid
    };


    let response = await axios.put(`${URL}/follow`, requestBody, {
      headers: {
        'Content-Type': 'application/json'
      }
    });


    return response.data;
  } catch (err: any) {
    console.error("❌ [unfollow] Error details:", {
      message: err.message,
      status: err.response?.status,
      statusText: err.response?.statusText,
      data: err.response?.data,
      config: {
        url: err.config?.url,
        method: err.config?.method,
        data: err.config?.data,
        headers: err.config?.headers
      }
    });

    // Log the specific error data from backend
    if (err.response?.data) {
      console.error("🔍 [unfollow] Backend error response:", JSON.stringify(err.response.data, null, 2));
    }
    throw getErrorMessageWithNetworkFallback(err);
  }
});

export const getfollow = createAsyncThunk<{ data: FollowData }, { userid: string; token: string }>("profile/getfollow", async (data) => {
  try {
    // Debug: trace outgoing request for followers/following

    // Set up headers with authorization token if available
    const headers = data.token ? {
      'Authorization': `Bearer ${data.token}`,
      'Content-Type': 'application/json'
    } : {
      'Content-Type': 'application/json'
    };

    let response = await axios.post(`${URL}/getfollowers`,
      { userid: data.userid },
      { headers }
    );


    return response.data;
  } catch (err) {
    console.error("[getfollow] error", err);
    throw getErrorMessageWithNetworkFallback(err);
  }
});

export const getAllUsers = createAsyncThunk<{ users: Array<any> }, { token: string; userid?: string }>("profile/getAllUsers", async (data) => {
  try {
    const headers = data.token ? {
      'Authorization': `Bearer ${data.token}`,
      'Content-Type': 'application/json'
    } : {
      'Content-Type': 'application/json'
    };

    const response = await axios.post(`${URL}/getallusers`, {
      token: data.token,
      userid: data.userid
    }, { headers });

    return response.data;
  } catch (err) {
    throw getErrorMessageWithNetworkFallback(err);
  }
});

export const post_exclusive_img = createAsyncThunk<
  { img: string | undefined; thumb: string | undefined },
  PostExclusiveImgPayload
>(
  "profile/post_exclusive_img",
  async (data: PostExclusiveImgPayload) => {
    try {
      let img;
      let thumb;

      // img = await saveImage(data.imagelink, "post");
      // thumb = await saveImage(data.thumbnaillink, "post");

      img = (data.imagelink as any).name;
      thumb = (data.thumbnaillink as any).name;
      return { img, thumb };
    } catch (err) {
      throw getErrorMessageWithNetworkFallback(err);
    }
  }
);

export const delete_exclusive_thumb = createAsyncThunk<
  string,
  void
>(
  "profile/delete_exclusive_thumb",
  async () => {
    try {
      return "success";
    } catch (err) {
      throw getErrorMessageWithNetworkFallback(err);
    }
  }
);



// Keep existing one for CREATOR page
export const checkApplicationStatus = createAsyncThunk<
  { status: "pending" | "rejected" | "none" | "approved" },
  { userid: string; token: string },
  { rejectValue: { message: string } }
>(
  "profile/checkApplicationStatus",
  async (data, thunkAPI) => {
    try {
      const response = await axios.get(`${URL}/checkdocumentstatus/${data.userid}?type=creator`, {
        headers: data.token
          ? { Authorization: `Bearer ${data.token}`, "Content-Type": "application/json" }
          : { "Content-Type": "application/json" },
      });
      return response.data;
    } catch (err) {
      const message = getErrorMessageWithNetworkFallback(err);
      return thunkAPI.rejectWithValue({ message });
    }
  }
);

// NEW one for FAN page
export const checkFanApplicationStatus = createAsyncThunk<
  { status: "pending" | "rejected" | "none" | "approved" },
  { userid: string; token: string },
  { rejectValue: { message: string } }
>(
  "profile/checkFanApplicationStatus",
  async (data, thunkAPI) => {
    try {
      const response = await axios.get(`${URL}/checkdocumentstatus/${data.userid}?type=fan`, {
        headers: data.token
          ? { Authorization: `Bearer ${data.token}`, "Content-Type": "application/json" }
          : { "Content-Type": "application/json" },
      });
      return response.data;
    } catch (err) {
      const message = getErrorMessageWithNetworkFallback(err);
      return thunkAPI.rejectWithValue({ message });
    }
  }
);

export const post_fan_verification = createAsyncThunk<
  { message: string },
  { userid: string; token: string; email: string; idPhotofile: File; holdingIdPhotofile: File }
>(
  "profile/post_fan_verification",
  async (data, thunkAPI) => {
    try {
      const formData = new FormData();
     formData.append("data", JSON.stringify({ userid: data.userid, email: data.email }));
      formData.append("idPhotofile", data.idPhotofile);
      formData.append("holdingIdPhotofile", data.holdingIdPhotofile);
 
      const response = await axios.put(`${URL}/postdocument/fan`, formData, { // 👈 only change this line
        headers: {
          "Content-Type": "multipart/form-data",
          ...(data.token ? { Authorization: `Bearer ${data.token}` } : {}),
        },
      });
 
      return response.data;
    } catch (err) {
      return thunkAPI.rejectWithValue({ message: getErrorMessageWithNetworkFallback(err) });
    }
  }
);

export const getNotifications = createAsyncThunk<
  { notifications: Notification[] },
  { userid: string; token: string }
>("profile/getNotifications", async (data) => {
  const headers = data.token
    ? { Authorization: `Bearer ${data.token}`, "Content-Type": "application/json" }
    : { "Content-Type": "application/json" };

  const response = await axios.get(`${URL}/notifications/${data.userid}`, { headers });
  // ✅ normalize structure
  return { notifications: response.data.notifications || [] };
});

export const markNotificationsSeen = createAsyncThunk<
  { message: string },
  { userid: string; token: string }
>("profile/markNotificationsSeen", async (data) => {
  try {
    const headers = data.token
      ? {
        Authorization: `Bearer ${data.token}`,
        "Content-Type": "application/json",
      }
      : {
        "Content-Type": "application/json",
      };
    const response = await axios.put(`${URL}/notifications/mark-seen/${data.userid}`, {}, { headers });
    return response.data;
  } catch (err) {
    console.error("[markNotificationsSeen] error", err);
    throw getErrorMessageWithNetworkFallback(err);
  }
});

export const markActivityNotificationsSeen = createAsyncThunk<
  { message: string },
  { userid: string; token: string }
>("profile/markActivityNotificationsSeen", async (data) => {
  try {
    const headers = data.token
      ? {
        Authorization: `Bearer ${data.token}`,
        "Content-Type": "application/json",
      }
      : {
        "Content-Type": "application/json",
      };
    const response = await axios.put(`${URL}/notifications/mark-activity-seen/${data.userid}`, {}, { headers });
    return response.data;
  } catch (err) {
    console.error("[markActivityNotificationsSeen] error", err);
    throw getErrorMessageWithNetworkFallback(err);
  }
});

// Fetch ALL ratings for a creator (both fan-to-creator and creator-to-creator)
export const getAllCreatorRatings = createAsyncThunk<
  { ratings: any[]; totalRatings: number; averageRating: number; ratingCounts: any },
  { creatorId: string; token?: string }
>("profile/getAllCreatorRatings", async (data) => {
  try {

    const headers = data.token
      ? {
        Authorization: `Bearer ${data.token}`,
        "Content-Type": "application/json",
      }
      : {
        "Content-Type": "application/json",
      };
    // Force localhost for development
    const apiUrl = process.env.NODE_ENV === "development" ? "http://localhost:3100" : URL;
    const url = `${apiUrl}/review/creator/${data.creatorId}/all`;

    const response = await axios.get(url, { headers });
    return response.data;
  } catch (err) {
    throw getErrorMessageWithNetworkFallback(err);
  }
});

// Fetch ratings for a creator (original - only fan-to-creator)
export const getCreatorRatings = createAsyncThunk<
  { ratings: any[]; totalRatings: number; averageRating: number; ratingCounts: any },
  { creatorId: string; token?: string }
>("profile/getCreatorRatings", async (data) => {
  try {
    const headers = data.token
      ? {
        Authorization: `Bearer ${data.token}`,
        "Content-Type": "application/json",
      }
      : {
        "Content-Type": "application/json",
      };
    // Force localhost for development
    const apiUrl = process.env.NODE_ENV === "development" ? "http://localhost:3100" : URL;
    const response = await axios.get(`${apiUrl}/review/user/${data.creatorId}/fan-to-creator`, { headers });
    return response.data;
  } catch (err) {
    console.error('❌ [getCreatorRatings] Error:', err);
    throw getErrorMessageWithNetworkFallback(err);
  }
});

// Fetch ALL ratings for a user (for user profile page)
export const getAllUserRatings = createAsyncThunk<
  { ratings: any[]; totalRatings: number; averageRating: number; ratingCounts: any },
  { userId: string; token?: string }
>("profile/getAllUserRatings", async (data) => {
  try {
    const headers = data.token
      ? {
        Authorization: `Bearer ${data.token}`,
        "Content-Type": "application/json",
      }
      : {
        "Content-Type": "application/json",
      };
    // Force localhost for development
    const apiUrl = process.env.NODE_ENV === "development" ? "http://localhost:3100" : URL;
    const response = await axios.get(`${apiUrl}/review/user/${data.userId}/all`, { headers });
    return response.data;
  } catch (err) {

    throw getErrorMessageWithNetworkFallback(err);
  }
});

// Fetch ratings for a fan
export const getFanRatings = createAsyncThunk<
  { ratings: any[]; totalRatings: number; averageRating: number; ratingCounts: any },
  { fanId: string; token?: string }
>("profile/getFanRatings", async (data) => {
  try {
    const headers = data.token
      ? {
        Authorization: `Bearer ${data.token}`,
        "Content-Type": "application/json",
      }
      : {
        "Content-Type": "application/json",
      };
    // Force localhost for development
    const apiUrl = process.env.NODE_ENV === "development" ? "http://localhost:3100" : URL;
    const response = await axios.get(`${apiUrl}/review/user/${data.fanId}/creator-to-fan`, { headers });
    return response.data;
  } catch (err) {
    console.error('❌ [getFanRatings] Error:', err);
    throw getErrorMessageWithNetworkFallback(err);
  }
});

export const deleteNotification = createAsyncThunk<
  { message: string },
  { id: string; token: string }
>("profile/deleteNotification", async (data) => {
  try {
    const headers = data.token
      ? {
        Authorization: `Bearer ${data.token}`,
        "Content-Type": "application/json",
      }
      : {
        "Content-Type": "application/json",
      };
    const response = await axios.delete(`${URL}/notifications/${data.id}`, { headers });
    return response.data;
  } catch (err) {
    console.error("[deleteNotification] error", err);
    throw getErrorMessageWithNetworkFallback(err);
  }
});

const profile = createSlice({
  name: "profile",
  initialState,
  reducers: {
    ProfilechangeStatus(state, action: PayloadAction<ProfileState["status"]>) {
      state.status = action.payload;
      state.history_stats = action.payload;
      state.monthly_history_stats = action.payload;
      state.deposit_stats = action.payload;
      state.follow_stats = action.payload;
      state.unfollow_stats = action.payload;
      state.getfollow_stats = action.payload;
      state.posteximgStats = action.payload;
      state.postexstats = action.payload;
      state.buyexstats = action.payload;
      state.deleteexstats = action.payload;
      state.collectionstats = action.payload;
      state.deletecolstats = action.payload;
      state.thumbdelstats = action.payload;
      state.deleteaccstats = action.payload;
      state.blockuserstats = action.payload;
      state.removeblockstats = action.payload;
      state.updatesettingstats = action.payload;
      state.searchstats = action.payload;
      state.checkApplicationStatus = action.payload;
      state.notifications_stats = action.payload;
      state.mark_notifications_stats = action.payload;
      state.delete_notification_stats = action.payload;
    },
    setlastnote(state, action) {
      state.lastnote = action.payload;
    },
    setmessagelastnote(state, action) {
      state.lastmessagenote = action.payload;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getprofile.pending, (state, action) => {
        state.status = "loading";
      })
      .addCase(getprofile.fulfilled, (state, action) => {
        state.status = "succeeded";

        const p = action.payload?.profile ?? {};
state.fan_verified = (p as any).fan_verified ?? false;
        (state as any).Creator_Application_status = (p as any).Creator_Application_status ?? "none";
        (state as any).fan_application_status = (p as any).fan_application_status ?? "none";
        state.userId = p.userId ?? p._id ?? "";
        state.firstname = p.firstname ?? "";
        state.lastname = p.lastname ?? "";
        state.username = p.username ?? "";
        state.active = p.active ?? false;
        // Use state if present, otherwise fall back to country for display
        state.State = (p as any).state ?? p.country ?? "";
        state.country = p.country ?? "";
        state.balance = p.balance ?? "";
        // Add pending balance field
        (state as any).pending = p.pending ?? "0";
        // Add earnings field
        (state as any).earnings = p.earnings ?? "0";
        // Backend may return either boolean creator or creator_portfolio
        state.creator = (p as any).creator ?? (p as any).creator_portfolio ?? false as any;
        // Backend may use creator_portfolio_id
        state.creator_portfolio_id = (p as any).creator_portfolio_id ?? (p as any).creator_portfolio_id ?? "";
        state.creatorname = (p as any).creatorname ?? "";
        state.creatorphotolink = (p as any).creatorphotolink ?? "";
        state.photolink = (p as any).photolink ?? (p as any).photoLink ?? "";
        state.bio = (p as any).bio ?? "";
        state.admin = p.admin ?? false;
        // Add hosttype field from creator data
        (state as any).hosttype = (p as any).hosttype ?? "Fan meet";
        // Support both exclusive and creator_verified flags
        state.creator_verified = (p as any).exclusive ?? (p as any).creator_verified ?? false;
        state.emailnote = (p as any).emailnot ?? (p as any).emailnot === true; // boolean
        state.pushnote = (p as any).pushnot ?? (p as any).pushnot === true; // boolean
        state.email = p.email ?? "";
        // Optionally keep createdAt for joined date display
        (state as any).createdAt = (p as any).createdAt ?? "";
      })
      .addCase(getprofile.rejected, (state, action) => {
        state.status = "failed";
        // Prefer structured error from rejectWithValue
        state.error = (action.payload as any)?.message ?? action.error?.message ?? "";
      })
      .addCase(get_my_history.pending, (state, action) => {
        state.history_stats = "loading";
      })
      .addCase(get_my_history.fulfilled, (state, action) => {
        state.history_stats = "succeeded";

        state.historys = action.payload;
      })
      .addCase(get_my_history.rejected, (state, action) => {
        state.history_stats = "failed";
        state.history_message = action.error?.message ?? "Check internet connection";
      })
      .addCase(get_monthly_history.pending, (state, action) => {
        state.monthly_history_stats = "loading";
      })
      .addCase(get_monthly_history.fulfilled, (state, action) => {
        state.monthly_history_stats = "succeeded";

        state.monthly = action.payload.Month;
      })
      .addCase(get_monthly_history.rejected, (state, action) => {
        state.monthly_history_stats = "failed";
        state.monthly_history_messege = action.error?.message ?? "Check internet connection";
      })
      .addCase(deposit.pending, (state, action) => {
        state.deposit_stats = "loading";
      })
      .addCase(deposit.fulfilled, (state, action) => {
        state.deposit_stats = "succeeded";

        state.deposit_message = action.payload.message;
      })
      .addCase(deposit.rejected, (state, action) => {
        state.deposit_stats = "failed";
        state.deposit_message = action.error?.message ?? "Check internet connection";
      })
      .addCase(follow.pending, (state, action) => {
        state.follow_stats = "loading";
      })
      .addCase(follow.fulfilled, (state, action) => {
        state.follow_stats = "succeeded";
      })
      .addCase(follow.rejected, (state, action) => {
        state.follow_stats = "failed";
        state.deposit_message = action.error?.message ?? "Check internet connection";
      })
      .addCase(unfollow.pending, (state, action) => {
        state.unfollow_stats = "loading";
      })
      .addCase(unfollow.fulfilled, (state, action) => {
        state.unfollow_stats = "succeeded";
      })
      .addCase(unfollow.rejected, (state, action) => {
        state.unfollow_stats = "failed";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })

      .addCase(getfollow.pending, (state, action) => {
        state.getfollow_stats = "loading";
      })
      .addCase(getfollow.fulfilled, (state, action) => {
        state.getfollow_stats = "succeeded";
        state.getfollow_data = action.payload.data;
      })
      .addCase(getfollow.rejected, (state, action) => {
        state.getfollow_stats = "failed";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(getAllUsers.pending, (state, action) => {
        state.getAllUsers_stats = "loading";
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.getAllUsers_stats = "succeeded";
        state.getAllUsers_data = action.payload.users;
      })
      .addCase(getAllUsers.rejected, (state, action) => {
        state.getAllUsers_stats = "failed";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(post_exclusive_img.pending, (state, action) => {
        state.posteximgStats = "loading";
      })
      .addCase(post_exclusive_img.fulfilled, (state, action) => {
        state.posteximgStats = "succeeded";
        state.postexIMG = action.payload.img ?? "";
        state.thumbimg = action.payload.thumb ?? "";
      })
      .addCase(post_exclusive_img.rejected, (state, action) => {
        state.posteximgStats = "failed";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(post_exclusive_content.pending, (state, action) => {
        state.postexstats = "loading";
      })
      .addCase(post_exclusive_content.fulfilled, (state, action) => {
        state.postexstats = "succeeded";
      })
      .addCase(post_exclusive_content.rejected, (state, action) => {
        state.postexstats = "failed";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(buy_exclusive_content.pending, (state, action) => {
        state.buyexstats = "loading";
      })
      .addCase(buy_exclusive_content.fulfilled, (state, action) => {
        state.buyexstats = "succeeded";
      })
      .addCase(buy_exclusive_content.rejected, (state, action) => {
        state.buyexstats = "failed";
        state.testmsg = action.error?.message ?? "Check internet connection";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(delete_exclusive_content.pending, (state, action) => {
        state.deleteexstats = "loading";
      })
      .addCase(delete_exclusive_content.fulfilled, (state, action) => {
        state.deleteexstats = "succeeded";
      })
      .addCase(delete_exclusive_content.rejected, (state, action) => {
        state.deleteexstats = "failed";
        state.testmsg = action.error?.message ?? "Check internet connection";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(getcollection.pending, (state, action) => {
        state.collectionstats = "loading";
      })
      .addCase(getcollection.fulfilled, (state, action) => {
        state.listofcontent = action.payload.data.allcontent;
        state.listofcrush = action.payload.data.allcrush;
        state.collectionstats = "succeeded";
      })
      .addCase(getcollection.rejected, (state, action) => {
        state.collectionstats = "failed";
        state.testmsg = action.error?.message ?? "Check internet connection";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(deletecollection.pending, (state, action) => {
        state.deletecolstats = "loading";
      })
      .addCase(deletecollection.fulfilled, (state, action) => {
        state.deletecolstats = "succeeded";
      })
      .addCase(deletecollection.rejected, (state, action) => {
        state.deletecolstats = "failed";
        state.testmsg = action.error?.message ?? "Check internet connection";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(delete_exclusive_thumb.pending, (state, action) => {
        state.thumbdelstats = "loading";
      })
      .addCase(delete_exclusive_thumb.fulfilled, (state, action) => {
        state.thumbdelstats = "succeeded";
      })
      .addCase(delete_exclusive_thumb.rejected, (state, action) => {
        state.thumbdelstats = "failed";
        state.testmsg = action.error?.message ?? "Check internet connection";
        state.fllowmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(deleteprofile.pending, (state, action) => {
        state.deleteaccstats = "loading";
      })
      .addCase(deleteprofile.fulfilled, (state, action) => {
        state.deleteaccstats = "succeeded";
      })
     .addCase(deleteprofile.rejected, (state, action) => {
  state.deleteaccstats = "failed";
  state.testmsg = action.payload?.message ?? action.error?.message ?? "Check internet connection";
})
      .addCase(getblockedUsers.pending, (state, action) => {
        state.blockuserstats = "loading";
      })
      .addCase(getblockedUsers.fulfilled, (state, action) => {
        state.blockuserstats = "succeeded";
        state.listofblockuser = action.payload.users;
      })
      .addCase(getblockedUsers.rejected, (state, action) => {
        state.blockuserstats = "failed";
        state.testmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(deleteblockedUsers.pending, (state, action) => {
        state.removeblockstats = "loading";
      })
      .addCase(deleteblockedUsers.fulfilled, (state, action) => {
        state.removeblockstats = "succeeded";
      })
      .addCase(deleteblockedUsers.rejected, (state, action) => {
        state.removeblockstats = "failed";
        state.testmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(updatesetting.pending, (state, action) => {
        state.updatesettingstats = "loading";
      })
      .addCase(updatesetting.fulfilled, (state, action) => {
        state.updatesettingstats = "succeeded";
      })
      .addCase(updatesetting.rejected, (state, action) => {
        state.updatesettingstats = "failed";
        state.testmsg = action.error?.message ?? "Check internet connection";
      })
      .addCase(getNotifications.pending, (state) => {
        state.notifications_stats = "loading";
      })
      .addCase(getNotifications.fulfilled, (state, action) => {
        state.notifications_stats = "succeeded";
        // ✅ Store the notifications list
        state.notifications = action.payload.notifications ?? [];
        state.notifications_message = "";
      })
      .addCase(getNotifications.rejected, (state, action) => {
        state.notifications_stats = "failed";
        state.notifications_message =
          action.error?.message ?? "Failed to load notifications";
      })
      .addCase(markNotificationsSeen.pending, (state) => {
        state.mark_notifications_stats = "loading";
      })
      .addCase(markNotificationsSeen.fulfilled, (state) => {
        state.mark_notifications_stats = "succeeded";
        // ✅ Optionally mark all local notifications as seen
        state.notifications = state.notifications.map((n) => ({
          ...n,
          seen: true,
        }));
      })
      .addCase(markNotificationsSeen.rejected, (state, action) => {
        state.mark_notifications_stats = "failed";
        state.notifications_message =
          action.error?.message ?? "Failed to mark notifications as seen";
      })
      .addCase(markActivityNotificationsSeen.pending, (state) => {
        state.mark_notifications_stats = "loading";
      })
      .addCase(markActivityNotificationsSeen.fulfilled, (state) => {
        state.mark_notifications_stats = "succeeded";
        // ✅ Mark only activity notifications as seen locally
        state.notifications = state.notifications.map((n) => {
          const message = n.message.toLowerCase();
          const isActivityNotification = message.includes('request') ||
            message.includes('request') ||
            message.includes('fan meet') ||
            message.includes('accepted') ||
            message.includes('declined') ||
            message.includes('cancelled') ||
            message.includes('expired') ||
            message.includes('completed');

          if (isActivityNotification) {
            return { ...n, seen: true };
          }
          return n;
        });
      })
      .addCase(markActivityNotificationsSeen.rejected, (state, action) => {
        state.mark_notifications_stats = "failed";
        state.notifications_message =
          action.error?.message ?? "Failed to mark activity notifications as seen";
      })
      .addCase(getAllCreatorRatings.pending, (state) => {
        state.ratings_stats = "loading";
      })
     .addCase(getAllCreatorRatings.fulfilled, (state, action) => {
        state.ratings_stats = "succeeded";
        state.ratings_locked = !!(action.payload as any).locked;
        state.ratings = action.payload.ratings || [];
        state.totalRatings = action.payload.totalRatings || 0;
        state.averageRating = action.payload.averageRating || 0;
        state.ratingCounts = action.payload.ratingCounts || {};
      })
      .addCase(getAllCreatorRatings.rejected, (state, action) => {
        state.ratings_stats = "failed";
        state.ratings_message =
          action.error?.message ?? "Failed to fetch ratings";
      })
      .addCase(getCreatorRatings.pending, (state) => {
        state.ratings_stats = "loading";
      })
      .addCase(getCreatorRatings.fulfilled, (state, action) => {
        state.ratings_stats = "succeeded";
        state.ratings = action.payload.ratings || [];
        state.totalRatings = action.payload.totalRatings || 0;
        state.averageRating = action.payload.averageRating || 0;
        state.ratingCounts = action.payload.ratingCounts || {};
      })
      .addCase(getCreatorRatings.rejected, (state, action) => {
        state.ratings_stats = "failed";
        state.ratings_message =
          action.error?.message ?? "Failed to fetch ratings";
      })
      .addCase(getAllUserRatings.pending, (state) => {
        state.ratings_stats = "loading";
      })
     .addCase(getAllUserRatings.fulfilled, (state, action) => {
        state.ratings_stats = "succeeded";
        state.ratings_locked = !!(action.payload as any).locked;
        state.ratings = action.payload.ratings || [];
        state.totalRatings = action.payload.totalRatings || 0;
        state.averageRating = action.payload.averageRating || 0;
        state.ratingCounts = action.payload.ratingCounts || {};
      })
      .addCase(getAllUserRatings.rejected, (state, action) => {
        state.ratings_stats = "failed";
        state.ratings_message =
          action.error?.message ?? "Failed to fetch ratings";
      })
      .addCase(getFanRatings.pending, (state) => {
        state.fanRatings_stats = "loading";
      })
     .addCase(getFanRatings.fulfilled, (state, action) => {
        state.fanRatings_stats = "succeeded";
        state.ratings_locked = !!(action.payload as any).locked;
        state.fanRatings = action.payload.ratings || [];
        state.totalFanRatings = action.payload.totalRatings || 0;
        state.averageFanRating = action.payload.averageRating || 0;
        state.fanRatingCounts = action.payload.ratingCounts || {};
      })
      .addCase(getFanRatings.rejected, (state, action) => {
        state.fanRatings_stats = "failed";
        state.fanRatings_message =
          action.error?.message ?? "Failed to fetch fan ratings";
      })

      .addCase(deleteNotification.pending, (state) => {
        state.delete_notification_stats = "loading";
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.delete_notification_stats = "succeeded";
        const deletedId = (action.meta.arg as any)?.id;
        // ✅ Remove the deleted notification from local store
        state.notifications = state.notifications.filter(
          (n) => n._id !== deletedId
        );
      })
      .addCase(deleteNotification.rejected, (state, action) => {
        state.delete_notification_stats = "failed";
        state.notifications_message =
          action.error?.message ?? "Failed to delete notification";
      })
      .addCase(checkApplicationStatus.pending, (state) => {
        state.status = "loading";
      })
      .addCase(checkApplicationStatus.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.checkApplicationStatus = action.payload.status;
      })
      .addCase(checkApplicationStatus.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as any)?.message ?? "Failed to check application status";
      })
// ── Fan Verification ──
.addCase(post_fan_verification.pending, (state) => {
  state.fan_verification_stats = "loading";
})
.addCase(post_fan_verification.fulfilled, (state, action) => {
  state.fan_verification_stats = "succeeded";
  state.fan_verification_message = action.payload.message;
})
.addCase(post_fan_verification.rejected, (state, action) => {
  state.fan_verification_stats = "failed";
  state.fan_verification_message =
    (action.payload as any)?.message ?? "Failed to submit verification";
})
      .addCase(getsearch.pending, (state, action) => {
        state.searchstats = "loading";
      })
      .addCase(getsearch.fulfilled, (state, action) => {
        state.searchstats = "succeeded";
        state.search_users = action.payload.users;
      })
      .addCase(checkFanApplicationStatus.pending, (state) => {
  state.status = "loading";
})
.addCase(checkFanApplicationStatus.fulfilled, (state, action) => {
  state.status = "succeeded";
  state.checkApplicationStatus = action.payload.status;
})
.addCase(checkFanApplicationStatus.rejected, (state, action) => {
  state.status = "failed";
  state.error = (action.payload as any)?.message ?? "Failed to check fan application status";
})
      .addCase(getsearch.rejected, (state, action) => {
        state.searchstats = "failed";
        state.testmsg = action.error?.message ?? "Check internet connection";
      });
      
  },
});

export default profile.reducer;
export const { ProfilechangeStatus, setlastnote, setmessagelastnote } =
  profile.actions;