const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".nav");

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

const tabs = document.querySelectorAll(".menu-tabs button");
const dishes = document.querySelectorAll(".dish-card");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    const category = tab.dataset.category;

    dishes.forEach((dish) => {
      dish.classList.toggle(
        "hidden",
        category !== "all" && dish.dataset.category !== category
      );
    });
  });
});

const bookingForm = document.querySelector(".booking-form");
const formStatus = document.querySelector(".form-status");

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "Дякуємо! Ми зв’яжемося з вами для підтвердження.";
  bookingForm.reset();
});
