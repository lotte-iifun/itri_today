// JavaScript Document

$(document).ready(function(){
	// 浮動主選單
	$(window).on('scroll resize', function(){
		var scrollVal = $(this).scrollTop();
		
			if(scrollVal > 100) {
				$('body').addClass('MenuFix')
			}
			else {
				$('body').removeClass('MenuFix')
			}
		}).scroll();	// 觸發一次 scroll()
	
	
	
	$('.scroll-to-aticles').on('click', function(e) {
		e.preventDefault(); // Prevent default anchor jump if using an <a> tag

		$('html, body').animate({
		scrollTop: $('#table-of-contents').offset().top
		}, 800);
	});
	
	
	// editable_content的爆版預防
	//除了table.img_grand之外,所有表格加上tableWrap
	$('.XmdocMsgCont table').each(function(){
		$(this).wrap("<div class='tableWrap'></div>")
	});
	
	
	// 分享按鈕
	// 監測 prevNextLink 與 footer 的位置，當 prevNextLink 與 footer 重疊時隱藏 prevNextLink
	const $prevNextLink = $('.prevNextLink');
	const $footer = $('#Footer');
	let prevNextLinkHidden = false;

	function updatePrevNextLinkVisibility() {
		if (!$prevNextLink.length || !$footer.length) return;

		let shouldHide = false;
		if ($(window).width() > 960) {
			const linkRect = $prevNextLink[0].getBoundingClientRect();
			const footerRect = $footer[0].getBoundingClientRect();
			shouldHide = footerRect.top < linkRect.bottom && footerRect.bottom > linkRect.top;
		}

		if (shouldHide === prevNextLinkHidden) return;
		prevNextLinkHidden = shouldHide;

		if (shouldHide) {
			$prevNextLink.stop(true, true).fadeOut(200);
		} else {
			$prevNextLink.stop(true, true).fadeIn(200);
		}
	}

	$(window).on('scroll resize load', updatePrevNextLinkVisibility);
	updatePrevNextLinkVisibility();
	
	// 社群分享 - 點擊複製按鈕時，將當前頁面的 URL 複製到剪貼簿，並顯示提示訊息
	let copyMessageTimer;
	const showtimer = 2500; // 顯示訊息的時間，單位為毫秒
		$('#copy-btn').on('click', function() {
		const $copyBtn = $(this);
		const currentUrl = window.location.href;
		navigator.clipboard.writeText(currentUrl).then(function() {
			const $message = $('#copy-message');
			$message.show().attr('aria-hidden', 'false');
			clearTimeout(copyMessageTimer);
			copyMessageTimer = setTimeout(function() {
				$message.hide().attr('aria-hidden', 'true');
			}, showtimer);

			const buttonOffset = $copyBtn.offset();
			$message.css({
				left: buttonOffset.left + $copyBtn.outerWidth() + 10,
				top: buttonOffset.top - $(window).scrollTop()
					+ ($copyBtn.outerHeight() - $message.outerHeight()) / 2
			});
		}).catch(function(err) {
			console.error('Copy failed：', err);
		});
	});
	//hover 離開時，copy ok 的訊息消失
	$('.ToolBar .switch').on('mouseleave', function() {
		clearTimeout(copyMessageTimer);
		$('#copy-message').hide().attr('aria-hidden', 'true');
	});

	// 社群分享 - 設定 Facebook 與 LinkedIn 分享按鈕的連結，並在新視窗中開啟 (不使用windows.open()，以避免被iOS瀏覽器阻擋)
	const encodedUrl = encodeURIComponent(window.location.href);
	$('#facebook-btn')
		.attr('href', 'https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl)
		.attr('target', '_blank')
		.attr('rel', 'noopener noreferrer');

	$('#linkedin-btn')
		.attr('href', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodedUrl)
		.attr('target', '_blank')
		.attr('rel', 'noopener noreferrer');

});
