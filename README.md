# Auto Telegram Menu Script (i.e. ATM script) for [ioBroker](https://www.iobroker.net/)<!-- omit from toc -->

# Table of Contents<!-- omit from toc -->
- [The main idea](#the-main-idea)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Usage](#usage)
  - [How to call the Menu](#how-to-call-the-menu)
  - [First steps](#first-steps)
    - [Assign the objects to the appropriate enums](#assign-the-objects-to-the-appropriate-enums)
    - [Configure the function](#configure-the-function)
    - [Configure the destination](#configure-the-destination)
      - [Destination declensions](#destination-declensions)
    - [Interim result of the first steps](#interim-result-of-the-first-steps)
    - [Devices, buttons and attributes](#devices-buttons-and-attributes)
      - [Attributes of the Devices](#attributes-of-the-devices)
        - [Configure Attribute](#configure-attribute)
          - [State attributes](#state-attributes)
          - [Rename attribute](#rename-attribute)
          - [Rename "Common" translation](#rename-common-translation)
          - [Rename attributes values translations](#rename-attributes-values-translations)
        - [Final list of attributes](#final-list-of-attributes)
      - [Interim result after attributes configuration](#interim-result-after-attributes-configuration)
      - [Buttons of the Devices](#buttons-of-the-devices)
        - [Configure Button](#configure-button)
          - [Rename buttons values translations](#rename-buttons-values-translations)
      - [Interim result after buttons configuration](#interim-result-after-buttons-configuration)
      - [Device names](#device-names)
    - [Final result first function and destination configuration](#final-result-first-function-and-destination-configuration)
    - [Simple menu mode with one device is `On`](#simple-menu-mode-with-one-device-is-on)
      - [Show destinations in simple mode is `On`](#show-destinations-in-simple-mode-is-on)
      - [Show destinations in simple mode is `Off`](#show-destinations-in-simple-mode-is-off)
    - [Configure the alerts](#configure-the-alerts)
      - [Subscribe on alert](#subscribe-on-alert)
      - [Receive two alerts](#receive-two-alerts)
      - [Acknowledge alert](#acknowledge-alert)
      - [Alerts history](#alerts-history)
    - [Configure the triggers](#configure-the-triggers)
      - [Configuring trigger for the temperature sensor](#configuring-trigger-for-the-temperature-sensor)
        - [Selecting the state for the trigger creation](#selecting-the-state-for-the-trigger-creation)
        - [Create new trigger - set the threshold](#create-new-trigger---set-the-threshold)
        - [Configure the newly created trigger](#configure-the-newly-created-trigger)
          - [Set the Validation interval](#set-the-validation-interval)
          - [Set the Date/time ranges](#set-the-datetime-ranges)
          - [Set the Attribute/Button](#set-the-attributebutton)
          - [Set to](#set-to)
          - [Enable logging and message to user](#enable-logging-and-message-to-user)
        - [Saving the trigger](#saving-the-trigger)
      - [Trigger in action](#trigger-in-action)
      - [Triggers log](#triggers-log)
    - [Configure the reports](#configure-the-reports)
      - [Additional function "Environment"](#additional-function-environment)
      - [Additional destinations "Hall" and "Bathroom"](#additional-destinations-hall-and-bathroom)
      - [How the menu is changed](#how-the-menu-is-changed)
      - [Configure the Temperature report](#configure-the-temperature-report)
        - [Create the report itself](#create-the-report-itself)
          - [Set new report Id](#set-new-report-id)
          - [Confirm creation of the report](#confirm-creation-of-the-report)
        - [Add items to the report](#add-items-to-the-report)
        - [Query items for the report](#query-items-for-the-report)
          - [Check destinations](#check-destinations)
          - [Set the state](#set-the-state)
          - [Select exact items for the report](#select-exact-items-for-the-report)
        - [Finalizing the report configuration](#finalizing-the-report-configuration)
      - [The report in action](#the-report-in-action)
  - [Setup Menu](#setup-menu)
    - [Configuration Menu](#configuration-menu)
      - [System level options](#system-level-options)
      - [User level options](#user-level-options)
    - [Functions Menu](#functions-menu)
      - [Function Edit Menu](#function-edit-menu)
        - [Function Attributes](#function-attributes)
        - [Function buttons and submenus](#function-buttons-and-submenus)
          - [Function - submenu to manage extensions devices, buttons, attributes](#function---submenu-to-manage-extensions-devices-buttons-attributes)
    - [Destinations Menu](#destinations-menu)
        - [Destination Edit Menu](#destination-edit-menu)
          - [Destination Attributes](#destination-attributes)
          - [Destination buttons and submenus](#destination-buttons-and-submenus)
    - [Reports Menu](#reports-menu)
    - [Edit Enums Menu for Functions and Destinations and Reports](#edit-enums-menu-for-functions-and-destinations-and-reports)
    - [Translations Menu](#translations-menu)
      - [Language](#language)
      - [Menu items translations](#menu-items-translations)
      - [Commands translations](#commands-translations)
      - [Text items translations](#text-items-translations)
      - ["Common" translations](#common-translations)
      - [Translations download](#translations-download)
      - [Translations upload Menu](#translations-upload-menu)
        - [Upload directly](#upload-directly)
        - [Upload from repository](#upload-from-repository)
        - [Process uploaded translations: part selection](#process-uploaded-translations-part-selection)
        - [Process uploaded translations: mode selection](#process-uploaded-translations-mode-selection)
    - [Users Menu](#users-menu)
    - [Roles Menu](#roles-menu)
      - [Access levels](#access-levels)
    - [Updates Menu](#updates-menu)
    - [Extensions Menu](#extensions-menu)
      - [Extensions list](#extensions-list)
        - [Extension info](#extension-info)
          - [Extension attributes](#extension-attributes)
        - [Extension buttons and submenus](#extension-buttons-and-submenus)
          - [Extension available versions](#extension-available-versions)
    - [Backup Menu](#backup-menu)
      - [Restore from backup](#restore-from-backup)
        - [Backup manage](#backup-manage)
    - [Triggers management Menu](#triggers-management-menu)
    - [Alerts Menu](#alerts-menu)
- [Core scripts](#core-scripts)
  - [Auto Telegram Menu Main Script](#auto-telegram-menu-main-script)
    - [Installation](#installation)
    - [Initial setup](#initial-setup)
  - [ATM Installer](#atm-installer)
- [Extensions for ATM](#extensions-for-atm)
  - [ATM Extension AccuWeather](#atm-extension-accuweather)
  - [ATM Extension Scheduler](#atm-extension-scheduler)
  - [ATM Extension Pet Feeder Tuya](#atm-extension-pet-feeder-tuya)
  - [ATM Extension ZigBee](#atm-extension-zigbee)
  - [ATM Extension Marstek Cloud](#atm-extension-marstek-cloud)
- [Credits](#credits)


# The main idea
The main idea of this script is to automatically generate a menu for a Telegram bot. The menu is generated based on the object structure in [ioBroker](https://www.iobroker.net/). By assigning objects to appropriate [enums](https://www.iobroker.net/#en/documentation/admin/enums.md), the script can generate the upper and second levels of the menu. The script processes two types of enums for this generation: `Functions` and `Destinations`. The `Function` enum type by default, i.e. initially, is equivalent to the default `Function` enums in `ioBroker`, while the internal `Destination` enum is equivalent to the `Rooms` and `People`. In fact, any `enums` can be assigned to the internal `Functions` or `Destination`.

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

# Features
As an experienced programmer and document writer, I would suggest modifying the selected text as follows:

In general, each menu item under the appropriate `Function` and `Destination` represents an ioBroker device or folder with multiple attributes (inherited `state` objects).
The menu body of the Auto Telegram Menu Main Script is divided into two parts: the menu body itself and the list of buttons. The menu body displays the attributes of each menu item, while the list of buttons allows users to interact with the menu. It is mean the all read-only states are shown as attributes of the menu item, while the writable states are shown as buttons.

In addition to the showing the current values, for each numeric attribute with enabled history you can get an image with a graph of its historical changes, in case if the ioBroker [eCharts](https://github.com/ioBroker/ioBroker.echarts) adapter is installed and basically configured.

Furthermore, any boolean, numeric, and string value that can be converted to a numeric one or any enumerable value can be monitored for changes. This feature is called `alerts`. When enabled for a specific `state`, an `alert` will be generated upon its change, if the menu is active for the corresponding user.

This script also supports more advanced features called `triggers`. Triggers allow you to apply appropriate changes to one or multiple "target" states based on any change of a `source` state, taking into account specified `conditions` (i.e. on values on other states).

Additionally, the script supports multi-user mode, where each user can have their own alerts and configuration parameters. Access to menu items can be managed by assigning appropriate roles to users. Each role can have a set of access masks to control access to specific "Functions" and "Destinations".

Finally, the script supports `extensions`, which are separate scripts used to generate as single top-level menu items with corresponding submenus as add new buttons or menu attributes to the existing ones. Several extensions are included in the distributive, such as the [ATM Extension AccuWeather](#atm-extension-accuweather), [ATM Extension Scheduler](#atm-extension-scheduler), [ATM Extension Pet Feeder Tuya](#atm-extension-pet-feeder-tuya), [ATM Extension ZigBee](#atm-extension-zigbee) and [ATM Extension Marstek Cloud](#atm-extension-marstek-cloud). Each extension is based on a specific ioBroker adapter and provides additional functionality.

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

# Prerequisites
The script requires the following prerequisites:
* The [Telegram](https://www.telegram.org/) messenger registered for at least one person.
* The [ioBroker](https://www.iobroker.net/) installed.
* The [Telegram adapter](https://github.com/iobroker-community-adapters/ioBroker.telegram) installed and configured.
  * At least one [person has to be configured](https://github.com/iobroker-community-adapters/ioBroker.telegram) to has an access to the appropriate Telegram `adapter`.
  * Mandatory option is a "Save original requests for further processing" on "Messages" tab - it should be `enabled`. If no - you will receive appropriate error message in log and in response on menu call text.<br>
  [<img src="images/ioBroker_Telegram_adapter_configuration_RAWRequests.png" width="400"/>](images/ioBroker_Telegram_adapter_configuration_RAWRequests.png)
  * "Save media files" on "General Settings" tab is required for the direct upload the [Translation](#translations-upload-menu) and [Backup](#backup-manage) files. Quality setting has no matter. <br>
  [<img src="images/ioBroker_Telegram_adapter_configuration_SaveFiles.png" width="200"/>](images/ioBroker_Telegram_adapter_configuration_SaveFiles.png).

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

# Usage

## How to call the Menu
To draw the menu, open your Telegram client and send an initial request in a chat window with your Telegram bot.
```
/menu
```

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

## First steps
After the installation of the Auto Telegram Menu (ATM) script, you have to do some initial steps to configure the script for your needs. The initial steps are:
1. [Assign the objects to the appropriate enums](#assign-the-objects-to-the-appropriate-enums)
2. [Configure the function](#configure-the-function)
3. [Configure the destination](#configure-the-destination)
4. [Configure the devices, buttons and attributes](#devices-buttons-and-attributes)
5. [Configure the menu simplification](#simple-menu-mode-with-one-device-is-on)
6. [Configure the alerts](#configure-the-alerts)
7. [Configure the triggers](#configure-the-triggers)
8. [Configure the reports](#configure-the-reports)

### Assign the objects to the appropriate enums
The Auto Telegram Menu (ATM) script generates the menu based on the `functions` and `destinations` enums. The `functions` enum is used to generate the first level of the menu, while the `destinations` enum is used to generate the second level of the menu. The `functions` and `destinations` enums are equivalent to the `ioBroker` enums with the ID `function` for `functions` and `room` and `people` - for `destinations`. This means that any device or folder in the `ioBroker` object hierarchy can be assigned to a `function` and will be displayed in the menu under the appropriate submenu, if it has also been assigned to the appropriate `destination`.

The basic documentation related to the `enums` in the `ioBroker` can be found [here](https://www.iobroker.net/#en/documentation/admin/enums.md).

### Configure the function
[<img src="images/configure_function_plug_non_configured.png" width="200" align="left"/>](images/configure_function_plug_non_configured.png)
[<img src="images/configure_function_plug_configured.png" width="200" align="right"/>](images/configure_function_plug_configured.png)
As example the plug `function` will be configured. You can use any function you want. De facto, in my case these is a power sockets, but due to absence the basic icons for sockets the plug is used instead.
By default any not configured function will be shown in the menu as a disabled item.
Next steps has to be done to configure the function:
* <ins>Switch on the function</ins> - the switch to enable the function. When it is enabled, the function will be shown in the menu. But only if it has at least one device assigned to it.
* <ins>Change the index of the function</ins> - the index of the function in the list of all available functions. I.e. move it on appropriate place in the list using the `👆` and `👇` buttons. In our case it will be 0 - i.e. `plug` will be moved on a first place.
* <ins>Set a Primary state</ins> - the "Primary state" refers to the last part of the ID for an `ioBroker` state object. It is used to identify the appropriate devices that can be available in the Auto Telegram Menu (ATM). In our case it will not be changed, as the `state` is used for the ZigBee managed smart plugs(sockets).
* <ins>Set the availability state</ins> - For a ZigBee (at least) devices in ioBroker it is an `available` state.
* <ins>Set the icon</ins> - the icon of the function. In this example it will be a plug icon '🔌'.
* <ins>Set the name of `function`</ins> - you can leave it as it is, i.e. as it set in ioBroker in your language, or change it for for any other suitable name.
* <ins>Define the "declensions"</ins> - for the `functions` it is only multiple form of the name. In our case it is `plugs`.
* <ins>Set the group</ins> - the group of the function. It is used to organize the menu. In our case it will be `Electricity`.
* <ins>[Devices, buttons and attributes](#devices-buttons-and-attributes)</ins> - will be described later, after the first `destination` will be configured.
* <ins>Other options</ins> - will not be changed in this case.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Configure the destination
[<img src="images/configure_destination_home-office_un_configured.png" width="200" align="left"/>](images/configure_destination_home-office_un_configured.png)
[<img src="images/configure_destination_home-office_configured.png" width="200" align="right"/>](images/configure_destination_home-office_configured.png)
As example the `home-office` destination will be configured. You can use any destination you want.
By default any not configured destination will be shown in the menu as a disabled item.
Next steps has to be done to configure the destination:
* <ins>Switch on the destination</ins> - the switch to enable the destination. When it is enabled, the destination will be shown in the menu. But only if it has at least one device assigned to it.
* <ins>Change the index of the destination</ins> - the index of the destination in the list of all available destinations. I.e. move it on appropriate place in the list using the `👆` and `👇` buttons. In our case it will be 0 - i.e. `home-office` will be moved on a first place.
* <ins>Set the icon</ins> - the icon of the destination. In this example it will be a house icon '🏬'.
* <ins>Set the name of `destination`</ins> - you can leave it as it is, i.e. as it set in ioBroker in your language, or change it for for any other suitable name.
* <ins>Define the "declensions"</ins> - for the `destinations` there are several items, see below.
* <ins>Set the group</ins> - the group of the destination. It is used to organize the menu. In our case it will be `Home`.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Destination declensions
[<img src="images/configure_destination_home-office_declensions.png" width="200" align="left"/>](images/configure_destination_home-office_declensions.png)
The declensions of the destination are used to define the multiple forms of the name of the destination. It's mostly not useful for the `English`, but can be effective for the other language.
The list of declensions are:
* <ins>"Inside ..."</ins> - the inside form of the destination name. In our case it is "Inside `home-office`".
* <ins>"Enter to ..."</ins> - the to form of the destination name. In our case it is "Enter to `home-office`".
* <ins>"Exit from ..."</ins> - the from form of the destination name. In our case it is "Exit from `home-office`".
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Interim result of the first steps
After the first steps, the menu will be generated and will look like the following (see below)

The main menu(`functions`) level.

[<img src="images/home-office_plug_menu_functions_level.png" width="200" align="left"/>](images/home-office_plug_menu_functions_level.png)
<br clear="left"/>

The `destinations` submenu level.

[<img src="images/home-office_plug_menu_destinations_level.png" width="200" align="left"/>](images/home-office_plug_menu_destinations_level.png)
<br clear="left"/>

The `devices` submenu level.

[<img src="images/home-office_plug_menu_devices_level.png" width="200" align="left"/>](images/home-office_plug_menu_devices_level.png)
<br clear="left"/>

The `device` info submenu.

[<img src="images/home-office_plug_device_info_interim_first.png" width="200" align="left"/>](images/home-office_plug_device_info_interim_first.png)
<br clear="left"/>

The device info submenu has a limited amount of attributes, due to the `Attributes` and `Buttons` fot that function is still not configured.

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Devices, buttons and attributes
The main difference between `attributes` and `buttons` of the `devices` is a possibility to change the value of it by user. So, all states of the `device` with `write` access are shown as `buttons`, while all other states are shown as `attributes`. There is only one exclusion - the `Primary state` of the `device` is always added to the `attributes` too, and has a 0 index.

[<img src="images/configure_function_plug_devices_buttons_attributes.png" width="200" align="left"/>](images/configure_function_plug_devices_buttons_attributes.png)
* <ins>Associated extensions</ins> - the list of associated extensions. By default, it is set to empty value.
* <ins>Device names</ins> - submenu to manage device translations.
* <ins>Device attributes</ins> - submenu to [manage device attributes](#attributes-of-the-devices).
* <ins>Device buttons</ins> - submenu to [manage device buttons](#buttons-of-the-devices).
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Attributes of the Devices
[<img src="images/configure_function_plug_device_attributes_initial.png" width="200" align="left"/>](images/configure_function_plug_device_attributes_initial.png)
[<img src="images/configure_function_plug_device_attributes_after_rereading.png" width="200" align="right"/>](images/configure_function_plug_device_attributes_after_rereading.png)
Initially not all possible attributes are shown. Then press the `Reread` button to get all available attributes.
After the `Reread` button is pressed, all available `attributes` are shown.

**Please take in account:** if different `devices` with different sets of `attributes` are assigned to the same `function`, in this menu `attributes` will be shown as a combined set.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Configure Attribute
[<img src="images/configure_attribute_available_initial.png" width="200" align="left"/>](images/configure_attribute_available_initial.png)
[<img src="images/configure_attribute_available_configured.png" width="200" align="right"/>](images/configure_attribute_available_configured.png)
As example the `available` attribute of the `device` will be configured. You can use any attribute you want.
* <ins>Switch On/Off</ins> - the switch to enable the attribute. When it is enabled, the attribute will be shown in the menu.
* <ins>Change the index of the attribute</ins> - the index of the attribute in the list of all available attributes. I.e. move it on appropriate place in the list using the `👆` and `👇` buttons. In our case it will be 1 - i.e. `available` will be shown on second place.
* <ins>State attributes</ins> - submenu to define which `ioBroker` `state` attributes will be show additionally to the current value of the `state`.
* <ins>Convert value code</ins> - the code to convert the value of the attribute. By default, it is set to empty value.
* <ins>Rename "`attribute`"</ins> - you can leave it as it is, i.e. as it set in ioBroker in your language, or change it for for any other suitable name.
* <ins>Rename attributes values translations</ins> - the [list of translations for the values](#rename-attributes-values-translations) of the attribute. By default, it is set to values defined in `ioBroker` state object.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### State attributes
[<img src="images/configure_attribute_available_state_attributes_initial.png" width="200" align="left"/>](images/configure_attribute_available_state_attributes_initial.png)
[<img src="images/configure_attribute_available_state_attributes_configured.png" width="200" align="right"/>](images/configure_attribute_available_state_attributes_configured.png)
By default all available `state` attributes are not shown. There are a list of it:
* <ins>Last change</ins> - i.e. `lc` the last change of the state attribute in `ioBroker`.
* <ins>Timestamp</ins> - i.e. `ts` the timestamp of the state attribute in `ioBroker`.
* <ins>Acknowledge</ins> - i.e. `ack` the state attribute in `ioBroker`.
* <ins>Quality</ins> - i.e. `q` the quality of the state attribute in `ioBroker`.
* <ins>From</ins> - i.e. `from` the source of change of the state attribute in `ioBroker`.
* <ins>User</ins> - i.e. `user` of the state attribute in `ioBroker`.
In example the `Last change` and `Timestamp` will be shown additionally to the current value of the `state`.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Rename attribute
[<img src="images/configure_attribute_current_rename_initial.png" width="200" align="left"/>](images/configure_attribute_current_rename_initial.png)
[<img src="images/configure_attribute_current_rename_common.png" width="200" align="right"/>](images/configure_attribute_current_rename_common.png)
Some attributes has too long names in the `ioBroker` and it is not suitable for the menu. In this case you can rename the attribute.
For this example the `current` attribute will be used. In the `ioBroker` it has a name `Instantaneous measured electrical consumption`, which will be renamed to `Current` in the menu via "Common" names.
<ins>Use "Common" translations</ins> button should be pressed. As result - the attribute name will not be changed, as the "common" name is not defined for the `current` attribute.
<br clear="left"/><br clear="right"/>

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Rename "Common" translation
[<img src="images/common_translations_updated_list.png" width="200" align="left"/>](images/common_translations_updated_list.png)
[<img src="images/common_translations_current_info.png" width="200" align="right"/>](images/common_translations_current_info.png)
The list of possible "common" translations is updated and shown in the left image. The `current` attribute is in the list with the old name "Instantaneous measured electrical consumption". The detailed information about the `current` attribute is shown in the right image.
<ins>Rename</ins> button should be pressed.
<br clear="left"/><br clear="right"/>
[<img src="images/common_translations_current_edit.png" width="200" align="left"/>](images/common_translations_current_edit.png)
[<img src="images/common_translations_updated_list_after_current_edit.png" width="200" align="right"/>](images/common_translations_updated_list_after_current_edit.png)
After the `Rename` button is pressed, the appropriate "form" to edit the property is shown. Enter any new value, in this case - "Current" and press the "Send" button in the Telegram client. The updated list of the "common" translations is shown in the right image.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Rename attributes values translations
[<img src="images/configure_attribute_on_off_rename_values.png" width="200" align="left"/>](images/configure_attribute_on_off_rename_values.png)
[<img src="images/configure_attribute_voltage_rename_values.png" width="200" align="right"/>](images/configure_attribute_voltage_rename_values.png)
This submenu is useful for the `boolean` and `enumerable` states.
In this case for the "On/Off" state the `false` and `true` values of the `state` will be renamed to `❌s` and `✅` respectively.
For the state "Load voltage" with numeric values this submenu will be empty.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Final list of attributes
[<img src="images/home-office_plug_device_attributes_final.png" width="200" align="left"/>](images/home-office_plug_device_attributes_final.png)
There are all available attributes of the `device` shown in the menu. The `attributes` are shown in the same order as they are configured.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Interim result after attributes configuration
The `device` info submenu.

[<img src="images/home-office_plug_device_info_interim_second.png" width="200" align="left"/>](images/home-office_plug_device_info_interim_second.png)
The device info submenu has a full amount of attributes, due to the `Attributes` for that function is configured.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Buttons of the Devices
[<img src="images/home-office_plug_device_buttons_initial.png" width="200" align="left"/>](images/home-office_plug_device_buttons_initial.png)
[<img src="images/home-office_plug_device_buttons_after_rereading.png" width="200" align="right"/>](images/home-office_plug_device_buttons_after_rereading.png)
Similarly to the `attributes`, initially not all possible `buttons` are shown. Then press the `Reread` button to get all available `buttons`.
After the `Reread` button is pressed, all available `buttons` are shown.

**Please take in account:** if different `devices` with different sets of `buttons` are assigned to the same `function`, in this menu `buttons` will be shown as a combined set.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Configure Button
[<img src="images/configure_button_on_off.png" width="200" align="left"/>](images/configure_button_on_off.png)
This menu is equal to the (`attributes` configuration menu)[#configure-attribute], but has two additional items:
* <ins>Set access level to show</ins> - define a minimal level of access to show the button. By default it is set to <ins>Read-only</ins>.
* <ins>Access level for "press the button"</ins> - define a minimal level of access to react on button press. By default it is set to <ins>Selective</ins>.
<br clear="left"/>

[<img src="images/configure_button_on_off_access_level_to_show.png" width="200" align="left"/>](images/configure_button_on_off_access_level_to_show.png)
The list of access levels as described in [Access levels](#access-levels) section.
<br clear="left"/>

[<img src="images/configure_button_on_off_access_level_for_press_the_button.png" width="200" align="left"/>](images/configure_button_on_off_access_level_for_press_the_button.png)
* <ins>Show button as attribute</ins> - a switch to show the button as attribute. When set to `true`, the button will be shown as attribute, otherwise it will be shown as button. By default, it is set to `false`.
* <ins>The list of access levels</ins> - the list of access levels as described in [Access levels](#access-levels) section.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Rename buttons values translations
[<img src="images/configure_button_recover_state_rename_values.png" width="200" align="left"/>](images/configure_button_recover_state_rename_values.png)
[<img src="images/configure_button_led_mode_rename_values.png" width="200" align="right"/>](images/configure_button_led_mode_rename_values.png)
Similarly to the `attributes` values, the `buttons` values can be renamed too.
In this case for the "Recover state" button values `on`, `off`, `restore` has its original names.
The same for the "LED mode" button values `off`, `off/on` and `on/off` has its original names.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Interim result after buttons configuration
The `device` info submenu has a full amount of `attributes` and `buttons`, i.e. fully functional now.

[<img src="images/home-office_plug_device_info_interim_third.png" width="200" align="left"/>](images/home-office_plug_device_info_interim_third.png)
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Device names
[<img src="images/configure_function_plug_device_names.png" width="200" align="left"/>](images/configure_function_plug_device_names.png)
[<img src="images/configure_function_plug_device_names_office.png" width="200" align="right"/>](images/configure_function_plug_device_names_office.png)
By default all available `device` names are shown hierarchically, under appropriate `destination`.
If nothing is shown, press the 'Load data` button to get all available `device` names.
<br clear="left"/><br clear="right"/>

[<img src="images/configure_function_plug_device_names_office_heater_menu.png" width="200" align="left"/>](images/configure_function_plug_device_names_office_heater_menu.png)
[<img src="images/configure_function_plug_device_names_office_after_rename.png" width="200" align="right"/>](images/configure_function_plug_device_names_office_after_rename.png)
The current name of device, taken from the appropriate `device` name in `ioBroker`, can be changed on any suitable fro you.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Final result first function and destination configuration
The `devices` submenu level.

[<img src="images/home-office_plug_menu_devices_level_final.png" width="200" align="left"/>](home-office_plug_menu_devices_level_final.png)
<br clear="left"/>

The `device` info submenu.

[<img src="images/home-office_plug_device_info_final.png" width="200" align="left"/>](images/home-office_plug_device_info_final.png)

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Simple menu mode with one device is `On`

#### Show destinations in simple mode is `On`
[<img src="images/configure_function_plug_menu_simplification_on.png" width="200" align="left"/>](images/configure_function_plug_menu_simplification_on.png)
[<img src="images/configure_function_plug_menu_simplification_after_device_info.png" width="200" align="right"/>](images/configure_function_plug_menu_simplification_after_device_info.png)
[<img src="images/configure_function_plug_menu_simplification_after_second_level.png" width="200" align="right"/>](images/configure_function_plug_menu_simplification_after_second_level.png)
If <ins>Simple menu mode with one device</ins> option will be enabled, by default the option <ins>Show destinations in simple mode</ins> will be enabled too.
As result - in the menu the device information will be shown immediately, after the appropriate `destination` button will be pressed.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Show destinations in simple mode is `Off`
[<img src="images/configure_function_plug_menu_simplification_on_destinations_off.png" width="200" align="left"/>](images/configure_function_plug_menu_simplification_on_destinations_off.png)
[<img src="images/configure_function_plug_menu_simplification_on_destinations_off_after_device_info.png" width="200" align="right"/>](images/configure_function_plug_menu_simplification_on_destinations_off_after_device_info.png)
[<img src="images/configure_function_plug_menu_simplification_on_destinations_off_after_second_level.png" width="200" align="right"/>](images/configure_function_plug_menu_simplification_on_destinations_off_after_second_level.png)
There is a result of <ins>Show destinations in simple mode</ins> disabling. In this case the `device` button will be shown in the menu of `function` instead of `destination` button.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Configure the alerts
By default all users with `access-level` higher than the `Silent` will have possibility to configure the alerts. In the ATM alert means notification about the state change of the `state` of the `device`. There are two options to configure the alerts:
* <ins>For the "Primary state" of the device</ins> - there is a special button in the device menu <ins>Subscribe on alert</ins>. For the `boolean` and `enumerable` states it will immediately switch the alert `on` or `off`. For the `numeric` states it will open the submenu to configure the alert thresholds.
* <ins>For any state, except non enumerable `strings`</ins> - the special submenu <ins>Extra alert management</ins> will be shown. It has a list of all available states of the `device` with the possibility to configure the alerts for each of them.

#### Subscribe on alert
As it stated before - after pressing the `button` <ins>Subscribe on alert</ins> the subscription mode on alert for the "Primary state" will be changed immediately.

[<img src="images/alerts_home-office_plug_enable.png" width="200" align="left"/>](images/alerts_home-office_plug_enable.png)
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Receive two alerts
Now, will change the plug state outside the menu twice - from `off` to `on` and back.
When alert is came, the menu message will be deleted and sent as new, i.e. you will receive appropriate notification from the Telegram, if it is configured. And appropriate chat will be marked as having the unread message.

[<img src="images/alerts_home-office_plug_on_and_off_messages.png" width="200" align="left"/>](images/alerts_home-office_plug_on_and_off_messages.png)
There are three options to react on alerts:
* <ins>Acknowledge alert</ins> - clear last alert message and mark it as acknowledged.
* <ins>Acknowledge and unsubscribe</ins> - clear last alert message, mark it as acknowledged and unsubscribe from the alert.
* <ins>Acknowledge all alerts</ins> - clear all alert messages and mark them as acknowledged.
<br clear="left"/>

**Please note:** if the `state` is changed inside the menu, the alert will not be generated for user who made this change.

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Acknowledge alert
There is result of the `Acknowledge alert` button pressing. The last alert message is cleared and marked as acknowledged. And as it now there is only one alert message, the
`button` <ins>Acknowledge all alerts</ins> is gone.

[<img src="images/alerts_home-office_plug_one_message_acknowledged.png" width="200" align="left"/>](images/alerts_home-office_plug_one_message_acknowledged.png)
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Alerts history
And now the alerts history is not empty. It has two alert messages, which are already acknowledged.

[<img src="images/alerts_history_after_two_alerts.png" width="200" align="left"/>](images/alerts_history_after_two_alerts.png)
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Configure the triggers
Users with appropriate rights has possibility not only to configure the alerts, i.e. notifications about changing the values of the `device's` `states`, but also to configure the triggers, i.e. the actions that will be done after the `state` of the `device` will be changed. The triggers can be configured for the `boolean`, `numeric` and `enumerable` states of the `device`. The triggers can be configured for the any `state` of the `device`.
In example the [Additional function "Environment"](#additional-function-environment) will be used to configure the triggers.

#### Configuring trigger for the temperature sensor

##### Selecting the state for the trigger creation
If current user has appropriate rights, in menu of the current device for them will be available the menu item <ins>Manage triggers</ins>:

[<img src="images/trigger_temperature_office_sensor_triggers_list.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_triggers_list.png)
Which will consists all states, for which can be set appropriate trigger
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_list_initial.png" width="200" align="right"/>](images/trigger_temperature_office_sensor_temperature_triggers_list_initial.png)
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Create new trigger - set the threshold
After selecting the menu item <ins>Add item</ins> the menu to set the `threshold` value for the trigger will appear:
* [<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_initial.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_initial.png) - the initial state of the menu. There is possible to enter the value manually, or by pressing the appropriate buttons, to set the threshold value in several steps. Target value is 23 C;
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_plus_20.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_plus_20.png) - <ins>20</ins> (i.e. +20) is pressed. Apply button will show the current value, which can be set;
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_plus_2.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_plus_2.png) - <ins>2</ins> is pressed. Apply button is showing the 22 C;
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_plus_1.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_plus_1.png) - <ins>1</ins> is pressed. Then  press the <ins>Apply</ins> button to set the threshold value.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Configure the newly created trigger
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_after_apply.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_after_apply.png)
It has a several menu items:
* <ins>Enabled</ins> - the switch to enable or disable the trigger. By default it is disabled. And the appropriate icon is shown in the menu.
* <ins><Current threshold value></ins> - the value of current threshold. It can be changed by pressing this button at any time.
* Two buttons <ins>⤒</ins> and <ins>⤓</ins> with appropriate icons. It is used to define a direction of the threshold crossing. I.e. when the trigger should be activated - when the value of the `state` will be changed to be greater(or equal) or less than the threshold value. By default it is set to `⤒` - i.e. the trigger will be activated when the value of the `state` will be changed to be greater(or equal) than the threshold value.
* <ins>Validation interval</ins> - the interval in seconds to validate the trigger. By default it is set to 0 seconds. So, if during the validation interval the value of the `state` will be changed back to the value not crossed threshold - the trigger will not be activated.
* <ins>Date/time ranges</ins> - the submenu to define the date/time ranges when the trigger can be activated. By default it is set to empty value, i.e. the trigger can be activated at any time.
* <ins>Conditions</ins> - a list of the `states` and its values with appropriate "relations" to the some figures. By default it is set to empty list.
* <ins>Attribute/Button</ins> - the submenu to define the `state`, which has to be changed to activate the trigger.
* <ins>Set to</ins> - the submenu to define the value, which will be set to previously defined <ins>Attribute/Button</ins> after the trigger will be activated. Will be shown only if the <ins>Attribute/Button</ins> is set.
* <ins>Do not change externally set values</ins> - the switch to not change the <ins>Attribute/Button</ins> value, if it was changed externally, not by script. By default it is set to `false`. Will be shown only if the <ins>Attribute/Button</ins> is set.
* <ins>Additional targets</ins> - the list of pairs of `states` and its values to set after the trigger will be activated. By default it is set to empty list. Will be shown only if the <ins>Attribute/Button</ins> is set.
* <ins>Log</ins> - the button to set the logging on of the trigger. By default it is set to `false`.
* <ins>Users</ins> - the submenu to define the users, which will be notified about the trigger activation. By default it is set to empty list.
* <ins>Delete item</ins> - the button to delete the trigger.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Set the Validation interval
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_validation_interval.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_validation_interval.png)
For example it will be set to the 10 seconds.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Set the Date/time ranges
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_date_time_ranges.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_date_time_ranges.png) - there are several options to set the date/time ranges:
* <ins>Hours</ins> - the hours to define the time range. By default it is set to empty, i.e. 0-23, and the trigger can be activated at any time.
* <ins>Time ranges<ins> - a list of time pairs to define the time range. Will not be available if the <ins>Hours</ins> set. And visa versa.
* <ins>Months</ins> - the months to define the time range. By default it is set to empty, i.e. 1-12, and the trigger can be activated at any month.
* <ins>Quarters</ins>> - the quarters to define the time range. By default it is set to empty, i.e. 1-4, and the trigger can be activated at any quarter. Will not be available if the <ins>Months</ins> or <ins>Seasons of Year</ins> set. And visa versa.
* <ins>Seasons of Year</ins> - the seasons of year to define the time range. By default it is set to empty, i.e. 1-4, and the trigger can be activated at any season of year. Will not be available if the <ins>Months</ins> or <ins>Quarters</ins> set. And visa versa.
* <ins>Date ranges</ins> - the list of date of the year pairs to define the date range. By default it is set to empty, and the trigger can be activated at any date of the year. Will not be available if the <ins>Months</ins> or <ins>Quarters</ins> or <ins>Seasons of Year</ins> set. And visa versa.
* <ins>Weekdays</ins> - the weekdays to define the time range. By default it is set to empty, i.e. Mon-Sun, and the trigger can be activated at any weekday.
<br clear="left"/>

[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_date_time_ranges_hours.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_date_time_ranges_hours.png)
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_date_time_ranges_hours_after_apply.png" width="200" align="right"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_date_time_ranges_hours_after_apply.png)
Going to set the hours range from 9:00 to 22:00.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Set the Attribute/Button
When it pressed - the menu, similar to the Main menu wil be shown, but buttons will show the all enabled `states`.
* [<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_attribute_button_main_menu_level.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_attribute_button_main_menu_level.png) - the level equal to the Main menu level. Going to select the `Plugs` submenu.
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_attribute_button_plugs_level.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_attribute_button_plugs_level.png) - the level equal to the `device` info submenu level. Gong to select the "Office heater" device.
<br clear="left"/>
* [<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_attribute_button_office_heater_level.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_attribute_button_office_heater_level.png) - the level equal to the `device` info submenu level. Going to select the `temperature` state of the "Office heater" device.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Set to
After the <ins>Attribute/Button</ins> is set, the submenu <ins>Set to</ins> will be shown. It will give possibility to define a target value of appropriate `state`.
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_after_target_is_set.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_after_target_is_set.png)
<br clear="left"/>

[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_to_initial.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_to_initial.png)
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_to_before_apply.png" width="200" align="right"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_set_to_before_apply.png)
Going to set "Off" as target value.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Enable logging and message to user
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_message_to_user.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_message_to_user.png)
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_enable_logging.png" width="200" align="right"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_enable_logging.png)
Going to select the users, which will receive appropriate notifications, enable the logging and the trigger itself.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Saving the trigger
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_before_save.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_before_save.png)
[<img src="images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_saved.png" width="200" align="right"/>](images/trigger_temperature_office_sensor_temperature_triggers_new_threshold_saved.png)
To save the trigger:
* press the <ins>Back</ins> button to return to the trigger submenu;
* press the <ins>Apply</ins> button to save the trigger.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Trigger in action
* [<img src="images/trigger_temperature_office_sensor_temperature_trigger_in_action_heater_is_on.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_trigger_in_action_heater_is_on.png) - Switch on the heater, so the temperature will growing up;
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_trigger_in_action_heater_is_triggered_to_off.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_trigger_in_action_heater_is_triggered_to_off.png) - After some time temperature are reached the threshold and trigger is activated. The heater is switched off. Two notifications are sent to the user:
  * the first one - about the trigger activation;
  * the second one - about the state change of the `device`.
The latest one is visible in the menu, first one will be visible after other will be acknowledged.
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_trigger_in_action_heater_trigger_activation_message.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_trigger_in_action_heater_trigger_activation_message.png) - The trigger activation message.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Triggers log
If trigger is configured for the "logging" - the log will be shown in the [Triggers management Menu](#triggers-management-menu) -> <ins>Triggers logs</ins> submenu.

* [<img src="images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_main_level.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_main_level.png) - The triggers logs - first level.
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_second_level.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_second_level.png) - The triggers logs - second level.
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_device_level.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_device_level.png) - The triggers logs - `device` level.
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_states_level.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_states_level.png) - The triggers logs - `states` level.
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_trigger_level.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_trigger_level.png) - The triggers logs - `trigger` level.
<br clear="left"/>

* [<img src="images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_exact_message.png" width="200" align="left"/>](images/trigger_temperature_office_sensor_temperature_trigger_triggers_log_exact_message.png) - The triggers logs - the exact message.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Configure the reports
To show the procedure of `report` configuration will add one more `function` and two more `destinations` to the menu.  and the `destinations` will be `Hall` and `Bathroom`.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Additional function "Environment"
The `function` will be `Environment` to work with environmental sensors.

[<img src="images/function_environment_configuration.png" width="200" align="left"/>](images/function_environment_configuration.png)
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Additional destinations "Hall" and "Bathroom"
[<img src="images/destination_hall_configuration.png" width="200" align="left"/>](images/destination_hall_configuration.png)
[<img src="images/destination_bathroom_configuration.png" width="200" align="right"/>](images/destination_bathroom_configuration.png)
The `destinations` will be `Hall` and `Bathroom` has the appropriate sensors installed.

<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### How the menu is changed

The main menu(`functions`) level.

[<img src="images/menu_with_environment_main_menu_level.png" width="200" align="left"/>](images/menu_with_environment_main_menu_level.png)
<br clear="left"/>

The `destinations` submenu level.

[<img src="images/menu_with_environment_function_menu_level.png" width="200" align="left"/>](images/menu_with_environment_function_menu_level.png)
<br clear="left"/>

The `device` info submenu.

[<img src="images/menu_with_environment_bathroom_device.png" width="200" align="left"/>](images/menu_with_environment_bathroom_device.png)
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Configure the Temperature report
**Please be aware:** as the `simpleReports` is not standard `ioBroker` enumeration, it has to be created by you manually.

[<img src="images/reports_menu.png" width="200" align="left"/>](images/reports_menu.png)
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Create the report itself
Press the <ins>Add item</ins> `button`.

###### Set new report Id
[<img src="images/report_temperature_set_id.png" width="200" align="left"/>](images/report_temperature_set_id.png)
[<img src="images/report_temperature_set_id_input.png" width="200" align="right"/>](images/report_temperature_set_id_input.png)
The `Id` of the report has to be unique. In this case it will be `Temperature`.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Confirm creation of the report
[<img src="images/report_temperature_confirm_creation.png" width="200" align="left"/>](images/report_temperature_confirm_creation.png)
[<img src="images/report_temperature_created.png" width="200" align="right"/>](images/report_temperature_created.png)
After the `Id` is set, the report is created and shown in current menu.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Add items to the report
Press the <ins>Edit report items</ins> `button`.

[<img src="images/report_temperature_edit_report_items.png" width="200" align="left"/>](images/report_temperature_edit_report_items.png)
Due to the report is empty, the only one `button` - <ins>Add item</ins> will be shown.
<br clear="left"/>

Then press the <ins>Add item</ins> `button`.
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Query items for the report
[<img src="images/report_temperature_query_items.png" width="200" align="left"/>](images/report_temperature_query_items.png)
There are several options to query the items for the report:
* <ins>"Destinations" to query new items (s, a)</ins> - the list of all available `destinations` to choose the `device` from. Where `s` - count of selected `destinations`, and `a` - count of all available `destinations`.
* <ins>State to query new items(state)</ins> - the string identifier of the `state` to choose the `device` state from the `ioBroker` objects tree. It has to be set the last part in the `state` identifier, like 'temperature` in this case.
* <ins>role to query new items (role)</ins> - the string identifier of the `role` to choose the `device` state from the `ioBroker` objects tree.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Check destinations
[<img src="images/report_temperature_query_items_destinations.png" width="200" align="left"/>](images/report_temperature_query_items_destinations.png)
In this case the `destinations` will not be individually selected, as all of them has appropriate sensor.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Set the state
[<img src="images/report_temperature_query_items_state_input.png" width="200" align="left"/>](images/report_temperature_query_items_state_input.png)
[<img src="images/report_temperature_query_items_updated.png" width="200" align="right"/>](images/report_temperature_query_items_updated.png)
After the at least `state` is set, the <ins>Start search for items</ins> `buttons` is shown.
<br>
Press it to get the list of available `devices` with the appropriate `state` and selected `destinations`.
<br>
If no `destinations` are selected, the list of all available `destinations` will be used to search items.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Select exact items for the report
[<img src="images/report_temperature_query_items_select_items.png" width="200" align="left"/>](images/report_temperature_query_items_select_items.png)
[<img src="images/report_temperature_query_items_selected_items.png" width="200" align="right"/>](images/report_temperature_query_items_selected_items.png)
After search will be finished, the list of available `devices` per appropriate `destinations` will be shown.
* <ins>`Destination` (a, m)</ins> - the name of the `destination` and the count of states for the report. Where `a` - count of all available states, and `m` - count of marked states.
* <ins>Process marked</ins> - add only marked states to the report.
* <ins>Process all</ins> - add all found states to the report.
The result of <ins>Process all</ins> button pressing is shown in the right image.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Finalizing the report configuration
[<img src="images/report_temperature_final.png" width="200" align="left"/>](images/report_temperature_final.png)
The `reports` has a lot of common configuration options with `functions` and `destinations`. The `report` can be renamed, icon can be changed, added to the sorting groups and finally - the `report` can be enabled or disabled.
<br>
Specific options:
* <ins>Always expanded</ins> - to show detailed information despite the `report` is included states only from one `function`.
* <ins>Graphs is enabled</ins> - to show the appropriate `buttons` with time ranges to report generations under the report. If the history adapter is configured.

As result at least one `report` is configured and enabled and the appropriate main menu item `reports` will be shown.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### The report in action
The main menu(`functions`) level.

[<img src="images/report_temperature_in_action_main_menu_level.png" width="200" align="left"/>](images/report_temperature_in_action_main_menu_level.png)
<br clear="left"/>

The `reports` list menu.

[<img src="images/report_temperature_in_action_reports_level.png" width="200" align="left"/>](images/report_temperature_in_action_reports_level.png)
<br clear="left"/>

The "Temperature" report

[<img src="images/report_temperature_in_action.png" width="200" align="left"/>](images/report_temperature_in_action.png)
[<img src="images/report_temperature_in_action_expanded.png" width="200" align="right"/>](images/report_temperature_in_action_expanded.png)
On the left side is a "usual" `report` format. On the right - `report` is expanded, as the <ins>Always expanded</ins> option is enabled.
<br clear="left"/><br clear="right"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

## Setup Menu
[<img src="images/menu_setup.png" width="200" align="left"/>](images/menu_setup.png)
The configuration of the Auto Telegram Menu (ATM) script is done via the menu of the script itself. The configuration is divided into several parts, such as [Configuration](#configuration-menu), [Functions](#functions-menu), [Destinations](#destinations-menu), [Reports](#reports-menu), [Translations](#translations-menu), [Users](#users-menu), [Roles](#roles-menu), [Updates](#updates-menu), [Extensions](#extensions-menu), [Backup](#backup-menu), [Triggers management](#triggers-management-menu), and [Alerts](#alerts-menu).
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Configuration Menu
The configuration menu is used to manage the basic settings of the Auto Telegram Menu (ATM) script. Configurations options are divided into two types: system level and user level.

[<img src="images/menu_configuration.png" width="200" align="left"/>](images/menu_configuration.png)

The point of difference between this two types is that the system level options are not only applied to all users, but also can be changed only by users with the `admin` role. The user level options ha a two levels of applicability - "global" and "local". The "global" level is applied to all users, while the "local" level is applied only to the current user.  The "global" level can be changed by users with the `admin` role, while the "local" level can be changed by any user and applied only to the current user.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### System level options
[<img src="images/menu_configuration_system_level.png" width="200" align="left"/>](images/menu_configuration_system_level.png)

* <ins>List of command to call the menu</ins> - a list of commands that can be used to call the menu. By default, the command is `/menu`.
* <ins>Maximum buttons count for one screen</ins> - the maximum number of buttons that can be displayed on one screen. By default, it is set to 28.
* <ins>Menu full refresh interval, sec</ins> - the interval in seconds for a full menu refresh. By default, it is set to 0 seconds, i.e. disabled.
* <ins>ID and Instance of history adapter</ins> - the ID and instance of the history adapter used to get historical data for the graph. By default, it is set to `history.0`.
* <ins>Graphs templates folder in eCharts</ins> - the folder in the eCharts adapter where the templates for the graphs are stored. By default, it is set to `AutoTelegramMenu`.
* <ins>Use original object attributes values for aliases</ins> - a switch to use the original object attributes values for aliases. When set to `true`, ATM will get "common" attributes of states from the original states, on which aliases are pointing. By default, it is set to `true`.
* <ins>Don't show attributes without data</ins> - a switch to hide attributes without data. When set to `true`, ATM will not show attributes without data. By default, it is set to `true`.
* <ins>Allow to delete an empty Enums</ins> - a switch to allow deleting empty Enums. When set to `true`, ATM will allow deleting empty Enums. By default, it is set to `true`.
* <ins>Amount of backup copies</ins> - the amount of backup copies of configuration to keep. By default, it is set to 7.
* <ins>Alert messages default template for triggers</ins> - the default template for alert messages. By default, it is set to `${targetFunctionName} "${targetDeviceName} ${translations(In).toLowerCase} ${targetDestinationName} ${targetStateName} ${translations(HasChangedTo).toLowerCase} "${targetStateValue}" ${translations(IsTriggeredBy).toLowerCase} ${translations(TriggerWithId).toLowerCase} "${triggerId}" ${translations(Because).toLowerCase} ${alertFunctionName} "${alertDeviceName} ${translations(In).toLowerCase} ${alertDestinationName}" ${alertStateName} ${translations(HasChangedTo).toLowerCase} "${alertStateValue}"`.
* <ins>Check for possible alert states on startup</ins> - a switch to check for possible alert states on startup. When set to `true`, ATM will check for possible alert states on startup, by comparing last stored value with current one for each monitored states. By default, it is set to `false`.
* <ins>Allow thresholds for a \"numeric\" string</ins> - a switch to allow thresholds for a "numeric" string. When set to `true`, ATM will be available for a states with 'string' type which is in a fact a `numeric` value. By default, it is set to `false`.
* <ins>Max. count of log records per trigger</ins> - the maximum count of log records per trigger. By default, it is set to 50.
* <ins>Debug mode</ins> - a switch to enable debug mode. When set to `true`, ATM will put a debug messages in the `ioBroker` log. By default, it is set to `false`.
* <ins>Show \"functions\" on the first level of menu</ins> - a switch to show "functions" on the first level of menu. When set to `true`, ATM will show `functions` on the first level of menu, otherwise `destinations` will be used. By default, it is set to `true`.
* <ins>Fast menu generation logic</ins> - a switch to use fast menu generation logic. When set to `true`, ATM will use fast menu generation logic, otherwise the full logic will be used. By default, it is set to `true`.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### User level options
[<img src="images/menu_configuration_user_level.png" width="200" align="left"/>](images/menu_configuration_user_level.png)

* <ins>Alert messages default template</ins> - the default template for alert messages. By default, it is set to `${alertFunctionName} "${alertDeviceName} ${translations(In).toLowerCase} ${alertDestinationName}" ${alertStateName? $value: -} ${alertStateValue}`.
* <ins>Alert messages default template for thresholds</ins> - the default template for alert messages for thresholds. By default, it is set to `${alertFunctionName} "${alertDeviceName} ${translations(In).toLowerCase} ${alertDestinationName}" ${alertStateName? $value: -} ${alertStateValue} [${alertThresholdIcon}${alertThresholdValue}]`.
* <ins>Max text length in one line</ins> - the maximum text length in one line. By default, it is set to 30.
* <ins>Max length modifier for the group chats</ins> - the maximum length modifier for the group chats. Usually the size of message shape is smaller in a group chats. By default, it is set to -4.
* <ins>Clear menu call user message</ins> - a switch to clear menu call user message. When set to `true`, ATM will clear menu call user message, otherwise it will not be cleared. By default, it is set to `true`.
* <ins>Multiline hierarchical captions for menu</ins> - a switch to use multiline hierarchical captions for menu. When set to `true`, ATM will use multiline hierarchical captions for menu, otherwise it will not be used. By default, it is set to `false`.
* <ins>Show \"Home\" button in the menu</ins> - a switch to show "Home" button in the menu. When set to `true`, ATM will show "Home" button in a bottom part of "the menu, otherwise it will not be shown. By default, it is set to `true`.
* <ins>Show \"Horizontal\" navigation buttons</ins> - a switch to show "Horizontal" navigation buttons, i.e. to fast move to the menu item on the same level as current, instead of bo "Back" and select new item. When set to `true`, ATM will show "Horizontal" navigation buttons, otherwise it will not be shown. By default, it is set to `false`.
* <ins>Show command executions result messages</ins> - a switch to show command executions result messages. When set to `true`, ATM will show command executions result pop-up messages, otherwise it will not be shown. By default, it is set to `true`.
* <ins>Graph scales coefficient</ins> - the graph scales coefficient. By default, it is set to 1.
* <ins>Graphs time line intervals</ins> - the graph time line intervals. By default, it is a set of values: ["Two hours", "Six hours", "12 hours", "One day", "Three days", "One week", "Two weeks", "One month", "Three months", "Six months", "One year"].
* <ins>Default \"On\" icon</ins> - the default "On" icon. By default, it is set to `✅`.
* <ins>Default \"Off\" icon</ins> - the default "Off" icon. By default, it is set to `❌`.
* <ins>Alert messages history depth</ins> - the alert messages history depth. By default, it is set to 48 hours.
* <ins>Update the menu message at, HH:MM</ins> - the time to update the menu message. By default, it is set to `12:05`. Messages from a bot in Telegram has limited time to live - 48 hours. To prevent the menu message can't be changed during interaction with user, and not create a new message each time, the script can update the message at the specified time. The time has to be in the format `HH:MM`.
* <ins>Update the menu message on script start, with delay(min)</ins> - the delay in minutes to update the menu message on script start. By default, it is set to 5 minutes. If set to 0, the message will not be updated on script start.
* <ins>Date+Time template</ins> - menu has a time stamp at the beginning of header. Additionally each alert message has a time stamp. This option is used to set a template for the time stamp. By default, it is set to `MM.DD HH:mm:ss`.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Functions Menu
[<img src="images/functions_list_initial.png" width="200" align="left"/>](images/functions_list_initial.png)
By default, the `functions` in the Auto Telegram Menu (ATM) script are equivalent to the `ioBroker` enums with the same ID, specifically the `function` enum. This means that any device or folder in the `ioBroker` object hierarchy can be assigned to a `function` and will be displayed in the menu under the appropriate submenu, if it has also been assigned to the appropriate destination.

Important note: Currently, the assignment of functions and destinations can only be done outside of the Auto Telegram Menu interface, such as through the `ioBroker` web interface or your own/third-party scripts.

When you enter the Functions menu, you will see a list of all available function enums in your system, initially in a disabled status. There is also an additional menu option called "Edit enums".

Each function is represented as a button, and when you press on it, you will enter the [function edit menu](#function-edit-menu).
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Function Edit Menu
There is an example of `function` edit menu for the "standard" function "Window".

[<img src="images/function_edit_window.png" width="200" align="left"/>](images/function_edit_window.png)

##### Function Attributes
* <ins>Is available</ins> - This attribute indicates the availability of the `function`. By default, it means that the corresponding enumeration item in `ioBroker` exists. In the case of `extensions`, it indicates that the appropriate extension is loaded.
* <ins>ID</ins> - the id of related enumeration.
* <ins>Name</ins> - Name of `ioBroker` enumeration, can be changed for internal usage.
* <ins>Primary state</ins> - The "Primary state" refers to the last part of the ID for an `ioBroker` state object. It is used to identify the appropriate devices that can be available in the Auto Telegram Menu (ATM). In order for a device to be available in the ATM, it must be assigned the appropriate `function` and `destination`, and it must have the "Primary state" assigned to it.
* <ins>Index</ins> - The current index in the list of all available `functions`.
* <ins>Previous</ins> - the name of the previous `function` in the list.
* <ins>Next</ins> - the name of the next `function` in the list.
* <ins>Holder</ins> - if the current `function` has a "parent" function, its name will be shown.
* <ins>Can be deleted</ins> - an indicator of zero associated `devices` and `states`.

##### Function buttons and submenus
* <ins>Switch on/off</ins> - button to enable or disable the appropriate `function`. Disabled `function` will not be shown in a menu.
* <ins>👆/👇</ins> - buttons to move current item up and down in a list.
* <ins>Primary state</ins> - button to edit the current "Primary state".
* <ins>Device availability state</ins> - if devices has such type of state, it can be defined there.
* <ins>Icon</ins> - button to change the icon of the current `function`.
* <ins>Rename</ins> - button to change the name of the current `function`.
* <ins>Reread name</ins> - button to reread the name of the current `function` from the `ioBroker` enumeration.
* <ins>Naming declensions</ins> - button to change the naming declination of the current `function`.
* <ins>Group</ins> - button to assign the current `function` to a group. Used to organize the menu.
* <ins>[Devices, buttons, attributes](#function---submenu-to-manage-extensions-devices-buttons-attributes)</ins> - a submenu to manage the extensions, devices, buttons, and attributes of the current `function`.
* <ins>Simple menu mode with one device</ins> - a button to switch the current `function` to a simple mode when it is only one device assigned to the function and appropriate `destination`.
* <ins>Show destinations in simple mode</ins> - a button to switch mode to use or not use destinations as device names in simple mode. Shown only if the <ins>Simple menu mode with one device</ins> is enabled.
* <ins>States in folders</ins> - the switch to identify, if devices has two level of states, i.e. states are in folders inside device.
* <ins>Icon "On"</ins> - button to change the icon of the current `function` in the "On" state.
* <ins>Icon "Off"</ins> - button to change the icon of the current `function` in the "Off" state.
* <ins>Delete item</ins> - button to delete the current `function`. It will not delete the `ioBroker` enumeration item, but it will remove all data related to this `function` from the ATM.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

######  Function - submenu to manage extensions devices, buttons, attributes
This submenu is used to manage the extensions, devices, buttons, and attributes of the current function.

[<img src="images/function_edit_window_devices_buttons_attributes.png" width="200" align="left"/>](images/function_edit_window_devices_buttons_attributes.png)
* <ins>Associated extensions</ins> - submenu to manage the extensions associated with the current `function`.
* <ins>Device names</ins> - submenu to manage the names of the devices associated with the current `function`.
* <ins>Device attributes</ins> - submenu to manage the attributes of the devices associated with the current `function`.
* <ins>Device attributes values translation</ins> - submenu to manage the translation of the values of the attributes of the devices associated with the current `function`.
* <ins>Device buttons</ins> - submenu to manage the buttons of the devices associated with the current `function`.
* <ins>Device buttons values translation</ins> - submenu to manage the translation of the values of the buttons of the devices associated with the current `function`.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Destinations Menu
[<img src="images/destinations_list_initial.png" width="200" align="left"/>](images/destinations_list_initial.png)
By default, the `destinations` in the Auto Telegram Menu (ATM) script are equivalent to the `ioBroker` enums `room` and `people`. This means that any device or folder in the `ioBroker` object hierarchy can be assigned to a `destination` and will be displayed in the menu under the appropriate submenu, if it has also been assigned to the appropriate `function`.
Important note: Currently, the assignment of functions and destinations can only be done outside of the Auto Telegram Menu interface, such as through the `ioBroker` web interface or your own/third-party scripts.

When you enter the Destinations menu, you will see a list of all available destination enums in your system, initially in a disabled status. There is also an additional menu option called "Edit enums".
<br clear="left"/>


##### Destination Edit Menu
There is an example of `destination` edit menu for the "standard" destination "Boxroom"".

[<img src="images/destination_edit_window.png" width="200" align="left"/>](images/destination_edit_window.png)
###### Destination Attributes
* <ins>Is available</ins> - This attribute indicates the availability of the `destination`. By default, it means that the corresponding enumeration item in `ioBroker` exists. In the case of `extensions`, it indicates that the appropriate extension is loaded.
* <ins>ID</ins> - the id of related enumeration.
* <ins>Name</ins> - Name of `ioBroker` enumeration, can be changed for internal usage.
* <ins>Index</ins> - The current index in the list of all available `destinations`.
* <ins>Previous</ins> - the name of the previous `destination` in the list.
* <ins>Next</ins> - the name of the next `destination` in the list.
* <ins>Holder</ins> - if the current `destination` has a "parent" destination, its name will be shown.
* <ins>Can be deleted</ins> - an indicator of zero associated `devices` and `states`.
###### Destination buttons and submenus
* <ins>Switch on/off</ins> - button to enable or disable the appropriate `destination`. Disabled `destination` will not be shown in a menu.
* <ins>👆/👇</ins> - buttons to move current item up and down in a list.
* <ins>Icon</ins> - button to change the icon of the current `destination`.
* <ins>Rename</ins> - button to change the name of the current `destination`.
* <ins>Reread name</ins> - button to reread the name of the current `destination` from the `ioBroker` enumeration.
* <ins>Naming declensions</ins> - button to change the naming declination of the current `destination`.
* <ins>Group</ins> - button to assign the current `destination` to a group. Used to organize the menu.
* <ins>Delete item</ins> - button to delete the current `destination`. It will not delete the `ioBroker` enumeration item, but it will remove all data related to this `destination` from the ATM.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Reports Menu
[<img src="images/reports_list_initial.png" width="200" align="left"/>](images/reports_list_initial.png)
By default the `reports` in the Auto Telegram Menu (ATM) script are equivalent to the `ioBroker` enums with the `simpleReports` ID. And it is doesn't exits in the `ioBroker` by default. Another difference of the `report` - it can be created and managed directly thru the ATM interface.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Edit Enums Menu for Functions and Destinations and Reports
[<img src="images/menu_enums_list.png" width="200" align="left"/>](images/menu_enums_list.png)

The `Edit enums` menu is used to manage the `enums` for the appropriate category of enumerations for the Auto Telegram Menu (ATM) script. It is an equal for all three of them: `functions`, `destinations` and `reports`. Each item has to be associated with the internal enum type in the `ioBroker`. The `functions` and `destinations` are used to generate the menu, while the `reports` are used to generate the reports.
<br clear="left"/>

[<img src="images/enum_edit.png" width="200" align="left"/>](images/enum_edit.png)
You can assign an icon to the enum, or delete it. Delete doesn't mean a deleting enums from an `ioBroker`. It will be deleted only from a list of appropriate "type", used to generate the menu by ATM.
<br clear="left"/>

[<img src="images/enums_list_add_item.png" width="200" align="left"/>](images/enums_list_add_item.png)

When you adding a new enum item the list of available `ioBroker` enums will be shown. You can select one of them and assign to the appropriate "type".

<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Translations Menu
The Auto Telegram Menu (ATM) script supports multi-language mode. The language can be changed in the `Setup` -> `Translations` -> `Language` menu. The script has a set of predefined translations for the main menu items, commands, and text items. The translations can be downloaded, edited, and uploaded back to the script.

[<img src="images/menu_translations.png" width="200" align="left"/>](images/menu_translations.png)
* <ins>[Language](#language)</ins> - button to change the language for all users or only for the current user.
* <ins>[Menu items translations](#menu-items-translations)</ins> - button to manage the translations for the menu items.
* <ins>[Commands translations](#commands-translations)</ins> - button to manage the translations for the commands.
* <ins>[Text items translations](#text-items-translations)</ins> - button to manage the translations for the text items.
* <ins>[Common translations](#common-translations)</ins> - button to manage the translations for the common items.
* <ins>[Translations download](#translations-download)</ins> - button to download the translations from the ATM script to the local file.
* <ins>[Translations upload](#translations-upload-menu)</ins> - button to upload the translations from the local file or from the repository.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Language

Language can be changed in this submenu.

[<img src="images/language.png" width="200"/>](images/language.png)

Depending on a level of access the user can change the language for all users or only for himself.

[<img src="images/language_select.png" width="200"/>](images/language_select.png)

Non admin users can change the language only for themselves and from the predefined list of available languages.
Admin users can change the language for all users and much more - add new language identifiers and then fill all appropriate translations.

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Menu items translations

Translations are separated on several categories. One of them is a menu items, which corresponds to the menu items (buttons) text.

[<img src="images/translations_menu_items_list.png" width="200"/>](images/translations_menu_items_list.png)

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Commands translations

This part consists of another type of buttons text - text related to the internal commands.

[<img src="images/translations_commands_list.png" width="200"/>](images/translations_commands_list.png)

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Text items translations

All other items are covered by this category.

[<img src="images/translations_text_items_list.png" width="200"/>](images/translations_text_items_list.png)

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### "Common" translations
[<img src="images/translations_common_items_list.png" width="200" align="left"/>](images/translations_common_items_list.png)
There is special category - "common" translations can be used by translations of `Buttons` and `Attributes` names in `Functions`. For example - "Battery percentage" can be translated once and reused in all appropriate `functions`.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Translations download

You can download the translations from the ATM script to the local file via Telegram in json format.

[<img src="images/translations_download.png" width="200"/>](images/translations_download.png)

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Translations upload Menu

[<img src="images/translations_upload_menu.png" width="200" align="left"/>](images/translations_upload_menu.png)

* <ins>[Upload directly](#upload-directly)</ins> - button to upload the translations directly from the local file. You have to use standard Telegram file upload procedure.
* <ins>[Upload from repository](#upload-from-repository)</ins> - button to upload the translations from the repository. You have to select the appropriate version of the ATM script from the list of available versions.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Upload directly

Please use standard Telegram file upload procedure. After uploading the file, the ATM script will show the appropriate menu to [process the uploaded translations](#process-uploaded-translations).

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Upload from repository

File with appropriate language will be uploaded from the repository to the ATM script with appropriate tag, equal to the currently installed ATM script. After taking the file from repository, the ATM script will show the appropriate menu to [process the uploaded translations](#process-uploaded-translations-part-selection).

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Process uploaded translations: part selection

[<img src="images/translation_process_part_select.png" width="200" align="left"/>](images/translation_process_part_select.png)

* <ins>Process all</ins> - button to process all translations from the uploaded file. Please be aware, if you will select an <ins>Overwrite</inc> on a next step, all your locally made translations for `Function` `Devices', `Buttons`, `Attributes` and `Attributes Values` will be lost.
* <ins>Core</ins> - button to process only core translations from the uploaded file.
* <ins>Extension</ins> - will be shown instead of `Core` for the `extensions` translations.

<br clear="left"/>
After the selection of the `Translations` part, the ATM script will show the appropriate menu to [select mode of processing](#process-uploaded-translations-mode-selection).

[<img src="images/translation_process_part_select.png" width="200"/>](images/translation_process_part_select.png)

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Process uploaded translations: mode selection

[<img src="images/translation_process_mode_select.png" width="200" align="left"/>](images/translation_process_mode_select.png)

* <ins>Replace</ins> - mode to fully replace all translations in the current part by the data from the uploaded file.
* <ins>Overwrite</ins> - mode to overwrite only the existing translations in the current part by the data from the uploaded file.
* <ins>Enrich</ins> - mode to enrich the existing translations in the current part by the data from the uploaded file.
* <ins>Template</ins> - mode to use the uploaded file as a template for items in the existing translations in the current part.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Users Menu
As it stated before, the Auto Telegram Menu (ATM) script supports multi-user mode. Each user can have their own alerts and configuration parameters. Access to menu items can be managed by assigning appropriate roles to users. Each role can have a set of access masks to control access to specific "Functions" and "Destinations".

[<img src="images/menu_users_list.png" width="200" align="left"/>](images/menu_users_list.png)

Users can't be added thru the ATM interface. It has to be done in the `ioBroker` web interface for appropriate instance of the `ioBroker.telegram` adapter.
<br clear="left"/>

[<img src="images/user_edit.png" width="200" align="left"/>](images/user_edit.png)

Via this menu you can only assign the appropriate role to the user. The role can be assigned only by the user with the `admin` role.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Roles Menu
Auto Telegram Menu (ATM) by default has two predefined `roles` - "defaultAdmin" and "defaultUser". The access to menu items can be managed by assigning appropriate roles to users.

[<img src="images/menu_roles_list.png" width="200" align="left"/>](images/menu_roles_list.png)

Each role can have a set of access masks to control access to specific "Functions" and "Destinations".
<br clear="left"/>

[<img src="images/roles_edit_default_admin.png" width="200" align="left"/>](images/roles_edit_default_admin.png)

The "defaultAdmin" role has full access to all menu items
<br clear="left"/>

[<img src="images/roles_edit_default_user.png" width="200" align="left"/>](images/roles_edit_default_user.png)

The "defaultUser" role has an a "user" access to all menu items, generated by ATM, and a limited access to the "Setup" menu: only to [Configuration](#configuration-menu) options [Translation](#translations-menu) and [Alerts](#alerts-menu) submenus.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Access levels
There are four access levels:

[<img src="images/access_levels.png" width="200" align="left"/>](images/access_levels.png)
* <ins>Full</ins> - full access to the menu item. For system level configuration options it means that the user can change the global settings.
* <ins>Selective</ins> - there is an access equal to the "Power user" of "Write" access level in other systems.
* <ins>Read-only</ins> - there is an access to view the menu item - i.e. devices, but not to change it - i.e. not manage it.
* <ins>Silent</ins> - there is an access similar to the <ins>Read-only</ins>, but without the possibility to add alerts on state changes.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>
### Updates Menu

In this menu you can check for updates of the ATM script from the repository and install them.

[<img src="images/menu_updates.png" width="200" align="left"/>](images/menu_updates.png)

* <ins>Check for updates</ins> - button to set the time, when check for updates of the ATM script from the repository has to be performed. By default, it is set to `24:00`, i.e. - check is disabled. If you want to do check on midnight, you have to set it to `00:00`.
* <ins>Available versions</ins> - submenu to show the list of available versions of the ATM script in the repository.
<br clear="left"/>

[<img src="images/menu_updates_available_versions_list.png" width="200" align="left"/>](images/menu_updates_available_versions_list.png)

Each available version has a button to install it. The installation process is done via the [ATM Installer](#atm-installer) (without additional user involvement).
Currently naming convention for the versions is `vX.Y.Z(a.b.c)`, where `vX.Y.Z` is a `tag` name and `a.b.c` is a version of script itself.
`X` or `a` is a major version, `Y` or `b` is a minor version and `Z` or `c` is a patch version.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Extensions Menu

This submenu is used to install and manage the extensions of the Auto Telegram Menu (ATM) script. The extensions are used to extend the functionality of the ATM script.
There are two types of extensions:
* `function` - when the extension provided a new `function` to the ATM script. It can be used to provide new submenu in the menu. As example - `AccuWeather` and `ZigBee` extensions. Such type of extensions should not only installed and enabled, but also provided by them `function` has to be enabled in appropriate [Functions menu](#functions-menu).
* `attributes` - when the extension provided a new `attributes` for the existing `function`. It can be used to provide new `Buttons` or `Attributes` or `AttributesProperties` for the existing `Devices` or `States`. As example - `Pet Feeder` and `Scheduler` extensions. These extensions, after installing and enabling, has to be associated with appropriate `functions` in the [Function Edit Menu](#function-edit-menu) -> [Devices, buttons, attributes](#function---submenu-to-manage-extensions-devices-buttons-attributes).

[<img src="images/menu_extensions.png" width="200" align="left"/>](images/menu_extensions.png)
* <ins>Respond timeout for Extensions, ms</ins> - the timeout in milliseconds for the response from the `extension`. By default, it is set to 500 ms. Used for the `extensions` initialization and interaction, if it is not redefined via extension properties.
* <ins>Extensions info refresh interval, h</ins> - the interval in hours for the refresh of the `extensions` info from already installed `extensions`. By default, it is set to 6 hours.
* <ins>[Extensions list](#extensions-list)</ins> submenu displayed the list of `extensions` known by current instance of ATM script. It can be as `extensions` in repository, as already installed `extensions`.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Extensions list
[<img src="images/menu_extensions_list.png" width="200" align="left"/>](images/menu_extensions_list.png)

* <ins>Refresh</ins> - button is used to refresh the info from the currently executed `extensions` and all related data from the repository.

<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Extension info
Each extension has a set of properties and actions, which can be used to manage the extension. The properties can be changed only by the user with the `admin` role.

[<img src="images/menu_extension_info.png" width="200" align="left"/>](images/menu_extension_info.png)


###### Extension attributes
* <ins>Is available</ins> - This attribute indicates the availability of the `extension`. It means that the corresponding `extension` is installed, started and `ATM` can interact with it.
* <ins>Type</ins> - the type of the `extension`. It can be `function` or `attributes`. Details see above.
* <ins>Script</ins> - the name of the script of the `extension`.

Additionally this part of menu can consists ome additional information, related to the type of extensions and their properties.
<br clear="left"/>

[<img src="images/menu_extension_info_installed.png" width="200" align="left"/>](images/menu_extension_info_installed.png)
##### Extension buttons and submenus
* <ins>Enabled</ins> - button to enable or disable the appropriate `extension`. Disabled `extension` will not be used by ATM.
* <ins>Start/Stop</ins> - button to start or stop the appropriate `extension`. Only started `extensions` can be used by ATM.
* <ins>Uninstall</ins> - button to uninstall the appropriate `extension`. Will be available only for installed and not executed `extensions`. Will remove a script of the `extension` from the `ioBroker` and all related data from ATM.
* <ins>Delete item</ins> - button to delete the information about current `extension` from the ATM. Available only for not installed `extensions`.
* <ins>Respond timeout for Extensions, ms</ins> - the timeout in milliseconds for the response from the `extension`. Used for exact `extension` after it's initialization.
* <ins>Translations</ins> - submenu to manage the translations of the `extension`. Similar to the [[Translations menu](#translations-menu)].
* <ins>[Available versions](#extension-available-versions</ins> - submenu to show the list of available versions of the `extension` in the repository. Similar to the [[Updates](#updates-menu)] -> [<ins>Available versions</ins>] submenu.

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

###### Extension available versions
[<img src="images/extension_available_versions_list.png" width="200" align="left"/>](images/extension_available_versions_list.png)
This part is equal to the [[Updates](#updates-menu)] -> [<ins>Available versions</ins>] submenu. Each available version has a button to install it.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Backup Menu
This menu is used to manage the backup of the ATM configuration. The backup is done in the form of a JSON file, which can be used to restore the configuration of the ATM script. The destination - is "data" folder of the ioBroker instance, where ATM script is installed.
[<img src="images/menu_backup.png" width="200" align="left"/>](images/menu_backup.png)
* <ins>Create backup</ins> - button to create a "manual" backup of the ATM configuration.
* <ins>[Restore from backup](#restore-from-backup)</ins> - submenu to process the existing backups.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

#### Restore from backup
Consists of the list of available backups, which can be used to restore the ATM configuration. There are two types of backups:
* `manual` - created by the user.
* `auto` - created by the ATM script automatically.
The type of content of the backup is the same, the separation is made only for the user convenience.

[<img src="images/menu_backup_restore_list.png" width="200"/>](images/menu_backup_restore_list.png)

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

##### Backup manage
[<img src="images/backup_restore_from_backup.png" width="200" align="left"/>](images/backup_restore_from_backup.png)
* <ins>Restore all</ins> - button to restore all data from the selected backup. Will overwrite all current ATM data.
* <ins>Restore configuration</ins> - button to restore only configuration data from the selected backup. Will overwrite all current ATM [Configuration](#configuration) options data.
* <ins>Restore "functions", "destinations" and reports</ins> - button to restore only "functions", "destinations" and reports data from the selected backup. Will overwrite all current ATM [Functions](#functions-menu), [Destinations](#destinations-menu) and [Reports](#reports-menu) data.
* <ins>Restore alerts</ins> - button to restore only alerts and triggers data from the selected backup. Will overwrite all current ATM [Alerts](#alerts-menu) and [Triggers](#triggers-management-menu) data.
* <ins>Delete item</ins> - button to delete the selected backup.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Triggers management Menu

[<img src="images/menu_manage_triggers.png" width="200" align="left"/>](images/menu_manage_triggers.png)
* <ins>Triggers logs</ins> - submenu to show the list of all triggers logs. It has hierarchical structure similar to the main menu of ATM down to a single `state` level.
* <ins>Configured triggers</ins> - submenu to show the list of all configured triggers. It has hierarchical structure similar to the main menu of ATM down to a single `state` level.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Alerts Menu

[<img src="images/menu_alerts.png" width="200" align="left"/>](images/menu_alerts.png)
* <ins>Alerts history</ins> - submenu to show the list of history of all alerts for the current user.
* <ins>Subscribed alerts</ins> - submenu to show the list of all configured alerts for the current user. It has hierarchical structure similar to the main menu of ATM down to a single `state` level.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

# Core scripts

## Auto Telegram Menu Main Script
There is a [AutoTelegramMenuMainScript.js](AutoTelegramMenuMainScript.js) script, which holds all [functionality](#usage).

### Installation
All installation and initial configuration is done via [ATM installer script](#atm-installer), please see appropriate part of this file. There is only two prerequisites:
 - [ioBroker Javascript Script Engine](https://github.com/ioBroker/ioBroker.javascript) has to be installed and operational;
 - [ioBroker telegram adapter](https://github.com/iobroker-community-adapters/ioBroker.telegram/) has to be installed and operational, i.e. bot is configured and at leas one user has to be configured to work with this adapter.

After completing the installation process using the [ATM Installer](#atm-installer), your Telegram bot will be ready to respond to user requests.
Now you can [call](#how-to-call-the-menu) it.
If everything is working correctly, you will see the main menu of the script in the appropriate chat.

[<img src="images/menu_main_initial.png" width="200" align="left"/>](images/menu_main_initial.png)

The menu will be displayed in the language currently set in your Telegram client. If the language is not available, the menu will be shown in English.
<br clear="left"/>
<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

### Initial setup
 - The first step of configuration is can be a language change, if you not satisfied with the current: `Setup` -> [Translations](#translations-menu) -> `Language`.
 - Next, if you only one user of a `Auto Telegram Menu` you can skip configuration of [Users](#users-menu) and [Roles](#roles-menu). Otherwise I can recommend to leave only one user with assigned `admin` role.
 - The core thing for the `Auto Telegram Menu` is a [Functions](#functions-menu) and [Destinations](#destinations-menu), thats why it has to be configured next after [Translation](#translations-menu) and [Users](#users-menu) and [Roles](#roles-menu).

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

## ATM Installer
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


<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

# Extensions for ATM

## ATM Extension AccuWeather
ATM Extension AccuWeather based on [ioBroker.accuweather adapter](https://github.com/iobroker-community-adapters/ioBroker.accuweather)

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

## ATM Extension Scheduler
ATM Extension Scheduler, based on [ioBroker.scheduler adapter](https://github.com/ioBroker/ioBroker.scheduler)

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

## ATM Extension Pet Feeder Tuya
ATM Extension Pet Feeder Tuya, based on [ioBroker.tuya adapter](https://github.com/Apollon77/ioBroker.tuya) and specific devices.

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

## ATM Extension ZigBee
ATM Extension ZigBee, based on  [ioBroker.zigbee adapter](https://github.com/ioBroker/ioBroker.zigbee) with only one function - `pairing`.

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

## ATM Extension Marstek Cloud
ATM Extension Marstek Cloud, based on the ioBroker `marstek-cloud` adapter, which reads Marstek batteries (Venus, B2500, Jupiter) through the Marstek cloud. It is a `function` extension and it is read-only, as the adapter is.
It lists the batteries of all running instances of the adapter, with the state of charge on each button. For each battery it shows an overview (charge, battery/grid/AC power, working status and mode, cloud and responding indicators) and the pages:
* `Status` - state of health, CT, limits, depth of discharge, backup, peak shaving, error and warning codes;
* `Energy` - charged, discharged and PV energy for today, the month and in total;
* `BMS` - pack voltage, current, temperatures, cell voltage min/max/spread, and the `Cells` page with each cell's voltage;
* `Schedule` - the active time slots with weekdays and power;
* `Information` - device type, firmware versions, MAC, broker, WiFi, local API.

The `Refresh` button asks the battery for fresh data (the adapter's `control.refresh` state). The reply comes a few seconds later and is shown the next time the page is opened.

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>

# Credits
This script is initially inspired by the Telegram menu script from Vladimir Vilisov aka [instalator](https://github.com/instalator) .

<p align="right"><sub><a href="#table-of-contents">[Table of contents]</a></sub></p>