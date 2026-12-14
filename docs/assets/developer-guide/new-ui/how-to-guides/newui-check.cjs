// Check of the New UI files of Etendo modules. Built from the New UI 0.15.1: download it again when you update.
// Copyright © 2021–2026 FUTIT SERVICES, S.L. Etendo License:
// https://github.com/etendosoftware/etendo_core/blob/main/legal/Etendo_license.txt
"use strict";

// scripts/ui-extensions/migrate-cli.ts
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");

// packages/MainUI/utils/processes/definition/iscSupport.ts
var SUPPORTED_ISC_MEMBERS = [
  "confirm",
  "ask",
  "warn",
  "say",
  "OBMessageBar",
  "isA",
  "addProperties",
  "clone",
  "shallowClone",
  "showPrompt",
  "clearPrompt",
  "OBRestDataSource",
  "OBTextItem"
];

// packages/MainUI/utils/processes/definition/migration/apiUsage.ts
var SMARTCLIENT_METHODS = [
  { method: "addList", replacement: "array.push(...items)" },
  { method: "addAt", replacement: "array.splice(index, 0, item)" },
  { method: "removeAt", replacement: "array.splice(index, 1)" },
  { method: "duplicate", replacement: "[...array]" },
  { method: "intersect", replacement: "array.filter((item) => other.includes(item))" },
  { method: "sortByProperty", replacement: "array.sort((a, b) => (a.property > b.property ? 1 : -1))" },
  { method: "getProperty", replacement: "array.map((item) => item.property)" },
  { method: "contains", replacement: "value.includes(item)" },
  { method: "first", replacement: "array[0]", noArguments: true },
  { method: "last", replacement: "array.at(-1)", noArguments: true },
  { method: "find", replacement: "array.find((item) => item.property === value)", stringFirstArgument: true },
  {
    method: "findIndex",
    replacement: "array.findIndex((item) => item.property === value)",
    stringFirstArgument: true
  }
];
var UNSUPPORTED_ISC_RULE = "unsupported-isc";
function methodPattern({ method, noArguments, stringFirstArgument }) {
  let argument2 = "";
  if (noArguments) {
    argument2 = String.raw`\s*\)`;
  } else if (stringFirstArgument) {
    argument2 = String.raw`\s*['"\x60]`;
  }
  return new RegExp(String.raw`\.${method}\(${argument2}`, "g");
}
var ISC_MEMBERS = new Set(SUPPORTED_ISC_MEMBERS);
var ISC_MESSAGE = `the New UI offers only isc.${SUPPORTED_ISC_MEMBERS.join(", isc.")}: the rest is SmartClient`;
function methodMessage({ method, replacement }) {
  return `.${method}(...) is a SmartClient method: use the native ${replacement}`;
}
var API_USAGE_RULES = [
  ...SMARTCLIENT_METHODS.map((entry) => ({
    id: `smartclient-${entry.method}`,
    pattern: methodPattern(entry),
    message: methodMessage(entry)
  })),
  {
    id: UNSUPPORTED_ISC_RULE,
    pattern: /\bisc\.([A-Za-z_$][\w$]*)/g,
    message: ISC_MESSAGE,
    accept: (match) => !ISC_MEMBERS.has(match[1])
  }
];
var QUOTES = /* @__PURE__ */ new Set(["'", '"', "`"]);
function commentEnd(code, index) {
  if (code.startsWith("//", index)) {
    const end = code.indexOf("\n", index);
    return end < 0 ? code.length : end;
  }
  if (code.startsWith("/*", index)) {
    const end = code.indexOf("*/", index + 2);
    return end < 0 ? code.length : end + 2;
  }
  return -1;
}
function closingQuote(code, index) {
  const quote = code[index];
  let position = index + 1;
  while (position < code.length && code[position] !== quote) {
    position += code[position] === "\\" ? 2 : 1;
  }
  return Math.min(position, code.length);
}
function blank(text) {
  return text.replace(/[^\n]/g, " ");
}
function stripCommentsAndStrings(code) {
  let result = "";
  let index = 0;
  while (index < code.length) {
    const comment = commentEnd(code, index);
    if (comment >= 0) {
      result += blank(code.slice(index, comment));
      index = comment;
    } else if (QUOTES.has(code[index])) {
      const close = closingQuote(code, index);
      result += `${code[index]}${blank(code.slice(index + 1, close))}${code.slice(close, close + 1)}`;
      index = close + 1;
    } else {
      result += code[index];
      index += 1;
    }
  }
  return result;
}
function lineOf(code, index) {
  return code.slice(0, index).split("\n").length;
}
function lintModuleSource(code, file) {
  const scanned = stripCommentsAndStrings(code);
  const issues = [];
  for (const rule of API_USAGE_RULES) {
    for (const match of scanned.matchAll(rule.pattern)) {
      if (!rule.accept || rule.accept(match)) {
        issues.push({ file, line: lineOf(scanned, match.index ?? 0), rule: rule.id, message: rule.message });
      }
    }
  }
  return issues.sort((first, second) => first.line - second.line);
}
function methodSelector({ method, noArguments, stringFirstArgument }) {
  const call = `CallExpression[callee.property.name='${method}']`;
  if (noArguments) {
    return `${call}[arguments.length=0]`;
  }
  return stringFirstArgument ? `${call}[arguments.0.type='Literal']` : call;
}
function eslintRestrictedSyntax() {
  const supported = SUPPORTED_ISC_MEMBERS.join("|");
  return [
    ...SMARTCLIENT_METHODS.map((entry) => ({
      selector: methodSelector(entry),
      message: methodMessage(entry)
    })),
    {
      selector: `MemberExpression[object.name='isc']:not([property.name=/^(${supported})$/])`,
      message: ISC_MESSAGE
    }
  ];
}

