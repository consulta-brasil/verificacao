console.log('PASSOU MARFEEL');

function trackMarfeel(trackingName, additionalData = {}) {
    if(typeof window.marfeel === "undefined"){
        console.log("Marfeel não esta ativo");
        return;
    }
    window.marfeel.cmd.push(['compass', function(compass) {
        if(typeof additionalData.meta !== 'undefined'){
            compass.trackConversion(trackingName, additionalData.meta);
        }else{
            compass.trackConversion(trackingName);
        }
    }]);
    console.log("Marfeel tracking: " + trackingName);
    if(typeof additionalData.meta !== 'undefined'){
        console.log("Com dados adicionais: ", additionalData.meta);
    }
}

let hasTrackedOfertaView = false;

document.addEventListener('DOMContentLoaded', () => {
    const marfeelConvertionObj = {
        ".assinetop": "Site - Botão Assine - Header",
        ".assine-btn a": "Site - Botão Assine - Hambunger",
        ".mobile-assine": "Site - Botão Assine - Mobile",
        ".botaoAssineWidgetCarousel": "Site - Botão Assine - Revista Rodapé",
        ".linkCapa": "Site - Botão Assine - Revista Rodapé",
        ".botao-assine-onboarding": "Site - Botão Assine - Onboarding",
        
        ".card-paywall-button": "Paywall - Botão Assine Paywall",
        ".card-paywall-footer .btn-offer-google": "Paywall - Botão Assine Google",
    
        "#popup_oferta .botao": "Ofertas - Botão Assine - Popup Oferta",
        "#popup_oferta .close": "Ofertas - Botão Close - Popup Oferta",
        "#popup_oferta .naoquero": "Ofertas - Botão Não Quero - Popup Oferta",
        
        "#popup_oferta2 .botao": "Ofertas - Botão Assine - Popup Oferta Digital",
        "#popup_oferta2 .close2": "Ofertas - Botão Close - Popup Oferta Digital",
        "#popup_oferta2 .naoquero2": "Ofertas - Botão Não Quero - Popup Oferta Digital",
        
        "#popup_oferta3 .botao":"Ofertas - Botão Assine - Popup Captação de Lead",
        "#popup_oferta3 .close3": "Ofertas - Botão Close - Popup Captação de Lead",
        
        ".botoes .botao": "Ofertas - Botão Assine",
        ".botoes .btn-offer-google": "Ofertas - Botão Assine - Oferta com Google",
        ".oferta-receber .url": "Ofertas - Botão Assine - Bloco Quero Receber Oferta",
    
        ".resumo-abril .dropdown-resumo": "Resumo - Click Matéria",
        ".resumo-abril .section-header": "Resumo - Click Matéria em Tópicos",
        
        ".block.edicao-semana .edition .link": "Bloco edição da Semana - Botão Assine",
        ".block.cinquenta-anos a .bt-assine": "Bloco 50 anos - Botão Assine",
        
        ".oferta-signature .btn": "Ofertas - Botão Signature",

        "section.content .google-preferred-source-btn": "Acessibilidade - Botão Google Fonte Preferida",

        "header .google-preferred-source-btn": "Acessibilidade - Botão Google Fonte Preferida - Header",
    };
    
    // Dispara a visualização de ofertas uma vez por carregamento de página
    if (!hasTrackedOfertaView && window.location.href.includes('.abril.com.br/ofertas/')) {
        hasTrackedOfertaView = true;
        trackMarfeel("Ofertas - View");
    }

    // Criamos uma string única com todos os seletores: ".assinetop, .assine-btn a, ..."
    const allSelectors = Object.keys(marfeelConvertionObj).join(',');

    document.addEventListener('click', (event) => {
        
        console.log('PASSOU MARFEEL - CLIQUE MARCA');
        // O closest() verifica se o clique foi no elemento ou em algo dentro dele
        const targetElement = event.target.closest(allSelectors);

        if (targetElement) {
            // Agora precisamos descobrir qual chave do objeto deu o "match"
            for (const selector in marfeelConvertionObj) {
                if (targetElement.matches(selector)) {
                    const trackingValue = marfeelConvertionObj[selector];
                    trackMarfeel(trackingValue);
                    break; // Paramos no primeiro encontro para ser mais rápido
                }
            }
        }
    });
    
    // Tracking de cliques nas marcas do header (swiper)
    document.addEventListener('click', (event) => {
        const brandLink = event.target.closest('.swiper-wrapper .swiper-slide a');
        if (brandLink) {
            const img = brandLink.querySelector('img');
            const brandName = img ? img.alt : 'Desconhecida';
            trackMarfeel('Marcas Header - ' + brandName);
        }
    });
    
    // checa se o paywall existe e se ele foi aberto, se sim, 
    // dispara o evento de visualização do paywall
    const paywall_marfeel = document.querySelector("#ip_abril");

    if(paywall_marfeel){
        let hasTracked = false;
        // Cria o observador
        const observer_paywall_marfeel = new MutationObserver(mutations => {
          mutations.forEach(mutation => {
            if (mutation.attributeName === "style") {
              const displayAtual = window.getComputedStyle(paywall_marfeel).display;
              
              if (displayAtual === "block" && !hasTracked) {
                hasTracked = true;
                if(typeof wp_paywall_vars !== "undefined"){
                  if(typeof wp_paywall_vars['tipo_paywall'] !== "undefined"){
                      /*
                      if(wp_paywall_vars['tipo_paywall'] === "closed"){
                          trackMarfeel("Paywall - Matéria Fechada");
                      }
                      if(wp_paywall_vars['tipo_paywall'] === "accounted"){
                          trackMarfeel("Paywall - Matéria Contabilizada");
                      }
                      */
                      trackMarfeel("Paywall - Bloqueio de Leitura");
                      observer_paywall_marfeel.disconnect();
                  }
                }
              }
            }
          });
        });
        
        // Configura o observador para monitorar mudanças nos atributos
        observer_paywall_marfeel.observe(paywall_marfeel, { attributes: true, attributeFilter: ["style"] });
    }

    // Detecção de elementos multimídia/interativos na página
    const mediaDetectors = [
        {
            name: 'Audima',
            selectors: ['script[src*="audima"]', '#audima-player', '.audima']
        },
        {
            name: 'Riddle',
            selectors: ['.riddle_target', 'script[src*="riddle.com"]', 'iframe[src*="riddle.com"]']
        },
        {
            name: 'Dailymotion',
            selectors: ['iframe[src*="dailymotion.com"]', 'script[src*="dmcdn.net"]']
        },
        {
            name: 'Web Stories',
            selectors: ['amp-story-player', 'a[href*="/web-stories/"]', '[data-webstories]']
        }
    ];

    mediaDetectors.forEach(({ name, selectors }) => {
        const found = selectors.some(sel => document.querySelector(sel));
        if (found) {
            trackMarfeel('Conteúdo - ' + name);
        }
    });
});

