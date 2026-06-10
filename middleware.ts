import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseBrowserEnv, hasSupabaseBrowserEnv } from "@/lib/supabase/env";

export async function middleware(request: NextRequest) {
  if (!hasSupabaseBrowserEnv()) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const { url, anonKey } = getSupabaseBrowserEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  const pathname = request.nextUrl.pathname;
  const onboardingStatus = await getOnboardingStatus(supabase, user.id);

  if ((pathname.startsWith("/dashboard") || pathname.startsWith("/perfil")) && onboardingStatus === false) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/onboarding";
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  if (pathname === "/onboarding" && onboardingStatus === true) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/dashboard";
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding", "/perfil/:path*"],
};

async function getOnboardingStatus(supabase: ReturnType<typeof createServerClient>, userId: string) {
  try {
    const { data, error } = await supabase
      .from("user_profiles")
      .select("completed_onboarding")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;
    return data ? Boolean(data.completed_onboarding) : false;
  } catch (error) {
    console.warn("Could not check onboarding status", error);
    return null;
  }
}
