
document.addEventListener("DOMContentLoaded", () => {
  const messagesContainer = document.getElementById("messages");
  const messageForm = document.getElementById("messageForm");
  const messageInput = document.getElementById("messageInput");
  const reminderContainer = document.getElementById("reminderCards");

  if (!window.NonoDB) {
    console.error("NonoDB غير موجود");
    return;
  }

  // عرض الرسائل
  function renderMessages() {
    if (!messagesContainer) return;

    const messages = NonoDB.getMessages();

    if (!messages.length) {
      messagesContainer.innerHTML = `
        <div class="empty-state">
          <div>💌</div>
          <p>لسه مفيش رسائل هنا</p>
          <p>ابدأوا أول حكاية!</p>
        </div>
      `;
      return;
    }

    messagesContainer.innerHTML = "";

    messages.forEach(message => {
      const item = document.createElement("div");
      item.className = `message ${message.sender === "mine" ? "mine" : "theirs"}`;

      const content = document.createElement("div");
      content.textContent = message.text || "";

      const time = document.createElement("span");
      time.className = "message-time";
      time.textContent = message.time || "";

      item.append(content, time);

      if (message.pinned) {
        const pin = document.createElement("span");
        pin.textContent = " 📌";
        item.appendChild(pin);
      }

      const actions = document.createElement("div");
      actions.style.marginTop = "8px";

      const heart = document.createElement("button");
      heart.type = "button";
      heart.textContent = message.hearted ? "❤️" : "♡";
      heart.setAttribute("aria-label", "إعجاب");
      heart.addEventListener("click", () => {
        NonoDB.toggleHeart(message.id);
        renderMessages();
      });

      const pinButton = document.createElement("button");
      pinButton.type = "button";
      pinButton.textContent = message.pinned ? "إلغاء التثبيت" : "تثبيت";
      pinButton.style.marginRight = "10px";
      pinButton.addEventListener("click", () => {
        NonoDB.togglePin(message.id);
        renderMessages();
      });

      actions.append(heart, pinButton);
      item.appendChild(actions);
      messagesContainer.appendChild(item);
    });

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // إرسال رسالة
  function sendMessage(event) {
    event.preventDefault();

    const text = messageInput.value.trim();
    if (!text) return;

    NonoDB.addMessage({
      text,
      sender: "mine",
      time: new Date().toLocaleTimeString("ar-EG", {
        hour: "2-digit",
        minute: "2-digit"
      })
    });

    messageInput.value = "";
    renderMessages();
  }

  // عرض بطاقات التذكير
  function renderReminders() {
    if (!reminderContainer) return;

    const reminders = NonoDB.getReminders();
    reminderContainer.innerHTML = "";

    reminders.forEach(reminder => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "reminder-card";

      const title = document.createElement("h3");
      title.textContent = reminder.title || "تذكير";

      const message = document.createElement("p");
      message.textContent = reminder.message || "";

      card.append(title, message);
      reminderContainer.appendChild(card);
    });
  }

  if (messageForm) {
    messageForm.addEventListener("submit", sendMessage);
  }

  const lockButton = document.getElementById("lockBtn");
  if (lockButton) {
    lockButton.addEventListener("click", () => {
      alert("ميزة القفل هنعملها في مرحلة إعدادات الأمان.");
    });
  }

  const settingsButton = document.getElementById("settingsBtn");
  if (settingsButton) {
    settingsButton.addEventListener("click", () => {
      alert("الإعدادات هتكون متاحة في المرحلة القادمة.");
    });
  }

  const remindersButton = document.getElementById("remindersBtn");
  if (remindersButton) {
    remindersButton.addEventListener("click", () => {
      document.getElementById("reminderCards")?.scrollIntoView({
        behavior: "smooth"
      });
    });
  }

  renderMessages();
  renderReminders();

  window.addEventListener("nono:data-updated", () => {
    renderMessages();
    renderReminders();
  });
});

