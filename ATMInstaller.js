/**
 * Script Name: ATM Installer
 * Version: 1.0.1
 * Created Date: 2024-04-12
 * Last Updated: 2024-04-15
 * Author: Peter Voronov
 * Type: Installer for Auto Telegram Menu script.
 * Extension type: function
 * Description: This script is used to prepare environment and install Auto Telegram Menu script.
 * Prerequisites:
 * - Script folder to hold the Auto Telegram Menu script and its extension should be created.
 * - Installer should be created as JavaScript in that folder.
 * - Constant `telegramInstance` should be set to the id of appropriate instance of Telegram adapter,
 *   e.g. digit from the adapter instance id, for example `0` for the instance with id telegram.0.
 * - `ATMInstaller` script should be executed.
 * If all this is done after `ATMInstaller` is finished, the menu should be available for the all users,
 * who are currently configured in appropriate Telegram adapter.
 **/
//*** Telegram adapter instance ***//
const telegramInstance = 0;
//*** Telegram adapter instance ***//

//*** Location of source of the script ***//
const scriptGitHubAPISite = 'https://api.github.com/';
let scriptRepository = {
  url: 'https://github.com/PeterVoronov/ioBrokerTelegramMenuScript',
  branch: 'v0.9.5-dev',
  baseFolder: `/`,
  scriptName: 'AutoTelegramMenuMainScript.js',
  localesFolder: `/locales`,
  extensionsFolder: `/extensions`,
};
//*** Location of source of the script ***//

