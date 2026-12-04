// SHARE BEHAVIOR (MOBILE)

const tagsWrapper = document.querySelector('.new-tags-single');
const toggleBtn = document.querySelector('.tags-toggle');
const tagsList = document.querySelector('.tags-list');
if (tagsWrapper && toggleBtn) {
    const tags = tagsWrapper.querySelectorAll('.tag-item');
    const hasOverflow = tagsList.scrollWidth > tagsList.clientWidth;
    if (hasOverflow && tags.length > 1) {
        toggleBtn.style.display = "block";
        toggleBtn.addEventListener('click', function () {
            tagsWrapper.classList.toggle('open');
        });
    } else {
        toggleBtn.style.display = "none";
    }
}

if ($(".menu-item-has-children a").length > 0) {
    $(".menu-item-has-children a")[0].setAttribute("href", "javascript:;");
}

$(".video-player-button").click(function (e) {
    gaSendEvent({
        "category": "Video Broadcasts",
        "action": "Click",
        "label": $("#video-broadcast-widget .video-overlay")[0].getAttribute("data-src").split("/")[4],
        "ga_free": true
    });
});

if ($("#video-broadcast-widget").length > 0) {
    const box_broadcast = document.querySelector("#video-broadcast-widget");
    const wh_box_broadcast = box_broadcast.getBoundingClientRect();

    let wasViewed = false;
    // Se carrega com o box na tela
    if (isInViewport(wh_box_broadcast)) {
        wasViewed = true;
        gaSendEvent({
            "category": "Video Broadcasts",
            "action": "Click",
            "label": $("#video-broadcast-widget .video-overlay")[0].getAttribute("data-src").split("/")[4],
            "ga_free": true
        });
    }

    // Se não, verifica a cada scroll
    if (!isInViewport(wh_box_broadcast) && false === wasViewed) {
        if (isInViewport(wh_box_broadcast)) {
            wasViewed = true;
            gaSendEvent({
                "category": "Video Broadcasts",
                "action": "Click",
                "label": $("#video-broadcast-widget .video-overlay")[0].getAttribute("data-src").split("/")[4],
                "ga_free": true
            });
        }

        $(window).scroll(function () {
            if (false === wasViewed) {
                let top_of_element = $("#video-broadcast-widget").offset().top;
                let bottom_of_element =
                    $("#video-broadcast-widget").offset().top + $("#video-broadcast-widget").outerHeight();
                let bottom_of_screen = $(window).scrollTop() + $(window).innerHeight();
                let top_of_screen = $(window).scrollTop();

                if (bottom_of_screen > top_of_element && top_of_screen < bottom_of_element) {
                    wasViewed = true;
                    gaSendEvent({
                        "category": "Video Broadcasts",
                        "action": "Click",
                        "label": $("#video-broadcast-widget .video-overlay")[0].getAttribute("data-src").split("/")[4],
                        "ga_free": true
                    });
                }
            }
        });
    }
}

