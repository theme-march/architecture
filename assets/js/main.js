/*
|--------------------------------------------------------------------------
| Template Name: Akest
| Author: Thememarch
| Version: 1.0.0
|--------------------------------------------------------------------------
|--------------------------------------------------------------------------
| TABLE OF CONTENTS:
|--------------------------------------------------------------------------
| 0. Initialization & GSAP Registration
| 1. Preloader
| 2. Nav Sidebar & Active Navigation State
| 3. Sticky Header
| 4. Modal Video
| 5. Scroll Up
| 6. Title Animation
| 7. Funfact Counter
| 8. Accordions (Service, FAQ & Construction FAQ)
| 9. Service Construction Tab Switcher & Pinned Scroll
| 10. Choose Us Construction Features & Image Slider
| 11. Scroll Parallax Animations
| 12. Testimonial Slider
| 13. How We Work Pinned Horizontal Scroll & Mobile Drag
| 14. Vision To Structure Cursor-Follow & Mobile Tap
| 15. Scroll Reveal Elements & Video Visibility
| 16. Portfolio Architecture Circle Button Cursor Tracking
| 17. Footer Parallax
| 18. Service Item Stagger Animation
| 19. Hero Interior Typewriter Animation
| 20. Nav & Footer Rolling Text Hover Effect
|--------------------------------------------------------------------------
*/
(function ($) {
  "use strict";

  /*--------------------------------------------------------------
  0. Initialization & GSAP Registration
  --------------------------------------------------------------*/
  var $window = $(window);
  var $document = $(document);
  var $body = $("body");
  var scrollTicking = false;
  var cachedMaxScroll = 0;
  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  $.exists = function (selector) {
    return $(selector).length > 0;
  };

  function syncMaxScroll() {
    cachedMaxScroll = Math.max(0, $document.height() - $window.height());
  }

  function trapDialogTab($container, e) {
    if (e.key !== "Tab" || !$container.length) return;
    var $focusable = $container
      .find(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
      )
      .filter(":visible");

    if (!$focusable.length) {
      e.preventDefault();
      return;
    }

    var $first = $focusable.first();
    var $last = $focusable.last();
    var hasInnerFocus = $container.find(":focus").length > 0;

    if (e.shiftKey) {
      if ($first.is(":focus") || !hasInnerFocus) {
        e.preventDefault();
        $last.trigger("focus");
      }
    } else if ($last.is(":focus") || !hasInnerFocus) {
      e.preventDefault();
      $first.trigger("focus");
    }
  }

  function registerGsapPlugins() {
    if (typeof gsap === "undefined") return;

    var plugins = [];
    if (typeof ScrollTrigger !== "undefined") {
      plugins.push(ScrollTrigger);
    }
    if (typeof SplitText !== "undefined") {
      plugins.push(SplitText);
    }
    if (plugins.length) {
      gsap.registerPlugin.apply(gsap, plugins);
    }
  }

  function initScripts() {
    navSidebar();
    initActiveNav();
    stickyHeader();
    modalVideo();
    scrollUp();
    initAccordions();
    testimonialSlider();
    howWeWorkHorizontalScroll();
    howWeWorkDragScroll();
    visionToStructureHover();
    funfactCounter();
    serviceConstructionTabs();
    chooseUsConstructionTabs();
    scrollParallax();
    circleBtnEffects();
    initScrollReveals();
    initVideoVisibility();
    footerParallax();
    titleAnimation();
    typewriterAnimation();
    navRollingText();
    syncMaxScroll();
    serviceItemStagger();
    if (window.ResizeObserver && $body.length) {
      new ResizeObserver(syncMaxScroll).observe($body[0]);
    }
  }

  registerGsapPlugins();

  if (document.readyState === "loading") {
    $document.on("DOMContentLoaded", initScripts);
  } else {
    initScripts();
  }

  if (typeof ScrollTrigger !== "undefined") {
    ScrollTrigger.addEventListener("refresh", syncMaxScroll);
  }

  $window.on("resize.akest", syncMaxScroll);

  $window.on("scroll.akest", function () {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      showScrollUp();
      scrollTicking = false;
    });
  });

  $window.on("load.akest", function () {
    syncMaxScroll();
    $window.trigger("scroll");
    $window.trigger("resize");
    preloader();
  });

  /*--------------------------------------------------------------
  1. Preloader
  --------------------------------------------------------------*/
  function revealAboveFoldHero() {
    var $heroDesc = $(".hero-construction__desc").first();
    var heroSplit = null;

    if (
      typeof SplitText !== "undefined" &&
      $heroDesc.length &&
      !$heroDesc.find(".hero-construction__line").length
    ) {
      heroSplit = new SplitText($heroDesc[0], {
        type: "lines",
        linesClass: "hero-construction__line",
      });
    }

    requestAnimationFrame(function () {
      $(
        ".hero-architecture--animated, .hero-construction--animated, .common-banner--animated",
      ).addClass("is-visible");

      if (heroSplit) {
        setTimeout(function () {
          heroSplit.revert();
        }, 2500);
      }
    });
  }

  function preloader() {
    var $preloader = $("#preloader");

    if (!$preloader.length) {
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
      }
      revealAboveFoldHero();
      return;
    }

    var $percent = $preloader.find(".ak-preloader__percent");
    var duration = reduceMotion ? 0 : 1100;
    var startTime = performance.now();

    function finishPreloader() {
      $preloader.addClass("loaded").attr("aria-hidden", "true");
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
      }
      setTimeout(revealAboveFoldHero, 200);
      setTimeout(function () {
        $preloader.remove();
      }, 750);
    }

    if (duration === 0) {
      $percent.text("100%");
      finishPreloader();
      return;
    }

    function updateCounter(now) {
      var progress = Math.max(0, Math.min((now - startTime) / duration, 1));
      if ($percent.length) {
        $percent.text(Math.round(progress * 100) + "%");
      }
      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        finishPreloader();
      }
    }

    requestAnimationFrame(updateCounter);
  }

  /*--------------------------------------------------------------
  2. Nav Sidebar & Active Navigation State
  --------------------------------------------------------------*/
  function navSidebar() {
    var $sidebar = $("#navSidebar");
    if (!$sidebar.length) return;

    var toggleSelector =
      ".tm-munu_toggle, #constructionNavToggle, .header-construction__toggle";
    var lastTrigger = null;

    $(toggleSelector).attr("aria-expanded", "false");
    $sidebar.find(".nav-sidebar__arrow").attr("aria-expanded", "false");
    $sidebar.attr({
      role: "dialog",
      "aria-modal": "true",
      "aria-hidden": "true",
    });

    function closeSidebar() {
      if (!$sidebar.hasClass("nav-sidebar--open")) return;
      $sidebar.removeClass("nav-sidebar--open").attr("aria-hidden", "true");
      $body.removeClass("nav-sidebar-open");
      $(toggleSelector).attr("aria-expanded", "false");
      if (lastTrigger) {
        $(lastTrigger).trigger("focus");
        lastTrigger = null;
      }
    }

    $document.on("click", toggleSelector, function (e) {
      e.stopPropagation();
      lastTrigger = this;
      $sidebar.addClass("nav-sidebar--open").attr("aria-hidden", "false");
      $body.addClass("nav-sidebar-open");
      $(this).attr("aria-expanded", "true");
      $("#navSidebarClose").trigger("focus");
    });

    $document.on(
      "click",
      "#navSidebarClose, .nav-sidebar__overlay",
      function () {
        closeSidebar();
      },
    );

    $document.on("keydown.navSidebar", function (e) {
      if (!$sidebar.hasClass("nav-sidebar--open")) return;
      if (e.key === "Escape") {
        closeSidebar();
      } else if (e.key === "Tab") {
        trapDialogTab($sidebar.find(".nav-sidebar__panel"), e);
      }
    });

    $sidebar.find(".nav-sidebar__item--has-children").each(function () {
      var $item = $(this);
      var $sub = $item.find("> .nav-sidebar__sub");
      $sub.css("display", "none");
    });

    $document.on("click", ".nav-sidebar__arrow", function () {
      var $arrow = $(this);
      var $item = $arrow.closest(".nav-sidebar__item--has-children");
      var willExpand = !$item.hasClass("nav-sidebar__item--expanded");
      var $otherItems = $sidebar
        .find(".nav-sidebar__item--has-children")
        .not($item);

      $otherItems.removeClass("nav-sidebar__item--expanded");
      $otherItems.find(".nav-sidebar__arrow").attr("aria-expanded", "false");
      $otherItems.each(function () {
        $(this).find("> .nav-sidebar__sub").stop(true, true).slideUp(200);
      });

      $item.toggleClass("nav-sidebar__item--expanded", willExpand);
      $arrow.attr("aria-expanded", willExpand ? "true" : "false");
      if (willExpand) {
        $item.find("> .nav-sidebar__sub").stop(true, true).slideDown(220);
      } else {
        $item.find("> .nav-sidebar__sub").stop(true, true).slideUp(220);
      }
    });
  }

  function initActiveNav() {
    var $navs = $(".tm-nav_list, .nav-sidebar__list");
    if (!$navs.length) return;

    var current = window.location.pathname.split("/").pop() || "index.html";

    $navs.find("a").each(function () {
      var $link = $(this);
      var href = ($link.attr("href") || "").split(/[?#]/)[0].split("/").pop();
      if (href && href === current) {
        $link.attr("aria-current", "page").closest("li").addClass("active");
      }
    });

    $("#navSidebar .nav-sidebar__item--has-children").each(function () {
      var $item = $(this);
      var $sub = $item.find("> .nav-sidebar__sub");
      if ($item.find(".active").length) {
        $item.addClass("nav-sidebar__item--expanded");
        $item
          .find("> .nav-sidebar__item-row > .nav-sidebar__arrow")
          .attr("aria-expanded", "true");
        $sub.css("display", "block");
      }
    });

    $document.on("click", ".tm-nav_list a, .nav-sidebar__list a", function () {
      $navs.find("li").removeClass("active");
      $navs.find("a").removeAttr("aria-current");
      $(this).attr("aria-current", "page").closest("li").addClass("active");
    });
  }

  /*--------------------------------------------------------------
  3. Sticky Header
  --------------------------------------------------------------*/
  function stickyHeader() {
    var $header = $(".tm-sticky_header, .header-construction").first();
    if (!$header.length) return;

    var isConstruction = $header.hasClass("header-construction");
    var $topbar = isConstruction ? $("#constructionTopbar") : $();
    var headerHeight = $header.outerHeight() + 30;
    var lastScrollTop = 0;
    var isSticky = false;
    var isShown = false;
    var stickyTicking = false;

    $window.on("resize.stickyHeader", function () {
      headerHeight = $header.outerHeight() + 30;
    });

    function handleSticky(windowTop) {
      var nextSticky = windowTop >= headerHeight;

      if (nextSticky !== isSticky) {
        isSticky = nextSticky;
        $header.toggleClass("tm-gescout_sticky", isSticky);
        if (!isSticky) {
          isShown = false;
          $header.removeClass("tm-gescout_show");
        }
        if (isConstruction) {
          $header
            .toggleClass("scrolled", isSticky)
            .toggleClass("header-construction--below-topbar", !isSticky);
          if ($topbar.length) {
            $topbar.toggleClass("topbar-hidden", isSticky);
          }
        }
      }

      if (isSticky) {
        var nextShown = windowTop < lastScrollTop;
        if (nextShown !== isShown) {
          isShown = nextShown;
          $header.toggleClass("tm-gescout_show", isShown);
        }
      }

      lastScrollTop = windowTop;
    }

    handleSticky($window.scrollTop());

    $window.on("scroll.stickyHeader", function () {
      if (stickyTicking) return;
      stickyTicking = true;
      requestAnimationFrame(function () {
        handleSticky($window.scrollTop());
        stickyTicking = false;
      });
    });
  }

  /*--------------------------------------------------------------
  4. Modal Video
  --------------------------------------------------------------*/
  function modalVideo() {
    var $popup = $(".ak-video-popup");
    if (!$popup.length) return;

    var $iframe = $popup.find(".ak-video-popup-container iframe");
    var $closeBtn = $popup.find(".ak-video-popup-close");
    var lastTrigger = null;

    if (!$popup.attr("role")) {
      $popup.attr({ role: "dialog", "aria-modal": "true" });
    }

    function getEmbedUrl(url) {
      var yt = url.match(
        /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/,
      );
      if (yt && yt[1]) {
        return "https://www.youtube.com/embed/" + yt[1] + "?autoplay=1";
      }
      var vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
      return vm && vm[1]
        ? "https://player.vimeo.com/video/" + vm[1] + "?autoplay=1"
        : "";
    }

    function closeModal() {
      if (!$popup.hasClass("active")) return;
      $popup.removeClass("active").attr("aria-hidden", "true");
      $iframe.attr("src", "about:blank");
      if (lastTrigger) {
        $(lastTrigger).trigger("focus");
        lastTrigger = null;
      }
    }

    $document.on("click", ".ak-video-open", function (e) {
      e.preventDefault();
      var url = $(this).attr("href") || $(this).data("video");
      var embedUrl = url && url !== "#" ? getEmbedUrl(url) : "";
      if (!embedUrl) return;
      lastTrigger = this;
      $iframe.attr("src", embedUrl);
      $popup.addClass("active").attr("aria-hidden", "false");
      $closeBtn.trigger("focus");
    });

    $document.on(
      "click keydown",
      ".ak-video-popup-close, .ak-video-popup-layer",
      function (e) {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        closeModal();
      },
    );

    $document.on("keydown.modalVideo", function (e) {
      if (!$popup.hasClass("active")) return;
      if (e.key === "Escape") {
        closeModal();
      } else if (e.key === "Tab") {
        trapDialogTab($popup, e);
      }
    });
  }

  /*--------------------------------------------------------------
  5. Scroll Up
  --------------------------------------------------------------*/
  var $scrollUpBtn = null;
  var lastScrollProgress = "";
  var isScrollUpShown = false;

  function scrollToTop(e) {
    e.preventDefault();
    $("html, body")
      .stop(true)
      .animate({ scrollTop: 0 }, reduceMotion ? 0 : 600);
  }

  function showScrollUp() {
    if (!$scrollUpBtn || !$scrollUpBtn.length) {
      $scrollUpBtn = $(".ak-scrollup").first();
    }
    if (!$scrollUpBtn.length) return;

    var scrollTop = $window.scrollTop();
    var progress =
      cachedMaxScroll > 0
        ? Math.min(Math.max(scrollTop / cachedMaxScroll, 0), 1)
        : 0;
    var progressStr = progress.toFixed(4);
    var shouldShow = scrollTop >= 350;

    if (progressStr !== lastScrollProgress) {
      lastScrollProgress = progressStr;
      $scrollUpBtn.css("--scroll-progress", progressStr);
    }

    if (shouldShow !== isScrollUpShown) {
      isScrollUpShown = shouldShow;
      $scrollUpBtn.toggleClass("ak-scrollup-show", shouldShow);
    }
  }

  function scrollUp() {
    $scrollUpBtn = $(".ak-scrollup").first();
    if (!$scrollUpBtn.length) return;

    $document.on("click keydown", ".ak-scrollup", function (e) {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      scrollToTop(e);
    });
  }

  /*--------------------------------------------------------------
  6. Title Animation
  --------------------------------------------------------------*/
  function titleAnimation() {
    var $titles = $(
      ".begin-a-brief__title, .section-heading--animated, .section-heading__subtitle--animated, .about-us__description, .about-architecture__description, .about-architecture--title, .our-approach__grid, .about-construction__title, .about-construction__desc, .about-construction__circles-row--animated",
    );
    if (!$titles.length) return;

    if (reduceMotion || typeof IntersectionObserver === "undefined") {
      $titles.addClass("is-visible");
      return;
    }

    var splitTargets = [
      { selector: ".about-us__description", lineClass: "about-us__line" },
      {
        selector: ".about-architecture__description",
        lineClass: "about-architecture__line",
      },
      {
        selector: ".about-construction__desc",
        lineClass: "about-construction__line",
      },
    ];

    function splitElement($el, lineClass) {
      if (
        typeof SplitText === "undefined" ||
        $el.hasClass("is-visible") ||
        $el.find("." + lineClass).length
      ) {
        return;
      }
      $el.data(
        "akSplit",
        new SplitText($el[0], { type: "lines", linesClass: lineClass }),
      );
    }

    var splitResizeTimer = null;
    var lastSplitWidth = $window.innerWidth();

    function initAllSplits() {
      $.each(splitTargets, function (_, cfg) {
        $(cfg.selector).each(function () {
          splitElement($(this), cfg.lineClass);
        });
      });
    }

    function resplitPending() {
      var remaining = 0;
      $.each(splitTargets, function (_, cfg) {
        $(cfg.selector).each(function () {
          var $el = $(this);
          if ($el.hasClass("is-visible")) return;
          remaining++;
          var oldSplit = $el.data("akSplit");
          if (oldSplit && typeof oldSplit.revert === "function") {
            oldSplit.revert();
            $el.removeData("akSplit");
          }
          splitElement($el, cfg.lineClass);
        });
      });
      if (remaining === 0) {
        $window.off("resize.titleSplit");
      }
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(initAllSplits);
    } else {
      initAllSplits();
    }

    $window.on("resize.titleSplit", function () {
      var currentWidth = $window.innerWidth();
      if (currentWidth === lastSplitWidth) return;
      lastSplitWidth = currentWidth;
      clearTimeout(splitResizeTimer);
      splitResizeTimer = setTimeout(resplitPending, 200);
    });

    var observer = new IntersectionObserver(
      function (entries) {
        $.each(entries, function (_, entry) {
          if (!entry.isIntersecting) return;

          var $target = $(entry.target);
          var matchedLineClass = "";

          $.each(splitTargets, function (_, cfg) {
            if ($target.is(cfg.selector)) {
              matchedLineClass = cfg.lineClass;
              return false;
            }
          });

          if (matchedLineClass) {
            splitElement($target, matchedLineClass);
          }

          $target.addClass("is-visible");
          observer.unobserve(entry.target);

          if (matchedLineClass) {
            setTimeout(function () {
              var split = $target.data("akSplit");
              if (split && typeof split.revert === "function") {
                split.revert();
                $target.removeData("akSplit");
              }
            }, 2100);
          }
        });
      },
      { threshold: 0.08 },
    );

    $titles.each(function () {
      observer.observe(this);
    });
  }

  /*--------------------------------------------------------------
  7. Funfact Counter
  --------------------------------------------------------------*/
  function funfactCounter() {
    var $counters = $(".elementor-counter-number");
    if (!$counters.length) return;

    function formatValue(val, pad, suffix) {
      return (pad && val < 10 ? "0" : "") + val + suffix;
    }

    if (reduceMotion || typeof IntersectionObserver === "undefined") {
      $counters.each(function () {
        var $el = $(this);
        var to = parseFloat($el.data("to-value")) || 0;
        var pad = $el.attr("data-prefix") === "0";
        var suffix = $el.data("suffix") || "";
        $el.text(formatValue(Math.round(to), pad, suffix));
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        $.each(entries, function (_, entry) {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);

          var $el = $(entry.target);
          var from = parseFloat($el.data("from-value")) || 0;
          var to = parseFloat($el.data("to-value")) || 0;
          var pad = $el.attr("data-prefix") === "0";
          var suffix = $el.data("suffix") || "";
          var duration = parseInt($el.data("duration"), 10) || 2000;
          var startTime = null;
          var lastText = "";

          function stepCounter(now) {
            if (startTime === null) startTime = now;
            var progress = Math.min(1, (now - startTime) / duration);
            var eased = 1 - Math.pow(1 - progress, 3);
            var n = Math.round(from + (to - from) * eased);
            var text = formatValue(n, pad, suffix);

            if (text !== lastText) {
              lastText = text;
              $el.text(text);
            }
            if (progress < 1) {
              requestAnimationFrame(stepCounter);
            }
          }

          requestAnimationFrame(stepCounter);
        });
      },
      { threshold: 0.25 },
    );

    $counters.each(function () {
      observer.observe(this);
    });
  }

  /*--------------------------------------------------------------
  8. Accordions (Service, FAQ & Construction FAQ)
  --------------------------------------------------------------*/
  function initAccordions() {
    var configs = [
      {
        header: ".service__item-header",
        item: ".service__item",
        activeClass: "service__item--active",
        icon: "",
      },
      {
        header: ".faq-item__header",
        item: ".faq-item",
        activeClass: "faq-item--active",
        icon: ".faq-item__icon i",
      },
    ];

    $.each(configs, function (_, cfg) {
      var $headers = $(cfg.header);
      if (!$headers.length) return;

      $headers.each(function () {
        var $header = $(this);
        var isActive = $header.closest(cfg.item).hasClass(cfg.activeClass);
        $header.attr({
          role: "button",
          tabindex: "0",
          "aria-expanded": isActive ? "true" : "false",
        });
      });

      $document.on("click keydown", cfg.header, function (e) {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown") e.preventDefault();

        var $header = $(this);
        var $item = $header.closest(cfg.item);
        var willOpen = !$item.hasClass(cfg.activeClass);
        var $siblings = $item.siblings(cfg.item);

        $siblings.removeClass(cfg.activeClass);
        $siblings.find(cfg.header).attr("aria-expanded", "false");
        if (cfg.icon) {
          $siblings.find(cfg.icon).removeClass("fa-minus").addClass("fa-plus");
        }

        $item.toggleClass(cfg.activeClass, willOpen);
        $header.attr("aria-expanded", willOpen ? "true" : "false");
        if (cfg.icon) {
          $item
            .find(cfg.icon)
            .toggleClass("fa-minus", willOpen)
            .toggleClass("fa-plus", !willOpen);
        }
      });
    });

    if ($.exists(".faq-construction__trigger-icon")) {
      $document.on(
        "click keydown",
        ".faq-construction__trigger-icon",
        function (e) {
          if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") {
            return;
          }
          if (e.type === "keydown") e.preventDefault();

          $(this)
            .closest(".faq-construction__item")
            .find(".faq-construction__trigger")
            .trigger("click");
        },
      );
    }
  }

  /*--------------------------------------------------------------
  9. Service Construction Tab Switcher & Pinned Scroll
  --------------------------------------------------------------*/
  function serviceConstructionTabs() {
    var $section = $(".service-construction");
    if (!$section.length) return;

    var $pinWrap = $section.closest(".service-construction-pin");
    var $triggerEl = $pinWrap.length ? $pinWrap : $section;
    var $imgItems = $section.find(".service-construction__img-item");
    var $listItems = $section.find(".service-construction__list-item");
    var $panels = $section.find(".service-construction__panel");
    var $number = $section.find(".service-construction__number");
    var maxIndex = Math.max(0, $listItems.length - 1);

    var currentIndex = 0;
    var isClickScrolling = false;
    var st = null;
    var stepThresholds = [0, 0.22, 0.52, 0.82];
    var stepScrollTargets = [0, 0.37, 0.67, 0.95];

    var cachedStickyMetrics = null;
    function getStickyMetrics() {
      if (cachedStickyMetrics) return cachedStickyMetrics;
      var sectionH = $section.outerHeight() || 795;
      var stickyTop = parseFloat($section.css("top"));
      if (isNaN(stickyTop)) {
        stickyTop = Math.max(
          0,
          Math.round(($window.innerHeight() - sectionH) / 2),
        );
      }
      cachedStickyMetrics = { sectionH: sectionH, stickyTop: stickyTop };
      return cachedStickyMetrics;
    }

    function getStepFromProgress(p) {
      for (var i = Math.min(maxIndex, stepThresholds.length - 1); i > 0; i--) {
        if (p >= stepThresholds[i]) return i;
      }
      return 0;
    }

    function syncSlots(index) {
      $imgItems.each(function (i) {
        $(this)
          .removeClass(
            "service-construction__img-item--above service-construction__img-item--top service-construction__img-item--bottom",
          )
          .addClass(
            i === index
              ? "service-construction__img-item--top"
              : i === index + 1
                ? "service-construction__img-item--bottom"
                : i < index
                  ? "service-construction__img-item--above"
                  : "",
          );
      });
    }

    function goToTab(targetIndex) {
      targetIndex = Math.max(0, Math.min(maxIndex, targetIndex));
      if (targetIndex === currentIndex) return;

      var $targetItem = $listItems.filter('[data-index="' + targetIndex + '"]');
      if (!$targetItem.length) return;

      var isForward = targetIndex > currentIndex;
      var numberText =
        $targetItem.attr("data-number") || "0" + (targetIndex + 1) + ".";

      $section.toggleClass("service-construction--rev", !isForward);

      $listItems
        .removeClass("service-construction__list-item--active")
        .attr({ tabindex: "-1", "aria-selected": "false" });
      $section
        .find(".service-construction__list-dash")
        .removeClass("service-construction__list-dash--active");
      $targetItem
        .addClass("service-construction__list-item--active")
        .attr({ tabindex: "0", "aria-selected": "true" });
      $targetItem
        .find(".service-construction__list-dash")
        .addClass("service-construction__list-dash--active");

      $number.removeClass("is-switching").text(numberText);
      if (!reduceMotion && $number.length) {
        $number.outerWidth();
        $number.addClass("is-switching");
      }

      $panels
        .removeClass("service-construction__panel--active")
        .attr("aria-hidden", "true")
        .filter('[data-index="' + targetIndex + '"]')
        .addClass("service-construction__panel--active")
        .attr("aria-hidden", "false");

      syncSlots(targetIndex);
      currentIndex = targetIndex;
    }

    syncSlots(currentIndex);

    $window.on("resize.stickyMetrics", function () {
      cachedStickyMetrics = null;
    });

    if (
      typeof ScrollTrigger !== "undefined" &&
      typeof gsap !== "undefined" &&
      typeof gsap.matchMedia === "function" &&
      !reduceMotion
    ) {
      gsap.matchMedia().add("(min-width: 992px)", function () {
        st = ScrollTrigger.create({
          trigger: $triggerEl[0],
          start: function () {
            return "top " + getStickyMetrics().stickyTop + "px";
          },
          end: function () {
            var m = getStickyMetrics();
            return "bottom " + (m.stickyTop + m.sectionH) + "px";
          },
          pin: false,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            if (!isClickScrolling) {
              goToTab(getStepFromProgress(self.progress));
            }
          },
          onLeave: function () {
            if (!isClickScrolling) goToTab(maxIndex);
          },
          onLeaveBack: function () {
            if (!isClickScrolling) goToTab(0);
          },
          onRefresh: function (self) {
            if (self.isActive && !isClickScrolling) {
              goToTab(getStepFromProgress(self.progress));
            }
          },
        });

        return function () {
          if (st) {
            st.kill();
            st = null;
          }
        };
      });
    }

    $document.on(
      "click keydown",
      ".service-construction__list-item",
      function (e) {
        var targetIndex = parseInt($(this).attr("data-index"), 10) || 0;
        if (e.type === "keydown") {
          if (e.key === "ArrowDown" || e.key === "ArrowRight") {
            e.preventDefault();
            targetIndex = (currentIndex + 1) % (maxIndex + 1);
            $listItems.eq(targetIndex).trigger("focus");
          } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
            e.preventDefault();
            targetIndex = (currentIndex + maxIndex) % (maxIndex + 1);
            $listItems.eq(targetIndex).trigger("focus");
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
          } else {
            return;
          }
        }

        if (targetIndex === currentIndex) return;

        if (st && typeof st.start === "number") {
          isClickScrolling = true;
          goToTab(targetIndex);

          var targetProgress = stepScrollTargets[targetIndex] || 0;
          var activeRange = Math.max(1, st.end - st.start);
          var targetScroll = Math.round(
            st.start + targetProgress * activeRange,
          );

          $("html, body")
            .stop(true)
            .animate({ scrollTop: targetScroll }, 500, function () {
              setTimeout(function () {
                isClickScrolling = false;
              }, 40);
            });
        } else {
          goToTab(targetIndex);
        }
      },
    );
  }

  /*--------------------------------------------------------------
  10. Choose Us Construction Features & Image Slider
  --------------------------------------------------------------*/
  function chooseUsConstructionTabs() {
    var $section = $(".choose-us-construction");
    if (!$section.length) return;

    var $imgs = $section.find(".choose-us-construction__img");
    var $featureItems = $section.find(".choose-us-construction__feature-item");
    var currentIndex = 0;

    $featureItems.each(function (i) {
      var $item = $(this);
      var isActive = $item.hasClass(
        "choose-us-construction__feature-item--active",
      );
      $item.find(".choose-us-construction__feature-body").attr({
        role: "button",
        tabindex: "0",
        "aria-pressed": isActive ? "true" : "false",
      });
      if (isActive) {
        currentIndex = i;
      }
    });

    if (typeof gsap !== "undefined" && $imgs.length) {
      $imgs.each(function (i) {
        gsap.set(this, {
          xPercent: 0,
          opacity: i === currentIndex ? 1 : 0,
          display: i === currentIndex ? "block" : "none",
          zIndex: i === currentIndex ? 2 : 1,
        });
      });
    }

    $document.on(
      "click keydown",
      ".choose-us-construction__feature-body",
      function (e) {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown") e.preventDefault();

        var $item = $(this).closest(".choose-us-construction__feature-item");
        if ($item.hasClass("choose-us-construction__feature-item--active")) {
          return;
        }

        var targetIndex = parseInt($item.attr("data-index"), 10) || 0;
        if (targetIndex === currentIndex || !$imgs.length) return;

        var $nextImg = $imgs.eq(targetIndex);
        if (!$nextImg.length) return;

        var isForward = targetIndex > currentIndex;
        var $currImg = $imgs.eq(currentIndex);

        $featureItems
          .removeClass("choose-us-construction__feature-item--active")
          .find(".choose-us-construction__feature-body")
          .attr("aria-pressed", "false");
        $item
          .addClass("choose-us-construction__feature-item--active")
          .find(".choose-us-construction__feature-body")
          .attr("aria-pressed", "true");

        if (typeof gsap !== "undefined" && !reduceMotion) {
          var dur = 0.75;
          var ease = "power2.inOut";
          var exitX = isForward ? -100 : 100;
          var enterX = isForward ? 100 : -100;

          gsap.killTweensOf($imgs);
          $imgs
            .not($currImg)
            .not($nextImg)
            .each(function () {
              gsap.set(this, { display: "none", opacity: 0, zIndex: 1 });
            });

          gsap.to($currImg, {
            xPercent: exitX,
            opacity: 0,
            zIndex: 1,
            duration: dur,
            ease: ease,
            onComplete: function () {
              $currImg.css("display", "none");
            },
          });

          gsap.set($nextImg, {
            display: "block",
            xPercent: enterX,
            opacity: 0,
            zIndex: 2,
          });
          gsap.to($nextImg, {
            xPercent: 0,
            opacity: 1,
            duration: dur,
            ease: ease,
          });
        } else {
          if (typeof gsap !== "undefined") {
            gsap.killTweensOf($imgs);
          }
          $imgs.hide().css({ opacity: 0, zIndex: 1 });
          $nextImg.show().css({ opacity: 1, zIndex: 2, transform: "" });
        }

        currentIndex = targetIndex;
      },
    );
  }

  /*--------------------------------------------------------------
  11. Scroll Parallax Animations
  --------------------------------------------------------------*/
  function scrollParallax() {
    if (
      typeof gsap === "undefined" ||
      typeof ScrollTrigger === "undefined" ||
      reduceMotion
    ) {
      return;
    }

    function scrubTo($el, opts) {
      var triggerSel = $el.attr("data-parallax-trigger");
      var $trigger =
        opts.$trigger ||
        (triggerSel
          ? triggerSel === "self"
            ? $el
            : $el.closest(triggerSel)
          : $el.parent());
      var st = {
        trigger: ($trigger.length ? $trigger : $el)[0],
        start: opts.start || "top bottom",
        end: opts.end || "bottom top",
        scrub: 0.1,
        invalidateOnRefresh: !!opts.invalidate,
      };
      var toVars = $.extend({}, opts.to, { ease: "none", scrollTrigger: st });
      var tween = opts.from
        ? gsap.fromTo($el[0], opts.from, toVars)
        : gsap.to($el[0], toVars);

      return function () {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
        if (opts.clearProps) {
          gsap.set($el[0], { clearProps: opts.clearProps });
        }
      };
    }

    $("[data-parallax-y]").each(function () {
      var $el = $(this);
      var yPct = parseFloat($el.attr("data-parallax-y"));
      if (!isNaN(yPct)) {
        scrubTo($el, {
          from: { yPercent: -yPct },
          to: { yPercent: yPct },
          start: $el.attr("data-parallax-start"),
          end: $el.attr("data-parallax-end"),
        });
      }
    });

    $("[data-parallax-to]:not([data-parallax-min])").each(function () {
      var $el = $(this);
      var yPct = parseFloat($el.attr("data-parallax-to"));
      if (!isNaN(yPct)) {
        scrubTo($el, {
          to: { yPercent: yPct },
          start: $el.attr("data-parallax-start") || "top top",
          end: $el.attr("data-parallax-end") || "bottom top",
        });
      }
    });

    var $conItems = $(".portfolio-construction__item");
    if ($conItems.length) {
      var getBounds = function () {
        var heights = $conItems
          .map(function () {
            return $(this).outerHeight();
          })
          .get();
        return {
          min: Math.min.apply(null, heights),
          max: Math.max.apply(null, heights),
        };
      };
      var bounds = getBounds();
      var shiftCache = new Map();

      function calculateShifts() {
        shiftCache.clear();
        $conItems.each(function () {
          var $item = $(this);
          var h = $item.outerHeight();
          var ratio = (h - bounds.min) / Math.max(1, bounds.max - bounds.min);
          var shift = Math.round(Math.min(h * 0.23, 42 + 48 * ratio));
          shiftCache.set($item[0], shift);
        });
      }
      calculateShifts();

      ScrollTrigger.addEventListener("refreshInit", function () {
        bounds = getBounds();
        calculateShifts();
      });

      $conItems.each(function () {
        var $item = $(this);
        var $img = $item.find(".portfolio-construction__img");
        if (!$img.length) return;
        var itemEl = $item[0];
        scrubTo($img, {
          $trigger: $item,
          from: {
            y: function () {
              return -(shiftCache.get(itemEl) || 0);
            },
          },
          to: {
            y: function () {
              return shiftCache.get(itemEl) || 0;
            },
          },
          invalidate: true,
        });
      });
    }

    if (typeof gsap.matchMedia !== "function") return;

    gsap.matchMedia().add(
      {
        isMd: "(min-width: 768px)",
        isBlogDesktop: "(min-width: 769px)",
        isLg: "(min-width: 992px)",
        isXl: "(min-width: 993px)",
      },
      function (ctx) {
        var c = ctx.conditions;
        var cleanups = [];

        $("[data-parallax-clip]").each(function () {
          var $el = $(this);
          var pair = (
            $el.attr(c.isMd ? "data-parallax-clip" : "data-parallax-clip-sm") ||
            ""
          ).split(",");
          if (pair.length !== 2) return;
          var pad = $.trim(pair[0]);
          var rad = $.trim(pair[1]);
          cleanups.push(
            scrubTo($el, {
              from: {
                clipPath:
                  "inset(0% " + pad + " 0% " + pad + " round " + rad + ")",
              },
              to: { clipPath: "inset(0% 0% 0% 0% round 4px)" },
              start: "top 96%",
              end: "top 50%",
              clearProps: "clipPath",
            }),
          );
        });

        $("[data-parallax-py]").each(function () {
          var $el = $(this);
          var yVal = parseFloat(
            $el.attr(
              c.isBlogDesktop ? "data-parallax-py" : "data-parallax-py-sm",
            ),
          );
          if (!isNaN(yVal)) {
            cleanups.push(
              scrubTo($el, {
                from: { y: yVal },
                to: { y: 0 },
                end: $el.attr("data-parallax-end") || "center 40%",
                clearProps: "transform",
              }),
            );
          }
        });

        if (c.isLg) {
          $("[data-parallax-to][data-parallax-min='992']").each(function () {
            var $el = $(this);
            var yPct = parseFloat($el.attr("data-parallax-to"));
            if (!isNaN(yPct)) {
              cleanups.push(
                scrubTo($el, {
                  to: { yPercent: yPct },
                  start: "top top",
                  end: "bottom top",
                  clearProps: "transform",
                }),
              );
            }
          });
        }

        if (c.isMd) {
          var $hero = $(".hero-architecture");
          var $wrapper = $hero.find(".hero-architecture__wrapper");
          var $overlay = $hero.find(".hero-architecture__overlay");
          var $about = $(".about-architecture");
          if ($hero.length && $wrapper.length && $about.length) {
            var tl = gsap.timeline({
              scrollTrigger: {
                trigger: $hero[0],
                start: "top top",
                endTrigger: $about[0],
                end: "top top",
                pin: true,
                pinSpacing: false,
                scrub: 0.1,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });
            tl.to($wrapper[0], { scale: 0.85, ease: "none" }, 0);
            if ($overlay.length) {
              tl.to($overlay[0], { opacity: 0.5, ease: "none" }, 0);
            }
            cleanups.push(function () {
              if (tl.scrollTrigger) tl.scrollTrigger.kill();
              tl.kill();
              gsap.set($wrapper[0], { clearProps: "transform,scale" });
              if ($overlay.length) {
                gsap.set($overlay[0], { clearProps: "opacity" });
              }
            });
          }
        }

        if (c.isXl) {
          var $grid = $(".choose-us .choose-us__grid");
          var $cards = $grid.find(".choose-us__card");
          if ($grid.length && $cards.length) {
            var cardsTl = gsap.timeline({
              scrollTrigger: {
                trigger: $grid[0],
                start: "top 55%",
                end: "bottom 5%",
                scrub: 0.1,
              },
            });
            cardsTl
              .fromTo(
                $cards.slice(0, 2).toArray(),
                { y: 0 },
                { y: 160, ease: "none", force3D: true },
                0,
              )
              .fromTo(
                $cards.slice(2).toArray(),
                { y: 0 },
                { y: -160, ease: "none", force3D: true },
                0,
              );
            cleanups.push(function () {
              if (cardsTl.scrollTrigger) cardsTl.scrollTrigger.kill();
              cardsTl.kill();
              gsap.set($cards.toArray(), { clearProps: "transform" });
            });
          }

          var $videoOverlay = $(".video-section .video-section__overlay");
          if ($videoOverlay.length) {
            var $videoMedia = $(".video-section .video-section__media");
            cleanups.push(
              scrubTo($videoOverlay, {
                $trigger: $videoMedia.length
                  ? $videoMedia
                  : $(".video-section"),
                from: { y: 0 },
                to: {
                  y: function () {
                    return -Math.max(0, $videoOverlay.outerHeight() - 320);
                  },
                },
                start: "top 75%",
                end: "bottom 15%",
                invalidate: true,
                clearProps: "transform",
              }),
            );
          }
        }

        return function () {
          $.each(cleanups, function (_, fn) {
            fn();
          });
        };
      },
    );
  }

  /*--------------------------------------------------------------
  12. Testimonial Slider
  --------------------------------------------------------------*/
  function testimonialSlider() {
    var $slider = $(".testimonial__slider");
    if (!$slider.length) return;

    var $slides = $slider.find(".testimonial__slide");
    var $dots = $slider.closest(".testimonial").find(".testimonial__dot");
    var total = $slides.length;
    if (!total) return;

    var current = Math.max(
      0,
      $slides.filter(".testimonial__slide--active").index(),
    );
    var autoTimer = null;
    var isVisible = true;

    function goTo(index) {
      if (index === current) return;

      var isForward =
        (index > current && !(current === 0 && index === total - 1)) ||
        (current === total - 1 && index === 0);
      var $out = $slides.eq(current);
      var $in = $slides.eq(index);

      $in.toggleClass("testimonial__slide--prev", !isForward);
      $in.outerWidth();

      $out
        .toggleClass("testimonial__slide--prev", isForward)
        .removeClass("testimonial__slide--active")
        .attr("aria-hidden", "true");

      $in.addClass("testimonial__slide--active").attr("aria-hidden", "false");

      $dots
        .removeClass("testimonial__dot--active")
        .attr("aria-pressed", "false")
        .eq(index)
        .addClass("testimonial__dot--active")
        .attr("aria-pressed", "true");

      current = index;
    }

    function stopAuto() {
      if (!autoTimer) return;
      clearInterval(autoTimer);
      autoTimer = null;
    }

    function startAuto() {
      stopAuto();
      if (reduceMotion || total <= 1 || !isVisible) return;
      autoTimer = setInterval(function () {
        goTo((current + 1) % total);
      }, 5000);
    }

    if (typeof IntersectionObserver !== "undefined") {
      new IntersectionObserver(
        function (entries) {
          isVisible = entries[0].isIntersecting;
          if (isVisible) startAuto();
          else stopAuto();
        },
        { threshold: 0.05 },
      ).observe($slider[0]);
    } else {
      startAuto();
    }

    $document.on(
      "mouseenter focusin",
      ".testimonial__slider, .testimonial__dots-btn",
      stopAuto,
    );
    $document.on(
      "mouseleave focusout",
      ".testimonial__slider, .testimonial__dots-btn",
      startAuto,
    );

    $document.on("click keydown", ".testimonial__dot", function (e) {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      if (e.type === "keydown") e.preventDefault();

      var idx = parseInt($(this).attr("data-index"), 10);
      stopAuto();
      goTo(isNaN(idx) ? $(this).index() : idx);
      startAuto();
    });
  }

  /*--------------------------------------------------------------
  13. How We Work Pinned Horizontal Scroll
  --------------------------------------------------------------*/
  function howWeWorkHorizontalScroll() {
    var $section = $(".how-we-work");
    var $wrap = $(".how-we-work__track-wrap");
    var $track = $(".how-we-work__track");
    if (
      !$section.length ||
      !$track.length ||
      typeof gsap === "undefined" ||
      typeof ScrollTrigger === "undefined" ||
      reduceMotion ||
      typeof gsap.matchMedia !== "function"
    ) {
      return;
    }

    var track = $track[0];

    gsap.matchMedia().add("(min-width: 992px)", function () {
      function getScrollDistance() {
        var padLeft = parseFloat($wrap.css("padding-left")) || 15;
        return Math.max(
          0,
          track.scrollWidth + padLeft * 2 - $window.innerWidth(),
        );
      }

      var tween = gsap.to(track, {
        x: function () {
          return -getScrollDistance();
        },
        ease: "none",
      });

      var st = ScrollTrigger.create({
        trigger: $section[0],
        start: "top top",
        end: function () {
          return "+=" + getScrollDistance() * 0.7;
        },
        pin: true,
        pinSpacing: true,
        scrub: 0.1,
        animation: tween,
        invalidateOnRefresh: true,
      });

      return function () {
        if (st) st.kill();
        if (tween) tween.kill();
        gsap.set(track, { clearProps: "transform" });
      };
    });
  }

  function howWeWorkDragScroll() {
    var $track = $(".how-we-work__track");
    if (!$track.length) return;

    var $wrap = $(".how-we-work__track-wrap");
    if (!$wrap.length) return;

    if (typeof gsap === "undefined" || typeof gsap.matchMedia !== "function") {
      return;
    }

    gsap.matchMedia().add("(max-width: 991px)", function () {
      var track = $track[0];
      var wrap = $wrap[0];
      var isDragging = false;
      var hasDragged = false;
      var suppressClick = false;
      var pointerDownX = 0;
      var startX = 0;
      var currentX = 0;
      var velocityTracker = [];
      var momentumRAF = null;

      function getMinX() {
        return Math.min(0, wrap.clientWidth - track.scrollWidth - 15);
      }

      function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
      }

      function updateTransform(x) {
        currentX = clamp(x, getMinX(), 0);
        $track.css("transform", "translateX(" + currentX + "px)");
      }

      function recordVelocity(x, time) {
        velocityTracker.push({ x: x, time: time });
        if (velocityTracker.length > 5) {
          velocityTracker.shift();
        }
      }

      function calculateVelocity() {
        if (velocityTracker.length < 2) return 0;
        var first = velocityTracker[0];
        var last = velocityTracker[velocityTracker.length - 1];
        var deltaX = last.x - first.x;
        var deltaTime = last.time - first.time;
        return deltaTime > 0 ? clamp((deltaX / deltaTime) * 16, -60, 60) : 0;
      }

      function startMomentum(velocity) {
        if (momentumRAF !== null) {
          cancelAnimationFrame(momentumRAF);
        }

        var vel = velocity;

        function momentumStep() {
          vel *= 0.93;
          if (Math.abs(vel) < 0.5) {
            momentumRAF = null;
            return;
          }
          updateTransform(currentX + vel);
          momentumRAF = requestAnimationFrame(momentumStep);
        }

        momentumStep();
      }

      function stopMomentum() {
        if (momentumRAF !== null) {
          cancelAnimationFrame(momentumRAF);
          momentumRAF = null;
        }
      }

      function handleStart(clientX) {
        if (getMinX() >= 0) return;
        stopMomentum();
        isDragging = true;
        hasDragged = false;
        pointerDownX = clientX;
        startX = clientX - currentX;
        velocityTracker = [];
        recordVelocity(clientX, performance.now());
      }

      function handleMove(clientX) {
        if (!isDragging) return;
        if (!hasDragged && Math.abs(clientX - pointerDownX) > 5) {
          hasDragged = true;
        }
        updateTransform(clientX - startX);
        recordVelocity(clientX, performance.now());
        if (hasDragged && !$wrap.hasClass("is-dragging")) {
          $wrap.addClass("is-dragging");
        }
      }

      function handleEnd() {
        if (!isDragging) return;
        isDragging = false;
        $wrap.removeClass("is-dragging");
        if (hasDragged) {
          suppressClick = true;
          setTimeout(function () {
            suppressClick = false;
          }, 50);
          startMomentum(calculateVelocity());
        }
      }

      $document.on(
        "mousedown.howWeWorkDrag",
        ".how-we-work__track-wrap",
        function (e) {
          e.preventDefault();
          handleStart(e.clientX);
        },
      );

      $document.on("mousemove.howWeWorkDrag", function (e) {
        if (!isDragging) return;
        handleMove(e.clientX);
      });

      $document.on(
        "mouseup.howWeWorkDrag mouseleave.howWeWorkDrag",
        function () {
          handleEnd();
        },
      );

      $document.on(
        "touchstart.howWeWorkDrag",
        ".how-we-work__track-wrap",
        function (e) {
          var touch = e.originalEvent.touches[0];
          if (!touch) return;
          handleStart(touch.clientX);
        },
      );

      $document.on(
        "touchend.howWeWorkDrag touchcancel.howWeWorkDrag",
        function () {
          handleEnd();
        },
      );

      $document.on(
        "click.howWeWorkDrag",
        ".how-we-work__track-wrap a",
        function (e) {
          if (suppressClick) {
            e.preventDefault();
          }
        },
      );

      $document.on("keydown.howWeWorkDrag", function (e) {
        if (e.key === "Escape") {
          stopMomentum();
          handleEnd();
        }
      });

      $window.on("resize.howWeWorkDrag", function () {
        if (getMinX() >= 0) {
          stopMomentum();
          currentX = 0;
          $track.css("transform", "");
        } else {
          updateTransform(currentX);
        }
      });

      var touchMoveHandler = function (e) {
        if (!isDragging) return;
        e.preventDefault();
        var touch = e.touches[0];
        if (!touch) return;
        handleMove(touch.clientX);
      };

      document.addEventListener("touchmove", touchMoveHandler, {
        passive: false,
      });

      return function () {
        $document.off(".howWeWorkDrag");
        $window.off(".howWeWorkDrag");
        document.removeEventListener("touchmove", touchMoveHandler);
        stopMomentum();
        $wrap.removeClass("is-dragging");
        $track.css("transform", "");
      };
    });
  }

  /*--------------------------------------------------------------
  14. Vision To Structure Cursor-Follow & Mobile Tap
  --------------------------------------------------------------*/
  function visionToStructureHover() {
    var $composition = $(".vision-to-structure__composition");
    var $textStack = $composition.find(".vision-to-structure__text-stack");
    var $imageWrap = $composition.find(".vision-to-structure__image-wrap");
    var $textLines = $textStack.find(".vision-to-structure__text-line");

    if (
      typeof gsap === "undefined" ||
      !$composition.length ||
      !$textStack.length ||
      !$imageWrap.length ||
      !$textLines.length
    ) {
      return;
    }

    var mobileQuery = window.matchMedia("(max-width: 768px)");

    function getInitialCoords() {
      var w = $window.innerWidth();
      var compW = $composition.innerWidth();
      var compH = $composition.innerHeight();
      var wrapWidth = $imageWrap.outerWidth() || 420;
      var offsetFactor = w <= 992 ? 0.9 : w <= 1200 ? 0.75 : 0.55;
      return {
        x: Math.max(wrapWidth * 0.5, compW - wrapWidth * offsetFactor),
        y: Math.max(50, compH * 0.18),
      };
    }

    function getLineCoords($line) {
      var compOffset = $composition.offset();
      var lineOffset = $line.offset();
      var compW = $composition.innerWidth();
      var wrapWidth = $imageWrap.outerWidth() || 220;
      var wrapHeight = $imageWrap.outerHeight() || 195;
      var minX = wrapWidth * 0.5;
      var maxX = Math.max(minX, compW - wrapWidth * 0.5);
      var targetX = Math.min(maxX, Math.max(minX, compW * 0.65));
      var targetY = Math.max(
        wrapHeight * 0.5,
        lineOffset.top - compOffset.top + $line.outerHeight() * 0.75,
      );
      return { x: targetX, y: targetY };
    }

    function moveImage(coords, duration, ease) {
      if (!duration || reduceMotion) {
        gsap.set($imageWrap[0], { x: coords.x, y: coords.y });
        return;
      }
      gsap.to($imageWrap[0], {
        x: coords.x,
        y: coords.y,
        duration: duration,
        ease: ease,
        overwrite: "auto",
      });
    }

    function activateLineOnMobile($line, animate) {
      $textLines.removeClass("is-active");
      $line.addClass("is-active");
      moveImage(getLineCoords($line), animate ? 0.55 : 0, "power3.out");
    }

    function syncLayoutMode() {
      if (mobileQuery.matches) {
        var $activeLine = $textLines.filter(".is-active").first();
        activateLineOnMobile(
          $activeLine.length ? $activeLine : $textLines.first(),
          false,
        );
      } else {
        $textLines.removeClass("is-active");
        moveImage(getInitialCoords(), 0);
      }
    }

    syncLayoutMode();

    $document.on(
      "click keydown",
      ".vision-to-structure__text-line",
      function (e) {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown") e.preventDefault();
        if (!mobileQuery.matches) return;
        activateLineOnMobile($(this), true);
      },
    );

    $document.on(
      "mousemove.visionHover",
      ".vision-to-structure__text-stack",
      function (e) {
        if (mobileQuery.matches) return;
        var compOffset = $composition.offset();
        moveImage(
          {
            x: e.pageX - compOffset.left,
            y: e.pageY - compOffset.top,
          },
          0.5,
          "power2.out",
        );
      },
    );

    $document.on(
      "mouseleave.visionHover",
      ".vision-to-structure__text-stack",
      function () {
        if (mobileQuery.matches) return;
        moveImage(getInitialCoords(), 0.7, "power3.out");
      },
    );

    $window.on("resize.visionHover", syncLayoutMode);
  }

  /*--------------------------------------------------------------
  15. Scroll Reveal Elements
  --------------------------------------------------------------*/
  function initScrollReveals() {
    var configs = [
      {
        trigger: ".about-architecture",
        target: ".about-architecture__award-card",
        threshold: 0.35,
      },
      {
        trigger: ".team-details-section__skills-wrap",
        target: ".team-details-section__skills-wrap",
        threshold: 0.2,
      },
    ];

    $.each(configs, function (_, cfg) {
      var $triggers = $(cfg.trigger);
      if (!$triggers.length) return;

      if (reduceMotion || typeof IntersectionObserver === "undefined") {
        $(cfg.target).addClass("is-visible");
        return;
      }

      var observer = new IntersectionObserver(
        function (entries, obs) {
          $.each(entries, function (_, entry) {
            if (!entry.isIntersecting) return;
            var $target =
              cfg.target === cfg.trigger ? $(entry.target) : $(cfg.target);
            $target.addClass("is-visible");
            obs.unobserve(entry.target);
          });
        },
        { threshold: cfg.threshold },
      );

      $triggers.each(function () {
        observer.observe(this);
      });
    });
  }

  function initVideoVisibility() {
    var $videos = $("video[autoplay]");
    var $spinners = $(
      ".choose-us-construction__circle-svg, .begin-a-brief__marquee-track, .play-story-btn__ripple, .play-video-btn__ripple",
    );
    if (
      (!$videos.length && !$spinners.length) ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    if ($videos.length) {
      var videoObserver = new IntersectionObserver(
        function (entries) {
          $.each(entries, function (_, entry) {
            var video = entry.target;
            if (entry.isIntersecting) {
              if (video.paused) {
                var playPromise = video.play();
                if (playPromise && typeof playPromise.catch === "function") {
                  playPromise.catch(function () {});
                }
              }
            } else if (!video.paused) {
              video.pause();
            }
          });
        },
        { threshold: 0.05 },
      );

      $videos.each(function () {
        videoObserver.observe(this);
      });
    }

    if ($spinners.length) {
      var spinnerObserver = new IntersectionObserver(
        function (entries) {
          $.each(entries, function (_, entry) {
            $(entry.target).css(
              "animation-play-state",
              entry.isIntersecting ? "running" : "paused",
            );
          });
        },
        { threshold: 0.01 },
      );

      $spinners.each(function () {
        spinnerObserver.observe(this);
      });
    }
  }

  /*--------------------------------------------------------------
  16. Portfolio Architecture Circle Button Cursor Tracking
  --------------------------------------------------------------*/
  function circleBtnEffects() {
    if (
      typeof gsap === "undefined" ||
      reduceMotion ||
      !$.exists(".portfolio-architecture__image-wrap")
    ) {
      return;
    }

    $document.on(
      "mouseenter.circleBtn mousemove.circleBtn",
      ".portfolio-architecture__image-wrap",
      function (e) {
        var $wrap = $(this);
        var $btnWrap = $wrap.find(".portfolio-architecture__view-btn-wrap");
        if (!$btnWrap.length) return;

        var offset = $wrap.offset();
        if (!offset) return;

        var quick = $btnWrap.data("circleQuickTo");
        if (!quick) {
          quick = {
            xTo: gsap.quickTo($btnWrap[0], "x", {
              duration: 0.28,
              ease: "power3.out",
            }),
            yTo: gsap.quickTo($btnWrap[0], "y", {
              duration: 0.28,
              ease: "power3.out",
            }),
          };
          $btnWrap.data("circleQuickTo", quick);
        }

        var x = e.pageX - offset.left;
        var y = e.pageY - offset.top;
        if (e.type === "mouseenter") {
          quick.xTo(x, x);
          quick.yTo(y, y);
        } else {
          quick.xTo(x);
          quick.yTo(y);
        }
      },
    );
  }

  /*--------------------------------------------------------------
  17. Footer Parallax
  --------------------------------------------------------------*/
  function footerParallax() {
    if (!$body.hasClass("has-footer-parallax")) return;

    var $footer = $("footer.footer-dark");
    var $wrap = $(".page-reveal-wrap");
    if (!$footer.length || !$wrap.length) return;

    var mobileQuery = window.matchMedia("(max-width: 768px)");
    var lastMargin = null;

    function syncFooterHeight() {
      var nextMargin = mobileQuery.matches ? "" : $footer.outerHeight() + "px";
      if (nextMargin === lastMargin) return;
      lastMargin = nextMargin;
      $wrap.css("margin-bottom", nextMargin);
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
      }
    }

    syncFooterHeight();

    if (window.ResizeObserver && $footer[0]) {
      var ro = new ResizeObserver(syncFooterHeight);
      ro.observe($footer[0]);
    }

    $window.on("resize.footerParallax load.footerParallax", syncFooterHeight);
  }

  /*--------------------------------------------------------------
  18. Service Item Stagger Animation
  --------------------------------------------------------------*/
  function serviceItemStagger() {
    var $allItems = $(".service__list .service__item");
    if (!$allItems.length) return;

    $allItems.filter(".service__item--active").addClass("is-visible");

    var $items = $allItems.not(".service__item--active");
    if (
      !$items.length ||
      reduceMotion ||
      typeof IntersectionObserver === "undefined"
    ) {
      $allItems.addClass("is-visible");
      return;
    }

    $items.each(function (i) {
      var delay = i * 0.15;
      $(this)
        .data("staggerDelay", delay)
        .css("transition-delay", delay + "s");
    });

    var observer = new IntersectionObserver(
      function (entries) {
        $.each(entries, function (_, entry) {
          if (!entry.isIntersecting) return;
          var $target = $(entry.target);
          var delay = parseFloat($target.data("staggerDelay")) || 0;
          $target.addClass("is-visible");
          observer.unobserve(entry.target);
          setTimeout(
            function () {
              $target.css("transition-delay", "");
            },
            Math.round(delay * 1000) + 750,
          );
        });
      },
      { threshold: 0.08 },
    );

    $items.each(function () {
      observer.observe(this);
    });
  }

  /*--------------------------------------------------------------
  19. Hero Interior Typewriter Animation
  --------------------------------------------------------------*/
  function typewriterAnimation() {
    var $targets = $("[data-words]");
    if (!$targets.length || reduceMotion) return;

    $targets.each(function () {
      var $el = $(this);
      var wordsRaw = $el.attr("data-words");
      var words = [];
      try {
        words = JSON.parse(wordsRaw);
      } catch (_) {
        words = wordsRaw
          ? wordsRaw.split(",").map(function (w) {
              return $.trim(w);
            })
          : [];
      }
      if (!words || !words.length) return;

      var wordIndex = 0;
      var currentText = "";
      var isDeleting = false;
      var timerId = null;
      var isVisible = true;

      $el.text("");

      function stopTimer() {
        if (timerId !== null) {
          clearTimeout(timerId);
          timerId = null;
        }
      }

      function scheduleTick(delay) {
        stopTimer();
        if (!isVisible || document.hidden) return;
        timerId = setTimeout(tick, delay);
      }

      function tick() {
        if (!isVisible || document.hidden) {
          timerId = null;
          return;
        }
        var targetWord = words[wordIndex];
        currentText = isDeleting
          ? targetWord.substring(0, currentText.length - 1)
          : targetWord.substring(0, currentText.length + 1);
        $el.text(currentText);

        if (isDeleting && currentText.length === 0) {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          scheduleTick(400);
          return;
        }
        if (!isDeleting && currentText === targetWord) {
          isDeleting = true;
          scheduleTick(2000);
          return;
        }
        scheduleTick(isDeleting ? 55 : 100);
      }

      if (typeof IntersectionObserver !== "undefined") {
        new IntersectionObserver(
          function (entries) {
            isVisible = entries[0].isIntersecting;
            if (isVisible && !document.hidden) {
              if (timerId === null) scheduleTick(250);
            } else {
              stopTimer();
            }
          },
          { threshold: 0.05 },
        ).observe($el[0]);
      } else {
        scheduleTick(500);
      }

      $document.on("visibilitychange.typewriter", function () {
        if (document.hidden) {
          stopTimer();
        } else if (isVisible && timerId === null) {
          scheduleTick(250);
        }
      });
    });
  }

  /*--------------------------------------------------------------
  20. Nav & Footer Rolling Text Hover Effect
  --------------------------------------------------------------*/
  function createRollTextNode(text) {
    var $wrapper = $('<span class="roll-text"></span>').attr(
      "aria-hidden",
      "true",
    );
    $.each(text.split(""), function (i, ch) {
      var $charWrap = $("<span></span>").css("--char-i", i);
      if (ch === " ") {
        $charWrap.addClass("roll-char roll-char--space").html("&nbsp;");
      } else {
        $charWrap
          .addClass("roll-char" + (ch === "+" ? " roll-char--plus" : ""))
          .append(
            $('<span class="char-top"></span>').text(ch),
            $('<span class="char-bottom"></span>').text(ch),
          );
      }
      $wrapper.append($charWrap);
    });
    return $wrapper;
  }

  function navRollingText() {
    var selector = [
      ".tm-nav_list > li > a",
      ".footer-dark__list a",
      ".footer-architecture__list a",
      ".footer-construction__list a",
    ].join(", ");

    $(selector).each(function () {
      var $link = $(this);
      if ($link.find(".roll-text").length) return;

      var $labelSpan = $link.find("span:not(.footer-dark__link-icon)").first();
      if ($labelSpan.length) {
        var spanText = $.trim($labelSpan.text());
        if (!spanText) return;
        if (!$link.attr("aria-label")) {
          $link.attr("aria-label", spanText);
        }
        $labelSpan.empty().append(createRollTextNode(spanText));
        return;
      }

      var $textNodes = $link.contents().filter(function () {
        return this.nodeType === 3 && $.trim(this.nodeValue).length > 0;
      });
      if (!$textNodes.length) return;

      var nodeText = $.trim($textNodes.first()[0].nodeValue);
      if (!$link.attr("aria-label")) {
        $link.attr("aria-label", nodeText);
      }
      $textNodes.first().replaceWith(createRollTextNode(nodeText));
    });
  }
})(jQuery);
