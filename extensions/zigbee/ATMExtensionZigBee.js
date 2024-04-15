/**
 * Script Name: ATM Extension ZigBee
 * Version: 1.1.0
 * Created Date: 2023-02-29
 * Last Updated: 2024-04-15
 * Author: Peter Voronov
 * Type: Extension for Auto Telegram Menu script.
 * Extension type: function
 * Description: This script is an extension for Auto Telegram Menu script. It allows to manage ioBroker ZigBee adapter.
 * Prerequisites:
 *  - Auto Telegram Menu script should be installed.
 *  - ioBroker ZigBee adapter should be installed and configured.
 * If all this is done and extensions is enabled and configured under appropriate menu of "main" script, then you can
 * use this extension to initiate pairing for any working instance of the ioBroker ZigBee adapter.
 */

/**
 * This function is used to hide equal names of sub functions from other scripts.
 */
function autoTelegramMenuExtensionZigBee() {
  let extensionsInitCommand = 'autoTelegramMenuExtensionsInit',
    extensionsRegisterCommand = 'autoTelegramMenuExtensionsRegister',
    _extensionsGetCachedStateCommand = 'autoTelegramMenuExtensionsGetCachedState',
    _extensionsSetCachedStateCommand = 'autoTelegramMenuExtensionsSetCachedState',
    _extensionsSendFileCommand = 'autoTelegramMenuExtensionsSendFile',
    _extensionsSendImageCommand = 'autoTelegramMenuExtensionsSendImage',
    extensionsSendAlertToTelegramCommand = 'autoTelegramMenuExtensionsSendAlertToTelegram',
    instanceOfATM = '';
  const extensionsTimeout = 500,
    extensionId = 'zigbee',
    extensionMenuId = 'zigbeeManageMenu',
    extensionRepository = {
      url: 'https://github.com/PeterVoronov/ioBrokerTelegramMenuScript',
      branch: 'v0.9.5-dev',
      baseFolder: `/extensions/${extensionId}`,
      scriptName: 'ATMExtensionZigBee.js',
      localesFolder: `/extensions/${extensionId}/locales`,
    },
    extensionInfo = {
      id: extensionId,
      nameTranslationId: 'ZigBee',
      icon: '⚡',
      type: 'function',
      options: {
        state: extensionMenuId,
        repository: extensionRepository,
      },
      scriptName: scriptName,
      translationsKeys: [
        [extensionId],
        'ZigBee',
        'PairDevices',
        'PairingCantBeStarted',
        'PairingStarted',
        'PairingFinished',
        'PairingIsAlreadyStarted',
        'WrongCommandOptions',
        'DeviceIsNotConnected',
      ],
    },
    _stateSuffixPairingMode = '.info.pairingMode',
    adapterPrefix = 'zigbee',
    adapterCommandPairingStart = 'letsPairing',
    adapterResponsePairingStarted = 'Start pairing!',
    stateSuffixInfoConnection = '.info.connection',
    stateSuffixPairingMessage = '.info.pairingMessage',
    stateSuffixPairingCountdown = '.info.pairingCountdown',
    zigbeePairingLogMessageRegExp = new RegExp(/^[^:]+:\s+\d+$/);

  /**
   * This function is used to send message to appropriate user via Auto Telegram Menu script.
   * @param {string} user - The user object.
   * @param {string} extensionId - The extension id.
   * @param {string} message - The message to send.
   **/
  function sendAlertToTelegram(user, extensionId, message) {
    messageTo(
      extensionsSendAlertToTelegramCommand,
      {user: user, id: extensionId, alertMessage: message},
      {timeout: extensionsTimeout},
      (result, ..._other) => {
        if (result?.success !== true) {
          console.warn(`Message not sent. Result = ${JSON.stringify(result)}, other = ${JSON.stringify(_other)}`);
        }
      },
    );
  }

  /** This function is used to load defaults for the Auto Telegram Menu script instance.
   * @returns {boolean} The result of the loading.
   **/
  function extensionDefaultsLoad() {
    const prefixATM = `0_userdata.${instance}.telegram_automenu`,
      targetScriptPrefix = scriptName.split('.').slice(0, -1).join('.'),
      targetFolder = targetScriptPrefix.replace('script.js.', '');
    instanceOfATM = targetFolder.replaceAll('.', '_');
    const defaultsATMId = `${prefixATM}.defaults.ATMInstance_${instanceOfATM}`;
    let result = false;
    if (instanceOfATM.length > 0 && existsState(defaultsATMId)) {
      const defaultsATMString = getState(defaultsATMId)?.val;
      if (typeof defaultsATMString === 'string' && defaultsATMString.length) {
        let defaultsATM;
        try {
          defaultsATM = JSON.parse(defaultsATMString);
        } catch (error) {
          console.error(`Can't parse defaultsATM from ${defaultsATMId}: ${JSON.stringify(error)}`);
        }
        if (typeof defaultsATM === 'object' && typeof defaultsATM.telegramInstance === 'number') {
          extensionsInitCommand = defaultsATM.extensionsInitCommand;
          extensionsRegisterCommand = defaultsATM.extensionsRegisterCommand;
          _extensionsGetCachedStateCommand = defaultsATM.extensionsGetCachedStateCommand;
          _extensionsSetCachedStateCommand = defaultsATM.extensionsSetCachedStateCommand;
          _extensionsSendFileCommand = defaultsATM.extensionsSendFileCommand;
          _extensionsSendImageCommand = defaultsATM.extensionsSendImageCommand;
          extensionsSendAlertToTelegramCommand = defaultsATM.extensionsSendAlertToTelegramCommand;
          result = true;
        }
      } else {
        console.error(`The defaultsATM from ${defaultsATMId} is empty!`);
      }
    } else if (instanceOfATM.length === 0) {
      console.error(`Script runs from the wrong location - root of scripts "store"!` +
        `Please run the ATMInstaller script from the any folder!`);
    } else {
      console.error(`The defaultsATMId ${defaultsATMId} not exists!`);
    }
    return result;
  }

  /**
   * This function is used to send to "main" Auto Telegram Menu script all information about the extension.
   * @param {string=} messageId - message id to which the result will be sent
   * @param {number=} timeout - timeout for the message.
   **/
  function extensionInit(messageId, timeout) {
    messageTo(
      messageId === undefined ? extensionsRegisterCommand : messageId,
      extensionInfo,
      {timeout: timeout === undefined ? extensionsTimeout : timeout},
      (result) => {
        if (!result.success) {
          console.warn(`Error to register ${extensionId} - ${result.error}`);
        }
      },
    );
  }



  /** This function is used to process the menu draw request message from "main" script.
   * @param {object} parameters - The parameters object.
   * @param {function} callback - The callback function.
   * @returns {void} The result of the processing.
   **/
  function processRequest(parameters, callback) {
    const {user, id, translations} = parameters;
    let data = parameters.data;
    switch (id) {
      case extensionMenuId: {
        if (typeof data === 'object' && data.hasOwnProperty('submenu')) {
          const options = data.options || {};
          let index = options.index;
          data.submenu = [];
          if (typeof index !== 'number') {
            index = 0;
            while (
              existsState(`${adapterPrefix}.${index}${stateSuffixInfoConnection}`) === true &&
              getState(`${adapterPrefix}.${index}${stateSuffixInfoConnection}`).val === true
            ) {
              data.submenu.push({
                name: `${translations.ZigBee}.${index}`,
                icon: extensionInfo.icon,
                id: `${index}`,
                extensionId: extensionId,
                options: {
                  ...options,
                  index: index,
                },
                submenu: `${extensionId}ManageMenu`,
              });
              index++;
            }
          } else {
            data.submenu = [
              {
                name: translations.PairDevices,
                icon: '🤝',
                extensionId: extensionId,
                extensionCommandId: 'zigbeeManageLetsPair',
                options: options,
                submenu: [],
              },
              {
                name: 'Test',
                icon: '🤝',
                extensionId: extensionId,
                extensionCommandId: 'zigbeeMessageTest',
                options: options,
                submenu: [],
              },
            ];
          }
        } else {
          if (typeof data !== 'object') data = {};
          data.submenu = [];
        }
        callback(data);
        break;
      }

      case 'zigbeeManageLetsPair': {
        if (typeof data === 'object' && data?.extensionId === extensionId) {
          const index = data.index,
            adapterId = `${adapterPrefix}.${index}`,
            statePairingCountdown = `${adapterId}${stateSuffixPairingCountdown}`,
            statePairingMessage = `${adapterId}${stateSuffixPairingMessage}`,
            stateInfoConnection = `${adapterId}${stateSuffixInfoConnection}`;
          if (
            typeof index === 'number' &&
            existsState(stateInfoConnection) === true &&
            getState(stateInfoConnection).val === true
          ) {
            if (getState(statePairingCountdown).val === 0) {
              sendTo(adapterId, adapterCommandPairingStart, {}, (result, ..._other) => {
                if (result === adapterResponsePairingStarted) {
                  unsubscribe(statePairingMessage);
                  unsubscribe(statePairingCountdown);
                  on({id: statePairingCountdown, change: 'ne'}, (object) => {
                    if (object.state.val === 0 && object.oldState.val > 0) {
                      sendAlertToTelegram(user, extensionId, `${translations.PairingFinished}`);
                      console.log(`Pairing finished!`);
                      unsubscribe(statePairingMessage);
                      unsubscribe(statePairingCountdown);
                    } else if (object.state.val > 0 && object.oldState.val === 0) {
                      sendAlertToTelegram(user, extensionId, `${translations.PairingStarted}`);
                      console.log(`Pairing started!`);
                    }
                  });
                  on({id: statePairingMessage, change: 'ne'}, (object) => {
                    const logMessage = object.state.val;
                    if (logMessage && logMessage !== undefined) {
                      if (!zigbeePairingLogMessageRegExp.test(logMessage)) {
                        sendAlertToTelegram(user, extensionId, logMessage);
                      }
                    }
                  });
                  callback({success: true, data: data, error: ''});
                } else {
                  console.warn(`Error to start pairing - ${JSON.stringify(result)}, ${JSON.stringify(_other)}!`);
                  callback({success: false, data: data, error: translations.PairingCantBeStarted});
                }
              });
            } else {
              console.warn('Pairing is already started!');
              callback({success: false, data: data, error: translations.PairingIsAlreadyStarted});
            }
          } else {
            console.warn('Device is not connected!');
            callback({success: false, data: data, error: translations.DeviceIsNotConnected});
          }
        } else {
          console.warn('Wrong command options!');
          callback({success: false, data: data, error: translations.WrongCommandOptions});
        }
        break;
      }

      default: {
        break;
      }
    }
  }

  if (extensionDefaultsLoad()) {
    /**
     * Register the reaction on the extension init message from "main" script.
     **/
    onMessage(extensionsInitCommand, ({messageId, timeout}, callback) => {
      extensionInit(messageId, timeout);
      callback({success: true});
    });

    /**
     * Register the reaction on the menu draw request message from "main" script.
     **/
    onMessage(`${instanceOfATM}_${extensionMenuId}`, processRequest);

    /**
     * Register the reaction on the extension command to start pairing on appropriate ZigBee adapter.
     **/
    onMessage(`${instanceOfATM}_zigbeeManageLetsPair`, processRequest);

    extensionInit();
  } else {
    console.error(`Can't load defaults for the Auto Telegram Menu script instance! Extension will be stopped!`);
    // @ts-ignore
    stopScript();
  }
}

console.log(`Script is ${scriptName} on instance ${instance}`);
autoTelegramMenuExtensionZigBee();
