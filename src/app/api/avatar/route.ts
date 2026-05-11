import type { NextRequest } from "next/server";

const AVATAR_CACHE_SECONDS = 60 * 60 * 24;

function isSupportedAvatarUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const source = request.nextUrl.searchParams.get("src");

  if (!source || !isSupportedAvatarUrl(source)) {
    return new Response("Invalid avatar URL", { status: 400 });
  }

  const upstream = await fetch(source, {
    cache: "force-cache",
    next: { revalidate: AVATAR_CACHE_SECONDS },
  }).catch(() => null);

  if (!upstream?.ok) {
    return new Response(null, {
      status: upstream?.status === 429 ? 404 : 502,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  }

  const contentType = upstream.headers.get("content-type");

  if (!contentType?.startsWith("image/")) {
    return new Response(null, {
      status: 415,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": `public, max-age=0, s-maxage=${AVATAR_CACHE_SECONDS}, stale-while-revalidate=${AVATAR_CACHE_SECONDS}`,
    },
  });
}
