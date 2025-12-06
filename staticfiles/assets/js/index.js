document.addEventListener("DOMContentLoaded", function () {
  const counters = document.querySelectorAll(".counter");
  const speed = 500; // The lower the value, the slower the count

  const animateCounters = () => {
    counters.forEach((counter) => {
      const updateCount = () => {
        const target = counter.getAttribute("data-target");
        const count = parseInt(counter.innerText, 10); // Parse as integer, ignoring non-numeric characters

        // Check if target is a valid integer
        if (!isNaN(target) && Number.isInteger(+target)) {
          const increment = target / speed;

          if (count < target) {
            counter.innerText = Math.ceil(count + increment) + "+"; // Append "+" sign
            setTimeout(updateCount, 5);
          } else {
            counter.innerText = target + "+"; // Finally set the target with "+"
          }
        } else {
          // If target is not a valid integer, set it directly without "+"
          counter.innerText = target;
        }
      };
      updateCount();
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          animateCounters();
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => {
    observer.observe(counter);
  });

  // Navigation bar toggle
  const menuToggle = document.getElementById("menu-toggle");
  const navbg = document.getElementsByTagName("section");
  const footer = document.getElementById("footerbg");

  menuToggle.addEventListener("click", function () {
    const navLinks = document.getElementById("nav-links");
    const social = document.getElementById("social");
    const chat_head = document.getElementById("chatbot-header");
    const $chatbot = $document.querySelector('.chatbot');
    toggle($chatbot, 'chatbot--closed');

    chat_head.classList.toggle("bgblur");
    navLinks.classList.toggle("active");
    menuToggle.classList.toggle("active");
    footer.classList.toggle("bgblur");
    social.classList.toggle("bgblur");

    for (i = 0; i < navbg.length; i++) {
      navbg[i].classList.toggle("bgblur");
    }

    // Change icon based on menu state
    if (navLinks.classList.contains("active")) {
      menuToggle.innerHTML = "✖"; // Change to cross icon
    } else {
      menuToggle.innerHTML = "☰"; // Change back to menu icon
    }
  });

  const toggle = (element, klass) => {
    const isClosed = element.classList.contains('chatbot--closed');
    const closeButton = $chatbotHeader.querySelector('.icon-close');
    const speechButton = $chatbotHeader.querySelector('.icon-speech');
  
    if (!isClosed) {
      closeButton.style.display = 'none';
      speechButton.style.display = 'inline-block';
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
    }
  };

   // Snackbar toast function
   function showSnackbar(message, isSuccess = true) {
    const snackbar = document.createElement("div");
    snackbar.className = `snackbar ${isSuccess ? "success" : "error"}`;
    snackbar.textContent = message;
    document.body.appendChild(snackbar);

    setTimeout(() => {
      snackbar.classList.add("show");
      setTimeout(() => {
        snackbar.classList.remove("show");
        snackbar.remove();
      }, 3000);
    }, 100);
  }

  // Handle subscription form submission
  const emailInput = document.getElementById("subscription-email");
  const subscribeButton = document.getElementById("subscribe-button");

  subscribeButton.addEventListener("click", function (event) {
    event.preventDefault();

    const email = emailInput.value.trim();
    if (!email) {
      showSnackbar("Please enter a valid email address.", false);
      return;
    }

    // Fetch CSRF token
    const csrfToken = document.querySelector("[name=csrfmiddlewaretoken]").value;

    // Send AJAX request to subscribe
    fetch("/subscribe/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded", // Use form-urlencoded format
        "X-CSRFToken": csrfToken,
      },
      body: new URLSearchParams({ email }), // Send email as form data
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          showSnackbar(data.message, true);
          emailInput.value = ""; // Reset input field
        } else {
          showSnackbar(data.message, false);
        }
      })
      .catch((error) => {
        console.error("Error:", error);
        showSnackbar("An error occurred. Please try again.", false);
      });
  });


  $(".owl-carousel").owlCarousel({
    loop: true,
    nav: false,
    dots: false,
    margin: 10,
    autoplayTimeout: 1750,
    spaceBetween: 25,
    autoplay:{
      delay: 0,
    },
    responsive: {
      0: {
        items: 1
      },
      512: {
        items: 2
      },
      1024: {
        items: 3
      },
      1536: {
        items: 4
      }
    }
  });

});
