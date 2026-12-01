/**
 * Script Name: ATM Extension Marstek Cloud
 * Version: 1.0.1
 * Main Script Version: 0.9.5
 * Downgradable To: 1.0.0
 * Created Date: 2026-12-01
 * Last Updated: 2026-12-01
 * Author: Peter Voronov
 * Type: Extension for Auto Telegram Menu script.
 * Extension type: function
 * Description: This script is an extension for Auto Telegram Menu script. It shows the data of the Marstek batteries
 * (Venus, B2500, Jupiter), read by the ioBroker marstek-cloud adapter through the Marstek cloud, as appropriate
 * submenu of the "main" script:
 *  - list of the batteries of all running instances of the marstek-cloud adapter;
 *  - overview of each battery: state of charge, power values, working status and mode;
 *  - details: status, energy counters, BMS (with cell voltages), time schedule and device information;
 *  - request of the fresh data from the battery (the `control.refresh` button of the adapter).
 * The adapter is read-only, so the extension is read-only too: it never changes a battery setting.
 * Description Short: This script is an extension for Auto Telegram Menu script to show Marstek batteries data from the Marstek cloud.
 * Prerequisites:
 *  - Auto Telegram Menu script should be installed.
 *  - ioBroker marstek-cloud adapter should be installed and configured.
 * If all this is done and extensions is enabled and configured under appropriate menu of "main" script, and the
 * provided `function` is enabled in the Functions menu, then you can use this extension to monitor the batteries.
 */

/**
 * This function is used to hide equal names of sub functions from other scripts.
 */
