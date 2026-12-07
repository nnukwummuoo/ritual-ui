/**
 * Storj Storage Helper for Frontend
 * Replaces Appwrite functionality with backend API calls that use Storj
 */

import { URL as API_BASE } from "@/api/config";

// Secondary base (production) used as a fallback when the local proxy is down
const PROD_BASE = process.env.NEXT_PUBLIC_API || "";

export type UploadResponse = {
  public_id: string;
  file_link: string;
  proxy_view?: string;
  proxy_download?: string;
  [key: string]: any;
};

/**
 * Upload a single file to Storj via backend API
 */
export async function uploadToStorj(file: File, folder: string = 'post'): Promise<string> {
  try {
    const formData = new FormData();
    
    // Determine the field name based on file type
    if (file.type.startsWith('image/')) {
      formData.append('image', file);
    } else if (file.type.startsWith('video/')) {
      formData.append('video', file);
    } else {
      formData.append('file', file);
    }

    console.log("🔍 [Storj] Uploading file:", { name: file.name, size: file.size, type: file.type, folder });

    const tryOnce = async (base: string) =>
      fetch(`${base}/api/image/save`, { 
        method: "POST", 
        body: formData, 
        credentials: "include" 
      });

    let res: Response | undefined;
    try {
      res = await tryOnce(API_BASE);
    } catch (error) {
      console.warn("🔍 [Storj] Primary API failed, trying fallback:", error);
    }
    
    if (!res || !res.ok) {
      try {
        res = await tryOnce(PROD_BASE);
      } catch (error) {
        console.error("🔍 [Storj] Fallback API also failed:", error);
      }
    }
    
    if (!res) {
      throw new Error("Upload failed: network error - both primary and fallback APIs failed");
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Upload failed (${res.status}): ${text}`);
    }

    const result: UploadResponse = await res.json();
    console.log("✅ [Storj] Upload successful:", result);
    
    // Return the file_link (direct Storj URL) or proxy_view if available
    return result.file_link || result.proxy_view || "";
    
  } catch (error: any) {
    console.error("❌ [Storj] Upload failed:", error);
    throw new Error(`Upload failed: ${error.message || 'Unknown error'}`);
  }
}

/**
 * a proper multi-file upload helper that preserves publicId and type per file (reusing the same proven single-file endpoint in a loop):
 */

export async function uploadPostMediaFiles(
  files: File[],
  onEachUploaded?: (index: number, total: number) => void,
  onProgress?: (percent: number) => void
): Promise<{ url: string; publicId: string; type: "image" | "video" }[]> {
  const results: { url: string; publicId: string; type: "image" | "video" }[] = [];
  const totalBytes = files.reduce((sum, f) => sum + f.size, 0) || 1;
  let doneBytes = 0;

  const postWithProgress = (base: string, formData: FormData, fileSize: number) =>
    new Promise<{ ok: boolean; body: any }>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${base}/api/image/save`);
      xhr.withCredentials = true;
      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable || !e.total) return;
        const current = (e.loaded / e.total) * fileSize;
        onProgress?.(Math.min(100, Math.round(((doneBytes + current) / totalBytes) * 100)));
      };
      xhr.onload = () => {
        let body: any = null;
        try { body = JSON.parse(xhr.responseText); } catch {}
        resolve({ ok: xhr.status >= 200 && xhr.status < 300, body });
      };
      xhr.onerror = () => reject(new Error("Network error"));
      xhr.send(formData);
    });

  const uploadOnce = async (file: File): Promise<{ url: string; publicId: string; type: "image" | "video" }> => {
    const fieldName = file.type.startsWith("video/") ? "video" : "image";
    const formData = new FormData();
    formData.append(fieldName, file);

    let res: { ok: boolean; body: any } | undefined;
    try {
      res = await postWithProgress(API_BASE, formData, file.size);
    } catch {}
    if (!res || !res.ok) {
      try {
        res = await postWithProgress(PROD_BASE, formData, file.size);
      } catch {}
    }
    if (!res || !res.ok) {
      throw new Error(`Upload failed for ${file.name}`);
    }

    const result: UploadResponse = res.body || ({} as UploadResponse);
    return {
      url: result.file_link || result.proxy_view || "",
      publicId: (result as any).public_id || "",
      type: fieldName as "image" | "video",
    };
  };

  const MAX_ATTEMPTS = 3;
  const RETRY_DELAY_MS = 1500;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    let lastError: any = null;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const uploaded = await uploadOnce(file);
        results.push(uploaded);
        lastError = null;
        break;
      } catch (err) {
        lastError = err;
        console.warn(`⚠️ [Storj] Upload attempt ${attempt}/${MAX_ATTEMPTS} failed for ${file.name}`, err);
        if (attempt < MAX_ATTEMPTS) {
          await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt));
        }
      }
    }

    if (lastError) {
      throw new Error(`Upload failed for file ${i + 1} of ${files.length} (${file.name}) after ${MAX_ATTEMPTS} attempts`);
    }

    doneBytes += file.size;
    onProgress?.(Math.min(100, Math.round((doneBytes / totalBytes) * 100)));
    onEachUploaded?.(i + 1, files.length);
  }

  return results;
}

/**
 * Upload multiple files to Storj via backend API
 */
