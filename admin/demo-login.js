'use strict';
(() => {
 const key='flox-demo-editor-session-v6', form=document.getElementById('loginForm'),error=document.getElementById('loginError');
 form.addEventListener('submit',e=>{e.preventDefault();const user=form.username.value.trim(), pass=form.password.value;error.hidden=true;
 if(user!=='demo'||pass!=='flox-demo'){error.textContent='Неверный логин или пароль. Используйте данные тестового доступа.';error.hidden=false;return}
 try{sessionStorage.setItem(key,'active');location.replace('editor.html')}catch{error.textContent='Включите поддержку хранения данных браузером, чтобы открыть редактор.';error.hidden=false}});
})();
