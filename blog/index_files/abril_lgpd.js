var initLgpd = (function () {
    var cookieLGPDName = 'abril_LGPD'
    var endPointFirebase = 'https://us-central1-abril-id-testes-1528223718961.cloudfunctions.net/lgpdBq'
    let atual_lgpd_version = lgpd_version;
    if( atual_lgpd_version == 'undefined' || typeof atual_lgpd_version == undefined){
        atual_lgpd_version == '';
    }
    var unicIdLgpd = undefined;

    if ('undefined' !== typeof assine_environment) {
        if (assine_environment[0] == 'sandbox') {
            endPointFirebase = 'https://us-central1-abril-id-homolog.cloudfunctions.net/lgpdBq'
        }
    }

    function getCookieLGPD(cname, cpar) {
        var name = cname + '='
        var ca = document.cookie.split(';')
        for (var i = 0; i < ca.length; i++) {
            var c = ca[i]
            while (c.charAt(0) == ' ') {
                c = c.substring(1)
            }
            if (c.indexOf(name) == 0 && cpar == undefined) {
                return c.substring(name.length, c.length)
            }
            if (c.indexOf(name) == 0 && cpar) {
                var arr = []
                str = c.substring(name.length, c.length)
                str = str.split(':')
                for (var j = 0; j < str.length; j++) {
                    a = str[j].split('=')
                    arr[a[0]] = a[1]
                }

                if (arr[cpar]) {
                    return arr[cpar]
                }
            }
        }
        return ''
    }

    function criarCookieLGPD(aceite) {
        var m = new Date()
        m.setTime(m.getTime() + 365 * 24 * 60 * 60 * 1000)
        var expiresLGPD = 'expires=' + m.toUTCString()
        var cvalueLGPD = aceite
        console.log('Criar LGPD')
        document.cookie =
            cookieLGPDName + '=' + cvalueLGPD + ';' + expiresLGPD + ';domain=' + window.location.host + ';path=/'
    }

    function getStorageLGPD(cname) {
        let lgpd_local = localStorage.getItem(cname);
        if( lgpd_local ){
            if( lgpd_local = JSON.parse(lgpd_local) ){
                return lgpd_local;
            }  
        }
        return false;
    }      

    function criarStorageLGPD(aceite){
        localStorage.setItem(cookieLGPDName,`{"aceite":${aceite},"versao":"${atual_lgpd_version}"}`);
    }

    function lgpdStorageData( callback = null){
        return callback();
    }

    function showModalLGPD( aceiteLGPD ) {
console.log( " CHECKA LGPD " , aceiteLGPD );
        if( aceiteLGPD.aceite == true && aceiteLGPD.versao == atual_lgpd_version ){
            return;
        }

        $(window).one('scroll', function () {
            console.log("TENTA EXIBIR MODAL LGPD");
            $('body').append(`
                <div class="LGPD-notice">
                    <div class="LGPD-center">
                        <div id="LGPD-desktop" class="LGPD-mensagem">
                            <span>Este site utiliza cookies e tecnologias semelhantes para personalizar publicidade e recomendar conteúdo de seu interesse. Ao navegar em nosso serviço você aceita tal monitoramento. Para mais informaçōes leia nossa <a href="https://abril.com.br/politica-de-privacidade/" rel="noopener" target="_blank" >Política de Privacidade</a></span>
                        </div>
                        <div class="LGPD-fechaCOntabilizadoRodape">
                            <a id="aceitoLGPD">
                                <span class="LGPD-aceito">CIENTE</span> 
                            </a>
                        </div>
                    </div>
                </div>
            `)

              $('#aceitoLGPD').click(function (e) {
                $('.LGPD-notice').css('display', 'none');
                  lgpdStorageData(() => {
                    setTimeout(() => {
                        console.log("##### INP 1 #####");
                        initLgpd.criarCookieLGPD(true);
                        initLgpd.criarStorageLGPD(true);
                        initLgpd.postMetaLGPDFirebase(true);
                    }, 0);
                  });

            })

            $('#NaoAceitoLGPD').click(function (e) {
                $('.LGPD-notice').css('display', 'none')
                criarCookieLGPD(false);
                criarStorageLGPD(false);
                //postMetaLGPD(false);
                if (typeof wp_paywall_vars !== 'undefined') {
                    if (wp_paywall_vars.dados_de_contabilizacao > 1) {
                        postMetaLGPDFirebase(false)
                    }
                }
            })
        })
    }

    async function postMetaLGPDFirebase(aceite) {
        
            let codIdentificador = unicIdLgpd
            let codTipoIdentificador = 'gaId';
            let crm = getCrm();

            if( crm !== null ){
            codTipoIdentificador = 'crm';
            codIdentificador = crm;
            }        

            if ( (codIdentificador == '' || typeof codIdentificador == 'undefined' || codIdentificador == null) && crm == null) {
            return;
            }

            let postUrl = endPointFirebase

            $.ajax({
                url: postUrl,
                type: 'post',
                data: {
                    codTipoIdentificador: codTipoIdentificador,
                    codIdentificador: codIdentificador,
                    lgpdMarca: `${lgpd_brand}`,
                    concordou: `${aceite}`,
                    versao: `${atual_lgpd_version}`,
                },
                dataType: 'json',
                async: true,
                success: function (data) {},
            })

            return;
    }

    function isGaLoaded(callback) {
        var isLoaded = false

        if (typeof unicIdLgpd !== 'undefined') {
            if (unicIdLgpd !== '') {
                isLoaded = true
            }
        }

        if (isLoaded === true) {
            callback()
        } else {
            setTimeout(function (e) {
                isGaLoaded(callback)
            }, 1000)
        }
    }

    function getCrm(){

      if(localStorage.getItem("abrilAssetsUser") !== null){
          abrilAssetsUser = JSON.parse(localStorage.getItem("abrilAssetsUser"));
          crm = abrilAssetsUser.crm
          if( crm !== null && crm !== '' && typeof crm !== 'undefined' ){
              return crm;
          }
      }
      return null;

    }    

    function init() {

    if (AbrilCustomDimension.checkUnicIdGlobal()) {
        unicIdLgpd = AbrilCustomDimension.getUnicIdGlobal()
    } else {
        AbrilCustomDimension.persistIdGlobal()
        unicIdLgpd = AbrilCustomDimension.getUnicIdGlobal()
    }   

    var aceiteLGPD = getStorageLGPD(cookieLGPDName);
        console.log('Achou cookie LGPD');
        showModalLGPD(aceiteLGPD); 
    }

    if (window.innerWidth < 991) {
        var lgpdInterval = setInterval(function () {
            var count = 0
            if (count === 20) {
                clearInterval(lgpdInterval)
            }
        }, 100)
    }

  return {
    init: init,
    getStorageLGPD: getStorageLGPD,
    cookieLGPDName: cookieLGPDName,
    criarCookieLGPD: criarCookieLGPD,
    criarStorageLGPD: criarStorageLGPD,
    postMetaLGPDFirebase: postMetaLGPDFirebase,
    lgpdStorageData: lgpdStorageData

  }


})(); 

console.log("++++++ LGPD  INSTANCIADO +++++++");

    var aceiteLGPD = initLgpd.getStorageLGPD(initLgpd.cookieLGPDName);
    if ( !aceiteLGPD ) {
        console.log('Nao Achou cookie LGPD');
        AbrilScriptsExec.setLoadStatus("initLgpd.init");
    } else{
        console.log("++++++ LGPD REMOVE FILA +++++++");
        AbrilScriptsExec.setLoadStatus("initLgpd.init");
        AbrilScriptsExec.removeFunctionList("initLgpd.init");
    }

    if( AbrilScriptsExec.checkDirectExec("initLgpd.init") ){
        initLgpd.init();
    }

