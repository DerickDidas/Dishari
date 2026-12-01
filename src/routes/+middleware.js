const fallbackHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Server error</title><link rel="stylesheet" href="/css/site.css"></head><body><main id="main"><section class="section error-page" aria-labelledby="error-title"><div class="container error-page__inner"><img src="/img/logo.png" alt="Dishari logo" width="88" height="125"><h1 id="error-title" class="section__title">Something went wrong</h1><p class="lead">An unexpected error occurred. Please try again in a few minutes.</p><a class="btn btn--primary" href="/">Back to home</a></div></section></main></body></html>`;

export function setErrorPageMetadata(context, next) {
  const render = context.render;

  context.render = (template, input, init) => {
    if (init?.status === 500) {
      context.meta = { errorStatus: 500 };
    }

    return render(template, input, init);
  };

  const standaloneErrorResponse = () =>
    new Response(fallbackHtml, {
      status: 500,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    });

  return Promise.resolve()
    .then(next)
    .then(async (response) => {
      if (!(response instanceof Response) || !response.body || context.method === "HEAD") {
        return response;
      }

      try {
        const body = await response.arrayBuffer();
        return new Response(body, {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        });
      } catch {
        return standaloneErrorResponse();
      }
    })
    .catch(() => standaloneErrorResponse());
}

export default setErrorPageMetadata;
