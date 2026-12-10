import { StrictMode, type ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { posts, loadPostHtml } from "virtual:posts";
import { Page } from "./Page";
import { PostPage } from "./PostPage";
import { pageData } from "./content";
import { findPost, findRoute, type Route } from "./routes";
import "./fonts";
import "./styles.css";

// The page is already rendered to HTML at build time. Hydration makes the buttons interactive.
// The URL decides which page this is; the html lang is the fallback for a path we do not know.
async function pageForUrl(): Promise<ReactNode> {
  const post = findPost(location.pathname, posts);
  if (post) {
    // The same HTML as in the static page, or hydration would not match. Only this post's chunk is fetched.
    const html = await loadPostHtml(post.slug);
    return <PostPage {...pageData(post.lang)} post={post} html={html} />;
  }
  const fallback: Route = { page: "home", lang: document.documentElement.lang === "en" ? "en" : "nb" };
  const route = findRoute(location.pathname) ?? fallback;
  return <Page page={route.page} {...pageData(route.lang)} />;
}

const root = document.getElementById("root")!;
void pageForUrl().then((page) => hydrateRoot(root, <StrictMode>{page}</StrictMode>));
