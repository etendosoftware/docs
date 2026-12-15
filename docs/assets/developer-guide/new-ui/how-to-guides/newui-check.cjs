// Check of the New UI files of Etendo modules. Built from the New UI 0.15.2: download it again when you update.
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

// packages/MainUI/utils/processes/definition/migration/pendingMigrations.ts
var DICTIONARY_TABLES = [
  "OBUIAPP_PROCESS",
  "OBUIAPP_PARAMETER",
  "OBUIAPP_REF_WINDOW",
  "AD_TAB",
  "AD_FIELD"
];
var EFFORTS = ["direct", "rewrite", "component", "blocked"];
var MANUAL_PATTERN = "M";
var PROCESS_FIELDS = {
  ON_LOAD_FUNCTION: "On Load Function",
  CLIENTSIDEVALIDATION: "Client Side Validation",
  ON_REFRESH_FUNCTION: "On Refresh Function"
};
var PARAMETER_FIELDS = { ONCHANGEFUNCTION: "On Change Function", ONGRIDLOADFUNCTION: "On Grid Load Function" };
var TAB_FIELDS = {
  EM_OBUIAPP_SELECTION: "Selection Function",
  EM_OBUIAPP_NEWFN: "New Function",
  EM_OBUIAPP_REMOVEFN: "Remove Function"
};
var FIELD_FIELDS = { EM_OBUIAPP_VALIDATOR: "Validator", ONCHANGEFUNCTION: "On Change Function" };
var ROW_VALUE = /<(\w+)><!\[CDATA\[([\s\S]*?)\]\]><\/\1>/g;
function parseDictionaryTable(xml, table) {
  return xml.split(`<${table}>`).slice(1).map((row) => {
    const [content] = row.split(`</${table}>`);
    return Object.fromEntries([...content.matchAll(ROW_VALUE)].map((match) => [match[1], match[2]]));
  }).filter((row) => row.ISACTIVE !== "N");
}
function ownedRows(dictionary, table) {
  return dictionary.flatMap(({ module: module2, tables }) => (tables[table] ?? []).map((row) => ({ module: module2, row })));
}
function rowBindings({ module: module2, row }, columns, owner, processId) {
  return Object.entries(columns).filter(([column]) => row[column]?.trim()).map(([column, label]) => ({
    name: row[column].trim(),
    field: owner ? `${label} (${owner})` : label,
    module: module2,
    processId
  }));
}
function gridWindows(dictionary) {
  const windowOfReference = new Map(
    ownedRows(dictionary, "OBUIAPP_REF_WINDOW").map(({ row }) => [row.AD_REFERENCE_ID, row.AD_WINDOW_ID])
  );
  const processes = /* @__PURE__ */ new Map();
  for (const { row } of ownedRows(dictionary, "OBUIAPP_PARAMETER")) {
    const window = windowOfReference.get(row.AD_REFERENCE_VALUE_ID);
    if (window && row.OBUIAPP_PROCESS_ID) {
      processes.set(window, (processes.get(window) ?? /* @__PURE__ */ new Set()).add(row.OBUIAPP_PROCESS_ID));
    }
  }
  return processes;
}
function dictionaryBindings(dictionary) {
  const processes = ownedRows(dictionary, "OBUIAPP_PROCESS").flatMap((owned) => [
    ...rowBindings(owned, PROCESS_FIELDS, void 0, owned.row.OBUIAPP_PROCESS_ID),
    ...owned.row.UIPATTERN === MANUAL_PATTERN ? rowBindings(owned, { CLASSNAME: HANDLER_FIELD }, void 0, owned.row.OBUIAPP_PROCESS_ID) : []
  ]);
  const parameters = ownedRows(dictionary, "OBUIAPP_PARAMETER").flatMap(
    (owned) => rowBindings(owned, PARAMETER_FIELDS, owned.row.NAME, owned.row.OBUIAPP_PROCESS_ID)
  );
  const windows = gridWindows(dictionary);
  const tabs = ownedRows(dictionary, "AD_TAB");
  const windowOfTab = new Map(tabs.map(({ row }) => [row.AD_TAB_ID, row.AD_WINDOW_ID]));
  const ofWindow = (bindings, window) => {
    const users = [...windows.get(window ?? "") ?? []];
    return users.length > 0 ? bindings.flatMap((binding) => users.map((processId) => ({ ...binding, processId }))) : bindings;
  };
  return [
    ...processes,
    ...parameters,
    ...tabs.flatMap((owned) => ofWindow(rowBindings(owned, TAB_FIELDS, owned.row.NAME), owned.row.AD_WINDOW_ID)),
    ...ownedRows(dictionary, "AD_FIELD").flatMap(
      (owned) => ofWindow(rowBindings(owned, FIELD_FIELDS, owned.row.NAME), windowOfTab.get(owned.row.AD_TAB_ID))
    )
  ];
}
var escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
var OPENING = /* @__PURE__ */ new Set(["(", "[", "{"]);
var CLOSING = /* @__PURE__ */ new Set([")", "]", "}"]);
function expressionEnd(code, index) {
  let depth = 0;
  for (let position = index; position < code.length; position++) {
    const character = code[position];
    if (OPENING.has(character)) {
      depth += 1;
    } else if (CLOSING.has(character)) {
      depth -= 1;
      if (depth < 0 || depth === 0 && character === "}") {
        return position + 1;
      }
    } else if (depth === 0 && (character === ";" || character === ",")) {
      return position;
    }
  }
  return code.length;
}
function definitionAt(code, pattern) {
  const match = pattern.exec(code);
  if (!match) {
    return void 0;
  }
  const start = match.index + match[0].length;
  return code.slice(start, expressionEnd(code, start));
}
function memberDefinition(code, member) {
  const name = escapeRegExp(member);
  const functionValue = String.raw`(?=\s*(?:async\s*)?(?:function\b|\(|[\w$]+\s*=>))`;
  return definitionAt(code, new RegExp(String.raw`(?<![\w$.])${name}\s*:${functionValue}`)) ?? definitionAt(code, new RegExp(String.raw`\.${name}\s*=(?!=)`)) ?? definitionAt(code, new RegExp(String.raw`(?<![\w$.])${name}(?=\s*\([^()]*\)\s*\{)`));
}
function findDefinition(code, name) {
  const direct = definitionAt(code, new RegExp(String.raw`(?<![\w$.])${escapeRegExp(name)}\s*=(?!=)`));
  if (direct !== void 0) {
    return direct;
  }
  const namespace = name.slice(0, Math.max(name.lastIndexOf("."), 0));
  const member = name.slice(name.lastIndexOf(".") + 1);
  if (!namespace) {
    return definitionAt(code, new RegExp(String.raw`\bfunction\s+${escapeRegExp(member)}\b`));
  }
  const literal = definitionAt(
    code,
    new RegExp(String.raw`(?<![\w$.])${escapeRegExp(namespace)}\s*=(?=\s*\{\s*[\w$])`)
  );
  if (literal !== void 0) {
    return memberDefinition(literal, member);
  }
  return code.includes(namespace) ? memberDefinition(code, member) : void 0;
}
var IDENTIFIER2 = /[A-Za-z_$][\w$]*/g;
var DECLARED_FUNCTION = /\bfunction\s+([\w$]+)/g;
var ASSIGNED_NAME = /(?<![\w$])([\w$]+)\s*[:=]\s*/g;
var FUNCTION_VALUE = /^(?:async\s*)?(?:function\b|\([^()]*\)\s*=>)/;
function fileFunctions(code) {
  const endOf = (match) => (match.index ?? 0) + match[0].length;
  const declared = [...code.matchAll(DECLARED_FUNCTION)];
  const assigned = [...code.matchAll(ASSIGNED_NAME)].filter((match) => FUNCTION_VALUE.test(code.slice(endOf(match))));
  const definitions = [...declared, ...assigned].sort((a, b) => endOf(a) - endOf(b));
  return new Map(definitions.map((match) => [match[1], code.slice(endOf(match), expressionEnd(code, endOf(match)))]));
}
function withHelpers(body, functions) {
  const reached = /* @__PURE__ */ new Set();
  const queue = [body];
  const parts = [];
  for (let part = queue.pop(); part !== void 0; part = queue.pop()) {
    parts.push(part);
    for (const [identifier] of part.matchAll(IDENTIFIER2)) {
      const helper = functions.get(identifier);
      if (helper !== void 0 && !reached.has(identifier)) {
        reached.add(identifier);
        queue.push(helper);
      }
    }
  }
  return parts.join("\n");
}
var OWN_PROPERTY = /\.([A-Za-z_$][\w$]*)\s*=(?![=>])(?!\s*(?:async\s+)?function\b)/g;
var STYLES_PREFIX = "OB.Styles.";
var PROMPT_IMAGE = /\bisc\.Canvas\.imgHTML\b/g;
var DOM_POPUP = /\bdocument\.createElement\b/;
var HANDLER_FIELD = "Handler";
var HANDLER_VIEW_APIS = /* @__PURE__ */ new Set([
  "view.view",
  "view.activeView",
  "view.getProcessOwnerView",
  "view.getView",
  "view.openProcess",
  "view.refresh"
]);
function ownProperties(files) {
  return new Set(files.flatMap((code) => [...code.matchAll(OWN_PROPERTY)].map((match) => match[1])));
}
var unique = (values) => [...new Set(values)].sort((a, b) => a < b ? -1 : 1);
var ISC_PREFIX = "isc.";
var SMARTCLIENT_RULE_PREFIX = "smartclient-";
function effortOf(methods, classes, missingApis) {
  if (missingApis.length > 0) {
    return "blocked";
  }
  if (classes.length > 0) {
    return "component";
  }
  return methods.length > 0 ? "rewrite" : "direct";
}
function analyze(code, namespaces, properties) {
  const missing = unique(missingUses(code.replace(PROMPT_IMAGE, ""), namespaces));
  const classes = missing.filter((api) => api.startsWith(ISC_PREFIX));
  if (DOM_POPUP.test(code)) {
    classes.push("document.createElement");
  }
  const missingApis = missing.filter(
    (api) => !api.startsWith(ISC_PREFIX) && !api.startsWith(STYLES_PREFIX) && !(!api.startsWith("OB.") && properties.has(api.slice(api.indexOf(".") + 1)))
  );
  const methods = unique(
    lintModuleSource(code, "").filter((issue) => issue.rule !== UNSUPPORTED_ISC_RULE).map((issue) => issue.rule.slice(SMARTCLIENT_RULE_PREFIX.length))
  );
  if (code.search(PROMPT_IMAGE) >= 0) {
    methods.push("isc.Canvas.imgHTML");
  }
  return { effort: effortOf(methods, classes, missingApis), methods, classes, missingApis };
}
function withField(found, field) {
  if (field !== HANDLER_FIELD || !found.effort) {
    return { ...found, field };
  }
  const missingApis = found.missingApis.filter((api) => !HANDLER_VIEW_APIS.has(api));
  return { ...found, field, missingApis, effort: effortOf(found.methods, found.classes, missingApis) };
}
var heaviest = (functions) => EFFORTS[Math.max(...functions.map(({ effort }) => effort ? EFFORTS.indexOf(effort) : 0))];
function findPendingMigrations(dictionary, classicFiles2, newuiCode) {
  const newui = newuiCode.map(stripCommentsAndStrings);
  const classic = classicFiles2.map((file) => ({
    name: `${file.module}/${file.path}`,
    code: stripCommentsAndStrings(file.content)
  }));
  const namespaces = moduleNamespaces(classic.map((file) => file.code));
  const properties = ownProperties(classic.map((file) => file.code));
  const processRows = new Map(
    ownedRows(dictionary, "OBUIAPP_PROCESS").map((owned) => [owned.row.OBUIAPP_PROCESS_ID, owned])
  );
  const isMigrated = memoize((name) => newui.some((code) => findDefinition(code, name) !== void 0));
  const locate = memoize((name) => {
    for (const file of classic) {
      const body = findDefinition(file.code, name);
      if (body !== void 0) {
        return {
          name,
          file: file.name,
          ...analyze(withHelpers(body, fileFunctions(file.code)), namespaces, properties)
        };
      }
    }
    return { name, methods: [], classes: [], missingApis: [] };
  });
  const report = { processes: [], notFound: [], windows: [], migrated: 0 };
  const processes = /* @__PURE__ */ new Map();
  const migrated = /* @__PURE__ */ new Set();
  for (const { name, field, module: module2, processId } of dictionaryBindings(dictionary)) {
    if (!processId) {
      report.windows.push({ name, field, module: module2 });
      continue;
    }
    if (isMigrated(name)) {
      migrated.add(name);
      continue;
    }
    const owner = processRows.get(processId);
    const process2 = owner?.row.NAME ?? processId;
    const pending2 = withField(locate(name), field);
    if (!pending2.file) {
      report.notFound.push({ ...pending2, process: process2, module: module2 });
      continue;
    }
    const entry = processes.get(processId) ?? {
      id: processId,
      name: process2,
      module: owner?.module ?? module2,
      effort: "direct",
      functions: []
    };
    entry.functions.push(pending2);
    processes.set(processId, entry);
  }
  report.migrated = migrated.size;
  report.processes = [...processes.values()].map((process2) => ({ ...process2, effort: heaviest(process2.functions) })).sort(
    (first, second) => EFFORTS.indexOf(first.effort) - EFFORTS.indexOf(second.effort) || first.functions.length - second.functions.length || first.name.localeCompare(second.name)
  );
  return report;
}
function memoize(compute) {
  const results = /* @__PURE__ */ new Map();
  return (name) => {
    if (!results.has(name)) {
      results.set(name, compute(name));
    }
    return results.get(name);
  };
}
function pendingOfModule(report, module2) {
  return {
    ...report,
    processes: report.processes.filter(
      (process2) => process2.module === module2 || process2.functions.some(({ file }) => file?.startsWith(`${module2}/`))
    ),
    notFound: report.notFound.filter((entry) => entry.module === module2),
    windows: report.windows.filter((entry) => entry.module === module2)
  };
}
var EFFORT_TITLES = {
  direct: "DIRECT: nothing that needs a rewrite was found",
  rewrite: "REWRITE: uses SmartClient methods that have a native replacement",
  component: "COMPONENT: builds popups or uses SmartClient classes, to rebuild",
  blocked: "REVIEW: uses members the new UI does not offer, or that belong to other data"
};
function renderFunction({ name, field, file, methods, classes, missingApis }) {
  const details = [
    ["SmartClient methods", methods],
    ["to rebuild", classes],
    ["to review", missingApis]
  ];
  return [
    `  - ${field}: ${name}`,
    ...file ? [`      file: ${file}`] : [],
    ...details.filter(([, values]) => values.length > 0).map(([label, values]) => `      ${label}: ${values.join(", ")}`)
  ];
}
function renderPending(report) {
  const lines = [];
  for (const effort of EFFORTS) {
    const processes = report.processes.filter((process2) => process2.effort === effort);
    if (processes.length > 0) {
      lines.push(EFFORT_TITLES[effort], "");
      for (const process2 of processes) {
        lines.push(
          `${process2.name} [${process2.module}] ${process2.id}`,
          ...process2.functions.flatMap(renderFunction),
          ""
        );
      }
    }
  }
  if (report.notFound.length > 0) {
    lines.push("NOT FOUND: no file defines these functions (wrong name, or module not installed)", "");
    lines.push(
      ...report.notFound.map(({ name, field, process: process2, module: module2 }) => `  - ${process2} [${module2}], ${field}: ${name}`),
      ""
    );
  }
  if (report.windows.length > 0) {
    lines.push("WINDOWS: functions of window tabs and fields, not covered by the migration of processes", "");
    lines.push(...report.windows.map(({ name, field, module: module2 }) => `  - [${module2}] ${field}: ${name}`), "");
  }
  const functions = new Set(report.processes.flatMap((process2) => process2.functions.map(({ name }) => name)));
  lines.push(
    `${report.processes.length} processes to migrate (${functions.size} functions). Already migrated in the installation: ${report.migrated} functions.`
  );
  return lines.join("\n");
}