// packages/MainUI/utils/processes/definition/migration/supportedApis.ts
var SUPPORTED_APIS = {
  view: [
    "activeView",
    "callerField",
    "cancelButton",
    "executeProcess",
    "fireOnPause",
    "getContextInfo",
    "getSelection",
    "getView",
    "handleButtonsStatus",
    "handleReadOnlyLogic",
    "hookData",
    "messageBar",
    "okButton",
    "openDynamicForm",
    "openProcess",
    "parentElement",
    "parentWindow",
    "popupButtons",
    "processDefinition",
    "processOwnerView",
    "refresh",
    "selectAllRecords",
    "sourceView",
    "standardWindow",
    "theForm",
    "windowId"
  ],
  form: [
    "addField",
    "focusInItem",
    "getField",
    "getFields",
    "getItem",
    "getValue",
    "getValues",
    "hideItem",
    "markForRedraw",
    "paramWindow",
    "redraw",
    "removeField",
    "values"
  ],
  item: [
    "canvas",
    "clearValue",
    "getFirstOptionValue",
    "getValue",
    "getElementValue",
    "getValueMap",
    "hide",
    "isVisible",
    "name",
    "paramId",
    "redraw",
    "setDisabled",
    "setRequired",
    "setTitle",
    "setValue",
    "setValueFromRecord",
    "setValueMap",
    "setValueProgrammatically",
    "show",
    "title",
    "valueMap",
    "refreshDisplayValue",
    "resetValue",
    "setDateParameterValue",
    "textBoxStyle",
    "visible",
    "fetchData"
  ],
  grid: [
    "addSelectedIDsToCriteria",
    "data",
    "dataArrived",
    "deselectAllRecords",
    "deselectRecord",
    "fetchData",
    "fireOnPause",
    "getCriteria",
    "getData",
    "getEditValues",
    "getEditedCell",
    "getEditedRecord",
    "getFieldByColumnName",
    "rowHasErrors",
    "getRecord",
    "getRecordIndex",
    "getSelectedRecords",
    "getSelectedRecord",
    "selectedIds",
    "refreshGrid",
    "setCriteria",
    "disable",
    "enable",
    "setAutoFitFieldWidths",
    "autoFitFieldWidths",
    "getTotalRows",
    "hide",
    "invalidateCache",
    "onRecordChange",
    "onSelectionToggle",
    "recordChange",
    "selectRecord",
    "selectSingleRecord",
    "selectionChanged",
    "setColumnOnChange",
    "setColumnValidator",
    "setEditValue",
    "setRecordComponent",
    "setRowActions",
    "show",
    "userSelectAllRecords",
    "getSelection",
    "parentElement",
    "pneSelectedRecords",
    "selectAllRecords",
    "dataProperties",
    "filterByEditor",
    "filterEditor",
    "setFilterEditorCriteria",
    "dataSource",
    "Super"
  ],
  isc: SUPPORTED_ISC_MEMBERS,
  OB: [
    "OB.PropertyStore",
    "OB.PropertyStore.get",
    "OB.PropertyStore.set",
    "OB.I18N",
    "OB.I18N.getLabel",
    "OB.I18N.getLabelFromServer",
    "OB.Format",
    "OB.Format.defaultDecimalSymbol",
    "OB.Format.defaultGroupingSymbol",
    "OB.Format.defaultGroupingSize",
    "OB.Format.defaultNumericMask",
    "OB.Utilities",
    "OB.Utilities.Number",
    "OB.Utilities.Number.JSToOBMasked",
    "OB.Utilities.Action",
    "OB.Utilities.Action.set",
    "OB.Utilities.Action.execute",
    "OB.Utilities.Action.executeJSON",
    "OB.Utilities.generateRandomString",
    "OB.Styles",
    "OB.Styles.MessageBar",
    "OB.Styles.MessageBar.leftMsgContainerStyle",
    "OB.Styles.MessageBar.rightMsgContainerStyle",
    "OB.Styles.MessageBar.rightMsgTextStyle",
    "OB.Constants",
    "OB.Constants.FIELDSEPARATOR",
    "OB.Constants.IDENTIFIER",
    "OB.MessageBar",
    "OB.MessageBar.TYPE_INFO",
    "OB.MessageBar.TYPE_SUCCESS",
    "OB.MessageBar.TYPE_WARNING",
    "OB.MessageBar.TYPE_ERROR",
    "OB.TestRegistry",
    "OB.TestRegistry.register",
    "OB.RemoteCallManager",
    "OB.RemoteCallManager.call",
    "OB.Datasource",
    "OB.Datasource.create",
    "OB.User",
    "OB.User.id",
    "OB.User.name",
    "OB.User.userName",
    "OB.OnChangeRegistry",
    "OB.OnChangeRegistry.register",
    "OB.OnChangeRegistry.getEntries",
    "OB.OnChangeRegistry.hasOnChange",
    "OB.OnChangeRegistry.call",
    "OB.NewUI",
    "OB.NewUI.components",
    "OB.NewUI.components.get",
    "OB.NewUI.components.names",
    "OB.NewUI.components.register",
    "OB.NewUI.newUiSignature",
    "OB.Application",
    "OB.Application.contextUrl",
    "OB.Constants.CALCULATE_ORGS",
    "OB.Constants.DBL_CLICK_DELAY",
    "OB.Constants.ERROR",
    "OB.Constants.EXTRA_PROPERTIES",
    "OB.Constants.FILTER_PARAMETER",
    "OB.Constants.ID",
    "OB.Constants.IS_PICK_AND_EDIT",
    "OB.Constants.ORDERBY_PARAMETER",
    "OB.Constants.ORG_PARAMETER",
    "OB.Constants.OR_EXPRESSION",
    "OB.Constants.SELECTED_PROPERTIES",
    "OB.Constants.SORTBY_PARAMETER",
    "OB.Constants.SQL_FILTER_PARAMETER",
    "OB.Constants.SQL_ORDERBY_PARAMETER",
    "OB.Constants.SQL_WHERE_PARAMETER",
    "OB.Constants.SUCCESS",
    "OB.Constants.TEXT_MATCH_PARAMETER_OVERRIDE",
    "OB.Constants.TITLE",
    "OB.Constants.TREE_DS_DEFAULT_FETCH_LIMIT",
    "OB.Constants.WHERE_PARAMETER",
    "OB.Constants.WINTITLE",
    "OB.Utilities.encodeXMLEscape",
    "OB.Utilities.getLocationUrlWithoutFragment",
    "OB.TestRegistry.registry"
  ]
};
var HOOK_PROVIDED_APIS = {
  view: [
    "onRefreshFunction",
    "selectedRecords",
    "recordIds",
    "tabId",
    "tableId",
    "parentRecord",
    "buttonValue",
    "_buttonValue",
    "entityName",
    // `view.parentWindow.views[0].getParentRecord()`: the record the process was opened from.
    "views",
    "getParentRecord",
    "viewGrid"
  ],
  grid: ["ID", "parameterName", "view"],
  item: ["record", "grid", "view", "rowNum", "columnName"]
};

