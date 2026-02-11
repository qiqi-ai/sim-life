const API_BASE_URL =
  process.env.SECONDME_API_BASE_URL ?? "https://app.mindos.com/gate/lab";
const OAUTH_URL =
  process.env.SECONDME_OAUTH_URL ?? "https://go.second.me/oauth/";

const SECONDME_CLIENT_ID = process.env.SECONDME_CLIENT_ID ?? "";
const SECONDME_CLIENT_SECRET = process.env.SECONDME_CLIENT_SECRET ?? "";
const SECONDME_REDIRECT_URI =
  process.env.SECONDME_REDIRECT_URI ?? "http://localhost:3000/api/auth/callback";
const SECONDME_SCOPES = process.env.SECONDME_SCOPES ?? "user.info";

const TOKEN_ENDPOINT =
  process.env.SECONDME_TOKEN_ENDPOINT ?? `${API_BASE_URL}/api/oauth/token/code`;

export const SECONDME_COOKIE_ACCESS_TOKEN = "secondme_access_token";
export const SECONDME_COOKIE_REFRESH_TOKEN = "secondme_refresh_token";

export function assertSecondMeConfig() {
  if (!SECONDME_CLIENT_ID || !SECONDME_CLIENT_SECRET || !SECONDME_REDIRECT_URI) {
    throw new Error(
      "缺少 SecondMe OAuth 配置，请在 .env.local 中设置 SECONDME_CLIENT_ID / SECONDME_CLIENT_SECRET / SECONDME_REDIRECT_URI",
    );
  }
}

export function buildOAuthAuthorizeUrl() {
  assertSecondMeConfig();

  const url = new URL(OAUTH_URL);
  url.searchParams.set("client_id", SECONDME_CLIENT_ID);
  url.searchParams.set("redirect_uri", SECONDME_REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", SECONDME_SCOPES);
  return url.toString();
}

export type TokenExchange = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

export type SecondMeUserInfoData = {
  secondmeUserId?: string;
  userId?: string;
  uid?: string;
  id?: string;
  route?: string;
  name?: string;
  email?: string;
  avatarUrl?: string;
  [key: string]: unknown;
};

function normalizeTokenResponse(raw: unknown): TokenExchange {
  const parsed =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const data =
    parsed.data && typeof parsed.data === "object"
      ? (parsed.data as Record<string, unknown>)
      : parsed;

  const accessToken =
    typeof data.access_token === "string"
      ? data.access_token
      : typeof data.accessToken === "string"
        ? data.accessToken
        : "";
  const refreshToken =
    typeof data.refresh_token === "string"
      ? data.refresh_token
      : typeof data.refreshToken === "string"
        ? data.refreshToken
        : "";
  const expiresInRaw =
    typeof data.expires_in === "number"
      ? data.expires_in
      : typeof data.expiresIn === "number"
        ? data.expiresIn
        : 7200;
  const expiresIn = Number(expiresInRaw);

  if (!accessToken) {
    throw new Error("SecondMe token 响应缺少 access_token 字段");
  }

  return {
    accessToken,
    refreshToken,
    expiresIn,
  };
}

export async function exchangeCodeForToken(code: string): Promise<TokenExchange> {
  assertSecondMeConfig();

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: SECONDME_CLIENT_ID,
    client_secret: SECONDME_CLIENT_SECRET,
    redirect_uri: SECONDME_REDIRECT_URI,
  });

  const response = await fetch(TOKEN_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
    cache: "no-store",
  });

  const text = await response.text();
  let json: unknown;

  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Token 接口返回非 JSON: ${text.slice(0, 200)}`);
  }

  if (!response.ok) {
    throw new Error(`Token 交换失败: ${JSON.stringify(json)}`);
  }

  if (typeof json?.code === "number" && json.code !== 0) {
    throw new Error(`Token 交换失败: ${JSON.stringify(json)}`);
  }

  return normalizeTokenResponse(json);
}

export async function fetchSecondMeUserInfo(accessToken: string) {
  const response = await fetch(`${API_BASE_URL}/api/secondme/user/info`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const json = await response.json();
  return {
    ok: response.ok,
    status: response.status,
    json,
  };
}

export function normalizeSecondMeUserInfoData(raw: unknown): SecondMeUserInfoData {
  const payload =
    raw && typeof raw === "object" && "data" in raw
      ? (raw as { data?: unknown }).data
      : raw;

  if (!payload || typeof payload !== "object") {
    return {};
  }

  return payload as SecondMeUserInfoData;
}

export function extractSecondMeUserId(data: SecondMeUserInfoData): string {
  const candidates = [
    data.secondmeUserId,
    data.userId,
    data.uid,
    data.id,
    data.route,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  throw new Error("无法从用户信息中识别 secondmeUserId");
}
