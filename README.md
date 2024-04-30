# Auto Telegram Menu Script(i.e. ATM script) for [ioBroker](https://www.iobroker.net/)

Auto generated telegram bot with inline menu for the [ioBroker](https://www.iobroker.net/).

## Table of Contents
  - [The main idea](#the-main-idea)
  - [Features](#features)
  - [Distributive](#distributive)
  - [Initial configuration](#initial-configuration)
  - [Credits](#credits)

## The main idea
The main idea of this script is to automatically generate a menu for a Telegram bot. The menu is generated based on the object structure in [ioBroker](https://www.iobroker.net/). By assigning objects to appropriate [enums](https://www.iobroker.net/#en/documentation/admin/enums.md), the script can generate the upper and second levels of the menu. The script processes two types of enums for this generation: `Functions` and `Destinations`. The `Function` enum type by default, i.e. initially, is equivalent to the default `Function` enums in `ioBroker`, while the internal `Destination` enum is equivalent to the `Rooms`. In fact, any `enums` can be assigned to the internal `Functions` or `Destination`.

## Features
As an experienced programmer and document writer, I would suggest modifying the selected text as follows:

In general, each menu item under the appropriate `Function` and `Destination` represents an ioBroker device or folder with multiple attributes (inherited `state` objects). Read-only attributes are displayed as menu item descriptions, while writable attributes are displayed as buttons.

In addition to the showing the current values, for each numeric attribute with enabled history you can get an image with a graph of its historical changes, in case if the ioBroker [eCharts](https://github.com/ioBroker/ioBroker.echarts) adapter is installed and basically configured.

Furthermore, any boolean, numeric, and string value that can be converted to a numeric one or any enumerable value can be monitored for changes. This feature is called `alerts`. When enabled for a specific `state`, an `alert` will be generated upon its change, if the menu is active for the corresponding user.

This script also supports more advanced features called `triggers`. Triggers allow you to apply appropriate changes to one or multiple "target" states based on any change of a `source` state, taking into account specified `conditions` (i.e. on values on other states).

Additionally, the script supports multi-user mode, where each user can have their own alerts and configuration parameters. Access to menu items can be managed by assigning appropriate roles to users. Each role can have a set of access masks to control access to specific "Functions" and "Destinations".

Finally, the script supports `extensions`, which are separate scripts used to generate as single top-level menu items with corresponding submenus as add new buttons or menu attributes to the existing ones. Several extensions are included in the distributive, such as the [ATM Extension AccuWeather](#atm-extension-accuweather), [ATM Extension Scheduler](#atm-extension-scheduler), [ATM Extension Pet Feeder Tuya](#atm-extension-pet-feeder-tuya) and [ATM Extension ZigBee](#atm-extension-zigbee). Each extension is based on a specific ioBroker adapter and provides additional functionality.


## Distributive
### Auto Telegram Menu Main Script
There is a [AutoTelegramMenuMainScript.js](AutoTelegramMenuMainScript.js) script, which holds all functionality.
#### Installation
All installation and initial configuration is done via [ATM installer script](#atm-installer), please see appropriate part of this file. There is only two prerequisites:
 - [ioBroker Javascript Script Engine](https://github.com/ioBroker/ioBroker.javascript) has to be installed and operational;
 - [ioBroker telegram adapter](https://github.com/iobroker-community-adapters/ioBroker.telegram/) has to be installed and operational, i.e. bot is configured and at leas one user has to be configured to work with this adapter.
#### Configuration
##### Functions
##### Destinations
##### Reports
##### Language
##### Users
##### Roles
##### Updates
##### Extensions
##### Backup
##### Triggers management
##### Alerts
#### Usage
### ATM Installer
Installation and updates of the [Auto Telegram Menu Script](#auto-telegram-menu-main-script) is done via [ATM Installer script](ATMInstaller.js).
So, if you want to install the ATM Script, you have to do next steps:
 - Copy and pase the source code of the [ATMInstaller.js](ATMInstaller.js) to ioBroker script editor. Please take in account, ATM Script can work only if it installed into any `Folder`. From one side it looks like increasing complexity, but it give you possibility to have a different instances of a script per instance of the [ioBroker telegram adapter](https://github.com/iobroker-community-adapters/ioBroker.telegram/).
 - Change the code of the ATM installer by setting appropriate instance number of the ioBroker telegram adapter to work with:
 ```
 //*** Telegram adapter instance ***//
const telegramInstance = 0;
//*** Telegram adapter instance ***//
 ```
- Then run this script.
As result it has to download an appropriate version of the [Auto Telegram Menu Script](#auto-telegram-menu-main-script), initialize them to work with appropriate instance of the ioBroker telegram adapter and start it.
After this the installer will stop, and will not be directly used later at all.
#### Extensions
##### ATM Extension AccuWeather
ATM Extension AccuWeather based on [ioBroker.accuweather adapter](https://github.com/iobroker-community-adapters/ioBroker.accuweather)
##### ATM Extension Scheduler
ATM Extension Scheduler, based on [ioBroker.scheduler adapter](https://github.com/ioBroker/ioBroker.scheduler)
##### ATM Extension Pet Feeder Tuya
ATM Extension Pet Feeder Tuya, based on [ioBroker.tuya adapter](https://github.com/Apollon77/ioBroker.tuya) and specific devices.
##### ATM Extension ZigBee
ATM Extension ZigBee, based on  [ioBroker.zigbee adapter](https://github.com/ioBroker/ioBroker.zigbee) with only one function - `pairing`.

If you not plan to use the `Extensions`, you can use only one file - [AutoTelegramMenuMainScript.js](/AutoTelegramMenuMainScript.js). Otherwise I will recommend to install additional one - [autoTelegramMenuDefaults.js](/global/autoTelegramMenuDefaults.js), and put it to the [global](https://github.com/ioBroker/ioBroker.javascript/blob/master/docs/en/javascript.md#global-functions) folder of the scripts tree in ioBroker. And, for sure, it have to be installed and run before the main ATM script.
## Initial configuration
Before starting the main script (or the Defaults one) you have to configure only one parameter - the [Telegram adapter](https://github.com/iobroker-community-adapters/ioBroker.telegram) Id. No any other changes are required to start.
#### autoTelegramMenuDefaults.js
```javascript
    autoTelegramMenuTelegramAdapterInstanceId = 0,
```
or
#### AutoTelegramMenuMainScript.js
```javascript
/*************************************************/
/* Primary and only one thing to configure       */
/*************************************************/
const telegramInstance = autoTelegramMenuTelegramAdapterInstanceId ? `${autoTelegramMenuTelegramAdapterInstanceId}` :  '0';
/*************************************************/
```
Please take in account - if the [autoTelegramMenuDefaults.js](/global/autoTelegramMenuDefaults.js) is exists and running, its instance Id will be used.

## Credits
This script is initially inspired by the Telegram menu script from Vladimir Vilisov aka [instalator](https://github.com/instalator) .
