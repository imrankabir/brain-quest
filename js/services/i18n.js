import {translations} from '../data/translations.js';
export class I18n{
 constructor(language='en'){this.language='en';this.setLanguage(language)}
 setLanguage(lang){this.language=translations[lang]?lang:'en';const rtl=this.language==='ur';if(typeof document!=='undefined'){document.documentElement.lang=this.language;document.documentElement.dir=rtl?'rtl':'ltr';document.documentElement.dataset.language=this.language;document.body?.classList.toggle('rtl',rtl);document.body?.classList.toggle('ltr',!rtl);}return this.language}
 t(key){return translations[this.language]?.[key]??translations.en[key]??key}
 toggle(){return this.setLanguage(this.language==='en'?'ur':'en')}
}
