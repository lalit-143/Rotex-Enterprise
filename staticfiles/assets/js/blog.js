document.addEventListener("DOMContentLoaded", function () {
  // Menu toggle functionality
  const menuToggle = document.getElementById("menu-toggle");
  const navbg = document.getElementsByTagName("section");
  const mainbg = document.getElementById("mainbg");

  menuToggle.addEventListener("click", function () {
    const navLinks = document.getElementById("nav-links");
    navLinks.classList.toggle("active");
    menuToggle.classList.toggle("active");
    mainbg.classList.toggle("bgblur");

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

  // Function to get CSRF token from the DOM
  function getCSRFToken() {
    return document.querySelector("[name=csrfmiddlewaretoken]").value;
  }

  // Function to handle the like button click
  function handleLikeButtonClick(event) {
    event.preventDefault();

    const likeBtn = event.currentTarget;
    const likeCountSpan = likeBtn.querySelector(".like-count");
    const blogId = likeBtn.getAttribute("data-id");

    // Fetch CSRF token
    const csrfToken = getCSRFToken();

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
          likeCountSpan.textContent = data.likes;

          // Disable the button and add a "liked" class
          likeBtn.classList.add("liked");
        } else {
          console.error("Error:", data.error);
        }
      })
      .catch((error) => console.error("Error:", error));
  }

  // Function to handle the share button click
  function handleShareButtonClick(event) {
    event.preventDefault();

    const shareBtn = event.currentTarget;
    const blogId = shareBtn.getAttribute("data-id");
    const shareUrl = `https://www.rotexenterprise.com/blog/detail/${blogId}/`;

    if (navigator.share) {
      // Use Web Share API if supported
      navigator
        .share({
          title: "Check out this blog!",
          text: "I found this blog interesting, take a look!",
          url: shareUrl,
        })
        .then(() => console.log("Blog shared successfully!"))
        .catch((error) => console.error("Error sharing:", error));
    } else {
      // Fallback: Copy the URL to the clipboard
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => alert("Blog URL copied to clipboard!"))
        .catch((error) => console.error("Error copying URL:", error));
    }
  }

  // Attach event listeners to all like buttons in both sections
  document.querySelectorAll(".like-btn").forEach(function (likeBtn) {
    likeBtn.addEventListener("click", handleLikeButtonClick);
  });

  // Attach event listeners to all share buttons in both sections
  document.querySelectorAll(".share-btn").forEach(function (shareBtn) {
    shareBtn.addEventListener("click", handleShareButtonClick);
  });

  // Search functionality
  const searchInput = document.querySelector(".search-container input");
  const articles = document.querySelectorAll(".article-grid .featured-article, .article-grid .article-card");

  searchInput.addEventListener("input", function () {
    const query = searchInput.value.toLowerCase();

    articles.forEach((article) => {
      const tag = article.querySelector(".tag").textContent.toLowerCase();
      const title = article.querySelector("h3").textContent.toLowerCase();
      const content = article.querySelector("p").textContent.toLowerCase();

      if (title.includes(query) || content.includes(query) || tag.includes(query)) {
        article.style.display = ""; // Show the article
      } else {
        article.style.display = "none"; // Hide the article
      }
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
