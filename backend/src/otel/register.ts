
import 'dotenv/config';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { Resource } from '@opentelemetry/resources';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

function parseHeaders(input?: string): Record<string,string> | undefined {
  if (!input) return undefined;
  // format: key1=val1,key2=val2
  const obj: Record<string,string> = {};
  for (const pair of input.split(',')) {
    const [k,v] = pair.split('=');
    if (k && v) obj[k.trim()] = v.trim();
  }
  return Object.keys(obj).length ? obj : undefined;
}

const serviceName = process.env.OTEL_SERVICE_NAME || 'agenda-backend';
const resource = new Resource({ [SemanticResourceAttributes.SERVICE_NAME]: serviceName });

const traceExporter = new OTLPTraceExporter({
  url: process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT || process.env.OTEL_EXPORTER_OTLP_ENDPOINT,
  headers: parseHeaders(process.env.OTEL_EXPORTER_OTLP_HEADERS),
});

const sdk = new NodeSDK({
  resource,
  traceExporter,
});

sdk.start();
process.on('SIGTERM', async () => {
  await sdk.shutdown();
  process.exit(0);
});
