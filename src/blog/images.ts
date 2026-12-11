import { imagePaths } from "./markdown";
import type { Post } from "./post";

/** Where Pages CMS puts blog images (see .pages.yml), as a path on the site. */
export const BLOG_IMAGE_PATH = "/media/blog/";

// A file name with spaces or æøå is written URL-encoded in Markdown. A broken encoding is checked as written.
function decodedPath(href: string): string {
  const path = href.split(/[?#]/)[0];
  try {
    return decodeURI(path);
  } catch {
    return path;
  }
}

/**
 * Images under /media/blog/ must exist, so a typo in the file name stops the build instead of
 * publishing a broken image. fileExists gets the path on the site, such as /media/blog/bear.jpeg.
 */
export function missingImageErrors(posts: readonly Post[], fileExists: (sitePath: string) => boolean): string[] {
  return posts.flatMap((post) =>
    imagePaths(post.body)
      .map(decodedPath)
      .filter((path) => path.startsWith(BLOG_IMAGE_PATH) && !fileExists(path))
      .map((path) => `${post.slug}: the image ${path} does not exist in public${BLOG_IMAGE_PATH}, check the file name`),
  );
}
