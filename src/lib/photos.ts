// what: saves a shrunk copy of a photo on the phone, and removes it once nothing uses it.
import { Directory, File, Paths } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

import { diary$ } from "@/stores/diary-store";
import { recipes$ } from "@/stores/recipes-store";
import { newId } from "@/utils/new-id";

const MAX_SIDE = 1080;
const JPEG_QUALITY = 0.8;

export const isRemote = (uri: string): boolean => /^https?:\/\//i.test(uri);

export const photoFileName = (): string => `${newId()}.jpg`;

const photosDir = () => new Directory(Paths.document, "photos");

// why: the photos folder may not exist until the first save.
export const photosSize = (): number => {
  try {
    const dir = photosDir();
    if (!dir.exists) return 0;
    return dir.list().reduce((total, item) => total + (item instanceof File ? item.size : 0), 0);
  } catch {
    // why: a folder that cannot be read must not crash Settings; the figure is only informational.
    return 0;
  }
};

const isInPhotos = (uri: string): boolean =>
  uri.startsWith(`${photosDir().uri.replace(/\/$/, "")}/`) && !uri.split("/").includes("..");

export const savePhoto = async (remoteOrLocalUri: string): Promise<string> => {
  // why: a download gets its own temp name so two saves never share a file, and it is always removed afterwards.
  const download = isRemote(remoteOrLocalUri) ? new File(Paths.cache, `${newId()}.tmp`) : null;
  const released: { release: () => void }[] = [];
  let target: File | null = null;
  let moved = false;
  try {
    if (download !== null) await File.downloadFileAsync(remoteOrLocalUri, download);
    const context = ImageManipulator.manipulate(download?.uri ?? remoteOrLocalUri);
    released.push(context);
    const original = await context.renderAsync();
    released.push(original);
    let resized = original;
    if (Math.max(original.width, original.height) > MAX_SIDE) {
      resized = await context
        .resize(original.width >= original.height ? { width: MAX_SIDE } : { height: MAX_SIDE })
        .renderAsync();
      released.push(resized);
    }
    const saved = await resized.saveAsync({ format: SaveFormat.JPEG, compress: JPEG_QUALITY });
    photosDir().create({ intermediates: true, idempotent: true });
    target = new File(photosDir(), photoFileName());
    await new File(saved.uri).move(target);
    moved = true;
    return target.uri;
  } finally {
    for (const object of released) object.release();
    if (download?.exists === true) download.delete();
    if (!moved && target?.exists === true) target.delete();
  }
};

const isUsed = (uri: string): boolean =>
  Object.values(recipes$.byId.peek()).some(recipe => recipe.photo === uri) ||
  Object.values(diary$.byId.peek()).some(entry => entry.photo === uri);

// why: a picked photo or a web address is not ours to delete, so only files in the app's photos folder go.
export const deletePhotoIfUnused = (uri: string): void => {
  if (!isInPhotos(uri) || isUsed(uri)) return;
  const file = new File(uri);
  if (file.exists) file.delete();
};

const PHOTO_TIMEOUT_MS = 20_000;

// why: a slow or failed photo must not lose the recipe; one arriving after the save gave up is nobody's, so it goes.
export const storePhoto = (url: string | null): Promise<string | null> => {
  if (url === null) return Promise.resolve(null);
  return new Promise(resolve => {
    let gaveUp = false;
    const timer = setTimeout(() => {
      gaveUp = true;
      resolve(null);
    }, PHOTO_TIMEOUT_MS);
    savePhoto(url).then(
      uri => {
        clearTimeout(timer);
        if (gaveUp) deletePhotoIfUnused(uri);
        else resolve(uri);
      },
      () => {
        clearTimeout(timer);
        resolve(null);
      }
    );
  });
};