// TESTE AB LEIA MAIS
if ($("#leia_mais").length > 0) {
    const box_mais_lidas = document.querySelector("#leia_mais");
    const wh_box_mais_lidas = box_mais_lidas.getBoundingClientRect();
    let wasViewed = false;
    // Se carrega com o box na tela
    if (isInViewport(wh_box_mais_lidas)) {
        wasViewed = true;
        if ($("#leia_mais").hasClass("withImg")) {
            gaSendEvent({
                "category": "Recirculação",
                "action": "View",
                "label": "Leia mais com fotos",
                "ga_free": true
            });
        } else {
            gaSendEvent({
                "category": "Recirculação",
                "action": "View",
                "label": "Leia mais sem fotos",
                "ga_free": true
            });
        }
    }

    // Se não, verifica a cada scroll
    if (!isInViewport(wh_box_mais_lidas) && false === wasViewed) {
        if (isInViewport(wh_box_mais_lidas)) {
            wasViewed = true;
            if ($("#leia_mais").hasClass("withImg")) {
                gaSendEvent({
                    "category": "Recirculação",
                    "action": "View",
                    "label": "Leia mais com fotos",
                    "ga_free": true
                });
            } else {
                gaSendEvent({
                    "category": "Recirculação",
                    "action": "View",
                    "label": "Leia mais sem fotos",
                    "ga_free": true
                });
            }
        }

        $(window).scroll(function () {
            if (false === wasViewed) {
                let top_of_element = $("#leia_mais").offset().top;
                let bottom_of_element = $("#leia_mais").offset().top + $("#leia_mais").outerHeight();
                let bottom_of_screen = $(window).scrollTop() + $(window).innerHeight();
                let top_of_screen = $(window).scrollTop();

                if (bottom_of_screen > top_of_element && top_of_screen < bottom_of_element) {
                    wasViewed = true;
                    if ($("#leia_mais").hasClass("withImg")) {
                        gaSendEvent({
                            "category": "Recirculação",
                            "action": "View",
                            "label": "Leia mais com fotos",
                            "ga_free": true
                        });
                    } else {
                        gaSendEvent({
                            "category": "Recirculação",
                            "action": "View",
                            "label": "Leia mais sem fotos",
                            "ga_free": true
                        });
                    }
                }
            }
        });
    }
}

$("#leia_mais li").on("click", function () {
    if ($("#leia_mais").hasClass("withImg")) {
        gaSendEvent({
            "category": "Recirculação",
            "action": "View",
            "label": "Leia mais com fotos",
            "ga_free": true
        });
    } else {
        gaSendEvent({
            "category": "Recirculação",
            "action": "View",
            "label": "Leia mais sem fotos",
            "ga_free": true
        });
    }
});

// TESTE AB LEIA MAIS

// TESTE AB MAIS LIDAS
if ($("#mais_lidas").length > 0) {
    const box_mais_lidas = document.querySelector("#mais_lidas");
    const wh_box_mais_lidas = box_mais_lidas.getBoundingClientRect();
    let wasViewed = false;
    // Se carrega com o box na tela
    if (isInViewport(wh_box_mais_lidas)) {
        wasViewed = true;
        if ($("#mais_lidas").hasClass("withImg")) {
            gaSendEvent({
                "category": "Recirculação",
                "action": "View",
                "label": "Leia mais com fotos",
                "ga_free": true
            });
        } else {
            gaSendEvent({
                "category": "Recirculação",
                "action": "View",
                "label": "Leia mais sem fotos",
                "ga_free": true
            });
        }
    }

    // Se não, verifica a cada scroll
    if (!isInViewport(wh_box_mais_lidas) && false === wasViewed) {
        if (isInViewport(wh_box_mais_lidas)) {
            wasViewed = true;
            if ($("#mais_lidas").hasClass("withImg")) {
                gaSendEvent({
                    "category": "Recirculação",
                    "action": "View",
                    "label": "Leia mais com fotos",
                    "ga_free": true
                });
            } else {
                gaSendEvent({
                    "category": "Recirculação",
                    "action": "View",
                    "label": "Leia mais sem fotos",
                    "ga_free": true
                });
            }
        }

        $(window).scroll(function () {
            if (false === wasViewed) {
                let top_of_element = $("#mais_lidas").offset().top;
                let bottom_of_element = $("#mais_lidas").offset().top + $("#mais_lidas").outerHeight();
                let bottom_of_screen = $(window).scrollTop() + $(window).innerHeight();
                let top_of_screen = $(window).scrollTop();

                if (bottom_of_screen > top_of_element && top_of_screen < bottom_of_element) {
                    wasViewed = true;
                    if ($("#mais_lidas").hasClass("withImg")) {
                        gaSendEvent({
                            "category": "Recirculação",
                            "action": "View",
                            "label": "Leia mais com fotos",
                            "ga_free": true
                        });
                    } else {
                        gaSendEvent({
                            "category": "Recirculação",
                            "action": "View",
                            "label": "Leia mais sem fotos",
                            "ga_free": true
                        });
                    }
                }
            }
        });
    }
}