// esse código foi criado para ficar observando se algum evento do google é executado
// neste momento a gente faz a checagem e dispara o nosso evento se for um evento que queremos mapear
// Garante que o dataLayer existe
window.dataLayer = window.dataLayer || [];

// Salva o push original
const originalPush = dataLayer.push;

// Sobrescreve o push com uma lógica de verificação
dataLayer.push = function() {
    // Executa o push original para não quebrar o Google Analytics
    originalPush.apply(this, arguments);
    
    // Analisa o que foi enviado
    const eventData = arguments[0];
    
    if (eventData && eventData.event === 'begin_checkout' || eventData[1] === 'begin_checkout') {
        trackMarfeel("Checkout - Inicia a compra");
    }
    if (eventData && eventData.event === 'purchase' || eventData[1] === 'purchase') {
        let tipoPagMarfeel = "";
        const tipoPagText = document.querySelector(".tipo_pedido");
        
        if(tipoPagText){
            if(tipoPagText.innerText !== ""){
                tipoPagMarfeel = " - " + tipoPagText.innerText;
            }
        }
        trackMarfeel("Checkout - Purchase", { 
            meta: {
              produto: eventData[2].items[0].item_name,
              meio_pagamento: eventData[2].meio_pag_pedido || '',
              valor: eventData[2].value,
              voucher: eventData[2].coupon || '', 
            }
         });
    }
};