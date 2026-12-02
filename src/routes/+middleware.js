const fallbackHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Server error</title>
    <link rel="stylesheet" href="/css/site.css">
  </head>
  <body>
    <main id="main">
      <section class="section error-page" aria-labelledby="error-title">
        <div class="container error-page__inner">
          <img src="/img/logo.png" alt="Dishari logo" width="88" height="125">
          <h1 id="error-title" class="section__title">Something went wrong</h1>
          <p class="lead">An unexpected error occurred. Please try again in a few minutes.</p>
          <a class="btn btn--primary" href="/">Back to home</a>
        </div>
      </section>
    </main>
  </body>
</html>`;

function errorResponse(context, error) {
  console.error(`Failed to render ${context.method} ${context.url.pathname}`, error);

  const acceptsHtml = (context.request.headers.get("accept") ?? "")
    .toLowerCase()
    .includes("text/html");

  return new Response(acceptsHtml ? fallbackHtml : "Internal Server Error", {
    status: 500,
    headers: {
      "content-type": acceptsHtml ? "text/html; charset=utf-8" : "text/plain; charset=utf-8",
      "cache-control": "no-store",
      vary: "Accept",
    },
  });
}

async function preserveStreaming(response, context) {
  if (!response.body || context.method === "HEAD") {
    return response;
  }

  const reader = response.body.getReader();
  let firstChunk;

  try {
    const first = await reader.read();
    if (first.done) {
      reader.releaseLock();
      return new Response(null, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    }
    firstChunk = first.value;
  } catch (error) {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
    return errorResponse(context, error);
  }

  const body = new ReadableStream({
    async pull(controller) {
      if (firstChunk) {
        controller.enqueue(firstChunk);
        firstChunk = undefined;
        return;
      }

      try {
        const next = await reader.read();
        if (next.done) {
          reader.releaseLock();
          controller.close();
        } else {
          controller.enqueue(next.value);
        }
      } catch (error) {
        console.error(
          `Response stream failed for ${context.method} ${context.url.pathname}`,
          error,
        );
        reader.releaseLock();
        controller.error(error);
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });

  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

export async function setErrorPageMetadata(context, next) {
  const render = context.render;

  context.render = (template, input, init) => {
    if (init?.status === 500) {
      context.meta = { errorStatus: 500 };
    }

    return render(template, input, init);
  };

  try {
    const response = await next();
    return response instanceof Response ? await preserveStreaming(response, context) : response;
  } catch (error) {
    return errorResponse(context, error);
  }
}

export default setErrorPageMetadata;
