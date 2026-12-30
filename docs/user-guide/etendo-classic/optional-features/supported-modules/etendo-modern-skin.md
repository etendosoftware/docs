---
tags:
  - Etendo Classic
  - User Interface
  - Modern Skin
  - Look and Feel
---

# Etendo Modern Skin

:octicons-package-16: Javapackage: `com.etendo.modern.skin`

## Overview

Etendo Modern Skin gives Etendo Classic the look of the new Etendo user interface. The windows, processes, reports and data are the same. Only their appearance changes:

- A side navigation panel with the application menu, a search box and the recently used windows and documents.
- A top bar with the window title, the record count and round buttons for alerts, help, profile and log out.
- A toolbar drawn as one bar, with the processes of the window grouped in an **Actions** menu.
- Grids and forms with the typography, spacing and colors of the new interface, and form sections drawn as cards.
- A **Fields** and **Columns** menu to choose which fields and columns each user sees.
- A login page in the same style.

![Workspace with the side navigation panel](../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/workspace.png)

![Sales Order grid](../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/grid.png)

![Sales Order form](../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/form.png)

The skin does not change any Etendo Classic file and does not add tables or columns. Turning it off returns the standard appearance at the next login.

!!!info
    The skin applies to Etendo Classic in a desktop browser. It does not change Etendo Mobile or the new Etendo user interface.

## Installation

The module works with Etendo Classic 25.4 to 27.1 and depends on the *User Interface Application* module.

1. In the `build.gradle` file of the Etendo project, add the module to the `dependencies` area:

    === ":material-language-java: JAR Format"

        ```groovy title="build.gradle"
        dependencies {
            implementation('com.etendo:modern.skin:1.1.0')
        }
        ```

    === ":octicons-package-16: Sources Format"

        ```groovy title="build.gradle"
        dependencies {
            moduleDeps('com.etendo:modern.skin:1.1.0@zip'){ transitive = true }
        }
        ```

        Then run `./gradlew expandModules`.

2. Run the update and the build:

    ```bash
    ./gradlew update.database smartbuild
    ```

3. Restart Tomcat.

For the formats and the authentication to the package repository, see [Install Modules in Etendo Classic](../../../../developer-guide/etendo-classic/getting-started/installation/install-modules-in-etendo.md).

Once installed, the skin is on for every user with the default appearance and the side navigation.

### Spanish translation

The skin shows a few words of its own: the **Actions** menu, the **Fields** and **Columns** menus, the record count and the notices about hidden fields. They come in English. For Spanish, install the translation module `com.etendo.modern.skin.es_es` in the same way (`com.etendo:modern.skin.es_es:1.0.0`). The rest of the interface keeps the translation of Etendo Core.

### Uninstallation