function autoTelegramMenuExtensionMarstekCloud() {
  let extensionsInitCommand = 'autoTelegramMenuExtensionsInit',
    extensionsRegisterCommand = 'autoTelegramMenuExtensionsRegister',
    _extensionsGetCachedStateCommand = 'autoTelegramMenuExtensionsGetCachedState',
    _extensionsSetCachedStateCommand = 'autoTelegramMenuExtensionsSetCachedState',
    _extensionsSendFileCommand = 'autoTelegramMenuExtensionsSendFile',
    _extensionsSendImageCommand = 'autoTelegramMenuExtensionsSendImage',
    _extensionsSendAlertToTelegramCommand = 'autoTelegramMenuExtensionsSendAlertToTelegram',
    instanceOfATM = '';
  const extensionsTimeout = 500,
    extensionId = 'marstekCloud',
    extensionType = 'function',
    extensionIcon = '🔋',
    extensionMenuId = 'marstekCloudMenu',
    extensionCommandRefresh = 'marstekCloudRefresh',
    adapterPrefix = 'marstek-cloud',
    sectionOverview = 'overview',
    sectionStatus = 'status',
    sectionEnergy = 'energy',
    sectionBms = 'bms',
    sectionCells = 'cells',
    sectionSchedule = 'schedule',
    sectionInfo = 'info',
    /**
     * The states to show on each page, as `channel.state` relative to the device object of the adapter.
     * The leaf of the id is used as a translation key for the label. States which are not exists are skipped,
     * as the adapter creates them only on the first reply from the battery.
     **/
    sectionsStates = {
      [sectionOverview]: [
        'info.responding',
        'info.cloudOnline',
        'info.lastUpdate',
        'status.soc',
        'status.batteryPower',
        'status.gridPower',
        'status.acPower',
        'status.workingStatus',
        'status.workMode',
      ],
      [sectionStatus]: [
        'status.soh',
        'status.batteryEnergy',
        'status.batteryStatus',
        'status.autoModeSwitch',
        'status.ctStatus',
        'status.ctType',
        'status.phase',
        'status.rechargeMode',
        'status.maxChargePower',
        'status.maxDischargePower',
        'status.depthOfDischarge',
        'status.powerVersion',
        'status.backupEnabled',
        'status.peakShaving',
        'status.peakShavingPower',
        'status.surplusFeedIn',
        'status.parallelMode',
        'status.errorCode',
        'status.warningCode',
        'status.mpptErrorCode',
      ],
      [sectionEnergy]: [
        'status.chargedToday',
        'status.dischargedToday',
        'status.pvToday',
        'status.chargedMonth',
        'status.dischargedMonth',
        'status.pvMonth',
        'status.totalCharged',
        'status.totalDischarged',
      ],
      [sectionBms]: [
        'bms.soc',
        'bms.soh',
        'bms.voltage',
        'bms.current',
        'bms.temperature',
        'bms.temperatureMot',
        'bms.temperature1',
        'bms.temperature2',
        'bms.temperature3',
        'bms.temperature4',
        'bms.chargeVoltage',
        'bms.cellMin',
        'bms.cellMax',
        'bms.cellDiff',
        'bms.errorCode',
        'bms.warningCode',
      ],
      [sectionCells]: Array.from({length: 16}, (_, index) => `bms.cell${String(index + 1).padStart(2, '0')}`),
      [sectionInfo]: [
        'info.name',
        'info.type',
        'info.firmware',
        'info.mac',
        'info.broker',
        'info.cloudOnline',
        'info.responding',
        'info.lastSeen',
        'info.lastUpdate',
        'status.firmwareControl',
        'status.firmwareBms',
        'status.firmwareComms',
        'status.firmwareInverter',
        'status.firmwareMppt',
        'status.wifiName',
        'status.wifiSignal',
        'status.localApi',
        'status.localApiPort',
      ],
    },
    sectionsIcons = {
      [sectionStatus]: '📊',
      [sectionEnergy]: '⚡',
      [sectionBms]: '🔋',
      [sectionCells]: '🧪',
      [sectionSchedule]: '🕒',
      [sectionInfo]: 'ℹ️',
    },
    /**
     * The max length of the value text, to leave a space for the label on the line. The "main" script cuts the label,
     * if the line is longer than configured (min 20 chars), and doesn't wrap the value.
     **/
    valueLengthMax = 16,
    scheduleSlotsCount = 10,
    scheduleSlotRegExp = /^(\d{2}:\d{2})-(\d{2}:\d{2}) days=(\d+) power=(-?\d+) W (enabled|disabled)$/,
    stateLabelsKeys = [
      ...new Set(
        Object.values(sectionsStates)
          .flat()
          .map((stateId) => stateId.split('.').pop()),
      ),
    ],
    extensionInfo = {
      id: extensionId,
      type: extensionType,
      nameTranslationId: 'MarstekCloud',
      icon: extensionIcon,
      options: {
        state: extensionMenuId,
      },
      scriptName: scriptName,
      translationsKeys: [
        `${extensionId}`,
        'MarstekCloud',
        'NoDevices',
        'NoData',
        'NotResponding',
        `${sectionStatus}Section`,
        `${sectionEnergy}Section`,
        `${sectionBms}Section`,
        `${sectionCells}Section`,
        `${sectionSchedule}Section`,
        `${sectionInfo}Section`,
        'NoSchedule',
        'weekdays',
        'power',
        'Refresh',
        'DeviceNotFound',
        'WrongCommandOptions',
        ...stateLabelsKeys,
      ],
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
      console.error(
        `Script runs from the wrong location - root of scripts "store"!` +
          `Please run the ATMInstaller script from the any folder!`,
      );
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
  function extensionInit(messageId = extensionsRegisterCommand, timeout = extensionsTimeout) {
    messageTo(messageId, extensionInfo, {timeout: timeout}, (result) => {
      if (!result.success) {
        console.warn(`Error to register ${extensionId} - ${result.error}`);
      }
    });
  }

  /**
   * This function is used to get the list of the devices of all instances of the marstek-cloud adapter.
   * @returns {object[]} The array of objects like {deviceId: 'marstek-cloud.0.xxx', name: '...'}.
   **/
  function devicesGet() {
    const devices = [];
    // @ts-ignore
    $(`state[id=${adapterPrefix}.*.info.deviceId]`).each((stateId) => {
      const deviceId = stateId.split('.').slice(0, -2).join('.'),
        name = getState(`${deviceId}.info.name`)?.val;
      devices.push({deviceId, name: typeof name === 'string' && name.length ? name : deviceId.split('.').pop()});
    });
    return devices.sort((a, b) => a.name.localeCompare(b.name) || a.deviceId.localeCompare(b.deviceId));
  }

  /**
   * This function is used to check, is the device id belongs to the marstek-cloud adapter and exists.
   * @param {any} deviceId - The device id, like 'marstek-cloud.0.xxx'.
   * @returns {boolean} The result of the check.
   **/
  function isDeviceValid(deviceId) {
    return (
      typeof deviceId === 'string' &&
      deviceId.startsWith(`${adapterPrefix}.`) &&
      deviceId.split('.').length === 3 &&
      existsState(`${deviceId}.info.deviceId`)
    );
  }

  /**
   * This function is used to get the raw value of the device state.
   * @param {string} deviceId - The device id.
   * @param {string} stateId - The state id relative to the device.
   * @returns {any} The value or `undefined`, if the state is not exists.
   **/
  function stateValueGet(deviceId, stateId) {
    const fullId = `${deviceId}.${stateId}`;
    return existsState(fullId) ? getState(fullId)?.val : undefined;
  }

  /**
   * This function is used to limit the length of the value text by `valueLengthMax`.
   * @param {string} text - The value text.
   * @returns {string} The text, cut with the ellipsis, if it is longer than `valueLengthMax`.
   **/
  function valueTextLimit(text) {
    return text.length > valueLengthMax ? `${text.slice(0, valueLengthMax - 1)}…` : text;
  }

  /**
   * This function is used to get the device state value prepared to be shown in the menu.
   * Booleans are returned as is (the "main" script converts them to icons), numbers are returned with units,
   * values with `common.states` are returned as appropriate text, timestamps as a date and time.
   * The text values are limited by `valueLengthMax`.
   * @param {string} deviceId - The device id.
   * @param {string} stateId - The state id relative to the device.
   * @returns {any} The value or `undefined`, if the state is not exists.
   **/
  function stateValueFormatted(deviceId, stateId) {
    const fullId = `${deviceId}.${stateId}`;
    if (!existsState(fullId)) return undefined;
    const value = getState(fullId)?.val,
      common = getObject(fullId)?.common || {};
    if (value === null || value === undefined || value === '') return '-';
    if (common.type === 'boolean') return value === true || value === 'true';
    if (typeof common.states === 'object' && common.states !== null && common.states[value] !== undefined) {
      return valueTextLimit(`${common.states[value]}`);
    }
    if (common.role === 'value.time' && typeof value === 'number' && value > 0) {
      return formatDate(new Date(value), 'DD.MM hh:mm:ss');
    }
    if (typeof value === 'number' && typeof common.unit === 'string' && common.unit.length) {
      return valueTextLimit(`${value} ${common.unit}`);
    }
    return valueTextLimit(`${value}`);
  }

  /**
   * This function is used to make the list of `textValues` (label and value) for the states of a page.
   * @param {string} deviceId - The device id.
   * @param {string[]} statesIds - The states ids relative to the device.
   * @param {object} translations - The translations object.
   * @returns {object[]} The array of objects like {label: '...', value: ...}.
   **/
  function statesToTextValues(deviceId, statesIds, translations) {
    const result = [];
    statesIds.forEach((stateId) => {
      const value = stateValueFormatted(deviceId, stateId);
      if (value !== undefined) {
        const labelKey = stateId.split('.').pop();
        result.push({label: translations[labelKey] || labelKey, value: value});
      }
    });
    return result;
  }

  /**
   * This function is used to convert the Venus "cycle" bit mask to the list of weekdays (1 - Monday ... 7 - Sunday).
   * The bit 0 is considered as Monday.
   * @param {number} cycle - The bit mask.
   * @returns {number[]} The array of weekdays.
   **/
  function cycleToWeekdays(cycle) {
    const weekdays = [];
    for (let bit = 0; bit < 7; bit++) {
      if ((cycle >> bit) & 0x01) weekdays.push(bit + 1);
    }
    return weekdays;
  }

  /**
   * This function is used to make the list of `textValues` for the time schedule of a device.
   * The empty (disabled and zero length) slots are skipped.
   * @param {string} deviceId - The device id.
   * @param {object} translations - The translations object.
   * @returns {object[]} The array of objects like {label: '...', value: ..., convert: '...'}.
   **/
  function scheduleToTextValues(deviceId, translations) {
    const result = [];
    for (let slot = 0; slot < scheduleSlotsCount; slot++) {
      const value = stateValueGet(deviceId, `schedule.slot${slot}`);
      if (typeof value === 'string' && value.length) {
        const match = scheduleSlotRegExp.exec(value);
        if (match) {
          const [, timeFrom, timeTo, cycle, power, enabled] = match,
            isEnabled = enabled === 'enabled',
            weekdays = cycleToWeekdays(Number(cycle));
          if (isEnabled || timeFrom !== timeTo) {
            result.push(
              {label: `${timeFrom}-${timeTo}`, value: isEnabled},
              weekdays.length
                ? {label: ` ${translations.weekdays}`, value: weekdays, convert: 'weekdays'}
                : {label: ` ${translations.weekdays}`, value: '-'},
              {label: ` ${translations.power}`, value: `${power} W`},
            );
          }
        } else {
          result.push({label: `${slot}`, value: valueTextLimit(value)});
        }
      }
    }
    if (result.length === 0) result.push({label: translations.NoSchedule});
    return result;
  }

  /**
   * This function is used to make the button name for the device in the list of devices.
   * @param {object} device - The device object like {deviceId: 'marstek-cloud.0.xxx', name: '...'}.
   * @param {boolean} withInstance - Is the adapter instance should be added to the name.
   * @returns {string} The button name.
   **/
  function deviceButtonName(device, withInstance) {
    const soc = stateValueGet(device.deviceId, 'status.soc');
    let name = device.name;
    if (withInstance) name += ` (${device.deviceId.split('.')[1]})`;
    if (typeof soc === 'number') name += ` ${soc}%`;
    return name;
  }

  /**
   * This function is used to make the icon for the device in the list of devices.
   * @param {string} deviceId - The device id.
   * @returns {string} The icon.
   **/
  function deviceIcon(deviceId) {
    if (stateValueGet(deviceId, 'info.responding') === false || stateValueGet(deviceId, 'info.cloudOnline') === false) {
      return '⚠️';
    }
    switch (stateValueGet(deviceId, 'status.workingStatus')) {
      case 2:
        return '🔌';
      case 3:
        return '⚡';
      default:
        return extensionIcon;
    }
  }

  /**
   * This function is used to make the menu item for the section page of the device.
   * @param {string} section - The section id.
   * @param {object} options - The options of the device menu item.
   * @param {object} translations - The translations object.
   * @returns {object} The menu item.
   **/
  function sectionMenuItem(section, options, translations) {
    return {
      id: section,
      name: translations[`${section}Section`] || section,
      icon: sectionsIcons[section],
      extensionId: extensionId,
      options: {...options, section: section},
      submenu: extensionMenuId,
    };
  }

  /** This function is used to process the menu draw request message from "main" script.
   * @param {object} parameters - The parameters object.
   * @param {function} callback - The callback function.
   * @returns {void} The result of the processing.
   **/
  function processMenuItem(parameters, callback) {
    const {id, translations} = parameters;
    let data = parameters.data;
    if (id !== extensionMenuId || typeof data !== 'object' || data === null) {
      callback({...(typeof data === 'object' ? data : {}), submenu: []});
      return;
    }
    const options = data.options || {},
      {device, section} = options;
    data.submenu = [];
    if (device === undefined) {
      const devices = devicesGet(),
        instances = new Set(devices.map((item) => item.deviceId.split('.')[1]));
      if (devices.length === 0) {
        data.textValues = [{label: translations.NoDevices}];
      }
      devices.forEach((item) => {
        data.submenu.push({
          id: item.deviceId.replace(/\W/g, '_'),
          name: deviceButtonName(item, instances.size > 1),
          icon: deviceIcon(item.deviceId),
          extensionId: extensionId,
          options: {...options, device: item.deviceId, section: sectionOverview},
          submenu: extensionMenuId,
        });
      });
    } else if (!isDeviceValid(device)) {
      data.textValues = [{label: translations.DeviceNotFound}];
    } else {
      const deviceOptions = {...options, device: device};
      switch (section) {
        case sectionStatus:
        case sectionEnergy:
        case sectionCells:
        case sectionInfo: {
          data.textValues = statesToTextValues(device, sectionsStates[section], translations);
          break;
        }
        case sectionBms: {
          data.textValues = statesToTextValues(device, sectionsStates[section], translations);
          if (sectionsStates[sectionCells].some((stateId) => stateValueGet(device, stateId) !== undefined)) {
            data.submenu.push(sectionMenuItem(sectionCells, deviceOptions, translations));
          }
          break;
        }
        case sectionSchedule: {
          data.textValues = scheduleToTextValues(device, translations);
          break;
        }
        default: {
          data.textValues = statesToTextValues(device, sectionsStates[sectionOverview], translations);
          if (stateValueGet(device, 'info.responding') === false) {
            data.textValues.unshift({label: `⚠️ ${translations.NotResponding}`});
          }
          [sectionStatus, sectionEnergy, sectionBms, sectionSchedule, sectionInfo].forEach((item) =>
            data.submenu.push(sectionMenuItem(item, deviceOptions, translations)),
          );
          data.submenu.push({
            id: 'refresh',
            name: translations.Refresh,
            icon: '🔄',
            group: 'refresh',
            extensionId: extensionId,
            extensionCommandId: extensionCommandRefresh,
            options: deviceOptions,
            submenu: [],
          });
          break;
        }
      }
      if (data.textValues.length === 0) data.textValues = [{label: translations.NoData}];
    }
    callback(data);
  }

  /** This function is used to process the command to request fresh data from the battery.
   * The adapter replies asynchronously, so the result is shown on the next draw of the menu.
   * @param {object} parameters - The parameters object.
   * @param {function} callback - The callback function.
   * @returns {void} The result of the processing.
   **/
  function processRefresh(parameters, callback) {
    const {data, translations} = parameters,
      device = data?.device;
    if (data?.extensionId !== extensionId) {
      callback({success: false, data: data, error: translations.WrongCommandOptions});
    } else if (!isDeviceValid(device) || !existsState(`${device}.control.refresh`)) {
      callback({success: false, data: data, error: translations.DeviceNotFound});
    } else {
      setState(`${device}.control.refresh`, true, false, (error) => {
        if (error) {
          console.warn(`Can't request refresh for ${device}: ${JSON.stringify(error)}`);
          callback({success: false, data: data, error: `${error}`});
        } else {
          callback({success: true, data: data, error: ''});
        }
      });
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
    onMessage(`${instanceOfATM}_${extensionMenuId}`, processMenuItem);

    /**
     * Register the reaction on the extension command to request fresh data from the battery.
     **/
    onMessage(`${instanceOfATM}_${extensionCommandRefresh}`, processRefresh);

    extensionInit();
  } else {
    console.error(`Can't load defaults for the Auto Telegram Menu script instance! Extension will be stopped!`);
    // @ts-ignore
    stopScript();
  }
}

console.log(`Script is ${scriptName} on instance ${instance}`);
autoTelegramMenuExtensionMarstekCloud();