$("#mais_lidas .mais-lidas-block").on("click", function () {
    if ($("#mais_lidas").hasClass("withImg")) {
        gaSendEvent({
            "category": "Recirculação",
            "action": "Click",
            "label": "Leia mais com fotos",
            "ga_free": true
        });
    } else {
        gaSendEvent({
            "category": "Recirculação",
            "action": "Click",
            "label": "Leia mais sem fotos",
            "ga_free": true
        });
    }
});

// TESTE AB MAIS LIDAS

$("#whatsappShare").click(function (e) {
    let brand = document.querySelector("html").className;
    gaSendEvent({
        "brand": brand,
        "category": "Compartilhamento conteúdo",
        "action": "Clicou em compartilhar",
        "label": "Whatsapp"
    });
});

$("#telegramShare").click(function (e) {
    let brand = document.querySelector("html").className;
    gaSendEvent({
        "brand": brand,
        "category": "Compartilhamento conteúdo",
        "action": "Clicou em compartilhar",
        "label": "Whatsapp"
    });
});

$(".icon.share").click(function (e) {
    e.preventDefault();
    if (navigator.share) {
        navigator
            .share({
                title: $(".post .post-header .title").text(),
                text: $(".post .post-header .description").text(),
                url: document.location.href,
            })
            .then(() => console.log("Share success!"))
            .catch((error) => console.log("Share error!"));
    } else {
        console.log("Share not supported!");
    }
});

// FIXED ELEMENT BEHAVIOR
function fixedElement(fixedElement, containerBottom) {
    let getFixedElementTop = $(fixedElement).offset().top;
    let getContainerBottom =
        $(containerBottom).offset().top + $(containerBottom).height() - $(fixedElement).height() - 12;
    $(window).scroll(function () {
        if ($(window).scrollTop() >= getFixedElementTop) {
            $(fixedElement).css("top", $(window).scrollTop() - getFixedElementTop + 12);
            if ($(window).scrollTop() > getContainerBottom) {
                $(fixedElement).addClass("hide");
            } else {
                $(fixedElement).removeClass("hide");
            }
        } else {
            $(fixedElement).css("top", 0);
        }
    });
}

$(".special-post .special-post-menu .menu-title").click(function () {
    $(this).closest(".special-post-menu").toggleClass("active");
});

$(".btn-newsletter-assine").click(function () {
    $(this).parents(".single-newsletter").find(".sib_embed_signup").slideDown("slow");
});

document.addEventListener("copy", (event) => {
    const maxSize = 200;
    const currrentUrl = document.location.href;
    let text = document.getSelection();
    text = String(text);

    if (text.length > maxSize) {
        text = text.substring(0, maxSize);
        text += "...";
    }
    event.clipboardData.setData("text", text + " \n\nLeia mais em: " + currrentUrl);
    event.preventDefault();
});

$(".block.single-insights .sib_embed_signup .text-description a").click(function (e) {
    e.preventDefault();
    $(this).parents(".sib_embed_signup").find(".theform").slideDown("slow");
});

const firstClass = (className, index = 0) => document.getElementsByClassName(className)[index];
const ad1 = firstClass("ads deskad");
const ad2 = firstClass("ads deskad", 1);
let header = firstClass("sub-header container");
if (window.location.href.includes("elastica")) {
    header = firstClass("sub-header");
}

