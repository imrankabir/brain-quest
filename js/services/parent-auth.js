const AUTH_ID='parent-access';
const ITERATIONS=150000;
const encoder=new TextEncoder();
const toBase64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromBase64=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
export class ParentAuthService{
 constructor(db){this.db=db;this.unlocked=false;}
 async record(){return this.db.get('parentAuth',AUTH_ID)}
 async isConfigured(){return Boolean(await this.record())}
 async derive(pin,salt){if(!globalThis.crypto?.subtle)throw new Error('Secure Web Crypto is unavailable. Use HTTPS or localhost.');const key=await crypto.subtle.importKey('raw',encoder.encode(pin),'PBKDF2',false,['deriveBits']);return crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:ITERATIONS,hash:'SHA-256'},key,256)}
 validPin(pin){return /^\d{4,8}$/.test(String(pin||''))}
 async setupPin(pin){if(!this.validPin(pin))throw new Error('PIN must contain 4 to 8 digits.');if(await this.isConfigured())throw new Error('Parent access is already configured.');const salt=crypto.getRandomValues(new Uint8Array(16));const hash=await this.derive(pin,salt);await this.db.put('parentAuth',{id:AUTH_ID,salt:toBase64(salt),hash:toBase64(hash),iterations:ITERATIONS,updatedAt:new Date().toISOString()});this.unlocked=true;return true}
 async verifyPin(pin){const record=await this.record();if(!record||!this.validPin(pin))return false;const hash=new Uint8Array(await this.derive(pin,fromBase64(record.salt)));const expected=fromBase64(record.hash);let mismatch=hash.byteLength!==expected.length;for(let i=0;i<Math.min(hash.byteLength,expected.length);i++)mismatch|=hash[i]^expected[i];this.unlocked=!mismatch;return this.unlocked}
 async changePin(oldPin,newPin){if(!await this.verifyPin(oldPin))throw new Error('Current PIN is incorrect.');if(!this.validPin(newPin))throw new Error('New PIN must contain 4 to 8 digits.');this.unlocked=false;await this.db.delete('parentAuth',AUTH_ID);return this.setupPin(newPin)}
 lock(){this.unlocked=false}
}
