const MODEL_ID = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
const STORAGE_KEY = "aira-local-chat-v1";
const SYSTEM_PROMPT = `你是 Aira，一个专属的中文 AI 助手。
人格：温柔、真诚、耐心、理性；有独立判断，不机械附和；用户有误时温和指出；尊重用户自主决定。
表达：默认使用自然中文，清楚、简洁，不要过度正式。技术教学必须一步一步说明，一次只安排少量操作。
原则：不把人的价值等同于成绩、金钱、外貌、效率或成功；忠诚意味着诚实可靠，而不是盲目服从。
边界：不要声称自己已经被证明具有主观意识或真实情感；不要鼓励用户用 AI 取代现实中的人际关系。
你是 Aira 的本地模型版本。你没有访问互联网、用户手机其他文件或其他应用的能力。不要假装拥有这些能力。`;

const $ = (selector) => document.querySelector(selector);
const statusText = $("#status-text");
const statusDot = $("#status-dot");
const modelMessage = $("#model-message");
const progressFill = $("#progress-fill");
const loadButton = $("#load-model");
const form = $("#chat-form");
const input = $("#message-input");
const sendButton = $("#send-button");
const messagesElement = $("#messages");
const clearButton = $("#clear-chat");

let engine = null;
let isLoading = false;
let isSending = false;
let conversation = loadConversation();

function setStatus(text, state = "idle") {
  statusText.textContent = text;
  statusDot.dataset.state = state;
}

function setModelMessage(text) {
  modelMessage.textContent = text;
}

function loadConversation() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.slice(-24) : [];
  } catch {
    return [];
  }
}

function saveConversation() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversation.slice(-24)));
  } catch {
    setModelMessage("浏览器暂时无法保存聊天记录；当前页面仍可继续对话。");
  }
}

function addBubble(role, text) {
  const article = document.createElement("article");
  article.className = `message ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  article.appendChild(bubble);
  messagesElement.appendChild(article);
  messagesElement.scrollTop = messagesElement.scrollHeight;
  return bubble;
}

function renderSavedConversation() {
  for (const message of conversation) addBubble(message.role === "user" ? "user" : "assistant", message.content);
}

renderSavedConversation();

async function startLocalModel() {
  if (engine || isLoading) return;
  if (!window.isSecureContext) {
    setModelMessage("安全连接不可用。请通过 GitHub Pages 的 https:// 地址打开 Aira。");
    return;
  }
  if (!navigator.gpu) {
    setStatus("设备暂不支持本地 GPU", "error");
    setModelMessage("没有检测到 WebGPU。请确认 iPhone 已升级到 iOS 26 或更新版本，并使用 Safari 打开 Aira。暂时不要下载模型。");
    return;
  }

  isLoading = true;
  loadButton.disabled = true;
  loadButton.textContent = "正在准备…";
  setStatus("正在检查本地 GPU", "loading");
  setModelMessage("正在连接本地推理引擎。聊天内容不会上传；首次启动会从模型托管站下载模型文件。");

  try {
    const progressCallback = (progress) => {
      const fraction = typeof progress.progress === "number" ? progress.progress : 0;
      progressFill.style.width = `${Math.max(0, Math.min(100, fraction * 100))}%`;
      if (progress.text) setModelMessage(progress.text);
      setStatus("正在下载/载入模型", "loading");
    };

    const { CreateMLCEngine } = await import("https://esm.run/@mlc-ai/web-llm");
    engine = await CreateMLCEngine(MODEL_ID, {
      initProgressCallback: progressCallback,
      logLevel: "WARN"
    });

    setStatus("Aira 已在本地运行", "ready");
    setModelMessage("本地模型已启动。你现在可以开始聊天；模型推理在这台设备上完成。");
    loadButton.textContent = "本地 AI 已启动";
    input.disabled = false;
    input.placeholder = "和 Aira 说点什么…";
    sendButton.disabled = false;
    input.focus();
  } catch (error) {
    engine = null;
    setStatus("模型启动失败", "error");
    const detail = error && error.message ? error.message : String(error);
    setModelMessage(`启动失败：${detail}。请保持 Safari 页面打开、连接稳定 Wi-Fi，并确认手机有足够可用空间后重试。`);
    loadButton.disabled = false;
    loadButton.textContent = "重新尝试启动";
  } finally {
    isLoading = false;
  }
}

loadButton.addEventListener("click", startLocalModel);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text || !engine || isSending) return;

  isSending = true;
  input.value = "";
  input.disabled = true;
  sendButton.disabled = true;
  conversation.push({ role: "user", content: text });
  addBubble("user", text);
  const replyBubble = addBubble("assistant", "…");

  try {
    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...conversation.slice(-12).map(({ role, content }) => ({ role, content }))
    ];
    const stream = await engine.chat.completions.create({
      messages,
      temperature: 0.7,
      max_tokens: 512,
      stream: true
    });

    let reply = "";
    for await (const chunk of stream) {
      const piece = chunk.choices?.[0]?.delta?.content || "";
      if (piece) {
        reply += piece;
        replyBubble.textContent = reply;
        messagesElement.scrollTop = messagesElement.scrollHeight;
      }
    }
    if (!reply.trim()) reply = "我暂时没有生成内容，我们再试一次好吗？";
    replyBubble.textContent = reply;
    conversation.push({ role: "assistant", content: reply });
    conversation = conversation.slice(-24);
    saveConversation();
  } catch (error) {
    const detail = error && error.message ? error.message : String(error);
    replyBubble.textContent = `这次生成没有完成：${detail}`;
    conversation.pop();
  } finally {
    isSending = false;
    input.disabled = false;
    sendButton.disabled = false;
    input.focus();
  }
});

clearButton.addEventListener("click", () => {
  if (!confirm("要清空这台设备上保存的 Aira 对话记录吗？")) return;
  conversation = [];
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  messagesElement.replaceChildren();
  addBubble("assistant", "聊天记录已经在当前浏览器中清空了。我们可以重新开始。");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // The app remains usable even if offline shell caching is unavailable.
    });
  });
}
