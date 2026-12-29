import { BUILD_ENVIRONMENT } from "../data/build-environment.js";
const appEnvironment=['production','preview','development'].includes(BUILD_ENVIRONMENT)?BUILD_ENVIRONMENT:'invalid';
function environmentStorageKey(base){return appEnvironment==='production'?base:base+'::'+appEnvironment}
export { appEnvironment, environmentStorageKey };
