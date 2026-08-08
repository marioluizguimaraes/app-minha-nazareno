import { registerRootComponent } from 'expo';
import App from './App';

const defaultHandler = global.ErrorUtils.getGlobalHandler();
global.ErrorUtils.setGlobalHandler((error, isFatal) => {
  console.error(`[${isFatal ? 'FATAL' : 'ERROR'}]`, error?.message ?? error);
  if (error?.stack) console.error(error.stack);
  defaultHandler(error, isFatal);
});

registerRootComponent(App);
