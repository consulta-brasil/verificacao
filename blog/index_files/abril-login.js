var AbrilLogin = (function () {
	var logado = false;
	var hash = "";
	var showPaywall = true;
	var isGaCreated = false;
	var browserIncognito = false;
	var assine_environment = "production";

	var assineUrl = 'https://www.assine.abril.com.br/';
	var isLoadedGa = false;
	var eventLabel = '';
	var openContent = false;
	var isUnicId = false;


	function login(hash,flowPaywall = true) {
		logado = true;
		var d = '';
		d = new Date();
		d.setTime(d.getTime() + (365*24*60*60*1000));
		setCookie('AbrilUser', hash, d);
		AbrilInterfaceMiddleware.setUserHashAnalytics();
		AbrilInterfaceMiddleware.setMetadataProdcts(hash);
		setUserName();
		isGaLoaded(AbrilInterfaceMiddleware.relateTails);
		$(".piano-notice").css("display","none");
		AbrilLogin.atualizaTelas();
	}

	function deslogar() {
		logado = false;
		AbrilPaywall.init();
		return logado;
	}

	function logoutPaywall(reload = true) {
		deleteCookie('AbrilUser');
		deleteCookie('TPUserRef');
		deleteCookie('CheckSyncPiano');
		deleteCookie('userAbrilLogged');
		deleteCookie('AbrilProductsUser');
		deleteCookie('userHashAnalytics')
		deleteCookie('userIdMetricGA');
		deleteCookie('userCodAssine');
		deleteCookie('abrilDataUser');
		deleteCookie('AbrilSwgSleepMonth');
		deleteCookie('_ga');
		deleteCookie('_gid');
		deleteCookie('amp-access');
		atualizaTelas();

		if (reload) {
			location.reload();
		}
		
	}		

	async function checaUsuarioLogado(origen = "") {
		return await getAbrUserCrypt();
	}


	function sendPermission(permission){
		AbrilPaywall.receivePermission(permission);
	}
	
	function hideButtons(){}
	
	function atualizaTelas(){}

	async function getAbrUserCrypt() {
		return getCookie(AbrilLogin.sessionPrefix());
	}

	function getCookie(cname, cpar) {
		var name = cname + "=";
		var ca = document.cookie.split(';');
		for(var i = 0; i <ca.length; i++) {
			var c = ca[i];
			while (c.charAt(0)==' ') {
				c = c.substring(1);
			}
			if (c.indexOf(name) == 0 && cpar == undefined) {
				return c.substring(name.length,c.length);
			}
			if (c.indexOf(name) == 0 && cpar) {
				var arr = [];
				str = c.substring(name.length,c.length);
				str = str.split(":");
				for(var j=0; j<str.length; j++) {
					a = str[j].split("=");
					arr[a[0]] = a[1];
				}

				if(arr[cpar]) {
					return arr[cpar];
				}
			}
		}
		return "";
	}

	function setCookie(cname, value, date) {
		//console.log('atualizando ' + cname);
		var expires = '';
		if(date) {
			var d = date;
			expires = "expires="+ d.toUTCString();
		}
		document.cookie = cname+"="+value+";" + expires + ";domain=.abril.com.br;path=/";
	}

	function createCookieProductsUser(codes){
		var d = '';
		d = new Date();
		d.setTime( d.getTime() + (1000*60*60*24*3)) ; 
		setCookie( 'AbrilProductsUser', codes, d );
		hideButtons();
	}	

	function resetSyncCookie() {
		deleteCookie('CheckSyncPiano');
		deleteCookie('AbrilProductsUser');
		location.reload();
	}	


	function deleteCookie(cname){
		document.cookie = cname + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;domain=.abril.com.br;path=/";
		document.cookie = cname + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT";
	}

	function cookieGaBrand(value){
		var d = '';
		d = new Date();
		d.setTime(d.getTime() + (1000 * 60 * 60 * 24 * 60));
		setCookie('gaId_' + wp_paywall_vars.paywall_brand, value, d);
	}	

	function persistId(){
		localStorage.setItem('abrilUserId', gaGlobal.vid);
	}

	function getUnicId(){
		if(localStorage.getItem('abrilUserId')) {
			console.log("getUnicId: "+ localStorage.getItem('abrilUserId'));
		  return localStorage.getItem('abrilUserId');
		} 
		console.log("getUnicId: "+ localStorage.getItem('abrilUserId'));
		return false;
	}	

	function checkUnicId(){
		if(localStorage.getItem('abrilUserId')) {
			console.log("checkUnicId: "+ localStorage.getItem('abrilUserId'));
		  return true;
		} 
		console.log("checkUnicId: "+ localStorage.getItem('abrilUserId'));
		return false;
	}	
	
	function isGaLoaded(callback , origem = ""){
		if( checkUnicId() ){
			AbrilLogin.isUnicId = true;
			AbrilLogin.isLoadedGa = true;
			cookieGaBrand(localStorage.getItem('abrilUserId'));
			if(!callback){return;}
			callback();
			return;
		}

		if(typeof gtag !== 'undefined') {

			gtag('get', customData.id_ga4 , 'client_id', (clientId)=> {
					AbrilLogin.isUnicId = true;
				    AbrilLogin.isLoadedGa = true;
				    cookieGaBrand(clientId);
				    persistId();
			})

		}

		if (AbrilLogin.isLoadedGa === true ) {
			console.log("GTAG EXECUTOU CALLBACK");
			if(!callback){return;}
			callback();
		} else {
			setTimeout(function (e) {
				console.log("RECHAMOU GTAG " + origem);
				AbrilLogin.isGaLoaded(callback);
			}, 1000);
		}
	}	

	function sendMetricsGA( metric, eventCategory, eventAction, eventLabel, ga4_custom = false ) {
		if( eventAction=="Login Efetuado" ){
			return;
		}

		if(typeOfMethodCompare(wp_paywall_vars) === 'undefined'){
			setTimeout(function(e){
				sendMetricsGA( metric, eventCategory, eventAction, eventLabel )	;
			}, 1000);
		} else {

			if ( isGaCreated === false ) {
				methodTagConfig(wp_paywall_vars.id_analytics_brand, '_ga'+paywall_brand, 'abril.com.br');
				isGaCreated = true;
			}
			
			ga_event_data = {
				"category": eventCategory,
				"action": eventAction,
				"label": eventLabel,
				"metric": metric,
				
			}
			
			if( ga4_custom ){
				ga_event_data["dimensionsGA4"] = {
					"paywall_custom": ga4_custom
				}
			}
			gaSendEvent(ga_event_data);
		}
	}	


	function setUserNameMenu(){
		var div = document.getElementById("userName");
		if ( div !== null ) {         
			div.innerText = 'Olá, ' + '' + getCookie('userAbrilLogged');
		}
		$('.sidebarMenu li:eq(1) a').hide();
		$('.sidebarMenu li:eq(2) a').text('Sair').attr('onclick','bars.signOut()').css({'text-align': 'right','margin-top': '-32px','padding-bottom': '40px'});
	}


	function setUserName() {

		var c_name = "CheckSyncPiano";
		var cookie = getCookie(c_name);

		if(cookie){
			setUserNameMenu();
			AbrilLogin.atualizaTelas();
		} else {
			AbrilInterfaceMiddleware.getUserAbril();
		}

	}	

	function base64EncodeUnicode(str) {

		utf8Bytes = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function(match, p1) {
			return String.fromCharCode('0x' + p1);
		});

		return btoa(utf8Bytes);
	}

	function base64DecodeUnicode(str) {

		percentEncodedStr = atob(str).split('').map(function(c) {
			return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
		}).join('');

		return decodeURIComponent(percentEncodedStr);
	}

	function receiveUserAbril(data){

		var obj = {
			action: 'dataUserLogged',
			data: data
		}
		window.top.postMessage(obj, "*");

		if(data.firstName !== 'undefined') {
			var d = new Date();
			d.setTime(d.getTime() + (1*24*60*60*1000));
			var y = new Date();
			y.setTime(y.getTime() + (365*24*60*60*1000));
			var firstName = data.firstName.split(" ");
			firstName = firstName[0].toLowerCase();
			firstName = firstName.charAt(0).toUpperCase() + firstName.slice(1);
			setCookie("CheckSyncPiano", data.message, d);
			setCookie("userIdMetricGA", data.fullName, y);
			setCookie("userAbrilLogged",  data.firstName, y);
			setCookie("userCodAssine", data.userCodAssine, y);

		}
		setUserNameMenu();

	}


	function isPrivateMode() {
		return new Promise(function detect(resolve) {
			const yes = function () {
				resolve(true);
		}; // is in private mode
		const not = function () {
			resolve(false);
		}; // not in private mode

		function detectChromeOpera() {

			const isChromeOpera =
			/(?=.*(opera|chrome)).*/i.test(navigator.userAgent) &&
			navigator.storage &&
			navigator.storage.estimate;
			if (isChromeOpera) {
				navigator.storage.estimate().then(function (data) {
					return data.quota < 120000000 ? yes() : not();
				});
			}
			return !!isChromeOpera;
		}

		function detectFirefox() {
			const isMozillaFirefox =
			'MozAppearance' in document.documentElement.style;
			if (isMozillaFirefox) {
				if (indexedDB == null) yes();
				else {
					const db = indexedDB.open('inPrivate');
					db.onsuccess = not;
					db.onerror = yes;
				}
			}
			return isMozillaFirefox;
		}

		function detectSafari() {
			const isSafari = navigator.userAgent.match(
				/Version\/([0-9\._]+).*Safari/,
				);
			if (isSafari) {
				const testLocalStorage = function () {
					try {
						if (localStorage.length) not();
						else {
							localStorage.setItem('inPrivate', '0');
							localStorage.removeItem('inPrivate');
							not();
						}
					} catch (_) {
						// Safari only enables cookie in private mode
						// if cookie is disabled, then all client side storage is disabled
						// if all client side storage is disabled, then there is no point
						// in using private mode
						navigator.cookieEnabled ? yes() : not();
					}
					return true;
				};

				const version = parseInt(isSafari[1], 10);
				if (version < 11) return testLocalStorage();
				try {
					window.openDatabase(null, null, null, null);
					not();
				} catch (_) {
					yes();
				}
			}
			return !!isSafari;
		}

		function detectEdgeIE10() {
			const isEdgeIE10 =
			!window.indexedDB && (window.PointerEvent || window.MSPointerEvent);
			if (isEdgeIE10) yes();
			return !!isEdgeIE10;
		}

		// when a browser is detected, it runs tests for that browser
		// and skips pointless testing for other browsers.
		if (detectChromeOpera()) return;
		if (detectFirefox()) return;
		if (detectSafari()) return;
		if (detectEdgeIE10()) return;

		// default navigation mode
		return not();
	});
	}	

	function receivePermissionPrivate(permissao, label = ""){

		if(permissao){
			return;
		}

	}

	function setSwg(){
		if ( wp_paywall_vars.is_swg_activated === '1' ) {
			//AbrilSwg.startSwG();
		} 
	}	

	async function checkPermission(tipo_paywall) {

		if(tipo_paywall == "closed"){
			return  AbrilInterfaceMiddleware.checkPermission("closed");
		}
		
		if(tipo_paywall == "accounted"){

			const res = await AbrilLogin.checaUsuarioLogado();

			if( res == "" || typeof res === 'undefined' ){

				return AbrilInterfaceMiddleware.checkAccountedViews();

			}
			
		}   

	} 	

	function hiddeOfferWp(){
		$('body').removeClass('enabledByPaywall').removeClass('disabledByPaywall');
		$('body').removeClass('enabledByPaywall').removeClass('menuOpen');
		$('.piano-offer-overlay').css({'display':'none'});
		$('#piano_offer').hide();
	}	

	function receiveAccounted(accountedMeterData){
		AbrilPaywall.showAssineBtn = true;
		console.log("showAssineBtn: " + AbrilPaywall.showAssineBtn);
		AbrilCustomDimension.sendNavigationData();
		if (accountedMeterData.visitada === true) {
			try {
				window.loadFundingChoicesScript();
			} catch (error) {
				console.error('Error starting ad block detection:', error);
			}
			return '';
		} else if (accountedMeterData.restantes >= 0) {
			try {
				window.loadFundingChoicesScript();
			} catch (error) {
				console.error('Error starting ad block detection:', error);
			}
			return AbrilPaywall.geraCoockieUltimaMateria(accountedMeterData);
		} else {
			return AbrilPaywall.showOfferWp( "Bloqueio contabilizado" );
		}
	}	

	function ForceShowPaywall() {

		if (wp_paywall_vars.paywall_template !== "1") {
			return;
		}


		var query = location.search.substring(1);
		var vars = query.split("&");
		var utmS = false;
		var utmC = false;

		for ( var i = 0; i < vars.length; i++ ) {
			if ( 'login=true' == vars[i] || 'paywall=access' == vars[i] ) {
				return AbrilPaywall.showOfferWp( "Tela de login por parametro", "login" );
			}
			if ( 'oferta=true' == vars[i] || 'paywall=offer' == vars[i] ) {
				return AbrilPaywall.showOfferWp( "Bloqueio por parametro" );
			}
			if ( 'googlenews=true' == vars[i] ) {
				return openGoogle = true;
			}     
			if ( 'source=panel' == vars[i] ) {
				utmS = true;
			}
			if ( 'campaign=google_news' == vars[i] ) {
				utmC = true;
			}	

			if( utmS && utmC ){

				return openContent = true;
			}		

		}

	}	

	function redirectPageOrigin(urlRetorno){
		window.location.href = urlRetorno ;
	}

	async function init( listeners = false, currentUser = false){

		if( listeners ){
			activeListeners();
		}

		setSwg();
		
	}

	function activeListeners(){
		if ( 'production' === assine_environment ) {
			assineUrl = 'https://www.assine.abril.com.br/';
		} else {
			assineUrl = 'https://homolog-assine.abril.com.br/';
		}			

		var eventLabel = paywall_brand;
		window.addEventListener( "message",
			function (e) {

				if (e.data.asi_piano) {
					login(e.data.asi_piano);
				}

				let queryString = window.location.search;
				let urlParams = new URLSearchParams(queryString);
				urlParams.get('url-retorno') ? urlRetornoLogin = urlParams.get('url-retorno') : urlRetornoLogin = "";

				if ( wp_paywall_vars.paywall_template !== "1" ) {

					urlParams.get('eventLabel') ? eventLabel = urlParams.get('eventLabel') : eventLabel = "";

					if ( !urlRetornoLogin ) {
						urlRetornoLogin = window.location.origin;
					}

				}
				
				switch(e.data.action) {
					case 'sendCheckoutToTop':
					document.querySelector('#piano_offer').scrollTo(0,0);
					break;

					case 'checkoutSucess':
					sendMetricsGA( 'metric7', 'Paywall', 'Pagamento Efetuado', eventLabel );
					
					logoutPaywall(false);
					break;					

					case 'setEventLabel':
					if( typeof e.data.eventLabel != "undefined" && e.data.eventLabel != '' ){
						if( eventLabel == paywall_brand){
							eventLabel = e.data.eventLabel;
						}else{
							eventLabel = e.data.eventLabel + ' - ' + eventLabel;
						}
						
					}
					break;

					case 'initSubscribeGoogle':
					if(window.document.body.clientWidth >= 812) {
						var paywallContent = $('#piano_offer .tp-container-inner').height();

					}
					var realPianoIframe = document.querySelector('#piano_offer .tp-container-inner > iframe:first-child').contentWindow;
					var obj = {
						action: 'settingsSubscribeGoogle',
						values: googleMarkup
					}
					realPianoIframe.postMessage(obj,'*');
					break;

					/*
					case 'openSWGBuyFlow':
					if(window.location.href.indexOf("/ofertas/") > 0 || window.location.href.indexOf("/ofertas") > 0) {
						eventLabel = 'Tela de ofertas';
					} else {
						eventLabel = setEventLabel();
					}					
					console.log('aqui');
					AbrilSwg.swgBuyFlow( e.data.value , assineUrl, eventLabel );
					break;
					*/

					case 'LoginPicpaySuccess':

					break;

					case 'showOffer':
					if( typeof e.data.eventLabel != "undefined" && e.data.eventLabel != "" ){
						eventLabel = e.data.eventLabel;
					}
					if(getCookie(AbrilLogin.sessionPrefix()) && tipo_paywall=="closed"){
						eventLabel = "Bloqueio autenticado";
					}
					sendMetricsGA( 'metric1', 'Paywall', 'Bloqueio de Leitura', eventLabel );
					break;

					case 'LoginInit':
					case 'LoginPicpayInit':
					case 'LoginGoogleInit':
					if(urlRetornoLogin.match(/\/ofertas/)){
						eventLabel = "Login pela tela de ofertas";
					}					
					sendMetricsGA( 'metric11', 'Paywall', 'Entrada no fluxo de Login', eventLabel );
					break;

					case 'LoginInitWP':
					sendMetricsGA( 'metric13', 'Paywall', 'Entrada na tela de Login', eventLabel );
					break;

					case 'logoutPaywall':
					bars.signOut();
					break;

					case 'custom':
					sendMetricsGA( 'metric12', e.data.eventCategory, e.data.eventAction, e.data.eventLabel );
					break;

					case 'resetSyncCookie':
					resetSyncCookie();
					break;

					case 'close':
					break;

					case 'CheckoutInitPaywallClick':
					sendMetricsGA( 'metric3b', 'Paywall', 'Entrada no Fluxo de Pagamento', eventLabel );
					break;

					case 'CheckoutTesteABClick':
					sendMetricsGA( 'metric4', 'Paywall', 'Avanço Exibição de Preço A/B', eventLabel );
					break;

					case 'CheckoutFacebookLoginSuccess':
					case 'CheckoutLoginSuccess':
					case 'CheckoutPadraoLoginSuccess':
					case 'CheckoutPicpaySuccess':
					sendMetricsGA( 'metric5', 'Paywall', 'Login via fluxo de pagamento', eventLabel );
					window.location.reload(true);
					break;

					case 'CheckoutCadastroSuccess':
					case 'CheckoutPadraoCadastroSuccess':
					sendMetricsGA( 'metric6', 'Paywall', 'Cadastro Efetuado', eventLabel );
					break;

					case 'CheckoutPagamentoSuccess':
					case 'CheckoutPadraoPagamentoSuccess':
					sendMetricsGA( 'metric7', 'Paywall', 'Pagamento Efetuado', eventLabel );
					break;

					case 'showLeadIn':
					sendMetricsGA( 'metric8', 'Paywall', 'Bloqueio Lead In', eventLabel );
					break;

					case 'resizePaywallModal':
					if (typeof newModal == 'undefined') {
						$('#piano_offer').css('top','0').css('left','0');
						$('#piano_offer').css('width','100%').css('height','100%');
					}
					break;

					case 'closePaywallModal':
					if ( location.href.indexOf('/assinatura/') !== -1) {
						location.href = location.origin;
					}
					$('#piano_offer').css('display','none');
					$('.piano-offer-overlay').css('display','none');
					$('body').attr('style','');
					break;

					case 'modalToFullscreen':
					$('#piano_offer').addClass('fullscreen');
					break;

				}

			}
			);


}

function setEventLabel(){
	eventLabel = "Bloqueio contabilizado"
	if (AbrilLogin.getCookie(AbrilLogin.sessionPrefix()) !== '') {
		eventLabel = "Bloqueio autenticado";
	} else if (wp_paywall_vars.tipo_paywall == "closed") {
		eventLabel = "Bloqueio fechado";
	}

	if(window.location.href.indexOf("/ofertas/") > 0 || window.location.href.indexOf("/ofertas") > 0){
		let originString = window.location.href;
		let queryString = window.location.search;
		let urlParams = new URLSearchParams(queryString);
		eventLabel = urlParams.get('eventLabel');
		if (!urlParams.get('eventLabel')) {
			eventLabel = "Acesso direto";
		}
	}					

	return eventLabel;
}

function loginClickBloqueio(utm = "", vivo=false) {
	eventLabel = setEventLabel();
	loginClick(eventLabel, utm, vivo);
}

function loginClick(eventLabel = "", utm = "", vivo=false) {

	var page = 'login';
	var labelVivo = '';
	if(vivo==true){
		page = 'login-vivo-fibra';
		labelVivo = ' - Vivo';
	}

	if (wp_paywall_vars.paywall_template == "1") {
		sendMetricsGA( 'metric1', 'Paywall', 'Entrada na tela de Login', 'Tela de login pelo site' );
		
		var obj = {
			action: 'setEventLabel',
			eventLabel: "Tela de login pelo site"
		}
		window.top.postMessage(obj,'*'); 

		return AbrilPaywall.showOfferWp( "Entrada na tela de Login", "login" );
	} else {
		if( eventLabel !== "" ){
			sendMetricsGA( 'metric1', 'Paywall', 'Entrada na tela de Login' + labelVivo, eventLabel );
		}

		let uRetorno = window.location.href;
		return window.location.href = "/"+page+"/?eventLabel="+eventLabel+"&"+utm+"&url-retorno="+encodeURIComponent(uRetorno);
	}
};

async function initPaywall() {

		await AbrilLogin.init(true)	;
}

function sessionPrefix(){
	let prefix_amb = "";
	
	if(typeof assine_environment[0] !== 'undefined'){
		if(assine_environment[0] === 'sandbox'){
			prefix_amb = "homolog_";
		}
	}
	return prefix_amb + 'session';
} 


return {
	deslogar: deslogar,
	checaUsuarioLogado: checaUsuarioLogado,
	init: init,
	logado: logado,
	login: login,
	showPaywall: showPaywall,
	logoutPaywall: logoutPaywall,
	sendMetricsGA: sendMetricsGA,
	isGaLoaded: isGaLoaded,
	isUnicId: isUnicId,
	getUnicId: getUnicId,
	getAbrUserCrypt: getAbrUserCrypt,
	setEventLabel: setEventLabel,
	hideButtons: hideButtons,
	getCookie: getCookie,
	setCookie: setCookie,
	isPrivateMode: isPrivateMode,
	atualizaTelas: atualizaTelas,
	receiveUserAbril: receiveUserAbril,
	setUserName: setUserName,
	isLoadedGa: isLoadedGa,
	hiddeOfferWp: hiddeOfferWp,
	receiveAccounted: receiveAccounted,
	receivePermissionPrivate: receivePermissionPrivate,
	eventLabel: eventLabel,
	loginClick: loginClick,
	loginClickBloqueio: loginClickBloqueio,
	initPaywall,
	sessionPrefix: sessionPrefix,
};
})();
AbrilLogin.init(true);








