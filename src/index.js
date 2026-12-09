// Serves the static site for Motion Lab.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
