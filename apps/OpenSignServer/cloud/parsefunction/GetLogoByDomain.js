import { appName } from '../../Utils.js';
import CheckAdminExist from './CheckAdminExist.js';

// `GetLogoByDomain` is used to get logo by domain as well as check any tenant exist or not in db
export default async function GetLogoByDomain(request) {
  const domain = request.params.domain;
  try {
    // Determine whether an admin has been set up yet.
    // The frontend uses this to decide whether to route to /addadmin.
    const adminStatus = await CheckAdminExist(); // 'exist' | 'not_exist'

    const tenantCreditsQuery = new Parse.Query('partners_Tenant');
    tenantCreditsQuery.equalTo('Domain', domain);
    const res = await tenantCreditsQuery.first({ useMasterKey: true });
    if (res) {
      const updateRes = JSON.parse(JSON.stringify(res));
      return {
        logo: updateRes?.Logo,
        appname: appName,
        user: adminStatus,
      };
    } else {
      const tenantCreditsQuery = new Parse.Query('partners_Tenant');
      const tenantRes = await tenantCreditsQuery.first({ useMasterKey: true });
      if (tenantRes) {
        return { logo: '', appname: appName, user: adminStatus };
      } else {
        // No tenants configured yet; treat as initial setup.
        return { logo: '', appname: appName, user: 'not_exist' };
      }
    }
  } catch (err) {
    const code = err.code || 400;
    const msg = err.message || 'Something went wrong.';
    throw new Parse.Error(code, msg);
  }
}
