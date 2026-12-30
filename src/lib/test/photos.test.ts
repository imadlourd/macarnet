import { beforeEach, describe, expect, test } from "bun:test";

import { deletePhotoIfUnused, isRemote, photoFileName, photosSize, savePhoto } from "@/lib/photos";
import { deletedFiles, fakeNative } from "@/test/deleted-files";

beforeEach(() => {
  fakeNative.reset();
});

describe("photo naming", () => {
  test("each photo gets its own jpg name", () => {
    const first = photoFileName();
    expect(first).toMatch(/^[0-9a-f-]{36}\.jpg$/);
    expect(photoFileName()).not.toBe(first);
  });

  test("only http and https uris are downloaded first", () => {
    expect(isRemote("https://example.com/a.jpg")).toBe(true);
    expect(isRemote("http://example.com/a.jpg")).toBe(true);
    expect(isRemote("file:///data/cache/a.jpg")).toBe(false);
    expect(isRemote("content://media/1")).toBe(false);
  });
});

describe("deletePhotoIfUnused", () => {
  test("deletes an unused file inside the app photos folder", () => {
    deletePhotoIfUnused("file:///data/document/photos/a.jpg");

    expect(deletedFiles).toEqual(["file:///data/document/photos/a.jpg"]);
  });

  test("never touches a file outside the app photos folder", () => {
    for (const uri of [
      "file:///storage/emulated/0/DCIM/a.jpg",
      "content://media/external/images/1",
      "https://example.com/a.jpg",
      "file:///data/document/photos-other/a.jpg",
      "file:///data/document/photos/../secret.db",
    ]) {
      deletePhotoIfUnused(uri);
    }

    expect(deletedFiles).toEqual([]);
  });
});

describe("savePhoto", () => {
  test("shrinks a large photo, moves it into the photos folder and cleans up", async () => {
    const uri = await savePhoto("file:///storage/pick.jpg");

    expect(uri).toMatch(/^file:\/\/\/data\/document\/photos\/[0-9a-f-]{36}\.jpg$/);
    expect(fakeNative.resizeTo).toEqual({ width: 1080 });
    expect(fakeNative.moved).toHaveLength(1);
    expect(fakeNative.released).toBe(3);
    expect(deletedFiles).toEqual([]);
  });

  test("leaves a small photo at its size", async () => {
    fakeNative.width = 800;
    fakeNative.height = 600;

    await savePhoto("file:///storage/pick.jpg");

    expect(fakeNative.resizeTo).toBeNull();
  });

  test("downloads a remote photo to a unique temp name and deletes it afterwards", async () => {
    await savePhoto("https://example.com/a.jpg");
    await savePhoto("https://example.com/a.jpg");

    const [first = "", second = ""] = fakeNative.downloaded.map(line => line.split(" -> ")[1] ?? "");
    expect(first).toMatch(/^file:\/\/\/data\/cache\/[0-9a-f-]{36}/);
    expect(first).not.toBe(second);
    expect(deletedFiles).toEqual([first, second]);
  });

  test("on failure deletes the temp download and the half-made output, releases objects and rethrows", async () => {
    fakeNative.failSave = true;

    await expect(savePhoto("https://example.com/a.jpg")).rejects.toThrow("save failed");

    expect(deletedFiles).toHaveLength(1);
    expect(deletedFiles[0]).toMatch(/^file:\/\/\/data\/cache\//);
    expect(fakeNative.moved).toEqual([]);
    expect(fakeNative.released).toBe(3);
  });
});

describe("photosSize", () => {
  test("adds up the sizes of the files in the photos folder", () => {
    fakeNative.listing = [1000, 2500, null];

    expect(photosSize()).toBe(3500);
  });

  test("is zero for an empty folder", () => {
    expect(photosSize()).toBe(0);
  });

  test("is zero when the photos folder does not exist yet", () => {
    fakeNative.listing = [1000];
    fakeNative.folderExists = false;

    expect(photosSize()).toBe(0);
  });

  test("is zero when the folder cannot be read", () => {
    fakeNative.listFails = true;

    expect(photosSize()).toBe(0);
  });
});
