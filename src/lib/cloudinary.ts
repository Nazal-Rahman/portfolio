import { addDoc, collection, deleteDoc, doc } from 'firebase/firestore';
import { auth, db } from './firebase';

export type CloudinaryResourceType = 'image' | 'video' | 'raw';

export type UploadedMedia = {
  mediaId?: string;
  url: string;
  publicId: string;
  resourceType: CloudinaryResourceType;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
};

export const cloudinaryCloudName = process.env.PUBLIC_CLOUDINARY_CLOUD_NAME || '';

async function getAdminToken(): Promise<string> {
  const user = auth?.currentUser;
  if (!user) throw new Error('You must be signed in as admin to manage media.');
  return user.getIdToken();
}

export function inferResourceType(file: File): CloudinaryResourceType {
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('image/')) return 'image';
  return 'raw';
}

/**
 * Signed upload to Cloudinary via `/api/cloudinary/sign` (keeps API secret server-side),
 * then records the asset in Firestore `media` collection for easy management.
 */
export async function uploadToCloudinary(
  file: File,
  options: { folder?: string; resourceType?: CloudinaryResourceType; label?: string } = {},
): Promise<UploadedMedia> {
  const token = await getAdminToken();
  const folder = options.folder || 'portfolio';
  const resourceType = options.resourceType || inferResourceType(file);

  const signRes = await fetch('/api/cloudinary/sign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ folder }),
  });

  const signData = await signRes.json();
  if (!signRes.ok) {
    throw new Error(signData?.error || 'Could not obtain upload signature.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', String(signData.apiKey));
  formData.append('timestamp', String(signData.timestamp));
  formData.append('signature', String(signData.signature));
  formData.append('folder', String(signData.folder));

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${signData.cloudName}/${resourceType}/upload`,
    {
      method: 'POST',
      body: formData,
    },
  );

  const uploadData = await uploadRes.json();
  if (!uploadRes.ok) {
    throw new Error(uploadData?.error?.message || 'Cloudinary upload failed.');
  }

  let mediaId: string | undefined;
  if (db) {
    try {
      const ref = await addDoc(collection(db, 'media'), {
        url: uploadData.secure_url,
        publicId: uploadData.public_id,
        resourceType,
        folder,
        label: options.label || file.name,
        format: uploadData.format || '',
        bytes: uploadData.bytes || 0,
        width: uploadData.width || 0,
        height: uploadData.height || 0,
        createdAt: new Date().toISOString(),
      });
      mediaId = ref.id;
    } catch {
      // Non-fatal if media inventory logging fails
    }
  }

  return {
    mediaId,
    url: uploadData.secure_url,
    publicId: uploadData.public_id,
    resourceType,
    format: uploadData.format,
    bytes: uploadData.bytes,
    width: uploadData.width,
    height: uploadData.height,
  };
}

/**
 * Deletes an asset from Cloudinary via `/api/cloudinary/delete` and removes
 * its Firestore `media` inventory document if provided.
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: CloudinaryResourceType = 'image',
  mediaDocId?: string,
): Promise<void> {
  if (publicId) {
    const token = await getAdminToken();
    const res = await fetch('/api/cloudinary/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ publicId, resourceType }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || 'Failed to delete asset from Cloudinary.');
    }
  }

  if (db && mediaDocId) {
    await deleteDoc(doc(db, 'media', mediaDocId));
  }
}

/**
 * Adds Cloudinary automatic format & quality delivery params (`f_auto,q_auto`)
 * to Cloudinary image/video URLs without altering non-Cloudinary URLs.
 */
export function optimizeMediaUrl(url: string | undefined): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com/')) return url;
  if (url.includes('/upload/f_auto') || url.includes('/raw/upload/')) return url;
  return url.replace('/upload/', '/upload/f_auto,q_auto/');
}
