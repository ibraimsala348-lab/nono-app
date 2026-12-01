
(function () {
  "use strict";

  const themes = {
    pink: {
      name: "وردي رومانسي",
      bg: "#fff8f6",
      surface: "#ffffff",
      surfaceLight: "#fff0ed",
      primary: "#d87591",
      primaryLight: "#f8dce5",
      text: "#49363e",
      muted: "#9b858d",
      mine: "#f7dce5",
      theirs: "#ffffff",
      border: "#f0e1e5"
    },

    night: {
      name: "ليلة دافئة",
      bg: "#211c25",
      surface: "#302936",
      surfaceLight: "#29232e",
      primary: "#d69aaa",
      primaryLight: "#503543",
      text: "#fff0f3",
      muted: "#bbaab3",
      mine: "#59404e",
      theirs: "#38313e",
      border: "#514552"
    },

    blue: {
      name: "أزرق ليلي",
      bg: "#edf3fb",
      surface: "#ffffff",
      surfaceLight: "#e4edf9",
      primary: "#668fc7",
      primaryLight: "#dce9fb",
      text: "#263c59",
      muted: "#7c91aa",
      mine: "#dce9fb",
      theirs: "#ffffff",
      border: "#d5e1f0"
    },

    purple: {
      name: "بنفسجي حالم",
      bg: "#f7f1ff",
      surface: "#ffffff",
      surfaceLight: "#f0e7ff",
      primary: "#9a79c9",
      primaryLight: "#e8dcfa",
      text: "#45345c",
      muted: "#9382a8",
      mine: "#e9def8",
      theirs: "#ffffff",
      border: "#e5d9f2"
    },

    emerald: {
      name: "أخضر هادئ",
      bg: "#f0f8f4",
      surface: "#ffffff",
      surfaceLight: "#e6f3ec",
      primary: "#579d7b",
      primaryLight: "#d8eee2",
      text: "#294b3b",
      muted: "#829b8d",
      mine: "#d9eee2",
      theirs: "#ffffff",
      border: "#d5e8dc"
    },

    day: {
      name: "نهار هادئ",
      bg: "#fffdf5",
      surface: "#ffffff",
      surfaceLight: "#f8f4e8",
      primary: "#c29a55",
      primaryLight: "#f3e9d3",
      text: "#51452e",
      muted: "#9b8e75",
      mine: "#f5ebd6",
      theirs: "#ffffff",
      border: "#eee5d3"
    }
  };

  function applyColors(colors) {
    const root = document.documentElement;

    const variables = {
      bg: "--bg",
      surface: "--surface",
      surfaceLight: "--surface-light",
      primary: "--primary",
      primaryLight: "--primary-light",
      text: "--text",
      muted: "--muted",
      mine: "--mine",
      theirs: "--theirs",
      border: "--border"
    };

    Object.entries(variables).forEach(([key, variable]) => {
      if (colors[key]) {
        root.style.setProperty(variable, colors[key]);
      }
    });
  }

  function applyTheme(themeName) {
    const selectedTheme = themes[themeName] || themes.pink;

    applyColors(selectedTheme);

    if (window.NonoDB) {
      window.NonoDB.updateSettings({
        theme: themeName
      });
    }

    return selectedTheme;
  }

  function setCustomColors(colors) {
    if (!colors || typeof colors !== "object") return false;

    const current = window.NonoDB.getSettings();
    const merged = {
      ...(themes[current.theme] || themes.pink),
      ...(current.customColors || {}),
      ...colors
    };

    window.NonoDB.updateSettings({
      customColors: merged
    });

    applyColors(merged);
    return true;
  }

  function resetColors() {
    const settings = window.NonoDB.getSettings();
    const themeName = settings.theme || "pink";

    window.NonoDB.updateSettings({
      customColors: null
    });

    applyColors(themes[themeName] || themes.pink);
  }

  function changeNames(firstName, secondName) {
    return window.NonoDB.updateSettings({
      firstName: String(firstName || "أنا"),
      secondName: String(secondName || "نونو")
    });
  }

  function initialize() {
    if (!window.NonoDB) return;

    const settings = window.NonoDB.getSettings();
    const selectedTheme = themes[settings.theme] || themes.pink;

    applyColors({
      ...selectedTheme,
      ...(settings.customColors || {})
    });
  }

  window.NonoSettings = {
    themes,
    applyTheme,
    setCustomColors,
    resetColors,
    changeNames,
    initialize
  };

  initialize();
})();

