/**
 * Script Name: ATM Installer
 * Version: 1.0.7
 * Downgradable To: 1.0.2
 * Created Date: 2024-04-12
 * Last Updated: 2024-05-15
 * Author: Peter Voronov
 * Type: Installer for Auto Telegram Menu script.
 * Distributive Type: installer
 * Distributive Id: ATMInstaller
 * Description: This script is used to prepare environment and install Auto Telegram Menu script.
 * Description Short: This script is used to install Auto Telegram Menu script.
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
      return new Promise((resolve, reject) => {
        httpGetAsync(urlParsed.href, options).then((response) => {
          if (response?.['statusCode'] >= 200 && response?.['statusCode'] < 300) {
            resolve(response);
          } else {
            reject(new Error(`Request failed with status code ${response?.['statusCode']}`));
          }
        }).catch((error) => {
          if (Object.prototype.toString.call(error) === '[object Error]') {
            reject(error); //NOSONAR
          } else {
            reject(new Error(`Request failed with error: ${error}`));
          }
        });
      });
    } else {
      const get = axios.create({
        baseURL: `${urlParsed.protocol}//${urlParsed.hostname}/`,
        timeout: 10000,
      });
      return get(urlParsed.path, options);
    }
  }

  /**
   * This function is used to parse the response to the object.
   * @param {object} response - The response to parse.
   * @returns {object} The parsed response.
   **/
  function responseToObject(response) {
    let result;
    if (typeof response === 'object' && response.data !== undefined) {
      if (typeof response.data === 'string') {
        try {
          result = JSON.parse(response.data);
        } catch (error) {
          console.error(`Can't parse the response! Error is '${error}'.`);
        }
      } else if (typeof response.data === 'object') {
        result = response;
      }
    }
    return result;
  }

  /**
   * This function is used to get the content of the file from the GitHub API response.
   * @param {string|object} response - The response from the GitHub API.
   * @param {string} fileName - The name of the file to get the content.
   * @returns {string} The content of the file.
   **/
  function githubAPIResponseToFileContent(response, fileName) {
    const fileInfo = responseToObject(response);
    if (
      typeof fileInfo === 'object' &&
      fileInfo?.name === fileName
    ) {
      if (typeof fileInfo?.content === 'string') {
        // @ts-ignore
        return Buffer.from(fileInfo.content, 'base64').toString(
          'utf8',
        );
      } else {
        console.error(`Can't get the ${fileName} content from repo!`);
      }
    } else {
      console.error(`Can't get the ${fileName} info from repo!`);
    }
    return '';
  }

  /**
   * This function is used to create the script object in the ioBroker.
   * @param {object} object - The object to create.
   * @param {string} instanceId - The script instance id.
   **/
  function createScriptObject(object, instanceId) {
    // @ts-ignore
    setObject(object._id, object, (err) => {
      if (err) {
        log(`Error creating script ${object._id}: ${err}`);
      } else {
        log(`Instance ${instanceId} of the Auto Telegram Menu script('${object._id}') is created!`);
      }
    });
  };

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
        enabled: true,
        source: `// This is a main script for Auto Telegram Menu\n` + `// It is used to start the Auto Telegram Menu\n`,
      },
      native: {},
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
        }
      }
    }
    const repositoryTagsURL = `${repositoryAPIRoot}/tags`;
    log(`Getting tags from repo: ${repositoryTagsURL}`);
    httpGetAsyncLocal(repositoryTagsURL)
      .then((response) => {
        const tagsList = responseToObject(response);
        if (Array.isArray(tagsList) === true && tagsList.length > 0 && typeof tagsList[0] === 'object') {
          let tagTarget = tagString !== '' ? tagsList.find((tag) => tag.name === tagString) : undefined;
          if (tagString === '') {
            const tagLatest = tagsList.find((tag) => tag.name === 'latest');
            if (typeof tagLatest === 'object' && tagLatest?.commit?.sha) {
              tagTarget = tagsList.find((tag) => tag.commit?.sha === tagLatest.commit.sha);
              if (typeof tagTarget === 'object' && tagTarget?.name) {
                defaultsATMData.tag = tagTarget.name;
                tagString = tagTarget.name;
                log(`The latest tag is '${tagString}'.`);
              }
            }
          } else if (typeof tagTarget === 'object' && tagTarget?.name) {
              log(`The predefined tag '${tagString}' is found.`);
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
                const distributiveContent = githubAPIResponseToFileContent(response, 'distributive.json');
                if (distributiveContent.length > 0) {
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
                      defaultsATMData['downgradableTo'] = mainScriptInfo.downgradableTo;
                      log(`Getting ${mainScriptInfo.script} from repo: ${scriptInfoURL}`);
                      httpGetAsyncLocal(scriptInfoURL, {
                        headers: {
                          Accept: 'application/vnd.github+json',
                        },
                      })
                        .then((response) => {
                          const scriptContent = githubAPIResponseToFileContent(response, mainScriptInfo.script);
                          if (scriptContent.length > 0) {
                            const defaultsATMDataString = JSON.stringify(defaultsATMData);
                            targetScriptObject.common.source = scriptContent;
                            targetScriptObject.common.name = targetScriptName;
                            targetScriptObject._id = `${targetScriptPrefix}.${targetScriptName}`;
                            if (defaultsATMStateExists) {
                              setState(defaultsATMId, defaultsATMDataString, true, (error) => {
                                if (error) {
                                  console.error(`Error updating state ${defaultsATMId}: ${error}`);
                                } else {
                                  log(
                                    `Defaults for the Auto Telegram Menu script instance ${instanceOfATM} `+
                                    `are updated!`,
                                  );
                                  createScriptObject(targetScriptObject, instanceOfATM);
                                }
                              });
                            } else {
                              createState(
                                defaultsATMId,
                                defaultsATMDataString,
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
                                    createScriptObject(targetScriptObject, instanceOfATM);
                                  }
                                },
                              );
                            }
                          }
                        })
                        .catch((error) => {
                          console.error(`Error getting script info from repo: ${error}`);
                        });
                    }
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
