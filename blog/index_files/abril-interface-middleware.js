var AbrilInterfaceMiddleware = (function () {


	function checkPermission(tipoConteudo = null){
		console.log("Checando permissao do usuario");
		console.log("para liberar conteudo " + tipoConteudo);

		// if(AbrilLogin.hash != ""){
		// 	console.log({AbrilLogin})
		// 	return checkMiddlewarePermission(AbrilLogin.hash, tipoConteudo);
		// }

		if(AbrilLogin.hash != ''){
			console.log("ABRIL LOGIN FALSE")
			return checkMiddlewarePermission(AbrilLogin.hash, tipoConteudo);
		}

		if(tipoConteudo == "closed"){
			label = "Bloqueio fechado";
		}
		if(tipoConteudo == "accounted"){
			label = "Bloqueio contabilizado";
		}
		console.log("label " + label);
		console.log("SEND PERMISSION FALSE");
		return sendPermission(false, label);

	}

	function sendPermission(permission, label = ""){
		//console.log("ENVIOU PERMISSION PARA LOGIN " + permission);
		//AbrilLogin.receivePermission(permission, label);
		//getPermission(permission, label);
		console.log("sendPermission - DEBUG -");
		return false;
	}


	function checkMiddlewarePermission(hash = null, tipoConteudo = null){
		console.log("checkMiddlewarePermission - DEBUG -");
		return;

	}	


	async function checkAccountedViews(){
		console.log("checkAccountedViews - DEBUG -");
		return;
	}

	function checkAccountedViewsPrivate(){
		console.log("checkAccountedViewsPrivate - DEBUG -");
		return;
	}


	function tryAutoLoginGoogle(hashGoogle){
		console.log("tryAutoLoginGoogle - DEBUG -");
		return;
	}	


	function setUserHashAnalytics() {
		console.log("setUserHashAnalytics - DEBUG -");
		return;
	}	


	function createCookieProductsUser(codes){
		console.log("CRIOU CODS USER " + codes);
		var d = '';
		d = new Date(); 
		d.setTime(d.getTime() + (365*24*60*60*1000));
		AbrilLogin.setCookie( 'AbrilProductsUser', codes, d );
		AbrilLogin.hideButtons();
	}	

	function getUserAbril(){
		console.log("getUserAbril - DEBUG -");
		return;
	}

	function sendUserAbril(data){
		AbrilLogin.receiveUserAbril(data);
	}

	function setMetadataProdcts(hash){
		console.log("setMetadataProdcts - DEBUG -");
		return;
	}	


	function relateTails() {
		console.log("relateTails - DEBUG -");
		return;
	}


	function relateTailsAmp() {
		console.log("relateTailsAmp - DEBUG -");
		return;
	}	


	function loginAmp() {
		console.log("loginAmp - DEBUG -");
		return;
	}		

	function renewSupport(urlRetorno = ""){
		console.log("loginAmp - DEBUG -");
		return;
	}

	function returnContent() {
		var skippableClass = $('#ip_abril');
		if (wp_paywall_vars.paywall_template == 4) {
			skippableClass = $('#ip_abril_instant');
		}
		
		if (AbrilLogin.eventLabel != '') {
			AbrilLogin.sendMetricsGA( '', 'Paywall', ' Desbloqueio pelo usuário', AbrilLogin.eventLabel )
		}

		skippableClass.hide();

		if (!$("body").hasClass("single-special_post")) {
			document.getElementsByTagName('section')[0].style.display = 'block';
			document.getElementsByTagName('article')[0].style.height = 'auto';
			document.getElementsByTagName('section')[0].style.height = 'auto';
			Object.values(document.getElementsByClassName("content")[0].children).forEach((element) => {
				if (element.tagName !== 'SCRIPT') {
					element.style.display = 'block'
				}
			});
		}

		if ($("body").hasClass("single-special_post")) {
			document.getElementsByTagName('article')[0].style.display = 'block';
			document.getElementsByClassName('special-post')[0].style.height = 'auto';
			var sectionDossie = document.getElementsByTagName("article")[0];
			Object.values(sectionDossie.children).forEach((element, i) => {
				if (element.classList.contains('post')) {
					element.style.display = 'flex';	
				} else {
					element.style.display = 'initial';
				}
				
			});
		}
		document.getElementsByTagName('footer')[0].style.display = 'block';
	}

	function clearAccounted() {
		
		
			postUrl = "https://us-central1-abril-id-testes-1528223718961.cloudfunctions.net/addMessageSkp/clearMetering";
			if( 'sandbox' === assine_environment[0] ){
				postUrl = "https://us-central1-abril-id-homolog.cloudfunctions.net/addMessageSkp/clearMetering";
			}
		

		$.ajax({
			url: postUrl,
			type: 'post',
			data: { "codTipoIdentificador" : "gaId", "action" : "clear", "rid" : AbrilLogin.getUnicId(), "marca" : `${paywall_brand}` }
		})
		.done((data) => {
			AbrilInterfaceMiddleware.returnContent();
		});
	}

	return {
		checkPermission: checkPermission,
		setMetadataProdcts: setMetadataProdcts,
		checkAccountedViews: checkAccountedViews,
		relateTails: relateTails,
		setUserHashAnalytics: setUserHashAnalytics,
		getUserAbril: getUserAbril,
		tryAutoLoginGoogle: tryAutoLoginGoogle,
		relateTailsAmp: relateTailsAmp,
		loginAmp: loginAmp,
		checkAccountedViewsPrivate: checkAccountedViewsPrivate,
		renewSupport: renewSupport,
		clearAccounted: clearAccounted,
		returnContent: returnContent
	};


})();