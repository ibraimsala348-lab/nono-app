
(function () {
  "use strict";

  const STORAGE_KEY = "nono_app_data_v1";

  const defaultData = {
    messages: [],
    reminders: [
      {
        id: "r1",
        title: "لما تحتاجي تبتسمي 🌸",
        message: "افتكري إن يومك ممكن يكون أجمل مما تتخيلي."
      },
      {
        id: "r2",
        title: "لما تكوني متضايقة 💗",
        message: "خدي وقتك واهتمي بنفسك، وكل حاجة بتعدي."
      },
      {
        id: "r3",
        title: "لما تحتاجي تشجيع ✨",
        message: "كمّلي، خطوة صغيرة كل يوم بتفرق."
      },
      {
        id: "r4",
        title: "رسالة ليكي 💌",
        message: "أتمنى لك يوم مليان راحة وطمأنينة."
      }
    ],
    topReminders: [
      "خلي يومك مليان أمل 🌷",
      "اهتمي بنفسك وخدي وقت للراحة",
      "كل يوم فرصة جديدة ✨"
    ],
    settings: {
      firstName: "أنا",
      secondName: "نونو",
      theme: "pink",
      customColors: null,
      pin: null,
      lockEnabled: false
    }
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function getData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultData));
        return clone(defaultData);
      }

      const data = JSON.parse(saved);

      return {
        ...clone(defaultData),
        ...data,
        messages: Array.isArray(data.messages) ? data.messages : [],
        reminders: Array.isArray(data.reminders) ? data.reminders : clone(defaultData.reminders),
        topReminders: Array.isArray(data.topReminders) ? data.topReminders : clone(defaultData.topReminders),
        settings: {
          ...clone(defaultData.settings),
          ...(data.settings || {})
        }
      };
    } catch (error) {
      console.error("Nono database error:", error);
      return clone(defaultData);
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      window.dispatchEvent(new Event("nono:data-updated"));
      return true;
    } catch (error) {
      console.error("Nono save error:", error);
      return false;
    }
  }

  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function getMessages() {
    return getData().messages;
  }

  function addMessage(message) {
    const data = getData();

    const newMessage = {
      id: createId(),
      text: String(message.text || ""),
      sender: message.sender === "theirs" ? "theirs" : "mine",
      time: message.time || new Date().toLocaleTimeString("ar-EG"),
      hearted: false,
      pinned: false
    };

    if (!newMessage.text.trim()) return null;

    data.messages.push(newMessage);

    return saveData(data) ? newMessage : null;
  }

  function updateMessage(id, changes) {
    const data = getData();
    const message = data.messages.find(item => item.id === id);

    if (!message) return false;

    Object.assign(message, changes);
    return saveData(data);
  }

  function deleteMessage(id) {
    const data = getData();
    data.messages = data.messages.filter(item => item.id !== id);
    return saveData(data);
  }

  function toggleHeart(id) {
    const data = getData();
    const message = data.messages.find(item => item.id === id);

    if (!message) return false;

    message.hearted = !message.hearted;
    return saveData(data);
  }

  function togglePin(id) {
    const data = getData();
    const message = data.messages.find(item => item.id === id);

    if (!message) return false;

    message.pinned = !message.pinned;
    return saveData(data);
  }

  function getPinnedMessages() {
    return getMessages().filter(message => message.pinned);
  }

  function getReminders() {
    return getData().reminders;
  }

  function addReminder(reminder) {
    const data = getData();

    data.reminders.push({
      id: createId(),
      title: String(reminder.title || ""),
      message: String(reminder.message || "")
    });

    return saveData(data);
  }

  function updateReminder(id, changes) {
    const data = getData();
    const reminder = data.reminders.find(item => item.id === id);

    if (!reminder) return false;

    if (changes.title !== undefined) reminder.title = String(changes.title);
    if (changes.message !== undefined) reminder.message = String(changes.message);

    return saveData(data);
  }

  function deleteReminder(id) {
    const data = getData();
    data.reminders = data.reminders.filter(item => item.id !== id);
    return saveData(data);
  }

  function getTopReminders() {
    return getData().topReminders;
  }

  function addTopReminder(text) {
    const data = getData();
    data.topReminders.push(String(text));
    return saveData(data);
  }

  function updateTopReminder(index, text) {
    const data = getData();

    if (index < 0 || index >= data.topReminders.length) return false;

    data.topReminders[index] = String(text);
    return saveData(data);
  }

  function deleteTopReminder(index) {
    const data = getData();

    if (index < 0 || index >= data.topReminders.length) return false;

    data.topReminders.splice(index, 1);
    return saveData(data);
  }

  function getSettings() {
    return getData().settings;
  }

  function updateSettings(changes) {
    const data = getData();
    data.settings = {
      ...data.settings,
      ...changes
    };

    return saveData(data);
  }

  function exportBackup() {
    return JSON.stringify(getData(), null, 2);
  }

  function importBackup(json) {
    try {
      const imported = JSON.parse(json);

      if (
        !imported ||
        typeof imported !== "object" ||
        !Array.isArray(imported.messages) ||
        !Array.isArray(imported.reminders)
      ) {
        return false;
      }

      const data = {
        ...clone(defaultData),
        ...imported,
        settings: {
          ...clone(defaultData.settings),
          ...(imported.settings || {})
        }
      };

      return saveData(data);
    } catch (error) {
      console.error("Nono import error:", error);
      return false;
    }
  }

  function resetDatabase() {
    return saveData(clone(defaultData));
  }

  window.NonoDB = {
    getData,
    getMessages,
    addMessage,
    updateMessage,
    deleteMessage,
    toggleHeart,
    togglePin,
    getPinnedMessages,
    getReminders,
    addReminder,
    updateReminder,
    deleteReminder,
    getTopReminders,
    addTopReminder,
    updateTopReminder,
    deleteTopReminder,
    getSettings,
    updateSettings,
    exportBackup,
    importBackup,
    resetDatabase
  };
})();

