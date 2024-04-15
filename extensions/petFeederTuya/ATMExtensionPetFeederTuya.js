/**
 * Script Name: ATM Extension Pet Feeder Tuya
 * Version: 1.1.0
 * Created Date: 2024-02-19
 * Last Updated: 2024-04-15
 * Author: Peter Voronov
 * Type: Extension for Auto Telegram Menu script.
 * Extension type: `attributes`.
 * `Buttons`:
 *  - `schedule` - to control the Pet Feeder schedule.
 *  - `manualFeed` - to control the manual feeding.
 * `Attributes`:
 *  - `schedule` - to show the Pet Feeder schedule.
 * Description:  To provide additional `buttons` and `attributes` to the Auto Telegram Menu script to control
 * the Tuya Pet Feeders.
 * Prerequisites:
 *  - The Auto Telegram Menu script should be installed.
 *  - The Tuya ioBroker adapter should be installed and configured.
 *  - The Tuya Pet Feeder should be added to the Tuya adapter.
 *  - The Tuya Pet Feeder should be configured to work with the Tuya adapter.
 *  - The Tuya Pet Feeder should be added to the Auto Telegram Menu script.
 *     I.e. the appropriate enums should be created and assigned to objects related to the Pet Feeder in the ioBroker.
 *     Additionally the appropriate `function` and `destination` enums should be enabled in the Auto Telegram Menu
 *     script, and properly configured.
 * If all this is done, it will enable possibility to assign this `extension` to the appropriate `function` in the Auto
 * Telegram Menu script.
 * And enable the two `buttons` and one `attribute` in the menu to control the Pet Feeder schedule and manual feeding.
 */

/**
 * This function is used to hide equal names of sub functions from other scripts.
 */
