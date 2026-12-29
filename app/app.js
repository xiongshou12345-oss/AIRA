const form = document.querySelector("#chat-form");
const input = document.querySelector("#message-input");
const messages = document.querySelector("#messages");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) return;

  const item = document.createElement("article");
  item.className = "message user";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = value;
  item.appendChild(bubble);
  messages.appendChild(item);
  input.value = "";
  messages.scrollTop = messages.scrollHeight;

  const notice = document.createElement("article");
  notice.className = "message assistant";
  const reply = document.createElement("div");
  reply.className = "bubble";
  reply.textContent = "我收到你的消息了。不过目前还没有连接 AI 模型，所以暂时不能真正理解或回答内容。下一步我们会为 Aira 接入模型。";
  notice.appendChild(reply);
  messages.appendChild(notice);
  messages.scrollTop = messages.scrollHeight;
});
