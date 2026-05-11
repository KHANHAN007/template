document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector("[data-home-hero]");
  if (!hero) {
    return;
  }

  if (typeof bootstrap !== "undefined") {
    const existingCarousel = bootstrap.Carousel.getInstance(hero);
    if (existingCarousel) {
      existingCarousel.dispose();
    }
  }

  const slides = Array.from(hero.querySelectorAll(".home-hero-slide"));
  const indicators = Array.from(hero.querySelectorAll("[data-home-slide-to]"));
  const prevButton = hero.querySelector("[data-home-prev]");
  const nextButton = hero.querySelector("[data-home-next]");
  let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains("active")));
  let timerId;

  const activate = (nextIndex) => {
    if (!slides.length) {
      return;
    }

    activeIndex = (nextIndex + slides.length) % slides.length;

    slides.forEach((slide, index) => {
      slide.classList.toggle("active", index === activeIndex);
    });

    indicators.forEach((indicator) => {
      indicator.classList.toggle("active", Number(indicator.dataset.homeSlideTo) === activeIndex);
    });
  };

  const restart = () => {
    window.clearInterval(timerId);
    timerId = window.setInterval(() => activate(activeIndex + 1), 4200);
  };

  indicators.forEach((indicator) => {
    indicator.addEventListener("click", () => {
      activate(Number(indicator.dataset.homeSlideTo));
      restart();
    });
  });

  prevButton?.addEventListener("click", () => {
    activate(activeIndex - 1);
    restart();
  });

  nextButton?.addEventListener("click", () => {
    activate(activeIndex + 1);
    restart();
  });

  activate(activeIndex);
  restart();
});
