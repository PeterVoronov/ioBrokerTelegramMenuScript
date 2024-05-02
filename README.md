# Auto Telegram Menu Script (i.e. ATM script) for [ioBroker](https://www.iobroker.net/)<!-- omit from toc -->

# Table of Contents<!-- omit from toc -->
- [The main idea](#the-main-idea)
- [Features](#features)
- [Auto Telegram Menu Main Script](#auto-telegram-menu-main-script)
  - [How to call the Menu](#how-to-call-the-menu)
  - [Installation](#installation)
  - [Setup](#setup)
    - [Initial setup](#initial-setup)
    - [Configuration](#configuration)
      - [System level options](#system-level-options)
    - [Functions](#functions)
      - [Function Edit Menu](#function-edit-menu)
        - [Function Attributes](#function-attributes)
        - [Function buttons and submenus](#function-buttons-and-submenus)
          - [Function - submenu to manage extensions devices, buttons, attributes](#function---submenu-to-manage-extensions-devices-buttons-attributes)
      - [Edit enums](#edit-enums)
    - [Destinations](#destinations)
    - [Reports](#reports)
    - [Translations](#translations)
    - [Users](#users)
    - [Roles](#roles)
    - [Updates](#updates)
    - [Extensions](#extensions)
    - [Backup](#backup)
    - [Triggers management](#triggers-management)
    - [Alerts](#alerts)
  - [Usage](#usage)
- [ATM Installer](#atm-installer)
- [Extensions](#extensions-1)
  - [ATM Extension AccuWeather](#atm-extension-accuweather)
  - [ATM Extension Scheduler](#atm-extension-scheduler)
  - [ATM Extension Pet Feeder Tuya](#atm-extension-pet-feeder-tuya)
  - [ATM Extension ZigBee](#atm-extension-zigbee)
- [Credits](#credits)


# The main idea
The main idea of this script is to automatically generate a menu for a Telegram bot. The menu is generated based on the object structure in [ioBroker](https://www.iobroker.net/). By assigning objects to appropriate [enums](https://www.iobroker.net/#en/documentation/admin/enums.md), the script can generate the upper and second levels of the menu. The script processes two types of enums for this generation: `Functions` and `Destinations`. The `Function` enum type by default, i.e. initially, is equivalent to the default `Function` enums in `ioBroker`, while the internal `Destination` enum is equivalent to the `Rooms`. In fact, any `enums` can be assigned to the internal `Functions` or `Destination`.

<sub>[Table of contents](#table-of-contents)</sub>
# Features
As an experienced programmer and document writer, I would suggest modifying the selected text as follows:

In general, each menu item under the appropriate `Function` and `Destination` represents an ioBroker device or folder with multiple attributes (inherited `state` objects).
The menu body of the Auto Telegram Menu Main Script is divided into two parts: the menu body itself and the list of buttons. The menu body displays the attributes of each menu item, while the list of buttons allows users to interact with the menu. It is mean the all read-only states are shown as attributes of the menu item, while the writable states are shown as buttons.

In addition to the showing the current values, for each numeric attribute with enabled history you can get an image with a graph of its historical changes, in case if the ioBroker [eCharts](https://github.com/ioBroker/ioBroker.echarts) adapter is installed and basically configured.

Furthermore, any boolean, numeric, and string value that can be converted to a numeric one or any enumerable value can be monitored for changes. This feature is called `alerts`. When enabled for a specific `state`, an `alert` will be generated upon its change, if the menu is active for the corresponding user.

This script also supports more advanced features called `triggers`. Triggers allow you to apply appropriate changes to one or multiple "target" states based on any change of a `source` state, taking into account specified `conditions` (i.e. on values on other states).

Additionally, the script supports multi-user mode, where each user can have their own alerts and configuration parameters. Access to menu items can be managed by assigning appropriate roles to users. Each role can have a set of access masks to control access to specific "Functions" and "Destinations".

Finally, the script supports `extensions`, which are separate scripts used to generate as single top-level menu items with corresponding submenus as add new buttons or menu attributes to the existing ones. Several extensions are included in the distributive, such as the [ATM Extension AccuWeather](#atm-extension-accuweather), [ATM Extension Scheduler](#atm-extension-scheduler), [ATM Extension Pet Feeder Tuya](#atm-extension-pet-feeder-tuya) and [ATM Extension ZigBee](#atm-extension-zigbee). Each extension is based on a specific ioBroker adapter and provides additional functionality.

<sub>[Table of contents](#table-of-contents)</sub>

# Auto Telegram Menu Main Script
There is a [AutoTelegramMenuMainScript.js](AutoTelegramMenuMainScript.js) script, which holds all functionality.
## How to call the Menu
To draw the menu, open your Telegram client and send an initial request in a chat window with your Telegram bot.
```
/menu
```

<sub>[Table of contents](#table-of-contents)</sub>

## Installation
All installation and initial configuration is done via [ATM installer script](#atm-installer), please see appropriate part of this file. There is only two prerequisites:
 - [ioBroker Javascript Script Engine](https://github.com/ioBroker/ioBroker.javascript) has to be installed and operational;
 - [ioBroker telegram adapter](https://github.com/iobroker-community-adapters/ioBroker.telegram/) has to be installed and operational, i.e. bot is configured and at leas one user has to be configured to work with this adapter.

After completing the installation process using the [ATM Installer](#atm-installer), your Telegram bot will be ready to respond to user requests.
Now you can [call](#how-to-call-the-menu) it.
If everything is working correctly, you will see the main menu of the script in the appropriate chat.

[<img src="images/menu_main_initial.png" width="200"/>](images/menu_main_initial.png)

The menu will be displayed in the language currently set in your Telegram client. If the language is not available, the menu will be shown in English.

<sub>[Table of contents](#table-of-contents)</sub>

## Setup
The configuration of the Auto Telegram Menu (ATM) script is done via the menu of the script itself. The configuration is divided into several parts, such as [Configuration](#configuration), [Functions](#functions), [Destinations](#destinations), [Reports](#reports), [Translations](#translations), [Users](#users), [Roles](#roles), [Updates](#updates), [Extensions](#extensions), [Backup](#backup), [Triggers management](#triggers-management), and [Alerts](#alerts).

[<img src="images/menu_setup.png" width="200"/>](images/menu_setup.png)
### Initial setup
 - The first step of configuration is can be a language change, if you not satisfied with the current: `Setup` -> [Translations](#translations) -> `Language`.
 - Next, if you only one user of a `Auto Telegram Menu` you can skip configuration of [Users](#users) and [Roles](#roles). Otherwise I can recommend to leave only one user with assigned `admin` role.
 - The core thing for the `Auto Telegram Menu` is a [Functions](#functions) and [Destinations](#destinations), thats why it has to be configured next after [Translation](#translations) and [Users](#users) and [Roles](#roles).

<sub>[Table of contents](#table-of-contents)</sub>

### Configuration
The configuration menu is used to manage the basic settings of the Auto Telegram Menu (ATM) script. Configurations options are divided into two levels: system and user.

[<img src="images/menu_configuration.png" width="200"/>](images/menu_configuration.png)

#### System level options
[<img src="images/menu_configuration_system_level.png" width="200"/>](images/menu_configuration_system_level.png)

* "List of command to call the menu" - a list of commands that can be used to call the menu. By default, the command is `/menu`.
* "Maximum buttons count for one screen" - the maximum number of buttons that can be displayed on one screen. By default, it is set to 24.
* "Menu full refresh interval, sec" - the interval in seconds for a full menu refresh. By default, it is set to 0 seconds, i.e. disabled.
* "ID and Instance of history adapter" - the ID and instance of the history adapter used to get historical data for the graph. By default, it is set to `history.0`.
* "Graphs templates folder in eCharts" - the folder in the eCharts adapter where the templates for the graphs are stored. By default, it is set to `AutoTelegramMenu`.
* "Use original object attributes values for aliases" - a switch to use the original object attributes values for aliases. When set to `true`, ATM will get "common" attributes of states from the original states, on which aliases are pointing. By default, it is set to `true`.
* "Don't show attributes without data" - a switch to hide attributes without data. When set to `true`, ATM will not show attributes without data. By default, it is set to `true`.
* "Allow to delete an empty Enums" - a switch to allow deleting empty Enums. When set to `true`, ATM will allow deleting empty Enums. By default, it is set to `true`.
* "Amount of backup copies" - the amount of backup copies of configuration to keep. By default, it is set to 7.
* "Alert messages default template for triggers" - the default template for alert messages. By default, it is set to `${alertFunctionName} "${alertDeviceName} ${translations(In).toLowerCase} ${alertDestinationName}" ${alertStateName? $value: -} ${alertStateValue}`.
* "Check for possible alert states on startup" - a switch to check for possible alert states on startup. When set to `true`, ATM will check for possible alert states on startup, by comparing last stored value with current one for each monitored states. By default, it is set to `false`.
* "Allow thresholds for a \"numeric\" string" - a switch to allow thresholds for a "numeric" string. When set to `true`, ATM will be available for a states with 'string' type which is in a fact a `numeric` value. By default, it is set to `false`.
* "Max. count of log records per trigger" - the maximum count of log records per trigger. By default, it is set to 50.
* "Debug mode" - a switch to enable debug mode. When set to `true`, ATM will put a debug messages in the `ioBroker` log. By default, it is set to `false`.
* "Show \"functions\" on the first level of menu" - a switch to show "functions" on the first level of menu. When set to `true`, ATM will show `functions` on the first level of menu, otherwise `destinations` will be used. By default, it is set to `true`.
* "Fast menu generation logic" - a switch to use fast menu generation logic. When set to `true`, ATM will use fast menu generation logic, otherwise the full logic will be used. By default, it is set to `true`.

[<img src="images/menu_configuration_user_level.png" width="200"/>](images/menu_configuration_user_level.png)

### Functions
By default, the `functions` in the Auto Telegram Menu (ATM) script are equivalent to the `ioBroker` enums with the same ID, specifically the `function` enum. This means that any device or folder in the `ioBroker` object hierarchy can be assigned to a function and will be displayed in the menu under the appropriate submenu, provided it has also been assigned to the appropriate destination.

Important note: Currently, the assignment of functions and destinations can only be done outside of the Auto Telegram Menu interface, such as through the `ioBroker` web interface or your own/third-party scripts.

When you enter the Functions menu, you will see a list of all available function enums in your system, initially in a disabled status. There is also an additional menu option called "Edit enums".

[<img src="images/functions_list_initial.png" width="200"/>](images/functions_list_initial.png)

Each function is represented as a button, and when you press on it, you will enter the [function edit menu](#function-edit-menu).

<sub>[Table of contents](#table-of-contents)</sub>

#### Function Edit Menu
There is an example of `function` edit menu for the "standard" function window.

[<img src="images/function_edit_window.png" width="200"/>](images/function_edit_window.png)

##### Function Attributes
* "Is available" - This attribute indicates the availability of the `function`. By default, it means that the corresponding enumeration item in `ioBroker` exists. In the case of `extensions`, it indicates that the appropriate extension is loaded.
* "ID": the id of related enumeration.
* "Name": Name of `ioBroker` enumeration, can be changed for internal usage.
* "Primary state" - The "Primary state" refers to the last part of the ID for an `ioBroker` state object. It is used to identify the appropriate devices that can be available in the Auto Telegram Menu (ATM). In order for a device to be available in the ATM, it must be assigned the appropriate `function` and `destination`, and it must have the "Primary state" assigned to it.
* "Index": The current index in the list of all available `functions`.
* "Previous" - the name of the previous `function` in the list.
* "Next" - the name of the next `function` in the list.
* "Holder" - if the current `function` has a "parent" function, its name will be shown.
* "Can be deleted" - an indicator of zero associated `devices` and `states`.

<sub>[Table of contents](#table-of-contents)</sub>

##### Function buttons and submenus
* "Switch on/off" - button to enable or disable the appropriate `function`. Disabled `function` will not be shown in a menu.
* "👆/👇" - buttons to move current item up and down in a list.
* "Primary state" - button to edit the current "Primary state".
* "Device availability state" - if devices has such type of state, it can be defined there.
* "Icon" - button to change the icon of the current `function`.
* "Rename" - button to change the name of the current `function`.
* "Reread name" - button to reread the name of the current `function` from the `ioBroker` enumeration.
* "Naming declensions" - button to change the naming declination of the current `function`.
* "Group" - button to assign the current `function` to a group. Used to organize the menu.
* "Devices, buttons, attributes" - a submenu to manage the extensions, devices, buttons, and attributes of the current `function`.
* "Simple menu mode with one device" - a button to switch the current `function` to a simple mode when it is only one device assigned to the function and appropriate `destination`.
* "Show destinations in simple mode" - a button to switch mode to use or not use destinations as device names in simple mode.
* "States in folders" - the switch to identify, if devices has two level of states, i.e. states are in folders inside device.
* "Icon "On"" - button to change the icon of the current `function` in the "On" state.
* "Icon "Off"" - button to change the icon of the current `function` in the "Off" state.
* "Delete item" - button to delete the current `function`. It will not delete the `ioBroker` enumeration item, but it will remove all data related to this `function` from the ATM.

<sub>[Table of contents](#table-of-contents)</sub>

######  Function - submenu to manage extensions devices, buttons, attributes
This submenu is used to manage the extensions, devices, buttons, and attributes of the current function.

[<img src="images/function_edit_window_devices_buttons_attributes.png" width="200"/>](images/function_edit_window_devices_buttons_attributes.png)
* "Associated extensions" - submnenu to manage the extensions associated with the current `function`.
* "Device names" - submenu to manage the names of the devices associated with the current `function`.
* "Device attributes" - submenu to manage the attributes of the devices associated with the current `function`.
* "Device attributes values translation" - submenu to manage the translation of the values of the attributes of the devices associated with the current `function`.
* "Device buttons" - submenu to manage the buttons of the devices associated with the current `function`.
* "Device buttons values translation" - submenu to manage the translation of the values of the buttons of the devices associated with the current `function`.


<sub>[Table of contents](#table-of-contents)</sub>

#### Edit enums

<sub>[Table of contents](#table-of-contents)</sub>

### Destinations

[<img src="images/destinations_list_initial.png" width="200"/>](images/destinations_list_initial.png)

[<img src="images/destination_edit_window.png" width="200"/>](images/destination_edit_window.png)

<sub>[Table of contents](#table-of-contents)</sub>

### Reports
[<img src="images/reports_list_initial.png" width="200"/>](images/reports_list_initial.png)

<sub>[Table of contents](#table-of-contents)</sub>

### Translations

[<img src="images/menu_translations.png" width="200"/>](images/menu_translations.png)

<sub>[Table of contents](#table-of-contents)</sub>

### Users

[<img src="images/menu_users_list.png" width="200"/>](images/menu_users_list.png)

[<img src="images/user_edit.png" width="200"/>](images/user_edit.png)

<sub>[Table of contents](#table-of-contents)</sub>

### Roles

[<img src="images/menu_roles_list.png" width="200"/>](images/menu_roles_list.png)

[<img src="images/roles_edit_default_admin.png" width="200"/>](images/roles_edit_default_admin.png)
[<img src="images/roles_edit_default_user.png" width="200"/>](images/roles_edit_default_user.png)



<sub>[Table of contents](#table-of-contents)</sub>

### Updates

[<img src="images/menu_updates.png" width="200"/>](images/menu_updates.png)

[<img src="images/menu_updates_available_versions_list.png" width="200"/>](images/menu_updates_available_versions_list.png)

<sub>[Table of contents](#table-of-contents)</sub>

### Extensions

[<img src="images/menu_extensions.png" width="200"/>](images/menu_extensions.png)

[<img src="images/menu_extensions_list.png" width="200"/>](images/menu_extensions_list.png)

[<img src="images/menu_extension_info.png" width="200"/>](images/menu_extension_info.png)

[<img src="images/extension_available_versions_list.png" width="200"/>](images/extension_available_versions_list.png)

<sub>[Table of contents](#table-of-contents)</sub>

### Backup

[<img src="images/menu_backup.png" width="200"/>](images/menu_backup.png)

<sub>[Table of contents](#table-of-contents)</sub>

### Triggers management

[<img src="images/menu_manage_triggers.png" width="200"/>](images/menu_manage_triggers.png)

<sub>[Table of contents](#table-of-contents)</sub>

### Alerts

[<img src="images/menu_alerts.png" width="200"/>](images/menu_alerts.png)

<sub>[Table of contents](#table-of-contents)</sub>

## Usage

<sub>[Table of contents](#table-of-contents)</sub>

# ATM Installer
Installation and updates of the [Auto Telegram Menu Script](#auto-telegram-menu-main-script) is done via [ATM Installer script](ATMInstaller.js).
So, if you want to install the ATM Script, you have to do next steps:
 - Copy and pase the source code of the [ATMInstaller.js](ATMInstaller.js) to ioBroker script editor. Please take in account, ATM Script can work only if it installed into any `Folder`. From one side it looks like increasing complexity, but it give you possibility to have a different instances of a script per instance of the [ioBroker telegram adapter](https://github.com/iobroker-community-adapters/ioBroker.telegram/).
 - Change the code of the ATM installer by setting appropriate instance number of the ioBroker telegram adapter to work with:
    ```javascript
    //*** Telegram adapter instance ***//
    const telegramInstance = 0;
    //*** Telegram adapter instance ***//
    ...
    ```
- Then run this script.
  As result it has to download an appropriate version of the [Auto Telegram Menu Script](#auto-telegram-menu-main-script), initialize them to work with appropriate instance of the ioBroker telegram adapter and start it.
After completing the installation process using the [ATM Installer](#atm-installer), your Telegram bot will be ready to respond to user requests. To draw the menu, open your Telegram client and send an [initial request](#how-to-call-the-menu).


<sub>[Table of contents](#table-of-contents)</sub>

# Extensions

## ATM Extension AccuWeather
ATM Extension AccuWeather based on [ioBroker.accuweather adapter](https://github.com/iobroker-community-adapters/ioBroker.accuweather)

<sub>[Table of contents](#table-of-contents)</sub>

## ATM Extension Scheduler
ATM Extension Scheduler, based on [ioBroker.scheduler adapter](https://github.com/ioBroker/ioBroker.scheduler)

<sub>[Table of contents](#table-of-contents)</sub>

## ATM Extension Pet Feeder Tuya
ATM Extension Pet Feeder Tuya, based on [ioBroker.tuya adapter](https://github.com/Apollon77/ioBroker.tuya) and specific devices.

<sub>[Table of contents](#table-of-contents)</sub>

## ATM Extension ZigBee
ATM Extension ZigBee, based on  [ioBroker.zigbee adapter](https://github.com/ioBroker/ioBroker.zigbee) with only one function - `pairing`.

<sub>[Table of contents](#table-of-contents)</sub>

# Credits
This script is initially inspired by the Telegram menu script from Vladimir Vilisov aka [instalator](https://github.com/instalator) .

<sub>[Table of contents](#table-of-contents)</sub>