export async function uploadMultipleFilesToStorj(files: File[], folder: string = 'post'): Promise<string[]> {
  try {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('file', file);
    });

    console.log("🔍 [Storj] Uploading multiple files:", files.length, "files");

    const tryOnce = async (base: string) =>
      fetch(`${base}/upload-message-files`, { 
        method: "POST", 
        body: formData, 
        credentials: "include" 
      });

    let res: Response | undefined;
    try {
      res = await tryOnce(API_BASE);
    } catch (error) {
      console.warn("🔍 [Storj] Primary API failed, trying fallback:", error);
    }
    
    if (!res || !res.ok) {
      try {
        res = await tryOnce(PROD_BASE);
      } catch (error) {
        console.error("🔍 [Storj] Fallback API also failed:", error);
      }
    }
    
    if (!res) {
      throw new Error("Upload failed: network error - both primary and fallback APIs failed");
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Upload failed (${res.status}): ${text}`);
    }

    const result = await res.json();
    console.log("✅ [Storj] Multiple files upload successful:", result);
    
    return result.fileUrls || [];
    
  } catch (error: any) {
    console.error("❌ [Storj] Multiple files upload failed:", error);
    throw new Error(`Upload failed: ${error.message || 'Unknown error'}`);
  }
}

/**
 * Delete a file from Storj via backend API
 */
export async function deleteFromStorj(publicId: string): Promise<{ success?: boolean; [k: string]: any }> {
  try {
    const tryOnce = async (base: string) =>
      fetch(`${base}/api/image/delete`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId }),
        credentials: "include",
      });

    let res: Response | undefined;
    try {
      res = await tryOnce(API_BASE);
    } catch (error) {
      console.warn("🔍 [Storj] Primary API failed, trying fallback:", error);
    }
    
    if (!res || !res.ok) {
      try {
        res = await tryOnce(PROD_BASE);
      } catch (error) {
        console.error("🔍 [Storj] Fallback API also failed:", error);
      }
    }
    
    if (!res) {
      throw new Error("Delete failed: network error - both primary and fallback APIs failed");
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Delete failed (${res.status}): ${text}`);
    }
    
    return (await res.json().catch(() => ({}))) as any;
    
  } catch (error: any) {
    console.error("❌ [Storj] Delete failed:", error);
    throw new Error(`Delete failed: ${error.message || 'Unknown error'}`);
  }
}

/**
 * Get file view URL from Storj via backend API
 */
export async function getStorjViewUrl(publicId: string): Promise<string> {
  try {
    console.log("🔍 [Storj] Getting view URL for:", publicId);

    const tryOnce = async (base: string) =>
      fetch(`${base}/api/image/view?publicId=${encodeURIComponent(publicId)}`, {
        method: "GET",
        credentials: "include",
      });

    let res: Response | undefined;
    try {
      res = await tryOnce(API_BASE);
      console.log("🔍 [Storj] Response from API_BASE:", res.status);
    } catch (err) {
      console.error("🔍 [Storj] Error fetching from API_BASE:", err);
    }

    if (!res || !res.ok) {
      try {
        res = await tryOnce(PROD_BASE);
        console.log("🔍 [Storj] Response from PROD_BASE:", res?.status);
      } catch (err) {
        console.error("🔍 [Storj] Error fetching from PROD_BASE:", err);
      }
    }

    if (!res) {
      throw new Error("Get URL failed: network error - both primary and fallback APIs failed");
    }

    const contentType = res.headers.get('content-type') || '';
    console.log("🔍 [Storj] Content-Type:", contentType);

    const buf = await res.arrayBuffer().catch(() => new ArrayBuffer(0));
    const decoder = new TextDecoder();
    const asText = () => {
      try { return decoder.decode(new Uint8Array(buf)); } catch { return ''; }
    };

    if (!res.ok) {
      const bodyText = asText();
      console.error("🔍 [Storj] Fetch failed:", res.status, bodyText);
      throw new Error(`Get URL failed (${res.status}): ${bodyText}`);
    }

    if (contentType.includes('application/json') || contentType.startsWith('text/')) {
      const bodyText = asText();
      try {
        const data = JSON.parse(bodyText);
        console.log("🔍 [Storj] JSON response:", data);
        if (typeof data === 'string') return data;
        if (data && typeof (data as any).url === 'string') return (data as any).url as string;
        return bodyText;
      } catch (err) {
        console.warn("🔍 [Storj] Failed to parse JSON, returning text:", bodyText, err);
        return bodyText;
      }
    }

    try {
      const blob = new Blob([buf], { type: contentType || 'application/octet-stream' });
      const objectUrl = URL.createObjectURL(blob);
      console.log("✅ [Storj] Blob URL created:", objectUrl);
      return objectUrl;
    } catch (err) {
      console.error("❌ [Storj] Failed to create Blob URL:", err);
      return '';
    }
  } catch (error: any) {
    console.error("❌ [Storj] Get view URL failed:", error);
    throw new Error(`Get URL failed: ${error.message || 'Unknown error'}`);
  }
}

/**
 * Save image/file to Storj (compatible with existing saveImage function)
 */
export async function saveToStorj(fileOrUrl: any, folder?: string): Promise<string> {
  try {
    if (typeof fileOrUrl === "string" && /^https?:\/\//i.test(fileOrUrl)) {
      console.log("🔍 [Storj] Provided string URL, returning as-is:", fileOrUrl);
      return fileOrUrl;
    }
    
    console.log("🔍 [Storj] Uploading file:", fileOrUrl);
    const url = await uploadToStorj(fileOrUrl as File, folder);
    console.log("✅ [Storj] Uploaded successfully:", url);
    return url;
  } catch (error: any) {
    console.error("❌ [Storj] Save failed:", error);
    return "";
  }
}

// Export for backward compatibility
export const uploadImage = uploadToStorj;
export const deleteImage = deleteFromStorj;
export const getViewUrl = getStorjViewUrl;
export const saveImage = saveToStorj;
