;(function() {
    'use strict';
    var isMobile = {
        Android: function() {
            return navigator.userAgent.match(/Android/i);
        },
        BlackBerry: function() {
            return navigator.userAgent.match(/BlackBerry/i);
        },
        iOS: function() {
            return navigator.userAgent.match(/iPhone|iPad|iPod/i);
        },
        Opera: function() {
            return navigator.userAgent.match(/Opera Mini/i);
        },
        Windows: function() {
            return navigator.userAgent.match(/IEMobile/i);
        },
        any: function() {
            return (isMobile.Android() || isMobile.BlackBerry() || isMobile.iOS() || isMobile.Opera() || isMobile.Windows());
        }
    };

    var fullHeight = function() {

        if (!isMobile.any()) {
            $('.js-fullheight').css('height', $(window).height());
            $(window).resize(function() {
                $('.js-fullheight').css('height', $(window).height());
            });
        }

    };

    var counter = function() {
        $('.js-counter').countTo({
            formatter: function(value, options) {
                return value.toFixed(options.decimals);
            },
        });
    };

    var counterWayPoint = function() {
        if ($('#colorlib-counter').length > 0) {
            $('#colorlib-counter').waypoint(function(direction) {

                if (direction === 'down' && !$(this.element).hasClass('animated')) {
                    setTimeout(counter, 400);
                    $(this.element).addClass('animated');
                }
            }, {
                offset: '90%'
            });
        }
    };

    // Animations
    var contentWayPoint = function() {
        var i = 0;
        $('.animate-box').waypoint(function(direction) {

            if (direction === 'down' && !$(this.element).hasClass('animated')) {
                i++;
                $(this.element).addClass('item-animate');
                setTimeout(function() {

                    $('body .animate-box.item-animate').each(function(k) {
                        var el = $(this);
                        setTimeout(function() {
                            var effect = el.data('animate-effect');
                            if (effect === 'fadeIn') {
                                el.addClass('fadeIn animated');
                            } else if (effect === 'fadeInLeft') {
                                el.addClass('fadeInLeft animated');
                            } else if (effect === 'fadeInRight') {
                                el.addClass('fadeInRight animated');
                            } else {
                                el.addClass('fadeInUp animated');
                            }

                            el.removeClass('item-animate');
                        }, k * 200, 'easeInOutExpo');
                    });

                }, 100);
            }
        }, {
            offset: '85%'
        });
    };

    var sectionNames = ['home', 'about', 'projects', 'experience', 'education', 'quotes'];
    function setMenu(open) {
        $('body').toggleClass('offcanvas', open);
        $('.js-colorlib-nav-toggle').toggleClass('active', open).attr('aria-expanded', String(open));
    }

    var burgerMenu = function() {
        $('.js-colorlib-nav-toggle').on('click', function(event) {
            event.preventDefault();
            setMenu(!$('body').hasClass('offcanvas'));
        });
        $(document).on('keydown', function(event) {
            if (event.key === 'Escape' && $('body').hasClass('offcanvas')) {
                setMenu(false);
                $('.js-colorlib-nav-toggle').focus();
            }
        });
    };

    var mobileMenuOutsideClick = function() {
        $(document).click(function(e) {
            if (!$(e.target).closest('#colorlib-aside, .js-colorlib-nav-toggle').length) setMenu(false);
        });
        // The drawer scrolls independently; do not close it when mobile browser chrome changes.
        window.matchMedia('(max-width: 768px)').addEventListener('change', event => {
            if (!event.matches) setMenu(false);
        });
    };

    var clickMenu = function() {
        $('#navbar a[data-nav-section]').on('click', function(event) {
            var section = this.dataset.navSection;
            if (!sectionNames.includes(section)) return;
            var target = document.querySelector('[data-section="' + section + '"]');
            if (!target) return; // normal link navigates to the homepage section
            event.preventDefault();
            setMenu(false);
            $('html, body').animate({scrollTop: $(target).offset().top - 55}, 500);
            history.replaceState(null, '', '/#' + section);
        });
    };

    var educationAccordion = function() {
        var buttons = document.querySelectorAll('#accordion [data-education-toggle]');
        var validIds = ['collapseAviation', 'collapseOne', 'collapseTwo', 'collapseThree', 'collapseFour'];
        buttons.forEach(function(button) {
            button.addEventListener('click', function(event) {
                event.preventDefault();
                var id = button.getAttribute('aria-controls');
                if (!validIds.includes(id)) return;
                var wasOpen = document.getElementById(id).classList.contains('in');
                buttons.forEach(function(other) {
                    var panelId = other.getAttribute('aria-controls');
                    if (!validIds.includes(panelId)) return;
                    var open = other === button && !wasOpen;
                    document.getElementById(panelId).classList.toggle('in', open);
                    other.classList.toggle('collapsed', !open);
                    other.setAttribute('aria-expanded', String(open));
                });
            });
        });
    };

    // Reflect scrolling in navigation
    var navActive = function(section) {
        var $el = $('#navbar > ul');
        $el.find('li').removeClass('active');
        $el.each(function() {
            $(this).find('a[data-nav-section="' + section + '"]').closest('li').addClass('active');
        });

    };

    var navigationSection = function() {

        var $section = $('section[data-section]');
        $section.waypoint(function(direction) {

            if (direction === 'down') {
                navActive($(this.element).data('section'));
            }
        }, {
            offset: '150px'
        });

        $section.waypoint(function(direction) {
            if (direction === 'up') {
                navActive($(this.element).data('section'));
            }
        }, {
            offset: function() {
                return -$(this.element).height() + 155;
            }
        });
    };

    var sliderMain = function() {
        $('#colorlib-hero .flexslider').flexslider({
            animation: "fade",
            slideshowSpeed: 5000,
            directionNav: true,
            start: function() {
                setTimeout(function() {
                    $('.slider-text').removeClass('animated fadeInUp');
                    $('.flex-active-slide').find('.slider-text').addClass('animated fadeInUp');
                }, 500);
            },
            before: function() {
                setTimeout(function() {
                    $('.slider-text').removeClass('animated fadeInUp');
                    $('.flex-active-slide').find('.slider-text').addClass('animated fadeInUp');
                }, 500);
            }
        });
    };

    var stickyFunction = function() {
        var h = $('.image-content').outerHeight();
        if ($(window).width() <= 992) {
            $("#sticky_item").trigger("sticky_kit:detach");
        } else {
            $('.sticky-parent').removeClass('stick-detach');
            $("#sticky_item").trigger("sticky_kit:detach");
            $("#sticky_item").trigger("sticky_kit:unstick");
        }

        $(window).resize(function() {
            var h = $('.image-content').outerHeight();
            $('.sticky-parent').css('height', h);

            if ($(window).width() <= 992) {
                $("#sticky_item").trigger("sticky_kit:detach");
            } else {
                $('.sticky-parent').removeClass('stick-detach');
                $("#sticky_item").trigger("sticky_kit:detach");
                $("#sticky_item").trigger("sticky_kit:unstick");

                //$("#sticky_item").stick_in_parent();
            }
        });
        //$('.sticky-parent').css('height', h);
        //$("#sticky_item").stick_in_parent();
    };

    var owlCrouselFeatureSlide = function() {
        $('.owl-carousel').owlCarousel({
            animateOut: 'fadeOut',
            animateIn: 'fadeIn',
            autoplay: true,
            loop: true,
            margin: 0,
            nav: true,
            dots: false,
            autoHeight: true,
            items: 1,
            navText: [
                "<i class='icon-arrow-left3 owl-direction'></i>",
                "<i class='icon-arrow-right3 owl-direction'></i>"
            ]
        })
    };

    // Document on load.
    $(function() {
        fullHeight();
        counter();
        counterWayPoint();
        contentWayPoint();
        burgerMenu();

        clickMenu();
        educationAccordion();
        // navActive();
        navigationSection();
        // windowScroll();


        mobileMenuOutsideClick();
        sliderMain();
        stickyFunction();
        owlCrouselFeatureSlide();
    });
}());

