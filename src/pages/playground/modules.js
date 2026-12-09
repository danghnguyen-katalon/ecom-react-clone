// Metadata for every practice module in the Test Playground.
// `keywords` lists the Katalon Studio WebUI keywords each page is designed to exercise.
export const MODULES = [
  {
    slug: "forms",
    title: "Form Elements",
    icon: "fa-pen-to-square",
    level: "Beginner",
    summary:
      "Text inputs, password, textarea, radio buttons, checkboxes, single and multi select, date/time, color, range, file upload and form validation.",
    keywords: ["Set Text", "Check", "Select Option By Label", "Upload File", "Get Attribute"],
  },
  {
    slug: "buttons",
    title: "Buttons & Links",
    icon: "fa-hand-pointer",
    level: "Beginner",
    summary:
      "Single, double and right click, context menu, counters, disabled and loading states, toggle buttons, fake buttons, links and downloads.",
    keywords: ["Click", "Double Click", "Right Click", "Verify Element Clickable", "Verify Element Attribute Value"],
  },
  {
    slug: "alerts-frames-windows",
    title: "Alerts, Frames & Windows",
    icon: "fa-window-restore",
    level: "Intermediate",
    summary:
      "Browser alert, confirm and prompt dialogs, delayed alerts, HTML modal dialogs, iframes (simple, nested, editor) and new tabs or windows.",
    keywords: ["Accept Alert", "Set Alert Text", "Switch To Frame", "Switch To Window Index", "Close Window Index"],
  },
  {
    slug: "waits",
    title: "Dynamic Content & Waits",
    icon: "fa-hourglass-half",
    level: "Intermediate",
    summary:
      "Elements that appear late, disappear, get enabled, change text, progress bars, load more lists, vanishing messages and a fake API.",
    keywords: [
      "Wait For Element Visible",
      "Wait For Element Not Present",
      "Wait For Element Clickable",
      "Wait For Element Attribute Value",
    ],
  },
  {
    slug: "tables",
    title: "Web Tables",
    icon: "fa-table",
    level: "Intermediate",
    summary:
      "A static table and a data table with search, filter, sort, pagination, row selection, view, add and delete.",
    keywords: ["Get Text", "Find Web Elements", "Verify Element Text", "Select Option By Value", "Accept Alert"],
  },
  {
    slug: "mouse-keyboard",
    title: "Mouse & Keyboard",
    icon: "fa-computer-mouse",
    level: "Intermediate",
    summary:
      "Hover menus and cards, tooltips, drag and drop (mouse and HTML5), sliders, key presses, shortcuts, copy and paste, scrolling and lazy loading.",
    keywords: ["Mouse Over", "Drag And Drop To Object", "Drag And Drop By Offset", "Send Keys", "Scroll To Element"],
  },
  {
    slug: "widgets",
    title: "UI Widgets",
    icon: "fa-puzzle-piece",
    level: "Intermediate",
    summary:
      "Tabs, accordion, custom dropdown, autocomplete, date picker, star rating, quantity stepper, carousel and a multi-step wizard.",
    keywords: ["Click", "Set Text", "Send Keys", "Verify Element Attribute Value", "Wait For Element Visible"],
  },
  {
    slug: "tricky-locators",
    title: "Tricky Locators",
    icon: "fa-crosshairs",
    level: "Advanced",
    summary:
      "Dynamic IDs, duplicate elements, locator strategy zoo, hidden and covered elements, Shadow DOM, SVG, stale elements, cookies, storage and a rich text editor.",
    keywords: ["Shadow Root Parent", "Execute JavaScript", "Verify Element Present", "Verify Element Not Visible"],
  },
];

export const LEVEL_CLASS = {
  Beginner: "bg-success",
  Intermediate: "bg-primary",
  Advanced: "bg-danger",
};
