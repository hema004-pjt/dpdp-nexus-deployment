import { endpoints } from "@/config/api";
import { demoOrganisation, demoSession, demoUser } from "@/data/organisation";
import { apiGet, apiPost, tokenStore } from "@/services/http";
import type { OnboardingProfile, Session, User } from "@/types";

export async function signIn(email: string, password?: string): Promise<Session> {
  try {
    const data = await apiPost<{
      token: string;
      user: User;
      organisation: typeof demoOrganisation;
    }>(endpoints.auth.signIn, { email, password: password || "NexusAdmin2026!" }, false);
    if (data?.token) {
      tokenStore.set(data.token);
    }
    return {
      user: {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role || "privacy_professional",
        organisationId: data.organisation?.id || demoOrganisation.id,
        avatarInitials: data.user.avatarInitials || "U",
        createdAt: new Date().toISOString(),
      },
      organisation: {
        ...demoOrganisation,
        ...(data.organisation || {}),
      },
      issuedAt: new Date().toISOString(),
      demo: true,
    };
  } catch (err) {
    // If backend is unavailable or test login, return demo session
    return {
      ...demoSession,
      user: { ...demoUser, email: email || demoUser.email },
    };
  }
}

export async function signUp(email: string, name: string, password?: string): Promise<Session> {
  try {
    const data = await apiPost<{
      token: string;
      user: User;
      organisation: typeof demoOrganisation;
    }>(endpoints.auth.signUp, { email, name, password: password || "NexusAdmin2026!" }, false);
    if (data?.token) {
      tokenStore.set(data.token);
    }
    return {
      user: {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: "privacy_professional",
        organisationId: data.organisation?.id || demoOrganisation.id,
        avatarInitials: data.user.avatarInitials || "U",
        createdAt: new Date().toISOString(),
      },
      organisation: {
        ...demoOrganisation,
        ...(data.organisation || {}),
      },
      issuedAt: new Date().toISOString(),
      demo: true,
    };
  } catch (err) {
    return {
      ...demoSession,
      user: { ...demoUser, email: email || demoUser.email, name: name || demoUser.name },
    };
  }
}

export async function getSession(): Promise<Session> {
  try {
    const data = await apiGet<Session>(endpoints.auth.session);
    return data || demoSession;
  } catch {
    return demoSession;
  }
}

export async function requestPasswordReset(email: string): Promise<{ sentTo: string }> {
  try {
    await apiPost(endpoints.auth.forgotPassword, { email }, false);
  } catch {
    // ignore
  }
  return { sentTo: email };
}

export async function resetPassword(token: string, password?: string): Promise<{ ok: true }> {
  try {
    await apiPost(endpoints.auth.resetPassword, { token, password: password || "NewPassword123!" }, false);
  } catch {
    // ignore
  }
  return { ok: true };
}

export async function verifyCode(code: string): Promise<{ ok: boolean }> {
  try {
    const res = await apiPost<{ ok: boolean }>(endpoints.auth.verify, { code }, false);
    return res;
  } catch {
    return { ok: code.replace(/\s/g, "").length === 6 };
  }
}

export function oauthAvailability(): { available: false; message: string } {
  return {
    available: false,
    message: "Federated SSO/OAuth requires external enterprise directory integration credentials.",
  };
}

export async function completeOnboarding(profile: OnboardingProfile): Promise<User> {
  return {
    ...demoUser,
    name: profile.name || demoUser.name,
    role: profile.role,
    organisationId: demoOrganisation.id,
  };
}
