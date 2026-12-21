---
tags:
  - How to
  - Logo
  - UI

status: new
---

# How to Show Your Company Logo in the New UI

## Overview

The New UI shows the logos configured in the classic UI, so every installation and every client can show its own brand without a custom build:

| Logo | Where it is configured | Where the New UI shows it |
| --- | --- | --- |
| Company login logo | **System Info** window, **Default Your Company Login Image** field | Login page, top of the login box |
| IT service login logo | **System Info** window, **Default Your It Service Login Image** field | Login page, below the login form |
| Company menu logo | **Client** window, **Information** tab, **Your Company Menu Image** field | Top of the side menu, after logging in |

When a client has no menu logo of its own, the New UI shows the **Default Your Company Menu Image** of the **System Info** window. When no logo is configured, the Etendo logo is shown.

!!! info
    A clean installation comes with sample logos ("yourCOMPANY" and "yourIT-SERVICE") already loaded in the **System Info** window. Replace them with your own, or remove them to show the Etendo logo.

---

## Step 1 — Load the Login Logos

1. Log in to the **classic UI** with the **System Administrator** role.
2. Open the **System Info** window.
3. Load your images in **Default Your Company Login Image** and, if you have an IT service provider, in **Default Your It Service Login Image**.
4. Optionally, fill in **Your Company URL** and **Support Contact**: the login logos open these addresses in a new tab, as in the classic UI.
5. Save the record.

---

## Step 2 — Load the Menu Logo of Each Client

1. In the **classic UI**, open the **Client** window and select the client.
2. Go to the **Information** tab.
3. Load your image in **Your Company Menu Image** and save.

To use one logo for every client, load it instead in **Default Your Company Menu Image** of the **System Info** window.

---

## Step 3 — Check the New UI

1. Open the login page of the New UI: it shows the login logos.
2. Log in: the side menu shows the menu logo of the client of your role.
3. Change to a role of another client: the side menu shows the logo of that client.

A changed logo shows on the next login, without clearing the browser cache.

---

## Recommended Sizes

The New UI keeps the height of every logo fixed and adjusts its width to keep its proportions:

- **Login logos:** about 200 × 55 pixels.
- **Menu logo:** about 120 × 36 pixels.

Use a PNG with a transparent background or an SVG. In dark mode, logos are shown on a light background so that a dark logo stays visible.

---

## Brand Colors

The logos do not change the colors of the New UI. To use your brand colors, see [How to Use the Color System](how-to-configure-color-system.md) and the styles guide for modules.
