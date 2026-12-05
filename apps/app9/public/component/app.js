/**
 * @description App
 * @module apps/app9/component/app
 */

/**
 * @import types_common from '../../../common/types.d.ts'
 */

/**
 * @function
 * @param {{icons:{otp:string, clear:string}}} props
 * @returns {string}
 */
const template = props =>  `<div id='otp_row'>
                                <div>${props.icons.otp}</div>
                                <div id='otp_select'></div>
                                <div id='otp_key' class='common_input' contentEditable='true'></div>
                                <div id='clear_button' class='common_app_dialogues_button common_link'>${props.icons.clear}</div>
                            </div>
                            <div id='totp_row'>
                                <div id='totp_value'></div>
                                <div id='totp_countdown_time'></div>
                            </div>`;
/**
 * 
 * @param {{data:       {commonMountdiv:string},
 *          methods:    {COMMON:types_common.CommonModuleCommon}}} props 
 * @returns {Promise.<{ lifecycle:  types_common.CommonComponentLifecycle, 
 *                      data:       null, 
 *                      methods:    null,
 *                      events:types_common.commonComponentEvents
 *                      template:   string}>}
 */
const component = async props => {
    /**
     * @name appTotpGet
     * @description Get TOTP value, recursive function
     * @function
     * @returns {Promise.<void>}
     */
    const appTotpGet = async () =>{
        let encryption =props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_select .common_select_dropdown_value').getAttribute('data-value')
        props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_key').textContent = props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_key').textContent.toUpperCase()
        let otp_key =   props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_key').textContent
        /**
         * @param {number} expire
         */
        const countdown = async expire =>{
            if (props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_key') && props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_key').textContent !=''){
                const time_left = (expire * 1000) - (Date.now());
                if (time_left < 0 || 
                    encryption != props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_select .common_select_dropdown_value').getAttribute('data-value')|| 
                    otp_key !=props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_key').textContent
                )
                    appTotpGet();
                else{
                    const seconds = Math.floor((time_left % (1000 * 60)) / 1000);
                    //show count down using locale
                    props.methods.COMMON.COMMON_DOCUMENT.querySelector('#totp_countdown_time').textContent = (seconds).toLocaleString(props.methods.COMMON.commonGlobalGet('Data').UserApp.user_locale);
                    //wait 1 second
                    await props.methods.COMMON.commonWindowWait(1000);            
                    countdown(expire);
                }
            }
            else
                if (props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_key')){
                    //wait 1 second
                    await props.methods.COMMON.commonWindowWait(1000); 
                    appTotpGet();
                }
        };
        /*Allow 6-32 characters*/
        if (otp_key.length>=6 && otp_key.length<=32){
            props.methods.COMMON.commonFFB({
                path:'/app-common-module/TOTP_GET',
                method:'POST', authorization_type:'APP_ID',
                body:{  type:           'FUNCTION',
                        IAM_data_app_id:props.methods.COMMON.commonGlobalGet('Data').UserApp.app_id,
                        encryption:     props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_select .common_select_dropdown_value').getAttribute('data-value'),
                        otp_key:        otp_key}
            })
            .then((/**@type{string}*/result)=>{
                if (JSON.parse(result).rows[0]?.expire){
                    props.methods.COMMON.COMMON_DOCUMENT.querySelector('#totp_value').textContent = JSON.parse(result).rows[0]?.totp_value;
                    countdown(JSON.parse(result).rows[0]?.expire);
                }
                else{
                    props.methods.COMMON.COMMON_DOCUMENT.querySelector('#totp_value').textContent=null;
                    props.methods.COMMON.COMMON_DOCUMENT.querySelector('#totp_countdown_time').textContent=null;
                }
            });
        }
        else{
            props.methods.COMMON.COMMON_DOCUMENT.querySelector('#totp_value').textContent=null;
            props.methods.COMMON.COMMON_DOCUMENT.querySelector('#totp_countdown_time').textContent=null;
            //wait 1 second
            await props.methods.COMMON.commonWindowWait(1000);            
            appTotpGet()
        }
    };
    /**
     * @name events
     * @descption Events
     * @function
     * @param {types_common.commonEventType} event_type
     * @param {types_common.CommonAppEvent} event
     * @returns {Promise.<void>}
     */
    const events = async (event_type, event) =>{
        const event_target_id = props.methods.COMMON.commonMiscElementId(event.target);
        switch (true){
            case event_type == 'click' && event_target_id =='clear_button':{
                props.methods.COMMON.COMMON_DOCUMENT.querySelector('#otp_key').textContent=null;
                props.methods.COMMON.COMMON_DOCUMENT.querySelector('#totp_value').textContent=null;
                props.methods.COMMON.COMMON_DOCUMENT.querySelector('#totp_countdown_time').textContent=null;
                break;
            }
        }
    };
    const onMounted = async () =>{
        await props.methods.COMMON.commonComponentRender({
                mountDiv:   'otp_select',
                data:       {
                            default_data_value:'SHA-256',
                            default_value:'SHA-256',
                            options:[   {Id:'SHA-256', Name:'SHA-256'},
                                        {Id:'SHA-1', Name:'SHA-1'}
                            ],
                            column_value:'Id',
                            column_text:'Name'
                            },
                methods:    null,
                path:       '/common/component/common_select.js'});
        appTotpGet();
    }
    return {
        lifecycle:  {onMounted:onMounted},
        data:       null,
        methods:    null,
        events:     events,
        template:   template({icons:{
                                    otp:props.methods.COMMON.commonGlobalGet('ICONS')['otp'],
                                    clear:props.methods.COMMON.commonGlobalGet('ICONS')['close']}})
    };
};
export default component;