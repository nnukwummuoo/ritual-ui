/* eslint-disable @typescript-eslint/no-explicit-any */
import { postcomment, getpostcomment } from "@/store/comment";
import { generateInitials } from "@/utils/generateInitials";

// Same logic that used to live inside each post's "Send" button.
export function submitPostComment(a: {
  pid: any;
  localPid: any;
  ui: any;
  setUi: (fn: (prev: any) => any) => void;
  dispatch: any;
  token?: string;
  loggedInUserId?: string;
  selfId?: string;
  firstname?: string;
  lastname?: string;
  username?: string;
  photolink?: string;
}) {
  const { pid, localPid, ui, setUi, dispatch, token, loggedInUserId, selfId, firstname, lastname, username, photolink } = a;
  const text = (ui[pid]?.input || "").trim();
  if (!text) return;

  const displayName = username || [firstname, lastname].filter(Boolean).join(" ") || "you";

  setUi((prev: any) => ({
    ...prev,
    [pid]: {
      ...(prev[pid] || {}),
      input: "",
      sending: true,
      comments: [
        ...((prev[pid]?.comments as any[]) || []),
        {
          content: text,
          comment: text,
          username: displayName,
          commentusername: displayName,
          commentuserphoto: photolink || "",
          userid: String(loggedInUserId || selfId || ""),
          createdAt: new Date().toISOString(),
          commenttime: Date.now(),
          temp: true,
          initials: generateInitials(firstname, lastname, username),
          firstname: firstname || "",
          lastname: lastname || "",
        },
      ],
      commentCount: ((prev[pid]?.comments as any[]) || []).length + 1,
    },
  }));

  const stopSending = () =>
    setUi((prev: any) => ({ ...prev, [pid]: { ...(prev[pid] || {}), sending: false } }));

  const uid = String(loggedInUserId || selfId || "");
  if (uid && localPid && token) {
    (dispatch(postcomment({ userid: uid, postid: localPid, content: text, token } as any)) as any)
      .unwrap()
      .then(() => {
        dispatch(getpostcomment({ postid: localPid } as any))
          .unwrap()
          .then((commentRes: any) => {
            const serverComments = (commentRes && (commentRes.comment || commentRes.comments)) || [];
            setUi((prev: any) => {
              const currentState = prev[pid] || {};
              return {
                ...prev,
                [pid]: {
                  ...currentState,
                  sending: false,
                  comments: serverComments,
                  commentCount: serverComments.length,
                  liked: currentState.liked,
                  likeCount: currentState.likeCount,
                  isFollowing: currentState.isFollowing,
                },
              };
            });
          })
          .catch(stopSending);
      })
      .catch(stopSending);
  } else {
    stopSending();
  }
}