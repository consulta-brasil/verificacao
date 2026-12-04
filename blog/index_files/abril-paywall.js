var AbrilPaywall = (function () {
  var ShowPaywall = false;
  var tipoConteudo = null;
  var openGoogle = false;
  var openContent = false;
  var showPopupRewarded = false;
  var controlBackButton = true;
  var displayModalPayawall = false;
  var showNotice = false;
  var showAssineBtn = false;

  function init(flowPaywall = true) {
    if( !wp_paywall_vars.tipo_paywall || wp_paywall_vars.tipo_paywall =="opened" ){
      if (wp_paywall_vars.paywall_template !== "1") {
        openContentbyParam();
      }
      return;
    }
    console.log("PAYWALL INIT PARANS");
  }


  function receiveAutoLoginSwg(){
    console.log("ENTRA NO FLUXO NORMAL");
    getTipoConteudo(wp_paywall_vars.tipo_paywall);
  }

  function showOfferWpGlogal( label, pageIframe = "", pageClose = false, utm = "" ){
    if(getSurvey()){
      return;
    }
    console.log("SHOW PAYWALL GLOBAL");
    gaProductView();
    AbrilPaywall.showSkuNewOffer();
    const scrollHeightToBlock = 500;
    let indiceHistory = 0;

    $(document).ready( () => {
      $(document).scroll( function() {
        var scroll = $(document).scrollTop();
        if(scroll >= scrollHeightToBlock && AbrilPaywall.displayModalPayawall == false && AbrilPaywall.showNotice == false) {
          displayModalPayawall = true;
          AbrilPaywall.displayModalPayawall = true;
          console.log('mostra paywall');
          $('body').addClass('paywallBlocked');
          showNewPaywall();
          
          let paywall_custom = "N/A";
          if(document.getElementsByClassName("injected-paywall_banner").length > 0){
            paywall_custom = "Banner";
          }
          
          if(document.getElementsByClassName("injected-paywall_title").length > 0){
            paywall_custom = "Título e Texto";
          }
          
          AbrilLogin.sendMetricsGA( 'metric1', 'Paywall', 'Bloqueio de Leitura', label, paywall_custom );
          AbrilLogin.eventLabel = label;

          if( wp_paywall_vars.re_order == 'true' && wp_paywall_vars.rewarded_init==true && wp_paywall_vars.tipo_paywall == 'accounted' ){
            AbrilLogin.sendMetricsGA( 'metric1', 'Rewarded', 'Bloqueio de Leitura', label, paywall_custom );
            AbrilStorageMetadado.add("event", "exibe_paywall_rewarded");

            if( indiceHistory == 0 ){
              history.pushState(null , document.location.href, document.location.href );
              indiceHistory = indiceHistory + 1;
            }

            addEventListener("popstate", (event) => {
              if(AbrilPaywall.controlBackButton === true ){
                AbrilLogin.sendMetricsGA( 'metric1', 'Rewarded', 'Back History', label );
                $("#popupRewarded").css("display", "block");
                $('html, body').css({overflow: 'hidden', height: '100%'});
              }
            });
        
          }else{
            AbrilStorageMetadado.add("event", "exibe_paywall");
          }

          /* corrige logo SVG no Safari */
          var svg = document.getElementsByTagName('svg');
          Object.values(svg).forEach((item) => {
            item.style.display = 'none';
            setTimeout(() => {
              item.style.display = 'initial';
            }, 0);
          });
          /* corrige logo SVG no Safari */

        }
      });
    });

  }


   function showOfferWpGlogalInstantBlock( label, pageIframe = "", pageClose = false, utm = "" ){
    console.log("SHOW PAYWALL GLOBAL INSTANTANEO");
    $(document).ready( () => {
      if(displayModalPayawall == false) {
        displayModalPayawall = true;
        console.log('mostra paywall');
        $('body').addClass('paywallBlocked');
        showNewPaywall();
        AbrilLogin.sendMetricsGA( 'metric1', 'Paywall', 'Bloqueio de Leitura', label );
        AbrilLogin.eventLabel = label;
        if( wp_paywall_vars.re_order == 'true' && wp_paywall_vars.rewarded_init==true && wp_paywall_vars.tipo_paywall == 'accounted' ){
          AbrilLogin.sendMetricsGA( 'metric1', 'Rewarded', 'Bloqueio de Leitura', label );
          AbrilStorageMetadado.add("event", "exibe_paywall_rewarded");
        }else{
          AbrilStorageMetadado.add("event", "exibe_paywall");
        }

        /* corrige logo SVG no Safari */
        var svg = document.getElementsByTagName('svg');
        Object.values(svg).forEach((item) => {
          item.style.display = 'none';
          setTimeout(() => {
            item.style.display = 'initial';
          }, 0);
        });
      }
    });

  }


  function showOfferWpSupport( label, pageIframe = "", pageClose = false, utm = "" ){
    console.log("SHOW PAYWALL APOIO");
    $(document).ready( () => {
      $(document).scroll( function() {
        var scroll = $(document).scrollTop();
        if(scroll >= 900 && displayModalPayawall == false) {
          displayModalPayawall = true;
          $(".paywall-overlay").css("display", "block");
          $("body").css("overflow", "hidden");
          setTimeout(() => {
            $(".paywall-overlay").css("transform", "translateY(0px)");
          }, 1);
          AbrilLogin.sendMetricsGA( 'metric1', 'Paywall', 'Bloqueio de Leitura', label );
          AbrilLogin.eventLabel = label;
          if( wp_paywall_vars.re_order == 'true' && wp_paywall_vars.tipo_paywall == 'accounted' ){
            AbrilLogin.sendMetricsGA( 'metric1', 'Rewarded', 'Bloqueio de Leitura', label );
            AbrilStorageMetadado.add("event", "exibe_paywall_rewarded");
          }else{
            AbrilStorageMetadado.add("event", "exibe_paywall");
          }
        }
      });
    });
  }

  function showOfferWp( label, pageIframe = "", pageClose = false, utm = "", rewarded=false ){
    AbrilPaywall.showAssineBtn = true;
    if( getPartner() ){
      return;
    }

    AbrilPaywall.ShowPaywall = true;

    if (wp_paywall_vars.paywall_template !== "1") {
      if( openContentbyParam() == true ){
        return console.log("Abrir conteúdo");
      }
    }

    if(AbrilLogin.getCookie(AbrilLogin.sessionPrefix()) && wp_paywall_vars.tipo_paywall=="closed"){
      label = "Bloqueio autenticado";
    }
    
    AbrilLogin.eventLabel = label;
/*
    if(wp_paywall_vars.tipo_paywall != 'closed' && wp_paywall_vars.tipo_paywall != 'opened'){
      if(wp_paywall_vars.rewarded_init === true){
        AbrilRewarded.init();
      }
    }
*/
    if( wp_paywall_vars.paywall_template == "2" ){
      return showOfferWpSupport( label );
    }

    if( wp_paywall_vars.paywall_template == "3"){
      return showOfferWpGlogal( label );
    }

    if( wp_paywall_vars.paywall_template == "4"){
      return showOfferWpGlogalInstantBlock( label );
    }

    console.log("SHOW PAYWALL");
    if(  pageIframe != "login"){
      AbrilLogin.sendMetricsGA( 'metric1', 'Paywall', 'Bloqueio de Leitura', label );
      if( wp_paywall_vars.re_order == 'true' && wp_paywall_vars.rewarded_init==true && wp_paywall_vars.tipo_paywall == 'accounted' ){
        AbrilLogin.sendMetricsGA( 'metric1', 'Rewarded', 'Bloqueio de Leitura', label );
      }
      var obj = {
        action: 'setEventLabel',
        eventLabel: label
      }
      window.top.postMessage(obj,'*'); 
      
    }


    if(utm != ""){
      utm = "&" + utm;
    }

    try{
      abrAd.remove();
    } catch (e) {
      //AbrilLogin.sendMetricsGA( '' , 'Paywall Debug', 'Erro', 'Debug - Falha ao executar abrAd.remove()' );
    }

    var close_button = '';

    if(pageClose){
      var barra = ( pageIframe === "" ) ? '' : '/';
      close_button = barra + 'close_button';
    }

    if ($('#piano_offer').length === 0) {
      var div = $('<div></div>');
      div
      .attr('id', 'piano_offer')
      .css('width', '100%')
      .hide()
      .appendTo('BODY');
    }

    $('#piano_offer').removeAttr('style');
    $('#piano_offer').show();
    $('#piano_offer DIV').show();

    var screenWidth = $(window).width();
    var screenHeight = $(window).height();

    if ( $('.piano-offer-overlay').length === 0 ) {
      var pianoOfferOverlay = $('<div />').attr({'class':'piano-offer-overlay'});
      $(pianoOfferOverlay).insertBefore("#piano_offer");
    }

    $('.piano-offer-overlay').css('top',$(window).scrollTop()).css({'width':screenWidth, 'display':'block'});
    $('.piano-offer-overlay').height(screenHeight);

    if(window.document.body.clientWidth < 991) {
      document.querySelector('#piano_offer').style.width = '100%'
      document.querySelector('#piano_offer').style.height = '100vh'
    }

    $("#piano_offer").html(`<div class='tp-container-inner' style='height:100%;'><iframe src='/template-paywall/${pageIframe}${close_button}?v=2.0.19${utm}' width='100%' height='100%'></iframe></div>`);

    document.querySelector('#piano_offer').style.pointerEvents = 'auto'

    $('body').removeClass('enabledByPaywall').addClass('disabledByPaywall');

    var obj;
    let action = 'showOffer';

    if( wp_paywall_vars.tipo_paywall === "accounted" && pageIframe === "login"){
      action = 'LoginInitWP';
      eventLabel = label;
    }

  }

  function getPartner(){
    let queryString = window.location.search;
    let urlParams = new URLSearchParams(queryString);
    if( 
      ( urlParams.get('utm_source') == "terra_capa" || urlParams.get('utm_source') == "ig_capa")
       && 
       urlParams.get('utm_medium') == "referral" 
       && 
       urlParams.get('utm_campaign') == "home_parceiro"
    ){
      return true;
    }
    return false;
  }

  function openContentbyParam() {

    var query = location.search.substring(1);
    var vars = query.split("&");
    var utmS = false;
    var utmC = false;

    for ( var i = 0; i < vars.length; i++ ) {

      if ( 'oferta=true' == vars[i] || 'paywall=offer' == vars[i] ) {
        if (wp_paywall_vars.paywall_template == "3") {
          console.log('passei aqi');
          return window.location.href = "/ofertas/?url-retorno="+window.location.href+"&eventLabel=Bloqueio por parametro";
        }
        // return showOfferWp( "Bloqueio por parametro" );
      }

      if ( 'paywall=access' == vars[i] ) {
        if (wp_paywall_vars.paywall_template == "3") {
          return window.location.href = "/login/?url-retorno="+window.location.href+"&eventLabel=Bloqueio por parametro";
        }
      }

      if ( 'googlenews=true' == vars[i] ) {
        return true;
      }     
      if ( 'source=panel' == vars[i] ) {
        utmS = true;
      }
      if ( 'campaign=google_news' == vars[i] ) {
        utmC = true;
      } 

      if( utmS && utmC ){
        console.log("!!!!!ABRIR MATERIA!!!!!!");
        return true;
      }   

    }

    return false;

  }

  function signOut(){
    AbrilLogin.signOut();
  }

  function ofertaClickBloqueio(utm = ""){
    eventLabel = AbrilLogin.setEventLabel();
    ofertaClick(eventLabel, utm);
  }

  function ofertaClick(eventLabel = "", utm = ""){
    if( eventLabel !== "" ){
      AbrilLogin.sendMetricsGA( 'metric1', 'Paywall', 'Tela de ofertas', eventLabel );
    }
    return window.location.href = "/ofertas/?eventLabel="+eventLabel+"&"+"utm="+utm+"&url-retorno="+window.location.href;
  };

  function comprarOfertaBloqueio(productName, link) {
    eventLabelString = AbrilLogin.setEventLabel();
    comprarOferta(productName, link);
  }

  function comprarOferta(ofertaNome = "", link){

    let originString = window.location.href;
    let queryString = window.location.search;
    let urlParams = new URLSearchParams(queryString);

    if( (originString.indexOf("/ofertas/") >= 0 || originString.indexOf("/ofertas") >= 0) && urlParams.get('source') != "paywall"){
      console.log("Interrompe GA");
      return window.location.href = link;
    } else {

      gaTipoPaywall = wp_paywall_vars.tipo_paywall;
      gaEventLabelString = " ";
      gaAcao = "Tela de ofertas";

      if( ofertaNome != "" ){
        gaAcao = "Entrada no Fluxo de Pagamento";
      }

      if(  wp_paywall_vars.tipo_paywall =="opened" ){
        gaTipoPaywall = urlParams.get('tipo_paywall');
        gaEventLabel = urlParams.get('eventLabel');

        if( gaEventLabel && gaEventLabel != "" ){
          gaEventLabelString = " - " + gaEventLabel;
        }else{         
          gaEventLabelString = " - Acesso direto";
        }
      }

      if (!urlParams.get('eventLabel')) {
        gaEventLabelString = AbrilLogin.setEventLabel();
      } else {
        gaEventLabelString = urlParams.get('eventLabel');
      }
      let divisor = (ofertaNome == '') ? '' : " - ";
      let eventLabel = ofertaNome + divisor + gaEventLabelString;

      AbrilLogin.sendMetricsGA( 'metric3e', 'Paywall', gaAcao, eventLabel );

      addParam = "&";
      if(link.indexOf("?") < 0){
        addParam = "?";
      }
      return window.location.href = `${link}${addParam}eventLabel=${eventLabel}`;
    }

    

  }


  $('#ofertasByLogin, #ofertasAssineAgora').click(function(e){
    AbrilLogin.sendMetricsGA( 'metric3', 'Paywall', 'Tela de ofertas', 'Assine pela tela de login' );
  });
  
  $(".card-paywall-button").click(function(e){
    let link = $(".card-paywall-active").attr("data-buylink");
    let productName = $(".card-paywall-active .card-paywall-title").text();
    comprarOferta(productName, link);
  })
  
  // funcao que abre o bloqueio do paywall
  var showNewPaywallExecuteOnce = true;
  const showNewPaywall = () => {
  if (showNewPaywallExecuteOnce) {
    showNewPaywallExecuteOnce = false;
    AbrilCustomDimension.sendNavigationData();
    const ip_abril = document.getElementById('ip_abril');
    
    let section = document.getElementsByClassName("content")[0];
    if (section.classList.contains('content-share')) {
      section = document.getElementsByClassName("content")[1];
    }

    let firstParagraph;

    var skippableClass = document.getElementById("ip_abril");
    if (wp_paywall_vars.paywall_template == 4) {
      skippableClass = document.getElementById("ip_abril_instant");
      var contentToRemove  = document.getElementsByTagName('section')[0];
    }

    if ($("body").hasClass("single-special_post")) {
      if (skippableClass.classList.contains('skippable') == false) {
        const section = document.getElementsByClassName("content");
        $('.content').each(function( index ) {
          if (index > 0) {
            $('.content').remove();
          }
        });
      } else {
          var sectionDossie = document.getElementsByTagName("article")[0];
          Object.values(sectionDossie.children).forEach((element) => {
            if( wp_paywall_vars.paywall_template == "4" ) {
              element.style.display = 'none';
            } else {
              if (element.tagName == 'SECTION') {
                element.style.display = 'none';
              }
            }
          });
      }
    }

    if (AbrilLogin.getCookie(AbrilLogin.sessionPrefix()) == '') {
      $('#injected-paywall_info').css({'display':'block'});
      $('#injected-paywall_info_not_permission').css({'display':'none'});
    } else {
      $('#injected-paywall_info').css({'display':'none'});
    }

    Object.values(section.children).forEach((element) => {
      if (firstParagraph) {
        if (skippableClass.classList.contains('skippable') == false) {
          element.remove();
        } else {
          if (!$("body").hasClass("single-special_post")) {
            if (element.tagName !== 'SCRIPT') {
              element.style.display = 'none'
            }
          }
        }
      } else if (element.tagName === "P") {
        firstParagraph = element;
        const { innerText } = element;
        if (firstParagraph.innerText.length > 300) {
          if (skippableClass.classList.contains('skippable') == false) {
            firstParagraph.innerText = innerText.substring(0, 300) + '...';
          }
        }
      }
    });

    if ($("body").hasClass("single-receitas")) {
      firstParagraph = $('.content-container')[0];

      $('.widget-box').each(function( index ) {
        $('.widget-box')[index].style.display = 'none';
      });
      
      $('#fecharPaywall, #fecharPaywall2').click(function(e){
        $('.widget-box').each(function( index ) {
          $('.widget-box')[index].style.display = 'initial';
        });
      })

      $('.new-paywall-promotion-sign-abril-button.closeButton').click(function(e){
        $('.widget-box').each(function( index ) {
          $('.widget-box')[index].style.display = 'initial';
        });
      })

    }



    section.style.minHeight = 'auto';
    const article = document.getElementsByTagName('article')[0];

    scrollHeightToBlock = article.clientHeight;
    article.style = `height: ${article.clientHeight + 40}px;overflow: hidden;`;
    article.setAttribute('class', article.className + " no-ads");

    const scrolledPage = ((window.pageYOffset !== undefined) ? window.pageYOffset : (document.documentElement || document.body.parentNode || document.body).scrollTop);
    const firstParagraphLineHeight = 28;
    
    if( wp_paywall_vars.paywall_template == "4" ) {
      if (document.getElementById('outbrain_widget_0') !== null) {
        document.getElementById('outbrain_widget_0').remove();
      }
      // document.getElementById('outbrain_widget_1').setAttribute('data-src', injectedPaywall.url_outbrain);
      // document.getElementById('outbrain_widget_1').setAttribute('data-ob-template', injectedPaywall.brand_option_name);
      
      const ip_abril_instant = document.getElementById('ip_abril_instant');
      const newHeightContentPost = document.getElementsByClassName('article post')[0];
      ip_abril_instant.style.display = 'initial';
      ip_abril_instant.style.top = document.getElementsByTagName('header')[0].clientHeight+'px';

      if ($("body").hasClass("single-special_post")) {
        ip_abril_instant.style.top = '161px';
        const newHeightContentPostDossie = document.getElementsByClassName('special-post')[0];
        newHeightContentPostDossie.style.height = '1335px';
      } else {
        if (skippableClass.classList.contains('skippable') == false) {
          newHeightContentPost.style.height = '1352px';
        } else {
          document.getElementsByTagName('article')[0].style.height = '1300px';
          contentToRemove.style.height = '1300px';
          contentToRemove.style.display = 'none';
        }
      }

      if( screen.width <= 480 ) {
        var mobileHeight = document.getElementsByTagName('header')[0].clientHeight;
        ip_abril_instant.style.top = mobileHeight+'px';
        if (skippableClass.classList.contains('skippable') == false) {
          $('footer').remove();
        } else {
          $('footer')[0].style.display = 'none';
        }
      }

      if (skippableClass.classList.contains('skippable') == false) {
        ip_abril_instant.style.height = '1352px';
      }
    }

    if( wp_paywall_vars.paywall_template == "3" ){
      ip_abril.style.top = `${firstParagraph.getBoundingClientRect().top + scrolledPage + (firstParagraphLineHeight * 3) + 39}px`;
      ip_abril.style.display = 'initial';
      document.getElementsByTagName('footer')[0].style.display = 'none';

      if (skippableClass.classList.contains('skippable') == false) {
        firstParagraph.style.marginBottom = "0px";
        firstParagraph.outerHTML = `${firstParagraph.outerHTML}<p><a href='/ofertas?url-retorno=${window.location.href}'>Para acessar na integra clique aqui</a></p>`;
      }
      setTimeout(() => {
        ip_abril.style.transform = "translateY(0px)";
      }, 1);
    }
  
  }
};

function geraCoockieUltimaMateria(meterData ){

  let remainingViews = meterData.restantes;
  console.log('Matérias contabilizadas: ' + wp_paywall_vars.total_views_accounted);
  console.log('Matérias restantes: ' + remainingViews);

  if (remainingViews <= 1) {
    //gera cookie
    var d = '';
    d = new Date();
    d.setTime( d.getTime() + (1000*60*60*24*15));
    AbrilLogin.setCookie( 'AbrPaywallLastFree', true, d );
    console.log('Gerou coockie: AbrPaywallLastFree');
  }

  else if( remainingViews <= 0 ){
    // último
  }
  else {
    // último conteúdo
  }

}

function sendSurvey(linkSurvey){
  const surveyUrl = new URL(linkSurvey);
  
  if (!surveyUrl) {
    return;
  }

  const currentUrl = window.location.href;
  localStorage.setItem('returnUrlSurvey', currentUrl);
  window.location.href = linkSurvey;
}

function getSurvey(){
  // var urlLocalStorage = localStorage.getItem('returnUrlSurvey');
  var checkUrlRetorno = new URL(window.location.href);
  const searchParamsUrlRetorno = checkUrlRetorno.searchParams;
  const utmSourceValueUrlRetorno = searchParamsUrlRetorno.get('utm_source');
  console.log(utmSourceValueUrlRetorno)
  if (utmSourceValueUrlRetorno === 'conclusao_eleitos') {
    return true;
  }
  return false;
}

function OpenCardOferta(e){
  $('.card-paywall.card-paywall-active').removeClass('card-paywall-active');
  $(e).addClass('card-paywall-active');
  
  showSkuNewOffer();
  return true;
}

function showSkuNewOffer(){
  
  let offertActive = $(".card-paywall.card-paywall-active").attr('data-swg_sku');
  
  console.log(offertActive);
  $(".card-paywall-footer .card-paywall-or").css("display", "none");
  $(".card-paywall-footer .btn-offer-google").css("display", "none");
  if( offertActive !== ""){
    $(".card-paywall-footer .card-paywall-or").css("display", "inline-flex");
    $(".card-paywall-footer .btn-offer-google").css("display", "inline-flex");
    $(".btn-offer-google.swg-button-light").attr("data-swg-sku", offertActive);
  }
}

  return {
    logoutPaywall: signOut,
    init: init,
    showOfferWp: showOfferWp,
    comprarOferta: comprarOferta,
    ofertaClickBloqueio: ofertaClickBloqueio,
    comprarOfertaBloqueio: comprarOfertaBloqueio,
    ofertaClick: ofertaClick,
    openContent: openContent,
    ShowPaywall: ShowPaywall,
    displayModalPayawall: displayModalPayawall,
    showNotice: showNotice,
    geraCoockieUltimaMateria: geraCoockieUltimaMateria,
    showAssineBtn: showAssineBtn,
    showPopupRewarded: showPopupRewarded,
    controlBackButton: controlBackButton,
    sendSurvey: sendSurvey,
    OpenCardOferta: OpenCardOferta,
    showSkuNewOffer: showSkuNewOffer,
  };
})();

function signOut(){
 signOut2();
}

function showOfferWp(label, pageIframe = "", pageClose = false, utm = ""){
 return AbrilPaywall.showOfferWp(label, pageIframe, pageClose, utm );
}

AbrilPaywall.init();