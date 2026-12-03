'use strict';
(async()=>{
const el=id=>document.getElementById(id);
const request=el('request'),reset=el('reset'),out=el('recovery-status');
const show=(message,error=false)=>{out.textContent=message;out.className=error?'danger':'success';};
const hash=new URLSearchParams(location.hash.slice(1));
const query=new URLSearchParams(location.search);
const type=hash.get('type');
const access=hash.get('access_token'),refresh=hash.get('refresh_token');
const invalid=hash.has('error')||query.has('error')||query.has('code')||!!location.hash;
if(location.hash||location.search)history.replaceState(null,'',location.pathname);
if(!window.supabase||!window.BSL_CONFIG){show('No se pudo cargar la conexión. Recarga la página.',true);return;}
const client=window.supabase.createClient(BSL_CONFIG.url,BSL_CONFIG.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,flowType:'implicit',storageKey:'bsl-recovery-isolated'}});
const redirect='https://igallardo77.github.io/biosignal-lab/recuperar.html';
let recoveryUser=null;
request.onsubmit=async event=>{event.preventDefault();const button=request.querySelector('button');if(button.disabled)return;button.disabled=true;show('Solicitando el enlace…');try{const email=el('recovery-email').value.trim();const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:redirect});if(error)throw error;show('Si el correo está registrado, recibirás un enlace de recuperación.');}catch(err){show('No se pudo solicitar el enlace. Revisa el correo o inténtalo más tarde. Si persiste, contacta al docente.',true);}finally{button.disabled=false;}};
reset.onsubmit=async event=>{event.preventDefault();if(!recoveryUser){show('Solicita un nuevo enlace de recuperación.',true);return;}const button=reset.querySelector('button'),password=el('new-password').value;if(password.length<8||password!==el('confirm-password').value){show('Escribe al menos 8 caracteres y confirma la misma contraseña.',true);return;}button.disabled=true;try{const {data,error}=await client.auth.getUser();if(error||data.user?.id!==recoveryUser)throw Error('Enlace vencido o inválido.');const result=await client.auth.updateUser({password});if(result.error)throw result.error;reset.reset();reset.hidden=true;request.hidden=true;recoveryUser=null;show('Contraseña actualizada. Regresa al inicio de sesión e ingresa con la nueva contraseña.');try{await client.auth.signOut({scope:'local'});}catch{}}catch(err){show('No se pudo actualizar la contraseña. Comprueba los requisitos o solicita un enlace nuevo.',true);}finally{button.disabled=false;}};
if(type==='recovery'&&access&&refresh){request.hidden=true;show('Verificando enlace…');try{const result=await client.auth.setSession({access_token:access,refresh_token:refresh});if(result.error||!result.data.session)throw Error('Enlace inválido.');const checked=await client.auth.getUser();if(checked.error||!checked.data.user)throw Error('Enlace inválido.');recoveryUser=checked.data.user.id;reset.hidden=false;show('Enlace verificado. Puedes establecer tu nueva contraseña.');}catch{request.hidden=false;show('El enlace ya venció o no es válido. Solicita otro.',true);}}else if(invalid){show('El enlace no es válido o ha vencido. Solicita otro.',true);}
})().catch(()=>{document.getElementById('recovery-status').textContent='No se pudo iniciar la recuperación. Recarga la página.';});