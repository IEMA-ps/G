// Store clusters (mall, market, street). Pure helpers, no network.
export const CLUSTER_TYPES={MALL:'مول',MARKET:'سوق',STREET:'شارع'};
const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
// Returns the document body to save, or throws an Arabic error. Location comes from EgyptLocations.read with the neighborhood.
export function cleanCluster(input,loc){
  const name=clean(input?.name),type=String(input?.type||''),address=clean(input?.address);
  if(name.length<2||name.length>80)throw Error('اكتب اسم التجمع (من حرفين لـ٨٠ حرف)');
  if(!Object.hasOwn(CLUSTER_TYPES,type))throw Error('اختار نوع التجمع: مول أو سوق أو شارع');
  if(!loc?.governorate||!loc?.area||!loc?.neighborhood)throw Error('اختار المحافظة والمنطقة واكتب الحي');
  if(address.length>160)throw Error('العنوان طويل (حتى ١٦٠ حرف)');
  return {name,type,governorate:loc.governorate,area:loc.area,neighborhood:loc.neighborhood,address};
}
export const storesOf=(merchants,clusterId)=>(merchants||[]).filter(m=>m&&m.clusterId===clusterId);
// A store belongs to one cluster. Returns the cluster it is in now, if any other than the target.
export function otherCluster(merchant,clusterId,clusters){
  if(!merchant?.clusterId||merchant.clusterId===clusterId)return null;
  return (clusters||[]).find(c=>c.id===merchant.clusterId)||{id:merchant.clusterId,name:''};
}
export const canDelete=(merchants,clusterId)=>storesOf(merchants,clusterId).length===0;
export const candidates=(merchants,clusterId)=>(merchants||[]).filter(m=>m&&m.id&&m.clusterId!==clusterId&&m.status!=='REJECTED');
