document.addEventListener("DOMContentLoaded", function () {
  // Add sliding animation to social icons and repeat every 10 seconds
  const animateSocialIcons = () => {
    setTimeout(() => {
      const socialIcons = document.querySelectorAll(".social ul li");
      socialIcons.forEach((icon, index) => {
        setTimeout(() => {
          icon.classList.add("show");
        }, index * 300);
      });
    }, 1000);

    setTimeout(() => {
      const socialIcons = document.querySelectorAll(".social ul li");
      socialIcons.forEach((icon, index) => {
        setTimeout(() => {
          icon.classList.remove("show");
        }, index * 300);
      });
    }, 4000);
  };

  // Repeat animation every 10 seconds
  setInterval(animateSocialIcons, 10000);
});
