/* DOM elements */
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatWindow = document.getElementById("chatWindow");

// Store chat history as an array of messages
// This array keeps all messages (system, user, and assistant) so the AI remembers the conversation.
const messages = [
  {
    role: "system",
    content:
      "You are a helpful assistant for L’Oréal. Only answer questions related to L’Oréal products, beauty routines, and product recommendations. If a question is not about L’Oréal or beauty, politely explain that you can only help with L’Oréal-related topics.",
  },
];

// Function to add a message to the chat window
function addMessageToChat(role, content) {
  const msgDiv = document.createElement("div");
  msgDiv.className = `msg ${role}`;
  // Add "You: " before user messages
  if (role === "user") {
    msgDiv.textContent = `You: ${content}`;
  } else {
    msgDiv.textContent = content;
  }
  chatWindow.appendChild(msgDiv);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Set initial message
chatWindow.textContent = "";
addMessageToChat("ai", "👋 Hello! How can I help you today?");

/* Handle form submit */
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Get user input
  const userText = userInput.value;
  if (!userText) return;

  // Add user message to chat window and messages array
  addMessageToChat("user", userText);
  messages.push({ role: "user", content: userText }); // Add user message to history
  userInput.value = "";

  // Show loading message
  addMessageToChat("ai", "Thinking...");

  try {
    // Call your Cloudflare Worker endpoint instead of OpenAI directly
    // Replace the URL below with your actual deployed Cloudflare Worker endpoint
    const response = await fetch(
      "https://loreal-chatbot.kevinhernandez3.workers.dev/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // No Authorization header needed for most Worker setups
        },
        body: JSON.stringify({
          model: "gpt-4o", // Use the gpt-4o model
          messages: messages,
        }),
      }
    );

    const data = await response.json();
    // Get the AI's reply from the response
    const aiReply = data.choices[0].message.content;
    // Add AI reply to chat window and messages array
    // Remove the 'Thinking...' message first
    const lastMsg = chatWindow.querySelector(".msg.ai:last-child");
    if (lastMsg && lastMsg.textContent === "Thinking...") {
      chatWindow.removeChild(lastMsg);
    }
    addMessageToChat("ai", aiReply);
    messages.push({ role: "assistant", content: aiReply }); // Add AI reply to history
  } catch (error) {
    // Remove the 'Thinking...' message if error
    const lastMsg = chatWindow.querySelector(".msg.ai:last-child");
    if (lastMsg && lastMsg.textContent === "Thinking...") {
      chatWindow.removeChild(lastMsg);
    }
    addMessageToChat(
      "ai",
      "Sorry, I couldn't connect to the AI. Please try again."
    );
  }
});
// The messages array is sent to the API each time, so the AI can see the whole conversation.
