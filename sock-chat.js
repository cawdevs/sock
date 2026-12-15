
/* =========================================================
   SOCK CHAT - Chat flotante independiente para TheSocks.net
   Crea dinámicamente HTML y CSS.
   ========================================================= */

(function () {
  'use strict';

  if (window.__sockChatInitialized) return;
  window.__sockChatInitialized = true;

  const API_URL = 'https://api.thesocks.net/api/sock-ai/';
  const MAX_INPUT_LENGTH = 2000;
  const HISTORY_LIMIT = 12;

  function initializeSockChat() {
    if (document.getElementById('sock-chat-widget')) return;

    // 1. CREAR LOS ESTILOS CSS
    const style = document.createElement('style');
    style.id = 'sock-chat-styles';

    style.textContent = `
      #sock-chat-widget,
      #sock-chat-widget * {
        box-sizing: border-box;
      }

      

      #sock-chat-widget {
          position: fixed !important;
          right: 14px !important;
          bottom: calc(14px + env(safe-area-inset-bottom)) !important;
          z-index: 2147483647 !important;
          font-family: Arial, Helvetica, sans-serif;
          isolation: isolate;
      }

      #sock-chat-toggle {
        width: 62px;
        height: 62px;
        border: 0;
        border-radius: 50%;
        color: #fff;
        background: linear-gradient(135deg, dodgerblue, darkblue);
        box-shadow: 0 4px 14px rgba(0, 0, 0, .28);
        cursor: pointer;
        font-size: 17px;
        font-weight: 700;
        transition: transform .2s, box-shadow .2s;
      }

      #sock-chat-toggle:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(0, 0, 0, .32);
      }

      #sock-chat-panel {
        display: none;
        position: absolute;
        right: 0;
        bottom: 84px;
        width: 360px;
        max-width: calc(100vw - 28px);
        height: 500px;
        max-height: calc(100vh - 115px);
        flex-direction: column;
        overflow: hidden;
        background: #fff;
        border: 1px solid rgba(0, 0, 0, .12);
        border-radius: 14px;
        box-shadow: 0 8px 30px rgba(0, 0, 0, .25);
        z-index: 2147483647 !important;

      }

      #sock-chat-panel.sock-chat-open {
        display: flex;
      }

      #sock-chat-widget .sock-chat-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 13px 15px;
        color: #fff;
        background: linear-gradient(120deg, dodgerblue, darkblue);
      }

      #sock-chat-widget .sock-chat-heading {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      #sock-chat-widget .sock-chat-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        flex: 0 0 38px;
        border: 2px solid rgba(255, 255, 255, .8);
        border-radius: 50%;
        color: #fff;
        font-weight: 700;
      }

      #sock-chat-widget .sock-chat-title {
        font-size: 16px;
        font-weight: 700;
      }

      #sock-chat-widget .sock-chat-subtitle {
        margin-top: 2px;
        font-size: 11px;
        opacity: .9;
      }

      #sock-chat-close {
        padding: 0 3px;
        border: 0;
        color: #fff;
        background: transparent;
        cursor: pointer;
        font-size: 27px;
        line-height: 1;
      }

      #sock-chat-messages {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 10px;
        overflow-y: auto;
        padding: 14px;
        background: #f5f7fb;
      }

      #sock-chat-widget .sock-chat-message {
        max-width: 88%;
        padding: 10px 12px;
        border-radius: 12px;
        font-size: 13px;
        line-height: 1.45;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }

      #sock-chat-widget .sock-chat-bot {
        align-self: flex-start;
        color: #222;
        background: #fff;
        border: 1px solid #e4e8ef;
        border-bottom-left-radius: 4px;
      }

      #sock-chat-widget .sock-chat-user {
        align-self: flex-end;
        color: #fff;
        background: #1877df;
        border-bottom-right-radius: 4px;
      }

      #sock-chat-widget .sock-chat-error {
        align-self: flex-start;
        color: #a32020;
        background: #fff0f0;
        border: 1px solid #f2caca;
      }

      #sock-chat-widget .sock-chat-footer {
        padding: 10px;
        border-top: 1px solid #e5e7eb;
        background: #fff;
      }

      #sock-chat-widget .sock-chat-compose {
        display: flex;
        align-items: flex-end;
        gap: 8px;
      }

      #sock-chat-input {
        display: block;
        width: 100%;
        min-width: 0;
        min-height: 40px;
        max-height: 100px;
        resize: none;
        padding: 10px 11px;
        border: 1px solid #ccd3df;
        border-radius: 10px;
        outline: none;
        color: #222;
        background: #fff;
        font-family: inherit;
        font-size: 13px;
        line-height: 1.4;
      }

      #sock-chat-input:focus {
        border-color: dodgerblue;
        box-shadow: 0 0 0 2px rgba(30, 144, 255, .12);
      }

      #sock-chat-send {
        width: 40px;
        height: 40px;
        flex: 0 0 40px;
        border: 0;
        border-radius: 10px;
        color: #fff;
        background: dodgerblue;
        cursor: pointer;
        font-size: 19px;
      }

      #sock-chat-send:disabled,
      #sock-chat-input:disabled {
        opacity: .6;
        cursor: not-allowed;
      }

      #sock-chat-widget .sock-chat-note {
        margin-top: 6px;
        color: #77808e;
        font-size: 10px;
        text-align: center;
      }

      @media (max-width: 480px) {
        #sock-chat-widget {
          right: 14px;
          bottom: 134px;
        }

        #sock-chat-toggle {
          width: 56px;
          height: 56px;
        }

        #sock-chat-panel {
          right: -4px;
          bottom: 68px;
          width: calc(100vw - 28px);
          height: min(500px, calc(100vh - 100px));
          max-height: calc(100vh - 100px);
        }
      }
    `;

    document.head.appendChild(style);

    // 2. CREAR DINÁMICAMENTE EL HTML
    const widget = document.createElement('div');
    widget.id = 'sock-chat-widget';

    widget.innerHTML = `
      <section id="sock-chat-panel"
               role="dialog"
               aria-label="Chat con @sock"
               aria-hidden="true">

        <header class="sock-chat-header">
          <div class="sock-chat-heading">
            <div class="sock-chat-avatar">S</div>
            <div>
              <div class="sock-chat-title">@sock</div>
              <div class="sock-chat-subtitle">
                Asistente de TheSocks
              </div>
            </div>
          </div>

          <button id="sock-chat-close"
                  type="button"
                  aria-label="Cerrar chat">&times;</button>
        </header>

        <div id="sock-chat-messages" aria-live="polite">
          <div class="sock-chat-message sock-chat-bot">
            ¡Hola! Soy @sock. ¿En qué puedo ayudarte?
          </div>
        </div>

        <footer class="sock-chat-footer">
          <div class="sock-chat-compose">
            <textarea id="sock-chat-input"
                      rows="1"
                      maxlength="${MAX_INPUT_LENGTH}"
                      placeholder="Escribe tu pregunta..."
                      aria-label="Escribe tu pregunta"></textarea>

            <button id="sock-chat-send"
                    type="button"
                    aria-label="Enviar mensaje">➤</button>
          </div>

          <div class="sock-chat-note">
            Enter para enviar · Shift + Enter para nueva línea
          </div>
        </footer>

      </section>

      <button id="sock-chat-toggle"
              type="button"
              aria-label="Abrir chat con @sock"
              aria-expanded="false">@sock</button>
    `;

    //document.body.appendChild(widget);
    document.documentElement.appendChild(widget);

    // 3. REFERENCIAS A LOS ELEMENTOS
    const panel = document.getElementById('sock-chat-panel');
    const toggleButton = document.getElementById('sock-chat-toggle');
    const closeButton = document.getElementById('sock-chat-close');
    const messages = document.getElementById('sock-chat-messages');
    const input = document.getElementById('sock-chat-input');
    const sendButton = document.getElementById('sock-chat-send');

    let sending = false;
    const history = [];

    // 4. ABRIR Y CERRAR EL CHAT
    function openChat() {
      panel.classList.add('sock-chat-open');
      panel.setAttribute('aria-hidden', 'false');
      toggleButton.setAttribute('aria-expanded', 'true');
      input.focus();
    }

    function closeChat() {
      panel.classList.remove('sock-chat-open');
      panel.setAttribute('aria-hidden', 'true');
      toggleButton.setAttribute('aria-expanded', 'false');
    }

    // 5. AGREGAR MENSAJES A LA VENTANA
    function addMessage(text, type) {
      const message = document.createElement('div');

      message.className =
        'sock-chat-message sock-chat-' + type;

      message.textContent = text;

      messages.appendChild(message);
      messages.scrollTop = messages.scrollHeight;

      return message;
    }

    // 6. PREPARAR CONTEXTO DE CONVERSACIÓN
    function buildPrompt(question) {
      const recentHistory = history.slice(0, -1).slice(-6);

      const historyText = recentHistory.map(function (item) {
        return (item.role === 'user' ? 'Usuario: ' : '@sock: ')
          + item.content;
      }).join('\n');

      const prefix = historyText
        ? 'CONTEXTO DE LA CONVERSACIÓN:\n'
          + historyText + '\n\n'
        : '';

      const suffix = 'Pregunta actual del usuario: ' + question;

      const available = Math.max(0, 1900 - suffix.length);

      return prefix.slice(-available) + suffix;
    }

    // 7. ENVIAR PREGUNTAS A DJANGO
    async function sendMessage() {
      const question = input.value.trim();

      if (!question || sending) return;

      if (question.length > MAX_INPUT_LENGTH) {
        addMessage(
          'La pregunta supera el límite permitido.',
          'error'
        );
        return;
      }

      sending = true;

      addMessage(question, 'user');

      history.push({
        role: 'user',
        content: question
      });

      if (history.length > HISTORY_LIMIT) {
        history.shift();
      }

      input.value = '';
      input.style.height = 'auto';
      input.disabled = true;
      sendButton.disabled = true;

      const thinkingMessage = addMessage(
        '@sock está pensando...',
        'bot'
      );

      try {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            pregunta: buildPrompt(question)
          })
        });

        let data;

        try {
          data = await response.json();
        } catch (_) {
          throw new Error(
            'El servidor devolvió una respuesta no válida.'
          );
        }

        if (!response.ok) {
          throw new Error(
            data.error || 'No se pudo procesar la pregunta.'
          );
        }

        if (typeof data.respuesta !== 'string') {
          throw new Error(
            'La respuesta del servidor no tiene el formato esperado.'
          );
        }

        thinkingMessage.textContent = data.respuesta;

        history.push({
          role: 'assistant',
          content: data.respuesta
        });

        while (history.length > HISTORY_LIMIT) {
          history.shift();
        }

      } catch (error) {
        thinkingMessage.className =
          'sock-chat-message sock-chat-error';

        thinkingMessage.textContent =
          'No pude comunicarme con @sock. '
          + (error.message || 'Intenta nuevamente.');

      } finally {
        sending = false;
        input.disabled = false;
        sendButton.disabled = false;
        input.focus();
        messages.scrollTop = messages.scrollHeight;
      }
    }

    // 8. EVENTOS
    toggleButton.addEventListener('click', function () {
      if (panel.classList.contains('sock-chat-open')) {
        closeChat();
      } else {
        openChat();
      }
    });

    closeButton.addEventListener('click', closeChat);

    sendButton.addEventListener('click', sendMessage);

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
      }
    });

    input.addEventListener('input', function () {
      input.style.height = 'auto';
      input.style.height =
        Math.min(input.scrollHeight, 100) + 'px';
    });
  }

  // 9. ESPERAR A QUE EL DOCUMENTO ESTÉ LISTO
  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      initializeSockChat,
      { once: true }
    );
  } else {
    initializeSockChat();
  }

})();
