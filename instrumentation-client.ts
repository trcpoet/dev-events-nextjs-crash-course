import posthog from "posthog-js"

const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST
const posthogAssetsHost = process.env.NEXT_PUBLIC_POSTHOG_ASSETS_HOST
const missingPostHogVariable = !posthogKey
  ? "NEXT_PUBLIC_POSTHOG_KEY"
  : !posthogHost
    ? "NEXT_PUBLIC_POSTHOG_HOST"
    : !posthogAssetsHost
      ? "NEXT_PUBLIC_POSTHOG_ASSETS_HOST"
      : undefined

if (posthogKey && posthogHost && posthogAssetsHost) {
  posthog.init(posthogKey, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    defaults: "2025-05-24",
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  })
} else if (process.env.NODE_ENV !== "production") {
  throw new Error(
    `${missingPostHogVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingPostHogVariable} is configured`
  )
}