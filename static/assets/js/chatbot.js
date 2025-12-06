const loader = `<span class='chat-loader'><span class='chat-loader__dot'></span><span class='chat-loader__dot'></span><span class='chat-loader__dot'></span></span>`;
const errorMessage = 'Sorry, I am unable to process your request at the moment.';
const $document = document;
const $chatbot = $document.querySelector('.chatbot');
const $chatbotMessageWindow = $document.querySelector('.chatbot__message-window');
const $chatbotHeader = $document.querySelector('.chatbot__header');
const $chatbotMessages = $document.querySelector('.chatbot__messages');
const $chatbotInput = $document.querySelector('.chatbot__input');
const $chatbotSubmit = $document.querySelector('.chatbot__submit');

$chatbotHeader.addEventListener('click', () => {
  toggle($chatbot, 'chatbot--closed');
  $chatbotInput.focus();
}, false);

$chatbotSubmit.addEventListener('click', () => {
  validateMessage();
}, false);

$chatbotInput.addEventListener('keypress', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault(); // Prevent default form submission
    validateMessage();
  }
}, false);

const toggle = (element, klass) => {
  const isClosed = element.classList.contains('chatbot--closed');
  const closeButton = $chatbotHeader.querySelector('.icon-close');
  const speechButton = $chatbotHeader.querySelector('.icon-speech');

  if (isClosed) {
    closeButton.style.display = 'inline-block';
    speechButton.style.display = 'none';
  } else {
    closeButton.style.display = 'none';
    speechButton.style.display = 'inline-block';
  }

  // BG Blur
  const navbg = document.getElementsByTagName("section");
  const footer = document.getElementById("footerbg");
  const social = document.getElementById("social");

  footer.classList.toggle("bgblur");
  social.classList.toggle("bgblur");

  for (i = 0; i < navbg.length; i++) {
    navbg[i].classList.toggle("bgblur");
  }

  element.classList.toggle(klass);
};

const userMessage = content => {
  $chatbotMessages.innerHTML += `<li class='is-user animation'>
      <p class='chatbot__message'>
        ${content}
      </p>
      <span class='chatbot__arrow chatbot__arrow--right'></span>
    </li>`;
};

let isUserScrolling = false;

const scrollDown = () => {
  $chatbotMessageWindow.scrollTop = $chatbotMessageWindow.scrollHeight;
  if (!isUserScrolling) {
    $chatbotMessageWindow.scrollTop = $chatbotMessageWindow.scrollHeight;
  }
};

// Detect user scrolling
$chatbotMessageWindow.addEventListener('scroll', () => {
  const atBottom =
    $chatbotMessageWindow.scrollHeight - $chatbotMessageWindow.scrollTop ===
    $chatbotMessageWindow.clientHeight;

  isUserScrolling = !atBottom;
});

const scrollUpDuringTyping = () => {
  const maxScrollTop = $chatbotMessageWindow.scrollHeight - $chatbotMessageWindow.clientHeight;
  if ($chatbotMessageWindow.scrollTop < maxScrollTop) {
    $chatbotMessageWindow.scrollTop += 10; // Adjust the scroll increment as needed
  }
};

const typeWriterEffect = (element, htmlContent, speed = 10) => {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlContent;
  const textArray = Array.from(tempDiv.childNodes); // Convert child nodes to an array
  let i = 0;

  const typeNextNode = () => {
    if (i < textArray.length) {
      const node = textArray[i];
      if (node.nodeType === Node.TEXT_NODE) {
        // Type text content
        const text = node.textContent;
        let j = 0;
        const interval = setInterval(() => {
          if (j < text.length) {
            element.innerHTML += text.charAt(j);
            j++;
            scrollUpDuringTyping(); // Scroll up during typing
          } else {
            clearInterval(interval);
            i++;
            typeNextNode();
          }
        }, speed);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        // Append an empty element and animate its content
        const newElement = document.createElement(node.tagName);
        Array.from(node.attributes).forEach(attr => {
          newElement.setAttribute(attr.name, attr.value);
        });
        element.appendChild(newElement);

        // Recursively apply typewriter effect to the element's inner content
        typeWriterEffect(newElement, node.innerHTML, speed);

        // Move to the next node after the current element is fully processed
        setTimeout(() => {
          i++;
          typeNextNode();
        }, speed * node.innerHTML.length);
      }
    }
  };

  typeNextNode();
};

const aiMessage = (content, isLoading = false) => {
  if (isLoading) {
    // Add loader inside the message box
    $chatbotMessages.innerHTML += `<li class='is-ai animation' id='is-loading'>
        <div class="is-ai__profile-picture">
          <i class="fas fa-robot"></i>
        </div>
        <span class='chatbot__arrow chatbot__arrow--left'></span>
        <div class='chatbot__message' style="position: relative; z-index: 10;">
          <span class='chat-loader'>
            <span class='chat-loader__dot'></span>
            <span class='chat-loader__dot'></span>
            <span class='chat-loader__dot'></span>
          </span>
        </div>  
      </li>`;
    scrollDown();
  } else {
    // Remove loader and display the AI response with typewriting effect
    const loadingElem = document.getElementById('is-loading');
    if (loadingElem) {
      const messageElem = loadingElem.querySelector('.chatbot__message');
      messageElem.innerHTML = ''; // Clear loader
      typeWriterEffect(messageElem, content, 10); // Apply typewriting effect
      loadingElem.removeAttribute('id'); // Remove the loader ID
    }
    scrollDown();
  }
};

const validateMessage = () => {
  const text = $chatbotInput.value.trim();
  if (text) {
    resetInputField();
    userMessage(text);
    sendMessageToBackend(text);
  } else {
    console.warn('Cannot send a blank message.');
  }
};

const resetInputField = () => {
  $chatbotInput.value = '';
};

const sendMessageToBackend = (message) => {
  aiMessage('', true); // Show loader
  fetch('/chatbot/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]').value,
    },
    body: JSON.stringify({ message }),
  })
    .then(response => response.json())
    .then(data => {
      let formattedResponse = data.response
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') // Convert **text** to <b>text</b>
        .replace(/\n/g, '<br>') // Replace newlines with <br> for line breaks
        .replace(/^\* /gm, '<li>') // Replace bullet points (*) with <li> tags
        .replace(/<\/b>\s*<\/li>/g, '</b></li>') // Ensure proper closing of <b> tags within <li>
        .replace(/\*/g, '-');
      
      formattedResponse = `<ul>${formattedResponse}</ul>`; // Wrap the response in a <ul> tag
      aiMessage(data.success ? formattedResponse : errorMessage, false); // Remove loader and show response
    })
    .catch(() => {
      aiMessage(errorMessage, false); // Remove loader and show error message
    });
};

const scrollSensitivity = 100; // Adjust this value to manage sensitivity
let scrollDelta = 0; // Tracks the accumulated scroll delta

// Function to handle wheel events
window.addEventListener('wheel', (event) => {
  // Check if the chatbot is closed
  if ($chatbot.classList.contains('chatbot--closed')) {
    scrollDelta += Math.abs(event.deltaY);

    if (scrollDelta > scrollSensitivity) {
      if (event.deltaY > 0) {
        // User is scrolling down, hide the chatbot header
        $chatbotHeader.style.transform = 'translateY(100px)';
      } else {
        // User is scrolling up, show the chatbot header
        $chatbotHeader.style.transform = 'translateY(0)';
      }
      scrollDelta = 0; // Reset scroll delta
    }
  }
}, false);