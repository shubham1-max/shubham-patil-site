$(function () {
  var $navLinks = $('.nav-link');
  var $indicator = $('.nav-indicator');
  var $toast = $('#toast');
  var toastTimer = null;

  /* 1. Sliding Nav Pill Indicator */
  function positionIndicator() {
    var $active = $navLinks.filter('.is-active');
    if (!$active.length) return;
    var left = $active.position().left;
    var width = $active.outerWidth();
    $indicator.css({
      width: width + 'px',
      transform: 'translateX(' + (left - 3) + 'px)',
      opacity: 1
    });
  }

  positionIndicator();
  $(window).on('resize', positionIndicator);
  setTimeout(positionIndicator, 60);

  /* Scroll Progress Bar */
  function updateScrollProgress() {
    var docH = $(document).height() - $(window).height();
    var pct = docH > 0 ? Math.min(100, Math.max(0, ($(window).scrollTop() / docH) * 100)) : 0;
    $('#scrollProgress').css('width', pct + '%');
  }
  $(window).on('scroll resize', updateScrollProgress);
  updateScrollProgress();

  /* 2. Theme Toggle */
  function applyTheme(theme) {
    if (theme === 'dark') {
      $('html').attr('data-theme', 'dark');
      $('#themeIconMoon').hide();
      $('#themeIconSun').show();
    } else {
      $('html').removeAttr('data-theme');
      $('#themeIconSun').hide();
      $('#themeIconMoon').show();
    }
  }

  var savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem('sp-theme') || 'light';
  } catch (e) {}
  applyTheme(savedTheme);

  $('#themeToggle').on('click', function () {
    var isDark = $('html').attr('data-theme') === 'dark';
    var next = isDark ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('sp-theme', next);
    } catch (e) {}
  });

  /* 3. Print Action */
  $('#printBtn').on('click', function () {
    window.print();
  });

  /* 4. Subtle Cursor Spotlight on Cards */
  $('.spotlight-card').on('mousemove', function (e) {
    var rect = this.getBoundingClientRect();
    this.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
    this.style.setProperty('--my', (e.clientY - rect.top) + 'px');
  });

  /* 5. Interactive Skill Category Filter (Resume) */
  $('.filter-pill').on('click', function () {
    var filter = $(this).data('filter');
    $('.filter-pill').removeClass('is-active');
    $(this).addClass('is-active');

    var visibleCount = 0;
    $('.skill-row').each(function () {
      var match = filter === 'all' || $(this).data('category') === filter;
      $(this).toggleClass('is-hidden', !match);
      if (match) visibleCount++;
    });

    $('#skillCount').text(
      visibleCount + (visibleCount === 1 ? ' category' : ' categories')
    );
  });

  /* 6. Collapsible Project Details (Resume) */
  $('.project-toggle').on('click', function () {
    var $btn = $(this);
    var $bullets = $btn.siblings('.project-bullets');
    var expanded = $btn.attr('aria-expanded') === 'true';

    if (expanded) {
      $bullets.slideUp(180);
      $btn.attr('aria-expanded', 'false').text('Show details');
    } else {
      $bullets.slideDown(180);
      $btn.attr('aria-expanded', 'true').text('Hide details');
    }
  });

  /* 7. Copy to Clipboard + Toast */
  function showToast(msg) {
    clearTimeout(toastTimer);
    $toast.text(msg).addClass('is-visible');
    toastTimer = setTimeout(function () {
      $toast.removeClass('is-visible');
    }, 2000);
  }

  function fallbackCopy(text) {
    var $temp = $('<textarea>').val(text).css({
      position: 'fixed',
      top: '-9999px',
      left: '-9999px'
    }).appendTo('body');
    $temp[0].select();
    try {
      document.execCommand('copy');
      showToast('Copied ' + text);
    } catch (e) {
      showToast('Copy not supported');
    }
    $temp.remove();
  }

  $('.copy-trigger').on('click', function () {
    var text = String($(this).data('copy'));
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('Copied ' + text);
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  });
});
