
import { NodeSDK } from '@opentelemetry/sdk-node'
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'
import { Resource } from '@opentelemetry/resources'
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http'

const serviceName = process.env.OTEL_SERVICE_NAME || 'agenda-backend'
const resource = new Resource({ [SemanticResourceAttributes.SERVICE_NAME]: serviceName })

const exporter = process.env.OTEL_EXPORTER_OTLP_ENDPOINT
  ? new OTLPTraceExporter({ url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT + '/v1/traces' })
  : undefined

const sdk = new NodeSDK({
  resource,
  traceExporter: exporter,
  instrumentations: [ getNodeAutoInstrumentations({ '@opentelemetry/instrumentation-fs': { enabled: false } }) ],
})

sdk.start().catch(err => console.error('OTel start error', err))