function autoTelegramMenuExtensionPetFeeder() {
  let extensionsInitCommand = 'autoTelegramMenuExtensionsInit',
    extensionsRegisterCommand = 'autoTelegramMenuExtensionsRegister',
    _extensionsGetCachedStateCommand = 'autoTelegramMenuExtensionsGetCachedState',
    _extensionsSetCachedStateCommand = 'autoTelegramMenuExtensionsSetCachedState',
    _extensionsSendFileCommand = 'autoTelegramMenuExtensionsSendFile',
    _extensionsSendImageCommand = 'autoTelegramMenuExtensionsSendImage',
    _extensionsSendAlertToTelegramCommand = 'autoTelegramMenuExtensionsSendAlertToTelegram',
    instanceOfATM = '';
  const extensionsTimeout = 500,
    extensionId = 'petFeederTuya',
    extensionRepository = {
      url: 'https://github.com/PeterVoronov/ioBrokerTelegramMenuScript',
      branch: 'v0.9.5-dev',
      baseFolder: `/extensions/${extensionId}`,
      scriptName: 'ATMExtensionPetFeederTuya.js',
      localesFolder: `/extensions/${extensionId}/locales`,
    },
    idAttributes = 'attributes',
    idSchedule = 'schedule',
    idManualFeed = 'manualFeed',
    extensionAttributes = {
      [idSchedule]: {
        asButton: true,
        asAttribute: true,
        icon: '🕒',
      },
      [idManualFeed]: {
        asButton: true,
        asAttribute: false,
        icon: '🍖',
      },
    },
    extensionInfo = {
      id: extensionId,
      type: 'attributes',
      icon: '🐈',
      options: {
        attributes: extensionAttributes,
        repository: extensionRepository,
        stateAssignment: 'exact',
      },
      scriptName: scriptName,
      translationsKeys: [
        `${extensionId}`,
        `${idSchedule}`,
        'enabled',
        'time',
        'weekdays',
        'portion',
        'delete',
        'add',
        'save',
        `${idManualFeed}`,
        'manualFeedCurrent',
        'manualFeedCustom',
      ],
    },
    scheduleTemplate = {
      enabled: false,
      time: '00:00',
      weekdays: [],
      portion: 1,
    };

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
          _extensionsSendAlertToTelegramCommand = defaultsATM.extensionsSendAlertToTelegramCommand;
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
   */
  function extensionInit(messageId = extensionsRegisterCommand, timeout = extensionsTimeout) {
    messageTo(messageId, extensionInfo, {timeout: timeout}, (result) => {
      if (!result.success) {
        console.warn(`Error to register ${extensionId} - ${result.error}`);
      }
    });
  }

  /**
   * This function is used to decode the schedule Tuya "coded" string to the array of objects.
   * @param {string} value - The schedule string.
   * @returns {object[]} The array of schedule items.
   */
  function scheduleDecode(value) {
    const itemLength = 5,
      schedule = [],
      scheduleSwitchCodes = [String.fromCharCode(0x00), String.fromCharCode(0x01)],
      isScheduleDecoded = (value) => scheduleSwitchCodes.reduce((a, b) => a || value.includes(b), false);
    let scheduleString = value,
      scheduleStringLength = scheduleString.length;
    if (!isScheduleDecoded(scheduleString) || scheduleStringLength % itemLength !== 0) {
      // @ts-ignore
      scheduleString = Buffer.from(scheduleString, 'base64').toString('ascii');
      scheduleStringLength = scheduleString.length;
    }
    if (scheduleStringLength === 0 || (isScheduleDecoded(scheduleString) && scheduleStringLength % itemLength === 0)) {
      const scheduleByteArray = scheduleString.split('').map((char) => char.charCodeAt(0));
      if (scheduleByteArray.length % itemLength === 0) {
        while (scheduleByteArray.length > 0) {
          const scheduleItem = scheduleByteArray.splice(0, itemLength),
            days = scheduleItem[0],
            daysOfWeek = [];
          for (let bit = 7; bit > -1; --bit) {
            if (bit < 7) daysOfWeek.push(0x01 & (days >> bit));
          }
          schedule.push({
            enabled: scheduleItem[4] === 1,
            time:
              `${scheduleItem[1] > 9 ? '' : '0'}${scheduleItem[1]}:` +
              `${scheduleItem[2] > 9 ? '' : '0'}${scheduleItem[2]}`,
            weekdays: daysOfWeek.map((day, index) => (day === 0 ? 0 : index + 1)).filter((day) => day > 0),
            portion: scheduleItem[3],
          });
        }
      }
    }
    return schedule;
  }

  /**
   * This function is used to encode the array of schedule items to the Tuya "coded" string.
   * @param {object[]} schedule - The array of schedule items.
   * @returns {string} The schedule string.
   */
  function scheduleEncode(schedule) {
    const scheduleByteArray = [];
    schedule.forEach((scheduleItem) => {
      const weekdays = new Array(7).fill(0).map((_, index) => (scheduleItem.weekdays.includes(index + 1) ? 1 : 0));
      let days = 0;
      weekdays.forEach((day, index) => {
        days |= day << (6 - index);
      });
      scheduleByteArray.push(
        days,
        ...scheduleItem.time.split(':').map((timeItem) => Number(timeItem)),
        scheduleItem.portion,
        scheduleItem.enabled ? 1 : 0,
      );
    });
    // @ts-ignore
    return Buffer.from(scheduleByteArray).toString('base64');
  }

  /**
   * This function is used to convert the schedule array to the array of "text" values which can be converted
   * by "main" script to the menu text.
   * @param {object[]} schedule - The array of schedule items.
   * @param {object} translations - The translations object.
   * @param {string} prefix - The prefix for the text values.
   * @returns {object[]} The array of "text" values.
   */
  function scheduleToTextValues(schedule, translations, prefix = '') {
    const result = [];
    schedule.forEach((item) => {
      result.push(
        {
          label: `${prefix}${item.time}`,
          value: item.enabled,
        },
        {
          label: ` ${prefix}${translations.weekdays}`,
          value: item.weekdays,
          convert: `weekdays`,
        },
        {
          label: ` ${prefix}${translations.portion}`,
          value: item.portion,
        },
      );
    });
    return result;
  }

  /**
   * This function is used to identify is schedule item has enough data to be enabled.
   * @param {object} item - The schedule item.
   * @returns {boolean} The result.
   **/
  function isItemCanBeEnabled(item) {
    return !(
      item.time === undefined ||
      item.time === '' ||
      !Array.isArray(item.weekdays) ||
      item.weekdays.length === 0 ||
      item.portion === undefined ||
      item.portion === 0
    );
  }

  /** This function is used to compare is two schedules are equal.
   * @param {object[]} schedule1 - The first schedule.
   * @param {object[]} schedule2 - The second schedule.
   * @returns {boolean} The result.
   **/
  function isSchedulesAreEqual(schedule1, schedule2) {
    if (schedule1.length !== schedule2.length) return false;
    return schedule1.every((item1) => {
      const item2 = schedule2.find((item) => item.time === item1.time);
      if (item2 === undefined) return false;
      return (
        item1.portion === item2.portion &&
        item1.enabled === item2.enabled &&
        item1.weekdays.length === item2.weekdays.length &&
        item1.weekdays.every((day1, dayIndex) => day1 === item2.weekdays[dayIndex])
      );
    });
  }


  /** This function is used to process the request message from "main" script.
   * @param {object} parameters - The parameters object.
   * @param {function} callback - The callback function.
   * @returns {void} The result of the processing.
   **/
  function processRequest(parameters, callback) {
    const {id, data, translations} = parameters,
      options = data.options || {},
      {device, state, stateValue, index, valueOptions, icons} = options;
    switch (id) {
      case `${extensionId}#${idSchedule}`: {
        if (typeof device === 'string' && typeof state === 'string' && typeof stateValue === 'string') {
          const valueInterim = valueOptions?.externalValueInterim,
            scheduleOriginal = scheduleDecode(stateValue),
            schedule = valueInterim !== undefined ? valueInterim : scheduleOriginal,
            iconOn = icons?.[0] || '✅',
            iconOff = icons?.[1] || '❌',
            messageToId = `${extensionId}#schedule`;
          const isChanged = valueInterim !== undefined && !isSchedulesAreEqual(scheduleOriginal, schedule),
            menuItem = {...data};
          menuItem.options = options;
          menuItem.submenu = new Array();
          if (typeof index !== 'number') {
            const itemOptions = {
              ...options,
              valueOptions: {
                ...options.valueOptions,
                externalValueType: 'array#object',
                externalValueId: menuItem.index,
                externalObjectTemplate: scheduleTemplate,
              },
            };
            menuItem.options = {
              ...options,
              valueOptions: {
                ...options.valueOptions,
                externalValue: schedule,
                externalValueType: 'array#object',
                externalValueId: menuItem.index,
              },
            };
            menuItem.id = idSchedule;
            menuItem.textValues = [];
            schedule.forEach((item, index) => {
              item.enabled = item.enabled && isItemCanBeEnabled(item);
              const textValues = scheduleToTextValues([item], translations);
              menuItem.textValues.push(...textValues);
              menuItem.submenu.push({
                name: `${item.time}`,
                id: `${index}`,
                extensionId: extensionId,
                group: idSchedule,
                icon: item.enabled ? iconOn : iconOff,
                textValues: textValues,
                options: {
                  ...itemOptions,
                  index: index,
                },
                submenu: messageToId,
              });
            });
            menuItem.submenu.push({
              name: translations.add,
              id: 'add',
              extensionId: extensionId,
              icon: icons.add,
              group: 'add',
              type: 'internalMenuItem',
              command: 'editValue',
              timeTemplate: 'hm',
              options: {
                ...itemOptions,
                mode: 'add',
                index: schedule.length,
                item: 'time',
                value: undefined,
                valueOptions: {
                  ...itemOptions.valueOptions,
                  type: 'string',
                  subType: 'time',
                },
              },
              submenu: [],
            });
            if (isChanged) {
              menuItem.submenu.push({
                name: translations.save,
                id: `schedule#save`,
                extensionId: extensionId,
                icon: icons.save,
                group: 'save',
                type: 'internalMenuItem',
                command: 'setStateValue',
                options: {
                  ...options,
                  mode: 'save',
                  value: scheduleEncode([...valueInterim].sort((a, b) => a.time.localeCompare(b.time))),
                  valueText: [...valueInterim]
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((item) => `${item.time}(${item.portion})${item.enabled ? iconOn : iconOff}`)
                    .join(','),
                },
                submenu: [],
              });
            }
          } else if (index < schedule.length) {
            const item = schedule[index],
              itemOptions = {
                ...options,
                index: index,
              };
            item.enabled = item.enabled && isItemCanBeEnabled(item);
            menuItem.submenu = [
              {
                name: translations.enabled,
                icon: item.enabled ? iconOn : iconOff,
                id: 'enabled',
                extensionId: extensionId,
                type: 'internalMenuItem',
                command: 'editValue',
                group: 'enabled',
                options: {
                  ...itemOptions,
                  item: 'enabled',
                  value: item.enabled === undefined ? false : item.enabled,
                  valueOptions: {
                    ...itemOptions.valueOptions,
                    type: 'boolean',
                  },
                },
                submenu: [],
              },
              {
                name: translations.time,
                id: 'time',
                extensionId: extensionId,
                icon: '',
                type: 'internalMenuItem',
                command: 'editValue',
                group: 'timeAndWeekdays',
                options: {
                  ...itemOptions,
                  item: 'time',
                  value: item.time === undefined ? '00:00' : item.time,
                  timeTemplate: 'hm',
                  valueOptions: {
                    ...itemOptions.valueOptions,
                    showValue: true,
                    type: 'string',
                    subType: 'time',
                  },
                },
                submenu: [],
              },
              {
                name: translations.weekdays,
                id: 'weekdays',
                extensionId: extensionId,
                icon: '',
                type: 'internalMenuItem',
                command: 'editValue',
                group: 'timeAndWeekdays',
                options: {
                  ...itemOptions,
                  item: 'weekdays',
                  value: item.weekdays === undefined ? [] : item.weekdays,
                  valueOptions: {
                    ...itemOptions.valueOptions,
                    showValue: true,
                    type: 'array',
                    subType: 'weekdays',
                  },
                },
                submenu: [],
              },
              {
                name: translations.portion,
                id: 'portion',
                extensionId: extensionId,
                icon: '',
                type: 'internalMenuItem',
                command: 'editValue',
                group: 'portion',
                options: {
                  ...itemOptions,
                  item: 'portion',
                  value: item.portion === undefined ? 1 : item.portion,
                  valueOptions: {
                    ...itemOptions.valueOptions,
                    type: 'number',
                    min: 1,
                    max: 40,
                    step: 1,
                    showValue: true,
                  },
                },
                submenu: [],
              },
              {
                name: translations.delete,
                id: 'delete',
                extensionId: extensionId,
                icon: icons.delete,
                group: 'delete',
                type: 'internalMenuItem',
                command: 'deleteItem',
                options: {
                  ...itemOptions,
                  mode: 'delete',
                },
                submenu: [],
              },
            ];
          }
          callback({...menuItem});
        }
        break;
      }

      case `${extensionId}#${idManualFeed}`: {
        if (typeof device === 'string' && typeof state === 'string' && typeof stateValue === 'number') {
          const menuItem = {...data};
          menuItem.id = idManualFeed;
          menuItem.submenu = [
            {
              name: translations.manualFeedCurrent,
              type: 'internalMenuItem',
              command: 'setStateValue',
              extensionId: extensionId,
              id: 'current',
              options: {
                ...options,
                valueOptions: {
                  ...valueOptions,
                  showValue: true,
                },
              },
              submenu: [],
            },
            {
              name: translations.manualFeedCustom,
              type: 'internalMenuItem',
              command: 'editStateValue',
              extensionId: extensionId,
              id: 'custom',
              options: {
                ...options,
                valueOptions: {
                  ...valueOptions,
                  type: 'number',
                  min: 1,
                  max: 40,
                  step: 1,
                  showValue: true,
                },
              },
              submenu: [],
            },
          ];
          callback({...menuItem});
        }
        break;
      }

      case `${extensionId}#${idAttributes}`: {
        if (typeof data === 'object') {
          Object.keys(data).forEach((itemId) => {
            const attribute = data[itemId],
              itemExtensionId = attribute.extensionId,
              attributeId = attribute.extensionAttributeId;
            if (itemExtensionId === extensionId) {
              attribute.valueText = [];
              if (extensionAttributes?.[attributeId]?.asAttribute === true) {
                switch (attributeId) {
                  case idSchedule: {
                    if (typeof attribute?.value === 'string' && attribute?.value !== 'undefined') {
                      const schedule = scheduleDecode(attribute?.value);
                      attribute.valueText.push({
                        label: translations[idSchedule] + ':',
                        value: '',
                      });
                      attribute.valueText.push(...scheduleToTextValues(schedule, translations, '  '));
                    }
                    break;
                  }
                  default: {
                    break;
                  }
                }
              }
            }
          });
        }
        callback(data);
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
     * Register the reaction on the request to process the "schedule" `button` item/sub-items from the "main" script.
     **/
    onMessage(`${instanceOfATM}_${extensionId}#${idSchedule}`, processRequest);

    /**
     * Register the reaction on the request to process the "manualFeed" `button` item/sub-items from "main" script.
     **/
    onMessage(`${instanceOfATM}_${extensionId}#${idManualFeed}`, processRequest);

    /**
     * Register the reaction to the request to process all related `attributes` from the "main" script.
     **/
    onMessage(`${instanceOfATM}_${extensionId}#${idAttributes}`, processRequest);


    extensionInit();
  } else {
    console.error(`Can't load defaults for the Auto Telegram Menu script instance! Extension will be stopped!`);
    // @ts-ignore
    stopScript();
  }

}

console.log(`Script is ${scriptName} on instance ${instance}`);
autoTelegramMenuExtensionPetFeeder();
