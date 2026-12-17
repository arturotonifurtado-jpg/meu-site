/* Produto — galeria, seletores, ficha técnica e checkout com desc e UTMs.
   Configurar via window.PRODUTO = { checkout, images:[...], sizes:[...] } antes de carregar.
   Produtos sem variação de tamanho passam sizes: [] (o seletor não é renderizado). */
(function () {
  "use strict";

  var cfg = window.PRODUTO || {};
  var CHECKOUT = cfg.checkout || "#";
  var IMAGES = cfg.images && cfg.images.length ? cfg.images : [];
  var BASE_IMAGES = IMAGES.slice();
  var VIDEOS = Array.isArray(cfg.videos) ? cfg.videos : [];
  var VIDEO_POSITIONS = Array.isArray(cfg.videoPositions) ? cfg.videoPositions : [];
  var SIZES = Array.isArray(cfg.sizes) ? cfg.sizes : ["P", "M", "G", "GG"];
  var VOLTAGES = Array.isArray(cfg.voltages) ? cfg.voltages : [];
  var VARIANTS = Array.isArray(cfg.variants) ? cfg.variants : null;
  var COLORS = cfg.colors && cfg.colors.length ? cfg.colors : null;
  var QUANTITIES = cfg.quantities && cfg.quantities.length ? cfg.quantities : null;
  var SIZE_LABEL = cfg.sizeLabel || "Tamanho";
  var SIZE_PARAM = SIZE_LABEL.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  var selectedSize = 0;
  var selectedVoltage = 0;
  var types = cfg.types || [];
  var selectedType = -1;
  var selectedColor = cfg.checkoutFromDashboard ? -1 : 0;
  var selectedQuantity = 0;
  var imageIndex = 0;
  var touchStartX = 0;

  function $(id) {
    return document.getElementById(id);
  }

  // Ordem da galeria: fotos, com cada vídeo na posição escolhida no painel.
  // Vídeos sem posição escolhida ficam depois das fotos.
  function mediaList() {
    var list = IMAGES.map(function (source) { return { source: source }; });
    var placed = [];
    VIDEOS.forEach(function (source, index) {
      var item = { source: source, video: index + 1, position: VIDEO_POSITIONS[index] || 0 };
      if (item.position > 0) placed.push(item);
      else list.push(item);
    });
    var next = 0;
    placed.sort(function (a, b) { return a.position - b.position || a.video - b.video; }).forEach(function (item) {
      var at = Math.min(Math.max(item.position - 1, next), list.length);
      list.splice(at, 0, item);
      next = at + 1;
    });
    return list;
  }

  function photoIndex(source) {
    return mediaList().map(function (item) { return item.video ? null : item.source; }).indexOf(source);
  }

  function showMedia() {
    var image = $("prod-main-image");
    var video = $("prod-gallery-video");
    var item = mediaList()[imageIndex] || {};
    var source = item.video ? item.source : null;
    image.hidden = !!source;
    if (!source) {
      image.src = item.source;
      if (video) {
        video.pause();
        video.hidden = true;
      }
      return;
    }
    if (!video) {
      video = document.createElement("video");
      video.id = "prod-gallery-video";
      // Sem controles e sem toque: o cliente não pausa, não avança e não amplia.
      // Sem som, porque os navegadores só liberam o play automático assim.
      video.muted = true;
      video.autoplay = true;
      video.loop = true;
      video.preload = "auto";
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("disablepictureinpicture", "");
      video.setAttribute("disableremoteplayback", "");
      video.setAttribute("aria-label", "Vídeo do produto");
      video.tabIndex = -1;
      video.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:1rem;pointer-events:none";
      $("prod-gallery").insertBefore(video, image);
    }
    var entering = video.hidden || video.getAttribute("data-source") !== source;
    video.hidden = false;
    if (video.getAttribute("data-source") !== source) {
      video.setAttribute("data-source", source);
      video.src = source;
    }
    if (entering) {
      video.currentTime = 0;
      playVideo();
    }
  }

  // Se o aparelho segurar o play automático, o próximo toque na página inicia o vídeo.
  function playVideo() {
    var video = $("prod-gallery-video");
    if (!video || video.hidden) return;
    var attempt = video.play();
    if (attempt) attempt.catch(function () {
      document.addEventListener("touchend", playVideo, { once: true });
      document.addEventListener("click", playVideo, { once: true });
    });
  }

  function renderGallery() {
    var media = mediaList();
    var total = media.length;
    if (imageIndex < 0) imageIndex = total - 1;
    if (imageIndex >= total) imageIndex = 0;
    showMedia();

    var dots = $("prod-dots");
    dots.innerHTML = "";
    media.forEach(function (item, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className =
        "w-2 h-2 rounded-full transition-colors " +
        (index === imageIndex ? "bg-[#0086ff]" : "bg-gray-400");
      button.setAttribute("aria-label", "Ver imagem " + (index + 1));
      if (item.video) {
        button.setAttribute("aria-label", "Ver vídeo " + item.video);
      }
      button.addEventListener("click", function () {
        imageIndex = index;
        renderGallery();
      });
      dots.appendChild(button);
    });
  }

  // PT-BR: avança ou volta uma foto no carrossel, dando a volta no começo/fim.
  function moveGallery(direction) {
    if (!IMAGES.length && !VIDEOS.length) return;
    imageIndex += direction;
    renderGallery();
  }

  function renderSizes() {
    var container = $("prod-sizes");
    if (!container || !SIZES.length) return;
    container.innerHTML = "";
    SIZES.forEach(function (size, index) {
      var selected = index === selectedSize;
      var button = document.createElement("button");
      button.type = "button";
      button.className =
        "h-12 rounded-lg border-2 text-base font-semibold transition-colors relative " +
        (selected
          ? "border-[#0086ff] bg-[#0086ff]/5 text-[#0086ff]"
          : "border-gray-300 bg-white text-foreground");
      button.textContent = size;
      button.style.cssText = 'min-height:48px;height:auto;padding:8px;overflow-wrap:anywhere';
      if (VARIANTS && VARIANTS[index] && VARIANTS[index].badge) {
        var badge = document.createElement("span");
        badge.textContent = VARIANTS[index].badge;
        badge.style.cssText = "position:absolute;top:-11px;right:-5px;background:#ff0066;color:#fff;border-radius:999px;padding:2px 7px;font-size:10px;line-height:16px;font-weight:700;white-space:nowrap;box-shadow:0 2px 5px rgba(0,0,0,.18)";
        button.appendChild(badge);
      }
      button.setAttribute("aria-label", "Selecionar " + SIZE_LABEL.toLowerCase() + " " + size);
      button.setAttribute("aria-pressed", String(selected));
      button.addEventListener("click", function () {
        selectedSize = index;
        renderSizes();
        updateSelection();
      });
      container.appendChild(button);
    });
  }

  function renderChoices(containerId, values, selectedIndex, label, onSelect) {
    var container = $(containerId);
    if (!container || !values.length) return;
    container.innerHTML = '';
    values.forEach(function (value, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'rounded-lg border-2 text-base font-semibold transition-colors ' +
        (index === selectedIndex ? 'border-[#0086ff] bg-[#0086ff]/5 text-[#0086ff]' : 'border-gray-300 bg-white text-foreground');
      button.style.cssText = 'min-height:48px;height:auto;padding:8px;overflow-wrap:anywhere';
      button.textContent = value;
      button.setAttribute('aria-label', 'Selecionar ' + label + ' ' + value);
      button.setAttribute('aria-pressed', String(index === selectedIndex));
      button.addEventListener('click', function () {
        onSelect(index);
        updateSelection();
      });
      container.appendChild(button);
    });
  }

  function renderVoltages() {
    renderChoices('prod-voltages', VOLTAGES, selectedVoltage, 'voltagem', function (index) {
      selectedVoltage = index;
      renderVoltages();
    });
  }

  function renderTypes() {
    renderChoices('prod-types', types.map(function (type) { return type.name; }), selectedType, 'tipo', function (index) {
      selectedType = selectedType === index ? -1 : index;
      renderTypes();
    });
  }

  function applySelectionImage() {
    if (cfg.checkoutFromDashboard) {
      var colorImage = COLORS && COLORS[selectedColor] && COLORS[selectedColor].image;
      IMAGES = colorImage ? [colorImage].concat(BASE_IMAGES.filter(function (image) { return image !== colorImage; })) : BASE_IMAGES.slice();
      imageIndex = colorImage ? photoIndex(colorImage) : 0;
      renderGallery();
      return;
    }
    var source = null;
    var quantity = QUANTITIES && QUANTITIES[selectedQuantity];
    if (quantity && Array.isArray(quantity.images)) {
      source = quantity.images[selectedColor] || quantity.images[0];
    } else if (COLORS && COLORS[selectedColor]) {
      source = COLORS[selectedColor].image;
    }
    if (!source) return;
    var foundIndex = photoIndex(source);
    if (foundIndex !== -1 && foundIndex !== imageIndex) {
      imageIndex = foundIndex;
      renderGallery();
    }
  }

  function renderColors() {
    var container = $("prod-colors");
    if (!container || !COLORS) return;
    container.innerHTML = "";
    COLORS.forEach(function (color, index) {
      var selected = index === selectedColor;
      var button = document.createElement("button");
      button.type = "button";
      button.className =
        "h-12 rounded-lg border-2 text-base font-semibold transition-colors relative " +
        (selected
          ? "border-[#0086ff] bg-[#0086ff]/5 text-[#0086ff]"
          : "border-gray-300 bg-white text-foreground");
      button.textContent = color.name;
      button.style.cssText = 'min-height:48px;height:auto;padding:8px;overflow-wrap:anywhere';
      if (color.badge) {
        var badge = document.createElement("span");
        badge.textContent = color.badge;
        badge.style.cssText = "position:absolute;top:-11px;right:-5px;background:#ff0066;color:#fff;border-radius:999px;padding:2px 7px;font-size:10px;line-height:16px;font-weight:700;white-space:nowrap;box-shadow:0 2px 5px rgba(0,0,0,.18)";
        button.appendChild(badge);
      }
      button.setAttribute("aria-label", "Selecionar cor " + color.name);
      button.setAttribute("aria-pressed", String(selected));
      button.addEventListener("click", function () {
        selectedColor = cfg.checkoutFromDashboard && selectedColor === index ? -1 : index;
        applySelectionImage();
        renderColors();
        updateSelection();
      });
      container.appendChild(button);
    });
  }

  function renderQuantities() {
    var container = $("prod-quantities");
    if (!container || !QUANTITIES) return;
    container.innerHTML = "";
    QUANTITIES.forEach(function (quantity, index) {
      var selected = index === selectedQuantity;
      var button = document.createElement("button");
      button.type = "button";
      button.className =
        "h-14 rounded-lg border-2 text-sm font-semibold transition-colors relative px-2 " +
        (selected
          ? "border-[#0086ff] bg-[#0086ff]/5 text-[#0086ff]"
          : "border-gray-300 bg-white text-foreground");
      button.innerHTML = "<span style=\"display:block\">" + quantity.name + "</span><span style=\"display:block;font-size:12px;margin-top:2px\">R$ " + String(quantity.price).replace(".", ",") + "</span>";
      button.setAttribute("aria-label", "Selecionar " + quantity.name + " por R$ " + quantity.price);
      button.setAttribute("aria-pressed", String(selected));
      button.addEventListener("click", function () {
        selectedQuantity = index;
        applySelectionImage();
        renderQuantities();
        updateSelection();
      });
      container.appendChild(button);
    });
  }

  function describeSelection() {
    var parts = [];
    if (QUANTITIES) parts.push("Quantidade: " + QUANTITIES[selectedQuantity].name);
    if (VOLTAGES.length) parts.push("Voltagem: " + VOLTAGES[selectedVoltage]);
    if (COLORS && COLORS[selectedColor]) parts.push("Cor: " + COLORS[selectedColor].name);
    if (SIZES.length) parts.push(SIZE_LABEL + ": " + SIZES[selectedSize]);
    if (types[selectedType]) parts.push("Tipo: " + types[selectedType].name);
    return parts.join(" | ");
  }

  function applyVariant() {
    if (!VARIANTS || !VARIANTS[selectedSize]) return;
    var variant = VARIANTS[selectedSize];

    if (variant.image) {
      var foundIndex = photoIndex(variant.image);
      if (foundIndex !== -1 && foundIndex !== imageIndex) {
        imageIndex = foundIndex;
        renderGallery();
      }
    }

    if (variant.price) {
      var price = String(variant.price).replace(".", ",").split(",");
      var reais = $("prod-price-reais");
      var centavos = $("prod-price-centavos");
      var fixed = $("prod-price-fixed");
      if (reais) reais.textContent = price[0];
      if (centavos) centavos.textContent = "," + (price[1] || "00").padEnd(2, "0");
      if (fixed) fixed.textContent = "R$" + price[0] + "," + (price[1] || "00").padEnd(2, "0");
    }

    if (variant.originalPrice) {
      var originalPrice = $("prod-original-price");
      if (originalPrice) originalPrice.textContent = "R$ " + String(variant.originalPrice).replace(".", ",");
    }

    var stockWarning = $("prod-stock-warning");
    if (stockWarning) {
      if (variant.stock) {
        stockWarning.textContent = "Últimas " + variant.stock + " unidades deste kit";
        stockWarning.style.display = "flex";
      } else {
        stockWarning.style.display = "none";
      }
    }
  }

  function applyQuantity() {
    if (!QUANTITIES || !QUANTITIES[selectedQuantity]) return;
    var quantity = QUANTITIES[selectedQuantity];
    var price = String(quantity.price).replace(".", ",").split(",");
    var reais = $("prod-price-reais");
    var centavos = $("prod-price-centavos");
    var fixed = $("prod-price-fixed");
    if (reais) reais.textContent = price[0];
    if (centavos) centavos.textContent = "," + (price[1] || "00").padEnd(2, "0");
    if (fixed) fixed.textContent = "R$" + price[0] + "," + (price[1] || "00").padEnd(2, "0");
    var originalPrice = $("prod-original-price");
    if (originalPrice && quantity.originalPrice) {
      originalPrice.textContent = "R$ " + String(quantity.originalPrice).replace(".", ",");
    }

    var count = quantity.count || parseInt(quantity.name, 10);
    if (count) {
      var title = "Kit " + count + " Camisetas Masculinas Polo Wear";
      var productTitle = $("prod-title");
      var item = $("prod-desc-item");
      var complete = $("prod-desc-count");
      var packageCount = $("prod-package-count");
      var specProduct = $("prod-spec-product");
      var mainImage = $("prod-main-image");
      if (productTitle) productTitle.textContent = title;
      if (item) item.textContent = "Kit com " + count + " Camisetas Masculinas Polo Wear.";
      if (complete) complete.textContent = count + " camisetas masculinas";
      if (packageCount) packageCount.textContent = count + "x Camisetas Masculinas Polo Wear";
      if (specProduct) specProduct.textContent = "Kit " + count + " Camisetas Masculinas";
      if (mainImage) mainImage.alt = title;
      document.title = title + " | Magalu";
      var metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) metaDescription.content = "Kit com " + count + " camisetas masculinas Polo Wear, confortáveis e versáteis para o dia a dia.";
    }
  }

  function updateSelection() {
    applyVariant();
    applyQuantity();
    syncFixedOriginalPrice();
    var sel = $("prod-selection");
    if (sel) sel.textContent = describeSelection();
    updateCheckoutLinks();
  }

  function syncFixedOriginalPrice() {
    var originalPrice = $("prod-original-price") || document.querySelector(".line-through");
    var buyButton = $("prod-buy-fixed");
    if (!originalPrice || !buyButton) return;

    var priceBox = buyButton.previousElementSibling;
    if (!priceBox) return;

    var existingPrice = $("prod-original-price-fixed");
    if (!existingPrice && priceBox.querySelector(".line-through")) return;

    if (!existingPrice) {
      existingPrice = document.createElement("p");
      existingPrice.id = "prod-original-price-fixed";
      existingPrice.style.cssText = "margin:0 0 2px;color:#6b7280;font-size:12px;line-height:16px;text-decoration:line-through";
      priceBox.insertBefore(existingPrice, priceBox.firstChild);
    }
    existingPrice.textContent = originalPrice.textContent.trim();
  }

  function copyVisitUtms(destination) {
    new URLSearchParams(window.location.search).forEach(function (value, key) {
      if (/^utm_/i.test(key)) destination.searchParams.set(key, value);
    });
    return destination;
  }

  function buildCheckoutUrl() {
    if (cfg.checkoutFromDashboard) {
      var color = COLORS && COLORS[selectedColor];
      var type = types[selectedType];
      var destination = (color && color.checkout) || (type && type.checkout) || CHECKOUT;
      if (!/^https?:\/\//i.test(destination)) return destination;
      var selection = describeSelection();
      var hasUtms = false;
      new URLSearchParams(window.location.search).forEach(function (_, key) { if (/^utm_/i.test(key)) hasUtms = true; });
      if (!selection && !hasUtms) return destination;
      try {
        var configuredCheckout = copyVisitUtms(new URL(destination));
        var originalDescription = configuredCheckout.searchParams.get('desc');
        if (selection) configuredCheckout.searchParams.set('desc', originalDescription ? originalDescription + ' | ' + selection : selection);
        return configuredCheckout.toString();
      } catch (_) { return destination; }
    }
    var description = describeSelection();
    var quantity = QUANTITIES && QUANTITIES[selectedQuantity];
    var quantityCheckout = quantity && Array.isArray(quantity.checkouts)
      ? quantity.checkouts[selectedColor]
      : null;
    var colorCheckout = COLORS && COLORS[selectedColor]
      ? COLORS[selectedColor].checkout
      : null;
    var checkoutBase = quantityCheckout
      || colorCheckout
      || (VARIANTS && VARIANTS[selectedSize] && VARIANTS[selectedSize].checkout
        ? VARIANTS[selectedSize].checkout
        : CHECKOUT);
    try {
      var checkout = new URL(checkoutBase);
      new URLSearchParams(window.location.search).forEach(function (value, key) {
        checkout.searchParams.set(key, value);
      });
      if (QUANTITIES) checkout.searchParams.set("quantidade", QUANTITIES[selectedQuantity].name);
      if (SIZES.length) checkout.searchParams.set(SIZE_PARAM, SIZES[selectedSize]);
      if (COLORS) checkout.searchParams.set("cor", COLORS[selectedColor].name);
      if (description) checkout.searchParams.set("desc", description);
      return checkout.toString();
    } catch (error) {
      var qs = [];
      if (QUANTITIES) qs.push("quantidade=" + encodeURIComponent(QUANTITIES[selectedQuantity].name));
      if (SIZES.length) qs.push(SIZE_PARAM + "=" + encodeURIComponent(SIZES[selectedSize]));
      if (COLORS) qs.push("cor=" + encodeURIComponent(COLORS[selectedColor].name));
      if (description) qs.push("desc=" + encodeURIComponent(description));
      return qs.length ? checkoutBase + "?" + qs.join("&") : checkoutBase;
    }
  }

  function updateCheckoutLinks() {
    var url = buildCheckoutUrl();
    ["prod-buy-main", "prod-buy-fixed"].forEach(function (id) {
      var link = $(id);
      if (link) {
        var invalid = !/^https?:\/\//i.test(url);
        link.href = invalid ? '#' : url;
        link.setAttribute('aria-disabled', String(invalid));
        link.title = invalid ? 'Checkout ainda não configurado' : '';
        link.onclick = invalid ? function (event) { event.preventDefault(); } : null;
      }
    });
  }

  window.prodToggleSpecs = function () {
    var specs = $("prod-specs");
    var button = $("prod-specs-button");
    var isOpen = specs.style.display !== "none";
    specs.style.display = isOpen ? "none" : "block";
    button.textContent = isOpen ? "Ver ficha técnica completa" : "Ver menos";
  };

  window.prodOpenExit = function () {
    var fromOffers = new URLSearchParams(window.location.search).get("origem") === "obrigado";
    try {
      var referrer = new URL(document.referrer);
      fromOffers = fromOffers || (referrer.origin === window.location.origin && /\/obrigado(?:\/|\.html|$)/.test(referrer.pathname));
    } catch (_) {}
    if (fromOffers) {
      window.location.href = copyVisitUtms(new URL(cfg.thankYouUrl || "/obrigado/", document.baseURI || window.location.href)).href;
      return;
    }
    $("prod-exit-modal").style.display = "flex";
  };
  window.prodCloseExit = function () {
    $("prod-exit-modal").style.display = "none";
  };

  window.prodOpenPhoto = function (src) {
    $("prod-photo-modal-img").src = src;
    $("prod-photo-modal").style.display = "flex";
  };
  window.prodClosePhoto = function () {
    $("prod-photo-modal").style.display = "none";
  };

  window.prodOpenVideo = function (src) {
    var player = $("prod-video-modal-player");
    $("prod-video-modal").style.display = "flex";
    player.src = src;
    var attempt = player.play();
    // Se o aparelho não deixar tocar sozinho, o botão de play continua disponível.
    if (attempt) attempt.catch(function () {});
  };
  window.prodCloseVideo = function () {
    var player = $("prod-video-modal-player");
    player.pause();
    player.removeAttribute("src");
    player.load();
    $("prod-video-modal").style.display = "none";
  };

  window.prodToggleVideo = function () {
    var video = $("prod-video");
    if (!video) return;
    if (video.paused) video.play();
    else video.pause();
  };

  function initVideoPlayer() {
    var video = $("prod-video");
    var overlay = $("prod-video-overlay");
    var icon = $("prod-video-icon");
    if (!video || !overlay || !icon) return;

    var pauseIcon = '<path d="M6 5h4v14H6zM14 5h4v14h-4z"></path>';
    var playIcon = '<path d="M8 5v14l11-7z"></path>';

    video.addEventListener("play", function () {
      overlay.classList.add("bg-transparent");
      overlay.classList.remove("bg-black/20");
      icon.parentElement.classList.add("opacity-0");
      icon.innerHTML = pauseIcon;
    });
    video.addEventListener("pause", function () {
      overlay.classList.remove("bg-transparent");
      overlay.classList.add("bg-black/20");
      icon.parentElement.classList.remove("opacity-0");
      icon.innerHTML = playIcon;
    });
  }

  function init() {
    var gallery = $("prod-gallery");
    if (gallery) {
      gallery.addEventListener(
        "touchstart",
        function (event) {
          touchStartX = event.touches[0].clientX;
        },
        { passive: true }
      );
      gallery.addEventListener("touchend", function (event) {
        var distance = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(distance) > 40) {
          moveGallery(distance < 0 ? 1 : -1);
        }
      });
    }

    // PT-BR: botões simples nas bordas da imagem para navegar no carrossel.
    var previousButton = $("prod-gallery-prev");
    var nextButton = $("prod-gallery-next");
    if (previousButton) {
      previousButton.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        moveGallery(-1);
      });
    }
    if (nextButton) {
      nextButton.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        moveGallery(1);
      });
    }

    // PT-BR: botão de coração da foto do produto. Ao clicar, fica vermelho como curtida.
    var favoriteButton = $("prod-favorite-button");
    if (favoriteButton) {
      favoriteButton.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var liked = favoriteButton.classList.toggle("prod-liked");
        favoriteButton.setAttribute("aria-pressed", String(liked));
        favoriteButton.setAttribute("aria-label", liked ? "Remover dos favoritos" : "Adicionar aos favoritos");
      });
    }

    renderGallery();
    renderVoltages();
    renderTypes();
    renderSizes();
    renderColors();
    renderQuantities();
    updateSelection();
    initVideoPlayer();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
