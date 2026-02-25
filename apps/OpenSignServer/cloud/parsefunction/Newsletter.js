export default async function Newsletter(request) {
  // Internal deployments should not depend on external SaaS endpoints.
  // Keep the function for compatibility, but do nothing.
  return 'disabled';
}