//*** Primary Function ***//
function installATMScript() {
  let axios;
  if (typeof httpGetAsync !== 'function') {
    // @ts-ignore
    axios = require('axios');
  }
  // @ts-ignore
  const urlNode = require('url');

  /**
   * This function is used to get data via http get request.
   * If adapter's function `httpGet` is not available, will use `axios` node.
   * @param {string|object} urlInput - The URL to get data from. Can be a string or
   * object after parsing by `url` node.
   * @param {object=} options - The options for the request.
   * @returns {Promise} The result of the request.
   **/
  function httpGetAsyncLocal(urlInput, options = {}) {
    const urlParsed = typeof urlInput === 'string' ? urlNode.parse(urlInput) : urlInput;
    if (axios === undefined) {
      return httpGetAsync(urlParsed.href, options);
    } else {
      const get = axios.create({
        baseURL: `${urlParsed.protocol}//${urlParsed.hostname}/`,
        timeout: 10000,
      });
      return get(urlParsed.path, options);
    }
  }

  const prefixATM = `0_userdata.${instance}.telegram_automenu`,
    targetScriptPrefix = scriptName.split('.').slice(0, -1).join('.'),
    targetFolder = targetScriptPrefix.replace('script.js.', ''),
    targetScriptName = scriptRepository.scriptName.replace('.js', ''),
    targetJavaScriptAdapterInstance = `system.adapter.javascript.${instance}`,
    targetScriptObject = {
      _id: `${targetScriptPrefix}.${targetScriptName}`,
      type: 'script',
      common: {
        name: targetScriptName,
        engine: targetJavaScriptAdapterInstance,
        engineType: 'Javascript/js',
        enabled: false,
        source: `// This is a main script for Auto Telegram Menu\n` + `// It is used to start the Auto Telegram Menu\n`,
      },
      native: {},
    },
    createScriptObject = () => {
      // @ts-ignore
      setObject(targetScriptObject._id, targetScriptObject, (err) => {
        if (err) {
          log(`Error creating script ${targetScriptObject._id}: ${err}`);
        } else {
          log(`Instance ${instanceOfATM} of the Auto Telegram Menu script('${targetScriptObject._id}') is created!`);
        }
      });
    },
    instanceOfATM = targetFolder.replaceAll('.', '_'),
    defaultsATMId = `${prefixATM}.defaults.ATMInstance_${instanceOfATM}`,
    defaultsATMData = {
      repository: scriptRepository,
      telegramInstance: telegramInstance,
      extensionsInitCommand: `ATM_${instanceOfATM}_ExtensionsInit`,
      extensionsRegisterCommand: `ATM_${instanceOfATM}_ExtensionsRegister`,
      extensionsGetCachedStateCommand: `ATM_${instanceOfATM}_ExtensionsGetCachedState`,
      extensionsSetCachedStateCommand: `ATM_${instanceOfATM}_ExtensionsSetCachedState`,
      extensionsSendFileCommand: `ATM_${instanceOfATM}_ExtensionsSendFile`,
      extensionsSendImageCommand: `ATM_${instanceOfATM}_ExtensionsSendImage`,
      extensionsSendAlertToTelegramCommand: `ATM_${instanceOfATM}_ExtensionsSendAlertToTelegram`,
    },
    repoURL = urlNode.parse(scriptRepository.url);
  if (targetFolder !== '') {
    let alreadyConfigured = false;
    if (existsState(defaultsATMId)) {
      log(`State ${defaultsATMId} already exists!`);
      const defaultsATMData = getState(defaultsATMId)?.val;
      let defaultsATMDataParsed;
      if (typeof defaultsATMData === 'string') {
        try {
          defaultsATMDataParsed = JSON.parse(defaultsATMData);
        } catch (error) {
          console.error(`Can't parse the defaults for the Auto Telegram Menu script instance! Error is '${error}'.`);
        }
        if (
          typeof defaultsATMDataParsed === 'object' &&
          typeof defaultsATMDataParsed?.repository === 'object'
        ) {
          scriptRepository = defaultsATMDataParsed.repository;
          alreadyConfigured = true;
          log(`Defaults for the Auto Telegram Menu script instance are already configured!`);
        }
      }
    }
    log(`Repository hostname: ${repoURL.hostname}`);
    if (repoURL?.hostname === 'github.com') {
      const repoPath = repoURL.path
          .split('/')
          .filter((item) => item.length > 0)
          .join('/'),
        scriptRemotePath =
          `repos/${repoPath}/contents/${scriptRepository.scriptName}` + `?ref=${scriptRepository.branch}`;
      log(`Getting script from repo: ${scriptRemotePath}`);
      httpGetAsyncLocal(`${scriptGitHubAPISite}${scriptRemotePath}`, {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      })
        .then((response) => {
          if (response?.data) {
            let remoteScriptInfo;
            if (typeof response.data === 'string') {
              try {
                remoteScriptInfo = JSON.parse(response.data);
              } catch (error) {
                console.error(`Can't parse the locales list from repo! Error is '${error}'.`);
              }
            } else {
              remoteScriptInfo = response.data;
            }
            if (typeof remoteScriptInfo === 'object' && remoteScriptInfo?.name === scriptRepository.scriptName) {
              if (typeof remoteScriptInfo?.content === 'string') {
                // @ts-ignore
                const scriptContent = Buffer.from(remoteScriptInfo.content, 'base64').toString('utf8');
                targetScriptObject.common.source = scriptContent;
                if (alreadyConfigured) {
                  log(
                    `Instance ${instanceOfATM} of the Auto Telegram Menu script is already configured!` +
                      ' Will do only the script update!',
                  );
                  createScriptObject();
                } else {
                  createState(
                    defaultsATMId,
                    JSON.stringify(defaultsATMData),
                    {
                      name: `Defaults for the  Auto Telegram Menu script instance (${instanceOfATM})`,
                      // @ts-ignore
                      type: 'json',
                      read: true,
                      write: true,
                      role: 'object',
                    },
                    (error) => {
                      if (error) {
                        console.error(`Error creating state ${defaultsATMId}: ${error}`);
                      } else {
                        log(`State ${defaultsATMId} with defaults for the instance ${instanceOfATM} is created!`);
                        createScriptObject();
                      }
                    },
                  );
                }
              } else {
                console.error(`Can't get the script content from repo!`);
              }
            } else {
              console.error(`Can't get the script info from repo!`);
            }
          }
        })
        .catch((error) => {
          console.error(`Error getting script info from repo: ${error}`);
        });
    }
  } else {
    console.error(
      `The target folder is a root folder. Will not install the Auto Telegram Menu script in a root folder!`,
    );
  }
}
//*** Primary Function ***//

installATMScript();
// @ts-ignore
stopScript();
