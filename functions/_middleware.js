const OLD_HOSTS = ['packager.mistwarp.org', 'packager.warp.mistium.com'];

export const onRequest = ({next, request}) => {
  const {hostname, pathname, search} = new URL(request.url);
  if (!OLD_HOSTS.includes(hostname)) return next();
  return Response.redirect(`https://mistwarp.org/package${pathname}${search}`, 302);
};