// scripts/ui-extensions/migrate-cli.ts
var CORE_PACKAGE = "org.openbravo";
var CORE_NEWUI_PACKAGE = "org.openbravo.client.application";
var NEWUI = "newui";
var MANIFEST = "manifest.json";
var JS = ".js";
var SOURCE_DICTIONARY = "src-db/database/sourcedata";
var JAR_FOLDER = "build/etendo";
var MODULE_FOLDERS = ["modules_core", "modules", `${JAR_FOLDER}/modules_core`, `${JAR_FOLDER}/modules`];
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
    return (0, import_node_fs.existsSync)((0, import_node_path.join)(erp, SOURCE_DICTIONARY)) ? erp : (0, import_node_path.join)(erp, JAR_FOLDER);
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
  return javaPackage === CORE_PACKAGE ? (0, import_node_path.join)(moduleFolder(erp, javaPackage), "web") : (0, import_node_path.join)(moduleFolder(erp, javaPackage), "web", javaPackage);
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
function installedDictionary(erp) {
  return installedPackages(erp).map((javaPackage) => {
    const folder = (0, import_node_path.join)(moduleFolder(erp, javaPackage), SOURCE_DICTIONARY);
    const tables = DICTIONARY_TABLES.filter((table) => (0, import_node_fs.existsSync)((0, import_node_path.join)(folder, `${table}.xml`))).map((table) => [
      table,
      parseDictionaryTable((0, import_node_fs.readFileSync)((0, import_node_path.join)(folder, `${table}.xml`), "utf8"), table)
    ]);
    return { module: javaPackage, tables: Object.fromEntries(tables) };
  });
}
function pending(erp) {
  const dictionary = installedDictionary(erp);
  if (dictionary.every(({ tables }) => Object.keys(tables).length === 0)) {
    throw new Error(`no module with an exported dictionary (${SOURCE_DICTIONARY}) found in ${erp}`);
  }
  const only = argument("module");
  if (only) {
    moduleFolder(erp, only);
  }
  const newui = installedSources(erp).flatMap((source) => source.files.map((file) => file.code));
  const complete = findPendingMigrations(dictionary, classicFiles(erp), newui);
  const report = only ? pendingOfModule(complete, only) : complete;
  console.log(process.argv.includes("--json") ? JSON.stringify(report, null, 2) : renderPending(report));
}
var COMMANDS = {
  pending,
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
