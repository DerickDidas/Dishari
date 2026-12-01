export function setErrorPageMetadata(context, next) {
  const render = context.render;

  context.render = (template, input, init) => {
    if (init?.status === 500) {
      context.meta = { errorStatus: 500 };
    }

    return render(template, input, init);
  };

  return next();
}

export default setErrorPageMetadata;
