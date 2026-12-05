/**
 * @module apps/app9/src/functions/totp
 */
/**
 * @import types_server from '../../../../server/types.d.ts'
 */
const {server} = await import('../../../../server/server.js');
/**
 * @name getTOTP
 * @description Get TOTP
 * @function
 * @param {{app_id:number,
*          data:{  otp_key:string, encryption:'SHA-1' |'SHA-256'},
*          user_agent:string,
*          ip:string,
*          host:string,
*          idToken:string,
*          authorization:string,
*          accept_language:string}} parameters
* @returns {Promise.<types_server.server['response'] & {result:{totp_value?:string, expire?:number}[]}>}
*/
const getTOTP = async parameters =>{

   const result_totp = await server.security.securityTOTPGenerate(parameters.data.otp_key, parameters.data.encryption);
   return {result: [{totp_value:result_totp?.totp_value,
                    expire:result_totp?.expire
                    }],
            type:'JSON'};
};
export default getTOTP;