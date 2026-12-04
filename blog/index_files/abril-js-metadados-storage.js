let AbrilStorageMetadado = (function () {
    const dbname = "abril_shipping_purchase";

    function data_formatada() {
        const prop_date = new Date();
        const dia = prop_date.getDate().toString().padStart(2, "0");
        const mes = String(prop_date.getMonth() + 1).padStart(2, "0");
        const ano = prop_date.getFullYear();
        return new Date(new Date().toString().split("GMT")[0] + " UTC").toISOString().split(".")[0];
    }

    function add(chave, valor) {
        let database = [];
        let newdata = [];
        if (localStorage.getItem(dbname) !== null) {
            database = localStorage.getItem(dbname);
        }

        let prop_date_now = data_formatada();
        let data = {
            nomMetadado: chave,
            datMetadado: prop_date_now,
            vlrMetadado: valor,
        };

        if (database.length > 0) {
            newdata = JSON.parse(localStorage.getItem(dbname));
            newdata = newdata.filter(checkDate);
            newdata.push(data);
        } else {
            newdata = [data];
        }
        localStorage.setItem(dbname, JSON.stringify(newdata));
    }
    
    function replace(chave, valor) {
        const storedData = localStorage.getItem(dbname);
        let database = storedData ? JSON.parse(storedData) : [];

        // Filter out old data
        database = database.filter(checkDate);

        const prop_date_now = data_formatada();
        const itemIndex = database.findIndex(item => item.nomMetadado === chave);

        if (itemIndex > -1) {
            // Item exists, update it
            database[itemIndex].vlrMetadado = valor;
            database[itemIndex].datMetadado = prop_date_now;
        } else {
            // Item does not exist, add it
            database.push({
                nomMetadado: chave,
                datMetadado: prop_date_now,
                vlrMetadado: valor,
            });
        }

        localStorage.setItem(dbname, JSON.stringify(database));
    }

    function checkDate(metadado) {
        let data_corte = new Date();
        data_corte.setDate(data_corte.getDate() - 30);

        if (new Date(metadado.datMetadado) > data_corte) {
            return metadado;
        }
    }

    function get() {
        getReferrer();
        getUTMAssine();
        const prop_url = new URLSearchParams(`${location.search}`);
        let params = ["utm_source", "source"];
        let paramValue = "";
        params.forEach((param) => {
            if (prop_url.get(param)) {
                if (prop_url.get("ba_token") === null) {

                    if (getCookie("lp_assine") !== "") {
                        AbrilStorageMetadado.add("source", getCookie("lp_assine"));
                        deleteCookie("lp_assine");
                    }
                    
                    paramValue = prop_url.get(param);
                    if (param === "utm_source") {
                        paramValue = `${prop_url.get(param)}/${prop_url.get("utm_medium")}`;
                        setCookie("codOrigem", paramValue);
                    }
                    AbrilStorageMetadado.add(param, paramValue);
                }
            }
        });
        get_cockie_track_purchase("abril_shipping_purchase");
    }

    function getAssine(){
        getReferrer();
        const urlUtm = window.location.search;
        if (urlUtm) {
          const urlUtmParams = new URLSearchParams(urlUtm);
          if(urlUtmParams.get('utm_source') && urlUtmParams.get('utm_source') !== '' ){
            let valueUTM = `${urlUtmParams.get('utm_source')}/${urlUtmParams.get('utm_medium')}`;
            setCookie("codOrigem", valueUTM);
            AbrilStorageMetadado.add("utm_source", valueUTM);
          }
        
          if(urlUtmParams.get('source') && urlUtmParams.get('source') !== '' ){
            AbrilStorageMetadado.add("source", urlUtmParams.get('source'));
          }
        }
        create_cockie_track_purchase("abril_shipping_purchase");
    }

    function getReferrer() {
        let referrer = document.referrer;
        let currentUrl = window.location.href;
        let saveLocalStorage = "";

        if (currentUrl.indexOf("source") === -1 && currentUrl.indexOf("utm_source ") === -1) {
            if (referrer.indexOf("google.com") !== -1) {
                if (
                    currentUrl.indexOf("/assine/") !== -1 ||
                    currentUrl.indexOf("/assinar/") !== -1 ||
                    currentUrl.indexOf(".com.br/ofertas") !== -1 ||
                    currentUrl.indexOf("assine.abril.com.br") !== -1
                ) {
                    saveLocalStorage = "google_assinar";
                }
                if (currentUrl.indexOf("gclid") !== -1) {
                    saveLocalStorage = "google_cpc";
                }
                if (
                    currentUrl.indexOf("gclid") === -1 &&
                    currentUrl.indexOf("/assine/") === -1 &&
                    currentUrl.indexOf("/assinar/") === -1 &&
                    currentUrl.indexOf(".com.br/ofertas") === -1 &&
                    currentUrl.indexOf("assine.abril.com.br") === -1
                ) {
                    saveLocalStorage = "google_organico";
                }
            } else {
                if (referrer === "") {
                    saveLocalStorage = "direto";
                }
                if (referrer !== "" && referrer.indexOf(".abril.com.br") === -1) {
                    saveLocalStorage = "referrer_externo";
                }
            }
            if (saveLocalStorage !== "") {
                add("referrer", saveLocalStorage);
            }
        }

    }

    function getStorage() {
        let prop_database = JSON.parse(localStorage.getItem(dbname));
        if (prop_database === null) {
            return "";
        }
        return prop_database;
    }

    function getUTMAssine() {
        if (getCookie("utm_source_assine") !== "") {
            AbrilStorageMetadado.add("utm_source", getCookie("utm_source_assine"));
            deleteCookie("utm_source_assine");
        }

        if (getCookie("source_assine") !== "") {
            AbrilStorageMetadado.add("source", getCookie("source_assine"));
            deleteCookie("source_assine");
        }

        if (getCookie("referrer_assine") !== "") {
            AbrilStorageMetadado.add("referrer", getCookie("referrer_assine"));
            deleteCookie("referrer_assine");
        }
        
        if (AbrilStorageMetadado.getCookie("assine_referrer") !== "") {
            AbrilStorageMetadado.add("referrer", getCookie("assine_referrer"));
            deleteCookie("assine_referrer");
        }
    }

    function setCookie(key, value, dias=30) {
        var y = new Date();
        y.setTime(y.getTime() + (dias*24*60*60*1000));
        expires = "expires="+ y.toUTCString();
        document.cookie = `${key}=${value};path=/;expires=${expires};domain=.abril.com.br;`;
    }

    function getCookie(cname, cpar) {
        let name = cname + "=";
        let ca = document.cookie.split(";");
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) == " ") {
                c = c.substring(1);
            }
            if (c.indexOf(name) == 0 && cpar == undefined) {
                return c.substring(name.length, c.length);
            }
            if (c.indexOf(name) == 0 && cpar) {
                let arr = [];
                str = c.substring(name.length, c.length);
                str = str.split(":");
                for (let j = 0; j < str.length; j++) {
                    a = str[j].split("=");
                    arr[a[0]] = a[1];
                }
                if (arr[cpar]) {
                    return arr[cpar];
                }
            }
        }
        return "";
    }

    function deleteCookie(cname) {
        document.cookie = cname + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;domain=.abril.com.br;path=/";
        document.cookie = cname + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT";
    }

    function get_cockie_track_purchase(name = "abril_shipping_purchase"){
        let storage_name = name;
        let cockie_value;
        let array_purchase = [];
        var nameEQ = name + "=";
        var ca = document.cookie.split(";");
        for (var i = 0; i < ca.length; i++) {
            var c = ca[i];
            while (c.charAt(0) == " ") c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) == 0) {
                cockie_value = c.substring(nameEQ.length, c.length);
            }
        }
        if( cockie_value == 'undefined' || typeof cockie_value === 'undefined'){
            console.log("sem cokie");
            return;
        }        
        let object_cockie_value = JSON.parse(cockie_value);
        let track_purchase = localStorage.getItem(name);
        if(track_purchase != null || track_purchase != undefined && typeof track_purchase == 'object'){
            array_purchase = JSON.parse(track_purchase);
        }
        object_cockie_value.forEach( element => array_purchase.push(element));
        localStorage.setItem(storage_name, JSON.stringify(array_purchase));
        deleteCookie(name);
        return ;
    }   

    function create_cockie_track_purchase(cockie_name = "abril_shipping_purchase"){
        let track_purchase = localStorage.getItem('abril_shipping_purchase');
        if(track_purchase != null || track_purchase != undefined){
            var d = '';
            d = new Date();
            d.setTime( d.getTime() + (1000*60)) ;
            var expires = "expires="+ d.toUTCString();
            document.cookie = cockie_name+"="+track_purchase+";" + expires + ";domain=.abril.com.br;path=/";
        }
    }  

    function deleteStorage(name) {
        return localStorage.removeItem(name);
    }           

    return {
        add,
        get,
        getAssine,
        getStorage,
        setCookie,
        getCookie,
        deleteCookie,
        get_cockie_track_purchase,
        deleteStorage,
        replace
    };
})();

/***
 *
 *
 */
if(window.location.host.indexOf("assine.abril.com.br") !== -1){
    AbrilStorageMetadado.getAssine();
}else{
    AbrilStorageMetadado.get();
}