import assert from 'node:assert/strict';
import * as M from './marketer-role.js';

const customer={role:'CUSTOMER'}, merchant={role:'MERCHANT',merchantId:'m1'}, courier={role:'DELIVERY',deliveryAgentId:'a1'},
      legacyMk={role:'MARKETER'}, dualMerchant={role:'MERCHANT',merchantId:'m1',marketer:true}, admin={role:'ADMIN',adminRole:'SUPER'};

// Who counts as a marketer: the legacy role, or the flag on a merchant/courier.
assert.equal(M.isMarketerAccount(customer),false);
assert.equal(M.isMarketerAccount(legacyMk),true);
assert.equal(M.isMarketerAccount(dualMerchant),true);
assert.equal(M.isMarketerAccount(null),false);
assert.equal(M.hasDualRole(dualMerchant),true);
assert.equal(M.hasDualRole(legacyMk),false,'the legacy marketer role is the main role, not a second one');
assert.equal(M.primaryRole(dualMerchant),'MERCHANT','the flag never changes the primary role');

// Only customer, merchant and courier accounts can be appointed; admins and existing marketers cannot.
assert.equal(M.canBeMarketer(customer),true);
assert.equal(M.canBeMarketer(merchant),true);
assert.equal(M.canBeMarketer(courier),true);
assert.equal(M.canBeMarketer(admin),false);
assert.equal(M.canBeMarketer(legacyMk),false);
assert.equal(M.canBeMarketer(dualMerchant),false);

// Appointment keeps a merchant/courier role and only flips the flag.
assert.deepEqual(M.appointmentPatch(merchant,111,'admin1'),{marketer:true,marketerSince:111,marketerApprovedBy:'admin1'});
assert.deepEqual(M.appointmentPatch(courier,111,'admin1'),{marketer:true,marketerSince:111,marketerApprovedBy:'admin1'});
assert.deepEqual(M.appointmentPatch(customer,111,'admin1'),{role:'MARKETER',marketer:true,marketerSince:111,marketerApprovedBy:'admin1'});
assert.equal(M.appointmentPatch(legacyMk,111,'admin1'),null);
assert.equal(M.appointmentPatch(dualMerchant,111,'admin1'),null);
assert.equal(M.appointmentPatch(admin,111,'admin1'),null);

// Removal never demotes a merchant/courier to customer.
assert.deepEqual(M.removalPatch(dualMerchant),{marketer:false});
assert.deepEqual(M.removalPatch(legacyMk),{role:'CUSTOMER',marketer:false});

// Panels: a dual account opens its own dashboard and the marketer one.
assert.deepEqual(M.panelRoles(merchant),['merchant']);
assert.deepEqual(M.panelRoles(dualMerchant),['merchant','marketer']);
assert.deepEqual(M.panelRoles(courier),['delivery']);
assert.deepEqual(M.panelRoles({role:'DELIVERY',marketer:true}),['delivery','marketer']);
assert.deepEqual(M.panelRoles(legacyMk),['marketer']);
assert.deepEqual(M.panelRoles(customer),[]);

// The admin list label shows both roles.
assert.equal(M.roleLabel(merchant),'تاجر');
assert.equal(M.roleLabel(dualMerchant),'تاجر · مسوق');
assert.equal(M.roleLabel({role:'DELIVERY',marketer:true}),'مندوب · مسوق');
assert.equal(M.roleLabel(legacyMk),'مسوق');
assert.equal(M.roleLabel(admin),'إدارة');
console.log('marketer-role ok');
