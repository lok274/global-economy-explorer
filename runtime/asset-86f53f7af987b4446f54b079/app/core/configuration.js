import { appEnvironment } from "../../config/environment.js";
import { APP_CONFIGURATION } from "../../data/app-configuration.js";
import { runtimeConfiguration, flagEnabled, actionEnabled } from "../../config/contract.js";

// Immutable for this runtime release. No URL, localStorage, network or user assignment.
const appConfiguration=runtimeConfiguration(APP_CONFIGURATION,appEnvironment);
const isFeatureEnabled=id=>flagEnabled(appConfiguration,id);
const isActionEnabled=name=>actionEnabled(appConfiguration,name);
export { appConfiguration, isFeatureEnabled, isActionEnabled };