// packages/MainUI/utils/processes/definition/migration/apiInventory.ts
var RECEIVERS = {
  view: "view",
  form: "form",
  theForm: "form",
  item: "item",
  grid: "grid",
  viewGrid: "grid",
  isc: "isc"
};
var IDENTIFIER = String.raw`[A-Za-z_$][\w$]*`;
var OB_USE = new RegExp(String.raw`\bOB\.(${IDENTIFIER}(?:\.${IDENTIFIER}){0,2})`, "g");
var OB_NAMESPACE_DEFINITION = new RegExp(String.raw`\bOB\.(${IDENTIFIER})\s*=(?!=)`, "g");
var RECEIVER_USE = new RegExp(String.raw`(?<![\w$.])(${Object.keys(RECEIVERS).join("|")})\.(${IDENTIFIER})`, "g");
var SUPPORTED_OB_PATHS = new Set(SUPPORTED_APIS.OB);
function isSupportedObPath(path) {
  if (SUPPORTED_OB_PATHS.has(path)) {
    return true;
  }
  const segments = path.split(".");
  return segments.some((_, index) => {
    const prefix = segments.slice(0, index + 1).join(".");
    return SUPPORTED_OB_PATHS.has(prefix) && !SUPPORTED_APIS.OB.some((entry) => entry.startsWith(`${prefix}.`));
  });
}
var SCRIPT_PROPERTY_PREFIX = "_";
function isSupportedMember(receiver, member) {
  if (member.startsWith(SCRIPT_PROPERTY_PREFIX)) {
    return true;
  }
  const supported = SUPPORTED_APIS[receiver];
  return supported.includes(member) || (HOOK_PROVIDED_APIS[receiver] ?? []).includes(member);
}
function moduleNamespaces(files) {
  return new Set(files.flatMap((code) => [...code.matchAll(OB_NAMESPACE_DEFINITION)].map((match) => match[1])));
}
function missingUses(code, namespaces) {
  const obUses = [...code.matchAll(OB_USE)].map((match) => `OB.${match[1]}`).filter((path) => !namespaces.has(path.split(".")[1]) && !isSupportedObPath(path));
  const receiverUses = [...code.matchAll(RECEIVER_USE)].map((match) => ({ receiver: RECEIVERS[match[1]], member: match[2] })).filter(({ receiver, member }) => !isSupportedMember(receiver, member)).map(({ receiver, member }) => `${receiver}.${member}`);
  return [...obUses, ...receiverUses];
}
function inventoryMissingApis(files) {
  const scanned = files.map((file) => ({
    name: `${file.module}/${file.path}`,
    code: stripCommentsAndStrings(file.content)
  }));
  const namespaces = moduleNamespaces(scanned.map((file) => file.code));
  const missing = /* @__PURE__ */ new Map();
  for (const file of scanned) {
    for (const api of missingUses(file.code, namespaces)) {
      const entry = missing.get(api) ?? { api, uses: 0, files: [] };
      entry.uses += 1;
      if (!entry.files.includes(file.name)) {
        entry.files.push(file.name);
      }
      missing.set(api, entry);
    }
  }
  return [...missing.values()].sort((first, second) => second.uses - first.uses || first.api.localeCompare(second.api));
}
function renderInventory(missing) {
  const rows = missing.map(
    ({ api, uses, files }) => `| \`${api}\` | ${uses} | ${files.length} | ${files.join(", ")} |`
  );
  return ["| API | Uses | Files | Where |", "|---|---|---|---|", ...rows].join("\n");
}

