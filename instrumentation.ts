import { SeverityNumber } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";

const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST?.replace(/\/$/, "");

if (!posthogKey && process.env.NODE_ENV !== "production") {
  console.warn(
    "NEXT_PUBLIC_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_KEY is configured"
  );
}

if (!posthogHost && process.env.NODE_ENV !== "production") {
  console.warn(
    "NEXT_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once NEXT_PUBLIC_POSTHOG_HOST is configured"
  );
}

export const posthogLoggerProvider =
  posthogKey && posthogHost
    ? new LoggerProvider({
        resource: resourceFromAttributes({
          "service.name": "nextjs-crash-course",
        }),
        processors: [
          new BatchLogRecordProcessor({
            exporter: new OTLPLogExporter({
              url: `${posthogHost}/i/v1/logs`,
              headers: {
                Authorization: `Bearer ${posthogKey}`,
                "Content-Type": "application/json",
              },
              timeoutMillis: 2000,
            }),
          }),
        ],
      })
    : undefined;

export const posthogLogger = posthogLoggerProvider?.getLogger(
  "posthog-nextjs-exporter"
);

async function flushPostHogLogs() {
  await posthogLoggerProvider?.forceFlush().catch(() => {});
}

export async function logEventCreationCompleted() {
  posthogLogger?.emit({
    body: "Event creation completed",
    severityNumber: SeverityNumber.INFO,
    attributes: {
      "app.operation": "event_create",
      "http.route": "/api/events",
      "http.response.status_code": 201,
    },
  });
  await flushPostHogLogs();
}

export async function logEventCreationFailed() {
  posthogLogger?.emit({
    body: "Event creation failed",
    severityNumber: SeverityNumber.ERROR,
    attributes: {
      "app.operation": "event_create",
      "http.route": "/api/events",
      "http.response.status_code": 500,
    },
  });
  await flushPostHogLogs();
}

export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && posthogLoggerProvider) {
    process.once("beforeExit", () => {
      void posthogLoggerProvider.shutdown().catch(() => {});
    });
  }
}
