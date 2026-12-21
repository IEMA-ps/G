// بيتحمّل بـ: node --import ./tools/test-bootstrap.mjs <test>
// بيسجّل هوك حل المسارات المطلق ('/x.js' = جذر الريبو) قبل أي استيراد في التست.
import {register} from 'node:module';
register('./abs-resolve.mjs', import.meta.url);
