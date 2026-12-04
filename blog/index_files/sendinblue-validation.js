// Validate & submit process
(function($) {
   var dateFormat;
    if( $("input[name='hdn_new_format']").length )    {
        dateFormat = sib_dateformat;
    }else {
        dateFormat = 'dd/mm/yyyy';
    }
    $('.tooltip').css({left: '101%'});

  // check if inputed sms value is valid
  function isValidSms(smsField, sms) {
    sms = sms.replace(/\b(0(?!\b))+/g, "");

        var tempSms = sms.replace(/( |\(|\)|\.|\-)/g, '');
        if (tempSms.length > 19 || tempSms.length < 6) {
            return false;
        }
        return true;
    }
    // check if inputed date value is valid
    function isValidDate(date) {
        var filter;
        if(dateFormat == 'dd/mm/yyyy')        {
            filter = /^(((0[1-9]|[12]\d|3[01])\/(0[13578]|1[02])\/((19|[2-9]\d)\d{2}))|((0[1-9]|[12]\d|30)\/(0[13456789]|1[012])\/((19|[2-9]\d)\d{2}))|((0[1-9]|1\d|2[0-8])\/02\/((19|[2-9]\d)\d{2}))|(29\/02\/((1[6-9]|[2-9]\d)(0[48]|[2468][048]|[13579][26])|((16|[2468][048]|[3579][26])00))))$/g;
        }

        if(dateFormat == 'dd-mm-yyyy')        {
            filter = /^(((0[1-9]|[12]\d|3[01])-(0[13578]|1[02])-((19|[2-9]\d)\d{2}))|((0[1-9]|[12]\d|30)-(0[13456789]|1[012])-((19|[2-9]\d)\d{2}))|((0[1-9]|1\d|2[0-8])-02-((19|[2-9]\d)\d{2}))|(29-02-((1[6-9]|[2-9]\d)(0[48]|[2468][048]|[13579][26])|((16|[2468][048]|[3579][26])00))))$/g;
        }        else if(dateFormat == 'mm-dd-yyyy')       {
            filter = /^(((0[13578]|1[02])-(0[1-9]|[12]\d|3[01])-((19|[2-9]\d)\d{2}))|((0[13456789]|1[012])-(0[1-9]|[12]\d|30)-((19|[2-9]\d)\d{2}))|(02-(0[1-9]|1\d|2[0-8])-((19|[2-9]\d)\d{2}))|(02-29-((1[6-9]|[2-9]\d)(0[48]|[2468][048]|[13579][26])|((16|[2468][048]|[3579][26])00))))$/g;
        }

    if (filter.test(date)) {
      return true;
    }
    return false;
  }
  // allow to input digit and + only for sms
  function validateInteger(smsLength, evt) {
    var theEvent = evt || window.event;
    var key = theEvent.keyCode || theEvent.which;
    key = String.fromCharCode( key );

    // 0-9, +/-, space, brackets
    var regex = /[ +0-9()-]/;
    if( smsLength == 'date' ) {
      regex = /[ 0-9-]/;
      smsLength = 0;
    }
    if( !regex.test(key) || smsLength > 19 ) {
      theEvent.returnValue = false;
      key = theEvent.keyCode;
      // ignore input for del,tab, back, left, right, home and end key
      if(theEvent.preventDefault && key != 9 && key != 8 ) theEvent.preventDefault();
    }
  }

  $('.'+sib_prefix+'_embed_signup .'+sib_prefix+'-container').find('.hidden-btns').remove();
  $('.'+sib_prefix+'_embed_signup .'+sib_prefix+'-container').find('.message_area').remove();

    // add interest list ids for unsubscribe lists per interesting
    if( $('.sib_list_row').length && !$('input[name=interestLists]').length )    {
        var interestList = '';
        $('.sib_list_row .sib_list').each(function(){
            interestList += '~' + $(this).data('listid');
        });
        jQuery('<input/>', {type: 'hidden', name: 'interestLists'}).val(interestList).appendTo('.sib_list_row')
    }

  var numIpCliente = '';
  $.ajax({
      url:'https://api.ipify.org?format=jsonp&callback=?',
      dataType:'json',
      type:'GET',
      success:function(data){
          numIpCliente=data.ip;
      }
  });

  $('.'+sib_prefix+'_embed_signup .theform').on('submit',function() {
    var theForm = $(this);
    if (theForm.hasClass(sib_prefix+'_processing')) {
      return false;
    }

    var wrapper = theForm.closest('.forms-builder-wrapper');

    wrapper.find('.'+sib_prefix+'_loading_gif_area').width(theForm.width()).height(theForm.height());

    var reqField = theForm.find('#req_hid').val();

    var primaryType = wrapper.find('.primary_type').val() == 'undefined' ? 'email' : wrapper.find('.primary_type').val();
    if(primaryType == 'email') {
      reqField = 'email' + reqField;
    }else{
      reqField = 'SMS' + reqField;
    }
    var required = reqField.split("~");
    var sendinblueFormLang = wrapper.find('.'+sib_prefix+'_embed_signup_lang').val();
    var emptyError = "Please complete this field.";
    var emailError = wrapper.find('.'+sib_prefix+'_embed_invalid_email_message').val();
    var smsError = 'The SMS field must contain between 6 and 19 digits.';
    var dateError = "Invalid date format";

        if (sendinblueFormLang == "fr") {
            emptyError = "Merci de remplir ce champ.";
            smsError = 'Le champ SMS doit contenir entre 6 et 19 chiffres.';
            dateError = "Date de format invalide";
        }        else if (sendinblueFormLang == "es") {
            emptyError = "Por favor, complete este campo";
            smsError = 'El campo SMS debe contener entre 6 y 19 cifras.';
            dateError = "Formato de fecha no vÃ¡lido";
        }        else if (sendinblueFormLang == "pt") {
            emptyError = "Preencha este campo.";
            smsError = 'O campo SMS deve conter entre 6 e 19 dÃ­gitos.';
            dateError = "O formato da data Ã© invÃ¡lido";
        }        else if (sendinblueFormLang == "it") {
            emptyError = "Compilare questo campo.";
            smsError = 'Il campo SMS deve contenere dai 6 ai 19 caratteri.';
            dateError = "Il formato della data non Ã¨ valido";
        }        else if (sendinblueFormLang == "de") {
            emptyError = "Bitte fÃ¼llen Sie dieses Feld aus.";
            smsError = 'Das SMS-Feld muss 6 bis 19 Ziffern enthalten.';
            dateError = "UngÃ¼ltiges Datumsformat";
        }

    theForm.find('div.alert').remove();
    theForm.find('.message_area').remove();

    for (i = 0; i < required.length; i++) {
      if ( required[i] == 'interestList' ) {
        if( $('.sib_list_row input:checkbox:checked').length == 0 ) {
          $('.sib_list_row').addClass("needsfilled");
          div_error = jQuery('<div/>', {class: 'message_area', style: 'background-color: #f2dede;border:1px solid #ebccd1; color: #a94442;margin-top: 5px;'});
          div_error.prepend(emptyError);
          jQuery(div_error).appendTo('.sib_list_row');
        }
      }else{
        var input = theForm.find('input[name="' + required[i] + '"]');

                var inputType = input.attr('type');
                if (inputType == 'text' || inputType == 'number') {
                    if (input.val() == "" || input.val() == emptyError) {
                        input.closest('.widget-newsletter-form-style').addClass("needsfilled");
                        div_error = jQuery('<div/>', {class: 'message_area', style: 'background-color: #f2dede;border:1px solid #ebccd1; color: #a94442;margin-top: 5px;'});
                        div_error.prepend(emptyError);
                        jQuery(div_error).appendTo(input.closest('.widget-newsletter-form-style'));
                    }                    else {
                        if (required[i] == 'email') {
                            if (!/^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,4})+$/.test(input.val())) {
                                input.closest('.widget-newsletter-form-style').addClass("needsfilled");
                                div_error = jQuery('<div/>', {class: 'message_area', style: 'background-color: #f2dede;border:1px solid #ebccd1; color: #a94442;margin-top: 5px;'});
                                div_error.prepend(emailError);
                                jQuery(div_error).appendTo(input.closest('.widget-newsletter-form-style'));
                                input.val('');
                            } else {
                                input.closest('.widget-newsletter-form-style').removeClass("needsfilled");
                            }
                        }                        else if (required[i] == 'SMS') {
                            if ($('#sms_prefix').length && $('#sms_prefix').val() == '') {
                                input.closest('.widget-newsletter-form-style').addClass("needsfilled");
                                div_error = jQuery('<div/>', {class: 'message_area', style: 'background-color: #f2dede;border:1px solid #ebccd1; color: #a94442;margin-top: 5px;'});
                                div_error.prepend(emptyError);
                                jQuery(div_error).appendTo(input.closest('.widget-newsletter-form-style'));
                            }                            else {
                                input.closest('.widget-newsletter-form-style').removeClass("needsfilled");
                            }
                        }                        else {
                            input.closest('.widget-newsletter-form-style').removeClass("needsfilled");
                        }
                    }
                }                else if (inputType == 'radio') {
                    if (input.is(':checked') == false) {
                        input.closest('.widget-newsletter-form-style').addClass("needsfilled");
                        div_error = jQuery('<div/>', {class: 'message_area', style: 'background-color: #f2dede;border:1px solid #ebccd1; color: #a94442;margin-top: 5px;'});
                        div_error.prepend(emptyError);
                        jQuery(div_error).appendTo(input.closest('.widget-newsletter-form-style'));
                    }
                } else if (required[i] == 'Captcha' && typeof grecaptcha != 'undefined') {
                    var captchaResponse = grecaptcha.getResponse();
                    if (captchaResponse.length == 0) {
                        $(".captcha > div.widget-newsletter-form-style").addClass("needsfilled");
                        div_error = jQuery('<div/>', {class: 'message_area', style: 'background-color: #f2dede;border:1px solid #ebccd1; color: #a94442;margin-top: 5px;'});
                        div_error.prepend(emptyError);
                        jQuery(div_error).appendTo(".captcha > div.widget-newsletter-form-style");

          } else {
            $(".captcha > div.widget-newsletter-form-style").removeClass("needsfilled");
          }
        } else {
          var fields = input.serializeArray();
          if (fields.length == 0) {
            input.closest('.widget-newsletter-form-style').addClass("needsfilled");
          }
          else {
            input.closest('.widget-newsletter-form-style').removeClass("needsfilled");
          }
        }
      }
    }
    $(".widget-newsletter-form-style").each(function(){
      var spanElement = $(this).find('span');
      var ele = $(this).find("input");
      var alertWidth = ele.width() + 10;
      var smsPrefix = ($(this).find('#sms_prefix').length > 0 ) ? $(this).find('#sms_prefix').val() : '';

      if ( $(this).find('input[name=SMS]').length > 0 ) {
        var ele_sms = $(this).find('input[name=SMS]');
        if (!isValidSms(ele_sms, smsPrefix + ele_sms.val()) && ele_sms.val() != "") {
          ele_sms.closest('.widget-newsletter-form-style').addClass("needsfilled");
          div_error = jQuery('<div/>', {class: 'message_area', style: 'background-color: #f2dede;border:1px solid #ebccd1; color: #a94442;margin-top: 5px;width:' + alertWidth + ';'});
          div_error.prepend(smsError);
          jQuery(div_error).appendTo(ele_sms.closest('.widget-newsletter-form-style'));
          ele_sms.val('');
        }
      }
      if(spanElement.text() == dateFormat){
        if (!isValidDate(ele.val()) && ele.val() != ""){
          ele.closest('.widget-newsletter-form-style').addClass("needsfilled");
          div_error = jQuery('<div/>', {class: 'message_area', style: 'background-color: #f2dede;border:1px solid #ebccd1; color: #a94442;margin-top: 5px;width:' + alertWidth + ';'});
          div_error.prepend(dateError);
          jQuery(div_error).appendTo(ele.closest('.widget-newsletter-form-style'));
          ele.val('');
        }
      }
    });
    $('div.message_area button.close').on('click', function() {
      $(this).parent().remove();
    });

    if (theForm.find('input').closest('.widget-newsletter-form-style').hasClass("needsfilled") || $(".captcha > div.widget-newsletter-form-style").hasClass("needsfilled")) {
      return false;
    }else{

            var emailField = $(this).find('.email').val();
            var abril_send_newsletter = $("#abril_send_newsletter").val();

            var data = [];
            data.push(
              { name:'email', value:emailField },
              { name:'abril_send_newsletter', value: abril_send_newsletter },
              { name:'action', value: 'getDataAjaxNewsletter' },
              { name:'dscAgente', value:navigator.userAgent},
              { name:'numIpCliente', value:numIpCliente},
            );

            if($(this).find('.listid_sales').val() === undefined){
              $(this).find('[name="sales_id"]:checked').each(function(){
                data.push({
                  name: 'idnews[]',
                  value: $(this).val()
                });
              });
            }else{
              data.push({
                name: 'idnews[]',
                value: $(this).find('.listid_sales').val()
              });
            }

            theForm.addClass(sib_prefix+'_processing');
            theForm.parent().find('.'+sib_prefix+'_loading_gif_area').show();
            theForm.css('opacity', '0.5');
            $.ajax({
                url: ajaxurl,
                data: data,
                type: 'POST',
                beforeSend:function(){ },
                success:function(data){
                    if(typeof _emtc !== 'undefined'){
                        _etmc.push(["setUserInfo", {"email": $('.email').val()}]);
                    }
                    var theForm = $('.'+sib_prefix+'_processing');
                    var dataformid = theForm.parent('.sib_embed_signup').data('form');

          theForm.parent().find('.'+sib_prefix+'_loading_gif_area').hide();
          theForm.css('opacity', '1');
          if (data.data.msg != undefined) {
            if ((data.data.msg == 'success') || (data.data.msg == 'emailExist') || (data.data.msg == 'OK') || (data.data.msg == 'OK_UPDATE')) {
              color = '#3c763d';
              var datacookie = new Date();
              datacookie.setTime(+ datacookie + 86400000);
              var emailvalue = theForm.find('.email').val();
              document.cookie = "abril_central_email=" + emailvalue + "; expires="+ datacookie.toGMTString() + "; path=/; domain=abril.com.br";
              theForm[0].reset();
              theForm.find('input:radio').prop('checked', false);
            }else {
              color = '#E00000';
            }

            var messageHtml = jQuery('<div/>', {class: 'message_area', style: 'color: ' + color + '; font-size: 12px; clear: both;'});
            if (data.data.msg == 'success' || data.data.msg == 'OK' || data.data.msg == 'Email duplicado' || data.data.msg == 'Enviado com sucesso') {

                            var insights = $('[data-form="'+dataformid+'"]').parents('.block').find('.sib_embed_signup').data('insights');
                            if(insights === 1){
                              localStorage.setItem("insights_key", "cadastro_ok");
                            }

                            setTimeout(function(){
                              $('.modal.insights-plugin').hide();
                            }, 2000);

                            $('[data-form="'+dataformid+'"]').parents('.block').find('.msg-return').css('display','flex');
                            //$('[data-form="'+dataformid+'"] .theform').hide();
                            $('[data-form="'+dataformid+'"]').parents('.insights-content').find('form').hide();
                            $('[data-form="'+dataformid+'"]').parents('.insights-plugin').find('.cad-insights').hide();
                            $('[data-form="'+dataformid+'"]').parents('.single-newsletter').find('form, .newsletter-single-desc').hide();
                            $('[data-form="'+dataformid+'"]').parents('.single-newsletter').addClass('sent').find('.msg-return').css('display','block');
                            $('[data-form="'+dataformid+'"] .row .col-s-12.col-l-4:last').hide();
                            $('[data-form="'+dataformid+'"] .row .col-s-12.col-l-5:last').hide();


                            $('[data-form="'+dataformid+'"]').parents('.block.insights').find('.sib_embed_signup').hide();

                            $('.widget-newsletter-button-box').show();
                            theForm.removeClass("error");
                        }
                        else if(data.data.msg == 'sms_emailExist') {
                            var emailMSG = '';
                            var emailAddress = data.result.emailExist;
                            emailMSG = data.result.emailExist_msg.split('[address]');

                            messageHtml += '. '+emailMSG[0]+emailAddress+emailMSG[1];
                        }
                        else if(data.data.msg == 'invalid_request' || data.data.msg == 'invalidEmail') {
                            messageHtml.prepend(data.result.invalid_err_msg);
                        }
                        else if(data.data.msg == 'invalidSms') {
                            messageHtml.prepend(data.result.invalidSms_msg);
                        }
                        else if(data.data.msg == 'emailExist' || data.data.msg == 'OK_UPDATE') {
                            messageHtml.prepend(data.result.exist_err_msg);
                            if (data.result.smsExist != ''){
                                var smsMSG = '';
                                var smsNumber = data.result.smsExist;
                                smsMSG = data.result.smsExist_msg.split('[number]');

                                messageHtml += '. '+smsMSG[0]+smsNumber+smsMSG[1];
                            }
                            if (data.result.url_redirect != '') {
                                location.href = data.result.url_redirect;
                            }
                        }
                        else if(data.data.msg == 'dateFormat' || data.data.msg == 'reqMiss' ) {
                            messageHtml.prepend(data.result.general_err_msg);
                        } else if(data.data.msg == 'invalidCaptcha') {
                          messageHtml.prepend(data.result.general_err_msg);
                        } else {
                          messageHtml.prepend(data.data.msg);
                          $('.abril-offers').hide();
                          $('[data-form="'+dataformid+'"] .icon').hide();
                          $('[data-form="'+dataformid+'"] .exclamation-outline').show();
                          theForm.addClass("error");
                        }
                        theForm.find('.'+sib_prefix+'-container').prepend(messageHtml);
                        $('div.message_area button.close').on('click', function() {
                            $(this).parent().remove();
                        });
                        theForm.removeClass(sib_prefix+'_processing');
                    }
                },
                error: function(errorThrown){
                    console.log('errorThrown');
                    console.log(errorThrown);
                }
            });
        }
        return false;
    });

    $('.'+sib_prefix+'_embed_signup :input').on('click',function() {
        if ($(this).closest('.widget-newsletter-form-style').hasClass("needsfilled") ) {
            $(this).closest('.widget-newsletter-form-style').find('div.message_area').remove();
            $(this).val("");
            if($(this).attr('type') == 'radio')
                $(this).val("1");
            $(this).closest('.widget-newsletter-form-style').removeClass("needsfilled");
        }
    });

    $('.'+sib_prefix+'_embed_signup input[type=radio]').on('click',function(){
        if ($(this).closest('.widget-newsletter-form-style').hasClass("needsfilled") ) {
            $(this).attr('checked', true);
            $(this).closest('.widget-newsletter-form-style').find('div.message_area').remove();
            $(this).closest('.widget-newsletter-form-style').removeClass("needsfilled");
        }
    });

    // allow to input 0-9 and - only for date field
    $("input").on('keypress', function(event) {
        if($(this).closest(".widget-newsletter-form-style").find("." + sib_prefix + "_dateformat").length > 0){
            validateInteger('date', event);
        }
    });

    $("#SMS").on('keypress', function (event){
        var length = $(this).val().length;
        validateInteger(length, event);
    });

    $("input[type=number]").on('keypress', function(event) {
        var theEvent = event || window.event;
        var key = theEvent.keyCode || theEvent.which;
        key = String.fromCharCode( key );

        // 0-9, +/-, space, brackets
        var regex = /[0-9]/;

        if( !regex.test(key)) {
            theEvent.returnValue = false;
            key = theEvent.keyCode;
            // ignore input for del,tab, back, left, right, home and end key
            if(theEvent.preventDefault && key != 9 && key != 8 ) theEvent.preventDefault();
            var eleRow = $(this).closest('.widget-newsletter-form-style');
            var frmLang = eleRow.closest('.forms-builder-wrapper').find('.'+sib_prefix+'_embed_signup_lang').val();
            var numberError = "Please enter a number.";
            if (frmLang == "fr") {
                numberError = "Veuillez entrer un nombre.";
            }
            else if (frmLang == "es") {
                numberError = "Please enter a number.";
            }
            else if (frmLang == "pt") {
                numberError = "Please enter a number.";
            }
            else if (frmLang == "it") {
                numberError = "Please enter a number.";
            }
            else if (frmLang == "de") {
                numberError = "Please enter a number.";
            }
            if( !eleRow.find('.message_area').length)
            {
                div_error = jQuery('<div/>', {class: 'message_area', style: 'background-color: #f2dede;border:1px solid #ebccd1; color: #a94442;'});
                div_error.prepend(numberError);
                jQuery(div_error).appendTo(eleRow);
            }
        }
    });

    $(document).on('click', '.message_area .close', function() {
        $(this).closest('.message_area').remove();
    });

    $(document).on('click', '.sib-dropdown-toggle.country-flg', function() {
        $(".country-block ul").toggle();
    });

    $(document).on( 'click', '.country-block ul li a' ,function() {
        var code = $(this).data('code');
        var cCode = $(this).data('c_code');
        $('.sib-dropdown-toggle .cflags').attr('class','cflags');
        $('.sib-dropdown-toggle .cflags').addClass(cCode);

        // update country prefix
        $('#sms_prefix').val('+' + code);

        $(".country-block ul").hide();
    });

    $(document).bind('click', function(e) {
        var $clicked = $(e.target);
        if (! $clicked.parents().hasClass("country-block"))
            $(".country-block ul").hide();
    });

    if( $('.sms_field .country-block').length )
    {
        var cflagsClasses = $('.sib-dropdown-toggle .cflags').attr('class').split(' ');
        if(cflagsClasses[1] && cflagsClasses[1] != '')
        {
            var countryCode = $('.sib-dropdown-menu').find('[data-c_code="' + cflagsClasses[1] + '"]').data('code');
            // update country prefix
            $('#sms_prefix').val('+' + countryCode);
        }
        else {
            $('.sib-dropdown-toggle .cflags').addClass('FR');
            var countryCode = $('.sib-dropdown-menu').find('[data-c_code="FR"]').data('code');
            // update country prefix
            $('#sms_prefix').val('+' + countryCode);
        }
    }
    // set last submit to avoid refresh post
    $(".hdn_email_txt").val(new Date().getTime());

    // gCaptcha responsive
    function rescale_gCaptcha(){
        var width = $('.theform').find('#gcaptcha').parent().width();
        if (width < 350) {
            var scale = width / 350;
            $('#gcaptcha').css('transform', 'scale(' + scale + ')');
            $('#gcaptcha').css('-webkit-transform', 'scale(' + scale + ')');
            $('#gcaptcha').css('transform-origin', '0 0');
            $('#gcaptcha').css('-webkit-transform-origin', '0 0');
        }
    }
    rescale_gCaptcha();
    $(window).on('resize', function(){
        rescale_gCaptcha();
    });

    $('#gcaptcha').css('margin-left', '0px');
}(jQuery));
