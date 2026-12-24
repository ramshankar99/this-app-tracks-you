// Everything lives in app.json. Store builds also drop Android's internet permission, which the app never uses.
// Development builds keep it, because they load the code from your computer.
module.exports = ({ config }) => {
  if (!process.env.STORE_BUILD) return config;
  const { android } = config;
  return { ...config, android: { ...android, blockedPermissions: [...android.blockedPermissions, 'android.permission.INTERNET'] } };
};