const stickyAds = () => {
    const getSize = (element) => {
        const { paddingTop, paddingBottom, marginTop, marginBottom } =
            element.currentStyle || window.getComputedStyle(element);
        return (
            parseInt(marginTop) +
            parseInt(paddingTop) +
            element.offsetHeight +
            parseInt(paddingBottom) +
            parseInt(marginBottom)
        );
    };

    let content = firstClass("content");
    if (window.location.href.includes("elastica")) {
        content = firstClass("content the_content");
    }
    const children = content.children;
    let firstAdLimit = -1;
    let secondAdLimit = -1;
    for (let i = 0; i < children.length; i++) {
        if (children[i].offsetWidth > content.offsetWidth) {
            if (firstAdLimit < 0) {
                firstAdLimit = i;
            } else if (secondAdLimit < 0) {
                secondAdLimit = i;
            }
        }
    }

    let featuredImage = firstClass("featured-media");
    let featuredCustomMedia = firstClass("custom-featured-media");

    if (window.location.href.includes("elastica")) {
        featuredImage = firstClass("custom-header-img");
    }

    if (typeof featuredCustomMedia === "undefined") {
        ad1.style.height =
            getSize(featuredImage) +
            children[firstAdLimit - 1].offsetTop +
            children[firstAdLimit - 1].offsetHeight -
            ($("body").hasClass("single-acervo_abril") ? 450 : 0) +
            "px";
    } else {
        ad1.style.height =
            getSize(featuredImage) +
            children[firstAdLimit - 1].offsetTop +
            children[firstAdLimit - 1].offsetHeight -
            650 +
            "px";
    }

    ad1.style.transition = "none";
    if (document.body.classList.contains('new-grid-single') === false) {
        ad1.children[1].style.position = "sticky";
        ad1.children[1].style.left = "0px";
    }

    // if (secondAdLimit !== -1) {
    //   const ad2Top = getSize(firstClass('featured-media')) + children[firstAdLimit + 1].offsetTop;
    //   const ad2Height = getSize(firstClass('featured-media')) + children[secondAdLimit].offsetTop - ad2Top;
    //   console.log(ad2.children[1].offsetHeight);
    //   if (ad2.children[1].offsetHeight) {
    //     const ad2ChildrenHeight = ad2.children[1].offsetHeight;
    //   }

    //   if (ad2 && ad2Height > ad2ChildrenHeight) {
    //     ad2.style.top = ad2Top + 'px';
    //     ad2.style.height = ad2Height + 'px';
    //     ad2.style.transition = 'none';
    //     ad2.children[1].style.position = 'sticky';
    //     ad2.children[1].style.left = '0px';
    //     ad2.style.opacity = '1';
    //   } else {
    //     ad2.remove();
    //   }
    // } else {
    //   ad2.remove();
    // }
};

const resizeStickyPosition = new ResizeObserver((entries) => {
    stickyAds();
});

const resizeStickyTop = new ResizeObserver((entries) => {
    let header = firstClass("sub-header container");
    if (window.location.href.includes("elastica")) {
        header = firstClass("sub-header");
    }

    if (document.body.classList.contains('new-grid-single') === false) {
        ad1.children[1].style.top = header.offsetHeight + "px";
        if (ad2) {
            ad2.children[1].style.top = header.offsetHeight + "px";
        }
    }
});

if (screen.width > 991) {
    if (ad1) {
        if (ad2) {
            ad2.style.opacity = "0";
            ad2.style.transition = "none";
        }

        resizeStickyPosition.observe(ad1);
        // resizeStickyPosition.observe(ad2);
        resizeStickyPosition.observe(firstClass("content"));
        resizeStickyTop.observe(header);
    }
}

$(function(){
    var hasBeenTrigged = false;

    function frameFanybox( callbackFancy ){
        return callbackFancy();
    }


    $(window).scroll(function() {
        if ($(this).scrollTop() >= 10 && !hasBeenTrigged) { // if equal to or greater than 100 and hasBeenTrigged is set to false.

              frameFanybox(() => {
                setTimeout(() => {

                      Fancybox.bind(".single .article.post > figure > img, .single .article.post .content > figure > img, .single .article.post p > img, .single .article.post .content > div > figure > img, .single .article.post .content .gallery figure > img", {
                        groupAll: true,
                      });


                      Fancybox.bind(".single-post .article.post > figure > img, .single-post .article.post .content > figure > img, .single-post .article.post p > img, .single-post .article.post .content > div > figure > img, .single-post .article.post .content .gallery figure > img", {
                        groupAll: true,
                      });

                    hasBeenTrigged = true;

                }, 0);
              });            


        }
    });
});

