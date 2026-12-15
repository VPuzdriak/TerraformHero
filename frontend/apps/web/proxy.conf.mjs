// Aspire injects the API address as services__api__http__0 (see backend/src/TerraformHero.AppHost).
const apiTarget = process.env.services__api__http__0;

if (!apiTarget) {
  console.warn('services__api__http__0 is not set, so /api is not proxied. Start the frontend through the Aspire AppHost.');
}

export default apiTarget
  ? {
      '/api': {
        target: apiTarget,
        secure: false,
        changeOrigin: true,
      },
    }
  : {};
