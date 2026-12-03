'use strict';

// Small server-side adapter boundary for future provider integrations.
// This prototype deliberately contains no real provider drivers. A driver should be
// registered here only after its credentials and webhook/provisioning flows are tested.

const adapters = {
  provisioning: null,
  billing: null,
  payments: null,
  monitoring: null
};

const definitions = [
  { id:'provisioning', title:'Server provisioning', env:'PROVISIONER_DRIVER', detail:'Adapter slot for Proxmox, Virtualizor, or a cloud provider API.' },
  { id:'billing', title:'Billing & invoices', env:'BILLING_PROVIDER', detail:'Adapter slot for a customer billing platform and invoice lifecycle.' },
  { id:'payments', title:'Payment gateway', env:'PAYMENT_PROVIDER', detail:'Adapter slot for checkout, refunds, and signed payment webhooks.' },
  { id:'monitoring', title:'Monitoring agents', env:'MONITORING_DRIVER', detail:'Adapter slot for scheduled checks and distributed regional probes.' }
];

function getIntegrationCards() {
  return definitions.map((definition) => {
    const adapterRegistered = Boolean(adapters[definition.id]);
    const selectedProvider = String(process.env[definition.env] || '').trim();
    const isLocalMonitor = definition.id === 'monitoring' && !adapterRegistered;
    return {
      id: definition.id,
      title: definition.title,
      provider: adapterRegistered ? (selectedProvider || 'Custom adapter') : (selectedProvider || (isLocalMonitor ? 'Current app host only' : 'Not configured')),
      state: adapterRegistered ? 'configured' : (isLocalMonitor ? 'limited' : selectedProvider ? 'adapter_pending' : 'not_configured'),
      detail: isLocalMonitor ? 'Only manual HTTPS checks from this app server are available. Distributed regional probes are not connected.' : definition.detail,
      env: selectedProvider ? `${definition.env} is set · provider credentials required` : `${definition.env} + server-side credentials`
    };
  });
}

function registerAdapter(name, adapter) {
  if (!(name in adapters)) throw new Error(`Unknown integration slot: ${name}`);
  if (!adapter || typeof adapter !== 'object') throw new Error('An adapter object is required.');
  adapters[name] = adapter;
}

async function callAdapter(name, method, ...args) {
  const adapter = adapters[name];
  if (!adapter || typeof adapter[method] !== 'function') {
    const error = new Error(`The ${name} adapter is not connected. This preview will not perform that action.`);
    error.code = 'ADAPTER_NOT_CONNECTED';
    throw error;
  }
  return adapter[method](...args);
}

module.exports = { getIntegrationCards, registerAdapter, callAdapter };
