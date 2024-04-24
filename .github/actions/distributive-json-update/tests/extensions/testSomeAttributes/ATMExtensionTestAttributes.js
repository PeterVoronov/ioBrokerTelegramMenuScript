/**
 * Script Name: ATM Extension Test Attributes
 * Version: 1.1.1
 * Main Script Version: 0.9.5
 * Downgradable To: 1.1.0
 * Created Date: 2023-04-24
 * Last Updated: 2024-04-24
 * Author: Peter Voronov
 * Type: Extension for Auto Telegram Menu script.
 * Extension type: function
 * Description Short: This script is a attributes extension for Auto Telegram Menu script.
 * Prerequisites:
 *  - Auto Telegram Menu script should be installed.
 * If all this is done and extensions is enabled and configured under appropriate menu of "main" script, then you can
 * use this extension.
 */

/**
 * This function is used to hide equal names of sub functions from other scripts.
 */
function autoTelegramMenuExtensionTestAttributes() {
  let extensionsInitCommand = 'autoTelegramMenuExtensionsInit',
    extensionsRegisterCommand = 'autoTelegramMenuExtensionsRegister',
    _extensionsGetCachedStateCommand = 'autoTelegramMenuExtensionsGetCachedState',
    _extensionsSetCachedStateCommand = 'autoTelegramMenuExtensionsSetCachedState',
    _extensionsSendFileCommand = 'autoTelegramMenuExtensionsSendFile',
    _extensionsSendImageCommand = 'autoTelegramMenuExtensionsSendImage',
    extensionsSendAlertToTelegramCommand = 'autoTelegramMenuExtensionsSendAlertToTelegram',
    instanceOfATM = '';
  const extensionsTimeout = 500,
    extensionId = 'testAttributes',
    extensionType = 'attributes',
    extensionIcon = '💻',
    extensionMenuId = 'testAttributesMenu',
    extensionAttributes = {
      ['attribute']: {
        asButton: true,
        asAttribute: false,
        asAttributeProperty: true,
        icon: '🌐',
      },
    },
    extensionInfo = {
      id: extensionId,
      nameTranslationId: 'TestAttributes',
      icon: extensionIcon,
      type: extensionType,
      options: {
        state: extensionMenuId,
        attributes: extensionAttributes,
        stateAssignment: 'exact',
      },
      scriptName: scriptName,
      translationsKeys: [[extensionId]],
    };
}

autoTelegramMenuExtensionTestAttributes();