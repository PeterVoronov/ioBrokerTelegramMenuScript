/**
 * Script Name: ATM Installer
 * Version: 1.0.2
 * Created Date: 2024-04-12
 * Last Updated: 2024-04-16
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
const repository = 'PeterVoronov/ioBrokerTelegramMenuScript',
  githubAPI = 'https://api.github.com/';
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
    targetJavaScriptAdapterInstance = `system.adapter.javascript.${instance}`,
    targetScriptObject = {
      _id: ``,
      type: 'script',
      common: {
        name: '',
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
      repository: repository,
      tag: '',
      telegramInstance: telegramInstance,
      extensionsInitCommand: `ATM_${instanceOfATM}_ExtensionsInit`,
      extensionsRegisterCommand: `ATM_${instanceOfATM}_ExtensionsRegister`,
      extensionsGetCachedStateCommand: `ATM_${instanceOfATM}_ExtensionsGetCachedState`,
      extensionsSetCachedStateCommand: `ATM_${instanceOfATM}_ExtensionsSetCachedState`,
      extensionsSendFileCommand: `ATM_${instanceOfATM}_ExtensionsSendFile`,
      extensionsSendImageCommand: `ATM_${instanceOfATM}_ExtensionsSendImage`,
      extensionsSendAlertToTelegramCommand: `ATM_${instanceOfATM}_ExtensionsSendAlertToTelegram`,
    },
    repositoryAPIRoot = `${githubAPI}repos/${repository}`;
  if (targetFolder !== '') {
    let tagString = '';
    const defaultsATMStateExists = existsState(defaultsATMId);
    if (defaultsATMStateExists) {
      log(`State ${defaultsATMId} already exists!`);
      const defaultsATMDataValue = getState(defaultsATMId)?.val;
      let defaultsATMDataParsed;
      if (typeof defaultsATMDataValue === 'string') {
        try {
          defaultsATMDataParsed = JSON.parse(defaultsATMDataValue);
        } catch (error) {
          console.error(`Can't parse the defaults for the Auto Telegram Menu script instance! Error is '${error}'.`);
        }
        if (
          typeof defaultsATMDataParsed === 'object' &&
          typeof defaultsATMDataParsed?.tag === 'string' &&
          defaultsATMDataParsed?.tag.length > 0 &&
          typeof defaultsATMDataParsed?.telegramInstance === 'number' &&
          defaultsATMDataParsed?.telegramInstance >= 0
        ) {
          Object.keys(defaultsATMData).forEach((key) => {
            if (defaultsATMDataParsed[key] !== undefined) {
              defaultsATMData[key] = defaultsATMDataParsed[key];
            }
          });
          tagString = defaultsATMData.tag;
          log(`Defaults for the Auto Telegram Menu script instance are already configured!`);
        }
      }
    }
    const repositoryTagsURL = `${repositoryAPIRoot}/tags`;
    log(`Getting tags from repo: ${repositoryTagsURL}`);
    httpGetAsyncLocal(repositoryTagsURL)
      .then((response) => {
        if (response?.data) {
          let tagsList;
          if (typeof response.data === 'string') {
            try {
              tagsList = JSON.parse(response.data);
            } catch (error) {
              console.error(`Can't parse the tags list from repo! Error is '${error}'.`);
            }
          } else {
            tagsList = response.data;
          }
          if (Array.isArray(tagsList) === true && tagsList.length > 0 && typeof tagsList[0] === 'object') {
            let tagTarget = tagString !== '' ? tagsList.find((tag) => tag.name === tagString) : undefined;
            if (tagString === '') {
              const tagLatest = tagsList.find((tag) => tag.name === 'latest');
              if (typeof tagLatest === 'object' && tagLatest?.commit?.sha) {
                tagTarget = tagsList.find((tag) => tag.commit?.sha === tagLatest.commit.sha);
                if (typeof tagTarget === 'object' && tagTarget?.name) {
                  defaultsATMData.tag = tagTarget.name;
                  tagString = tagTarget.name;
                }
              }
            }
            if (typeof tagTarget === 'object' && tagTarget?.name) {
              const distributiveInfoURL = `${repositoryAPIRoot}/contents/distributive.json` + `?ref=${tagString}`;
              log(`Getting distributive.json from repo: ${distributiveInfoURL}`);
              httpGetAsyncLocal(distributiveInfoURL, {
                headers: {
                  Accept: 'application/vnd.github+json',
                },
              })
                .then((response) => {
                  if (response?.data) {
                    let distributiveInfo;
                    if (typeof response.data === 'string') {
                      try {
                        distributiveInfo = JSON.parse(response.data);
                      } catch (error) {
                        console.error(`Can't parse the locales list from repo! Error is '${error}'.`);
                      }
                    } else {
                      distributiveInfo = response.data;
                    }
                    if (typeof distributiveInfo === 'object' && distributiveInfo?.name === 'distributive.json') {
                      if (typeof distributiveInfo?.content === 'string') {
                        // @ts-ignore
                        const distributiveContent = Buffer.from(distributiveInfo.content, 'base64').toString('utf8');
                        let distributive;
                        try {
                          distributive = JSON.parse(distributiveContent);
                        } catch (error) {
                          console.error(`Can't parse the distributive.json from repo! Error is '${error}'.`);
                        }
                        if (
                          typeof distributive === 'object' &&
                          distributive?.core?.path === '' &&
                          Array.isArray(distributive?.core?.list) === true
                        ) {
                          const mainScriptInfo = distributive.core.list.find((item) => item.type === 'main');
                          if (typeof mainScriptInfo === 'object' && mainScriptInfo.id === 'autoTelegramMenu') {
                            const targetScriptName = mainScriptInfo.script.replace('.js', ''),
                              version = mainScriptInfo.version,
                              scriptInfoURL =
                                `${repositoryAPIRoot}/contents/${mainScriptInfo.script}` + `?ref=${tagString}`;
                            defaultsATMData['version'] = version;
                            log(`Getting ${mainScriptInfo.script} from repo: ${scriptInfoURL}`);
                            httpGetAsyncLocal(scriptInfoURL, {
                              headers: {
                                Accept: 'application/vnd.github+json',
                              },
                            })
                              .then((response) => {
                                if (response?.data) {
                                  let scriptInfo;
                                  if (typeof response.data === 'string') {
                                    try {
                                      scriptInfo = JSON.parse(response.data);
                                    } catch (error) {
                                      console.error(`Can't parse the script info from repo! Error is '${error}'.`);
                                    }
                                  } else {
                                    scriptInfo = response.data;
                                  }
                                  if (
                                    typeof scriptInfo === 'object' &&
                                    scriptInfo?.name === mainScriptInfo.script
                                  ) {
                                    if (typeof scriptInfo?.content === 'string') {
                                      // @ts-ignore
                                      const scriptContent = Buffer.from(scriptInfo.content, 'base64').toString(
                                        'utf8',
                                      );
                                      targetScriptObject.common.source = scriptContent;
                                      targetScriptObject.common.name = targetScriptName;
                                      targetScriptObject._id = `${targetScriptPrefix}.${targetScriptName}`;
                                      if (defaultsATMStateExists) {
                                        setState(defaultsATMId, JSON.stringify(defaultsATMData), true, (error) => {
                                          if (error) {
                                            console.error(`Error updating state ${defaultsATMId}: ${error}`);
                                          } else {
                                            log(
                                              `Defaults for the Auto Telegram Menu script instance ${instanceOfATM} `+
                                              `are updated!`,
                                            );
                                            createScriptObject();
                                          }
                                        });
                                      } else {
                                        createState(
                                          defaultsATMId,
                                          JSON.stringify(defaultsATMData),
                                          {
                                            name: `Defaults for the  Auto Telegram Menu script instance ` +
                                              `(${instanceOfATM})`,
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
                                              log(
                                                `State ${defaultsATMId} with defaults for the instance ` +
                                                `${instanceOfATM} is created!`,
                                              );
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
                        }
                      } else {
                        console.error(`Can't get the distributive.json content from repo!`);
                      }
                    } else {
                      console.error(`Can't get the distributive.json info from repo!`);
                    }
                  }
                })
                .catch((error) => {
                  console.error(`Error getting distributive.json info from repo: ${error}`);
                });
            } else {
              console.error(`Can't get the tag "${tagString || 'latest'}" from repo!`);
            }
          } else {
            console.error(`Can't get the tags list from repo!`);
          }
        }
      })
      .catch((error) => {
        console.error(`Error getting tags lists from repo: ${error}`);
      });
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
