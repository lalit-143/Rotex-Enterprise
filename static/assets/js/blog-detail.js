document.addEventListener("DOMContentLoaded", function () {
    
  // Menu toggle functionality
  const menuToggle = document.getElementById("menu-toggle");
  const mainbg = document.getElementById("mainbg");
  const mainbg2 = document.getElementById("mainbg2");
  const scrolltop = document.getElementById("scroll-top");

  menuToggle.addEventListener("click", function () {
    const navLinks = document.getElementById("nav-links");
    navLinks.classList.toggle("active");
    menuToggle.classList.toggle("active");
    mainbg.classList.toggle("bgblur");
    mainbg2.classList.toggle("bgblur");
    scrolltop.classList.toggle("bgblur");

    // Change icon based on menu state
    if (navLinks.classList.contains("active")) {
      menuToggle.innerHTML = "✖"; // Change to cross icon
    } else {
      menuToggle.innerHTML = "☰"; // Change back to menu icon
    }
  });

  // Social media share functionality
  const currentUrl = window.location.href;

  // Facebook share
  const facebookShare = document.querySelector('a[aria-label="Share on Facebook"]');
  facebookShare.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;

  // Twitter share
  const twitterShare = document.querySelector('a[aria-label="Share on Twitter"]');
  twitterShare.href = `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(document.title)}`;

  // LinkedIn share
  const linkedinShare = document.querySelector('a[aria-label="Share on LinkedIn"]');
  linkedinShare.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`;

  // WhatsApp share
  const whatsappShare = document.querySelector('a[aria-label="Share on WhatsApp"]');
  whatsappShare.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(document.title)}%20${encodeURIComponent(currentUrl)}`;

  // Instagram share (Note: Instagram does not have a direct share URL)
  const instagramShare = document.querySelector('a[aria-label="Share on Instagram"]');
  instagramShare.href = `https://www.instagram.com/`; // Redirects to Instagram homepage

  // Fade-in animations
  const fadeElements = document.querySelectorAll(".fade-in");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
  );

  fadeElements.forEach((element) => {
    observer.observe(element);
  });

  // Like functionality
  const likeButton = document.getElementById("like-button");
  const likeIcon = document.getElementById("like-icon");
  const likeCount = document.getElementById("like-count");
  const blogId = likeButton.getAttribute("data-id"); // Add `data-id` to the button in the template

  // Fetch CSRF token from the DOM
  const csrfToken = document.querySelector("[name=csrfmiddlewaretoken]").value;

  likeButton.addEventListener("click", (e) => {
    e.preventDefault();

    // Send AJAX request to update likes
    fetch(`/blog/like/${blogId}/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": csrfToken, // Include CSRF token
      },
      body: JSON.stringify({}),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          // Update like count
          likeCount.textContent = data.likes;

          // Toggle the "liked" state
          likeIcon.classList.remove("fa-regular");
          likeIcon.classList.add("fa-solid");
          likeButton.classList.add("active");
          likeButton.setAttribute("disabled", "true"); // Disable the button after liking
        } else {
          console.error("Error:", data.error);
        }
      })
      .catch((error) => console.error("Error:", error));
  });

  // Copy URL functionality
  const copyButton = document.getElementById("copy-button");
  const toast = document.getElementById("toast");

  copyButton.addEventListener("click", (e) => {
    e.preventDefault();
    navigator.clipboard.writeText(currentUrl).then(() => {
      showToast();
    });
  });

  function showToast() {
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  // Share functionality
  const shareButton = document.getElementById("share-button");

  shareButton.addEventListener("click", (e) => {
    e.preventDefault();
    if (navigator.share) {
      navigator
        .share({
          title: document.title,
          url: currentUrl,
        })
        .catch(console.error);
    } else {
      navigator.clipboard.writeText(currentUrl).then(() => {
        showToast();
      });
    }
  });

  // Progress bar functionality
  const progressBar = document.getElementById("progress-bar");

  window.addEventListener("scroll", () => {
    const winScroll =
      document.body.scrollTop || document.documentElement.scrollTop;
    const height =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    progressBar.style.width = scrolled + "%";

    // Scroll to top button visibility
    const scrollTopButton = document.getElementById("scroll-top");
    if (winScroll > 300) {
      scrollTopButton.classList.add("visible");
    } else {
      scrollTopButton.classList.remove("visible");
    }
  });

  // Scroll to top functionality
  const scrollTopButton = document.getElementById("scroll-top");

  scrollTopButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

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


});
