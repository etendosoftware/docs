---
tags:
  - How to
  - Logo
  - UI

status: new
---

# How to Show Your Company Logo in the New UI

## Overview

The New UI shows the logos configured in the **System Info** and **Client** windows, so every installation and every client can show its own brand without a custom build:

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

1. Log in to the New UI with the **System Administrator** role.
2. Open **General Setup** > **Application** > **System Info**.
3. Load your image in **Default Your Company Login Image**, in the **Logos settings** section, and, if you have an IT service provider, in **Default Your It Service Login Image**.
4. Optionally, fill in **Your Company URL** and **Support Contact**: the login logos open these addresses in a new tab.
5. Click **Save Changes**.

![System Info window of the New UI with the logo fields](../../../assets/user-guide/newui/how-to-guides/company-logo/system-info.png)

To load an image, click the empty image box and choose the file. To replace or remove an image, move the pointer over it and use the edit or delete button, then save the record.

![Edit and delete buttons shown over an image field](../../../assets/user-guide/newui/how-to-guides/company-logo/image-field-actions.png)

!!! note
    The login logos are the same for every client: the login page is shown before the user logs in, so it cannot know the client yet.

---

## Step 2 — Load the Menu Logo of Each Client

1. Log in with a role of the client.
2. Open **General Setup** > **Client** > **Client**.
3. Go to the **Information** tab.
4. Load your image in **Your Company Menu Image** and click **Save Changes**.

![Information tab of the Client window with the Your Company Menu Image field](../../../assets/user-guide/newui/how-to-guides/company-logo/client-information.png)

To use one logo for every client, load it instead in **Default Your Company Menu Image** of the **System Info** window.

!!! note
    The logo loaded in the **Organization** window, **Information** tab, is used only in printed documents, such as invoices or orders. The New UI does not show it on screen.

---

## Step 3 — Check the Result

1. Open the login page of the New UI: it shows the login logos.

    ![Login page of the New UI with the company logo at the top and the IT service logo below the form](../../../assets/user-guide/newui/how-to-guides/company-logo/login-logos.png)

2. Log in: the side menu shows the menu logo of the client of your role.

    ![Side menu of the New UI with the menu logo of the client](../../../assets/user-guide/newui/how-to-guides/company-logo/menu-logo.png)

3. Change to a role of another client: the side menu shows the logo of that client.

A changed logo shows on the next login, without clearing the browser cache.

---

## Recommended Sizes

The New UI keeps the height of every logo fixed and adjusts its width to keep its proportions:

- **Login logos:** about 200 × 55 pixels.
- **Menu logo:** about 120 × 36 pixels.

Use a PNG with a transparent background or an SVG. In dark mode, logos are shown on a light background so that a dark logo stays visible.