// Handle only known in-page sections and never interpolate arbitrary URL fragments.
$(document).ready(function() {
    var path = window.location.pathname.split('/')[1];
    var pages = ['blog', 'travels', 'gallery'];
    var sections = ['home', 'about', 'projects', 'experience', 'education', 'quotes'];
    if (pages.includes(path)) {
        $('#navbar ul li').removeClass('active');
        $('#navbar a[data-nav-section="' + path + '"]').parent().addClass('active');
    } else {
        var section = window.location.hash.slice(1);
        if (!sections.includes(section)) return;
        var target = document.querySelector('[data-section="' + section + '"]');
        if (target) $('html, body').animate({scrollTop: $(target).offset().top - 55}, 500);
    }
});

$(document).ready(function() {
    if (!document.getElementById('blogtable')) return;
    $('#blogtable').DataTable( {
        "oLanguage": {
            "sSearch": "Filter Blog:",
            "sZeroRecords": " No matching blog found :( ",
        },
        "columnDefs": [
            {
                "targets": [ 1 ],
                "visible": false,
            },
            {
                "targets": [ 3 ],
                "visible": false
            }
        ],
        "iDisplayLength": 25,
    "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
    } );

    $('#show-hidden-search').click(function() {
        $('.hidden-search').slideToggle("fast");
      });
} );