To turn the skin off without uninstalling it, set the **Modern Skin Enabled** preference to `N`. The standard appearance returns at the next login. See [Several skins in the same environment](#several-skins-in-the-same-environment).

To remove the module, uninstall it as any other module, run `./gradlew update.database smartbuild` and restart Tomcat. The module rows leave the database with it.

## Several skins in the same environment

Several skins can be installed in the same environment at the same time. None of them replaces the others, and the standard Etendo skin is always available. A preference turns each skin on or off, so the skin of the environment is a configuration choice and does not require uninstalling any module.

For example, an environment with these modules installed offers three appearances:

| Appearance | Module | Preference that turns it on |
| --- | --- | --- |
| Standard Etendo skin | Included in Etendo Core | Applies when no other skin is on |
| Etendo UI Legacy | `com.smf.userinterface.skin.legacy` | **LegacySkin** (`SKINLEG_LegacySkin`) set to `Y` |
| Etendo Modern Skin | `com.etendo.modern.skin` | **Modern Skin Enabled** (`ETMSK_Enabled`) set to `Y` (the default after installation) |

When a session starts, Etendo resolves the skin in this order:

1. If **LegacySkin** is `Y`, the session uses the Legacy skin. The Modern Skin does not apply, even if it is enabled.
2. Otherwise, if **Modern Skin Enabled** is `Y`, the session uses the Modern Skin.
3. Otherwise, the session uses the standard Etendo skin.

Set the skin of the whole environment with a preference at system level, and override it for a client, an organization, a role or a user. To switch between skins, change the preference and log in again. Some common cases:

| Goal | Preferences |
| --- | --- |
| Modern Skin for everyone | Nothing to configure after installation. |
| Standard skin for everyone, keeping the Modern Skin installed | **Modern Skin Enabled** = `N` at system level. |
| Standard skin by default, Modern Skin only for some users | **Modern Skin Enabled** = `N` at system level, and `Y` for those users, roles or clients. |
| Modern Skin by default, standard skin for a role | **Modern Skin Enabled** = `N` for that role. |
| Legacy skin for a client | **LegacySkin** = `Y` for that client. |

The login page appears before there is a user, so it follows the system-level value only. With **Modern Skin Enabled** = `N` at system level, everyone sees the standard login page, including the users who have the Modern Skin after logging in.

!!!note
    The same precedence rules apply to every preference: see [Which value applies](#configuration) in the next section.

## Configuration

The skin reads three preferences. The module creates them at system level with their default values. Override any of them for a client, an organization, a role or a user.

:material-menu: `Application` > `General Setup` > `Application` > `Preference`

1. Create a record and check **Property List**.
2. In **Property**, select one of the preferences below.
3. Fill in **Value**.
4. Set the visibility: **Visible at Client**, **Visible at Organization**, **Visible at Role** or **Visible at User**.
5. Save and log in again. The skin reads the preferences when the session starts.

| Property | Values | Default |
| --- | --- | --- |
| **Modern Skin Enabled** | `Y` turns the skin on. `N` returns the standard appearance. | `Y` |
| **Modern Skin Navigation** | `sidebar` shows the menu as a panel on the left. `topbar` keeps the standard **Application** menu in the top bar. | `sidebar` |
| **Modern Skin Theme** | A JSON object with the colors and sizes to change. Empty means the default appearance. | Empty |

!!!info "Which value applies"
    When several preferences of the same property apply to a user, Etendo first compares the client: a preference visible at a client takes precedence over one that is not. After the client, it compares the organization, then the user and then the role. For a role or user preference to take precedence over a client preference, also set **Visible at Client** on it.

### Colors and sizes (Modern Skin Theme)

The **Modern Skin Theme** value adapts the skin to the colors of a company. Each key is optional. A key that is not given keeps its default value.

```json title="Example: a company palette"
{ "ink": "#0f766e", "inkMuted": "#334155", "topbar": "#ccfbf1", "gridHeader": "#d1fae5", "link": "#0f766e" }
```

![The same grid with a company palette](../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/custom-palette.png)

The keys that a company palette usually changes:

| Key | What it colors | Default |
| --- | --- | --- |
| `ink` | The main color: the **New** and **Save** buttons, the selected window tab, the focused field and the buttons of processes. Its lighter and darker shades and the text on it are calculated from it. | `#2a1757` |
| `inkMuted` | The toolbar icons and the secondary text. | `#3f4a7e` |
| `topbar` | The top band. The window tab strip and the search box are calculated from it. | `#cbcffe` |
| `gridHeader` | The header of the grids. | `#cbcff1` |
| `link` | The links to related records in the grids. | `#004aca` |
| `canvasTint` | The background behind the windows. | `#f5f6fa` |
| `surface` | The white of grids, forms, popups and menus. | `#ffffff` |
| `primary` | The links of the workspace widgets and the user avatar. | `#2563eb` |

Other keys:

| Key | Values | What it changes |
| --- | --- | --- |
| `density` | `compact`, `comfortable`, `spacious` | The height of grid rows and form fields. `comfortable` is the default. |
| `radius` | A CSS length, for example `4px` | The corners of fields, buttons and cells. |
| `font` | A CSS font list | The font. The default is Inter, included in the module. |

![Compact density](../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/density-compact.png)

- Colors are hexadecimal values, such as `#0f766e`.
- The color of a text on a colored background is calculated automatically, so a light color gets dark text.
- A value that is not valid JSON leaves the whole theme at its default values.
- The README of the module lists every key.

!!!tip
    Check a company palette on screen before applying it to every user. Set it first at user level for one user, review the main windows and then set it at client level.

### Top bar navigation

With **Modern Skin Navigation** set to `topbar`, the side panel is not shown and the standard **Application** menu stays in the top bar. Any other value also reads as `topbar`.

![Top bar navigation](../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/topbar-navigation.png)

## Fields and Columns menu

The **Fields** button of the toolbar chooses which fields the form shows. While the grid shows, the same button is called **Columns** and chooses the columns of the grid.

![Columns menu on the grid](../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/columns-menu.png)

![Fields menu on the form](../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/fields-menu.png)

- Check or uncheck a field or a column to show or hide it. The menu stays open to change several at once.
- Hide a whole form section, such as **Notes**, **Attachments** or **Audit**, from its own row.
- Use the search box to find a field or a column by name.
- **Show all** shows every field or column. **Reset** returns the window to its initial selection.

Hidden fields keep their values and their validations. Required fields are marked as **Required** in the menu. When a required field is hidden and empty, a message names it with a **Show and focus** action, and **Save** stays disabled until it has a value.

!!!note
    The selection is saved in the browser for each user, role and window. It does not follow the user to another browser or computer.

### Saved views

To keep the columns of a window across browsers and computers, save a view with the **Save View** button of the toolbar. Etendo stores saved views on the server.

- While a saved view is applied to the window, chosen from the list or opened as the default view, the view decides the columns. The **Columns** menu changes the grid on screen, and saving the view stores those columns.
- **Reset** applies the saved view again, with its sort and filter.
- The **Standard View** returns to the columns chosen in the browser.
- The fields hidden with the **Fields** menu are not part of a saved view. They stay in the browser.

!!!info
    Saved views require a Professional Subscription. Without it, the **Columns** menu keeps the selection in the browser only.

## Considerations

- **Login page:** the login page has the design of the login of the new Etendo interface, with its own colors. It appears before the user logs in, so it does not read **Modern Skin Theme**. It only reads **Modern Skin Enabled** at system level: with `N`, the login page is the standard one.

    ![Login page](../../../../assets/user-guide/etendo-classic/optional-features/supported-modules/etendo-modern-skin/login.png)

- **Loading screen:** the screen shown while Etendo Classic loads after the login keeps the look of the skin for every user, also for the users with **Modern Skin Enabled** set to `N`. It is the same for every user, so the preference cannot reach it.
- **Classic windows:** processes and reports with the classic appearance, such as **Trial Balance**, take the skin colors and fields. Their own icons keep the standard look.
- **Legacy skin:** when the Legacy skin is on for a session, the Modern Skin does not apply to it. See [Several skins in the same environment](#several-skins-in-the-same-environment).
- **Other skin modules:** do not install `com.etendoerp.skin.modern` together with this module. Both change the same elements of the interface.

---
This work is licensed under :material-creative-commons: :fontawesome-brands-creative-commons-by: :fontawesome-brands-creative-commons-sa: [ CC BY-SA 2.5 ES](https://creativecommons.org/licenses/by-sa/2.5/es/){target="_blank"} by [Futit Services S.L](https://etendo.software){target="_blank"}.
