document.addEventListener('DOMContentLoaded', function () {
    const el = document.querySelector('.brands-menu__swiper');
    if (!el) return;

    new Swiper(el, {
        slidesPerView: 'auto',
        spaceBetween: 0,
        nextButton: '.brands-menu__nav--next',
        prevButton: '.brands-menu__nav--prev',
    });
});