/*
 * Sayohat — statik (GitHub Pages) demo versiyasi uchun skript.
 * Serversiz ishlaydi: maskanlarni filtrlash va saralash brauzerda bajariladi,
 * bron va aloqa formalari esa ma'lumot yubormaydi, faqat demo ekanini bildiradi.
 */
(function () {
	'use strict';

	var params = new URLSearchParams(window.location.search);

	function escapeHtml(text) {
		var div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	/* ---------- Maskanlar ro'yxati: filtr va saralash ---------- */
	var cards = Array.prototype.slice.call(document.querySelectorAll('.place-card-col'));
	var sortSelect = document.getElementById('saralash');

	if (cards.length && sortSelect) {
		var container = cards[0].parentNode;
		var search = (params.get('qidiruv') || '').trim().toLowerCase();
		var region = params.get('viloyat') || '';
		var category = params.get('turi') || '';
		var price = params.get('narx') || '';
		var sort = params.get('saralash') || 'yangi';

		// Formalardagi qiymatlarni URL bo'yicha tiklash
		[['s-qidiruv', params.get('qidiruv') || ''], ['s-viloyat', region], ['s-turi', category], ['s-narx', price]]
			.forEach(function (pair) {
				var el = document.getElementById(pair[0]);
				if (el) { el.value = pair[1]; }
			});
		sortSelect.value = sort;

		// Saralash formasi joriy filtrlarni saqlab qolishi uchun
		var sortForm = sortSelect.form;
		params.forEach(function (value, key) {
			if (key === 'saralash' || key === 'page') { return; }
			var input = document.createElement('input');
			input.type = 'hidden';
			input.name = key;
			input.value = value;
			sortForm.appendChild(input);
		});

		var min = null, max = null;
		if (/^\d*-\d*$/.test(price)) {
			var parts = price.split('-');
			min = parts[0] === '' ? null : parseInt(parts[0], 10);
			max = parts[1] === '' ? null : parseInt(parts[1], 10);
		}

		var visible = cards.filter(function (card) {
			var d = card.dataset;
			var p = parseInt(d.price, 10) || 0;
			if (search && d.search.indexOf(search) === -1) { return false; }
			if (region && d.region !== region) { return false; }
			if (category && d.category !== category) { return false; }
			if (min !== null && p < min) { return false; }
			if (max !== null && p > max) { return false; }
			return true;
		});

		visible.sort(function (a, b) {
			var pa = parseInt(a.dataset.price, 10) || 0;
			var pb = parseInt(b.dataset.price, 10) || 0;
			if (sort === 'arzon') { return pa - pb; }
			if (sort === 'qimmat') { return pb - pa; }
			return a.dataset.order < b.dataset.order ? 1 : -1;
		});

		cards.forEach(function (card) { card.style.display = 'none'; });
		visible.forEach(function (card) {
			card.style.display = '';
			container.appendChild(card);
		});

		var counter = document.querySelector('.results-count');
		if (counter) {
			var filtered = search || region || category || price;
			counter.innerHTML = 'Topildi: <strong>' + visible.length + '</strong> ta maskan' +
				(filtered ? ' &middot; <a href="./">Filtrlarni tozalash</a>' : '');
		}

		if (!visible.length) {
			var empty = document.createElement('div');
			empty.className = 'col-12 text-center py-5';
			empty.innerHTML = '<h4>Afsuski, so\'rovingiz bo\'yicha maskan topilmadi</h4>' +
				'<p>Filtrlarni o\'zgartirib ko\'ring yoki <a href="./">barcha maskanlarni</a> ko\'ring.</p>';
			container.appendChild(empty);
		}
	}

	/* ---------- Bron va aloqa formalari: demo xabari ---------- */
	Array.prototype.forEach.call(document.querySelectorAll('form[method="POST"], form[method="post"]'), function (form) {
		form.addEventListener('submit', function (event) {
			event.preventDefault();
			if (form.checkValidity && !form.checkValidity()) {
				form.reportValidity && form.reportValidity();
				return;
			}
			var old = form.parentNode.querySelector('.demo-notice');
			if (old) { old.parentNode.removeChild(old); }

			var nameField = form.querySelector('[name="name"]');
			var name = nameField && nameField.value.trim() ? ', ' + escapeHtml(nameField.value.trim()) : '';
			var notice = document.createElement('div');
			notice.className = 'alert alert-info demo-notice';
			notice.innerHTML = '<strong>Rahmat' + name + '!</strong> Bu saytning namoyish (demo) versiyasi, ' +
				'shuning uchun so\'rov yuborilmadi. Haqiqiy saytda bu forma ma\'lumotni administratorga yuboradi.';
			form.parentNode.insertBefore(notice, form);
			notice.scrollIntoView({ behavior: 'smooth', block: 'center' });
		});
	});
})();