// scripts/ui-extensions/migrate-cli.ts
var CORE_PACKAGE = "org.openbravo";
var CORE_NEWUI_PACKAGE = "org.openbravo.client.application";
var NEWUI = "newui";
var MANIFEST = "manifest.json";
var JS = ".js";
var MODULE_FOLDERS = ["modules_core", "modules", "build/etendo/modules"];
function argument(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : void 0;
}
function required(name) {
  const value = argument(name);
  if (!value) {
    throw new Error(`--${name} is required`);
  }
  return value;
}
function moduleFolder(erp, javaPackage) {
  if (javaPackage === CORE_PACKAGE) {
    return erp;
  }
  const folder = MODULE_FOLDERS.map((parent) => (0, import_node_path.join)(erp, parent, javaPackage)).find(
    (candidate) => (0, import_node_fs.existsSync)(candidate)
  );
  if (!folder) {
    throw new Error(`module ${javaPackage} not found under ${MODULE_FOLDERS.join(", ")}`);
  }
  return folder;
}
function webFolder(erp, javaPackage) {
  return javaPackage === CORE_PACKAGE ? (0, import_node_path.join)(erp, "web") : (0, import_node_path.join)(moduleFolder(erp, javaPackage), "web", javaPackage);
}
function newuiPackage(javaPackage) {
  return javaPackage === CORE_PACKAGE ? CORE_NEWUI_PACKAGE : javaPackage;
}
function newuiFolder(erp, javaPackage) {
  const delivering = newuiPackage(javaPackage);
  return (0, import_node_path.join)(moduleFolder(erp, delivering), "web", delivering, NEWUI);
}
function listFiles(folder, accept, depth) {
  if (!(0, import_node_fs.existsSync)(folder) || depth < 0) {
    return [];
  }
  return (0, import_node_fs.readdirSync)(folder).flatMap((entry) => {
    const path = (0, import_node_path.join)(folder, entry);
    if ((0, import_node_fs.statSync)(path).isDirectory()) {
      return entry === NEWUI ? [] : listFiles(path, accept, depth - 1);
    }
    return accept(path) ? [path] : [];
  });
}
function installedPackages(erp) {
  const packages = [CORE_PACKAGE];
  for (const parent of MODULE_FOLDERS) {
    const folder = (0, import_node_path.join)(erp, parent);
    for (const javaPackage of (0, import_node_fs.existsSync)(folder) ? (0, import_node_fs.readdirSync)(folder).sort() : []) {
      if (!packages.includes(javaPackage)) {
        packages.push(javaPackage);
      }
    }
  }
  return packages;
}
function classicFiles(erp) {
  return installedPackages(erp).flatMap((javaPackage) => {
    const web = webFolder(erp, javaPackage);
    const root = javaPackage === CORE_PACKAGE ? (0, import_node_path.join)(web, "js") : web;
    const depth = javaPackage === CORE_PACKAGE ? 0 : 6;
    return listFiles(root, (path) => path.endsWith(JS), depth).map((path) => ({
      module: javaPackage,
      path: (0, import_node_path.relative)(web, path),
      content: (0, import_node_fs.readFileSync)(path, "utf8")
    }));
  });
}
function installedSources(erp) {
  return installedPackages(erp).filter((javaPackage) => javaPackage !== CORE_PACKAGE).flatMap((javaPackage) => {
    const manifest = (0, import_node_path.join)(newuiFolder(erp, javaPackage), MANIFEST);
    if (!(0, import_node_fs.existsSync)(manifest)) {
      return [];
    }
    const files = JSON.parse((0, import_node_fs.readFileSync)(manifest, "utf8")).files;
    return [
      {
        javaPackage,
        files: files.map((path) => ({ path, code: (0, import_node_fs.readFileSync)((0, import_node_path.join)((0, import_node_path.dirname)(manifest), path), "utf8") }))
      }
    ];
  });
}
function lint(erp) {
  if (process.argv.includes("--print-eslint")) {
    console.log(JSON.stringify({ "no-restricted-syntax": ["error", ...eslintRestrictedSyntax()] }, null, 2));
    return;
  }
  const only = argument("module");
  const sources = installedSources(erp).filter((source) => !only || source.javaPackage === only);
  if (sources.length === 0) {
    throw new Error(`no ${NEWUI}/${MANIFEST} found for ${only ? `module ${only}` : "any module"} in ${erp}`);
  }
  const issues = sources.flatMap(
    (source) => source.files.flatMap((file) => lintModuleSource(file.code, `${source.javaPackage}/${file.path}`))
  );
  for (const issue of issues) {
    console.error(`[${issue.rule}] ${issue.file}:${issue.line} ${issue.message}`);
  }
  console.log(`${issues.length} SmartClient-only uses in the newui files`);
  process.exitCode = issues.length > 0 ? 1 : 0;
}
var FRAMEWORK_PACKAGE = /^org\.openbravo\.(client|userinterface|service)\./;
var NOT_MODULE_CODE = /(^|\/)(lib|libs|vendor|isomorphic|node_modules)\/|\.min\.js$|(^|\/)dist[^/]*\.js$/;
var DEPLOYED_CORE_FOLDER = "js";
function isModuleCode(file) {
  if (FRAMEWORK_PACKAGE.test(file.module) || NOT_MODULE_CODE.test(file.path)) {
    return false;
  }
  return file.module !== DEPLOYED_CORE_FOLDER || !file.path.includes("/");
}
function deployedClassicFiles(web) {
  return (0, import_node_fs.readdirSync)(web).filter((javaPackage) => (0, import_node_fs.statSync)((0, import_node_path.join)(web, javaPackage)).isDirectory()).flatMap(
    (javaPackage) => listFiles((0, import_node_path.join)(web, javaPackage), (path) => path.endsWith(JS), 6).map((path) => ({
      module: javaPackage,
      path: (0, import_node_path.relative)((0, import_node_path.join)(web, javaPackage), path),
      content: (0, import_node_fs.readFileSync)(path, "utf8")
    }))
  );
}
function inventory(erp) {
  const web = argument("web");
  const files = (web ? deployedClassicFiles((0, import_node_path.resolve)(web)) : classicFiles(erp)).filter(isModuleCode);
  const missing = inventoryMissingApis(files);
  console.log(process.argv.includes("--json") ? JSON.stringify(missing, null, 2) : renderInventory(missing));
  console.error(`${files.length} classic UI files scanned, ${missing.length} APIs not offered by the New UI`);
}
var COMMANDS = {
  lint,
  inventory
};
function main() {
  const command = COMMANDS[process.argv[2]];
  if (!command) {
    throw new Error(
      `usage: ${(0, import_node_path.basename)(process.argv[1])} ${Object.keys(COMMANDS).join("|")} --erp <erp root> [options]`
    );
  }
  command((0, import_node_path.resolve)(required("erp")));
}
try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
