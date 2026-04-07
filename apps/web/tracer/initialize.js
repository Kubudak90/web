const ddtracer = require('dd-trace');

const initTracer = () => {
  // Only initialize Datadog tracer in CODEFLOW environments
  // This allows external contributors to run the dev server without
  // internal Coinbase infrastructure
  if (!process.env.CODEFLOW_PROJECT_NAME) {
    console.log('[Tracer] CODEFLOW_PROJECT_NAME not set, skipping Datadog tracer initialization');
    return null;
  }

  // Validate required environment variables
  const requiredVars = ['CODEFLOW_COMMIT_HASH', 'CODEFLOW_ENVIRONMENT'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.warn(`[Tracer] Warning: Missing environment variables: ${missingVars.join(', ')}`);
    console.warn('[Tracer] Tracer initialization skipped. Set these variables for full observability.');
    return null;
  }

  try {
    const { tracer } = ddtracer;
    tracer.init({
      service: process.env.CODEFLOW_PROJECT_NAME,
      // Enables tracking performance trends across versions. Using commit hash as
      // code changes most often result in performance changes (vs deploys).
      //
      // Codeflow Docs: https://confluence.coinbase-corp.com/pages/viewpage.action?pageId=1172681623
      // Datadog Docs: https://datadoghq.dev/dd-trace-js/
      version: process.env.CODEFLOW_COMMIT_HASH,
      profiling: true,
      runtimeMetrics: true,
      // 192.168.133.7 is the default datadog-agent port for odin deploys
      hostname: '192.168.133.7',
      // port for traces and APM metrics
      port: 8126,
      dogstatsd: {
        hostname: '192.168.133.7',
        // port for statsd metrics
        port: 8125,
      },
      env: process.env.CODEFLOW_ENVIRONMENT,
    });

    tracer.use('http', {
      enabled: true,
      service: process.env.CODEFLOW_PROJECT_NAME,
      blocklist: [/_health/, /500/],
    });

    console.log('[Tracer] Datadog tracer initialized successfully');
    return tracer;
  } catch (error) {
    console.error('[Tracer] Failed to initialize Datadog tracer:', error.message);
    console.error('[Tracer] Continuing without tracing...');
    return null;
  }
};

const tracer = initTracer();

module.exports = { tracer };
